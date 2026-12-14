import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { verifyAdminRequest } from "@/lib/auth-guard";
import { createAdminClient } from "@/lib/supabase/admin";
import { validateBranch, type BranchInput } from "@/lib/branch-validation.mjs";

export async function GET(req: NextRequest) {
  const auth = await verifyAdminRequest(req);
  if (!auth.authorized) return NextResponse.json({ error: auth.error }, { status: 401 });
  const { data, error } = await createAdminClient().from("branches").select("slug,name,address,google_maps_url,status").order("name");
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ branches: data });
}

export async function POST(req: NextRequest) {
  const auth = await verifyAdminRequest(req);
  if (!auth.authorized) return NextResponse.json({ error: auth.error }, { status: 401 });
  try {
    const branch = validateBranch(await req.json() as BranchInput);
    const { data, error } = await createAdminClient().from("branches").insert(branch).select().single();
    if (error) return NextResponse.json({ error: "Could not create branch. Check if the URL slug already exists." }, { status: 400 });
    try {
      revalidatePath("/");
      revalidatePath("/ar");
      revalidatePath("/branches");
      revalidatePath("/ar/branches");
      revalidatePath(`/branches/${branch.slug}`);
      revalidatePath(`/ar/branches/${branch.slug}`);
    } catch {}
    return NextResponse.json({ branch: data }, { status: 201 });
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
    if (error) return NextResponse.json({ error: "Could not update branch." }, { status: 400 });
    try {
      revalidatePath("/");
      revalidatePath("/ar");
      revalidatePath("/branches");
      revalidatePath("/ar/branches");
      revalidatePath(`/branches/${slug}`);
      revalidatePath(`/ar/branches/${slug}`);
    } catch {}
    return NextResponse.json({ branch: data });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Invalid branch." }, { status: 400 });
  }
}
