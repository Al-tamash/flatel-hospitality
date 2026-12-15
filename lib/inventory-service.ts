import { RoomDetail, MOCK_ROOMS, RoomSpec, RoomGalleryImage, Amenity, LandmarkItem } from "@/lib/mock-rooms";
import { Branch, BranchNearbyPlace, NearbyPlaceCategory } from "@/lib/constants";
import { BRANCH_PROFILES } from "@/lib/branch-data";
import { createAdminClient } from "@/lib/supabase/admin";

export interface CreateUnitInput {
  title: string;
  category: "1BHK" | "2BHK" | "3BHK" | "4BHK" | "5BHK";
  slug: string;
  branchSlug: string;
  basePricePerNight: number;
  baseAdults: number;
  maxAdults: number;
  maxKids?: number | null;
  extraPersonFeePerNight?: number;
  totalUnits?: number;
  images?: string[];
  isAvailable?: boolean;
  shortDescription?: string;
  fullDescription?: string;
  specs?: Partial<RoomSpec>;
  amenities?: Amenity[];
  landmarks?: LandmarkItem[];
}

export interface UpdateUnitInput {
  title?: string;
  category?: "1BHK" | "2BHK" | "3BHK" | "4BHK" | "5BHK";
  branchSlug?: string;
  basePricePerNight?: number;
  baseAdults?: number;
  maxAdults?: number;
  maxKids?: number | null;
  extraPersonFeePerNight?: number;
  totalUnits?: number;
  images?: string[];
  isAvailable?: boolean;
  shortDescription?: string;
  fullDescription?: string;
  specs?: Partial<RoomSpec>;
  amenities?: Amenity[];
  landmarks?: LandmarkItem[];
}

// In-memory runtime cache for high-speed sub-millisecond responses & offline resiliency
let inMemoryUnits: RoomDetail[] = [];
let lastFetchedAt = 0;
const CACHE_TTL_MS = 15000; // 15 seconds fresh cache, revalidates automatically

function mapDbRowToRoomDetail(row: Record<string, unknown>, branchSlug?: string): RoomDetail {
  const slug = String(row.slug || "").toLowerCase();
  const mockFallback = MOCK_ROOMS.find((m) => m.slug.toLowerCase() === slug || m.id.toLowerCase() === slug);

  const category = (row.category as RoomDetail["category"]) || (mockFallback?.category || "1BHK");
  const typeMapping: Record<string, RoomDetail["type"]> = {
    "1BHK": "1 BHK",
    "2BHK": "2 BHK",
    "3BHK": "3 BHK",
    "4BHK": "4 BHK",
    "5BHK": "5 BHK",
  };

  let metaData: {
    shortDescription?: string;
    fullDescription?: string;
    specs?: Partial<RoomSpec>;
    amenities?: Amenity[];
    landmarks?: LandmarkItem[];
  } = {};

  const rawImages: string[] = Array.isArray(row.images) ? (row.images as string[]) : [];
  const cleanImageUrls: string[] = [];

  for (const item of rawImages) {
    if (typeof item === "string" && item.startsWith("meta:")) {
      try {
        metaData = JSON.parse(item.slice(5));
      } catch (e) {
        console.warn("Failed to parse unit metadata string:", e);
      }
    } else if (typeof item === "string" && item.trim()) {
      cleanImageUrls.push(item);
    }
  }

  const finalImages = cleanImageUrls.length > 0
    ? cleanImageUrls
    : (mockFallback?.gallery.map((g) => g.url || "") || [`/images/flats/flat-${slug}-luxury.jpg`]);

  const gallery: RoomGalleryImage[] = finalImages.map((img, idx) => {
    const matchedMock = mockFallback?.gallery.find((g) => g.url === img);
    const lower = img.toLowerCase();
    const inferredCategory: RoomGalleryImage["category"] = matchedMock?.category
      ?? (lower.includes("kitchen")
        ? "Kitchen"
        : lower.includes("bath") || lower.includes("washroom")
          ? "Bathroom"
          : lower.includes("bedroom")
            ? "Bedroom"
            : lower.includes("branch-")
              ? "Exterior"
              : (idx === 0 ? "Living Area" : idx === 1 ? "Bedroom" : idx === 2 ? "Kitchen" : "Bathroom"));

    return {
      id: `${slug}-img-${idx + 1}`,
      category: inferredCategory,
      alt: matchedMock?.alt || `${row.title || slug} Photography ${idx + 1}`,
      url: img,
    };
  });

  const baseAdults = Number(row.base_adults ?? mockFallback?.baseAdults ?? 2);
  const maxAdults = Number(row.max_adults ?? mockFallback?.maxAdults ?? 4);
  const maxExtra = Math.max(0, maxAdults - baseAdults);

  return {
    id: slug,
    slug,
    aliases: mockFallback?.aliases || [slug, `${slug}-flat`, `${slug}-suite`],
    type: typeMapping[category] || "1 BHK",
    category,
    title: String(row.title || mockFallback?.title || `${category} Luxury Residence`),
    shortDescription:
      metaData.shortDescription ||
      (typeof row.short_description === "string" && row.short_description) ||
      mockFallback?.shortDescription ||
      `Luxury fully furnished ${category} residence featuring premium kitchen, modern air conditioning, and front desk support in Hyderabad.`,
    fullDescription: metaData.fullDescription,
    basePricePerNight: Number(row.base_price_per_night ?? mockFallback?.basePricePerNight ?? 2000),
    baseAdults,
    maxExtraGuests: maxExtra,
    maxAdults,
    maxChildren: row.max_kids !== undefined ? (row.max_kids as number | null) : (mockFallback?.maxChildren ?? 2),
    childCapacityStatus: "confirmed",
    extraPersonFeePerNight: Number(row.extra_person_fee_per_night ?? mockFallback?.extraPersonFeePerNight ?? 500),
    totalUnits: Number(row.total_units ?? mockFallback?.totalUnits ?? 1),
    branchSlug: branchSlug || (row.branch_slug as string) || mockFallback?.branchSlug || "moghal-pura",
    isAvailable: row.is_available !== false,
    capacityLabel: `${baseAdults} Adults Base (Up to ${maxAdults} Guests)`,
    specs: {
      guests: metaData.specs?.guests || mockFallback?.specs?.guests || `Up to ${maxAdults} Guests`,
      bedrooms: metaData.specs?.bedrooms || mockFallback?.specs?.bedrooms || `${category.replace("BHK", "")} Master Bedrooms`,
      kitchen: metaData.specs?.kitchen || mockFallback?.specs?.kitchen || "Fully Equipped Modular Kitchen",
      bathroom: metaData.specs?.bathroom || mockFallback?.specs?.bathroom || "Modern Bathrooms with Softening Geysers",
    },
    gallery,
    amenities: Array.isArray(metaData.amenities) ? metaData.amenities : (mockFallback?.amenities || [
      { name: "High-Speed Wi-Fi", iconName: "Wifi" },
      { name: "Air Conditioning", iconName: "Flame" },
      { name: "Smart Android TV", iconName: "Tv" },
      { name: "Double-Door Refrigerator", iconName: "Refrigerator" },
      { name: "Modular Gas Kitchen", iconName: "UtensilsCrossed" },
      { name: "Water Softening Geyser", iconName: "Droplets" },
      { name: "24/7 Power Inverter", iconName: "Zap" },
      { name: "Passenger Elevator", iconName: "ArrowUpDown" },
    ]),
    landmarks: metaData.landmarks && metaData.landmarks.length > 0 ? metaData.landmarks : undefined,
  };
}

export class InventoryService {
  /** Reads the live unit record for pricing and booking validation. */
  static async getAuthoritativeUnitBySlug(slug: string): Promise<RoomDetail> {
    const cleanSlug = slug.trim().toLowerCase();
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from("units")
      .select(`*, branches:branch_id (slug, name)`)
      .eq("slug", cleanSlug)
      .eq("is_available", true)
      .maybeSingle();

    if (error) throw new Error(`Could not verify property inventory: ${error.message}`);
    if (!data) throw new Error("This property is no longer available for booking.");
    const branchSlug = (data.branches as { slug?: string } | null)?.slug || "moghal-pura";
    return mapDbRowToRoomDetail(data, branchSlug);
  }

  /**
   * Fetches all units from Supabase or cached storage
   */
  static async getAllUnits(options?: { includeInactive?: boolean }): Promise<RoomDetail[]> {
    const now = typeof performance !== "undefined" ? performance.now() : 0;
    const shouldRefresh = now - lastFetchedAt > CACHE_TTL_MS;

    if (!shouldRefresh && lastFetchedAt > 0) {
      return options?.includeInactive ? inMemoryUnits : inMemoryUnits.filter((unit) => unit.isAvailable !== false);
    }

    try {
      const supabase = createAdminClient();
      const { data: dbUnits, error } = await supabase
        .from("units")
        .select(`
          *,
          branches:branch_id (
            slug,
            name
          )
        `)
        .order("base_price_per_night", { ascending: true });

      if (error) throw new Error(`Could not load property inventory: ${error.message}`);

      const mapped = (dbUnits || []).map((u) => {
        const bSlug = (u.branches as { slug?: string } | null)?.slug || "moghal-pura";
        return mapDbRowToRoomDetail(u, bSlug);
      });

      inMemoryUnits = mapped;
      lastFetchedAt = now;
      return options?.includeInactive ? mapped : mapped.filter((unit) => unit.isAvailable !== false);
    } catch (err) {
      throw err instanceof Error ? err : new Error("Could not load property inventory.");
    }
  }

  /**
   * Fetches a single unit by slug or id
   */
  static async getUnitBySlug(slug: string): Promise<RoomDetail | null> {
    const cleanSlug = slug.trim().toLowerCase();
    const all = await this.getAllUnits({ includeInactive: true });
    
    const found = all.find(
      (u) =>
        u.slug.toLowerCase() === cleanSlug ||
        u.id.toLowerCase() === cleanSlug ||
        u.aliases?.some((a) => a.toLowerCase() === cleanSlug)
    );

    if (found) return found;

    // Check directly in Supabase if not found in list
    try {
      const supabase = createAdminClient();
      const { data, error } = await supabase
        .from("units")
        .select(`
          *,
          branches:branch_id (
            slug,
            name
          )
        `)
        .eq("slug", cleanSlug)
        .maybeSingle();

      if (!error && data) {
        const bSlug = (data.branches as { slug?: string } | null)?.slug || "moghal-pura";
        const mapped = mapDbRowToRoomDetail(data, bSlug);
        // update cache
        inMemoryUnits = [...inMemoryUnits.filter((u) => u.slug !== mapped.slug), mapped];
        return mapped;
      }
    } catch {
      // ignore
    }

    return null;
  }

  /**
   * Fetches units assigned to a specific branch
   */
  static async getUnitsByBranch(branchSlug: string): Promise<RoomDetail[]> {
    const all = await this.getAllUnits();
    const clean = branchSlug.trim().toLowerCase();
    return all.filter((u) => (u.branchSlug || "").toLowerCase() === clean);
  }

  /**
   * Creates a new unit in Supabase and syncs to memory
   */
  static async createUnit(input: CreateUnitInput): Promise<RoomDetail> {
    const supabase = createAdminClient();

    // Look up branch_id
    const { data: branchData, error: branchError } = await supabase
      .from("branches")
      .select("id")
      .eq("slug", input.branchSlug)
      .eq("status", "active")
      .maybeSingle();

    if (branchError || !branchData) throw new Error("Select an active branch.");
    const branchId = branchData.id;

    const cleanImages = (input.images || []).filter((img) => !img.startsWith("meta:"));
    if (cleanImages.length === 0) {
      cleanImages.push(`/images/flats/flat-${input.slug}-luxury.jpg`);
    }

    const metaPayload: Record<string, unknown> = {};
    if (input.shortDescription) metaPayload.shortDescription = input.shortDescription;
    if (input.fullDescription) metaPayload.fullDescription = input.fullDescription;
    if (input.specs) metaPayload.specs = input.specs;
    if (input.amenities) metaPayload.amenities = input.amenities;
    if (input.landmarks) metaPayload.landmarks = input.landmarks;

    const imagesToSave = Object.keys(metaPayload).length > 0
      ? [...cleanImages, `meta:${JSON.stringify(metaPayload)}`]
      : cleanImages;

    const payload = {
      branch_id: branchId,
      slug: input.slug.toLowerCase().trim(),
      title: input.title.trim(),
      category: input.category,
      base_price_per_night: input.basePricePerNight,
      base_adults: input.baseAdults,
      max_adults: input.maxAdults,
      max_kids: input.maxKids ?? 2,
      extra_person_fee_per_night: input.extraPersonFeePerNight ?? 500,
      total_units: input.totalUnits ?? 1,
      images: imagesToSave,
      is_available: input.isAvailable ?? true,
    };

    const { data, error } = await supabase
      .from("units")
      .insert(payload)
      .select(`
        *,
        branches:branch_id (
          slug,
          name
        )
      `)
      .single();

    if (error) {
      throw new Error(`Failed to create unit in database: ${error.message}`);
    }

    const bSlug = (data.branches as { slug?: string } | null)?.slug || input.branchSlug;
    const newDetail = mapDbRowToRoomDetail(data, bSlug);
    
    // Invalidate and refresh cache
    lastFetchedAt = 0;

    return newDetail;
  }

  /**
   * Updates an existing unit in Supabase
   */
  static async updateUnit(slug: string, updates: UpdateUnitInput): Promise<RoomDetail> {
    const supabase = createAdminClient();
    const cleanSlug = slug.toLowerCase().trim();

    const dbUpdates: Record<string, unknown> = {};

    if (updates.title !== undefined) dbUpdates.title = updates.title;
    if (updates.category !== undefined) dbUpdates.category = updates.category;
    if (updates.basePricePerNight !== undefined) dbUpdates.base_price_per_night = updates.basePricePerNight;
    if (updates.baseAdults !== undefined) dbUpdates.base_adults = updates.baseAdults;
    if (updates.maxAdults !== undefined) dbUpdates.max_adults = updates.maxAdults;
    if (updates.maxKids !== undefined) dbUpdates.max_kids = updates.maxKids;
    if (updates.extraPersonFeePerNight !== undefined) dbUpdates.extra_person_fee_per_night = updates.extraPersonFeePerNight;
    if (updates.totalUnits !== undefined) dbUpdates.total_units = updates.totalUnits;
    if (updates.isAvailable !== undefined) dbUpdates.is_available = updates.isAvailable;

    const hasMetaUpdates =
      updates.images !== undefined ||
      updates.shortDescription !== undefined ||
      updates.fullDescription !== undefined ||
      updates.specs !== undefined ||
      updates.amenities !== undefined ||
      updates.landmarks !== undefined;

    if (hasMetaUpdates) {
      const { data: currentRow, error: currentError } = await supabase
        .from("units")
        .select(`
          *,
          branches:branch_id (
            slug,
            name
          )
        `)
        .eq("slug", cleanSlug)
        .maybeSingle();

      if (currentError) {
        throw new Error(`Could not load existing unit ${cleanSlug}: ${currentError.message}`);
      }
      if (!currentRow) {
        throw new Error(`Residence ${cleanSlug} not found.`);
      }

      const existingBranchSlug = (currentRow.branches as { slug?: string } | null)?.slug || "moghal-pura";
      const existing = mapDbRowToRoomDetail(currentRow, existingBranchSlug);

      const cleanImages = updates.images !== undefined
        ? updates.images.filter((img) => !img.startsWith("meta:"))
        : existing.gallery.map((g) => g.url || "").filter(Boolean);

      const metaPayload = {
        shortDescription: updates.shortDescription !== undefined ? updates.shortDescription : existing.shortDescription,
        fullDescription: updates.fullDescription !== undefined ? updates.fullDescription : existing.fullDescription,
        specs: updates.specs !== undefined ? updates.specs : existing.specs,
        amenities: updates.amenities !== undefined ? updates.amenities : existing.amenities,
        landmarks: updates.landmarks !== undefined ? updates.landmarks : existing.landmarks,
      };

      dbUpdates.images = [...cleanImages, `meta:${JSON.stringify(metaPayload)}`];
    }

    if (updates.branchSlug) {
      const { data: branchData, error: branchError } = await supabase
        .from("branches")
        .select("id")
        .eq("slug", updates.branchSlug.toLowerCase().trim())
        .eq("status", "active")
        .maybeSingle();

      if (branchError || !branchData) throw new Error("Select an active branch.");
      dbUpdates.branch_id = branchData.id;
    }

    const { data, error } = await supabase
      .from("units")
      .update(dbUpdates)
      .eq("slug", cleanSlug)
      .select(`
        *,
        branches:branch_id (
          slug,
          name
        )
      `)
      .single();

    if (error) {
      throw new Error(`Failed to update unit ${cleanSlug}: ${error.message}`);
    }

    const bSlug = (data.branches as { slug?: string } | null)?.slug || updates.branchSlug || "moghal-pura";
    const updatedDetail = mapDbRowToRoomDetail(data, bSlug);

    // Update memory cache
    lastFetchedAt = 0;

    return updatedDetail;
  }

  /**
   * Deletes a unit from Supabase after verifying no active or upcoming reservations reference it
   */
  static async deleteUnit(slug: string): Promise<boolean> {
    const supabase = createAdminClient();
    const cleanSlug = slug.toLowerCase().trim();
    const today = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Kolkata", dateStyle: "short" }).format(new Date());

    const { data: activeBookings, error: bookingCheckError } = await supabase
      .from("bookings")
      .select("booking_code")
      .eq("unit_id", cleanSlug)
      .in("booking_status", ["confirmed", "checked_in"])
      .gte("check_out_date", today)
      .limit(5);

    if (bookingCheckError) {
      throw new Error("Could not verify existing reservations for this residence.");
    }
    if (activeBookings && activeBookings.length > 0) {
      const codes = activeBookings.map((b) => b.booking_code).join(", ");
      throw new Error(`Cannot delete this residence while active bookings exist (${codes}). Mark it hidden/unavailable instead.`);
    }

    await supabase.from("blocked_dates").delete().eq("unit_id", cleanSlug);

    const { error } = await supabase
      .from("units")
      .delete()
      .eq("slug", cleanSlug);

    if (error) {
      throw new Error("Failed to delete residence from database.");
    }

    inMemoryUnits = inMemoryUnits.filter((u) => u.slug !== cleanSlug);
    lastFetchedAt = 0;
    return true;
  }

  /**
   * Retrieves all branches from Supabase
   */
  static async getAllBranches(): Promise<Branch[]> {
    try {
      const supabase = createAdminClient();
      const { data, error } = await supabase.from("branches").select("*");
      if (error) throw error;
      if (data) {
        return data.map((b) => {
          const fallbackCoords = BRANCH_PROFILES[b.slug]?.coordinates;
          const lat = typeof b.latitude === "number" && Number.isFinite(b.latitude) ? b.latitude : (fallbackCoords?.[0] ?? null);
          const lng = typeof b.longitude === "number" && Number.isFinite(b.longitude) ? b.longitude : (fallbackCoords?.[1] ?? null);
          const rawPlaces: unknown[] = Array.isArray(b.nearby_places) ? b.nearby_places : [];
          const nearbyPlaces: BranchNearbyPlace[] = rawPlaces
            .filter((item: unknown): item is Record<string, unknown> => Boolean(item) && typeof item === "object")
            .map((item: Record<string, unknown>, idx: number) => {
              const category: NearbyPlaceCategory =
                item.category === "hospital" || item.category === "heritage" || item.category === "transit"
                  ? item.category
                  : "heritage";
              return {
                id: typeof item.id === "string" && item.id ? item.id : `place-${idx + 1}`,
                name: typeof item.name === "string" ? item.name : "",
                nameAr: typeof item.nameAr === "string" ? item.nameAr : undefined,
                category,
                latitude: typeof item.latitude === "number" && Number.isFinite(item.latitude) ? item.latitude : null,
                longitude: typeof item.longitude === "number" && Number.isFinite(item.longitude) ? item.longitude : null,
                distanceKm: typeof item.distanceKm === "number" && Number.isFinite(item.distanceKm) ? item.distanceKm : null,
              };
            })
            .filter((item: BranchNearbyPlace) => item.name.length > 0);

          return {
            id: b.slug,
            slug: b.slug,
            name: b.name,
            address: b.address,
            googleMapsUrl: b.google_maps_url || "",
            status: b.status || "active",
            latitude: lat,
            longitude: lng,
            nearbyPlaces,
          };
        });
      }
    } catch (error) {
      throw error instanceof Error ? error : new Error("Could not load branches.");
    }
    return [];
  }

  static async getBranchBySlug(slug: string): Promise<Branch | undefined> {
    const clean = slug.trim().toLowerCase();
    if (!clean) return undefined;
    const branches = await this.getAllBranches();
    return branches.find((b) => b.slug === clean);
  }

}

