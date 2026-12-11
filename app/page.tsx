import { publicPageAlternates } from "@/lib/site-seo";
import type { Metadata } from "next";
import { SiteHeader } from "@/components/site-header";
import { HeroSection } from "@/components/hero-section";
import { FeaturedFlats } from "@/components/featured-flats";
import { BranchHub } from "@/components/branch-hub";
import { AmenitiesSection } from "@/components/amenities-section";
import { BookingSteps } from "@/components/booking-steps";
import { FaqSection } from "@/components/faq-section";
import { FounderStrip } from "@/components/home/founder-strip";
import { MembershipStrip } from "@/components/home/membership-strip";
import { PromoBanner } from "@/components/home/promo-banner";
import { SiteFooter } from "@/components/site-footer";
import { Reveal } from "@/components/motion/reveal";

export const metadata: Metadata = { alternates: publicPageAlternates("/", "en") };

export default function Home() {
  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col selection:bg-primary/20 selection:text-primary">
      {/* 1. Luxury Navigation Header */}
      <SiteHeader />

      {/* Main Content Sections */}
      <main id="main-content" tabIndex={-1} className="flex-1 w-full">
        {/* 2. Hero Section with Search Engine & Stay Purpose Cards */}
        <HeroSection />

        {/* 3. Featured Flats Section (1 to 4 BHK with Branch & Size Filters) */}
        <Reveal><FeaturedFlats /></Reveal>

        {/* 4. Compact Booking Reassurance & Terms Strip */}
        <Reveal><BookingSteps /></Reveal>

        {/* 5. Full-Width Direct Stay Promotion Banner */}
        <Reveal><PromoBanner locale="en" /></Reveal>

        {/* 6. Two Prime Branches Showcase (Barkas Salala & Moghal Pura with Interactive Map) */}
        <Reveal><BranchHub /></Reveal>

        {/* 7. Master Amenities & Inclusions */}
        <Reveal><AmenitiesSection /></Reveal>

        {/* 8. Membership Program Strip */}
        <Reveal><MembershipStrip locale="en" /></Reveal>

        {/* 9. Founder Story Strip */}
        <Reveal><FounderStrip locale="en" /></Reveal>

        {/* 10. Frequently Asked Questions */}
        <Reveal><FaqSection /></Reveal>
      </main>

      {/* Homepage Footer */}
      <SiteFooter />
    </div>
  );
}
