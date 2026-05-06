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

  // ----- hero / simple text ---------------------------------------------
  setText('heroEyebrow', data.heroEyebrow);
  if (data.heroHeadline) {
    // allow simple <br> + <span class="text-gold"> markup via newlines
    const el = document.querySelector('[data-content="heroHeadline"]');
    if (el) el.innerHTML = formatHeroHeadline(data.heroHeadline);
  }
  setText('heroTagline', data.heroTagline);
  setText('heroMission', data.heroMission);
  setText('ctaLabel',    data.ctaLabel);

  // CTA button link
  if (data.ctaLink) {
    const cta = document.getElementById('cta-primary');
    if (cta) cta.setAttribute('href', data.ctaLink);
  }

  // Hero background image
  if (data.heroImage) {
    const hero = document.querySelector('.hero-bg');
    if (hero) {
      hero.style.background =
        `linear-gradient(180deg, rgba(10,10,10,.55) 0%, rgba(10,10,10,.85) 60%, #0a0a0a 100%), url('${data.heroImage}') center/cover no-repeat`;
    }
  }

  // ----- services --------------------------------------------------------
  if (Array.isArray(data.services) && data.services.length) {
    const grid = document.getElementById('services-grid');
    grid.innerHTML = data.services.map((s, i) => {
      const isFeatured = !!s.featured;
      const border = isFeatured ? 'border-gold/40' : 'border-white/10';
      const btn    = isFeatured ? 'btn-gold'      : 'btn-ghost';
      const eyebrow = isFeatured
        ? `<p class="text-gold text-[10px] tracking-mega mb-1">SIGNATURE</p>` : '';
      const desc = s.description
        ? `<p class="text-mute text-sm mt-1">${esc(s.description)}</p>` : '';
      const link = s.bookLink || '#book';
      return `
        <article class="service-card bg-coal border ${border} p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div>
            ${eyebrow}
            <h3 class="font-serif text-2xl text-bone">${esc(s.name || '')}</h3>
            ${desc}
          </div>
          <div class="flex items-center gap-5">
            <span class="font-display text-3xl text-gold tracking-mega">${esc(s.price || '')}</span>
            <a href="${esc(link)}" class="${btn} px-5 py-2.5 text-xs whitespace-nowrap">Jetzt Buchen</a>
          </div>
        </article>`;
    }).join('');
  }

  // ----- journey ---------------------------------------------------------
  if (Array.isArray(data.journey) && data.journey.length) {
    const grid = document.getElementById('journey-grid');
    grid.innerHTML = data.journey.map((step, i) => `
      <div class="reveal text-center md:text-left is-visible">
        <div class="font-display text-7xl text-gold/30 tracking-mega leading-none">${String(i+1).padStart(2,'0')}</div>
        <h3 class="font-serif text-3xl mt-3">${esc(step.title || '')}</h3>
        <p class="text-mute mt-3 leading-relaxed">${esc(step.description || '')}</p>
      </div>`).join('');
  }

  // ----- lookbook --------------------------------------------------------
  if (Array.isArray(data.lookbook) && data.lookbook.length) {
    const grid = document.getElementById('lookbook-grid');
    grid.innerHTML = data.lookbook.map(item => `
      <a class="lb-tile aspect-[3/4] block bg-coal" href="${esc(item.image)}" target="_blank" rel="noopener">
        <img class="w-full h-full object-cover" src="${esc(item.image)}" alt="${esc(item.caption || 'Caballero Barbershop')}" loading="lazy" />
      </a>`).join('');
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

  // -----------------------------------------------------------------------
  function formatHeroHeadline(str) {
    // CMS authors enter two lines; second line gets the gold accent.
    const lines = String(str).split(/\r?\n/).filter(Boolean);
    if (lines.length === 1) return esc(lines[0]);
    const [first, ...rest] = lines;
    return `${esc(first)}<br/><span class="text-gold">${esc(rest.join(' '))}</span>`;
  }
})();
