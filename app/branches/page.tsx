import { publicPageAlternates } from "@/lib/site-seo";
import * as React from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { MapPin, ArrowRight } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { InventoryService } from "@/lib/inventory-service";

export const instant = false;

export const metadata: Metadata = {
  alternates: publicPageAlternates("/branches", "en"),
  title: "Our Branches | Flatel Hospitality Hyderabad",
  description:
    "Explore Flatel Hospitality serviced branches in Barkas Salala and Moghal Pura, Hyderabad. Premium furnished 1 to 4 BHK flats.",
};

const BRANCH_CARDS = [
  {
    name: "Barkas Salala Serviced Residences",
    slug: "barkas-salala",
    location: "Near Chandrayangutta & Airport Expressway",
    address: "Barkas Salala, Near Chandrayangutta, Hyderabad, Telangana",
    tagline: "Spacious 3 BHK family residences with quiet privacy and direct airport transit.",
    unitsSummary: "Two 3 BHK Residences · Up to 9 Guests",
    startingRate: "₹3,000",
    image: "/images/branch-barkas-salala.jpg",
    googleMapsUrl: "https://maps.google.com/?q=Barkas+Salala+Hyderabad",
  },
  {
    name: "Moghal Pura Serviced Residences",
    slug: "moghal-pura",
    location: "Steps from Charminar & Historic Old City",
    address: "Moghal Pura, Near Charminar, Hyderabad, Telangana",
    tagline: "Central heritage location with 1 BHK, 2 BHK, and grand 4 BHK residences.",
    unitsSummary: "1, 2 & 4 BHK Residences · 2–12 Guests",
    startingRate: "₹2,000",
    image: "/images/branch-moghal-pura.jpg",
    googleMapsUrl: "https://maps.google.com/?q=Moghalpura+Charminar+Hyderabad",
  },
];

export default async function BranchesIndexPage() {
  const [allBranches, units] = await Promise.all([
    InventoryService.getAllBranches(),
    InventoryService.getAllUnits().catch(() => []),
  ]);
  const branches = allBranches.filter((branch) => branch.status === "active");
  const lowestRateByBranch = new Map<string, number>();
  for (const unit of units) {
    if (!unit.branchSlug || !Number.isFinite(unit.basePricePerNight) || unit.basePricePerNight <= 0) continue;
    const prev = lowestRateByBranch.get(unit.branchSlug);
    lowestRateByBranch.set(unit.branchSlug, prev === undefined ? unit.basePricePerNight : Math.min(prev, unit.basePricePerNight));
  }
  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col selection:bg-primary/20 selection:text-primary">
      <SiteHeader />

      <main id="main-content" tabIndex={-1} className="flex-1 w-full py-12 sm:py-16">
        <div className="container-page">
          {/* Header */}
          <div className="text-center max-w-2xl mx-auto mb-12 sm:mb-16">
            <span className="text-xs font-semibold tracking-wider uppercase text-primary block mb-2">
              Our Locations
            </span>
            <h1 className="font-heading text-foreground heading-page">
              Flatel Serviced Branches
            </h1>
            <p className="mt-3 text-sm sm:text-base text-muted-foreground leading-relaxed">
              Find our serviced residences in Moghal Pura and Barkas Salala, with the privacy of an independent flat and support from our hospitality team.
            </p>
          </div>

          {/* Branches Grid */}
          <div data-stagger className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {BRANCH_CARDS.filter((card) => branches.some((branch) => branch.slug === card.slug)).map((b) => (
              <div
                key={b.slug}
                className="rounded-2xl border border-border/70 bg-card overflow-hidden flex flex-col justify-between card-lift shadow-lg"
              >
                {/* Photo */}
                <div className="relative aspect-[16/10] w-full bg-secondary">
                  <Image
                    src={b.image}
                    alt={b.name}
                    fill
                    loading="eager"
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="object-cover object-center"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-canvas/60 via-transparent to-transparent" />
                  <div className="absolute top-4 left-4">
                    <span className="px-3 py-1 rounded-full bg-canvas/60 backdrop-blur-md text-xs font-medium text-foreground border border-white/10">
                      {b.unitsSummary}
                    </span>
                  </div>
                </div>

                {/* Content */}
                <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between space-y-6">
                  <div className="space-y-2">
                    <div className="flex items-center gap-1.5 text-xs text-primary font-medium">
                      <MapPin className="w-3.5 h-3.5" />
                      <span>{branches.find((branch) => branch.slug === b.slug)?.address || b.location}</span>
                    </div>

                    <h2 className="font-heading text-foreground heading-sub">
                      {branches.find((branch) => branch.slug === b.slug)?.name || b.name}
                    </h2>

                    <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed pt-1">
                      {b.tagline}
                    </p>
                  </div>

                  {/* Footer */}
                  <div className="pt-4 border-t border-border/50 flex items-center justify-between">
                    <div>
                      <span className="text-xs text-muted-foreground uppercase block">Starting from</span>
                      <div className="flex items-baseline gap-1">
                        <span className="font-heading text-xl font-bold text-foreground">
                          {lowestRateByBranch.has(b.slug)
                            ? `₹${lowestRateByBranch.get(b.slug)!.toLocaleString("en-IN")}`
                            : b.startingRate}
                        </span>
                        <span className="text-xs text-muted-foreground">/ night</span>
                      </div>
                    </div>

                    <Link
                      href={`/branches/${b.slug}`}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-gold to-gold-deep text-ink font-semibold text-xs hover:brightness-105 transition-all shadow-sm"
                    >
                      <span>Explore Branch</span>
                      <ArrowRight className="w-3.5 h-3.5 text-ink" />
                    </Link>
                  </div>
                </div>
              </div>
            ))}
            {branches.filter((branch) => !BRANCH_CARDS.some((card) => card.slug === branch.slug)).map((branch) => (
              <div key={branch.slug} className="rounded-xl border border-border p-6">
                <h2 className="font-heading heading-sub">{branch.name}</h2>
                <p className="mt-3 text-sm text-muted-foreground">{branch.address}</p>
                <Link href={`/branches/${branch.slug}`} className="mt-5 inline-block text-primary underline">Explore Branch</Link>
              </div>
            ))}
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
