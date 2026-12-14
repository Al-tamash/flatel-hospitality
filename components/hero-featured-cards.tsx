"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

// =========================================================================
// 3-PHASE SERVICE FRAMEWORK CARDS (each opens its /stays/[purpose] page)
// Phase A: Family-Friendly Stay | Phase B: Medistay | Phase C: Leisure & Tourism Stay
// =========================================================================

export const FEATURED_PURPOSES = [
  {
    id: "family",
    purposeKey: "family",
    title: "Family-Friendly Stays",
    titleAr: "إقامة عائلية مريحة",
    imageUrl: "/images/purposes/stay-family.jpg",
    href: "/stays/family",
    description: "Signature 1 to 4 BHK residences across Hyderabad with full kitchens, private space, and thoughtful comforts for babies and kids.",
    descriptionAr: "شقق واسعة مع تجهيزات للأطفال ومطبخ متكامل وغسيل ملابس مجاني.",
  },
  {
    id: "medical",
    purposeKey: "medical",
    title: "Medical Tourism",
    titleAr: "السياحة العلاجية (Medistay)",
    imageUrl: "/images/purposes/stay-medistay.jpg",
    href: "/stays/medical",
    description: "Private Hyderabad residences with attentive care coordination, recovery essentials, and doorstep medicine delivery.",
    descriptionAr: "مطابخ خاصة لوجبات المرضى، دعم كراسي متحركة عند الطلب، ومعلومات التنقل لمستشفيات حيدر أباد.",
  },
  {
    id: "tourism",
    purposeKey: "tourism",
    title: "Leisure & Tourism",
    titleAr: "السياحة والترفيه",
    imageUrl: "/images/purposes/stay-tourism.jpg",
    href: "/stays/tourism",
    description: "Curated city maps, local guides with timings and distances, and private transfers across Hyderabad.",
    descriptionAr: "دليل سياحي وخريطة حيدر أباد وأفضل المطاعم والأسواق وجولات سياحية.",
  },
];

interface HeroFeaturedCardsProps {
  className?: string;
}

export function HeroFeaturedCards({ className }: HeroFeaturedCardsProps) {
  const pathname = usePathname();
  const isAr = pathname?.startsWith("/ar");
  const localePrefix = isAr ? "/ar" : "";

  return (
    <div
      className={cn("w-full", className)}
      aria-label="FLATEL Stay Categories"
    >
      <div className="flex md:grid md:grid-cols-3 gap-4 sm:gap-5 overflow-x-auto md:overflow-visible snap-x snap-mandatory -mx-4 px-4 md:mx-0 md:px-0 pb-1 md:pb-0 no-scrollbar">
        {FEATURED_PURPOSES.map((card) => (
          <Link
            key={card.id}
            href={`${localePrefix}${card.href}`}
            className={cn(
              "group relative flex flex-col justify-between rounded-2xl overflow-hidden snap-start shrink-0 w-[72%] sm:w-[46%] md:w-auto",
              "bg-raised/65 backdrop-blur-md border border-line",
              "hover:border-gold hover:shadow-[0_16px_36px_color-mix(in_srgb,var(--gold)_20%,transparent)]",
              "hover:-translate-y-1 transition-all duration-300",
              "focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-gold"
            )}
          >
            {/* Framed Full-Bleed Image Container with concentric inner radius */}
            <div className="p-2 sm:p-2.5 pb-1">
              <div className="relative aspect-[4/3] w-full rounded-lg overflow-hidden bg-surface">
                <Image
                  src={card.imageUrl}
                  alt={isAr ? card.titleAr : card.title}
                  fill
                  className="object-cover object-[center_28%] group-hover:scale-105 transition-transform duration-500 ease-out"
                  sizes="(max-width: 768px) 72vw, 33vw"
                />
                {/* Subtle soft dark gradient overlay for depth */}
                <div
                  className="absolute inset-0 bg-gradient-to-t from-canvas/45 via-transparent to-transparent pointer-events-none"
                  aria-hidden="true"
                />
              </div>
            </div>

            {/* Clean Editorial Bottom Label + 1-line description */}
            <div className="px-4 py-3.5 flex items-start justify-between gap-2.5 border-t border-line-soft flex-1">
              <div className="min-w-0">
                <span className="block text-sm sm:text-base font-semibold text-fg group-hover:text-gold transition-colors leading-tight">
                  {isAr ? card.titleAr : card.title}
                </span>
                <p className="mt-1 text-xs text-fg-soft leading-relaxed line-clamp-2">
                  {isAr ? card.descriptionAr : card.description}
                </p>
              </div>
              <ChevronRight className="w-4 h-4 text-gold shrink-0 mt-0.5 transition-transform duration-200 group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5" />
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
