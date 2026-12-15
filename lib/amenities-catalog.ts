import type { Amenity } from "@/lib/mock-rooms";

export interface AmenityCatalogItem {
  id: string;
  name: string;
  nameAr: string;
  detail: string;
  detailAr: string;
  category:
    | "Living & Bedroom"
    | "Kitchen & Dining"
    | "Bathroom & Care"
    | "Power & Laundry"
    | "Hospitality & Care"
    | "Family & Recreation"
    | "Building & Parking";
  iconName: Amenity["iconName"];
  isCore?: boolean;
  aliases?: string[];
}

export const AMENITY_ICON_NAMES: readonly Amenity["iconName"][] = [
  "Wifi",
  "UtensilsCrossed",
  "Flame",
  "Tv",
  "Refrigerator",
  "ArrowUpDown",
  "Droplets",
  "Zap",
] as const;

/**
 * Canonical 31-item Flatel amenities catalog (29 room/stay inclusions + Elevator & Parking).
 * Shared safely between server API validation, admin dashboard, and public showcase.
 */
export const MASTER_AMENITY_CATALOG: AmenityCatalogItem[] = [
  // Living & Bedroom
  {
    id: "wifi",
    name: "High-Speed Wi-Fi",
    nameAr: "إنترنت فائق السرعة",
    detail: "High-speed optical fiber across all rooms",
    detailAr: "ألياف ضوئية قوية في كافة الغرف",
    category: "Living & Bedroom",
    iconName: "Wifi",
    isCore: true,
    aliases: ["High-Speed Fiber Wi-Fi", "Optical Fiber Wi-Fi"],
  },
  {
    id: "ac",
    name: "Split Air Conditioning",
    nameAr: "تكييف سبليت مستقل",
    detail: "Individual climate control in living & bedrooms",
    detailAr: "تحكم منفصل بالحرارة في كل غرفة",
    category: "Living & Bedroom",
    iconName: "Flame",
    isCore: true,
    aliases: ["Air Conditioning", "AC"],
  },
  {
    id: "heater",
    name: "Room Heater",
    nameAr: "مدفأة غرف",
    detail: "Supplemental winter heating upon request",
    detailAr: "تدفئة إضافية متوفرة عند الطلب",
    category: "Living & Bedroom",
    iconName: "Flame",
  },
  {
    id: "tv",
    name: "Smart TV with OTT",
    nameAr: "شاشة ذكية مع تطبيقات البث",
    detail: "HD display with built-in streaming apps",
    detailAr: "شاشة عالية الدقة مع قنوات رقمية",
    category: "Living & Bedroom",
    iconName: "Tv",
    isCore: true,
    aliases: ["Smart Android TV", "Smart TV with Streaming", "Smart TV with OTT Apps"],
  },
  {
    id: "linens",
    name: "Premium Fresh Linens",
    nameAr: "مفارش وشراشف نقية",
    detail: "Sanitized bedsheets, comforters & soft pillows",
    detailAr: "أغطية معقمة ووسائد فندقية مريحة",
    category: "Living & Bedroom",
    iconName: "Wifi",
    aliases: ["Premium Fresh Linens & Pillows"],
  },
  {
    id: "wardrobe",
    name: "Wardrobe & Closet",
    nameAr: "خزانة ملابس كاملة",
    detail: "Full-height wardrobe with hangers & storage",
    detailAr: "خزانة واسعة مع علاقات وأرفف",
    category: "Living & Bedroom",
    iconName: "Wifi",
    aliases: ["Wardrobe & Luggage Storage"],
  },
  {
    id: "laptop",
    name: "Dedicated Laptop Table",
    nameAr: "مكتب عمل مخصص",
    detail: "Ergonomic work desk with power outlets",
    detailAr: "طاولة عمل مريحة مع منافذ طاقة",
    category: "Living & Bedroom",
    iconName: "Wifi",
    aliases: ["Dedicated Laptop Work Desk"],
  },
  {
    id: "flooring",
    name: "Wooden Finish Flooring",
    nameAr: "أرضيات بتشطيب خشبي",
    detail: "Elegant wooden textured floor in master suites",
    detailAr: "أرضيات خشبية أنيقة في الأجنحة",
    category: "Living & Bedroom",
    iconName: "Wifi",
    aliases: ["Premium Wooden / Marble Flooring"],
  },

  // Kitchen & Dining
  {
    id: "kitchen",
    name: "Modular Kitchen",
    nameAr: "مطبخ مجهز بالكامل",
    detail: "Private modular kitchen with gas stove & cookware",
    detailAr: "مطبخ خاص مجهز بالكامل مع موقد وأدوات طهي",
    category: "Kitchen & Dining",
    iconName: "UtensilsCrossed",
    isCore: true,
    aliases: ["Private Modular Kitchen", "Modular Gas Kitchen"],
  },
  {
    id: "fridge",
    name: "Double-Door Refrigerator",
    nameAr: "ثلاجة كبيرة ببابين",
    detail: "Full refrigeration with separate freezer section",
    detailAr: "تبريد كامل مع فريزر منفصل",
    category: "Kitchen & Dining",
    iconName: "Refrigerator",
    isCore: true,
    aliases: ["Refrigerator"],
  },
  {
    id: "ro",
    name: "RO Water Purifier",
    nameAr: "فلتر تنقية مياه الشرب (RO)",
    detail: "Multi-stage reverse osmosis drinking water",
    detailAr: "مياه شرب نقية مكررة عبر التناضح العكسي",
    category: "Kitchen & Dining",
    iconName: "Droplets",
    isCore: true,
    aliases: ["24/7 Water Supply"],
  },
  {
    id: "stove",
    name: "Gas Stove with Piped Gas",
    nameAr: "موقد غاز طبيعي",
    detail: "Safe 2-burner gas stove with continuous supply",
    detailAr: "موقد آمن مع إمداد غاز مستمر مجاناً",
    category: "Kitchen & Dining",
    iconName: "Flame",
    aliases: ["Piped Gas Stove", "Gas Stove with Piped/Cylinder Gas"],
  },
  {
    id: "microwave",
    name: "Microwave Oven",
    nameAr: "فرن ميكروويف",
    detail: "Digital microwave for reheating & defrosting",
    detailAr: "ميكروويف لتسخين وتجهيز الأطعمة بسرعة",
    category: "Kitchen & Dining",
    iconName: "Flame",
  },
  {
    id: "kettle",
    name: "Electric Water Kettle",
    nameAr: "غلاية مياه كهربائية",
    detail: "Fast-boiling stainless steel kettle for tea & coffee",
    detailAr: "غلاية سريعة للشاي والقهوة",
    category: "Kitchen & Dining",
    iconName: "UtensilsCrossed",
  },
  {
    id: "toaster",
    name: "Bread Toaster",
    nameAr: "محمصة خبز",
    detail: "Quick morning breakfast toaster with browning dial",
    detailAr: "محمصة إفطار كهربائية سريعة",
    category: "Kitchen & Dining",
    iconName: "UtensilsCrossed",
  },
  {
    id: "rice",
    name: "Automatic Rice Cooker",
    nameAr: "طباخة أرز كهربائية",
    detail: "One-touch electric cooker with keep-warm mode",
    detailAr: "طهي بلمسة واحدة مع حفظ الحرارة",
    category: "Kitchen & Dining",
    iconName: "UtensilsCrossed",
    aliases: ["Rice Cooker"],
  },
  {
    id: "mixer",
    name: "Mixer & Grinder",
    nameAr: "خلاط ومطحنة كهربائية",
    detail: "Multi-jar mixer grinder for family meal prep",
    detailAr: "خلاط متعدد الاستخدامات للوجبات",
    category: "Kitchen & Dining",
    iconName: "UtensilsCrossed",
  },
  {
    id: "crockery",
    name: "Complete Cookware & Cutlery",
    nameAr: "أواني وأدوات مائدة كاملة",
    detail: "Non-stick pans, plates, bowls, cups & cutlery",
    detailAr: "أواني طهي وصحون وأكواب وملاعق",
    category: "Kitchen & Dining",
    iconName: "UtensilsCrossed",
    aliases: ["Cookware, Pans, Plates & Cutlery"],
  },
  {
    id: "staples",
    name: "Starter Kitchen Staples",
    nameAr: "أساسيات مطبخ مجانية",
    detail: "Complimentary tea, sugar, salt & basic spices",
    detailAr: "شاي، سكر، ملح وتوابل عند الوصول",
    category: "Kitchen & Dining",
    iconName: "UtensilsCrossed",
    aliases: ["Starter Kitchen Staples (Tea, Sugar, Salt)"],
  },

  // Bathroom & Care
  {
    id: "geyser",
    name: "Water Softening Geyser",
    nameAr: "سخان مياه فوري",
    detail: "24/7 hot water with hair & skin softener",
    detailAr: "مياه دافئة على مدار الساعة",
    category: "Bathroom & Care",
    iconName: "Droplets",
    isCore: true,
    aliases: ["Hot Water Geyser", "24/7 Hot Water Geyser", "Water-Softening Geyser (24/7 Hot Water)"],
  },
  {
    id: "toiletries",
    name: "Premium Toiletries",
    nameAr: "مستلزمات نظافة فاخرة",
    detail: "Body wash, shampoo, dental kits & fresh towels",
    detailAr: "شامبو، صابون، مناشف ومجموعات عناية",
    category: "Bathroom & Care",
    iconName: "Droplets",
    aliases: ["Fresh Bath Towels & Toiletries"],
  },

  // Power & Laundry
  {
    id: "inverter",
    name: "24/7 Inverter Power Backup",
    nameAr: "مولد كهرباء احتياطي ٢٤/٧",
    detail: "Continuous backup for lights, fans, Wi-Fi & TV",
    detailAr: "تشغيل متواصل للإنارة والمراوح والإنترنت",
    category: "Power & Laundry",
    iconName: "Zap",
    isCore: true,
    aliases: ["Power Backup", "100% Inverter Backup", "24/7 Power Inverter", "24/7 Power Backup", "100% Inverter Power Backup"],
  },
  {
    id: "washer",
    name: "AI Front-Load Washer",
    nameAr: "غسالة ملابس آلية",
    detail: "Automated in-unit washing with free detergent",
    detailAr: "غسيل آلي داخل الشقة مع مسحوق مجاني",
    category: "Power & Laundry",
    iconName: "Droplets",
    aliases: ["Laundry Washing Machine", "Front-Load Washing Machine (or Laundry Support)"],
  },
  {
    id: "charger",
    name: "Universal Charging Station",
    nameAr: "شاحن متعدد المنافذ",
    detail: "Multi-pin cords for Type-C, Lightning & Micro-USB",
    detailAr: "وصلات شحن لكافة أنواع الأجهزة",
    category: "Power & Laundry",
    iconName: "Zap",
  },

  // Hospitality & Care
  {
    id: "housekeeping",
    name: "Alternate-Day Housekeeping",
    nameAr: "تنظيف فندقي دوري",
    detail: "Sanitized cleaning, linen renewal & trash removal",
    detailAr: "تنظيف شامل يوماً بعد يوم مجاناً",
    category: "Hospitality & Care",
    iconName: "Wifi",
    aliases: ["Alternate-Day Hotel Housekeeping"],
  },
  {
    id: "concierge",
    name: "24×7 Front Desk & Support",
    nameAr: "استقبال ومساعد ضيوف ٢٤/٧",
    detail: "Round-the-clock guest assistance & local guide",
    detailAr: "فريق محلي متخصص لخدمتكم بأي وقت",
    category: "Hospitality & Care",
    iconName: "Wifi",
    aliases: ["24/7 Front Desk & Support", "On-Call Guest Assistance"],
  },
  {
    id: "security",
    name: "24/7 CCTV & Secure Entry",
    nameAr: "حراسة وكاميرات مراقبة ٢٤/٧",
    detail: "Continuous monitoring in common areas & lobby",
    detailAr: "أمان تام للمبنى ومداخل الشقق",
    category: "Hospitality & Care",
    iconName: "Wifi",
    aliases: ["24/7 Security CCTV"],
  },

  // Building & Parking
  {
    id: "elevator",
    name: "Passenger Elevator",
    nameAr: "مصعد كهربائي",
    detail: "Step-free lift access to every floor",
    detailAr: "وصول مريح وسهل للطابق عبر المصعد",
    category: "Building & Parking",
    iconName: "ArrowUpDown",
    isCore: true,
    aliases: ["Passenger Elevator Lift", "Step-Free Passenger Elevator", "Step-Free Passenger Elevator Access"],
  },
  {
    id: "parking",
    name: "Dedicated Free Parking",
    nameAr: "مواقف سيارات مجانية",
    detail: "Covered parking on premises at no extra cost",
    detailAr: "موقف سيارات مخصص ومجاني في المبنى",
    category: "Building & Parking",
    iconName: "ArrowUpDown",
    aliases: ["Free Covered Parking", "Dedicated Free Parking on Premises"],
  },

  // Family & Recreation
  {
    id: "cot",
    name: "Infant Baby Cot",
    nameAr: "سرير أطفال رضع مجاني",
    detail: "Safe wooden baby crib with mattress (on request)",
    detailAr: "سرير مريح وآمن للأطفال دون رسوم",
    category: "Family & Recreation",
    iconName: "Wifi",
    aliases: ["Infant Baby Cot (On Prior Request)"],
  },
  {
    id: "indoor",
    name: "Family Board Games",
    nameAr: "ألعاب لوحية عائلية",
    detail: "Carrom board, Chess, Ludo & playing cards",
    detailAr: "ألعاب ترفيهية مسلية لكافة أفراد العائلة",
    category: "Family & Recreation",
    iconName: "Wifi",
    aliases: ["Family Board Games (On Request)"],
  },
  {
    id: "outdoor",
    name: "Sports & Play Equipment",
    nameAr: "معدات رياضية وترفيهية",
    detail: "Badminton racquets, shuttles & kids football",
    detailAr: "مضارب تنس الريشة وكرة قدم للأطفال",
    category: "Family & Recreation",
    iconName: "Wifi",
  },
];

export const AMENITY_CATALOG_CATEGORIES = [
  "Living & Bedroom",
  "Kitchen & Dining",
  "Bathroom & Care",
  "Power & Laundry",
  "Hospitality & Care",
  "Building & Parking",
  "Family & Recreation",
] as const;

export function inferAmenityIconName(name: string): Amenity["iconName"] {
  const catalogMatch = findCatalogAmenity(name);
  if (catalogMatch) return catalogMatch.iconName;

  const lower = name.toLowerCase();
  if (lower.includes("ac") || lower.includes("air") || lower.includes("heater") || lower.includes("stove")) return "Flame";
  if (lower.includes("tv")) return "Tv";
  if (lower.includes("kitchen") || lower.includes("cook") || lower.includes("kettle") || lower.includes("toaster")) return "UtensilsCrossed";
  if (lower.includes("refrigerator") || lower.includes("fridge")) return "Refrigerator";
  if (lower.includes("lift") || lower.includes("elevator") || lower.includes("parking")) return "ArrowUpDown";
  if (lower.includes("water") || lower.includes("geyser") || lower.includes("laundry") || lower.includes("washer") || lower.includes("ro ")) return "Droplets";
  if (lower.includes("power") || lower.includes("inverter") || lower.includes("charg")) return "Zap";
  return "Wifi";
}

export function findCatalogAmenity(nameOrId: string): AmenityCatalogItem | undefined {
  const normalized = nameOrId.trim().toLowerCase();
  if (!normalized) return undefined;

  return MASTER_AMENITY_CATALOG.find(
    (item) =>
      item.id === normalized ||
      item.name.toLowerCase() === normalized ||
      item.nameAr === nameOrId.trim() ||
      item.aliases?.some((alias) => alias.toLowerCase() === normalized)
  );
}

export function buildAmenitiesPayload(names: string[]): Amenity[] {
  const seen = new Set<string>();
  const result: Amenity[] = [];

  for (const rawName of names) {
    const clean = rawName.trim();
    if (!clean) continue;
    const dedupeKey = clean.toLowerCase();
    if (seen.has(dedupeKey)) continue;
    seen.add(dedupeKey);

    const match = findCatalogAmenity(clean);
    result.push({
      name: clean,
      description: match?.detail || "Verified apartment inclusion",
      iconName: match?.iconName || inferAmenityIconName(clean),
    });
  }

  return result;
}
