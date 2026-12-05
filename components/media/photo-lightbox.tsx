"use client";

import * as React from "react";
import { Dialog } from "@base-ui/react/dialog";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { nextIndex, swipeStep } from "@/lib/carousel/autoplay";
import { getGalleryCategoryLabel, normalizeGalleryCategory } from "@/lib/carousel/gallery";
import { SafeImage } from "@/components/media/safe-image";

export interface LightboxPhoto {
  url: string;
  alt: string;
  category?: string;
  placeholder?: boolean;
}

interface PhotoLightboxProps {
  photos: LightboxPhoto[];
  index: number;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onIndexChange: (index: number) => void;
  title: string;
  isAr: boolean;
}

interface CategoryGroup {
  key: string;
  label: string;
  count: number;
  firstDisplayIndex: number;
}

const roundButton =
  "flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-line-strong bg-surface/95 text-fg shadow-lg transition-colors hover:border-gold hover:text-gold";

/**
 * Full-screen photo viewer with top category tabs (`Category (count)` + active underline),
 * centered category caption beneath the main image, and a scrollable bottom filmstrip.
 * Preserves Flatel's obsidian-and-gold palette, keyboard navigation, RTL mirroring, and touch swipe.
 */
export function PhotoLightbox({ photos, index, open, onOpenChange, onIndexChange, title, isAr }: PhotoLightboxProps) {
  const touchStartX = React.useRef<number | null>(null);
  const activeThumb = React.useRef<HTMLButtonElement>(null);
  const activeTab = React.useRef<HTMLButtonElement>(null);
  const thumbListRef = React.useRef<HTMLUListElement>(null);

  // Group photos cleanly by category while keeping a bidirectional map back to original `photos` indices
  const { orderedItems, categoryGroups, originalToDisplay } = React.useMemo(() => {
    const itemsWithCategory = photos.map((photo, originalIndex) => ({
      photo,
      originalIndex,
      categoryKey: normalizeGalleryCategory(photo.category) ?? "",
    }));

    const hasCategories = itemsWithCategory.some((item) => Boolean(item.categoryKey));

    if (!hasCategories) {
      const map = new Map<number, number>();
      itemsWithCategory.forEach((item, i) => map.set(item.originalIndex, i));
      return {
        orderedItems: itemsWithCategory,
        categoryGroups: [] as CategoryGroup[],
        originalToDisplay: map,
      };
    }

    const fallbackKey = "Room";
    const bucketOrder: string[] = [];
    const buckets = new Map<string, typeof itemsWithCategory>();

    for (const item of itemsWithCategory) {
      const key = item.categoryKey || fallbackKey;
      if (!buckets.has(key)) {
        bucketOrder.push(key);
        buckets.set(key, []);
      }
      buckets.get(key)!.push({ ...item, categoryKey: key });
    }

    const ordered: typeof itemsWithCategory = [];
    const groups: CategoryGroup[] = [];
    const map = new Map<number, number>();

    for (const key of bucketOrder) {
      const bucket = buckets.get(key)!;
      const firstDisplayIndex = ordered.length;
      groups.push({
        key,
        label: getGalleryCategoryLabel(key, isAr),
        count: bucket.length,
        firstDisplayIndex,
      });
      for (const item of bucket) {
        map.set(item.originalIndex, ordered.length);
        ordered.push(item);
      }
    }

    return {
      orderedItems: ordered,
      categoryGroups: groups,
      originalToDisplay: map,
    };
  }, [photos, isAr]);

  const total = orderedItems.length;
  const displayIndex = originalToDisplay.get(index) ?? 0;
  const currentItem = orderedItems[displayIndex] ?? orderedItems[0];
  const current = currentItem?.photo;
  const activeCategoryKey = currentItem?.categoryKey ?? "";

  const goToDisplayIndex = React.useCallback(
    (targetDisplayIdx: number) => {
      const target = orderedItems[targetDisplayIdx];
      if (target) onIndexChange(target.originalIndex);
    },
    [orderedItems, onIndexChange]
  );

  const step = React.useCallback(
    (delta: 1 | -1) => goToDisplayIndex(nextIndex(displayIndex, total, delta)),
    [displayIndex, total, goToDisplayIndex]
  );

  const scrollThumbs = (dir: 1 | -1) => {
    const el = thumbListRef.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({
      left: dir * (isAr ? -1 : 1) * 280,
      behavior: reduce ? "auto" : "smooth",
    });
  };

  // Keep active thumbnail & active category tab centered in view
  React.useEffect(() => {
    if (!open) return;
    activeThumb.current?.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
    activeTab.current?.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
  }, [open, displayIndex]);

  if (!current) return null;

  const onKeyDown = (event: React.KeyboardEvent) => {
    const forwardKey = isAr ? "ArrowLeft" : "ArrowRight";
    const backKey = isAr ? "ArrowRight" : "ArrowLeft";
    if (event.key === forwardKey) {
      event.preventDefault();
      step(1);
    } else if (event.key === backKey) {
      event.preventDefault();
      step(-1);
    } else if (event.key === "Home") {
      event.preventDefault();
      goToDisplayIndex(0);
    } else if (event.key === "End") {
      event.preventDefault();
      goToDisplayIndex(total - 1);
    }
  };

  const onTouchStart = (event: React.TouchEvent) => {
    touchStartX.current = event.touches[0]?.clientX ?? null;
  };
  const onTouchEnd = (event: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const delta = (event.changedTouches[0]?.clientX ?? touchStartX.current) - touchStartX.current;
    touchStartX.current = null;
    const move = swipeStep(delta, isAr ? "rtl" : "ltr");
    if (move !== 0) step(move);
  };

  const activeCategoryLabel = activeCategoryKey
    ? getGalleryCategoryLabel(activeCategoryKey, isAr)
    : "";
  const counter = isAr ? `${displayIndex + 1} / ${total}` : `${displayIndex + 1} / ${total}`;

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange} modal>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-[60] bg-canvas/96 backdrop-blur-md" />
        <Dialog.Popup
          dir={isAr ? "rtl" : "ltr"}
          onKeyDown={onKeyDown}
          className="fixed inset-0 z-[61] flex flex-col text-fg outline-none animate-in fade-in duration-200"
        >
          {/* ========================================================== */}
          {/* 1. TOP CATEGORY TAB BAR + CLOSE BUTTON (CLIENT REFERENCE)  */}
          {/* ========================================================== */}
          <div className="relative shrink-0 border-b border-line-soft bg-canvas/85">
            <Dialog.Title className="sr-only">
              {isAr ? `معرض صور ${title}` : `${title} — photo gallery`}
            </Dialog.Title>

            <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
              {categoryGroups.length > 0 ? (
                <div
                  role="tablist"
                  aria-label={isAr ? "فئات الصور" : "Photo categories"}
                  className="no-scrollbar flex flex-1 items-center justify-start sm:justify-center gap-5 sm:gap-7 overflow-x-auto pe-2"
                >
                  {categoryGroups.map((group) => {
                    const isActive = group.key === activeCategoryKey;
                    return (
                      <button
                        key={group.key}
                        ref={isActive ? activeTab : undefined}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        onClick={() => goToDisplayIndex(group.firstDisplayIndex)}
                        className={cn(
                          "relative shrink-0 whitespace-nowrap py-4 text-xs sm:text-sm font-sans transition-colors cursor-pointer",
                          isActive
                            ? "font-semibold text-fg"
                            : "font-medium text-fg-soft hover:text-fg"
                        )}
                      >
                        <span>
                          {group.label}{" "}
                          <span className={cn("tabular-nums", isActive ? "text-gold" : "text-fg-muted")}>
                            ({group.count})
                          </span>
                        </span>
                        {isActive && (
                          <span
                            aria-hidden="true"
                            className="absolute inset-x-0 bottom-0 h-[2px] rounded-full bg-gold"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="min-w-0 py-3.5">
                  <p className="truncate font-heading text-lg font-medium text-fg">
                    {title}
                  </p>
                </div>
              )}

              <Dialog.Close
                className={cn(roundButton, "h-10 w-10 my-2")}
                aria-label={isAr ? "إغلاق المعرض" : "Close gallery"}
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </Dialog.Close>
            </div>
          </div>

          {/* ========================================================== */}
          {/* 2. CENTER PHOTO STAGE + SIDE NAVIGATION ARROWS             */}
          {/* ========================================================== */}
          <div className="relative flex min-h-0 flex-1 items-center justify-center px-4 pt-5 pb-2 sm:px-20">
            <div
              className="relative h-full w-full max-w-5xl"
              onTouchStart={onTouchStart}
              onTouchEnd={onTouchEnd}
            >
              <SafeImage
                key={`${current.url}-${displayIndex}`}
                src={current.url}
                alt={current.alt}
                fill
                sizes="100vw"
                quality={85}
                className="object-contain animate-in fade-in duration-300"
              />
            </div>

            {total > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => step(-1)}
                  className={cn(roundButton, "absolute start-3 top-1/2 -translate-y-1/2 sm:start-6")}
                  aria-label={isAr ? "الصورة السابقة" : "Previous photo"}
                >
                  <ChevronLeft className="h-5 w-5 rtl:rotate-180" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => step(1)}
                  className={cn(roundButton, "absolute end-3 top-1/2 -translate-y-1/2 sm:end-6")}
                  aria-label={isAr ? "الصورة التالية" : "Next photo"}
                >
                  <ChevronRight className="h-5 w-5 rtl:rotate-180" aria-hidden="true" />
                </button>
              </>
            )}
          </div>

          {/* ========================================================== */}
          {/* 3. CENTERED CATEGORY CAPTION + BOTTOM THUMBNAIL FILMSTRIP  */}
          {/* ========================================================== */}
          <div className="shrink-0 px-4 pt-2 pb-4 sm:px-6 sm:pb-5 space-y-3">
            {/* Active photo category label + counter */}
            <div
              className="flex items-center justify-center gap-2 text-center"
              aria-live="polite"
            >
              {activeCategoryLabel && (
                <span className="text-sm sm:text-base font-medium text-fg">
                  {activeCategoryLabel}
                </span>
              )}
              {activeCategoryLabel && (
                <span className="text-fg-muted" aria-hidden="true">·</span>
              )}
              <span className="text-xs sm:text-sm text-fg-muted tabular-nums">
                {counter}
              </span>
            </div>

            {/* Bottom Filmstrip with Prev/Next Scroll Controls */}
            {total > 1 && (
              <div className="mx-auto flex max-w-5xl items-center justify-center gap-2">
                {total > 5 && (
                  <button
                    type="button"
                    onClick={() => scrollThumbs(-1)}
                    className="hidden sm:flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-line bg-surface/80 text-fg-soft hover:border-gold hover:text-gold transition-colors"
                    aria-label={isAr ? "تمرير المصغرات للخلف" : "Scroll thumbnails back"}
                  >
                    <ChevronLeft className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                  </button>
                )}

                <ul
                  ref={thumbListRef}
                  className="no-scrollbar flex gap-2 overflow-x-auto py-0.5 sm:justify-center"
                  aria-label={isAr ? "الصور المصغرة" : "Thumbnails"}
                >
                  {orderedItems.map((item, i) => {
                    const isActive = i === displayIndex;
                    const thumbLabel = item.categoryKey
                      ? getGalleryCategoryLabel(item.categoryKey, isAr)
                      : "";
                    return (
                      <li key={`${item.photo.url}-${item.originalIndex}`} className="shrink-0">
                        <button
                          ref={isActive ? activeThumb : undefined}
                          type="button"
                          onClick={() => goToDisplayIndex(i)}
                          aria-label={
                            isAr
                              ? `عرض الصورة ${i + 1}${thumbLabel ? ` — ${thumbLabel}` : ""}`
                              : `Show photo ${i + 1}${thumbLabel ? ` — ${thumbLabel}` : ""}`
                          }
                          aria-current={isActive ? "true" : undefined}
                          className={cn(
                            "relative block h-14 w-22 sm:h-16 sm:w-28 cursor-pointer overflow-hidden rounded-lg border-2 bg-surface transition-all duration-200",
                            isActive
                              ? "border-gold opacity-100 shadow-md"
                              : "border-transparent opacity-45 hover:opacity-85"
                          )}
                        >
                          <SafeImage src={item.photo.url} alt="" fill sizes="112px" className="object-cover" />
                        </button>
                      </li>
                    );
                  })}
                </ul>

                {total > 5 && (
                  <button
                    type="button"
                    onClick={() => scrollThumbs(1)}
                    className="hidden sm:flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-line bg-surface/80 text-fg-soft hover:border-gold hover:text-gold transition-colors"
                    aria-label={isAr ? "تمرير المصغرات للأمام" : "Scroll thumbnails forward"}
                  >
                    <ChevronRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                  </button>
                )}
              </div>
            )}
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
