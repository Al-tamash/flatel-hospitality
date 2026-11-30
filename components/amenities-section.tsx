"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import {
  Wifi,
  AirVent,
  Tv,
  Flame,
  Heater,
  BedDouble,
  Laptop,
  Refrigerator,
  Droplets,
  Microwave,
  CookingPot,
  Blend,
  UtensilsCrossed,
  PackageCheck,
  ShowerHead,
  SoapDispenserDroplet,
  Zap,
  WashingMachine,
  BatteryCharging,
  Broom,
  Headphones,
  ShieldCheck,
  Baby,
  Dices,
  Volleyball,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { cn } from "@/lib/utils";

function WardrobeIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect x="4" y="3" width="16" height="18" rx="2" />
      <path d="M12 3v13" />
      <path d="M4 16h16" />
      <path d="M9.5 9v2" />
      <path d="M14.5 9v2" />
    </svg>
  );
}

function WoodFlooringIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <path d="M3 9h18" />
      <path d="M3 15h18" />
      <path d="M10 3v6" />
      <path d="M15 9v6" />
      <path d="M9 15v6" />
    </svg>
  );
}

function KettleIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M6 19h11" />
      <path d="M7 19l1.2-10h6.6L16 19" />
      <path d="M8.5 9a3 3 0 0 1 6 0" />
      <path d="M8 11l-3 1 2.6 2.5" />
      <path d="M15.2 10.5H18a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2h-2" />
    </svg>
  );
}

function ToasterIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M7 10V7a2 2 0 0 1 2-2h2" />
      <path d="M17 10V7a2 2 0 0 0-2-2h-2" />
      <rect x="4" y="10" width="16" height="9" rx="2" />
      <path d="M20 14h2" />
      <path d="M7 19v1" />
      <path d="M17 19v1" />
    </svg>
  );
}

export interface AmenityItem {
  id: string;
  name: string;
  detail: string;
  category: string;
  icon: React.ComponentType<{ className?: string }>;
  isFlagship?: boolean;
}

export interface AmenityCategory {
  id: string;
  title: string;
  subtitle: string;
  shortLabel: string;
  items: AmenityItem[];
}

/**
 * 29 Master Inclusions categorized strictly per final-prd.md (Section 5)
 * Every amenity features an authentic, semantically matched Lucide icon and micro-detail.
 */
export const AMENITY_CATEGORIES: AmenityCategory[] = [
  {
    id: "living-bedroom",
    title: "Living Room & Bedroom Comfort",
    subtitle: "Climate-controlled suites, quiet ergonomic workspaces & smart entertainment",
    shortLabel: "Living & Bedroom",
    items: [
      { id: "wifi", name: "High-Speed Wi-Fi", detail: "High-speed optical fiber across all rooms", category: "Living & Bedroom", icon: Wifi, isFlagship: true },
      { id: "ac", name: "Split Air Conditioning", detail: "Individual climate control in living & bedrooms", category: "Living & Bedroom", icon: AirVent, isFlagship: true },
      { id: "heater", name: "Room Heater", detail: "Supplemental winter heating upon request", category: "Living & Bedroom", icon: Heater },
      { id: "tv", name: "Smart TV with OTT", detail: "HD display with built-in streaming apps", category: "Living & Bedroom", icon: Tv, isFlagship: true },
      { id: "linens", name: "Premium Fresh Linens", detail: "Sanitized bedsheets, comforters & soft pillows", category: "Living & Bedroom", icon: BedDouble },
      { id: "wardrobe", name: "Wardrobe & Closet", detail: "Full-height wardrobe with hangers & storage", category: "Living & Bedroom", icon: WardrobeIcon },
      { id: "laptop", name: "Dedicated Laptop Table", detail: "Ergonomic work desk with power outlets", category: "Living & Bedroom", icon: Laptop },
      { id: "flooring", name: "Wooden Finish Flooring", detail: "Elegant wooden textured floor in master suites", category: "Living & Bedroom", icon: WoodFlooringIcon },
    ],
  },
  {
    id: "kitchen-dining",
    title: "Kitchen & Dining Essentials",
    subtitle: "Private modular kitchen with piped gas, double-door refrigeration & complete cookware",
    shortLabel: "Kitchen & Dining",
    items: [
      { id: "fridge", name: "Double-Door Refrigerator", detail: "Full refrigeration with separate freezer section", category: "Kitchen & Dining", icon: Refrigerator, isFlagship: true },
      { id: "ro", name: "RO Water Purifier", detail: "Multi-stage reverse osmosis drinking water", category: "Kitchen & Dining", icon: Droplets, isFlagship: true },
      { id: "stove", name: "Gas Stove with Piped Gas", detail: "Safe 2-burner gas stove with continuous supply", category: "Kitchen & Dining", icon: Flame, isFlagship: true },
      { id: "microwave", name: "Microwave Oven", detail: "Digital microwave for reheating & defrosting", category: "Kitchen & Dining", icon: Microwave },
      { id: "kettle", name: "Electric Water Kettle", detail: "Fast-boiling stainless steel kettle for tea & coffee", category: "Kitchen & Dining", icon: KettleIcon },
      { id: "toaster", name: "Bread Toaster", detail: "Quick morning breakfast toaster with browning dial", category: "Kitchen & Dining", icon: ToasterIcon },
      { id: "rice", name: "Automatic Rice Cooker", detail: "One-touch electric cooker with keep-warm mode", category: "Kitchen & Dining", icon: CookingPot },
      { id: "mixer", name: "Mixer & Grinder", detail: "Multi-jar mixer grinder for family meal prep", category: "Kitchen & Dining", icon: Blend },
      { id: "crockery", name: "Complete Cookware & Cutlery", detail: "Non-stick pans, plates, bowls, cups & cutlery", category: "Kitchen & Dining", icon: UtensilsCrossed },
      { id: "staples", name: "Starter Kitchen Staples", detail: "Complimentary tea, sugar, salt & basic spices", category: "Kitchen & Dining", icon: PackageCheck },
    ],
  },
  {
    id: "bathroom-care",
    title: "Bathroom & Personal Care",
    subtitle: "En-suite bathrooms with specialized water-softening geysers & fresh toiletries",
    shortLabel: "Bathroom & Care",
    items: [
      { id: "geyser", name: "Water Softening Geyser", detail: "24/7 hot water with hair & skin softener", category: "Bathroom & Care", icon: ShowerHead, isFlagship: true },
      { id: "toiletries", name: "Premium Toiletries", detail: "Body wash, shampoo, dental kits & fresh towels", category: "Bathroom & Care", icon: SoapDispenserDroplet },
    ],
  },
  {
    id: "power-laundry",
    title: "Power, Laundry & Convenience",
    subtitle: "Continuous 24/7 power backup and in-unit automated washer-dryer convenience",
    shortLabel: "Power & Laundry",
    items: [
      { id: "inverter", name: "24/7 Inverter Power Backup", detail: "Continuous backup for lights, fans, Wi-Fi & TV", category: "Power & Laundry", icon: Zap, isFlagship: true },
      { id: "washer", name: "AI Front-Load Washer", detail: "Automated in-unit washing with free detergent", category: "Power & Laundry", icon: WashingMachine, isFlagship: true },
      { id: "charger", name: "Universal Charging Station", detail: "Multi-pin cords for Type-C, Lightning & Micro-USB", category: "Power & Laundry", icon: BatteryCharging },
    ],
  },
  {
    id: "hospitality-care",
    title: "Hospitality & Guest Services",
    subtitle: "Scheduled alternate-day housekeeping, 24/7 front desk support & dedicated CCTV security",
    shortLabel: "Hospitality & Care",
    items: [
      { id: "housekeeping", name: "Alternate-Day Housekeeping", detail: "Sanitized cleaning, linen renewal & trash removal", category: "Hospitality & Care", icon: Broom, isFlagship: true },
      { id: "concierge", name: "24×7 Front Desk & Support", detail: "Round-the-clock guest assistance & local guide", category: "Hospitality & Care", icon: Headphones, isFlagship: true },
      { id: "security", name: "24/7 CCTV & Secure Entry", detail: "Continuous monitoring in common areas & lobby", category: "Hospitality & Care", icon: ShieldCheck },
    ],
  },
  {
    id: "family-recreation",
    title: "Family, Games & Recreation",
    subtitle: "Attentive comforts for visiting infants, playful children & evening relaxation",
    shortLabel: "Family & Recreation",
    items: [
      { id: "cot", name: "Infant Baby Cot", detail: "Safe wooden baby crib with mattress (on request)", category: "Family & Recreation", icon: Baby },
      { id: "indoor", name: "Family Board Games", detail: "Carrom board, Chess, Ludo & playing cards", category: "Family & Recreation", icon: Dices },
      { id: "outdoor", name: "Sports & Play Equipment", detail: "Badminton racquets, shuttles & kids football", category: "Family & Recreation", icon: Volleyball },
    ],
  },
];

// Flat list of all 29 inclusions
export const ALL_AMENITIES_LIST: AmenityItem[] = AMENITY_CATEGORIES.flatMap((c) => c.items);

// Backward compatibility export
export const AMENITY_GRID_CARDS: AmenityItem[] = ALL_AMENITIES_LIST;

// 8 Key Flagship Highlights for a balanced 2x4 / 4x2 default grid
export const HIGHLIGHTS_ITEMS: AmenityItem[] = [
  { id: "wifi", name: "High-Speed Wi-Fi", detail: "Optical fiber in all rooms", category: "Living & Bedroom", icon: Wifi, isFlagship: true },
  { id: "ac", name: "Split Air Conditioning", detail: "Climate-controlled suites", category: "Living & Bedroom", icon: AirVent, isFlagship: true },
  { id: "inverter", name: "24/7 Power Backup", detail: "Continuous inverter support", category: "Power & Laundry", icon: Zap, isFlagship: true },
  { id: "fridge", name: "Double-Door Refrigerator", detail: "With separate freezer", category: "Kitchen & Dining", icon: Refrigerator, isFlagship: true },
  { id: "stove", name: "Piped Gas Stove", detail: "Modular kitchen setup", category: "Kitchen & Dining", icon: Flame, isFlagship: true },
  { id: "ro", name: "RO Water Purifier", detail: "Pure drinking water on tap", category: "Kitchen & Dining", icon: Droplets, isFlagship: true },
  { id: "washer", name: "AI Front-Load Washer", detail: "In-unit automated laundry", category: "Power & Laundry", icon: WashingMachine, isFlagship: true },
  { id: "housekeeping", name: "Alternate-Day Housekeeping", detail: "Sanitization & fresh linens", category: "Hospitality & Care", icon: Broom, isFlagship: true },
];

export const ARABIC_AMENITIES_TRANSLATIONS: Record<string, { name: string; detail: string }> = {
  wifi: { name: "إنترنت فائق السرعة", detail: "ألياف ضوئية قوية في كافة الغرف" },
  ac: { name: "تكييف سبليت مستقل", detail: "تحكم منفصل بالحرارة في كل غرفة" },
  heater: { name: "مدفأة غرف", detail: "تدفئة إضافية متوفرة عند الطلب" },
  tv: { name: "شاشة ذكية مع تطبيقات البث", detail: "شاشة عالية الدقة مع قنوات رقمية" },
  linens: { name: "مفارش وشراشف نقية", detail: "أغطية معقمة ووسائد فندقية مريحة" },
  wardrobe: { name: "خزانة ملابس كاملة", detail: "خزانة واسعة مع علاقات وأرفف" },
  laptop: { name: "مكتب عمل مخصص", detail: "طاولة عمل مريحة مع منافذ طاقة" },
  flooring: { name: "أرضيات بتشطيب خشبي", detail: "أرضيات خشبية أنيقة في الأجنحة" },
  fridge: { name: "ثلاجة كبيرة ببابين", detail: "تبريد كامل مع فريزر منفصل" },
  ro: { name: "فلتر تنقية مياه الشرب (RO)", detail: "مياه شرب نقية مكررة عبر التناضح العكسي" },
  stove: { name: "موقد غاز طبيعي", detail: "موقد آمن مع إمداد غاز مستمر مجاناً" },
  microwave: { name: "فرن ميكروويف", detail: "ميكروويف لتسخين وتجهيز الأطعمة بسرعة" },
  kettle: { name: "غلاية مياه كهربائية", detail: "غلاية سريعة للشاي والقهوة" },
  toaster: { name: "محمصة خبز", detail: "محمصة إفطار كهربائية سريعة" },
  rice: { name: "طباخة أرز كهربائية", detail: "طهي بلمسة واحدة مع حفظ الحرارة" },
  mixer: { name: "خلاط ومطحنة كهربائية", detail: "خلاط متعدد الاستخدامات للوجبات" },
  crockery: { name: "أواني وأدوات مائدة كاملة", detail: "أواني طهي وصحون وأكواب وملاعق" },
  staples: { name: "أساسيات مطبخ مجانية", detail: "شاي، سكر، ملح وتوابل عند الوصول" },
  geyser: { name: "سخان مياه فوري", detail: "مياه دافئة على مدار الساعة" },
  toiletries: { name: "مستلزمات نظافة فاخرة", detail: "شامبو، صابون، مناشف ومجموعات عناية" },
  inverter: { name: "مولد كهرباء احتياطي ٢٤/٧", detail: "تشغيل متواصل للإنارة والمراوح والإنترنت" },
  washer: { name: "غسالة ملابس آلية", detail: "غسيل آلي داخل الشقة مع مسحوق مجاني" },
  charger: { name: "شاحن متعدد المنافذ", detail: "وصلات شحن لكافة أنواع الأجهزة" },
  housekeeping: { name: "تنظيف فندقي دوري", detail: "تنظيف شامل يوماً بعد يوم مجاناً" },
  concierge: { name: "استقبال ومساعد ضيوف ٢٤/٧", detail: "فريق محلي متخصص لخدمتكم بأي وقت" },
  security: { name: "حراسة وكاميرات مراقبة ٢٤/٧", detail: "أمان تام للمبنى ومداخل الشقق" },
  cot: { name: "سرير أطفال رضع مجاني", detail: "سرير مريح وآمن للأطفال دون رسوم" },
  indoor: { name: "ألعاب لوحية عائلية", detail: "ألعاب ترفيهية مسلية لكافة أفراد العائلة" },
  outdoor: { name: "معدات رياضية وترفيهية", detail: "مضارب تنس الريشة وكرة قدم للأطفال" },
};

export const ARABIC_CATEGORIES_TRANSLATIONS: Record<string, { title: string; subtitle: string; shortLabel: string }> = {
  "living-bedroom": {
    title: "راحة غرف النوم والمعيشة",
    subtitle: "أجنحة مكيفة ومساحات عمل مريحة وترفيه ذكي",
    shortLabel: "المعيشة والنوم",
  },
  "kitchen-dining": {
    title: "تجهيزات المطبخ وتناول الطعام",
    subtitle: "مطبخ مستقل بالغاز الطبيعي، ثلاجة ببابين وأواني طهي كاملة",
    shortLabel: "المطبخ والطعام",
  },
  "bathroom-care": {
    title: "الحمام والعناية الشخصية",
    subtitle: "دورات مياه خاصة مزودة بسخانات فورية ومستلزمات نظافة فاخرة",
    shortLabel: "الحمام والعناية",
  },
  "power-laundry": {
    title: "الكهرباء والغسيل والراحة",
    subtitle: "مولد كهرباء احتياطي ٢٤/٧ وغسالة ملابس آلية داخل الشقة",
    shortLabel: "الكهرباء والغسيل",
  },
  "hospitality-care": {
    title: "خدمات الضيافة والعناية بالنزلاء",
    subtitle: "تنظيف فندقي دوري، مكتب استقبال على مدار الساعة وحراسة أمنية",
    shortLabel: "خدمات الضيافة",
  },
  "family-recreation": {
    title: "تجهيزات العائلة والترفيه",
    subtitle: "أسرّة للأطفال الرضع وألعاب عائلية مسلية مجاناً",
    shortLabel: "العائلة والترفيه",
  },
};

const INITIAL_VISIBLE_COUNT = 8;

interface AmenitiesSectionProps {
  className?: string;
}

export function AmenitiesSection({ className }: AmenitiesSectionProps) {
  const pathname = usePathname();
  const isAr = pathname?.startsWith("/ar");
  const [expanded, setExpanded] = React.useState(false);

  // Ordered flat list: flagship highlights first, followed by the remaining inclusions (total 29)
  const allAmenities = React.useMemo(() => {
    const ordered: AmenityItem[] = [];
    const seen = new Set<string>();

    for (const item of HIGHLIGHTS_ITEMS) {
      if (seen.has(item.id)) continue;
      seen.add(item.id);
      ordered.push(item);
    }
    for (const item of ALL_AMENITIES_LIST) {
      if (seen.has(item.id)) continue;
      seen.add(item.id);
      ordered.push(item);
    }

    return ordered.map((item) => {
      if (!isAr) return item;
      const trans = ARABIC_AMENITIES_TRANSLATIONS[item.id];
      return trans ? { ...item, name: trans.name, detail: trans.detail } : item;
    });
  }, [isAr]);

  const displayedItems = expanded ? allAmenities : allAmenities.slice(0, INITIAL_VISIBLE_COUNT);
  const remainingCount = Math.max(0, allAmenities.length - INITIAL_VISIBLE_COUNT);

  return (
    <section
      id="amenities"
      className={cn(
        "scroll-mt-20 relative w-full bg-canvas text-fg section-y overflow-hidden",
        className
      )}
      aria-labelledby="amenities-heading"
    >
      {/* Subtle Warm Luxury Ambient Glow + Gold Lattice Backdrop */}
      <div
        className="pointer-events-none absolute inset-0 bg-gold-lattice opacity-[0.14] [mask-image:radial-gradient(ellipse_at_center,black_45%,transparent_95%)]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[1000px] h-[550px] bg-ambient-gold-glow opacity-70"
        aria-hidden="true"
      />

      <div className="container-page relative z-10 space-y-8 sm:space-y-10">
        {/* 1. Header */}
        <div className="text-center max-w-2xl mx-auto space-y-2.5">
          <p className="eyebrow">
            {isAr ? "خدمات وتجهيزات فندقية متكاملة" : "THE FLATEL EXPERIENCE"}
          </p>

          <h2
            id="amenities-heading"
            className="font-heading text-fg heading-section"
          >
            {isAr ? (
              <>
                كل ما تحتاجه{" "}
                <span className="font-heading italic text-gold">
                  لتشعر وكأنك في بيتك.
                </span>
              </>
            ) : (
              <>
                Everything you need to{" "}
                <span className="font-heading italic text-gold">
                  feel at home.
                </span>
              </>
            )}
          </h2>

          <p className="text-sm text-fg-soft font-sans font-normal max-w-lg mx-auto leading-relaxed">
            {isAr
              ? "مساحات مصممة بعناية مع تجهيزات ومرافق عصرية لإقامة غاية في الراحة."
              : "Thoughtfully designed spaces with modern amenities for a comfortable stay."}
          </p>
        </div>

        {/* 2. Clean compact amenities grid (bare icon + title, 2-col mobile / 4-col desktop) */}
        <div className="w-full">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-x-4 sm:gap-x-6 lg:gap-x-8 gap-y-4 sm:gap-y-5">
            {displayedItems.map((item) => {
              const ItemIcon = item.icon;
              return (
                <div
                  key={item.id}
                  className="flex items-center gap-2.5 py-0.5"
                >
                  <ItemIcon className="w-4 h-4 sm:w-[18px] sm:h-[18px] text-gold shrink-0" aria-hidden="true" />
                  <span className={cn("min-w-0 flex-1 font-sans text-xs sm:text-sm font-normal text-fg-soft leading-snug", isAr ? "text-right" : "text-left")}>
                    {item.name}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* 3. Simple inline Show More / Show Less toggle */}
        {remainingCount > 0 && (
          <div className="flex justify-center pt-1">
            <button
              type="button"
              onClick={() => setExpanded((prev) => !prev)}
              aria-expanded={expanded}
              className="inline-flex items-center gap-2 px-6 py-2.5 min-h-[42px] rounded-xl bg-transparent hover:bg-gold/10 border border-gold/60 hover:border-gold text-xs sm:text-sm font-sans font-semibold text-gold transition-colors duration-200 cursor-pointer"
            >
              {expanded ? (
                <>
                  <span>{isAr ? "عرض أقل" : "Show less"}</span>
                  <ChevronUp className="w-4 h-4" aria-hidden="true" />
                </>
              ) : (
                <>
                  <span>
                    {isAr
                      ? `عرض جميع التجهيزات (${allAmenities.length})`
                      : `Show more (+${remainingCount} amenities)`}
                  </span>
                  <ChevronDown className="w-4 h-4" aria-hidden="true" />
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
