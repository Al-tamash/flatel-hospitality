/**
 * FLATEL Hospitality Service Framework — 3-Phase Blueprint
 * Section A: Family-Friendly Stays
 * Section B: Medical Tourism (Medistay)
 * Section C: Leisure & Tourism
 */

export type ServiceBadge = "FREE" | "PAID" | "FREE COORDINATION";

export type FrameworkIconKey =
  | "home"
  | "baby"
  | "shirt"
  | "utensils"
  | "tv"
  | "activity"
  | "bed"
  | "phone"
  | "heart"
  | "car"
  | "map"
  | "shopping"
  | "compass"
  | "ticket";

export interface FrameworkServiceItem {
  name: string;
  description: string;
  badges?: ServiceBadge[];
}

export interface FrameworkCategory {
  number: number;
  shortLabel: string;
  title: string;
  icon: FrameworkIconKey;
  categoryBadges?: ServiceBadge[];
  items: FrameworkServiceItem[];
}

export interface ServiceFrameworkSection {
  phaseCode: "A" | "B" | "C";
  title: string;
  subtitle: string;
  overallBadge?: string;
  categories: FrameworkCategory[];
}

export type FrameworkPurposeId = "family" | "medical" | "tourism";

export const SERVICE_FRAMEWORK: Record<FrameworkPurposeId, ServiceFrameworkSection> = {
  family: {
    phaseCode: "A",
    title: "Family-Friendly Stays",
    subtitle: "Spacious multi-bedroom apartments with complimentary family, infant, kitchen, laundry and entertainment essentials.",
    overallBadge: "ALL COMPLIMENTARY",
    categories: [
      {
        number: 1,
        shortLabel: "Serviced Apartment",
        title: "2, 3 & 4 BHK Flat (Not Just a Room)",
        icon: "home",
        items: [
          {
            name: "Serviced Apartments",
            description:
              "Spacious, fully functional flats designed for families to enjoy privacy, togetherness, and a relaxed home-like environment.",
          },
          {
            name: "Premium Signature Stay",
            description:
              "Memorable living experience featuring refined interiors, pleasant signature fragrance, spotless cleanliness, and comfortable bedding.",
          },
        ],
      },
      {
        number: 2,
        shortLabel: "Infant-Friendly",
        title: "Infant-Friendly Amenities",
        icon: "baby",
        categoryBadges: ["FREE"],
        items: [
          {
            name: "Baby Cot",
            description: "Safe, dedicated sleeping crib for peaceful infant rest.",
          },
          {
            name: "High Chair",
            description: "Sturdy dining chair for comfortable and safe baby feeding.",
          },
          {
            name: "Ergonomic Baby Carrier",
            description: "Hands-free, comfortable carrier for effortless mobility with your baby.",
          },
          {
            name: "Baby Feeding Set",
            description: "Sanitized, infant-safe bowls, spoons, and feeding essentials.",
          },
          {
            name: "Baby Stroller",
            description: "Easy-fold stroller for convenient indoor and outdoor family walks.",
          },
          {
            name: "Suki Toys",
            description: "Soft, engaging squeaky toys to keep toddlers entertained.",
          },
          {
            name: "Breast Pump",
            description: "Hygienic silicone pump providing convenience for nursing mothers.",
          },
        ],
      },
      {
        number: 3,
        shortLabel: "In-House Laundry",
        title: "In-House Laundry Facility",
        icon: "shirt",
        categoryBadges: ["FREE"],
        items: [
          {
            name: "Automatic Washing Machine with Detergent Powder",
            description:
              "Complete independence to wash clothes on-site without extra laundry bills or garment damage risks.",
          },
          {
            name: "Cloth Drying Stand",
            description: "Foldable stand for convenient indoor or balcony air-drying.",
          },
          {
            name: "Iron with Ironing Board",
            description: "Dedicated ironing table and iron box for crisp, wrinkle-free outfits anytime.",
          },
        ],
      },
      {
        number: 4,
        shortLabel: "Equipped Kitchen",
        title: "Fully Equipped Kitchen",
        icon: "utensils",
        categoryBadges: ["FREE"],
        items: [
          {
            name: "Premium Signature FLATEL Crockery",
            description: "High-grade, elegant dining plates and glassware superior to standard hotel ware.",
          },
          {
            name: "Premium Signature Flatware Cutlery",
            description: "Vintage golden cutlery set crafted for a refined dining experience.",
          },
          {
            name: "Kitchen Appliances (Fridge, Water Purifier, Rice Cooker, Electric Stove, Tea Kettle, Microwave)",
            description: "Complete self-cooking and storage setup for fresh family meals and purified drinking water.",
          },
        ],
      },
      {
        number: 5,
        shortLabel: "Entertainment",
        title: "Family Entertainment Corner",
        icon: "tv",
        categoryBadges: ["FREE"],
        items: [
          {
            name: "Smart TV (OTT Apps)",
            description: "High-definition Smart TV with ready access to Amazon Prime Video and Netflix for family movie nights.",
          },
          {
            name: "Board Games",
            description: "Classic indoor games including Carrom Board, Ludo, and Chess for quality family bonding.",
          },
          {
            name: "Football",
            description: "Recreational football provided for active outdoor play and leisure.",
          },
        ],
      },
    ],
  },
  medical: {
    phaseCode: "B",
    title: "Medical Tourism (Medistay)",
    subtitle: "Clinical-ready apartments near Hyderabad hospitals with free monitoring devices, clinical furniture and 24/7 support.",
    categories: [
      {
        number: 1,
        shortLabel: "Monitoring Devices",
        title: "Essential Monitoring Devices",
        icon: "activity",
        categoryBadges: ["FREE"],
        items: [
          {
            name: "Automated BP Machine",
            description: "Easy digital blood pressure tracking at your convenience.",
          },
          {
            name: "Glucometer",
            description: "Quick, reliable blood glucose level monitoring in the apartment.",
          },
          {
            name: "Pulse Oximeter",
            description: "Instant oxygen saturation (SpO2) and pulse rate checks.",
          },
          {
            name: "Infrared Thermometer",
            description: "Contactless, accurate body temperature readings.",
          },
          {
            name: "Portable Heart Rate Monitor",
            description: "Continuous cardiac rhythm tracking for post-treatment peace of mind.",
          },
        ],
      },
      {
        number: 2,
        shortLabel: "Clinical Furniture",
        title: "Essential Clinical Furniture",
        icon: "bed",
        categoryBadges: ["FREE"],
        items: [
          {
            name: "Adjustable Patient Bed",
            description: "Ergonomic reclining medical bed for restful patient recovery.",
          },
          {
            name: "Overbed Table",
            description: "Height-adjustable bedside table for comfortable meals and reading.",
          },
          {
            name: "IV Pole",
            description: "Sturdy mobile stand for safe intravenous fluid administration.",
          },
          {
            name: "Medical Cart",
            description: "Organized trolley to keep medicines and dressings neatly accessible.",
          },
          {
            name: "Walkers & Walking Sticks",
            description: "Supportive mobility aids for safe indoor movement during recovery.",
          },
        ],
      },
      {
        number: 3,
        shortLabel: "Emergency Numbers",
        title: "Emergency Contact Numbers",
        icon: "phone",
        categoryBadges: ["FREE"],
        items: [
          {
            name: "24/7 Dedicated Emergency Helpline",
            description: "Direct round-the-clock assistance for any urgent medical situation.",
          },
          {
            name: "Direct Ambulance Service",
            description: "Direct contact number of authorized ambulance providers for immediate dispatch whenever needed.",
          },
          {
            name: "On-Call Doctor & Nurse Contact",
            description: "Direct contact numbers of certified doctors and nurses so you can select the specialist you require.",
          },
          {
            name: "FLATEL Concierge Care Team",
            description: "On-call team ready to deliver and set up required clinical furniture or medical devices directly at your flat.",
          },
          {
            name: "Nearby Hospital & Emergency Helplines",
            description: "Quick-dial directory for nearby hospitals, Police, Fire, and Women Helpline.",
          },
        ],
      },
      {
        number: 4,
        shortLabel: "Post-Op Concierge",
        title: "Post-Operative Concierge",
        icon: "heart",
        items: [
          {
            name: "Caregiver Support",
            description: "Trained personal attendants to assist patients with sitting, standing, mobility, and daily feeding needs.",
            badges: ["PAID"],
          },
          {
            name: "Physiotherapy",
            description: "We connect you with certified physiotherapists at no coordination fee; therapist session charges apply directly.",
            badges: ["PAID", "FREE COORDINATION"],
          },
          {
            name: "Customized Meal Preparation",
            description: "Dietician-aligned, hygienic recovery meals tailored to patient dietary restrictions.",
            badges: ["PAID"],
          },
          {
            name: "On-Call Doctor & Nurse Visits",
            description: "In-apartment medical visits arranged free of coordination charges; doctor/nurse consultation fees apply directly.",
            badges: ["PAID", "FREE COORDINATION"],
          },
        ],
      },
      {
        number: 5,
        shortLabel: "Transportation",
        title: "Transportation & Logistics",
        icon: "car",
        items: [
          {
            name: "Airport Pickup-Drop",
            description: "Comfortable, punctual airport transfers for patients and accompanying family members.",
            badges: ["PAID"],
          },
          {
            name: "Dedicated Shuttle Services",
            description: "Scheduled, reliable transport for routine hospital checkups and diagnostic visits.",
            badges: ["PAID"],
          },
          {
            name: "Emergency Ambulance Coordination",
            description: "Zero-fee emergency ambulance arrangement and rapid hospital transfer support.",
            badges: ["FREE"],
          },
          {
            name: "Medicine Delivery Support",
            description: "Unlimited free doorstep delivery of prescribed medicines directly to your FLATEL apartment, day or night.",
            badges: ["FREE"],
          },
        ],
      },
    ],
  },
  tourism: {
    phaseCode: "C",
    title: "Leisure & Tourism",
    subtitle: "Your central base in Hyderabad with free travel kits and dining guides plus curated chauffeur, tour and excursion packages.",
    categories: [
      {
        number: 1,
        shortLabel: "Travel Planning Kit",
        title: "Travel Planning Kit",
        icon: "map",
        categoryBadges: ["FREE"],
        items: [
          {
            name: "Large Hyderabad Tourist Map",
            description: "Easy-to-read city map highlighting major landmarks, routes, and heritage zones.",
          },
          {
            name: "Branch-Specific Tourism Booklet",
            description:
              "Curated local guide with exact monument timings, entry ticket prices, weekly off-days, and distances from your FLATEL branch.",
          },
        ],
      },
      {
        number: 2,
        shortLabel: "Dining & Shopping",
        title: "Dining & Local Shopping Guide",
        icon: "shopping",
        categoryBadges: ["FREE"],
        items: [
          {
            name: "Hyderabad Top Restaurants List",
            description: "Handpicked directory of iconic fine-dining and authentic Hyderabadi biryani restaurants.",
          },
          {
            name: "Nearby Local Food Joints",
            description: "Verified list of popular neighborhood eateries, cafes, and street-food spots within walking or short driving distance.",
          },
          {
            name: "Authentic Shopping & Famous Markets",
            description:
              "Insider guide to Hyderabad's renowned Pearl markets, traditional lacquer bangles (Laad Bazaar), and authentic Ittar/perfumes.",
          },
        ],
      },
      {
        number: 3,
        shortLabel: "Chauffeur & Transit",
        title: "Chauffeur & Transit",
        icon: "car",
        categoryBadges: ["PAID"],
        items: [
          {
            name: "Airport & Station Pickup-Drop",
            description: "Hassle-free arrival and departure transfers from airport or railway stations.",
          },
          {
            name: "Dedicated Sightseeing Cab (Full-Day & Multi-Day)",
            description: "Private, air-conditioned cab with an experienced local driver for flexible city exploration.",
          },
        ],
      },
      {
        number: 4,
        shortLabel: "Guided & Media",
        title: "Guided & Media Services",
        icon: "compass",
        categoryBadges: ["PAID"],
        items: [
          {
            name: "Personal Heritage Tour Guide & Old City Walk",
            description: "Knowledgeable local storyteller for immersive walking tours through historic Charminar and Old City lanes.",
          },
          {
            name: "Full-Day Photographer & Videographer",
            description: "Professional visual coverage to capture candid family moments and travel memories across Hyderabad.",
          },
        ],
      },
      {
        number: 5,
        shortLabel: "Excursion Package",
        title: "Exclusive Excursion Package",
        icon: "ticket",
        categoryBadges: ["PAID"],
        items: [
          {
            name: "Ramoji Film City All-Inclusive Package (Tickets, Cab & Meals)",
            description: "Complete, stress-free day trip bundling round-trip private cab, studio entry passes, and meals.",
          },
        ],
      },
    ],
  },
};

export function getServiceFramework(purpose: string): ServiceFrameworkSection | null {
  if (purpose === "family" || purpose === "medical" || purpose === "tourism") {
    return SERVICE_FRAMEWORK[purpose];
  }
  return null;
}
