import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { verifyAdminRequest } from "@/lib/auth-guard";
import { createAdminClient } from "@/lib/supabase/admin";
import { validateBranch, type BranchInput } from "@/lib/branch-validation.mjs";
import { BRANCH_PROFILES } from "@/lib/branch-data";

function normalizeAdminBranchRow(row: Record<string, unknown>) {
  const slug = String(row.slug || "");
  const fallbackCoords = BRANCH_PROFILES[slug]?.coordinates;
  return {
    slug,
    name: String(row.name || ""),
    address: String(row.address || ""),
    google_maps_url: (row.google_maps_url as string | null) ?? null,
    status: String(row.status || "active"),
    latitude: typeof row.latitude === "number" && Number.isFinite(row.latitude) ? row.latitude : (fallbackCoords?.[0] ?? null),
    longitude: typeof row.longitude === "number" && Number.isFinite(row.longitude) ? row.longitude : (fallbackCoords?.[1] ?? null),
    nearby_places: Array.isArray(row.nearby_places) ? row.nearby_places : [],
  };
}

function formatBranchMutationError(error: { message?: string; code?: string } | null, fallback: string) {
  const msg = error?.message || "";
  if (
    msg.includes("nearby_places") ||
    msg.includes("latitude") ||
    msg.includes("longitude") ||
    error?.code === "42703" ||
    error?.code === "PGRST204"
  ) {
    return "Nearby places & coordinates columns are not in Supabase yet. Run supabase/migrations/20261215_branch_nearby_places.sql in Supabase SQL Editor first.";
  }
  return fallback;
}

async function revalidateBranchAndUnitPaths(slug: string) {
  try {
    revalidatePath("/");
    revalidatePath("/ar");
    revalidatePath("/branches");
    revalidatePath("/ar/branches");
    revalidatePath(`/branches/${slug}`);
    revalidatePath(`/ar/branches/${slug}`);
    revalidatePath("/properties");
    revalidatePath("/ar/properties");

    const supabase = createAdminClient();
    const { data: branchRow } = await supabase.from("branches").select("id").eq("slug", slug).maybeSingle();
    if (branchRow?.id) {
      const { data: units } = await supabase.from("units").select("slug").eq("branch_id", branchRow.id);
      for (const unit of units || []) {
        if (unit.slug) {
          revalidatePath(`/properties/${unit.slug}`);
          revalidatePath(`/ar/properties/${unit.slug}`);
        }
      }
    }
  } catch {
    // Non-Next runtimes (e.g. unit tests) may not have a revalidation store.
  }
}

export async function GET(req: NextRequest) {
  const auth = await verifyAdminRequest(req);
  if (!auth.authorized) return NextResponse.json({ error: auth.error }, { status: 401 });
  const { data, error } = await createAdminClient().from("branches").select("*").order("name");
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ branches: (data || []).map((row) => normalizeAdminBranchRow(row as Record<string, unknown>)) });
}

export async function POST(req: NextRequest) {
  const auth = await verifyAdminRequest(req);
  if (!auth.authorized) return NextResponse.json({ error: auth.error }, { status: 401 });
  try {
    const branch = validateBranch(await req.json() as BranchInput);
    const { data, error } = await createAdminClient().from("branches").insert(branch).select().single();
    if (error) {
      return NextResponse.json(
        { error: formatBranchMutationError(error, "Could not create branch. Check if the URL slug already exists.") },
        { status: 400 }
      );
    }
    await revalidateBranchAndUnitPaths(branch.slug);
    return NextResponse.json({ branch: normalizeAdminBranchRow(data as Record<string, unknown>) }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Invalid branch." }, { status: 400 });
  }
}

export async function PATCH(req: NextRequest) {
  const auth = await verifyAdminRequest(req);
  if (!auth.authorized) return NextResponse.json({ error: auth.error }, { status: 401 });
  try {
    const branch = validateBranch(await req.json() as BranchInput);
    const { slug, ...updates } = branch;
    const supabase = createAdminClient();
    if (updates.status === "inactive") {
      const { data: existing, error: lookupError } = await supabase.from("branches").select("id").eq("slug", slug).single();
      if (lookupError || !existing) return NextResponse.json({ error: "Branch could not be found." }, { status: 400 });
      const { data: units, error: unitsError } = await supabase.from("units").select("id").eq("branch_id", existing.id).limit(1);
      if (unitsError) return NextResponse.json({ error: "Could not check branch residences." }, { status: 500 });
      if (units?.length) return NextResponse.json({ error: "Move or remove this branch's residences before marking it inactive." }, { status: 409 });
    }
    const { data, error } = await supabase.from("branches").update(updates).eq("slug", slug).select().single();
    if (error) {
      return NextResponse.json(
        { error: formatBranchMutationError(error, "Could not update branch.") },
        { status: 400 }
      );
    }
    await revalidateBranchAndUnitPaths(slug);
    return NextResponse.json({ branch: normalizeAdminBranchRow(data as Record<string, unknown>) });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Invalid branch." }, { status: 400 });
  }
}
