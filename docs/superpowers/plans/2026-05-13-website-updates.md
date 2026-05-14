# Website Updates Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Fix the Impressum, add a Google Reviews section, replace phone/email-only booking with an embedded Fresha online booking + payment widget, and update AGB/Datenschutz to reflect the new payment + reviews data processors.

**Architecture:** Plain static site (no build step). Content is rendered by `assets/site.js` reading `content/site.json`, which is editable via Decap CMS at `/admin`. New embed snippets (Fresha widget, Elfsight reviews widget) are stored as fields in `site.json` so they can be updated from the CMS without touching code.

**Tech Stack:** HTML5 + Tailwind CDN + vanilla JS + Decap CMS + Netlify. External: Fresha (booking/payments), Elfsight (Google reviews widget).

**Verification approach:** This is a static site with no unit-test framework. Each task uses grep/curl-based verification (run a command before the change, see it fail; make the change; run it again, see it pass) plus a manual browser check at phase boundaries.

**Plan order rationale:** Impressum first (smallest, isolated). Then legal pages (AGB/Datenschutz) so the spec compliance shipping with §3 is already drafted. Then reviews (visible new section). Then booking (largest, touches CMS schema + JS render layer). Final phase is the owner's manual one-time setup of Fresha + Elfsight accounts.

---

## Phase A — Impressum correction

### Task 1: Fix Impressum address and phone

**Files:**
- Modify: `impressum.html:39-43, 51`

- [ ] **Step 1: Verify current (wrong) state**

Run:

```bash
grep -n "Lichtensteinstraße\|7398815" impressum.html
```

Expected: two matches — old address line and old phone link.

- [ ] **Step 2: Replace address block**

In `impressum.html`, replace lines 38–43:

```html
    <p>
      Mustapha Ennourani<br/>
      Lichtensteinstraße 120<br/>
      1090 Wien<br/>
      Österreich
    </p>
```

with:

```html
    <p>
      Mustapha Ennourani<br/>
      Hausfeldstraße 199/1D<br/>
      1220 Wien<br/>
      Österreich
    </p>
```

- [ ] **Step 3: Replace phone line**

In `impressum.html`, replace line 51:

```html
      <li>Tel.: <a href="tel:+436767398815">+43 676 7398815</a></li>
```

with:

```html
      <li>Tel.: <a href="tel:+436701953731">+43 670 1953731</a></li>
```

- [ ] **Step 4: Verify fix**

Run:

```bash
grep -n "Lichtensteinstraße\|7398815" impressum.html
```

Expected: zero matches.

Run:

```bash
grep -n "Hausfeldstraße 199/1D\|1953731" impressum.html
```

Expected: two matches (one address, one phone).

- [ ] **Step 5: Visual browser check**

Open `http://localhost:8000/impressum.html` in a browser and confirm address + phone display correctly. Click the phone link — it should dial `+43 670 1953731`.

- [ ] **Step 6: Commit**

```bash
git add impressum.html
git commit -m "Fix Impressum: update address to 1220 shop location and phone number"
```

---

## Phase B — Legal page updates (AGB + Datenschutz)

These ship before the booking integration so the legal text is ready when Fresha is wired up. AGB and Datenschutz currently have no online-payment clauses.

### Task 2: Add online booking + payment clause to AGB

**Files:**
- Modify: `agb.html` (append new `<h2>` section before the "Haftungsausschluss" or equivalent closing legal sections)

- [ ] **Step 1: Locate insertion point**

Run:

```bash
grep -n "<h2\|</main>" agb.html
```

Note the line numbers. The new clause should be inserted immediately before the first `<h2>` whose heading is about liability/disclaimer/changes-to-terms, OR before `</main>` if no obvious slot exists. Inspect output and pick a placement.

- [ ] **Step 2: Insert the new clause**

Insert this block at the chosen location:

```html
    <h2>Online-Terminbuchung und Zahlung</h2>
    <p>
      Online-Terminbuchungen erfolgen über den eingebetteten Buchungs-Widget des
      Anbieters Fresha (Fresha Inc., London). Zahlungsabwicklungen werden durch
      Stripe Payments Europe Ltd. (Dublin, Irland) als Subunternehmer von Fresha
      vorgenommen. Kreditkartendaten werden ausschließlich bei Fresha/Stripe
      gespeichert; Caballero Barbershop speichert keine Zahlungsdaten.
    </p>
    <p>
      Alle Preise verstehen sich inklusive 20% österreichischer Umsatzsteuer.
    </p>
    <p>
      <strong>Stornierungs- und Rückerstattungsbedingungen:</strong> Kund:innen
      erhalten bei jeder Stornierung — einschließlich Nichterscheinen
      („No-Show") — den vollen Betrag zurückerstattet. Rückbuchungen erfolgen
      innerhalb von 5–10 Werktagen auf die ursprünglich verwendete Zahlungsmethode.
      Eine Kreditkarte wird beim Buchen ausschließlich zur Bestätigung
      hinterlegt; bei Auswahl „Im Geschäft zahlen" wird keine Belastung
      vorgenommen.
    </p>
```

- [ ] **Step 3: Verify**

Run:

```bash
grep -c "Fresha\|Stripe Payments Europe\|No-Show" agb.html
```

Expected: 3 or more matches.

Open `http://localhost:8000/agb.html` in browser and visually confirm the new section renders with the same style as the other `<h2>` blocks.

- [ ] **Step 4: Commit**

```bash
git add agb.html
git commit -m "AGB: add online booking + payment clause with full-refund policy"
```

### Task 3: Add Fresha, Stripe, and Elfsight processors to Datenschutz

**Files:**
- Modify: `datenschutz.html`

- [ ] **Step 1: Locate the processors/Drittanbieter section**

Run:

```bash
grep -n "Drittanbieter\|Verarbeit\|<h2" datenschutz.html | head -30
```

Identify the section listing third-party processors. If none exists, the new entries go at the end of `<main>` as a new `<h2>Weitere Verarbeiter</h2>` section.

- [ ] **Step 2: Insert processor entries**

Add this block inside (or as) the third-party processors section:

```html
    <h3>Fresha</h3>
    <p>
      <strong>Anbieter:</strong> Fresha Inc., 33 Cavendish Square, London W1G 0PW,
      Vereinigtes Königreich.<br/>
      <strong>Zweck:</strong> Online-Terminbuchung, Verwaltung von Kundenkontaktdaten
      und Abwicklung von Zahlungen.<br/>
      <strong>Verarbeitete Daten:</strong> Name, E-Mail-Adresse, Telefonnummer,
      Buchungshistorie, ausgewählte Dienstleistung, Termin.<br/>
      <strong>DPA:</strong> <a href="https://www.fresha.com/legal/dpa" target="_blank" rel="noopener">fresha.com/legal/dpa</a>
    </p>

    <h3>Stripe (Subverarbeiter von Fresha)</h3>
    <p>
      <strong>Anbieter:</strong> Stripe Payments Europe Ltd., 1 Grand Canal Street
      Lower, Dublin 2, Irland.<br/>
      <strong>Zweck:</strong> Kartenzahlungsabwicklung.<br/>
      <strong>Verarbeitete Daten:</strong> Kartennummer, Ablaufdatum, CVC,
      Karteninhaber, Rechnungsadresse.<br/>
      <strong>Speicherdauer:</strong> Kartendaten 180 Tage (PCI-DSS Chargeback-
      Fenster); Buchungs-Metadaten 3 Jahre (österreichisches Steuerrecht).<br/>
      <strong>DPA:</strong> <a href="https://stripe.com/legal/dpa" target="_blank" rel="noopener">stripe.com/legal/dpa</a>
    </p>

    <h3>Elfsight</h3>
    <p>
      <strong>Anbieter:</strong> Elfsight Inc., 27 Old Gloucester Street,
      London WC1N 3AX (EU-Niederlassung in Zypern).<br/>
      <strong>Zweck:</strong> Anzeige von Google-Bewertungen auf der Website.<br/>
      <strong>Verarbeitete Daten:</strong> IP-Adresse, Browser-Fingerprint
      (passive Erhebung beim Laden des Widgets).<br/>
      <strong>DPA:</strong> <a href="https://elfsight.com/dpa" target="_blank" rel="noopener">elfsight.com/dpa</a>
    </p>
```

- [ ] **Step 3: Verify**

Run:

```bash
grep -c "Fresha Inc\|Stripe Payments Europe\|Elfsight Inc" datenschutz.html
```

Expected: 3 matches.

- [ ] **Step 4: Visual check**

Open `http://localhost:8000/datenschutz.html` and confirm the three new processor blocks render properly.

- [ ] **Step 5: Commit**

```bash
git add datenschutz.html
git commit -m "Datenschutz: add Fresha, Stripe, and Elfsight as data processors"
```

---

## Phase C — Google Reviews section

This phase adds an empty Reviews section that displays nothing until the owner pastes the Elfsight embed snippet via the Decap CMS. The CMS field is added first so the data path exists before the rendering code references it.

### Task 4: Add `googleReviewsEmbed` field to Decap CMS schema

**Files:**
- Modify: `admin/config.yml` (insert near the contact fields at line ~110)

- [ ] **Step 1: Verify field does not yet exist**

Run:

```bash
grep -n "googleReviewsEmbed\|bookingEmbed" admin/config.yml
```

Expected: zero matches.

- [ ] **Step 2: Insert the new field after the existing TikTok line**

Find the line:

```yaml
          - { label: "TikTok URL", name: "tiktok", widget: "string", default: "https://tiktok.com/@caballero_barbershop" }
```

Insert directly after it (still inside `fields:`):

```yaml

          # ---- Integrations: embeds pasted from third-party dashboards ----
          - label: "Google Reviews Embed (Elfsight)"
            name: "googleReviewsEmbed"
            widget: "text"
            required: false
            default: ""
            hint: "Paste the full HTML snippet from Elfsight → Install widget → Copy code. Leave blank to hide the reviews section."
```

- [ ] **Step 3: Verify field was added**

Run:

```bash
grep -A2 "googleReviewsEmbed" admin/config.yml
```

Expected: shows the field definition with `widget: "text"`.

- [ ] **Step 4: Commit**

```bash
git add admin/config.yml
git commit -m "CMS: add googleReviewsEmbed field for Elfsight widget snippet"
```

### Task 5: Add empty `googleReviewsEmbed` default to site.json

**Files:**
- Modify: `content/site.json` (add key at root level near `tiktok`)

- [ ] **Step 1: Inspect the JSON structure**

Run:

```bash
python3 -c "import json; d=json.load(open('content/site.json')); print(list(d.keys()))"
```

Confirm `tiktok` is a top-level key. The new key sits next to it.

- [ ] **Step 2: Add the key**

Open `content/site.json`. After the line:

```json
  "tiktok": "https://tiktok.com/@caballero_barbershop",
```

insert:

```json
  "googleReviewsEmbed": "",
```

- [ ] **Step 3: Validate JSON**

Run:

```bash
python3 -c "import json; json.load(open('content/site.json')); print('OK')"
```

Expected: `OK`.

- [ ] **Step 4: Commit**

```bash
git add content/site.json
git commit -m "Content: add empty googleReviewsEmbed default in site.json"
```

### Task 6: Add Reviews section to index.html

**Files:**
- Modify: `index.html` (insert new section before `<section id="contact">` at line 862)

- [ ] **Step 1: Verify insertion point**

Run:

```bash
grep -n 'id="contact"' index.html
```

Expected: exactly one match around line 862. Use the actual line number from the output for the insert.

- [ ] **Step 2: Insert the new Reviews section**

Immediately before the line `<section id="contact" ...>`, insert:

```html
  <!-- =========================================================
       REVIEWS — Google reviews via Elfsight widget
       Rendered by assets/site.js from content/site.json.googleReviewsEmbed
       If the embed is empty, the entire section stays hidden.
       ========================================================= -->
  <section id="reviews" class="py-24 lg:py-32 bg-coal hidden" data-reviews-section>
    <div class="max-w-7xl mx-auto px-6 lg:px-10">
      <div class="text-center mb-12 reveal">
        <p class="text-neon text-xs tracking-mega" data-i18n="reviews.eyebrow">GOOGLE REVIEWS · ★★★★★</p>
        <h2 class="font-display text-4xl md:text-5xl mt-3 tracking-mega" data-i18n="reviews.title">WHAT OUR CUSTOMERS SAY</h2>
        <div class="hairline w-24 mx-auto mt-5"></div>
      </div>
      <div id="reviews-container" class="reveal"></div>
    </div>
  </section>

```

- [ ] **Step 3: Verify the section was inserted before contact**

Run:

```bash
grep -n 'id="reviews"\|id="contact"' index.html
```

Expected: `reviews` line number < `contact` line number.

- [ ] **Step 4: Commit**

```bash
git add index.html
git commit -m "Add Reviews section markup (hidden until embed is populated)"
```

### Task 7: Add Reviews i18n keys

**Files:**
- Modify: `index.html` (inside the `I18N` dict, ~line 1025 for `en`, ~line 1057 for `de`)

- [ ] **Step 1: Locate the English dict block**

Run:

```bash
grep -n "'contact.eyebrow':'VISIT'" index.html
```

Note the line number — this is in the English dict.

- [ ] **Step 2: Add English reviews keys**

On that same line, prepend the two reviews keys. Replace:

```js
        'contact.eyebrow':'VISIT','contact.hoursTitle':'Opening Hours','contact.addrTitle':'Address','contact.bookTitle':'Booking',
```

with:

```js
        'reviews.eyebrow':'GOOGLE REVIEWS · ★★★★★','reviews.title':'WHAT OUR CUSTOMERS SAY',
        'contact.eyebrow':'VISIT','contact.hoursTitle':'Opening Hours','contact.addrTitle':'Address','contact.bookTitle':'Booking',
```

- [ ] **Step 3: Add German reviews keys**

Run:

```bash
grep -n "'contact.eyebrow':'BESUCH'" index.html
```

On that line, replace:

```js
        'contact.eyebrow':'BESUCH','contact.hoursTitle':'Öffnungszeiten','contact.addrTitle':'Adresse','contact.bookTitle':'Termin',
```

with:

```js
        'reviews.eyebrow':'GOOGLE BEWERTUNGEN · ★★★★★','reviews.title':'DAS SAGEN UNSERE KUNDEN',
        'contact.eyebrow':'BESUCH','contact.hoursTitle':'Öffnungszeiten','contact.addrTitle':'Adresse','contact.bookTitle':'Termin',
```

- [ ] **Step 4: Verify both languages**

Run:

```bash
grep -c "'reviews.eyebrow'" index.html
```

Expected: `2`.

- [ ] **Step 5: Commit**

```bash
git add index.html
git commit -m "i18n: add EN and DE reviews section strings"
```

### Task 8: Wire up `assets/site.js` to inject the reviews embed

**Files:**
- Modify: `assets/site.js` (insert new block after the contact block, before the `cb-content-rendered` dispatch around line 155)

- [ ] **Step 1: Locate insertion point**

Run:

```bash
grep -n "cb-content-rendered\|tiktok" assets/site.js
```

The insert goes between the `tiktok` line and the `cb-content-rendered` dispatch.

- [ ] **Step 2: Insert the embed renderer**

After the line:

```javascript
  if (data.tiktok)    document.getElementById('tt-link')?.setAttribute('href', data.tiktok);
```

insert:

```javascript

  // ----- Google reviews embed (Elfsight) ---------------------------------
  // Pastes the raw embed HTML from site.json into the container and reveals
  // the section. The Elfsight platform script self-bootstraps any
  // .elfsight-app-* containers it finds in the DOM.
  if (data.googleReviewsEmbed && data.googleReviewsEmbed.trim()) {
    const container = document.getElementById('reviews-container');
    const section   = document.querySelector('[data-reviews-section]');
    if (container && section) {
      container.innerHTML = data.googleReviewsEmbed;
      section.classList.remove('hidden');
      // If the embed snippet did not include the platform script (Elfsight's
      // default snippet does, but defensively we ensure it is loaded once).
      if (!document.querySelector('script[src*="elfsight.com/platform/platform.js"]')) {
        const s = document.createElement('script');
        s.src = 'https://static.elfsight.com/platform/platform.js';
        s.async = true;
        document.body.appendChild(s);
      }
    }
  }
```

- [ ] **Step 3: Verify with a temporary test value**

Temporarily edit `content/site.json` and set:

```json
"googleReviewsEmbed": "<p data-test=\"reviews-render\">TEMP REVIEWS PLACEHOLDER</p>"
```

Reload `http://localhost:8000/` in a browser. Scroll to find the new section.

Run:

```bash
curl -s http://localhost:8000/content/site.json | grep "TEMP REVIEWS"
```

Expected: match shown.

Browser check: scroll the page — a new section between Stats and Contact shows the heading "WHAT OUR CUSTOMERS SAY" with the placeholder text "TEMP REVIEWS PLACEHOLDER" below it.

- [ ] **Step 4: Revert the test value**

In `content/site.json`, set `googleReviewsEmbed` back to `""`.

Reload page — the Reviews section disappears completely (the `hidden` class stays).

- [ ] **Step 5: Commit**

```bash
git add assets/site.js
git commit -m "site.js: inject Google reviews embed and reveal section when populated"
```

---

## Phase D — Fresha booking integration

Now the booking widget. Same pattern as reviews: CMS field → JSON default → markup → i18n → JS render.

### Task 9: Add `bookingEmbed` field to Decap CMS schema

**Files:**
- Modify: `admin/config.yml` (insert right after the `googleReviewsEmbed` field from Task 4)

- [ ] **Step 1: Verify field does not yet exist**

Run:

```bash
grep -n "bookingEmbed" admin/config.yml
```

Expected: zero matches.

- [ ] **Step 2: Insert new field after the googleReviewsEmbed field**

Find the `googleReviewsEmbed` field block and add directly after its closing `hint:` line:

```yaml

          - label: "Booking Widget Embed (Fresha)"
            name: "bookingEmbed"
            widget: "text"
            required: false
            default: ""
            hint: "Paste the full HTML snippet from Fresha → Settings → Online Booking → Widget. Leave blank to show the phone/email fallback only."
```

- [ ] **Step 3: Verify**

Run:

```bash
grep -A2 "bookingEmbed" admin/config.yml
```

Expected: field definition shown.

- [ ] **Step 4: Commit**

```bash
git add admin/config.yml
git commit -m "CMS: add bookingEmbed field for Fresha widget snippet"
```

### Task 10: Add empty `bookingEmbed` default to site.json

**Files:**
- Modify: `content/site.json`

- [ ] **Step 1: Insert the key after googleReviewsEmbed**

After the line:

```json
  "googleReviewsEmbed": "",
```

insert:

```json
  "bookingEmbed": "",
```

- [ ] **Step 2: Validate JSON**

Run:

```bash
python3 -c "import json; json.load(open('content/site.json')); print('OK')"
```

Expected: `OK`.

- [ ] **Step 3: Commit**

```bash
git add content/site.json
git commit -m "Content: add empty bookingEmbed default in site.json"
```

### Task 11: Restructure the `#book` card in index.html

**Files:**
- Modify: `index.html:894-914`

- [ ] **Step 1: Confirm current `#book` block**

Run:

```bash
sed -n '894,915p' index.html
```

Expected: the `<div id="book" class="reveal book-card ...">` block ending with `</div>` around line 915 (the closing `</div>` for the book card).

- [ ] **Step 2: Replace the inner content of `#book`**

Replace the block (lines 894–914) with:

```html
        <div id="book" class="reveal book-card p-7 lg:p-8 rounded-sm">
          <h3 class="font-serif text-2xl text-neon" data-i18n="contact.bookTitle">Booking</h3>
          <div class="hairline w-16 mt-3"></div>

          <!-- Online booking widget (Fresha). Populated by assets/site.js
               from content/site.json.bookingEmbed. Hidden when empty. -->
          <div id="booking-widget" class="mt-6 hidden" data-booking-widget></div>

          <!-- Fallback: phone/email always visible (matches the original card). -->
          <p class="mt-6 text-mute leading-relaxed" data-i18n="contact.bookCopy">Book by phone or email.</p>
          <div class="mt-6 space-y-3">
            <a id="phone-link" href="tel:+436701953731" class="flex items-center gap-3 text-bone hover:text-neon transition-colors">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72 12.84 12.84 0 00.7 2.81 2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45 12.84 12.84 0 002.81.7A2 2 0 0122 16.92z"/>
              </svg>
              <span data-content="phone">+43 670 1953731</span>
            </a>
            <a id="email-link" href="mailto:info@caballerovie.com" class="flex items-center gap-3 text-bone hover:text-neon transition-colors">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                <polyline points="22,6 12,13 2,6"/>
              </svg>
              <span data-content="email">info@caballerovie.com</span>
            </a>
          </div>
          <a href="tel:+436701953731" class="btn-neon inline-flex px-7 py-3.5 mt-8 text-sm" data-i18n="contact.callBtn">Call now</a>
        </div>
```

This preserves every existing element (phone link, email link, call button, i18n keys, IDs) but adds the empty `#booking-widget` container above the fallback.

- [ ] **Step 3: Verify**

Run:

```bash
grep -n "booking-widget\|data-booking-widget" index.html
```

Expected: two matches (the container and its data attribute on the same div).

Run:

```bash
grep -c "phone-link\|email-link\|btn-neon inline-flex" index.html
```

Expected: 3 or more — no fallback elements were lost.

- [ ] **Step 4: Browser check**

Reload `http://localhost:8000/` and scroll to Contact. The `#book` card should look identical to before (widget container is `hidden`).

- [ ] **Step 5: Commit**

```bash
git add index.html
git commit -m "Restructure #book card with widget container above phone/email fallback"
```

### Task 12: Wire `assets/site.js` to inject the Fresha embed

**Files:**
- Modify: `assets/site.js` (insert directly after the Google reviews block from Task 8)

- [ ] **Step 1: Locate insertion point**

Run:

```bash
grep -n "googleReviewsEmbed\|cb-content-rendered" assets/site.js
```

The new block goes after the reviews block and before the `cb-content-rendered` dispatch.

- [ ] **Step 2: Insert the booking embed renderer**

Immediately after the closing `}` of the Google reviews block, insert:

```javascript

  // ----- Booking widget embed (Fresha) -----------------------------------
  // Injects the Fresha widget HTML into #booking-widget and reveals it.
  // The fallback phone/email block below stays visible regardless.
  if (data.bookingEmbed && data.bookingEmbed.trim()) {
    const widget = document.getElementById('booking-widget');
    if (widget) {
      widget.innerHTML = data.bookingEmbed;
      widget.classList.remove('hidden');
      // Re-execute any <script> tags the snippet contains (innerHTML does
      // not run them). Fresha's snippet typically includes one.
      widget.querySelectorAll('script').forEach(oldScript => {
        const s = document.createElement('script');
        for (const attr of oldScript.attributes) s.setAttribute(attr.name, attr.value);
        s.text = oldScript.textContent;
        oldScript.parentNode.replaceChild(s, oldScript);
      });
    }
  }
```

- [ ] **Step 3: Verify with a temporary placeholder**

In `content/site.json` set:

```json
"bookingEmbed": "<p data-test=\"booking-render\" style=\"padding:1rem;background:#0f0;color:#000;\">TEMP BOOKING WIDGET</p>"
```

Reload `http://localhost:8000/`, scroll to Contact → Booking. Expected: the green TEMP BOOKING WIDGET block appears above the phone/email fallback.

Run:

```bash
curl -s http://localhost:8000/ | grep -c "booking-widget"
```

Expected: at least 1.

- [ ] **Step 4: Revert the placeholder**

Set `bookingEmbed` back to `""` in `content/site.json`. Reload — the widget container hides again, and the original phone/email card is what's visible.

- [ ] **Step 5: Commit**

```bash
git add assets/site.js
git commit -m "site.js: inject Fresha booking widget and re-execute its scripts"
```

---

## Phase E — Owner setup checklist (one-time, manual)

This phase produces a single Markdown document the owner uses to set up the Fresha + Elfsight accounts. No code changes — the checklist itself is the deliverable.

### Task 13: Write the owner setup checklist

**Files:**
- Create: `docs/owner-setup-checklist.md`

- [ ] **Step 1: Create the checklist file**

Write the following to `docs/owner-setup-checklist.md`:

```markdown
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
```

- [ ] **Step 2: Verify**

Run:

```bash
ls docs/owner-setup-checklist.md && wc -l docs/owner-setup-checklist.md
```

Expected: file exists, ~60 lines.

- [ ] **Step 3: Commit**

```bash
git add docs/owner-setup-checklist.md
git commit -m "Add owner setup checklist for Fresha + Elfsight + CMS paste"
```

---

## Phase F — Final smoke test

### Task 14: End-to-end smoke test in browser

**Files:** none (manual verification)

- [ ] **Step 1: Confirm server is running**

Run:

```bash
curl -s -o /dev/null -w "%{http_code}\n" http://localhost:8000/
```

Expected: `200`. If not, start it: `python3 -m http.server 8000` from the project root.

- [ ] **Step 2: Smoke-test each touched page**

Open in browser and verify each item:

| Page | Verify |
|---|---|
| `http://localhost:8000/impressum.html` | Address shows Hausfeldstraße 199/1D, 1220 Wien. Phone link shows +43 670 1953731 and dials correctly. |
| `http://localhost:8000/agb.html` | New "Online-Terminbuchung und Zahlung" section renders with full-refund clause. |
| `http://localhost:8000/datenschutz.html` | Fresha, Stripe, Elfsight processor blocks are present. |
| `http://localhost:8000/` (DE) | Page renders identically to before (no broken sections). Reviews + booking widget are HIDDEN (no embed set). |
| `http://localhost:8000/` (EN — toggle language) | Reviews section heading still hidden but i18n keys load without console errors. |
| Browser DevTools console | No errors. |
| `http://localhost:8000/admin/` | Decap CMS opens. Site Content → Main Page → scroll bottom: two new fields visible (Google Reviews Embed, Booking Widget Embed). |

- [ ] **Step 3: Test the "populated" path one more time end-to-end**

Temporarily set both embed fields in `content/site.json`:

```json
"googleReviewsEmbed": "<p data-test='reviews'>REVIEWS OK</p>",
"bookingEmbed": "<p data-test='booking'>BOOKING OK</p>"
```

Reload `http://localhost:8000/`. Confirm:
- Reviews section visible between Stats and Contact, with "REVIEWS OK" inside.
- Booking card shows "BOOKING OK" above the phone/email fallback.
- Language toggle (DE/EN) still works.

Then revert both back to `""` and reload — both sections hide again.

- [ ] **Step 4: Commit any final revert**

```bash
git status
```

If `content/site.json` shows changes, run:

```bash
git checkout content/site.json
```

(no commit needed since the values should be back to `""`).

- [ ] **Step 5: Final commit summary check**

Run:

```bash
git log --oneline main..HEAD 2>/dev/null || git log --oneline -20
```

Expected: a clean linear set of commits, one per task:
1. Fix Impressum
2. AGB: add online booking clause
3. Datenschutz: add processors
4. CMS: googleReviewsEmbed field
5. Content: empty googleReviewsEmbed
6. Add Reviews section markup
7. i18n: reviews strings
8. site.js: reviews embed render
9. CMS: bookingEmbed field
10. Content: empty bookingEmbed
11. Restructure #book card
12. site.js: booking widget render
13. Owner setup checklist

---

## Done criteria

- All 14 tasks committed.
- Site renders identically to today when embed fields are empty (graceful fallback).
- When both embed fields are populated via the CMS, the site shows a working Fresha widget and a live Elfsight reviews carousel without any code change.
- Impressum reflects the correct 1220 address and current phone.
- AGB + Datenschutz cover the new data processors.
- `docs/owner-setup-checklist.md` is the single source of truth for the manual Fresha/Elfsight steps.
