/* Salassil Express — Rate Calculator: rates form → service type → 4-step booking */
(function () {
  'use strict';

  /* ==========================================================
     Tariffs come from shipping.js (window.SalassilTariffs) so the
     Rate Calculator and the Get Quote wizard always agree.
     ========================================================== */
  const { FUEL_SURCHARGE, VAT, SERVICES, COUNTRIES } = window.SalassilTariffs;
  const LB_TO_KG = 0.45359237;

  const CITIES = {
    AE: ['Dubai', 'Abu Dhabi', 'Sharjah', 'Ajman', 'Umm Al Quwain', 'Ras Al Khaimah', 'Fujairah', 'Al Ain', 'Khor Fakkan'],
    SA: ['Riyadh', 'Jeddah', 'Mecca', 'Medina', 'Dammam', 'Khobar', 'Dhahran', 'Taif', 'Tabuk', 'Abha', 'Buraidah', 'Hail', 'Jazan', 'Najran'],
    OM: ['Muscat', 'Salalah', 'Sohar', 'Nizwa', 'Sur', 'Ibri'],
    QA: ['Doha', 'Al Wakrah', 'Al Khor', 'Al Rayyan', 'Lusail'],
    BH: ['Manama', 'Muharraq', 'Riffa', 'Isa Town', 'Hamad Town'],
    KW: ['Kuwait City', 'Hawalli', 'Salmiya', 'Farwaniya', 'Jahra', 'Ahmadi'],
    SD: ['Khartoum', 'Omdurman', 'Khartoum North', 'Port Sudan', 'Kassala', 'Wad Madani', 'El Obeid'],
    EG: ['Cairo', 'Giza', 'Alexandria', 'Port Said', 'Suez', 'Luxor', 'Aswan'],
    JO: ['Amman', 'Zarqa', 'Irbid', 'Aqaba'],
    LB: ['Beirut', 'Tripoli', 'Sidon', 'Tyre', 'Jounieh', 'Zahle'],
    IQ: ['Baghdad', 'Basra', 'Erbil', 'Mosul', 'Najaf', 'Sulaymaniyah', 'Karbala'],
    IN: ['Mumbai', 'Delhi', 'Bengaluru', 'Chennai', 'Hyderabad', 'Kolkata', 'Kochi', 'Ahmedabad', 'Pune'],
    PK: ['Karachi', 'Lahore', 'Islamabad', 'Rawalpindi', 'Faisalabad', 'Multan', 'Peshawar', 'Sialkot'],
    BD: ['Dhaka', 'Chittagong', 'Sylhet', 'Khulna', 'Rajshahi'],
    PH: ['Manila', 'Quezon City', 'Cebu City', 'Davao City', 'Makati'],
    TR: ['Istanbul', 'Ankara', 'Izmir', 'Bursa', 'Antalya'],
    CN: ['Shanghai', 'Beijing', 'Guangzhou', 'Shenzhen', 'Yiwu', 'Hong Kong'],
    GB: ['London', 'Manchester', 'Birmingham', 'Glasgow', 'Leeds', 'Liverpool'],
    DE: ['Berlin', 'Hamburg', 'Munich', 'Frankfurt', 'Cologne', 'Düsseldorf'],
    FR: ['Paris', 'Marseille', 'Lyon', 'Toulouse', 'Nice', 'Lille'],
    US: ['New York', 'Los Angeles', 'Chicago', 'Houston', 'Miami', 'San Francisco', 'Dallas'],
    CA: ['Toronto', 'Vancouver', 'Montreal', 'Calgary', 'Ottawa'],
    AU: ['Sydney', 'Melbourne', 'Brisbane', 'Perth', 'Adelaide']
  };

  /* Prices are shown in the origin country's currency. Tariffs are in AED;
     `perAed` is an indicative rate (units per 1 AED) — update it regularly
     or replace with a live exchange-rate feed. `dp` = decimal places. */
  const CURRENCIES = {
    AE: { code: 'AED', perAed: 1, dp: 2 }, SA: { code: 'SAR', perAed: 1.0211, dp: 2 }, OM: { code: 'OMR', perAed: 0.1047, dp: 3 },
    QA: { code: 'QAR', perAed: 0.9912, dp: 2 }, BH: { code: 'BHD', perAed: 0.1026, dp: 3 }, KW: { code: 'KWD', perAed: 0.0834, dp: 3 },
    SD: { code: 'SDG', perAed: 163.4, dp: 2 }, EG: { code: 'EGP', perAed: 13.25, dp: 2 }, JO: { code: 'JOD', perAed: 0.1931, dp: 3 },
    LB: { code: 'LBP', perAed: 24370, dp: 0 }, IQ: { code: 'IQD', perAed: 356.7, dp: 0 }, IN: { code: 'INR', perAed: 23.4, dp: 2 },
    PK: { code: 'PKR', perAed: 76.6, dp: 2 }, BD: { code: 'BDT', perAed: 33.2, dp: 2 }, PH: { code: 'PHP', perAed: 15.9, dp: 2 },
    TR: { code: 'TRY', perAed: 11.6, dp: 2 }, CN: { code: 'CNY', perAed: 1.94, dp: 2 }, GB: { code: 'GBP', perAed: 0.205, dp: 2 },
    DE: { code: 'EUR', perAed: 0.236, dp: 2 }, FR: { code: 'EUR', perAed: 0.236, dp: 2 }, US: { code: 'USD', perAed: 0.2723, dp: 2 },
    CA: { code: 'CAD', perAed: 0.38, dp: 2 }, AU: { code: 'AUD', perAed: 0.415, dp: 2 }
  };

  // formats in the current quote's currency
  const money = (v) => new Intl.NumberFormat('en-US', { minimumFractionDigits: quote.cur.dp, maximumFractionDigits: quote.cur.dp }).format(v);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const $ = (id) => document.getElementById(id);
  const byCode = (code) => COUNTRIES.find((c) => c[0] === code);

  const panel = $('rcPanel');
  const toggle = $('rcToggle');
  const views = [...panel.querySelectorAll('.rc-view')];
  let quote = null;      // { mode, from, to, fromCity, toCity, kg, type, cur }
  let service = null;    // selected rate
  let step = 1;

  /* ---------- Panel open / view switching ---------- */
  const show = (name, focus = true) => {
    views.forEach((v) => { v.hidden = v.dataset.view !== name; });
    const v = views.find((x) => x.dataset.view === name);
    if (focus) (v.querySelector('h2') || v).focus({ preventScroll: true });
    if (!panel.hidden) panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  const open = () => {
    panel.hidden = false;
    toggle.setAttribute('aria-expanded', 'true');
    toggle.classList.add('active');
    panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  toggle.addEventListener('click', () => {
    if (panel.hidden) { open(); setTimeout(() => $('rcTitle').focus({ preventScroll: true }), 400); return; }
    panel.hidden = true;
    toggle.setAttribute('aria-expanded', 'false');
    toggle.classList.remove('active');
  });
  document.querySelectorAll('[data-open-rates]').forEach((a) => a.addEventListener('click', (e) => {
    e.preventDefault();
    const dd = a.closest('.dropdown');
    if (dd) bootstrap.Dropdown.getOrCreateInstance(dd.querySelector('[data-bs-toggle="dropdown"]')).hide();
    const oc = bootstrap.Offcanvas.getInstance($('navOffcanvas'));
    if (oc) oc.hide();
    open();
  }));
  // "Track Shipment" card reuses the hero tool's track tab
  panel.parentElement.querySelector('.quick-card[data-tool="track"]').addEventListener('click', () => {
    $('tile-track').click();
    setTimeout(() => $('trackInput').focus({ preventScroll: true }), 450);
  });
  // arriving from another page via index.html#rates
  if (location.hash === '#rates') open();
  panel.addEventListener('click', (e) => {
    const b = e.target.closest('[data-rc-back]');
    if (b) show(b.dataset.rcBack);
  });

  /* ---------- View 1: rates form ---------- */
  const form = $('rcForm');
  const countryOptions = COUNTRIES.map((c) => `<option value="${c[0]}">${c[1]}</option>`).join('');
  form.querySelectorAll('[data-countries]').forEach((sel) => sel.insertAdjacentHTML('beforeend', countryOptions));
  const mode = () => form.querySelector('input[name="rcMode"]:checked').value;
  const applyMode = () => {
    form.querySelectorAll('[data-mode]').forEach((d) => {
      d.hidden = d.dataset.mode !== mode();
      d.querySelectorAll('select').forEach((i) => { i.disabled = d.hidden; i.classList.remove('is-invalid'); });
    });
  };
  form.querySelectorAll('input[name="rcMode"]').forEach((r) => r.addEventListener('change', () => { applyMode(); if (mode() === 'dom') fillCities(); }));
  applyMode();

  const fillCities = () => {
    const list = CITIES[$('rcCountry').value] || [];
    form.querySelectorAll('[data-cities]').forEach((sel) => {
      sel.innerHTML = `<option value="">${list.length ? 'Select city' : 'Select a country first'}</option>` + list.map((n) => `<option>${n}</option>`).join('');
      sel.disabled = !list.length || sel.closest('[hidden]') !== null;
    });
  };
  $('rcCountry').addEventListener('change', fillCities);
  $('rcCountry').value = 'AE';
  fillCities();

  const validate = (root) => {
    let first = null;
    root.querySelectorAll('input, select').forEach((f) => {
      if (f.disabled || f.closest('[hidden]') || f.type === 'radio') return;
      const ok = f.checkValidity();
      f.classList.toggle('is-invalid', !ok);
      if (!ok && !first) first = f;
    });
    if (first) first.focus();
    return !first;
  };
  ['input', 'change'].forEach((t) => panel.addEventListener(t, (e) => {
    if (e.target.id === 'rcTo' || e.target.id === 'rcFrom') $('rcTo').setCustomValidity('');
    if (e.target.classList.contains('is-invalid') && e.target.checkValidity()) e.target.classList.remove('is-invalid');
  }));

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const intl = mode() === 'intl';
    const same = intl && $('rcFrom').value && $('rcFrom').value === $('rcTo').value;
    $('rcTo').setCustomValidity(same ? 'Same country' : '');
    $('rcTo').nextElementSibling.textContent = same ? 'Same country? Switch to Domestic.' : 'Please select a country.';
    if (!validate(form)) return;
    const w = parseFloat($('rcWeight').value);
    const country = intl ? null : byCode($('rcCountry').value);
    quote = {
      mode: mode(),
      from: intl ? byCode($('rcFrom').value) : country,
      to: intl ? byCode($('rcTo').value) : country,
      fromCity: intl ? '' : $('rcFromCity').value,
      toCity: intl ? '' : $('rcToCity').value,
      kg: $('rcUnit').value === 'lb' ? w * LB_TO_KG : w,
      weightLabel: `${w} ${$('rcUnit').value === 'lb' ? 'lb' : 'kg'}`,
      type: $('rcType').value
    };
    quote.cur = CURRENCIES[quote.from[0]] || CURRENCIES.AE;
    renderServices();
    show('services');
  });

  /* ---------- View 2: service type ---------- */
  const zoneFor = (q) => {
    if (q.mode === 'dom') return 'domestic';
    const [a, b] = [q.from, q.to];
    if (a[0] === 'AE' || b[0] === 'AE') return (a[0] === 'AE' ? b : a)[3];
    // neither end in the UAE: GCC tariff only when both ends are GCC
    return a[3] === 'gcc' && b[3] === 'gcc' ? 'gcc' : 'world';
  };
  // Replace with an API call when real tariffs are available.
  const getRates = (q) => {
    const kg = Math.max(0.5, Math.ceil(q.kg * 2) / 2); // bill in 0.5 kg steps
    return SERVICES[zoneFor(q)].map((s) => {
      const transport = (s.base + s.perKg * Math.max(0, kg - 0.5)) * q.cur.perAed;
      const fuel = transport * FUEL_SURCHARGE;
      const vat = (transport + fuel) * VAT;
      return { ...s, kg, transport, fuel, vat, total: transport + fuel + vat };
    });
  };
  const routeText = (q) => (q.mode === 'dom'
    ? `${esc(q.fromCity)} → ${esc(q.toCity)}, ${esc(q.from[1])}`
    : `${esc(q.from[1])} → ${esc(q.to[1])}`);

  const svcBox = $('rcServices');
  const proceed = $('rcProceed');
  const renderServices = () => {
    service = null;
    proceed.disabled = true;
    const rates = getRates(quote);
    $('rcRoute').innerHTML = `<i class="bi bi-geo-alt" aria-hidden="true"></i>${routeText(quote)} · ${esc(quote.weightLabel)} · ${quote.type === 'docs' ? 'Document(s)' : 'Parcel(s)'}`;
    svcBox.innerHTML = rates.map((r, i) => `
      <button type="button" class="svc-card" role="radio" aria-checked="false" data-i="${i}" tabindex="${i === 0 ? 0 : -1}">
        <i class="bi bi-truck rc-svc-icon" aria-hidden="true"></i>
        <span class="svc-name">${r.name}</span>
        <span class="svc-eta">${r.days === 1 ? 'Next business day' : `${r.days} business days`}</span>
        <span class="svc-price">${money(r.total)}</span>
        <span class="svc-cur">${quote.cur.code}</span>
      </button>`).join('');
    const cards = [...svcBox.children];
    const pick = (i, focus) => {
      service = rates[i];
      cards.forEach((c, j) => { c.setAttribute('aria-checked', i === j); c.tabIndex = i === j ? 0 : -1; c.classList.toggle('selected', i === j); });
      if (focus) cards[i].focus();
      proceed.disabled = false;
    };
    cards.forEach((c, i) => {
      c.addEventListener('click', () => pick(i));
      c.addEventListener('keydown', (e) => {
        const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
        if (!d) return;
        e.preventDefault();
        pick((i + d + cards.length) % cards.length, true);
      });
    });
  };
  proceed.addEventListener('click', () => {
    if (!service) return;
    prepareBooking();
    show('book');
  });

  /* ---------- View 3: booking ---------- */
  const book = $('rcBook');
  const panes = [...book.querySelectorAll('.rc-pane')];
  const stepItems = [...book.querySelectorAll('.rc-steps li')];
  const btnBack = $('rcBack');
  const btnNext = $('rcNext');
  const TOTAL = panes.length;

  const partyFields = (p) => `
    <div>
      <label class="form-label" for="${p}Name">Name<span class="req">*</span></label>
      <input class="form-control" id="${p}Name" autocomplete="${p === 'shipper' ? 'name' : 'off'}" required>
      <div class="invalid-feedback">Name is required.</div>
    </div>
    <div>
      <label class="form-label" for="${p}Email">Email Address${p === 'shipper' ? '<span class="req">*</span>' : ' <span class="text-muted-2 fw-normal">(optional)</span>'}</label>
      <input class="form-control" type="email" id="${p}Email" ${p === 'shipper' ? 'autocomplete="email" required' : 'autocomplete="off"'}>
      <div class="invalid-feedback">Enter a valid email address.</div>
    </div>
    <div>
      <label class="form-label" for="${p}Country">Country<span class="req">*</span></label>
      <input class="form-control" id="${p}Country" readonly>
    </div>
    <div>
      <label class="form-label" for="${p}Phone">Phone number<span class="req">*</span></label>
      <div class="input-group has-validation">
        <span class="input-group-text" id="${p}Dial"></span>
        <input class="form-control" type="tel" id="${p}Phone" inputmode="tel" pattern="[0-9\\s\\-]{6,15}" placeholder="05x xxx xxxx" aria-describedby="${p}Dial" required>
        <div class="invalid-feedback">Enter a valid phone number.</div>
      </div>
    </div>
    <div>
      <label class="form-label" for="${p}City">City<span class="req">*</span></label>
      <input class="form-control" id="${p}City" required>
      <div class="invalid-feedback">City is required.</div>
    </div>
    <div>
      <label class="form-label" for="${p}Street">Street name<span class="req">*</span></label>
      <input class="form-control" id="${p}Street" required>
      <div class="invalid-feedback">Street name is required.</div>
    </div>
    <div>
      <label class="form-label" for="${p}Building">Building Name/Number<span class="req">*</span></label>
      <input class="form-control" id="${p}Building" required>
      <div class="invalid-feedback">Building is required.</div>
    </div>
    <div>
      <label class="form-label" for="${p}Landmark">Nearest Landmark or W3W address</label>
      <input class="form-control" id="${p}Landmark">
    </div>`;
  ['shipper', 'receiver'].forEach((p) => { book.querySelector(`[data-party="${p}"]`).innerHTML = partyFields(p); });
  const val = (id) => $(id).value.trim();

  const isDocs = () => quote.type === 'docs';
  const prepareBooking = () => {
    [['shipper', quote.from, quote.fromCity], ['receiver', quote.to, quote.toCity]].forEach(([p, c, city]) => {
      $(`${p}Country`).value = window.SalassilI18n ? SalassilI18n.t(c[1]) : c[1];
      $(`${p}Dial`).textContent = c[2];
      if (city) $(`${p}City`).value = city;
    });
    $('rcValueGroup').hidden = isDocs();
    $('rcValue').required = !isDocs();
    book.querySelector('[data-currency]').textContent = quote.cur.code;
    goTo(1, false);
  };

  // payment
  book.querySelectorAll('input[name="rcPay"]').forEach((r) => r.addEventListener('change', () => {
    const acct = book.querySelector('input[name="rcPay"]:checked').value === 'account';
    $('rcAccountGroup').hidden = !acct;
    $('rcAccount').required = acct;
  }));

  const summaryHtml = () => `
    <dl>
      <dt>Route</dt><dd>${routeText(quote)}</dd>
      <dt>Service</dt><dd>${service.name}</dd>
      <dt>Shipment</dt><dd>${isDocs() ? 'Document(s)' : 'Parcel(s)'} · ${esc(quote.weightLabel)} (billed ${service.kg} kg)</dd>
      <dt>Estimated price</dt><dd><strong>${quote.cur.code} ${money(service.total)}</strong></dd>
    </dl>`;

  const goTo = (n, focus = true) => {
    step = n;
    panes.forEach((p, i) => { p.hidden = i !== n - 1; });
    stepItems.forEach((li, i) => {
      li.classList.toggle('active', i === n - 1);
      li.classList.toggle('done', i < n - 1);
      if (i === n - 1) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
    });
    btnNext.textContent = n === TOTAL ? 'Confirm Booking' : 'Continue';
    if (n === 3) $('rcSummary').innerHTML = summaryHtml();
    if (n === TOTAL) {
      $('rcTotal').innerHTML = `
        <dl>
          <dt>Transport charge</dt><dd>${money(service.transport)}</dd>
          <dt>Fuel surcharge (${FUEL_SURCHARGE * 100}%)</dt><dd>${money(service.fuel)}</dd>
          <dt>VAT (${VAT * 100}%)</dt><dd>${money(service.vat)}</dd>
          <dt class="rt-total">Estimated total</dt><dd class="rt-total">${quote.cur.code} ${money(service.total)}</dd>
        </dl>`;
    }
    if (focus) {
      const f = panes[n - 1].querySelector('input:not([readonly])');
      if (f) f.focus({ preventScroll: true });
      book.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };
  btnBack.addEventListener('click', () => { if (step === 1) show('services'); else goTo(step - 1); });

  book.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!validate(panes[step - 1])) return;
    if (step < TOTAL) { goTo(step + 1); return; }
    submitBooking();
  });

  /* ---------- Submit ----------
     No backend yet: builds the payload, simulates sending and shows
     a confirmation. POST `payload` to the booking API when ready. */
  const party = (p) => Object.fromEntries(['Name', 'Email', 'Country', 'Phone', 'City', 'Street', 'Building', 'Landmark']
    .map((k) => [k.toLowerCase(), k === 'Phone' ? `${$(`${p}Dial`).textContent} ${val(`${p}Phone`)}` : val(`${p}${k}`)]));
  // English labels (the page text may already be translated)
  const PAY_LABELS = { pickup: 'Pay at pickup', receiver: 'Receiver pays', account: 'Business account' };
  const submitBooking = () => {
    const pay = book.querySelector('input[name="rcPay"]:checked');
    const payload = {
      scope: quote.mode === 'dom' ? 'domestic' : 'international',
      shipper: party('shipper'),
      receiver: party('receiver'),
      type: quote.type,
      weightKg: Number(quote.kg.toFixed(2)),
      pieces: Number($('rcPieces').value),
      contents: val('rcContents'),
      value: isDocs() ? null : Number($('rcValue').value),
      reference: val('rcRef'),
      payment: pay.value,
      account: pay.value === 'account' ? val('rcAccount') : null,
      service: service.code,
      estimate: Number(service.total.toFixed(2))
    };
    btnNext.disabled = true;
    btnNext.innerHTML = '<span class="spinner-border spinner-border-sm me-2" aria-hidden="true"></span>Sending…';
    setTimeout(() => {
      $('rcRefOut').textContent = 'SLB-' + Date.now().toString(36).toUpperCase().slice(-6);
      $('rcDoneSummary').innerHTML = summaryHtml().replace('</dl>', `
        <dt>Shipper</dt><dd>${esc(payload.shipper.name)}, ${esc(payload.shipper.city)}</dd>
        <dt>Receiver</dt><dd>${esc(payload.receiver.name)}, ${esc(payload.receiver.city)}</dd>
        <dt>Payment</dt><dd>${PAY_LABELS[pay.value]}</dd>
      </dl>`);
      btnNext.disabled = false;
      show('done');
    }, 900);
  };

  $('rcAgain').addEventListener('click', () => {
    book.reset();
    book.querySelectorAll('.is-invalid').forEach((f) => f.classList.remove('is-invalid'));
    $('rcAccountGroup').hidden = true; $('rcAccount').required = false;
    $('rcWeight').value = '';
    quote = null; service = null;
    show('calc');
  });
})();
