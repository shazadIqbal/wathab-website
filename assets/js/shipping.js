/* Salassil Express — tariffs and the hero service tool (Locations / Track / Ship Now) */
(function () {
  'use strict';

  /* ==========================================================
     CONFIG — demo rate card. Replace with real tariffs or an
     API call in `getRates()` before going live. Prices in AED.
     ========================================================== */
  const CURRENCY = 'AED';
  const FUEL_SURCHARGE = 0.12;   // 12% of transport charge
  const VAT = 0.05;              // UAE VAT
  const ONLINE_DISCOUNT = 0.10;  // shown as "Discounted Rate"
  const PROTECTION = { rate: 0.01, min: 15 };
  const VOLUMETRIC_DIVISOR = 5000;

  const SERVICES = {
    domestic: [
      { code: 'EXP-PRI', name: 'Express Priority', base: 30, perKg: 6, days: 1, by: '12:00 PM' },
      { code: 'EXP-DOM', name: 'Express Domestic', base: 22, perKg: 4.5, days: 1, by: 'End of Day' },
      { code: 'ECO-DOM', name: 'Economy Domestic', base: 15, perKg: 3, days: 2, by: 'End of Day' }
    ],
    gcc: [
      { code: 'EXP-GCC', name: 'Express GCC', base: 85, perKg: 22, days: 2, by: 'End of Day' },
      { code: 'ROAD-GCC', name: 'Road Freight GCC', base: 60, perKg: 9, days: 5, by: 'End of Day' }
    ],
    region: [
      { code: 'EXP-ME', name: 'Express Middle East', base: 110, perKg: 32, days: 3, by: 'End of Day' },
      { code: 'ECO-ME', name: 'Economy Middle East', base: 80, perKg: 20, days: 6, by: 'End of Day' }
    ],
    world: [
      { code: 'EXP-WW', name: 'Express Worldwide', base: 150, perKg: 45, days: 4, by: 'End of Day' },
      { code: 'ECO-WW', name: 'Economy Worldwide', base: 110, perKg: 28, days: 8, by: 'End of Day' }
    ]
  };

  const COUNTRIES = [
    ['AE', 'United Arab Emirates', '+971', 'domestic'],
    ['SA', 'Saudi Arabia', '+966', 'gcc',], ['OM', 'Oman', '+968', 'gcc'], ['QA', 'Qatar', '+974', 'gcc'],
    ['BH', 'Bahrain', '+973', 'gcc'], ['KW', 'Kuwait', '+965', 'gcc'],
    ['SD', 'Sudan', '+249', 'region'], ['EG', 'Egypt', '+20', 'region'], ['JO', 'Jordan', '+962', 'region'],
    ['LB', 'Lebanon', '+961', 'region'], ['IQ', 'Iraq', '+964', 'region'],
    ['IN', 'India', '+91', 'world'], ['PK', 'Pakistan', '+92', 'world'], ['BD', 'Bangladesh', '+880', 'world'],
    ['PH', 'Philippines', '+63', 'world'], ['TR', 'Türkiye', '+90', 'world'], ['CN', 'China', '+86', 'world'],
    ['GB', 'United Kingdom', '+44', 'world'], ['DE', 'Germany', '+49', 'world'], ['FR', 'France', '+33', 'world'],
    ['US', 'United States', '+1', 'world'], ['CA', 'Canada', '+1', 'world'], ['AU', 'Australia', '+61', 'world']
  ];
  const countryBy = (code) => COUNTRIES.find((c) => c[0] === code);

  const PACKAGING = {
    own: { label: 'My Own Package' },
    env: { label: 'Salassil Envelope', dims: [35, 27, 2], maxKg: 0.5 },
    boxS: { label: 'Salassil Box — Small', dims: [30, 20, 15] },
    boxM: { label: 'Salassil Box — Medium', dims: [40, 30, 25] },
    boxL: { label: 'Salassil Box — Large', dims: [50, 40, 40] }
  };

  const money = (v) => new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(v);
  const el = (tag, attrs = {}, html = '') => { const n = document.createElement(tag); Object.assign(n, attrs); if (html) n.innerHTML = html; return n; };
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // shared with the Rate Calculator (rates.js) and the Get Quote page (quote.js)
  window.SalassilTariffs = { CURRENCY, FUEL_SURCHARGE, VAT, ONLINE_DISCOUNT, PROTECTION, VOLUMETRIC_DIVISOR, SERVICES, COUNTRIES, PACKAGING, countryBy, money, el, esc };

  /* ==========================================================
     Service tool tiles
     ========================================================== */
  const tiles = [...document.querySelectorAll('.tool-tile')];
  const selectTile = (name, focus) => {
    tiles.forEach((t) => {
      const on = t.dataset.tool === name;
      t.classList.toggle('active', on);
      t.setAttribute('aria-selected', on);
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
      if (on && focus) t.focus();
    });
  };
  tiles.forEach((t, i) => {
    t.addEventListener('click', () => selectTile(t.dataset.tool));
    t.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      e.preventDefault();
      const next = tiles[(i + (e.key === 'ArrowRight' ? 1 : -1) + tiles.length) % tiles.length];
      selectTile(next.dataset.tool, true);
    });
  });

  // Sub-nav "Track" → show the track panel and focus the field
  document.querySelectorAll('.subnav-link[data-tool="track"]').forEach((a) => a.addEventListener('click', () => {
    selectTile('track');
    setTimeout(() => document.getElementById('trackInput')?.focus({ preventScroll: true }), 450);
  }));

  // Locations panel (no public address list yet — directs to customer service)
  const locForm = document.getElementById('locForm');
  if (locForm) locForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const sel = document.getElementById('locSelect');
    const out = document.getElementById('locResult');
    if (!sel.value) { sel.classList.add('is-invalid'); sel.focus(); return; }
    sel.classList.remove('is-invalid');
    out.innerHTML = `
      <ul class="loc-list">
        <li><i class="bi bi-shop" aria-hidden="true"></i><span>3 retail service centres and 2 warehouses across Saudi Arabia.</span></li>
        <li><i class="bi bi-truck" aria-hidden="true"></i><span>Pickup and delivery available in <strong>${esc(sel.value)}</strong> through our courier and partner network.</span></li>
        <li><i class="bi bi-headset" aria-hidden="true"></i><span><a href="#contact">Contact customer service</a> for the nearest drop-off point.</span></li>
      </ul>`;
  });
  document.getElementById('locSelect')?.addEventListener('change', (e) => e.target.classList.remove('is-invalid'));
})();
