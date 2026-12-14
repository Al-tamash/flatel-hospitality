# Flatel Hospitality — Owner & Front-Desk Dashboard Guide

This guide explains how to manage **Flatel Hospitality** (`https://www.flatelhospitality.com`) using the Admin Dashboard. No coding or technical knowledge is needed.

---

## 1. Important Links & Login

- **Public Website:** `https://www.flatelhospitality.com`
- **Admin Dashboard:** `https://www.flatelhospitality.com/admin`
- **Administrator Email:** `reservation@flatel.in`
- **Password:** `[Set your private password before handover]`

> **Tip:** On shared front-desk computers, always click **Sign Out** at the bottom-left when you finish.

---

## 2. Daily Front-Desk Routine

### A. Check Today's Overview (`Overview & Metrics`)
When you open the dashboard, you see four live numbers:
1. **Today's arrivals** — Guests checking in today (standard check-in window: 11:00 AM – 1:00 PM).
2. **Active occupancies** — How many units are currently occupied out of your total active inventory.
3. **20% online collected** — Total advance deposits confirmed online via Razorpay.
4. **80% due on arrival** — Total balance still to be collected at the property via Cash or UPI.

Below the summary, the **Recent Bookings & Collection Actions** list lets you mark arrival payments collected in one click.

### B. Manage Reservations & Collect 80% Balance (`Bookings & Collections`)
Use this page as your daily booking ledger:
- **Search:** Type a Booking ID (for example `FLT-XXXXXXXX`), guest name, phone number, or email.
- **Filter:** Switch between `All Bookings`, `Confirmed`, `Checked In`, `Completed`, and `Cancelled`.
- **Verify ID Proof:** Each booking shows whether the guest needs **Govt ID Required** (Indian guests) or **Passport Required** (international guests).
- **Collect 80% Arrival Balance:** When a guest arrives and pays the remaining 80% by Cash or UPI, click **Mark Collected** and confirm. This automatically marks the booking **Checked In** and settles the payment status. The guest's online confirmation and PDF voucher remain available.
- **Update Status:** Use the status dropdown under any Booking ID to mark a guest **Completed** after checkout, or **Cancelled** if needed.

---

## 3. Managing Flats, Rates, Photos & Availability

### A. Edit Prices, Photos & Details (`Flats & Pricing`)
Every flat category listed on the website appears here. Click **Edit Flat Content** on any flat to manage:
1. **Pricing & Capacity:** Update base nightly rate (₹), extra person fee per night (₹), base/max adults, max children, physical unit count, branch, or uncheck **Listed on Website** to temporarily hide the flat without deleting it.
2. **Descriptions:** Edit the short overview shown on listing cards and the full description on the flat page.
3. **Specs:** Update bedroom, bathroom, kitchen, and area (sq.ft.) labels.
4. **Photos:** Drag and drop JPG, PNG, or WebP photos to upload. Use the left/right arrows to reorder photos — the **first photo** is used as the cover image across the website.
5. **Amenities:** Click amenities to select or deselect what is included.
6. **Nearby Places:** Add, edit, or remove nearby hospitals, landmarks, and travel times.

Click **Save Changes** when finished — updates go live on the website right away.

To add a brand-new flat category (such as a 5 BHK), click **+ Add Residence**.

> **Note:** If a flat has active or upcoming bookings, deletion is blocked to protect reservation records. Uncheck **Listed on Website** inside **Edit Flat Content** to hide it instead.

### B. Block Dates for Maintenance or Private Stays (`Calendar Blackouts`)
Use this page when a flat is unavailable due to repairs, deep cleaning, or an offline owner booking:
1. Select the **Residence**, **Start Date**, **End Date**, and enter a short **Reason / Note**.
2. Click **Block Dates**. Those dates are immediately blocked from online bookings.
   - If a confirmed guest booking already overlaps those dates, the system will alert you and prevent double-booking.
3. To reopen a blocked date, click the **trash icon** next to that date under **Active Date Blocks**.

---

## 4. Managing Services, Branches & Members

### A. Stay Add-On Services (`Stay Add-On Services`)
Guests can choose a stay purpose (`Medistay Healthcare`, `Tourism & Heritage`, `Corporate Executive`, `Family Vacation`, or `Wedding Stay`) when booking:
- **Edit Rate:** Click **Edit Rate** on any add-on to change its price (₹) and billing type (`Per Booking`, `Per Night`, or `Custom Quote`).
- **Make Complimentary / Paid:** Switch any add-on between Free and Paid in one click.
- **Add Service:** Click **+ Add Service** to create a new add-on for the currently selected tab. All changes automatically update checkout pricing.

### B. Branches (`Branches`)
Manage Flatel branch locations (`Barkas Salala`, `Moghal Pura`, or new branches):
- Click **Edit** on any branch to update its name, full address, Google Maps link, or visibility (`Active` / `Inactive`).
- A branch cannot be set to `Inactive` while flats are still assigned to it — move or reassign those flats first.

### C. Flatel Members (`Flatel Members`)
View and manage loyalty card holders (`Golden` / `Platinum`):
- Search by name, email, phone, or Member ID (`FL-XXXXXX`), or filter by status (`Active`, `Awaiting payment`, `Expired`, `Cancelled`).
- Click **Resend ID** to email an active member their Member ID again.
- Click **Cancel** to deactivate a membership (does not issue an automatic refund).

---

## 5. Quick Checklist Before Client Handover
- [ ] Change the `reservation@flatel.in` password inside Supabase Authentication before sharing credentials.
- [ ] Review all flat nightly rates, unit counts, and photos under **Flats & Pricing**.
- [ ] Remove any test bookings/blackouts if needed before live operations.
