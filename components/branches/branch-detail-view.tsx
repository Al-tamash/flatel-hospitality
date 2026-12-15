"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import {
  format,
  addDays,
  startOfToday,
  isBefore,
} from "date-fns";
import {
  MapPin,
  ChevronRight,
  Users,
  BedDouble,
  CheckCircle2,
  Share2,
  CheckCheck,
  Building2,
  Clock,
  ConciergeBell,
  ArrowRight,
  ChevronDown,
} from "lucide-react";
import { BranchItem } from "@/lib/constants";
import { RoomDetail } from "@/lib/mock-rooms";
import { getBranchProfile } from "@/lib/branch-data";
import { ARABIC_BRANCH_OVERLAYS } from "@/components/branch-hub";
import { PhotoCarousel } from "@/components/media/photo-carousel";
import { useFloatingOffset } from "@/components/floating-contact";
import { AmenitiesShowcase } from "@/components/shared/amenities-showcase";
import { NearbyDistanceFinder } from "@/components/shared/nearby-distance-finder";
import { HotelPoliciesSection } from "@/components/shared/hotel-policies-section";
import { buildResidenceLinks } from "@/lib/booking/residence-links";
import {
  RatingBadgePill,
  RatingsReviewsSection,
} from "@/components/shared/ratings-reviews-section";

interface BranchDetailViewProps {
  branch: BranchItem;
  properties: RoomDetail[];
}

export function BranchDetailView({ branch, properties }: BranchDetailViewProps) {
  const router = useRouter();
  const pathname = usePathname();
  const isAr = pathname?.startsWith("/ar");
  const basePath = isAr ? "/ar" : "";
  const profile = React.useMemo(() => getBranchProfile(branch.slug), [branch.slug]);
  const branchOverlay = isAr && branch?.slug ? ARABIC_BRANCH_OVERLAYS[branch.slug] : null;
  const branchDisplayName = branchOverlay?.name || branch.name;
  const branchBadge = branchOverlay?.badge || profile.badge;
  const branchAddress = branchOverlay?.verifiedAddress || branchOverlay?.address || branch.address;
  const branchDescription = branchOverlay?.description || profile.description;

  const branchAmenities = React.useMemo(() => {
    const map = new Map<string, RoomDetail["amenities"][number]>();
    for (const property of properties) {
      for (const amenity of property.amenities || []) {
        const key = amenity.name.trim().toLowerCase();
        if (!map.has(key)) {
          map.set(key, amenity);
        }
      }
    }
    return Array.from(map.values());
  }, [properties]);

  const branchCoordinates: [number, number] | null =
    branch.latitude != null && branch.longitude != null
      ? [branch.latitude, branch.longitude]
      : profile.coordinates;

  // Selected flat state (defaults to first available property)
  const [selectedRoomSlug, setSelectedRoomSlug] = React.useState<string>(
    properties[0]?.slug || "3bhk"
  );

  const selectedProperty = React.useMemo(() => {
    return properties.find((p) => p.slug === selectedRoomSlug) || properties[0];
  }, [properties, selectedRoomSlug]);

  // Client-safe Date selection state
  const [today, setToday] = React.useState<Date | null>(null);
  const [checkIn, setCheckIn] = React.useState<Date | null>(null);
  const [checkOut, setCheckOut] = React.useState<Date | null>(null);

  React.useEffect(() => {
    const t = startOfToday();
    queueMicrotask(() => {
      setToday(t);
      setCheckIn(addDays(t, 1));
      setCheckOut(addDays(t, 2));
    });
  }, []);

  // Guests state
  const [adults, setAdults] = React.useState<number>(selectedProperty?.baseAdults || 2);
  const [childrenCount, setChildrenCount] = React.useState<number>(0);
  const [isGuestDropdownOpen, setIsGuestDropdownOpen] = React.useState<boolean>(false);
  const guestDropdownRef = React.useRef<HTMLDivElement>(null);

  // Synchronize base adults when selected property changes
  React.useEffect(() => {
    if (selectedProperty) {
      queueMicrotask(() => {
        setAdults((prev) => Math.min(Math.max(prev, 1), selectedProperty.maxAdults));
      });
    }
  }, [selectedProperty]);

  // Close guest dropdown on outside click
  React.useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        guestDropdownRef.current &&
        !guestDropdownRef.current.contains(event.target as Node)
      ) {
        setIsGuestDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Dynamic gallery photos compiled from unit images and curated branch photography
  const galleryPhotos = React.useMemo(() => {
    const list = [...profile.defaultGallery];

    // If live properties have custom photos, incorporate them dynamically
    properties.forEach((p) => {
      if (p.gallery && p.gallery.length > 0) {
        p.gallery.forEach((g, gIdx) => {
          if (g.url && !list.some((item) => item.src === g.url)) {
            list.push({
              id: `${p.slug}-${gIdx}`,
              src: g.url,
              title: `${p.title} — ${g.category}`,
              category: g.category,
            });
          }
        });
      }
    });

    return list;
  }, [profile, properties]);

  // Mobile reservation bar lifts the floating contact buttons above itself
  const mobileBarRef = React.useRef<HTMLElement>(null);
  useFloatingOffset(mobileBarRef);

  // Share feedback
  const [copiedLink, setCopiedLink] = React.useState<boolean>(false);

  // Dynamic starting price from actual properties
  const startingPrice = React.useMemo(() => {
    if (properties && properties.length > 0) {
      return Math.min(...properties.map((p) => p.basePricePerNight));
    }
    return 3000;
  }, [properties]);

  // Handle Share link
  const handleShare = async () => {
    if (typeof window !== "undefined") {
      if (navigator.share) {
        try {
          await navigator.share({
            title: `Flatel Hospitality - ${branch.name}`,
            text: `Explore furnished serviced flats at Flatel Hospitality ${branch.name}, Hyderabad.`,
            url: window.location.href,
          });
          return;
        } catch {
          // fallback
        }
      }
      navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    }
  };

  // Direct checkout routing (No WhatsApp, 100% booking website flow)
  const handleProceedBooking = () => {
    const todayDate = today || startOfToday();
    const effectiveCheckIn = checkIn || addDays(todayDate, 1);
    const effectiveCheckOut =
      checkOut && isBefore(effectiveCheckIn, checkOut)
        ? checkOut
        : addDays(effectiveCheckIn, 1);

    const checkInStr = format(effectiveCheckIn, "yyyy-MM-dd");
    const checkOutStr = format(effectiveCheckOut, "yyyy-MM-dd");

    const queryParams = new URLSearchParams({
      property: selectedProperty?.slug || properties[0]?.slug || "3bhk",
      roomId: selectedProperty?.slug || properties[0]?.slug || "3bhk",
      branch: branch.slug,
      checkIn: checkInStr,
      checkOut: checkOutStr,
      adults: adults.toString(),
      kids: childrenCount.toString(),
      children: childrenCount.toString(),
    });

    router.push(`${basePath}/checkout?${queryParams.toString()}`);
  };

  return (
    <div className="w-full bg-canvas text-fg font-sans pb-24 selection:bg-gold/20 selection:text-gold">
      {/* ======================================================== */}
      {/* 1. BREADCRUMB BAR (Flatel Obsidian Style)                */}
      {/* ======================================================== */}
      <nav
        aria-label="Breadcrumb"
        className="w-full border-b border-line-soft bg-surface/60 py-3 text-xs text-fg-soft"
      >
        <div className="container-page flex items-center justify-between">
          <div className="flex items-center gap-1.5 overflow-x-auto whitespace-nowrap">
            <Link href={basePath || "/"} className="hover:text-fg transition-colors">
              {isAr ? "الرئيسية" : "Home"}
            </Link>
            <ChevronRight className="h-3 w-3 text-fg-soft/50 shrink-0" />
            <Link href={`${basePath}/branches`} className="hover:text-fg transition-colors">
              {isAr ? "الفروع" : "Branches"}
            </Link>
            <ChevronRight className="h-3 w-3 text-fg-soft/50 shrink-0" />
            <span className="text-fg-soft/70">{isAr ? "حيدر أباد" : "Hyderabad"}</span>
            <ChevronRight className="h-3 w-3 text-fg-soft/50 shrink-0 rtl:rotate-180" />
            <span className="text-fg font-medium truncate">
              {isAr ? `شقق فندقية مجهزة — ${branchDisplayName}` : `${branch.name} Serviced Residences`}
            </span>
          </div>
        </div>
      </nav>

      {/* ======================================================== */}
      {/* 2. HERO TITLE & ACTIONS                                   */}
      {/* ======================================================== */}
      <section className="w-full pt-6 pb-4 sm:pt-8 sm:pb-6">
        <div className="container-page">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="w-2 h-2 rounded-full bg-gold animate-pulse" />
                <span className="text-xs font-sans font-semibold tracking-[0.14em] text-gold uppercase">
                  {branchBadge}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <h1 className="font-heading text-fg heading-page">
                  {isAr ? `شقق فندقية مجهزة — ${branchDisplayName}` : `${branch.name} Serviced Residences`}
                </h1>
                <RatingBadgePill branchSlug={branch.slug} isAr={isAr} />
              </div>

              <div className="mt-2 flex items-center gap-1.5 text-xs sm:text-sm text-fg-soft">
                <MapPin className="w-3.5 h-3.5 text-gold shrink-0" />
                <span>{branchAddress}</span>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0 self-start">
              <button
                type="button"
                onClick={handleShare}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-line bg-raised/65 hover:bg-raised text-fg text-xs font-medium transition-colors cursor-pointer shadow-sm"
                aria-label="Share property link"
              >
                {copiedLink ? (
                  <>
                    <CheckCheck className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="text-emerald-400">{isAr ? "تم نسخ الرابط" : "Link Copied"}</span>
                  </>
                ) : (
                  <>
                    <Share2 className="w-3.5 h-3.5 text-fg-soft" />
                    <span>{isAr ? "مشاركة" : "Share"}</span>
                  </>
                )}
              </button>

              {branch.googleMapsUrl && (
                <a
                  href={branch.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-line bg-raised/65 hover:bg-raised text-gold text-xs font-medium transition-colors shadow-sm"
                >
                  <MapPin className="w-3.5 h-3.5" />
                  <span>{isAr ? "عرض على الخريطة" : "View on Map"}</span>
                </a>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ======================================================== */}
      {/* 3. HERO GALLERY (INTERACTIVE) & BOOKING CARD SPLIT        */}
      {/* ======================================================== */}
      <section className="w-full pb-12 sm:pb-16">
        <div className="container-page">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
            
            {/* LEFT: Photo Preview & Thumbnails Grid (Approx 66% width) */}
            <div className="lg:col-span-8 space-y-4">
              
              <PhotoCarousel
                images={galleryPhotos.map((photo) => ({ url: photo.src, alt: photo.title, category: photo.category }))}
                title={branch.name}
                frameClassName="aspect-[16/10] sm:aspect-[16/9]"
              />

              {/* 4 CORE VALUE PROPS (Responsive Recomposition: Swipeable on Mobile) */}
              <div className="pt-3">
                <div
                  role="region"
                  tabIndex={0}
                  aria-label={isAr ? "مزايا الفرع" : "Branch highlights"}
                  className="flex sm:grid sm:grid-cols-4 gap-2.5 sm:gap-3 overflow-x-auto snap-x snap-mandatory pb-2 sm:pb-0 no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0"
                >
                  <div className="w-[65vw] sm:w-auto shrink-0 snap-start flex items-start gap-2.5 py-1">
                    <div className="w-8 h-8 rounded-lg bg-surface border border-line-soft flex items-center justify-center text-gold shrink-0">
                      <Building2 className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="block text-xs font-semibold text-fg">
                        {isAr ? "شقق فسيحة وواسعة" : "Spacious Flatels"}
                      </span>
                      <span className="block text-xs text-fg-soft mt-0.5">
                        {isAr ? "مثالية للعائلات والمجموعات" : "Ideal for families & groups"}
                      </span>
                    </div>
                  </div>

                  <div className="w-[65vw] sm:w-auto shrink-0 snap-start flex items-start gap-2.5 py-1">
                    <div className="w-8 h-8 rounded-lg bg-surface border border-line-soft flex items-center justify-center text-gold shrink-0">
                      <BedDouble className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="block text-xs font-semibold text-fg">
                        {isAr ? "مفروشة بالكامل" : "Fully Furnished"}
                      </span>
                      <span className="block text-xs text-fg-soft mt-0.5">
                        {isAr ? "تصاميم عصرية ومطبخ مجهز" : "Modern interiors & kitchen"}
                      </span>
                    </div>
                  </div>

                  <div className="w-[65vw] sm:w-auto shrink-0 snap-start flex items-start gap-2.5 py-1">
                    <div className="w-8 h-8 rounded-lg bg-surface border border-line-soft flex items-center justify-center text-gold shrink-0">
                      <Clock className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="block text-xs font-semibold text-fg">
                        {isAr ? "تسجيل وصول مرن" : "Flexible Check-in"}
                      </span>
                      <span className="block text-xs text-fg-soft mt-0.5">
                        {isAr ? "١١:٠٠ صباحاً – ١:٠٠ ظهراً" : "11:00 AM – 1:00 PM"}
                      </span>
                    </div>
                  </div>

                  <div className="w-[65vw] sm:w-auto shrink-0 snap-start flex items-start gap-2.5 py-1">
                    <div className="w-8 h-8 rounded-lg bg-surface border border-line-soft flex items-center justify-center text-gold shrink-0">
                      <ConciergeBell className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="block text-xs font-semibold text-fg">
                        {isAr ? "خدمة تنظيف فندقية" : "Housekeeping"}
                      </span>
                      <span className="block text-xs text-fg-soft mt-0.5">
                        {isAr ? "خدمة تنظيف دورية منتظمة" : "Alternate-day service"}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* RIGHT: FLOATING LUXURY BOOKING CARD (34% width) */}
            <div className="lg:col-span-4 lg:sticky lg:top-24">
              <div className="rounded-2xl border border-line bg-raised/85 p-5 sm:p-6 shadow-2xl backdrop-blur-md space-y-5">
                
                {/* Rate Header */}
                <div className="pb-4 border-b border-line-soft flex items-baseline justify-between">
                  <div>
                    <span className="text-xs text-fg-soft">{isAr ? "ابتداءً من" : "Starting from"}</span>
                    <div className="flex items-baseline gap-1 mt-0.5">
                      <span className="font-heading text-2xl sm:text-3xl font-bold text-gold">
                        ₹<span className="tabular-nums">{startingPrice.toLocaleString("en-IN")}</span>
                      </span>
                      <span className="text-xs text-fg-soft">{isAr ? "/ ليلة" : "/ night"}</span>
                    </div>
                  </div>
                  <span className="text-xs font-sans font-semibold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                    {isAr ? "متاح وجاهز للحجز" : "Active & Available"}
                  </span>
                </div>

                {/* Flat Category Selector (If multiple flats available) */}
                {properties.length > 1 && (
                  <div>
                    <label htmlFor="branch-residence-category" className="block text-xs uppercase tracking-wider text-fg-soft font-medium mb-1.5">
                      {isAr ? "اختر فئة الشقة الفندقية" : "Select Residence Category"}
                    </label>
                    <select
                      id="branch-residence-category"
                      value={selectedRoomSlug}
                      onChange={(e) => setSelectedRoomSlug(e.target.value)}
                      className="w-full h-11 px-3 rounded-xl border border-control bg-surface text-xs sm:text-sm text-fg focus:outline-none focus:ring-1 focus:ring-gold cursor-pointer"
                    >
                      {properties.map((p) => (
                        <option key={p.slug} value={p.slug}>
                          {p.title} (₹{p.basePricePerNight.toLocaleString("en-IN")}{isAr ? "/ليلة" : "/N"} · {p.baseAdults} {isAr ? "بالغين" : "Adults"})
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {/* Check-In & Check-Out Date Pickers */}
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label htmlFor="branch-check-in" className="block text-xs uppercase tracking-wider text-fg-soft font-medium mb-1">
                      {isAr ? "تسجيل الوصول" : "Check-in"}
                    </label>
                    <input
                      id="branch-check-in"
                      type="date"
                      min={today ? format(today, "yyyy-MM-dd") : undefined}
                      value={checkIn ? format(checkIn, "yyyy-MM-dd") : ""}
                      onChange={(e) => {
                        if (e.target.value) {
                          const newIn = new Date(e.target.value);
                          setCheckIn(newIn);
                          if (checkOut && !isBefore(newIn, checkOut)) {
                            setCheckOut(addDays(newIn, 1));
                          }
                        }
                      }}
                      className="w-full h-11 px-3 rounded-xl border border-control bg-surface text-xs text-fg focus:outline-none focus:ring-1 focus:ring-gold cursor-pointer"
                    />
                  </div>

                  <div>
                    <label htmlFor="branch-check-out" className="block text-xs uppercase tracking-wider text-fg-soft font-medium mb-1">
                      {isAr ? "تسجيل المغادرة" : "Check-out"}
                    </label>
                    <input
                      id="branch-check-out"
                      type="date"
                      min={
                        checkIn
                          ? format(addDays(checkIn, 1), "yyyy-MM-dd")
                          : today
                          ? format(addDays(today, 1), "yyyy-MM-dd")
                          : undefined
                      }
                      value={checkOut ? format(checkOut, "yyyy-MM-dd") : ""}
                      onChange={(e) => {
                        if (e.target.value) {
                          const newOut = new Date(e.target.value);
                          if (checkIn && !isBefore(checkIn, newOut)) {
                            setCheckOut(addDays(checkIn, 1));
                          } else {
                            setCheckOut(newOut);
                          }
                        }
                      }}
                      className="w-full h-11 px-3 rounded-xl border border-control bg-surface text-xs text-fg focus:outline-none focus:ring-1 focus:ring-gold cursor-pointer"
                    />
                  </div>
                </div>

                {/* Guests Selector */}
                <div className="relative" ref={guestDropdownRef}>
                  <label className="block text-xs uppercase tracking-wider text-fg-soft font-medium mb-1">
                    {isAr ? "الضيوف" : "Guests"}
                  </label>
                  <button
                    type="button"
                    onClick={() => setIsGuestDropdownOpen(!isGuestDropdownOpen)}
                    className="w-full h-11 px-3 rounded-xl border border-line bg-surface text-xs sm:text-sm text-fg flex items-center justify-between cursor-pointer focus:outline-none focus:ring-1 focus:ring-gold"
                  >
                    <div className="flex items-center gap-2">
                      <Users className="w-4 h-4 text-gold" />
                      <span>
                        {isAr
                          ? `${adults} ${adults === 1 ? "بالغ" : "بالغين"}${childrenCount > 0 ? `، ${childrenCount} ${childrenCount === 1 ? "طفل" : "أطفال"}` : ""}`
                          : `${adults} ${adults === 1 ? "Adult" : "Adults"}${childrenCount > 0 ? `, ${childrenCount} ${childrenCount === 1 ? "Child" : "Children"}` : ""}`}
                      </span>
                    </div>
                    <ChevronDown className="w-4 h-4 text-fg-soft" />
                  </button>

                  {/* Dropdown Menu */}
                  {isGuestDropdownOpen && (
                    <div className="absolute top-full left-0 right-0 mt-2 p-4 rounded-xl border border-line bg-surface shadow-2xl z-30 space-y-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <span className="block text-xs font-medium text-fg">
                            {isAr ? "البالغين" : "Adults"}
                          </span>
                          <span className="text-xs text-fg-soft">
                            {isAr ? "١٣ سنة فما فوق" : "Age 13+"}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setAdults((prev) => Math.max(1, prev - 1))}
                            disabled={adults <= 1}
                            className="w-7 h-7 rounded-lg border border-line bg-raised/65 text-fg disabled:opacity-40 cursor-pointer flex items-center justify-center text-xs"
                          >
                            -
                          </button>
                          <span className="w-5 text-center text-xs font-semibold">{adults}</span>
                          <button
                            type="button"
                            onClick={() =>
                              setAdults((prev) =>
                                selectedProperty
                                  ? Math.min(selectedProperty.maxAdults, prev + 1)
                                  : prev + 1
                              )
                            }
                            disabled={selectedProperty ? adults >= selectedProperty.maxAdults : false}
                            className="w-7 h-7 rounded-lg border border-line bg-raised/65 text-fg disabled:opacity-40 cursor-pointer flex items-center justify-center text-xs"
                          >
                            +
                          </button>
                        </div>
                      </div>

                      <div className="flex items-center justify-between pt-2 border-t border-line-soft">
                        <div>
                          <span className="block text-xs font-medium text-fg">
                            {isAr ? "الأطفال" : "Children"}
                          </span>
                          <span className="text-xs text-emerald-400">
                            {isAr ? "٠–١٢ سنة (الإضافي ₹٣٠٠ لليلة)" : "0–12 yrs (extra ₹300/night)"}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setChildrenCount((prev) => Math.max(0, prev - 1))}
                            disabled={childrenCount <= 0}
                            className="w-7 h-7 rounded-lg border border-line bg-raised/65 text-fg disabled:opacity-40 cursor-pointer flex items-center justify-center text-xs"
                          >
                            -
                          </button>
                          <span className="w-5 text-center text-xs font-semibold">{childrenCount}</span>
                          <button
                            type="button"
                            onClick={() => setChildrenCount((prev) => Math.min(4, prev + 1))}
                            disabled={childrenCount >= 4}
                            className="w-7 h-7 rounded-lg border border-line bg-raised/65 text-fg disabled:opacity-40 cursor-pointer flex items-center justify-center text-xs"
                          >
                            +
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Primary Booking Action (Direct Checkout) */}
                <button
                  type="button"
                  onClick={handleProceedBooking}
                  className="w-full h-12 rounded-xl bg-gradient-to-r from-gold to-gold-deep text-ink font-bold text-sm hover:brightness-105 active:scale-[0.99] transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer border-none"
                >
                  <span>{isAr ? "التحقق من التوفر ومتابعة الحجز" : "Check Availability"}</span>
                  <ArrowRight className="w-4 h-4 text-ink rtl:rotate-180" />
                </button>

                {/* Booking Policy Micro-notes */}
                <div className="pt-2 border-t border-line-soft space-y-1.5 text-xs text-fg-soft">
                  <div className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span>
                      {isAr ? "عربون ٢٠٪ لتأكيد حجز الشقة فوراً" : "20% advance payment to hold reservation"}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span>
                      {isAr ? "إلغاء مجاني حتى ٤٨ ساعة قبل موعد الوصول" : "Free cancellation up to 48 hours before check-in"}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ======================================================== */}
      {/* 4. ABOUT THIS PROPERTY (Split Layout)                    */}
      {/* ======================================================== */}
      <section className="w-full py-12 sm:py-16 border-t border-line-soft">
        <div className="container-page">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
            {/* Left Copy */}
            <div className="md:col-span-7 space-y-3">
              <span className="text-xs font-semibold tracking-wider uppercase text-gold">
                {isAr ? "عن هذا الفرع" : "About this property"}
              </span>
              <h2 className="font-heading text-fg heading-section">
                {isAr ? "راحة البيت المستقل مع موثوقية الخدمة الفندقية" : "Independent comfort with hotel reliability"}
              </h2>
              <p className="text-sm sm:text-base text-fg-soft leading-relaxed pt-1 font-sans">
                {branchDescription}
              </p>
            </div>

            {/* Right Suite Photo */}
            <div className="md:col-span-5">
              <div className="relative aspect-[4/3] rounded-2xl overflow-hidden border border-line bg-surface shadow-xl">
                <Image
                  src={
                    branch.slug === "barkas-salala"
                      ? "/images/amenities-bedroom-bg.jpg"
                      : "/images/flats/flat-2bhk-luxury.jpg"
                  }
                  alt={`${branchDisplayName} Master Suite`}
                  fill
                  sizes="(max-width: 768px) 100vw, 40vw"
                  className="object-cover object-center"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ======================================================== */}
      {/* 5. AVAILABLE RESIDENCES (Mobile Recomposed Carousel)     */}
      {/* ======================================================== */}
      <section className="w-full py-12 sm:py-16 border-t border-line-soft">
        <div className="container-page">
          <div className="flex items-center justify-between mb-6 sm:mb-8">
            <div>
              <span className="text-xs font-semibold tracking-wider uppercase text-gold block">
                {isAr ? "الشقق المتوفرة" : "Available Residences"}
              </span>
              <h2 className="font-heading text-fg mt-1 heading-section">
                {isAr ? `استكشف الوحدات المتاحة في ${branchDisplayName}` : `Explore units at ${branch.name}`}
              </h2>
            </div>

            <Link
              href={`${basePath}/properties`}
              className="inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-gold hover:text-fg transition-colors"
            >
              <span>{isAr ? "عرض كافة الإقامات" : "View all residences"}</span>
              <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
            </Link>
          </div>

          {/* Cards: Horizontal Snap-Scroll on Mobile, Grid on Desktop (Rule 4.3) */}
          <div data-stagger className="flex md:grid md:grid-cols-2 lg:grid-cols-3 gap-5 overflow-x-auto snap-x snap-mandatory pb-4 -mx-4 px-4 sm:mx-0 sm:px-0 no-scrollbar">
            {properties.map((property) => {
              const { viewDetailsHref, bookNowHref } = buildResidenceLinks({
                localePrefix: basePath,
                slug: property.slug,
              });
              return (
              <div
                key={property.id}
                className="w-[84vw] max-w-[340px] shrink-0 snap-center md:w-auto rounded-2xl border border-line bg-raised/65 backdrop-blur-md overflow-hidden flex flex-col justify-between card-lift shadow-lg"
              >
                {/* Photo */}
                <Link href={viewDetailsHref} className="relative aspect-[16/10] w-full bg-surface block">
                  <Image
                    src={
                      property.gallery?.find((g) => g.url)?.url ||
                      (property.slug.includes("1bhk")
                        ? "/images/flats/flat-1bhk-luxury.jpg"
                        : property.slug.includes("2bhk")
                        ? "/images/flats/flat-2bhk-luxury.jpg"
                        : property.slug.includes("3bhk")
                        ? "/images/flats/flat-3bhk-luxury.jpg"
                        : property.slug.includes("4bhk")
                        ? "/images/flats/flat-4bhk-luxury.jpg"
                        : profile.heroImage)
                    }
                    alt={property.title}
                    fill
                    sizes="(max-width: 768px) 84vw, (max-width: 1200px) 50vw, 33vw"
                    className="object-cover object-center"
                  />
                </Link>

                {/* Details */}
                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div>
                    <h3 className="font-heading text-lg font-semibold text-fg">
                      <Link href={viewDetailsHref} className="hover:text-gold transition-colors">
                        {property.title}
                      </Link>
                    </h3>

                    {/* Specs Row */}
                    <div className="mt-2 flex items-center gap-4 text-xs text-fg-soft">
                      <span className="flex items-center gap-1.5">
                        <BedDouble className="w-3.5 h-3.5 text-gold" />
                        <span>{property.specs.bedrooms}</span>
                      </span>
                      <span className="flex items-center gap-1.5">
                        <Users className="w-3.5 h-3.5 text-gold" />
                        <span>{isAr ? `حتى ${property.maxAdults} ضيوف` : `Up to ${property.maxAdults} Guests`}</span>
                      </span>
                    </div>
                  </div>

                  {/* Price & Action */}
                  <div className="pt-3 border-t border-line-soft space-y-3">
                    <div className="flex items-baseline justify-between gap-2">
                      <div>
                        <span className="text-xs text-fg-soft uppercase block">
                          {isAr ? "من" : "From"}
                        </span>
                        <div className="flex items-baseline gap-1">
                          <span className="font-heading text-lg font-bold text-gold">
                            ₹<span className="tabular-nums">{property.basePricePerNight.toLocaleString("en-IN")}</span>
                          </span>
                          <span className="text-xs text-fg-soft">{isAr ? "/ ليلة" : "/ night"}</span>
                        </div>
                      </div>
                      <span className="text-xs font-medium text-gold">
                        {isAr ? "عربون ٢٠٪" : "20% Advance"}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <Link
                        href={viewDetailsHref}
                        className="min-h-[42px] px-2.5 rounded-xl border border-line bg-surface hover:border-gold hover:bg-raised text-fg text-xs font-semibold inline-flex items-center justify-center whitespace-nowrap transition-colors"
                      >
                        {isAr ? "عرض التفاصيل" : "View Details"}
                      </Link>
                      <Link
                        href={bookNowHref}
                        className="min-h-[42px] px-2.5 rounded-xl bg-gradient-to-r from-gold to-gold-deep hover:brightness-105 text-ink text-xs font-bold inline-flex items-center justify-center gap-1 whitespace-nowrap shadow-sm transition-all"
                      >
                        <span>{isAr ? "احجز الآن" : "Book Now"}</span>
                        <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
              );
            })}
          </div>

          {/* Mobile Swipe Hint */}
          <div className="md:hidden flex items-center justify-center gap-1.5 pt-2 text-xs text-fg-soft/60">
            <span>{isAr ? "← اسحب لاستعراض كافة الشقق →" : "← Swipe to explore all Flatels →"}</span>
          </div>
        </div>
      </section>

      {/* ======================================================== */}
      {/* 6. AMENITIES (Clean Icons + Show More / Show Less)       */}
      {/* ======================================================== */}
      <section className="w-full py-12 sm:py-16 border-t border-line-soft">
        <div className="container-page">
          <AmenitiesShowcase
            isAr={isAr}
            roomAmenities={branchAmenities.length > 0 ? branchAmenities : undefined}
            title={
              isAr
                ? "مجهزة بعناية فائقة لإقامة مريحة وممتعة"
                : "Thoughtfully equipped for a comfortable stay"
            }
            subtitle={
              isAr
                ? "جميع التجهيزات مشمولة مجاناً في إقامتك."
                : "All amenities are included at no extra charge."
            }
          />
        </div>
      </section>

      {/* ======================================================== */}
      {/* 8. LOCATION, FIND DISTANCE & NEARBY LANDMARKS            */}
      {/* ======================================================== */}
      <section className="w-full py-12 sm:py-16 border-t border-line-soft">
        <div className="container-page">
          <NearbyDistanceFinder
            branchSlug={branch.slug}
            branchName={isAr ? branchDisplayName : branch.name}
            branchCoordinates={branchCoordinates}
            nearbyPlaces={branch.nearbyPlaces}
            googleMapsUrl={branch.googleMapsUrl}
            isAr={isAr}
          />
        </div>
      </section>

      {/* ======================================================== */}
      {/* 8B. RATINGS & REVIEWS                                    */}
      {/* ======================================================== */}
      <section className="w-full py-12 sm:py-16 border-t border-line-soft">
        <div className="container-page">
          <RatingsReviewsSection branchSlug={branch.slug} isAr={isAr} />
        </div>
      </section>

      {/* ======================================================== */}
      {/* 9. HOTEL POLICIES (Important Information)                */}
      {/* ======================================================== */}
      <section className="w-full py-12 sm:py-16 border-t border-line-soft">
        <div className="container-page">
          <HotelPoliciesSection isAr={isAr} />
        </div>
      </section>

      {/* ======================================================== */}
      {/* 10. MOBILE BOTTOM RESERVATION BAR (Non-Intrusive CTA)    */}
      {/* ======================================================== */}
      <aside
        ref={mobileBarRef}
        aria-label="Mobile reservation bar"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-surface/95 backdrop-blur-md border-t border-line px-4 py-3 shadow-2xl flex items-center justify-between gap-3"
      >
        <div>
          <span className="block text-xs text-fg-soft uppercase">
            {isAr ? "ابتداءً من" : "Starting from"}
          </span>
          <div className="flex items-baseline gap-1">
            <span className="font-heading text-lg font-bold text-gold">
              ₹<span className="tabular-nums">{startingPrice.toLocaleString("en-IN")}</span>
            </span>
            <span className="text-xs text-fg-soft">{isAr ? "/ ليلة" : "/ night"}</span>
          </div>
        </div>

        <button
          type="button"
          onClick={handleProceedBooking}
          className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-gold to-gold-deep text-ink font-semibold text-xs shadow-md flex items-center gap-1.5 cursor-pointer border-none hover:brightness-105"
        >
          <span>{isAr ? "التحقق من التوفر" : "Check Availability"}</span>
          <ArrowRight className="w-3.5 h-3.5 text-ink rtl:rotate-180" />
        </button>
      </aside>

    </div>
  );
}
