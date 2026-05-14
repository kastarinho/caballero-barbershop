# Caballero Barbershop — One-Time Setup Checklist

After the developer ships the website changes, two third-party accounts must be created and their embed snippets pasted into the CMS. Both are free.

## A. Fresha (online booking + payment)

1. Go to https://www.fresha.com/for-business and sign up with `info@caballerovie.com`.
2. Business profile:
   - Name: **Caballero Barbershop**
   - Address: **Hausfeldstraße 199/1D, 1220 Wien, Austria**
   - Phone: **+43 670 1953731**
   - Category: **Barbershop**
3. Add yourself as the only staff member (Mustapha Ennourani).
4. Add these 8 services exactly (names/prices must match the site):

   | Service | Price |
   |---|---|
   | Haarschnitt | €20,00 |
   | Schneiden, Waschen, Föhnen & Stylen | €23,00 |
   | Komplettservice | €40,00 |
   | Caballero Paket (Featured) | €50,00 |
   | Moderasur | €15,00 |
   | Komplettrasur | €9,00 |
   | Maschinenhaarschnitt | €15,00 |
   | Herren Waxing / Augenbrauen | from €5,00 |

5. Set business hours to match the homepage hours block.
6. **Settings → Calendar Sync** → Connect Google Calendar (two-way sync). Choose the personal Google account you use for private appointments — Fresha will read "busy" blocks and never double-book.
7. **Settings → Online Booking → Require card on file** → **ON**.
8. **Settings → Payments → Fresha Pay** → activate (Stripe KYC, ~5 min, requires Austrian business registration number / Einzelunternehmen).
9. **Settings → Cancellation Policy** → "Refund 100% on any cancellation, including no-shows."
10. **Settings → Notifications** → enable email confirmation, SMS confirmation, 24h reminder.
11. **Settings → Online Booking → Widget** → "Embed on website" → copy the entire `<div ...></div><script ...></script>` block.

## B. Elfsight (Google reviews widget)

1. Go to https://elfsight.com/google-reviews-widget/ and click "Add to website".
2. Sign up (free tier).
3. Paste the Google Maps URL of Caballero Barbershop.
4. Configure:
   - Layout: **Carousel**
   - Filter minimum rating: **4 stars**
   - Theme: **Dark**
   - Accent color: **#34f5a3** (site neon green)
   - Show: avatar, name, stars, review text, date
5. Click "Save" → "Install widget" → copy the snippet (a single `<div class="elfsight-app-...">` + one `<script>`).

## C. Paste both snippets into the website CMS

1. Go to https://caballerovie.com/admin and log in (Netlify Identity).
2. Open **Site Content → Main Page**.
3. Scroll to the bottom — two new text fields:
   - **Google Reviews Embed (Elfsight)** → paste the Elfsight snippet from step B5.
   - **Booking Widget Embed (Fresha)** → paste the Fresha snippet from step A11.
4. Click **Publish**.
5. Wait ~30 seconds for Netlify to redeploy, then visit https://caballerovie.com.
   - The Reviews section appears between the stats banner and Contact.
   - The Booking card shows the Fresha widget above the phone/email fallback.

## D. Smoke test

1. Open https://caballerovie.com in an incognito window.
2. Scroll to Booking. Pick **Caballero Paket** → tomorrow at 10:00 → "Pay at Shop" → enter a test card → confirm.
3. Check your email + phone: confirmation should arrive within 30 seconds.
4. Open Fresha mobile app → Calendar → confirm the appointment is visible.
5. Open Google Calendar on your phone → confirm the appointment also shows there.
6. In Fresha, cancel the test appointment → confirm a cancellation email arrives.
