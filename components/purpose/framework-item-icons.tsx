import * as React from "react";
import {
  Activity,
  Ambulance,
  BookOpen,
  Building2,
  Bus,
  Camera,
  Car,
  ChefHat,
  Dices,
  Footprints,
  HandHeart,
  Headset,
  HeartPulse,
  Hospital,
  Map,
  Microwave,
  PhoneCall,
  Pill,
  Plane,
  ShieldPlus,
  ShoppingBag,
  Soup,
  Sparkles,
  Stethoscope,
  Thermometer,
  Ticket,
  ToyBrick,
  Tv,
  Utensils,
  UtensilsCrossed,
  WashingMachine,
} from "lucide-react";
import type { FrameworkItemIconKey } from "@/lib/purpose/service-framework";

export type IconComponent = React.ComponentType<React.SVGProps<SVGSVGElement>>;

function CustomSvg({
  children,
  className,
  ...props
}: React.SVGProps<SVGSVGElement> & { children: React.ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
      {...props}
    >
      {children}
    </svg>
  );
}

const BabyCotIcon: IconComponent = (props) => (
  <CustomSvg {...props}>
    <path d="M3 6v13" />
    <path d="M21 6v13" />
    <path d="M3 8h18" />
    <path d="M3 16h18" />
    <path d="M8 8v8" />
    <path d="M12 8v8" />
    <path d="M16 8v8" />
  </CustomSvg>
);

const HighChairIcon: IconComponent = (props) => (
  <CustomSvg {...props}>
    <path d="M7 4v8h8" />
    <path d="M13 9h6" />
    <path d="M8 12l-2 9" />
    <path d="M15 12l2 9" />
    <path d="M7 17h10" />
  </CustomSvg>
);

const BabyCarrierIcon: IconComponent = (props) => (
  <CustomSvg {...props}>
    <circle cx="12" cy="6.5" r="2.2" />
    <path d="M7 5l1.5 6" />
    <path d="M17 5l-1.5 6" />
    <path d="M7.5 11h9a1.5 1.5 0 0 1 1.5 1.5v2.5a6 6 0 0 1-12 0v-2.5A1.5 1.5 0 0 1 7.5 11Z" />
    <path d="M9.5 19.5l-.5 2" />
    <path d="M14.5 19.5l.5 2" />
  </CustomSvg>
);

const BabyFeedingIcon: IconComponent = (props) => (
  <CustomSvg {...props}>
    <path d="M4 13h16a8 8 0 0 1-16 0Z" />
    <path d="M15 13l4-7" />
    <circle cx="19.5" cy="5.5" r="1.5" />
    <path d="M8 20h8" />
  </CustomSvg>
);

const BabyStrollerIcon: IconComponent = (props) => (
  <CustomSvg {...props}>
    <path d="M4 6h2.5l2.5 9h8.5l2-5.5H8" />
    <path d="M12 9.5V5a4.5 4.5 0 0 1 7.5 4.5" />
    <circle cx="9.5" cy="18.5" r="1.75" />
    <circle cx="17" cy="18.5" r="1.75" />
  </CustomSvg>
);

const BreastPumpIcon: IconComponent = (props) => (
  <CustomSvg {...props}>
    <rect x="6" y="11" width="7" height="10" rx="2" />
    <path d="M7.5 11V8.5h4V11" />
    <path d="M11.5 9.5h3l4.5-3v6l-4.5-3" />
    <path d="M8 6.5a2 2 0 0 1 3 0" />
    <path d="M8.5 15h2" />
  </CustomSvg>
);

const DryingStandIcon: IconComponent = (props) => (
  <CustomSvg {...props}>
    <path d="M3 8l4 2h10l4-2" />
    <path d="M7 10v3h10v-3" />
    <path d="M7 13l10 8" />
    <path d="M17 13L7 21" />
    <path d="M10 10v3" />
    <path d="M14 10v3" />
  </CustomSvg>
);

const IronBoardIcon: IconComponent = (props) => (
  <CustomSvg {...props}>
    <path d="M8 6h5a3 3 0 0 1 3 3v1H6a2 2 0 0 1 2-2h6" />
    <path d="M3 13h16a2 2 0 0 0 2-1.5" />
    <path d="M3 13h16" />
    <path d="M7 13l7 8" />
    <path d="M14 13l-7 8" />
  </CustomSvg>
);

const CrockeryIcon: IconComponent = (props) => (
  <CustomSvg {...props}>
    <circle cx="9.5" cy="13" r="6" />
    <circle cx="9.5" cy="13" r="3" />
    <path d="M18 5h3l-.5 4.5a1.5 1.5 0 0 1-3 0L18 5Z" />
    <path d="M19.5 11v8" />
    <path d="M17.5 19h4" />
  </CustomSvg>
);

const FootballIcon: IconComponent = (props) => (
  <CustomSvg {...props}>
    <circle cx="12" cy="12" r="9" />
    <polygon points="12 8.2 15.6 10.8 14.2 15 9.8 15 8.4 10.8" />
    <path d="M12 8.2V3" />
    <path d="M15.6 10.8l4.8-1.6" />
    <path d="M14.2 15l3 4.2" />
    <path d="M9.8 15l-3 4.2" />
    <path d="M8.4 10.8L3.6 9.2" />
  </CustomSvg>
);

const BpMachineIcon: IconComponent = (props) => (
  <CustomSvg {...props}>
    <rect x="3" y="6" width="9" height="12" rx="1.5" />
    <rect x="5" y="8.5" width="5" height="3.5" rx="0.5" />
    <path d="M6 15h3" />
    <path d="M12 13h3a2 2 0 0 0 2-2V9" />
    <rect x="15" y="5" width="6" height="5" rx="1" />
  </CustomSvg>
);

const GlucometerIcon: IconComponent = (props) => (
  <CustomSvg {...props}>
    <rect x="6" y="3" width="10" height="14" rx="2.5" />
    <rect x="8.5" y="5.5" width="5" height="4.5" rx="0.5" />
    <circle cx="11" cy="13.5" r="1" />
    <path d="M11 17v4" />
    <path d="M19 14c0 1.4-1 2.2-1.8 2.2S15.4 15.4 15.4 14c0-1 1.8-3 1.8-3s1.8 2 1.8 3Z" />
  </CustomSvg>
);

const PulseOximeterIcon: IconComponent = (props) => (
  <CustomSvg {...props}>
    <rect x="5" y="6" width="14" height="10" rx="2.5" />
    <path d="M8 11h2l1.2-2.5L12.8 13l1.2-2h2" />
    <path d="M9 16v3a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2v-3" />
  </CustomSvg>
);

const PatientBedIcon: IconComponent = (props) => (
  <CustomSvg {...props}>
    <path d="M3 15h18" />
    <path d="M3 15l4-7" />
    <path d="M7 11h12a2 2 0 0 1 2 2v2" />
    <path d="M4 15v4" />
    <path d="M20 15v4" />
    <circle cx="5.5" cy="19.5" r="1" />
    <circle cx="18.5" cy="19.5" r="1" />
  </CustomSvg>
);

const OverbedTableIcon: IconComponent = (props) => (
  <CustomSvg {...props}>
    <path d="M5 7h15" />
    <path d="M7 7v12" />
    <path d="M5 19h11" />
    <circle cx="6.5" cy="20" r="1" />
    <circle cx="14.5" cy="20" r="1" />
  </CustomSvg>
);

const IvPoleIcon: IconComponent = (props) => (
  <CustomSvg {...props}>
    <path d="M10 4v16" />
    <path d="M7 4h9" />
    <rect x="13.5" y="6.5" width="5" height="6.5" rx="1.2" />
    <path d="M16 4v2.5" />
    <path d="M16 13v2.5" />
    <path d="M6 20h8" />
  </CustomSvg>
);

const MedicalCartIcon: IconComponent = (props) => (
  <CustomSvg {...props}>
    <path d="M3 6h2.5l1.5 11h12l1.5-8H6" />
    <path d="M6.5 13h13" />
    <path d="M12.5 8.5v3" />
    <path d="M11 10h3" />
    <circle cx="8.5" cy="19.5" r="1.5" />
    <circle cx="17.5" cy="19.5" r="1.5" />
  </CustomSvg>
);

const WalkerIcon: IconComponent = (props) => (
  <CustomSvg {...props}>
    <path d="M7 6h8a2 2 0 0 1 2 2v12" />
    <path d="M7 6v14" />
    <path d="M7 13h10" />
    <path d="M5.5 20h3" />
    <circle cx="17" cy="20" r="1" />
  </CustomSvg>
);

export const FRAMEWORK_ITEM_ICONS: Record<FrameworkItemIconKey, IconComponent> = {
  apartment: Building2,
  "signature-stay": Sparkles,
  "baby-cot": BabyCotIcon,
  "high-chair": HighChairIcon,
  "baby-carrier": BabyCarrierIcon,
  "baby-feeding": BabyFeedingIcon,
  "baby-stroller": BabyStrollerIcon,
  "suki-toys": ToyBrick,
  "breast-pump": BreastPumpIcon,
  "washing-machine": WashingMachine,
  "drying-stand": DryingStandIcon,
  "iron-board": IronBoardIcon,
  crockery: CrockeryIcon,
  cutlery: UtensilsCrossed,
  "kitchen-appliances": Microwave,
  "smart-tv": Tv,
  "board-games": Dices,
  football: FootballIcon,
  "bp-machine": BpMachineIcon,
  glucometer: GlucometerIcon,
  "pulse-oximeter": PulseOximeterIcon,
  thermometer: Thermometer,
  "heart-monitor": HeartPulse,
  "patient-bed": PatientBedIcon,
  "overbed-table": OverbedTableIcon,
  "iv-pole": IvPoleIcon,
  "medical-cart": MedicalCartIcon,
  walker: WalkerIcon,
  "emergency-helpline": PhoneCall,
  ambulance: Ambulance,
  "doctor-contact": Stethoscope,
  "concierge-care": Headset,
  "hospital-directory": Hospital,
  caregiver: HandHeart,
  physiotherapy: Activity,
  "custom-meals": ChefHat,
  "doctor-visit": ShieldPlus,
  "airport-transfer": Plane,
  shuttle: Bus,
  "medicine-delivery": Pill,
  "tourist-map": Map,
  "tourism-booklet": BookOpen,
  "top-restaurants": Utensils,
  "local-food": Soup,
  "shopping-markets": ShoppingBag,
  "sightseeing-cab": Car,
  "heritage-walk": Footprints,
  photographer: Camera,
  "excursion-package": Ticket,
};
