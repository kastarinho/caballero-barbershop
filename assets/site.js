// =====================================================================
// Caballero Barbershop — content render layer
// ---------------------------------------------------------------------
// Fetches /content/site.json (managed by Decap CMS) and overrides the
// hard-coded defaults in index.html. If the fetch fails (offline, JSON
// missing, etc.) the page keeps the defaults baked into the markup.
// =====================================================================

(async function () {
  let data;
  try {
    const res = await fetch('/content/site.json', { cache: 'no-cache' });
    if (!res.ok) return;
    data = await res.json();
  } catch (_) {
    return; // keep defaults
  }

  // ----- helpers ---------------------------------------------------------
  const setText = (key, value) => {
    if (value == null) return;
    document.querySelectorAll(`[data-content="${key}"]`).forEach(el => {
      el.textContent = value;
    });
  };
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({
    '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
  }[c]));
  const encPath = (p) => String(p || '').split('/').map(encodeURIComponent).join('/');

  // ----- hero / simple text ---------------------------------------------
  setText('heroEyebrow', data.heroEyebrow);
  if (data.heroHeadline) {
    const el = document.querySelector('[data-content="heroHeadline"]');
    if (el) el.innerHTML = formatHeroHeadline(data.heroHeadline);
  }
  setText('heroTagline', data.heroTagline);
  setText('heroMission', data.heroMission);
  setText('ctaLabel',    data.ctaLabel);

  if (data.ctaLink) {
    const cta = document.getElementById('cta-primary');
    if (cta) cta.setAttribute('href', data.ctaLink);
  }

  // Hero background image override
  if (data.heroImage) {
    const hero = document.querySelector('.hero-bg');
    if (hero) {
      const url = data.heroImage.startsWith('http') ? data.heroImage : encPath(data.heroImage);
      hero.style.background =
        `linear-gradient(180deg, rgba(7,8,8,.45) 0%, rgba(7,8,8,.78) 55%, #070808 100%), url('${url}') center/cover no-repeat`;
    }
  }

  // ----- services --------------------------------------------------------
  if (Array.isArray(data.services) && data.services.length) {
    const grid = document.getElementById('services-grid');
    grid.innerHTML = data.services.map((s, i) => {
      const isFeatured = !!s.featured;
      const cardCls    = isFeatured
        ? 'service-card tilt bg-coal border border-neon/50 glow-pulse'
        : 'service-card tilt bg-coal border border-white/10';
      const btn        = isFeatured ? 'btn-neon' : 'btn-ghost';
      const priceCls   = isFeatured ? 'font-display text-3xl text-neon tracking-mega neon-text-soft'
                                    : 'font-display text-3xl text-neon tracking-mega';
      const eyebrow    = isFeatured
        ? `<p class="text-neon text-[10px] tracking-mega mb-1">SIGNATURE</p>` : '';
      const desc = s.description
        ? `<p class="text-mute text-sm mt-1">${esc(s.description)}</p>` : '';
      const link = s.bookLink || '#book';
      return `
        <article class="${cardCls} p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div>
            ${eyebrow}
            <h3 class="font-serif text-2xl text-bone">${esc(s.name || '')}</h3>
            ${desc}
          </div>
          <div class="flex items-center gap-5">
            <span class="${priceCls}">${esc(s.price || '')}</span>
            <a href="${esc(link)}" class="${btn} px-5 py-2.5 text-xs whitespace-nowrap">Jetzt Buchen</a>
          </div>
        </article>`;
    }).join('');
    bindTilt(grid);
  }

  // ----- journey ---------------------------------------------------------
  if (Array.isArray(data.journey) && data.journey.length) {
    const grid = document.getElementById('journey-grid');
    grid.innerHTML = data.journey.map((step, i) => `
      <div class="text-center md:text-left p-6 border border-white/5 hover:border-neon/40 transition-colors">
        <div class="font-display text-7xl text-neon/30 tracking-mega leading-none">${String(i+1).padStart(2,'0')}</div>
        <h3 class="font-serif text-3xl mt-3">${esc(step.title || '')}</h3>
        <p class="text-mute mt-3 leading-relaxed">${esc(step.description || '')}</p>
      </div>`).join('');
  }

  // ----- lookbook --------------------------------------------------------
  if (Array.isArray(data.lookbook) && data.lookbook.length) {
    const grid = document.getElementById('lookbook-grid');
    if (grid) {
      grid.innerHTML = data.lookbook.map((item, idx) => {
        const cat = (item.category || 'all').toLowerCase();
        const src = item.image && item.image.startsWith('http')
          ? item.image
          : encPath(item.image || '');
        const tag = item.caption ? `<span class="lb-tag">${esc(item.caption)}</span>` : '';
        // first item in each row spans 2 visually on md if it's the second card (matches original layout)
        const spanCls = idx === 1 ? 'md:row-span-2 md:aspect-[3/8]' : '';
        return `
          <div class="lb-tile aspect-[3/4] bg-coal ${spanCls}" data-cat="${esc(cat)}" data-src="${esc(src)}">
            <img loading="lazy" class="w-full h-full object-cover" src="${esc(src)}" alt="${esc(item.caption || 'Caballero Barbershop')}" />
            ${tag}
            <span class="lb-plus">+</span>
          </div>`;
      }).join('');
      // click handler in index.html is attached to the grid element itself
      // and uses event delegation, so it keeps working after this re-render.
    }
  }

  // ----- hours -----------------------------------------------------------
  if (Array.isArray(data.hours) && data.hours.length) {
    const list = document.getElementById('hours-list');
    list.innerHTML = data.hours.map((row, i, arr) => {
      const last = i === arr.length - 1;
      return `<li class="flex justify-between ${last ? '' : 'border-b border-white/5 pb-3'}">
        <span>${esc(row.days || '')}</span>
        <span class="text-mute">${esc(row.time || '')}</span>
      </li>`;
    }).join('');
  }

  // ----- contact ---------------------------------------------------------
  if (data.address) {
    const block = document.getElementById('address-block');
    if (block) block.innerHTML = esc(data.address).replace(/\n/g, '<br/>');
    const maps = document.getElementById('maps-link');
    if (maps) maps.setAttribute('href', `https://maps.google.com/?q=${encodeURIComponent(data.address)}`);
  }
  if (data.phone) {
    setText('phone', data.phone);
    const link = document.getElementById('phone-link');
    if (link) link.setAttribute('href', `tel:${data.phone.replace(/\s+/g,'')}`);
  }
  if (data.email) {
    setText('email', data.email);
    const link = document.getElementById('email-link');
    if (link) link.setAttribute('href', `mailto:${data.email}`);
  }
  if (data.instagram) document.getElementById('ig-link')?.setAttribute('href', data.instagram);
  if (data.tiktok)    document.getElementById('tt-link')?.setAttribute('href', data.tiktok);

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
      // Defensive: ensure the Elfsight platform script is loaded. Their
      // snippet usually includes it, but innerHTML does not execute injected
      // <script> tags, so load it once via DOM if not already present.
      if (!document.querySelector('script[src*="elfsight.com/platform/platform.js"]')) {
        const s = document.createElement('script');
        s.src = 'https://static.elfsight.com/platform/platform.js';
        s.async = true;
        document.body.appendChild(s);
      }
    }
  }

  // ----- Booking widget embed (Fresha) -----------------------------------
  // Injects the Fresha widget HTML into #booking-widget and reveals it.
  // The fallback phone/email block below stays visible regardless.
  if (data.bookingEmbed && data.bookingEmbed.trim()) {
    const widget = document.getElementById('booking-widget');
    if (widget) {
      widget.innerHTML = data.bookingEmbed;
      widget.classList.remove('hidden');
      // Re-execute any <script> tags the snippet contains. innerHTML does
      // not run them, so we clone them as fresh script elements which the
      // browser will execute on insertion. Fresha's snippet contains one.
      widget.querySelectorAll('script').forEach(oldScript => {
        const s = document.createElement('script');
        for (const attr of oldScript.attributes) s.setAttribute(attr.name, attr.value);
        s.text = oldScript.textContent;
        oldScript.parentNode.replaceChild(s, oldScript);
      });
    }
  }

  // Notify i18n layer so it can re-translate any nodes we just rendered.
  document.dispatchEvent(new CustomEvent('cb-content-rendered'));

  // -----------------------------------------------------------------------
  function formatHeroHeadline(str) {
    const lines = String(str).split(/\r?\n/).filter(Boolean);
    if (lines.length === 1) return esc(lines[0]);
    const [first, ...rest] = lines;
    return `${esc(first)}<br/><span class="neon-text flicker">${esc(rest.join(' '))}</span>`;
  }

  // Rebind tilt on newly rendered cards
  function bindTilt(scope) {
    scope.querySelectorAll('.tilt').forEach(card => {
      card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width  - 0.5;
        const py = (e.clientY - r.top)  / r.height - 0.5;
        card.style.transform = `perspective(800px) rotateX(${-py * 4}deg) rotateY(${px * 6}deg) translateY(-3px)`;
      });
      card.addEventListener('pointerleave', () => { card.style.transform = ''; });
    });
  }
})();
