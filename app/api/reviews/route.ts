import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

export interface GuestReviewItem {
  id: string;
  branchSlug: string;
  unitSlug: string | null;
  guestName: string;
  rating: number;
  comment: string;
  verifiedStay: boolean;
  createdAt: string;
}

export interface ReviewSummary {
  average: number;
  total: number;
  breakdown: Record<1 | 2 | 3 | 4 | 5, { count: number; percent: number }>;
}

// Runtime fallback store used only when Supabase guest_reviews table is unavailable
const fallbackReviews: GuestReviewItem[] = [];

function buildSummary(reviews: GuestReviewItem[]): ReviewSummary {
  const counts: Record<1 | 2 | 3 | 4 | 5, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  let sum = 0;

  for (const r of reviews) {
    const clamped = Math.min(5, Math.max(1, Math.round(r.rating))) as 1 | 2 | 3 | 4 | 5;
    counts[clamped] += 1;
    sum += clamped;
  }

  const total = reviews.length;
  const average = total > 0 ? Math.round((sum / total) * 10) / 10 : 0;

  const breakdown = {
    5: { count: counts[5], percent: total > 0 ? Math.round((counts[5] / total) * 100) : 0 },
    4: { count: counts[4], percent: total > 0 ? Math.round((counts[4] / total) * 100) : 0 },
    3: { count: counts[3], percent: total > 0 ? Math.round((counts[3] / total) * 100) : 0 },
    2: { count: counts[2], percent: total > 0 ? Math.round((counts[2] / total) * 100) : 0 },
    1: { count: counts[1], percent: total > 0 ? Math.round((counts[1] / total) * 100) : 0 },
  };

  return { average, total, breakdown };
}

function isMissingTableError(error: { code?: string; message?: string } | null): boolean {
  if (!error) return false;
  return (
    error.code === "42P01" ||
    error.code === "PGRST205" ||
    (error.message || "").toLowerCase().includes("guest_reviews")
  );
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const branchSlug = (searchParams.get("branch") || "").trim().toLowerCase();
  const unitSlug = (searchParams.get("unit") || "").trim().toLowerCase();

  let reviews: GuestReviewItem[] = [];

  try {
    const supabase = createAdminClient();
    let query = supabase
      .from("guest_reviews")
      .select("id, branch_slug, unit_slug, guest_name, rating, comment, verified_stay, created_at")
      .eq("is_approved", true)
      .order("created_at", { ascending: false })
      .limit(100);

    if (branchSlug) {
      query = query.eq("branch_slug", branchSlug);
    }

    const { data, error } = await query;

    if (!error && Array.isArray(data)) {
      reviews = data.map((row) => ({
        id: String(row.id),
        branchSlug: String(row.branch_slug),
        unitSlug: row.unit_slug ? String(row.unit_slug) : null,
        guestName: String(row.guest_name),
        rating: Number(row.rating),
        comment: String(row.comment),
        verifiedStay: Boolean(row.verified_stay),
        createdAt: String(row.created_at),
      }));
    } else if (isMissingTableError(error)) {
      reviews = fallbackReviews.filter((r) => !branchSlug || r.branchSlug === branchSlug);
    }
  } catch {
    reviews = fallbackReviews.filter((r) => !branchSlug || r.branchSlug === branchSlug);
  }

  // If unitSlug is passed, filter to unit-specific reviews when available, or keep branch reviews
  const scopedReviews = unitSlug
    ? reviews.filter((r) => !r.unitSlug || r.unitSlug === unitSlug)
    : reviews;

  return NextResponse.json({
    success: true,
    reviews: scopedReviews,
    summary: buildSummary(scopedReviews),
  });
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      branchSlug?: string;
      unitSlug?: string | null;
      guestName?: string;
      rating?: number;
      comment?: string;
      bookingCode?: string;
    };

    const branchSlug = (body.branchSlug || "").trim().toLowerCase();
    const unitSlug = body.unitSlug ? body.unitSlug.trim().toLowerCase() : null;
    const guestName = (body.guestName || "").trim();
    const comment = (body.comment || "").trim();
    const bookingCode = (body.bookingCode || "").trim().toUpperCase();
    const rating = Number(body.rating);

    if (!branchSlug) {
      return NextResponse.json({ success: false, error: "Branch is required." }, { status: 400 });
    }
    if (guestName.length < 2 || guestName.length > 80) {
      return NextResponse.json(
        { success: false, error: "Please enter your name (2–80 characters)." },
        { status: 400 }
      );
    }
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return NextResponse.json(
        { success: false, error: "Please select a rating between 1 and 5 stars." },
        { status: 400 }
      );
    }
    if (comment.length < 8 || comment.length > 800) {
      return NextResponse.json(
        { success: false, error: "Please share a brief review (8–800 characters)." },
        { status: 400 }
      );
    }

    let verifiedStay = false;

    try {
      const supabase = createAdminClient();

      if (bookingCode) {
        const { data: bookingMatch } = await supabase
          .from("bookings")
          .select("id")
          .eq("booking_code", bookingCode)
          .in("booking_status", ["confirmed", "checked_in", "completed"])
          .maybeSingle();

        if (bookingMatch) {
          verifiedStay = true;
        }
      }

      const { data: inserted, error } = await supabase
        .from("guest_reviews")
        .insert({
          branch_slug: branchSlug,
          unit_slug: unitSlug,
          guest_name: guestName,
          rating,
          comment,
          booking_code: bookingCode || null,
          verified_stay: verifiedStay,
          is_approved: true,
        })
        .select("id, branch_slug, unit_slug, guest_name, rating, comment, verified_stay, created_at")
        .single();

      if (!error && inserted) {
        return NextResponse.json({
          success: true,
          review: {
            id: String(inserted.id),
            branchSlug: String(inserted.branch_slug),
            unitSlug: inserted.unit_slug ? String(inserted.unit_slug) : null,
            guestName: String(inserted.guest_name),
            rating: Number(inserted.rating),
            comment: String(inserted.comment),
            verifiedStay: Boolean(inserted.verified_stay),
            createdAt: String(inserted.created_at),
          } satisfies GuestReviewItem,
        });
      }

      if (!isMissingTableError(error)) {
        return NextResponse.json(
          { success: false, error: error?.message || "Could not save review." },
          { status: 500 }
        );
      }
    } catch {
      // Fall back cleanly when Supabase is not configured in local preview
    }

    const fallbackItem: GuestReviewItem = {
      id: `local-${Date.now()}`,
      branchSlug,
      unitSlug,
      guestName,
      rating,
      comment,
      verifiedStay,
      createdAt: new Date().toISOString(),
    };
    fallbackReviews.unshift(fallbackItem);

    return NextResponse.json({
      success: true,
      review: fallbackItem,
    });
  } catch {
    return NextResponse.json({ success: false, error: "Invalid request payload." }, { status: 400 });
  }
}
