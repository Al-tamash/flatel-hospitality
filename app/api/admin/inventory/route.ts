import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { InventoryService } from "@/lib/inventory-service";
import { verifyAdminRequest } from "@/lib/auth-guard";
import { isSupportedImageSource } from "@/lib/r2/upload";
import { AMENITY_ICON_NAMES, inferAmenityIconName } from "@/lib/amenities-catalog";
import type { Amenity } from "@/lib/mock-rooms";

function normalizeSubmittedAmenities(rawAmenities: unknown): Amenity[] | null {
  if (!Array.isArray(rawAmenities) || rawAmenities.length > 60) {
    return null;
  }

  const normalized: Amenity[] = [];
  const seen = new Set<string>();

  for (const entry of rawAmenities) {
    if (!entry || typeof entry !== "object") return null;
    const record = entry as Record<string, unknown>;
    const rawName = typeof record.name === "string" ? record.name.trim() : "";
    if (!rawName || rawName.length > 80) return null;

    if (record.description !== undefined && (typeof record.description !== "string" || record.description.length > 160)) {
      return null;
    }

    const iconCandidate = typeof record.iconName === "string" ? record.iconName : "";
    const iconName = (AMENITY_ICON_NAMES as readonly string[]).includes(iconCandidate)
      ? (iconCandidate as Amenity["iconName"])
      : inferAmenityIconName(rawName);

    const key = rawName.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);

    normalized.push({
      name: rawName,
      description: typeof record.description === "string" ? record.description.trim() : undefined,
      iconName,
    });
  }

  return normalized;
}

function revalidatePublicInventoryPaths(slug?: string) {
  try {
    revalidatePath("/");
    revalidatePath("/ar");
    revalidatePath("/properties");
    revalidatePath("/ar/properties");
    revalidatePath("/branches");
    revalidatePath("/ar/branches");
    if (slug) {
      revalidatePath(`/properties/${slug}`);
      revalidatePath(`/ar/properties/${slug}`);
    }
  } catch {
    // Non-Next runtimes (e.g. unit tests) may not have a revalidation store.
  }
}

/** Mirrors the create-time rules for whichever fields an edit actually sends. */
function validateUnitUpdates(updates: Record<string, unknown>): string | null {
  const isCount = (value: unknown, min: number) => typeof value === "number" && Number.isSafeInteger(value) && value >= min;

  if (updates.title !== undefined && (typeof updates.title !== "string" || !updates.title.trim() || updates.title.length > 100)) {
    return "Enter a title up to 100 characters.";
  }
  if (updates.category !== undefined && !["1BHK", "2BHK", "3BHK", "4BHK", "5BHK"].includes(updates.category as string)) {
    return "Choose a valid flat category.";
  }
  if (updates.basePricePerNight !== undefined && !isCount(updates.basePricePerNight, 1)) return "Enter a valid nightly price.";
  if (updates.baseAdults !== undefined && !isCount(updates.baseAdults, 1)) return "Enter a valid base adult count.";
  if (updates.maxAdults !== undefined && !isCount(updates.maxAdults, 1)) return "Enter a valid maximum adult count.";
  if (
    typeof updates.baseAdults === "number" &&
    typeof updates.maxAdults === "number" &&
    updates.maxAdults < updates.baseAdults
  ) {
    return "Maximum adults cannot be below the base adults.";
  }
  if (updates.maxKids !== undefined && updates.maxKids !== null && !isCount(updates.maxKids, 0)) return "Enter a valid child capacity.";
  if (updates.extraPersonFeePerNight !== undefined && !isCount(updates.extraPersonFeePerNight, 0)) return "Enter a valid extra-person fee.";
  if (updates.totalUnits !== undefined && !isCount(updates.totalUnits, 1)) return "Enter a valid unit count.";
  if (updates.isAvailable !== undefined && typeof updates.isAvailable !== "boolean") return "Invalid availability flag.";
  if (updates.shortDescription !== undefined && (typeof updates.shortDescription !== "string" || !updates.shortDescription.trim() || updates.shortDescription.length > 400)) {
    return "Enter a short description up to 400 characters.";
  }
  if (updates.fullDescription !== undefined && (typeof updates.fullDescription !== "string" || !updates.fullDescription.trim() || updates.fullDescription.length > 3000)) {
    return "Enter a full description up to 3000 characters.";
  }

  if (updates.images !== undefined) {
    const images = updates.images;
    if (
      !Array.isArray(images) ||
      images.length === 0 ||
      images.length > 12 ||
      !images.every((image) => typeof image === "string" && isSupportedImageSource(image.trim()))
    ) {
      return "Add between 1 and 12 photos hosted on the photo storage or this site.";
    }
  }
  if (updates.amenities !== undefined) {
    const normalizedAmenities = normalizeSubmittedAmenities(updates.amenities);
    if (!normalizedAmenities) {
      return "Enter up to 60 valid amenities (each up to 80 characters).";
    }
    updates.amenities = normalizedAmenities;
  }
  return null;
}

export async function GET(req: NextRequest) {
  try {
    const authCheck = await verifyAdminRequest(req);
    if (!authCheck.authorized) {
      return NextResponse.json(
        { success: false, error: authCheck.error || "Unauthorized access." },
        { status: authCheck.status || 401 }
      );
    }

    const units = await InventoryService.getAllUnits({ includeInactive: true });
    const branches = await InventoryService.getAllBranches();

    return NextResponse.json({
      success: true,
      units,
      branches,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to load inventory.";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const authCheck = await verifyAdminRequest(req);
    if (!authCheck.authorized) {
      return NextResponse.json(
        { success: false, error: authCheck.error || "Unauthorized access." },
        { status: authCheck.status || 401 }
      );
    }

    const body = await req.json();
    const {
      title,
      category,
      slug,
      branchSlug,
      basePricePerNight,
      baseAdults,
      maxAdults,
      maxKids,
      extraPersonFeePerNight,
      totalUnits,
      images,
      isAvailable,
    } = body;

    const allowedCategories = ["1BHK", "2BHK", "3BHK", "4BHK", "5BHK"];
    const cleanTitle = typeof title === "string" ? title.trim() : "";
    const cleanSlug = typeof slug === "string" ? slug.trim().toLowerCase() : "";
    const cleanBranchSlug = typeof branchSlug === "string" ? branchSlug.trim().toLowerCase() : "";
    const price = Number(basePricePerNight);
    const baseAdultCount = Number(baseAdults);
    const maxAdultCount = Number(maxAdults);
    const childCount = Number(maxKids);
    const extraFee = Number(extraPersonFeePerNight);
    const unitCount = Number(totalUnits);
    const cleanImages = Array.isArray(images)
      ? images.filter((image): image is string => typeof image === "string" && image.trim().length > 0).map((image) => image.trim())
      : [];
    const normalizedAmenities = body.amenities === undefined ? [] : normalizeSubmittedAmenities(body.amenities);
    const validAmenities = normalizedAmenities !== null;
    const specs = body.specs && typeof body.specs === "object" ? body.specs as Record<string, unknown> : {};
    const descriptionFields = [body.shortDescription, body.fullDescription, specs.guests, specs.bedrooms, specs.bathroom, specs.kitchen];
    const hasRequiredDescriptions = descriptionFields.every((value) => typeof value === "string" && value.trim().length > 0);
    const branches = await InventoryService.getAllBranches();

    if (!cleanTitle || cleanTitle.length > 100 || !cleanSlug || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(cleanSlug) || cleanSlug.length > 50 || !cleanBranchSlug || !allowedCategories.includes(category) || !branches.some((branch) => branch.slug === cleanBranchSlug && branch.status === "active") || !Number.isSafeInteger(price) || price <= 0 || !Number.isSafeInteger(baseAdultCount) || baseAdultCount < 1 || !Number.isSafeInteger(maxAdultCount) || maxAdultCount < baseAdultCount || !Number.isSafeInteger(childCount) || childCount < 0 || !Number.isSafeInteger(extraFee) || extraFee < 0 || !Number.isSafeInteger(unitCount) || unitCount < 1 || cleanImages.length === 0 || cleanImages.length > 12 || !cleanImages.every(isSupportedImageSource) || !hasRequiredDescriptions || !validAmenities) {
      return NextResponse.json(
        { success: false, error: "Enter a valid category, branch, price, capacity, at least one photo, and verified residence details." },
        { status: 400 }
      );
    }

    const created = await InventoryService.createUnit({
      title: cleanTitle,
      category,
      slug: cleanSlug,
      branchSlug: cleanBranchSlug,
      basePricePerNight: price,
      baseAdults: baseAdultCount,
      maxAdults: maxAdultCount,
      maxKids: childCount,
      extraPersonFeePerNight: extraFee,
      totalUnits: unitCount,
      images: cleanImages,
      isAvailable: isAvailable ?? true,
      shortDescription: (body.shortDescription as string).trim(),
      fullDescription: (body.fullDescription as string).trim(),
      specs: Object.fromEntries(Object.entries(specs).map(([key, value]) => [key, typeof value === "string" ? value.trim() : value])),
      amenities: normalizedAmenities ?? [],
      landmarks: body.landmarks,
    });

    revalidatePublicInventoryPaths(created.slug);
    return NextResponse.json({ success: true, unit: created });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to create unit.";
    return NextResponse.json({ success: false, error: message }, { status: 400 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const authCheck = await verifyAdminRequest(req);
    if (!authCheck.authorized) {
      return NextResponse.json(
        { success: false, error: authCheck.error || "Unauthorized access." },
        { status: authCheck.status || 401 }
      );
    }

    const body = await req.json();
    const { slug, ...updates } = body;

    if (!slug) {
      return NextResponse.json({ success: false, error: "Missing unit slug." }, { status: 400 });
    }

    const invalid = validateUnitUpdates(updates);
    if (invalid) {
      return NextResponse.json({ success: false, error: invalid }, { status: 400 });
    }

    if (typeof updates.baseAdults === "number" || typeof updates.maxAdults === "number") {
      const existing = await InventoryService.getUnitBySlug(String(slug));
      if (!existing) {
        return NextResponse.json({ success: false, error: "Residence not found." }, { status: 404 });
      }
      const nextBase = typeof updates.baseAdults === "number" ? updates.baseAdults : existing.baseAdults;
      const nextMax = typeof updates.maxAdults === "number" ? updates.maxAdults : existing.maxAdults;
      if (nextMax < nextBase) {
        return NextResponse.json({ success: false, error: "Maximum adults cannot be below the base adults." }, { status: 400 });
      }
    }

    const updated = await InventoryService.updateUnit(slug, updates);
    revalidatePublicInventoryPaths(updated.slug);
    return NextResponse.json({ success: true, unit: updated });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to update unit.";
    return NextResponse.json({ success: false, error: message }, { status: 400 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const authCheck = await verifyAdminRequest(req);
    if (!authCheck.authorized) {
      return NextResponse.json(
        { success: false, error: authCheck.error || "Unauthorized access." },
        { status: authCheck.status || 401 }
      );
    }

    const { searchParams } = new URL(req.url);
    const slug = searchParams.get("slug");

    if (!slug) {
      return NextResponse.json({ success: false, error: "Missing unit slug." }, { status: 400 });
    }

    await InventoryService.deleteUnit(slug);
    revalidatePublicInventoryPaths(slug);
    return NextResponse.json({ success: true, message: `Unit ${slug} deleted successfully.` });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to delete unit.";
    return NextResponse.json({ success: false, error: message }, { status: 400 });
  }
}

