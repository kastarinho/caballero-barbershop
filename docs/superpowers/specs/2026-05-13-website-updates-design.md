# Website Updates — Design Spec

**Date:** 2026-05-13
**Site:** caballerovie.com (Caballero Barbershop, Wien Donaustadt)
**Author of intent:** Mustapha Ennourani

## Goal

Four discrete updates to the existing static site:

1. Fix Impressum (address + phone).
2. Add a Google Reviews section.
3. Replace phone/email booking with an online booking + payment system.
4. Update legal pages (AGB, Datenschutz) to reflect the new payment flow.

Sections are independent and can be implemented in any order, but Section 3 and Section 4 must ship together (legal compliance).

---

## Section 1 — Impressum correction

**File:** `impressum.html`

**Change 1 — Address (lines 39–43):**

Replace:

```
Mustapha Ennourani
Lichtensteinstraße 120
1090 Wien
Österreich
```

With:

```
Mustapha Ennourani
Hausfeldstraße 199/1D
1220 Wien
Österreich
```

**Change 2 — Phone (line 51):**

Replace:

```html
<li>Tel.: <a href="tel:+436767398815">+43 676 7398815</a></li>
```

With:

```html
<li>Tel.: <a href="tel:+436701953731">+43 670 1953731</a></li>
```

Rationale: number on homepage is already `+43 670 1953731`; Impressum has stale 2024 number.

**Out of scope:** UID, social links, legal disclaimers, design.

---

## Section 2 — Google Reviews widget

### Where it goes

New section inserted between Services (`<section id="services">`) and Contact (`<section id="contact">`) in `index.html`.

Section ID: `reviews`. Nav anchor not required (services/about/contact stay primary nav).

### Visual treatment

- Heading: "WHAT OUR CUSTOMERS SAY" / "DAS SAGEN UNSERE KUNDEN" (i18n strings added to existing dict in `index.html` ~line 1033).
- Eyebrow line: "GOOGLE REVIEWS · ★★★★★".
- Same dark palette as rest of site (`bg-coal`, `text-bone`, neon-green accents).
- Anton heading font, neon hairline divider, Inter for body — same primitives as other sections.

### Integration approach

**Elfsight Google Reviews widget** (third-party SaaS).

Why Elfsight over alternatives:
- Free tier ≥ 200 daily widget views (small shop will never hit ceiling).
- No Google Cloud account / API key / billing setup.
- Reviews refresh every 24h automatically.
- GDPR-compliant DPA available from Elfsight.
- Visual styling configurable in their dashboard — no CSS work needed.

### Widget configuration (done in Elfsight dashboard, not in code)

- Source: Google Maps URL of Caballero Barbershop.
- Filter: rating ≥ 4 stars.
- Layout: carousel (3 visible at desktop, 1 at mobile).
- Theme: dark.
- Accent color: `#34f5a3` (site neon).
- Show: avatar, name, star rating, review text, date.
- Hide: "Powered by Elfsight" badge (free tier shows it — paid tier hides; OK for v1).

### Code surface

In `index.html`, the new section is roughly:

```html
<section id="reviews" class="py-section bg-coal">
  <div class="container">
    <p class="eyebrow" data-i18n="reviews.eyebrow">GOOGLE REVIEWS · ★★★★★</p>
    <h2 class="font-display ..." data-i18n="reviews.title">What our customers say</h2>
    <div class="hairline ..."></div>
    <!-- Elfsight widget container — class name comes from Elfsight account -->
    <div class="elfsight-app-[uuid]" data-elfsight-app-lazy></div>
  </div>
</section>
<script src="https://static.elfsight.com/platform/platform.js" async></script>
```

The `elfsight-app-[uuid]` class is unique per Elfsight account and only known after account setup. Stored in `content/site.json` as `googleReviewsEmbed` (HTML snippet) and rendered by `assets/site.js` into `#reviews-container` — so widget changes don't require a code deploy.

---

## Section 3 — Booking + payment system

### Platform decision

**Fresha** (fresha.com/for-business).

Why:
- 100% free — no monthly subscription.
- Transaction fee 2.19% per online card payment (only when customer chooses Pay Online).
- EU-native (HQ London, EU servers, German UI).
- Built-in: online booking widget, mandatory card-on-file, Google Calendar two-way sync, drag-and-drop staff calendar, automated email + SMS confirmation and 24h reminder, walk-in entry.
- Widely used by Vienna barbers / salons.

### User-facing flow

The current `#book` card in `index.html` (lines 894–914) — which is phone/email only — is replaced by an embedded Fresha booking widget.

1. Customer opens caballerovie.com and clicks any "Termin buchen" CTA (hero, about, nav). Page scrolls to `#book`.
2. Embedded Fresha widget (iframe) renders inside `#book` showing service list (8 services from `content/site.json`).
3. Customer picks service → date → time slot.
4. Checkout step shows two buttons:
   - **"Pay Online"** — pays full service price by card now via Fresha Pay (Stripe-backed). Slot confirmed.
   - **"Pay at Shop"** — enters card details for hold, no charge taken now. Slot confirmed.
5. Confirmation page shows booking details + "Add to Google Calendar" link.
6. Auto email + SMS confirmation sent immediately. 24h reminder sent automatically.

Below the widget, the existing "Call now" button + phone link stays as a fallback for customers who can't/won't book online.

### Cancellation / refund policy

**100% refund on any cancellation, including no-shows** (per owner decision).

Implication: Pay Online customers get full refund through Fresha if they cancel or no-show. Pay at Shop card is collected for booking confirmation only and is never charged. This is a generous policy — owner accepts the no-show risk.

This policy must be visible to customers on the booking widget AND in the AGB (Section 4).

### Fresha account setup checklist (one-time, owner does this)

1. Create account at fresha.com/for-business with email `info@caballerovie.com`.
2. Business profile: "Caballero Barbershop", address `Hausfeldstraße 199/1D, 1220 Wien`, phone `+43 670 1953731`.
3. Add 1 staff member: Mustapha.
4. Add 8 services with prices from `content/site.json`:
   - Haarschnitt €20,00
   - Schneiden, Waschen, Föhnen & Stylen €23,00
   - Komplettservice €40,00
   - Caballero Paket €50,00 (featured)
   - Moderasur €15,00
   - Komplettrasur €9,00
   - Maschinenhaarschnitt €15,00
   - Herren Waxing / Augenbrauen ab €5,00
5. Set business hours (copy from `content/site.json` hours object).
6. Settings → Calendar Sync → connect personal Google Calendar (two-way).
7. Settings → Online Booking → Enable. Toggle: "Require card to book" = ON.
8. Settings → Payments → Activate Fresha Pay (Stripe KYC, ~5 min).
9. Settings → Cancellation Policy → "Refund 100% on any cancellation".
10. Settings → Notifications → enable email + SMS for confirmation, 24h reminder.
11. Settings → Online Booking → Widget → copy embed code.

### Site integration

**New field in `admin/config.yml`:**

Add a string field `bookingEmbed` to the site collection (Decap CMS). Description: "Paste the Fresha widget embed code from Settings → Online Booking → Widget."

**New field in `content/site.json`:**

```json
"bookingEmbed": "<!-- Fresha widget embed HTML pasted here -->"
```

**`assets/site.js` change:**

The existing logic that renders `#book` reads `bookingEmbed` from `site.json` and injects it inside a new container `<div id="booking-widget"></div>` inside `#book`. The phone/email block stays as a fallback below the widget. Wrap in a guard: if `bookingEmbed` is empty, the widget container is hidden and the existing phone/email card behaves as before.

**`index.html` change:**

Inside `#book` (line 894), wrap content:

```html
<div id="book" class="reveal book-card ...">
  <h3 ...>Booking</h3>
  <div class="hairline ..."></div>

  <!-- Online booking widget — populated from content/site.json -->
  <div id="booking-widget" class="mt-6"></div>

  <!-- Fallback: phone/email (always visible below widget) -->
  <p class="mt-8 text-mute" data-i18n="contact.bookFallback">Prefer to call? We're happy to book by phone.</p>
  <div class="mt-3 space-y-3">
    <!-- existing phone link -->
    <!-- existing email link -->
  </div>
  <a href="tel:+436701953731" class="btn-neon ...">Call now</a>
</div>
```

### Out of scope

- Custom calendar UI (Fresha provides this).
- Two-way sync with Trimly POS (not technically feasible without Trimly API access — Fresha replaces Trimly as the source of truth for appointments).
- Multi-staff / team accounts (single barber only).
- Loyalty / packages / gift cards (Fresha supports but not in v1).

---

## Section 4 — Legal compliance updates

Triggered by Section 3 (accepting online payments). Cannot ship Section 3 without these.

### AGB (`agb.html`) — new clause

Add a new section "§X Online-Terminbuchung und Zahlung":

- Online bookings are processed by Fresha (fresha.com), payment processor Stripe Payments Europe Ltd. (Dublin).
- All prices include 20% Austrian VAT.
- Cancellation policy: 100% refund on any cancellation up to and including no-shows.
- Refund timing: card refunds processed within 5–10 business days via the original payment method.
- Customer card data is stored by Fresha/Stripe, never by Caballero Barbershop.

### Datenschutz (`datenschutz.html`) — new processor entries

Add two new entries under "Verarbeiter / Drittanbieter":

- **Fresha** (Fresha Inc., London / EU servers): purpose = appointment booking, contact details, payment processing facilitation. Data: name, email, phone, booking history. DPA: fresha.com/legal/dpa.
- **Stripe** (Stripe Payments Europe Ltd., Dublin): purpose = card payment processing. Data: card number, expiry, CVC, name, billing address. Subprocessor of Fresha. DPA: stripe.com/legal/dpa.

Add Elfsight too (Section 2):

- **Elfsight** (Elfsight Inc., Cyprus): purpose = display of Google reviews on website. Data: IP address, browser fingerprint (passive). DPA: elfsight.com/dpa.

Retention period: card data retained by Fresha/Stripe for chargeback window (180 days) per PCI-DSS; booking metadata retained 3 years per Austrian tax law.

---

## Architecture summary

| Section | Files touched | New external dependencies | Risk |
|---|---|---|---|
| 1. Impressum | `impressum.html` | none | none |
| 2. Reviews | `index.html`, `content/site.json`, `admin/config.yml`, `assets/site.js` (minor) | Elfsight account | none — free tier |
| 3. Booking | `index.html`, `content/site.json`, `admin/config.yml`, `assets/site.js` | Fresha account, Stripe KYC | medium — owner setup time |
| 4. Legal | `agb.html`, `datenschutz.html` | none | low — text-only |

## Component boundaries

- `content/site.json` is the single source of truth for embed snippets (`bookingEmbed`, `googleReviewsEmbed`). Code reads from JSON; widget changes never touch HTML.
- `assets/site.js` only injects HTML and handles existing i18n; no payment logic, no calendar logic — all that lives in Fresha.
- Legal pages are pure HTML and have no JS dependency on the new system.

## Open assumptions (verify during implementation)

1. Owner can create Fresha account with `info@caballerovie.com` (no existing conflict).
2. Stripe KYC for Austrian sole proprietor (Einzelunternehmen) clears in <2 business days.
3. Fresha's widget loads without conflicting with site's existing Tailwind CDN.
4. Elfsight free tier remains free for ≥200 views/day (current pricing — verify at signup).

## Success criteria

- Impressum shows new address + phone.
- A visitor sees real Google reviews in a carousel on the homepage.
- A visitor can book + (optionally) pay for any of the 8 services in <90 seconds without leaving caballerovie.com.
- Appointments appear in Mustapha's Google Calendar within 30 seconds of booking.
- AGB and Datenschutz reflect new payment + review processors.
