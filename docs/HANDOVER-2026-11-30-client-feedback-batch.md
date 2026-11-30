# Handover — Client Feedback Batch (2026-11-28 to 2026-11-30)

This document summarizes every change requested by the client across WhatsApp screenshots, screen-recording videos, voice notes, and the 3-page **FLATEL Hospitality Service Framework** PDF — what is **completed and verified**, and what remains **pending client input**.

---

## 1. Completed & Verified Changes

### A. Map Styling & Flag Pins
- **Light-gold road lines on warm obsidian background** (`app/globals.css` → `.flatel-gold-tiles`):
  - Replaced the previous orange-tinted filter (`saturate(3.2) hue-rotate(-10deg)`) with `contrast(2.45) brightness(0.96) sepia(1) saturate(2.2) hue-rotate(2deg)` + `mix-blend-mode: lighten`.
  - Land blends into the website's warm obsidian `#0E0A07` canvas while roads read as crisp light champagne gold.
- **Flatel Monogram inside all map flags** (`components/map/map-style.ts` → `buildFlagPinHtml`):
  - Replaced the plain `F` letter inside branch flags with `/images/flatel-monogram-clean.png` rendered via an HTML `<img>` overlay over the flag SVG for reliable rendering on every load.

### B. Entrance / Scroll-Reveal Animations Removed
- Removed global GSAP fade-up, scroll-reveal, and hero entrance animations per client video ("please remove this animation") so homepage, category cards, and inner pages render immediately without re-animating on navigation or back-button press:
  - `components/motion/page-motion.tsx`
  - `components/motion/reveal.tsx`
  - `components/hero-section.tsx`

### C. Sticky Booking Sidebar Pop-up Shaking Fixed (OYO Reference)
- **Root cause:** Portaled `@base-ui/react` popovers inside a `position: sticky` + `overflow-y-auto` container recalculated viewport bounds on scroll and flipped between `top` and `bottom`, causing jitter and navbar overlap.
- **Fix:**
  - `components/rooms/room-detail-view.tsx`: Removed `lg:max-h-[calc(100vh-8rem)] lg:overflow-y-auto lg:overscroll-contain` from the sticky right column so inline dropdowns are never clipped.
  - `components/rooms/booking-sidebar.tsx`: Replaced portaled Popovers for **Check-In**, **Check-Out**, and **Guests** with inline anchored `absolute top-full mt-2 z-50` dialogs inside the sticky card, with outside-click and `Escape` dismissal. Zero scroll shake or flipping.

### D. Membership Section Upgrades
- **Homepage Membership Strip (`components/home/membership-strip.tsx`):** Shows **both** Platinum (`₹7,777`) and Golden (`₹4,999`) cards side-by-side instead of a single card.
- **Membership Card Animations (`components/membership/membership-card.tsx`, `app/globals.css`):**
  - Alternating shimmer sweep on a `9s` cycle (`0s` delay on Platinum, `4.5s` delay on Golden) so shine alternates Platinum → Golden → Platinum every `4.5s`.
  - Increased 3D hover/active tilt (`rotateY(-13deg) rotateX(7deg) scale(1.03)`).
- **Membership Page Dedicated Royal Maroon & Cream/Gold Theme + Zoom-In Opening (`components/membership/membership-page-view.tsx`, `app/globals.css`):**
  - Scoped Royal Maroon (`#1B060D` / `#260812` / `#2B0915`), warm Cream (`#FAF0E2` / `#EBD7C0`), and Gold (`#E5C178`) palette exclusively to `/membership` and `/ar/membership`.
  - Added smooth zoom-in entrance (`animate-membership-zoom`).
- **Card Comparison Tier Styling (`components/membership/membership-plans.tsx`):**
  - Golden Card box uses gold accents/icons/CTA; Platinum Card box uses **silver/platinum** (`#D9E0EA` / `#CBD5E1`) accents/icons/CTA.
- **Membership Join Form (`components/membership/join-form.tsx`, `lib/membership/membership-content.ts`, `app/api/membership/create/route.ts`):**
  - Added a 2-column row below **Full Name**: **Passport / Aadhaar number** (`idDocument`) + **Date of birth** (`dateOfBirth`).
  - Renamed Mobile Number label to **WhatsApp number** (EN: `"WhatsApp number"`, AR: `"رقم الواتساب"`).
  - Forwarded `idDocument` and `dateOfBirth` to `/api/membership/create` and stored them in Razorpay order `notes` (non-breaking with existing Supabase schema).

### E. 3-Phase Service Framework (PDF Blueprint) & New Stay Photography
- **Homepage Stay Cards (`components/hero-featured-cards.tsx`):** Converted the 5 stay purpose cards into the **3 Phases** from the PDF:
  1. **Family-Friendly Stay** (`/stays/family`) → `/images/purposes/stay-family.jpg`
  2. **Medistay** (`/stays/medical`) → `/images/purposes/stay-medistay.jpg`
  3. **Leisure & Tourism Stay** (`/stays/tourism`) → `/images/purposes/stay-tourism.jpg`
  - Generated 3 cohesive, full-bleed widescreen luxury hospitality photos matching Flatel's warm espresso & champagne-gold palette (replacing mismatched grey-background 3D icon renders) and updated hero banners in `lib/purpose/purpose-pages.ts`.
- **Full 3-Phase Service Framework Blueprint (`lib/purpose/service-framework.ts`, `components/purpose/purpose-page-view.tsx`):**
  - Implemented all 3 PDF sections verbatim (**Section A: Family-Friendly Stays — ALL COMPLIMENTARY**, **Section B: Medical Tourism / Medistay**, **Section C: Leisure & Tourism**) with 5 numbered quick-jump category links (`01`–`05`), detailed numbered service items, descriptions, and semantic `Free` / `Paid` / `Free Coordination` badges.
  - Kept `/stays/wedding` and `/stays/corporate` routes functional so direct links and existing tests remain intact.

### F. Homepage Top Promo Strip, Hero Copy, "WHY FLATEL?", & Gold Lattice Pattern
- **Homepage Promo Strip & Hero (`components/hero-section.tsx`, `lib/i18n/dictionaries/en.ts`, `lib/i18n/dictionaries/ar.ts`):**
  - Added slim promo code strip directly below the navbar: `LIMITED TIME OFFER: GET A SPECIAL DISCOUNT — USE PROMO CODE: WELCOME DEAR`.
  - Updated eyebrow to `SIGNATURE HOSPITALITY RESIDENCES • HYDERABAD` with balanced vertical spacing.
  - Updated hero subtitle to exact client copy (*"Private, hotel-grade residences in Hyderabad—crafted for effortless family stays, medical visits, and city travel with complete privacy and attentive service around the clock."*).
  - Added centered **`WHY FLATEL?`** divider + **`Different Addresses. One Uncompromised Standard.`** + exact subtitle directly above the 3 stay cards.
- **Visible Subtle Moroccan Gold Lattice Pattern (`app/globals.css` → `.bg-gold-lattice`):**
  - Applied across homepage sections (`hero-section.tsx`, `featured-flats.tsx`, `branch-hub.tsx`, `amenities-section.tsx`, `booking-steps.tsx`), inner pages (`properties/page.tsx`, `purpose-page-view.tsx`, `about/page.tsx`, `about-section.tsx`), and boosted footer visibility (`site-footer.tsx`) so the golden geometric pattern reads softly at normal zoom.

### G. Amenities Cleanup, `Sparkles` Removal, & `"Flat"` → `"Flatel"` Copy
- **Simplified Amenities (`components/amenities-section.tsx`, `components/rooms/room-detail-view.tsx`):**
  - Removed the 7 homepage category tabs, `"Explore all 29 amenities directory"` modal, property-page `"View categorized details"` modal trigger, icon boxes/cards, and homepage item descriptions.
  - Compact bare-icon grid (`2` cols mobile / `3` cols `sm` / `4` cols `lg`, 8 default items) with inline **Show more / Show less**.
- **Removed all `Sparkles` AI filler icons (18 files):** Replaced every `Sparkles` usage across the codebase (`Remaining Sparkles: 0`) with semantic Lucide hospitality icons (`Crown`, `ConciergeBell`, `Broom`, `Award`, `KeyRound`, `CheckCircle2`, `Gift`).
- **Replaced `"Flat" / "Flats"` → `"Flatel" / "Flatels"`** across user-facing copy (search bar, featured section, branch hub, purpose pages, membership, hospitals, about, FAQ, policies) while preserving the hero tagline *"The comfort of a flat. The service of a hotel."* and code/URL identifiers.

---

## 2. Pending / Needs Client Confirmation (Next Agent Pickup)

1. **Promo Code & OYO Booking Sidebar Reference (`WELCOME DEAR`):**
   - The homepage top banner displays `USE PROMO CODE: WELCOME DEAR`, and the client shared an OYO booking sidebar screenshot with 4 circled items:
     1. Top price block (final price + crossed-out list price + `% off` + taxes line)
     2. Coupon/promo code apply & toggle section (`WELCOME DEAR` + `More Offers`)
     3. `Total price` + `Including taxes & fees (i)`
     4. Policy links below CTA (`Cancellation Policy (i)`, safety note, `Guest Policies`)
   - **Blocked on client confirmation:** Exact discount value/type for `WELCOME DEAR` (percentage vs fixed INR, stacking rules with Membership/duration discounts), whether to show crossed-out MRP / `% off`, and whether taxes are included or added separately.
   - **Files to update once confirmed:** `lib/pricing.ts`, `components/rooms/booking-sidebar.tsx`, `components/checkout/checkout-view.tsx`, `app/api/bookings/create/route.ts` (server-side promo validation).

2. **Membership Hero Copy (`"Stay more. Pay less."` section):**
   - In the Membership walkthrough video, the client said they will send custom written copy for the hero section under `Stay more. Pay less.`.
   - **File to update once received:** `lib/membership/membership-content.ts` (`headlineLead`, `headlineAccent`, `intro`).

3. **3-Phase Service Framework Visual Approval (Audio 2):**
   - Client asked to review screenshots of the 3-Phase Service Framework pages (`/stays/family`, `/stays/medical`, `/stays/tourism`) for any spacing, alignment, or icon-size tweaks.

4. **Optional Supabase Columns for Membership `idDocument` & `dateOfBirth`:**
   - Currently stored in Razorpay order `notes` (`app/api/membership/create/route.ts`) so existing DB queries never fail. If the admin dashboard (`/admin/members`) needs to display Passport/Aadhaar and DOB directly from Supabase, add a migration (`id_document TEXT`, `date_of_birth DATE`) and wire into `lib/membership/membership-service.ts`.

---

## 3. Verification Commands

```bash
npx tsc --noEmit
npx tsx tests/membership/membership.test.ts
npx tsx tests/purpose/purpose-pages.test.ts
npm run build
```
