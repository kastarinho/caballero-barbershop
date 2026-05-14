# Caballero Barbershop — One-Time Setup Checklist

After the developer ships the website changes, two third-party accounts must be created and their embed snippets pasted into the CMS. Both have a free tier sufficient for a single-barber shop. Total active time: ~45 minutes (Square KYC may take a couple of days to finalise in the background — start it first).

## A. Square Appointments (online booking + payment)

Square Appointments is free for a single staff member. Card processing is charged per transaction (no monthly fee). Email reminders are free; SMS reminders cost extra (about €0.05/message) and are optional.

1. Go to https://squareup.com/at/de/appointments and click **Kostenlos starten** (Free start). If Austria is not offered at signup, sign up under Ireland — the contract entity (Squareup International Ltd.) is in Dublin and serves Austrian businesses.
2. Sign up with `info@caballerovie.com`.
3. Business profile:
   - Name: **Caballero Barbershop**
   - Address: **Hausfeldstraße 199/1D, 1220 Wien, Austria**
   - Phone: **+43 670 1953731**
   - Category / Industry: **Hair Salon / Barber**
4. Add yourself as the only staff member (Mustapha Ennourani).
5. Add these 8 services exactly (names and prices must match the website):

   | Service | Price |
   |---|---|
   | Haarschnitt | €20,00 |
   | Schneiden, Waschen, Föhnen & Stylen | €23,00 |
   | Komplettservice | €40,00 |
   | Caballero Paket | €50,00 |
   | Moderasur | €15,00 |
   | Komplettrasur | €9,00 |
   | Maschinenhaarschnitt | €15,00 |
   | Herren Waxing / Augenbrauen | from €5,00 |

6. Set your business hours to match the homepage hours block on `caballerovie.com`.
7. **Square Dashboard → Settings → Appointments → Calendar Sync** → connect your personal Google Calendar (two-way). Square will read busy blocks from Google and never double-book over private events.
8. **Square Dashboard → Settings → Appointments → Online Booking** → enable **Pre-payment required to book** (or "Require credit card to book"). This is what enforces the "must pay to book" rule.
9. **Square Dashboard → Payments** → complete KYC (Austrian business registration number / Einzelunternehmen ID). Usually verified within hours; can take up to 2 business days. Start this first so it's done by the time you finish the rest of setup.
10. **Square Dashboard → Settings → Appointments → Cancellation Policy** → set to "Full refund on any cancellation, including no-shows."
11. **Square Dashboard → Settings → Appointments → Communications** → enable email confirmation and 24h email reminder. (SMS is optional — leave off unless you want to pay per message.)
12. **Square Dashboard → Online → Online Booking Site → Embed widget** → choose the inline embed option → click **Copy code**. Save this snippet (a `<div>` + `<script>` block) — you'll paste it into the CMS in Section C.

## B. Elfsight (Google reviews widget)

1. Go to https://elfsight.com/google-reviews-widget/ and click **Add to website**.
2. Sign up (free tier — no credit card required).
3. Paste the Google Maps URL of Caballero Barbershop. To get it: open Google Maps, search "Caballero Barbershop Wien", click the business card, copy the URL from the browser's address bar.
4. Configure the widget:
   - Layout: **Carousel**
   - Filter minimum rating: **4 stars**
   - Theme: **Dark**
   - Accent color: `#34f5a3` (the site's neon green)
   - Show: avatar, name, stars, review text, date
5. Click **Save** → **Install widget** → **Copy code**. Save this snippet alongside the Square one.

## C. Paste both snippets into the website CMS

1. Go to https://caballerovie.com/admin and log in (Netlify Identity).
2. Open **Site Content → Main Page**.
3. Scroll to the bottom — two text fields:
   - **Google Reviews Embed (Elfsight)** → paste the Elfsight snippet from step B5.
   - **Booking Widget Embed (Square Appointments)** → paste the Square snippet from step A12.
4. Click **Publish**.
5. Wait ~30 seconds for Netlify to redeploy, then visit https://caballerovie.com.
   - The Reviews section appears between the stats banner and Contact.
   - The Booking card shows the Square widget above the phone/email fallback.

## D. Smoke test

1. Open https://caballerovie.com in an incognito window.
2. Scroll to Booking. Pick **Caballero Paket** → tomorrow at 10:00 → enter your own card details → confirm.
3. Within 30 seconds you should receive a confirmation email at `info@caballerovie.com`.
4. Open the Square Dashboard (or Square mobile app) → Appointments → confirm the booking is there.
5. Open Google Calendar on your phone → confirm the appointment is also there.
6. In Square, cancel the test appointment → confirm a cancellation email arrives and the refund is processed.
