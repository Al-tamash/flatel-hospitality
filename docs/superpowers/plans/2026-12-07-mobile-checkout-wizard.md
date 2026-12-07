# Mobile 3-Step Checkout Wizard (Option A) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Redesign the mobile (`< 1024px`) single-flat checkout into a simple, clean, professional 3-step wizard (`1. Stay` → `2. Guest` → `3. Review & Pay`) with a sticky bottom action bar, eliminating excessive vertical scrolling while keeping the desktop 2-column layout intact.

**Architecture:** Keep one `<form id="checkout-main-form">` and one set of form input IDs in `SingleCheckoutView` so state, `sessionStorage` draft persistence, availability checks, and Razorpay verification never duplicate or desync. Control mobile step visibility with responsive utility classes (`step === N ? "block" : "hidden lg:block"`), backed by pure, unit-tested step validation helpers in `lib/checkout/steps.ts` and dedicated mobile header/footer components in `components/checkout/mobile-wizard-chrome.tsx`.

**Tech Stack:** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4 (Flatel design tokens in `app/globals.css`), Node built-in test runner via `npx tsx`.

## Global Constraints

- Follow `docs/DESIGN-SYSTEM.md`: use only Flatel token names (`bg-canvas`, `bg-surface`, `bg-raised`, `text-fg`, `text-fg-soft`, `text-fg-muted`, `border-line`, `border-line-soft`, `border-control`, `text-gold`/`text-primary`, `tabular-nums`), never raw hex colors.
- Support both English (`locale="en"`) and Arabic RTL (`locale="ar"`, `dir="rtl"`, `font-arabic`, `rtl:rotate-180`).
- Preserve all existing DOM input IDs (`checkout-checkin`, `checkout-checkout`, `fullName`, `phone`, `email`, `memberCode`, `specialRequests`) without duplication.
- Preserve existing desktop (`lg:`) 2-column layout (`form` left + sticky `Booking summary` aside right) and all existing API payloads (`/api/bookings/availability`, `/api/membership/verify`, `/api/bookings/create`, `/api/bookings/verify-payment`).
- Respect `env(safe-area-inset-bottom)` on the fixed mobile bottom action bar and maintain `>= 44px` touch targets for interactive controls.

## Review Focus

- **Hidden validation errors across steps:** Submitting or advancing when an earlier step has invalid dates/capacity or missing guest fields must route `mobileStep` to the earliest step with an error (`getFirstErrorStep`) so errors are never hidden on an inactive step.
- **Enter-key form submission on Steps 1 & 2:** Pressing `Enter` inside an input on mobile Step 1 or Step 2 must advance to the next step (when valid) rather than triggering Razorpay prematurely.
- **Member ID verification dependency on contact info:** Moving `Member ID` to Step 3 guarantees `email` and `phone` are already validated in Step 2 before the user taps `Apply`.
- **Keyboard & sticky footer overlap on 375px viewports:** Bottom padding on the mobile step container (`pb-28 lg:pb-16`) prevents the fixed sticky pay bar from covering the last field or terms checkbox.
- **RTL & Arabic copy:** Back/Continue icons (`rtl:rotate-180`) and Arabic labels render cleanly without overflow on 375px screens.

---

### Task 1: Pure Step Validation & Error-Routing Helpers

**Files:**
- Create: `lib/checkout/steps.ts`
- Test: `tests/booking/checkout-steps.test.ts`

**Interfaces:**
- Produces:
  - `export type CheckoutStep = 1 | 2 | 3;`
  - `export function validateCheckoutStep1(input: Step1Input, locale: "en" | "ar"): Record<string, string>`
  - `export function validateCheckoutStep2(input: Step2Input, locale: "en" | "ar"): Record<string, string>`
  - `export function validateCheckoutStep3(input: { agreeTerms: boolean }, locale: "en" | "ar"): Record<string, string>`
  - `export function getFirstErrorStep(errors: Record<string, string>): CheckoutStep | null`

- [ ] **Step 1: Write the failing test in `tests/booking/checkout-steps.test.ts`**

```ts
import assert from "node:assert/strict";
import {
  getFirstErrorStep,
  validateCheckoutStep1,
  validateCheckoutStep2,
  validateCheckoutStep3,
} from "../../lib/checkout/steps";

// Step 1: invalid dates, booked dates, over capacity
assert.ok(
  validateCheckoutStep1(
    { areDatesValid: false, availabilityStatus: "idle", isOverCapacity: false, adultsCount: 2, kidsCount: 0, hasRoom: true },
    "en"
  ).dates
);
assert.ok(
  validateCheckoutStep1(
    { areDatesValid: true, availabilityStatus: "booked", isOverCapacity: false, adultsCount: 2, kidsCount: 0, hasRoom: true },
    "en"
  ).dates
);
assert.ok(
  validateCheckoutStep1(
    { areDatesValid: true, availabilityStatus: "available", isOverCapacity: true, adultsCount: 6, kidsCount: 0, hasRoom: true },
    "en"
  ).booking
);
assert.deepEqual(
  validateCheckoutStep1(
    { areDatesValid: true, availabilityStatus: "available", isOverCapacity: false, adultsCount: 2, kidsCount: 0, hasRoom: true },
    "en"
  ),
  {}
);

// Step 2: guest contact details
const s2Err = validateCheckoutStep2({ fullName: "Al", email: "bad", phone: "123" }, "en");
assert.ok(s2Err.fullName && s2Err.email && s2Err.phone);
assert.deepEqual(
  validateCheckoutStep2({ fullName: "Amina Khan", email: "amina@example.com", phone: "+91 98765 43210" }, "ar"),
  {}
);

// Step 3: terms
assert.ok(validateCheckoutStep3({ agreeTerms: false }, "en").terms);
assert.deepEqual(validateCheckoutStep3({ agreeTerms: true }, "en"), {});

// Error step routing
assert.equal(getFirstErrorStep({ terms: "Required", dates: "Invalid" }), 1);
assert.equal(getFirstErrorStep({ terms: "Required", email: "Invalid" }), 2);
assert.equal(getFirstErrorStep({ terms: "Required" }), 3);
assert.equal(getFirstErrorStep({}), null);
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx tsx tests/booking/checkout-steps.test.ts`
Expected: FAIL with module not found (`../../lib/checkout/steps`).

- [ ] **Step 3: Implement `lib/checkout/steps.ts`**

Implement `validateCheckoutStep1`, `validateCheckoutStep2`, `validateCheckoutStep3`, and `getFirstErrorStep` using the exact English & Arabic validation messages currently in `SingleCheckoutView`.

- [ ] **Step 4: Run test to verify it passes**

Run: `npx tsx tests/booking/checkout-steps.test.ts`
Expected: PASS (exit code 0).

---

### Task 2: Mobile Wizard Header & Sticky Bottom Action Bar

**Files:**
- Create: `components/checkout/mobile-wizard-chrome.tsx`
- Test: `npm run lint` + `npx tsc --noEmit`

**Interfaces:**
- Consumes: `CheckoutStep` from `@/lib/checkout/steps`, `Locale` from `@/lib/i18n`
- Produces:
  - `MobileWizardHeader`: sticky `lg:hidden` top bar with Back button (`editUrl` on Step 1, `onStepChange(step - 1)` on Step 2/3), Flatel monogram + title, and 3-step clickable progress bar (`1. Stay`, `2. Guest`, `3. Review`).
  - `MobileStickyPayBar`: fixed `lg:hidden` bottom bar with `env(safe-area-inset-bottom)` padding, live `advancePayable` (`Due now` / `Total`), and step-specific primary CTA (`Continue` / `Continue to review` / `Pay ₹X & confirm`).

- [ ] **Step 1: Create `components/checkout/mobile-wizard-chrome.tsx`**

Implement `MobileWizardHeader` and `MobileStickyPayBar` using Flatel tokens (`bg-canvas`, `bg-surface`, `border-line`, `text-gold`, `tabular-nums`), accessible `aria-current="step"`, `min-h-11`/`min-h-12` tap targets, and full `en`/`ar` RTL support.

- [ ] **Step 2: Typecheck the new component**

Run: `npx tsc --noEmit`
Expected: PASS with 0 errors.

---

### Task 3: Integrate 3-Step Mobile Wizard into `SingleCheckoutView`

**Files:**
- Modify: `components/checkout/checkout-view.tsx`
- Modify (if needed for compact mobile chip layout): `components/rooms/purpose-services.tsx`

**Interfaces:**
- Consumes: `validateCheckoutStep1`, `validateCheckoutStep2`, `validateCheckoutStep3`, `getFirstErrorStep`, `CheckoutStep` from `@/lib/checkout/steps`; `MobileWizardHeader`, `MobileStickyPayBar` from `@/components/checkout/mobile-wizard-chrome`

- [ ] **Step 1: Refactor `SingleCheckoutView` state & step navigation**

Add `mobileStep` (`1 | 2 | 3`, default `1`), `specialRequestsOpen` (initial `Boolean(specialRequests)`), and `memberFieldOpen` (initial `Boolean(memberCode)`). Wire `handleMobileNext()` to validate Step 1 (`validateCheckoutStep1`) or Step 2 (`validateCheckoutStep2`), scroll window top (`window.scrollTo({ top: 0, behavior: "smooth" })`), and advance `mobileStep`. Update `handleProceedToPayment` so pressing Enter on mobile Step 1/2 triggers `handleMobileNext()`, and on Step 3 (or desktop) runs full validation and routes `mobileStep` to `getFirstErrorStep(nextErrors)` if any earlier field failed.

- [ ] **Step 2: Structure Step 1 (`Stay & Services`), Step 2 (`Guest Details`), and Step 3 (`Review & Pay`)**

- Hide desktop-only header/title/collapsed `<details>` summary on mobile (`hidden lg:block`), render `MobileWizardHeader` and `MobileStickyPayBar` (`lg:hidden`).
- Step 1 (`mobileStep === 1 ? "block" : "hidden lg:block"`): compact mobile flat preview card (`lg:hidden`), compact `grid-cols-2` dates & `grid-cols-2` guest steppers (shown directly in Step 1 on mobile, toggleable on desktop), and `PurposeServices`.
- Step 2 (`mobileStep === 2 ? "block" : "hidden lg:block"`): `Sign in to auto-fill`, `Full Name *`, `Mobile number *` (concise 1-line helper), `Email Address *`, compact `International guest` checkbox, and mobile-collapsible `Special requests` toggle.
- Step 3 (`mobileStep === 3 ? "block" : "hidden lg:block"`): mobile Trip & Guest recap rows with `Edit` links (`lg:hidden`), unified `PromoCodeBox` (`lg:hidden`, since desktop shows it in `aside`) + `Flatel Member ID` field, mobile itemized `Price breakdown` + `Cancellation policy` (`lg:hidden`), `Photo ID` concise notice + `agreeTerms` checkbox, and desktop-only submit button (`hidden lg:block`).

- [ ] **Step 3: Run typecheck, lint, unit tests, and production build**

Run:
1. `npx tsc --noEmit`
2. `npm run lint`
3. `npx tsx tests/booking/checkout-steps.test.ts`
4. `npx tsx tests/booking/payment-split.test.ts`
5. `npx tsx tests/i18n/checkout-confirmation.test.ts`
6. `npm run build`

- [ ] **Step 4: Visual & interactive verification in mobile browser**

Start local server and verify `/checkout?property=1bhk` and `/ar/checkout?property=1bhk` across mobile viewports (`375×812`, `390×844`) and desktop (`1280×800`) to confirm:
- Each mobile step fits cleanly without excessive vertical scroll or horizontal overflow.
- Step 1 → Step 2 → Step 3 transitions, validation errors, `Edit` jumps, promo/member ID updates, and sticky pay bar work end-to-end.
- Desktop 2-column checkout remains visually intact.
