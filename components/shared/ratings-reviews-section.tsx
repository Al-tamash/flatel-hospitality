"use client";

import * as React from "react";
import { Star, CheckCircle2, MessageSquarePlus, ChevronDown, ChevronUp, Loader2 } from "lucide-react";
import type { GuestReviewItem, ReviewSummary } from "@/app/api/reviews/route";
import { cn } from "@/lib/utils";

const EMPTY_SUMMARY: ReviewSummary = {
  average: 0,
  total: 0,
  breakdown: {
    5: { count: 0, percent: 0 },
    4: { count: 0, percent: 0 },
    3: { count: 0, percent: 0 },
    2: { count: 0, percent: 0 },
    1: { count: 0, percent: 0 },
  },
};

function getRatingLabel(avg: number, isAr: boolean): string {
  if (avg >= 4.5) return isAr ? "ممتاز" : "EXCELLENT";
  if (avg >= 4.0) return isAr ? "جيد جداً" : "VERY GOOD";
  if (avg >= 3.0) return isAr ? "جيد" : "GOOD";
  if (avg > 0) return isAr ? "مقبول" : "FAIR";
  return isAr ? "لا توجد تقييمات بعد" : "AWAITING REVIEWS";
}

function formatReviewDate(iso: string, isAr: boolean): string {
  try {
    return new Date(iso).toLocaleDateString(isAr ? "ar-EG" : "en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  } catch {
    return "";
  }
}

interface RatingBadgePillProps {
  branchSlug: string;
  unitSlug?: string;
  isAr?: boolean;
  className?: string;
}

/**
 * Compact header rating pill (matches OYO top-right rating badge).
 * Only displays an average score when real guest reviews exist.
 */
export function RatingBadgePill({
  branchSlug,
  unitSlug,
  isAr = false,
  className,
}: RatingBadgePillProps) {
  const [summary, setSummary] = React.useState<ReviewSummary>(EMPTY_SUMMARY);

  React.useEffect(() => {
    let active = true;
    const params = new URLSearchParams({ branch: branchSlug });
    if (unitSlug) params.set("unit", unitSlug);

    fetch(`/api/reviews?${params.toString()}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { success?: boolean; summary?: ReviewSummary } | null) => {
        if (active && data?.success && data.summary) {
          setSummary(data.summary);
        }
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [branchSlug, unitSlug]);

  return (
    <a
      href="#ratings-reviews"
      className={cn(
        "inline-flex items-center gap-2 rounded-xl border border-line bg-surface/90 hover:border-gold/60 px-3 py-1.5 text-xs transition-colors",
        className
      )}
    >
      {summary.total > 0 ? (
        <>
          <span className="inline-flex items-center gap-1 rounded-md bg-gold px-1.5 py-0.5 font-bold text-ink tabular-nums">
            <span>{summary.average.toFixed(1)}</span>
            <Star className="h-3 w-3 fill-current" aria-hidden="true" />
          </span>
          <span className="text-fg-soft font-medium tabular-nums">
            {summary.total} {isAr ? "تقييم" : summary.total === 1 ? "Rating" : "Ratings"}
          </span>
        </>
      ) : (
        <>
          <Star className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
          <span className="text-fg-soft font-medium">
            {isAr ? "تقييمات النزلاء" : "Guest Reviews"}
          </span>
        </>
      )}
    </a>
  );
}

interface RatingsReviewsSectionProps {
  branchSlug: string;
  unitSlug?: string;
  titleLabel?: string;
  isAr?: boolean;
  className?: string;
}

/**
 * OYO-inspired Ratings & Reviews section:
 * Overall rating card, 5★–1★ distribution bars, review list + Write a Review form.
 */
export function RatingsReviewsSection({
  branchSlug,
  unitSlug,
  isAr = false,
  className,
}: RatingsReviewsSectionProps) {
  const [reviews, setReviews] = React.useState<GuestReviewItem[]>([]);
  const [summary, setSummary] = React.useState<ReviewSummary>(EMPTY_SUMMARY);
  const [loading, setLoading] = React.useState(true);
  const [showAll, setShowAll] = React.useState(false);

  // Review submission state
  const [formOpen, setFormOpen] = React.useState(false);
  const [guestName, setGuestName] = React.useState("");
  const [bookingCode, setBookingCode] = React.useState("");
  const [rating, setRating] = React.useState<number>(5);
  const [comment, setComment] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);
  const [submitError, setSubmitError] = React.useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = React.useState(false);

  const fetchReviewsData = React.useCallback(async () => {
    const params = new URLSearchParams({ branch: branchSlug });
    if (unitSlug) params.set("unit", unitSlug);
    const res = await fetch(`/api/reviews?${params.toString()}`);
    if (!res.ok) return null;
    return (await res.json()) as {
      success?: boolean;
      reviews?: GuestReviewItem[];
      summary?: ReviewSummary;
    };
  }, [branchSlug, unitSlug]);

  React.useEffect(() => {
    let active = true;
    fetchReviewsData()
      .then((data) => {
        if (active && data?.success) {
          setReviews(data.reviews || []);
          setSummary(data.summary || EMPTY_SUMMARY);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [fetchReviewsData]);

  const loadReviews = async () => {
    try {
      const data = await fetchReviewsData();
      if (data?.success) {
        setReviews(data.reviews || []);
        setSummary(data.summary || EMPTY_SUMMARY);
      }
    } catch {
      // keep safe defaults
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    setSubmitSuccess(false);
    setSubmitting(true);

    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          branchSlug,
          unitSlug: unitSlug || null,
          guestName,
          rating,
          comment,
          bookingCode: bookingCode.trim() || undefined,
        }),
      });
      const data = (await res.json()) as { success?: boolean; error?: string };
      if (!res.ok || !data.success) {
        setSubmitError(data.error || "Could not submit review.");
        return;
      }

      setGuestName("");
      setBookingCode("");
      setRating(5);
      setComment("");
      setSubmitSuccess(true);
      setFormOpen(false);
      await loadReviews();
    } catch {
      setSubmitError(
        isAr ? "حدث خطأ أثناء إرسال التقييم." : "Network error while saving your review."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const visibleReviews = showAll ? reviews : reviews.slice(0, 3);
  const starBuckets: Array<5 | 4 | 3 | 2 | 1> = [5, 4, 3, 2, 1];

  return (
    <section
      id="ratings-reviews"
      className={cn("scroll-mt-32 space-y-5", className)}
      aria-labelledby="ratings-heading"
    >
      <div className="flex items-baseline justify-between gap-4 flex-wrap">
        <div>
          <h2 id="ratings-heading" className="font-heading text-fg heading-sub">
            {isAr ? "التقييمات والمراجعات" : "Ratings and reviews"}
          </h2>
          <p className="text-xs text-fg-muted mt-0.5">
            {isAr
              ? "آراء وتقييمات النزلاء الحقيقية لإقاماتهم في فلاتيل."
              : "Feedback shared by Flatel guests about their stay."}
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setFormOpen((prev) => !prev);
            setSubmitSuccess(false);
            setSubmitError(null);
          }}
          className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-surface hover:border-gold px-3.5 py-2 text-xs font-semibold text-gold transition-colors cursor-pointer"
        >
          <MessageSquarePlus className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{isAr ? "أضف تقييمك" : "Write a review"}</span>
        </button>
      </div>

      {/* Overview Box: Left Score Card + Right 5★..1★ Distribution Bars */}
      <div className="rounded-2xl border border-line bg-surface/80 p-5 sm:p-6 grid grid-cols-1 sm:grid-cols-12 gap-6 items-center">
        {/* Left: Overall Score Badge */}
        <div className="sm:col-span-4 flex flex-col items-center justify-center text-center sm:border-e sm:border-line-soft sm:pe-6 space-y-1.5">
          <div className="inline-flex items-center gap-1.5 rounded-xl bg-gold px-3.5 py-1.5 text-ink font-heading text-2xl font-bold tabular-nums shadow-sm">
            <span>{summary.total > 0 ? summary.average.toFixed(1) : "—"}</span>
            <Star className="h-5 w-5 fill-current" aria-hidden="true" />
          </div>
          <span className="text-xs font-bold tracking-wider uppercase text-fg pt-1">
            {getRatingLabel(summary.average, isAr)}
          </span>
          <span className="text-xs text-fg-muted tabular-nums">
            {summary.total > 0
              ? isAr
                ? `بناءً على ${summary.total} تقييم`
                : `${summary.total} ${summary.total === 1 ? "rating" : "ratings"}`
              : isAr
                ? "كن أول من يقيّم الإقامة"
                : "No guest ratings yet"}
          </span>
        </div>

        {/* Right: 5-star to 1-star Progress Bars */}
        <div className="sm:col-span-8 space-y-2">
          {starBuckets.map((star) => {
            const bucket = summary.breakdown[star];
            return (
              <div key={star} className="flex items-center gap-3 text-xs">
                <span className="w-8 shrink-0 flex items-center gap-1 font-medium text-fg tabular-nums">
                  <span>{star}</span>
                  <Star className="h-3 w-3 text-gold fill-gold" aria-hidden="true" />
                </span>
                <div className="flex-1 h-2 rounded-full bg-raised overflow-hidden border border-line-soft">
                  <div
                    className="h-full rounded-full bg-gold transition-all duration-300"
                    style={{ width: `${bucket.percent}%` }}
                  />
                </div>
                <span className="w-10 shrink-0 text-end text-fg-muted tabular-nums">
                  {bucket.percent}%
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Review Submission Form */}
      {formOpen && (
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-line-strong bg-surface p-5 space-y-4"
        >
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-fg">
              {isAr ? "شارك تجربتك في فلاتيل" : "Share your stay feedback"}
            </h3>
            <div className="flex items-center gap-1" role="radiogroup" aria-label="Star rating">
              {[1, 2, 3, 4, 5].map((value) => (
                <button
                  key={value}
                  type="button"
                  role="radio"
                  aria-checked={rating === value}
                  aria-label={`${value} star${value > 1 ? "s" : ""}`}
                  onClick={() => setRating(value)}
                  className="p-1 cursor-pointer transition-transform hover:scale-110"
                >
                  <Star
                    className={cn(
                      "h-5 w-5",
                      value <= rating ? "text-gold fill-gold" : "text-fg-faint"
                    )}
                  />
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="review-guest-name" className="block text-xs text-fg-muted mb-1">
                {isAr ? "الاسم الكامل *" : "Your Name *"}
              </label>
              <input
                id="review-guest-name"
                type="text"
                required
                minLength={2}
                maxLength={80}
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                placeholder={isAr ? "أدخل اسمك" : "e.g. Ayesha Khan"}
                className="w-full h-10 rounded-xl border border-control bg-canvas px-3 text-xs sm:text-sm text-fg placeholder:text-fg-faint focus:outline-none focus:border-gold"
              />
            </div>

            <div>
              <label htmlFor="review-booking-code" className="block text-xs text-fg-muted mb-1">
                {isAr ? "رقم الحجز (اختياري للتحقق)" : "Booking Code (optional, for verified badge)"}
              </label>
              <input
                id="review-booking-code"
                type="text"
                maxLength={30}
                value={bookingCode}
                onChange={(e) => setBookingCode(e.target.value)}
                placeholder="FLT-XXXXX"
                className="w-full h-10 rounded-xl border border-control bg-canvas px-3 text-xs sm:text-sm text-fg placeholder:text-fg-faint focus:outline-none focus:border-gold"
              />
            </div>
          </div>

          <div>
            <label htmlFor="review-comment" className="block text-xs text-fg-muted mb-1">
              {isAr ? "تعليقك عن الإقامة *" : "Your Review *"}
            </label>
            <textarea
              id="review-comment"
              required
              minLength={8}
              maxLength={800}
              rows={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder={
                isAr
                  ? "اكتب عن النظافة والموقع وتجربتك في الشقة..."
                  : "Tell future guests about cleanliness, comfort, and location..."
              }
              className="w-full rounded-xl border border-control bg-canvas p-3 text-xs sm:text-sm text-fg placeholder:text-fg-faint focus:outline-none focus:border-gold"
            />
          </div>

          {submitError && (
            <p className="text-xs text-danger" role="alert">
              {submitError}
            </p>
          )}

          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="px-4 py-2 rounded-xl border border-line text-xs font-medium text-fg-soft hover:text-fg cursor-pointer"
            >
              {isAr ? "إلغاء" : "Cancel"}
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gold text-ink text-xs font-bold hover:bg-gold-bright disabled:opacity-60 cursor-pointer"
            >
              {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              <span>{isAr ? "إرسال التقييم" : "Submit Review"}</span>
            </button>
          </div>
        </form>
      )}

      {submitSuccess && (
        <div className="rounded-xl border border-success/40 bg-surface px-4 py-3 text-xs text-success flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            {isAr
              ? "شكراً لك! تم حفظ تقييمك وإضافته بنجاح."
              : "Thank you! Your review has been added."}
          </span>
        </div>
      )}

      {/* Individual Reviews List */}
      {loading ? (
        <div className="h-24 rounded-2xl border border-line-soft bg-surface/60 animate-pulse" />
      ) : reviews.length > 0 ? (
        <div className="space-y-3">
          {visibleReviews.map((review) => (
            <article
              key={review.id}
              className="rounded-2xl border border-line-soft bg-surface/75 p-4 space-y-2"
            >
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-xs sm:text-sm font-semibold text-fg truncate">
                    {review.guestName}
                  </span>
                  {review.verifiedStay && (
                    <span className="inline-flex items-center gap-1 rounded-full border border-gold/40 bg-raised px-2 py-0.5 text-[11px] font-medium text-gold">
                      <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                      <span>{isAr ? "إقامة مؤكدة" : "Verified Stay"}</span>
                    </span>
                  )}
                  <span className="text-[11px] text-fg-muted">
                    · {formatReviewDate(review.createdAt, isAr)}
                  </span>
                </div>

                <span className="inline-flex items-center gap-1 rounded-md bg-gold/15 border border-gold/30 px-2 py-0.5 text-xs font-bold text-gold tabular-nums">
                  <span>{review.rating}</span>
                  <Star className="h-3 w-3 fill-current" aria-hidden="true" />
                </span>
              </div>

              <p className="text-xs sm:text-sm text-fg-soft leading-relaxed">
                {review.comment}
              </p>
            </article>
          ))}

          {reviews.length > 3 && (
            <button
              type="button"
              onClick={() => setShowAll((prev) => !prev)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-gold hover:text-gold-bright cursor-pointer"
            >
              {showAll ? (
                <>
                  <span>{isAr ? "عرض تقييمات أقل" : "Show fewer reviews"}</span>
                  <ChevronUp className="h-4 w-4" aria-hidden="true" />
                </>
              ) : (
                <>
                  <span>
                    {isAr
                      ? `عرض جميع التقييمات (${reviews.length})`
                      : `See all reviews (${reviews.length})`}
                  </span>
                  <ChevronDown className="h-4 w-4" aria-hidden="true" />
                </>
              )}
            </button>
          )}
        </div>
      ) : (
        <p className="text-xs text-fg-muted">
          {isAr
            ? "لم يترك النزلاء تقييمات لهذه الوحدة بعد. يمكنك مشاركة تجربتك باستخدام زر «أضف تقييمك»."
            : "No guest reviews have been posted here yet. Guests can share their experience using “Write a review” above."}
        </p>
      )}
    </section>
  );
}
