/* Salassil Express — Get Quote page (quote.html): five-step quote and booking wizard */
(function () {
  'use strict';

  const { CURRENCY, FUEL_SURCHARGE, VAT, ONLINE_DISCOUNT, PROTECTION, VOLUMETRIC_DIVISOR, SERVICES, COUNTRIES, PACKAGING, countryBy, money, el, esc } = window.SalassilTariffs;

  /* ==========================================================
     Get Quote wizard (quote.html)
     ========================================================== */
  const modalEl = document.getElementById('quoteWizard');
  const form = document.getElementById('wizardForm');
  const panes = [...form.querySelectorAll('.wz-pane')];
  const stepItems = [...modalEl.querySelectorAll('.wz-steps li')];
  const btnNext = document.getElementById('wzNext');
  const btnBack = document.getElementById('wzBack');
  const btnClose = document.getElementById('wzClose');
  const btnNew = document.getElementById('wzNew');
  const countEl = document.getElementById('wzCount');
  const TOTAL = 5;
  let step = 1;
  let maxReached = 1;
  let selectedRate = null;
  let shipDate = null;

  /* ---------- Step 1: build From / To address blocks ---------- */
  const countryOptions = COUNTRIES.map(([code, name]) => `<option value="${code}">${name}</option>`).join('');
  const dialOptions = [...new Set(COUNTRIES.map((c) => c[2]))].map((d) => `<option>${d}</option>`).join('');
  const addrFields = (p) => `
    <div class="col-12">
      <label class="form-label" for="${p}Country">Country / Territory</label>
      <select class="form-select" id="${p}Country" name="${p}Country" required>${countryOptions}</select>
    </div>
    <div class="col-sm-6">
      <label class="form-label" for="${p}Name">Contact name</label>
      <input class="form-control" id="${p}Name" name="${p}Name" autocomplete="${p === 'from' ? 'name' : 'off'}" required>
      <div class="invalid-feedback">Contact name is required.</div>
    </div>
    <div class="col-sm-6">
      <label class="form-label" for="${p}Company">Company <span class="text-muted-2 fw-normal">(optional)</span></label>
      <input class="form-control" id="${p}Company" name="${p}Company">
    </div>
    <div class="col-12">
      <label class="form-label" for="${p}Addr1">Address line 1</label>
      <input class="form-control" id="${p}Addr1" name="${p}Addr1" placeholder="Building, street" required>
      <div class="invalid-feedback">Address is required.</div>
    </div>
    <div class="col-12">
      <label class="form-label" for="${p}Addr2">Address line 2 <span class="text-muted-2 fw-normal">(optional)</span></label>
      <input class="form-control" id="${p}Addr2" name="${p}Addr2" placeholder="Apartment, floor, landmark">
    </div>
    <div class="col-sm-7">
      <label class="form-label" for="${p}City">City</label>
      <input class="form-control" id="${p}City" name="${p}City" required>
      <div class="invalid-feedback">City is required.</div>
    </div>
    <div class="col-sm-5">
      <label class="form-label" for="${p}Zip">Postal code <span class="text-muted-2 fw-normal">(optional)</span></label>
      <input class="form-control" id="${p}Zip" name="${p}Zip">
    </div>
    <div class="col-sm-7">
      <label class="form-label" for="${p}Phone">Phone</label>
      <div class="input-group has-validation">
        <select class="form-select flex-grow-0 w-auto" id="${p}Dial" name="${p}Dial" aria-label="Country code">${dialOptions}</select>
        <input class="form-control" type="tel" id="${p}Phone" name="${p}Phone" inputmode="tel" pattern="[0-9\\s\\-]{6,15}" required>
        <div class="invalid-feedback">Enter a valid phone number.</div>
      </div>
    </div>
    <div class="col-sm-5">
      <label class="form-label" for="${p}Email">Email <span class="text-muted-2 fw-normal">${p === 'to' ? '(optional)' : ''}</span></label>
      <input class="form-control" type="email" id="${p}Email" name="${p}Email" ${p === 'from' ? 'required autocomplete="email"' : ''}>
      <div class="invalid-feedback">Enter a valid email.</div>
    </div>
    <div class="col-12">
      <div class="form-check">
        <input class="form-check-input" type="checkbox" id="${p}Res" name="${p}Res">
        <label class="form-check-label" for="${p}Res">This is a residential address</label>
      </div>
    </div>`;
  ['from', 'to'].forEach((p) => {
    form.querySelector(`[data-addr="${p}"]`).innerHTML = addrFields(p);
    const country = document.getElementById(`${p}Country`);
    const dial = document.getElementById(`${p}Dial`);
    country.value = 'AE';
    dial.value = '+971';
    country.addEventListener('change', () => { dial.value = countryBy(country.value)[2]; });
  });
  const val = (id) => document.getElementById(id).value.trim();

  /* ---------- Step 2: shipment type / contents ---------- */
  const contents = document.getElementById('wzContents');
  const contentsCount = document.getElementById('wzContentsCount');
  contents.addEventListener('input', () => { contentsCount.textContent = `${contents.value.length} / ${contents.maxLength}`; });

  const valueGroup = form.querySelector('[data-value-group]');
  const valueInput = document.getElementById('wzValue');
  const isDocs = () => document.getElementById('typeDocs').checked;
  const applyType = () => {
    valueGroup.hidden = isDocs();
    valueInput.required = !isDocs();
    if (isDocs()) valueInput.classList.remove('is-invalid');
  };
  form.querySelectorAll('input[name="shipType"]').forEach((r) => r.addEventListener('change', () => {
    applyType();
    // documents default to a Salassil envelope
    const firstType = pkgRows.querySelector('.pkg-type select');
    if (isDocs() && firstType && firstType.value === 'own') { firstType.value = 'env'; firstType.dispatchEvent(new Event('change')); }
  }));
  applyType();

  /* ---------- Step 3: packages ---------- */
  const pkgRows = document.getElementById('pkgRows');
  let pkgSeq = 0;
  const pkgOptions = Object.entries(PACKAGING).map(([k, v]) => `<option value="${k}">${v.label}</option>`).join('');

  const addPackage = () => {
    const n = ++pkgSeq;
    const row = el('div', { className: 'pkg-row' });
    row.innerHTML = `
      <div class="pkg-type">
        <label class="form-label" for="pkgType${n}">Packaging</label>
        <select class="form-select" id="pkgType${n}">${pkgOptions}</select>
      </div>
      <div>
        <label class="form-label" for="pkgQty${n}">Quantity</label>
        <input class="form-control" type="number" id="pkgQty${n}" min="1" max="99" step="1" value="1" required inputmode="numeric">
        <div class="invalid-feedback">1–99</div>
      </div>
      <div>
        <label class="form-label" for="pkgKg${n}">Weight (kg)</label>
        <input class="form-control" type="number" id="pkgKg${n}" min="0.1" max="300" step="0.1" required inputmode="decimal">
        <div class="invalid-feedback">0.1–300 kg</div>
      </div>
      <div>
        <label class="form-label" for="pkgL${n}">Length (cm)</label>
        <input class="form-control" type="number" id="pkgL${n}" min="1" max="300" step="1" required inputmode="numeric">
        <div class="invalid-feedback">Required</div>
      </div>
      <div>
        <label class="form-label" for="pkgW${n}">Width (cm)</label>
        <input class="form-control" type="number" id="pkgW${n}" min="1" max="300" step="1" required inputmode="numeric">
        <div class="invalid-feedback">Required</div>
      </div>
      <div>
        <label class="form-label" for="pkgH${n}">Height (cm)</label>
        <input class="form-control" type="number" id="pkgH${n}" min="1" max="300" step="1" required inputmode="numeric">
        <div class="invalid-feedback">Required</div>
      </div>
      <button type="button" class="pkg-remove" aria-label="Remove package ${n}"><i class="bi bi-trash3" aria-hidden="true"></i></button>`;

    const type = row.querySelector('select');
    const kg = row.querySelector(`#pkgKg${n}`);
    const dims = [`#pkgL${n}`, `#pkgW${n}`, `#pkgH${n}`].map((s) => row.querySelector(s));
    type.addEventListener('change', () => {
      const p = PACKAGING[type.value];
      dims.forEach((d, i) => { d.value = p.dims ? p.dims[i] : ''; d.readOnly = !!p.dims; d.classList.remove('is-invalid'); });
      kg.max = p.maxKg || 300;
      kg.nextElementSibling.textContent = p.maxKg ? `Envelope max ${p.maxKg} kg` : '0.1–300 kg';
      updateTotals();
    });
    row.querySelector('.pkg-remove').addEventListener('click', () => { row.remove(); syncRemove(); updateTotals(); pkgRows.querySelector('select')?.focus(); });
    row.addEventListener('input', updateTotals);
    pkgRows.appendChild(row);
    if (isDocs() && pkgRows.children.length === 1) { type.value = 'env'; type.dispatchEvent(new Event('change')); }
    syncRemove();
    updateTotals();
    return row;
  };
  const syncRemove = () => {
    const btns = pkgRows.querySelectorAll('.pkg-remove');
    btns.forEach((b) => { b.disabled = btns.length === 1; });
  };
  const readPackages = () => [...pkgRows.children].map((row) => {
    const num = (sel) => parseFloat(row.querySelector(sel).value) || 0;
    const [qty, kg, l, w, h] = ['[id^=pkgQty]', '[id^=pkgKg]', '[id^=pkgL]', '[id^=pkgW]', '[id^=pkgH]'].map(num);
    return { type: PACKAGING[row.querySelector('select').value].label, qty, kg, l, w, h };
  });
  const totals = () => {
    const pk = readPackages();
    const count = pk.reduce((s, p) => s + p.qty, 0);
    const weight = pk.reduce((s, p) => s + p.qty * p.kg, 0);
    const chargeable = pk.reduce((s, p) => s + p.qty * Math.max(p.kg, (p.l * p.w * p.h) / VOLUMETRIC_DIVISOR), 0);
    // round chargeable weight up to the next 0.5 kg
    return { count, weight, chargeable: Math.max(0.5, Math.ceil(chargeable * 2) / 2) };
  };
  function updateTotals() {
    const t = totals();
    document.getElementById('totPkgs').textContent = t.count;
    document.getElementById('totWeight').textContent = `${t.weight.toFixed(1)} kg`;
    document.getElementById('totCharge').textContent = `${t.chargeable.toFixed(1)} kg`;
  }
  document.getElementById('addPkg').addEventListener('click', () => addPackage().querySelector('select').focus());
  addPackage();

  /* ---------- Step 4: payment ---------- */
  const pay = document.getElementById('wzPay');
  const accountGroup = document.getElementById('accountGroup');
  const account = document.getElementById('wzAccount');
  pay.addEventListener('change', () => {
    const isAcct = pay.value === 'account';
    accountGroup.hidden = !isAcct;
    account.required = isAcct;
  });

  /* ---------- Route summary (steps 2 & 3) ---------- */
  const renderRoute = () => {
    const side = (p, label) => `
      <div>
        <span class="rs-label">${label}</span>
        <strong>${esc(val(`${p}Name`))}</strong><br>
        ${esc(val(`${p}City`))}, ${esc(countryBy(val(`${p}Country`))[1])}
        <br><button type="button" class="rs-edit" data-goto="1">Edit</button>
      </div>`;
    form.querySelectorAll('[data-route-summary]').forEach((box) => {
      box.innerHTML = `${side('from', 'From')}<i class="bi bi-arrow-right rs-arrow" aria-hidden="true"></i>${side('to', 'To')}`;
    });
  };
  form.addEventListener('click', (e) => {
    const g = e.target.closest('[data-goto]');
    if (g) goTo(Number(g.dataset.goto));
  });

  /* ---------- Step 5: dates & rates ---------- */
  const dateStrip = document.getElementById('dateStrip');
  const moreWrap = document.getElementById('moreDateWrap');
  const moreDate = document.getElementById('moreDate');
  const isPickupDay = (d) => d.getDay() !== 0; // no pickups on Sunday
  const sameDay = (a, b) => a && b && a.toDateString() === b.toDateString();
  const addBusinessDays = (d, n) => {
    const r = new Date(d);
    while (n > 0) { r.setDate(r.getDate() + 1); if (isPickupDay(r)) n--; }
    return r;
  };
  const toISO = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

  const renderDates = () => {
    const today = new Date(); today.setHours(0, 0, 0, 0);
    if (!shipDate) { shipDate = new Date(today); while (!isPickupDay(shipDate)) shipDate.setDate(shipDate.getDate() + 1); }
    dateStrip.innerHTML = '';
    for (let i = 0; i < 6; i++) {
      const d = new Date(today); d.setDate(today.getDate() + i);
      const sub = i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : d.toLocaleDateString('en-GB', { weekday: 'long' });
      const b = el('button', { type: 'button', className: 'date-btn', disabled: !isPickupDay(d) });
      b.setAttribute('role', 'radio');
      b.setAttribute('aria-checked', sameDay(d, shipDate));
      b.setAttribute('aria-label', `${d.toDateString()}${isPickupDay(d) ? '' : ' (no pickups)'}`);
      b.innerHTML = `<small>${d.toLocaleDateString('en-GB', { month: 'long' })}</small><strong>${d.getDate()}</strong><small>${sub}</small>`;
      b.addEventListener('click', () => { shipDate = d; moreWrap.hidden = true; renderDates(); renderRates(); });
      dateStrip.appendChild(b);
    }
    const more = el('button', { type: 'button', className: 'date-btn date-more' });
    more.setAttribute('aria-label', 'Choose another date');
    more.setAttribute('aria-expanded', !moreWrap.hidden);
    more.innerHTML = '<small>More</small><strong>+</strong>';
    more.addEventListener('click', () => { moreWrap.hidden = !moreWrap.hidden; more.setAttribute('aria-expanded', !moreWrap.hidden); if (!moreWrap.hidden) moreDate.focus(); });
    dateStrip.appendChild(more);
    const max = new Date(today); max.setDate(today.getDate() + 30);
    moreDate.min = toISO(today); moreDate.max = toISO(max);
  };
  moreDate.addEventListener('change', () => {
    if (!moreDate.value) return;
    const [y, m, d] = moreDate.value.split('-').map(Number);
    const picked = new Date(y, m - 1, d);
    if (!isPickupDay(picked)) { moreDate.classList.add('is-invalid'); return; }
    moreDate.classList.remove('is-invalid');
    shipDate = picked; renderDates(); renderRates();
  });

  const zoneFor = () => {
    const from = countryBy(val('fromCountry'));
    const to = countryBy(val('toCountry'));
    if (from[0] === 'AE' && to[0] === 'AE') return 'domestic';
    const other = from[0] === 'AE' ? to : from;
    return other[3] === 'domestic' ? 'domestic' : other[3];
  };

  // Replace with an API call when real tariffs are available.
  const getRates = () => {
    const t = totals();
    const value = isDocs() ? 0 : parseFloat(valueInput.value) || 0;
    const protect = document.getElementById('wzProtect').checked;
    return SERVICES[zoneFor()].map((s) => {
      const transport = s.base + s.perKg * Math.max(0, t.chargeable - 0.5);
      const fuel = transport * FUEL_SURCHARGE;
      const protection = protect ? Math.max(PROTECTION.min, value * PROTECTION.rate) : 0;
      const discount = -(transport * ONLINE_DISCOUNT);
      const subtotal = transport + fuel + protection + discount;
      const vat = subtotal * VAT;
      const total = subtotal + vat;
      const listTotal = (transport + fuel + protection) * (1 + VAT);
      return { ...s, delivery: addBusinessDays(shipDate, s.days), transport, fuel, protection, discount, vat, total, listTotal };
    });
  };

  const rateList = document.getElementById('rateList');
  const renderRates = () => {
    selectedRate = null;
    rateList.innerHTML = '';
    getRates().forEach((r, i) => {
      const row = el('div', { className: 'rate-row' });
      row.innerHTML = `
        <div class="rate-date">
          <small>${r.delivery.toLocaleDateString('en-GB', { month: 'long' })}</small>
          <span class="rd-day">${r.delivery.getDate()}</span>
          <small>${r.delivery.toLocaleDateString('en-GB', { weekday: 'long' })}</small>
          <span class="rate-svc">${r.name}</span>
        </div>
        <div class="rate-by">${r.by}</div>
        <div class="rate-price">
          <span class="rp-label">Discounted Rate</span>
          <span class="rp-amount"><span class="rp-cur">${CURRENCY}</span>${money(r.total)}</span>
          <span class="rp-was">Transportation charges <s>${CURRENCY} ${money(r.listTotal)}</s></span>
          <button type="button" class="rate-details-btn" aria-expanded="false" aria-controls="rateBreak${i}">Details <i class="bi bi-chevron-down" aria-hidden="true"></i></button>
        </div>
        <div class="rate-action"><button type="button" class="btn btn-select">Select</button></div>
        <div class="rate-break" id="rateBreak${i}" hidden>
          <dl>
            <dt>Transport charge</dt><dd>${money(r.transport)}</dd>
            <dt>Fuel surcharge (${FUEL_SURCHARGE * 100}%)</dt><dd>${money(r.fuel)}</dd>
            ${r.protection ? `<dt>Shipment protection</dt><dd>${money(r.protection)}</dd>` : ''}
            <dt>Online discount (${ONLINE_DISCOUNT * 100}%)</dt><dd>${money(r.discount)}</dd>
            <dt>VAT (${VAT * 100}%)</dt><dd>${money(r.vat)}</dd>
            <dt class="rb-total">Total (${CURRENCY})</dt><dd class="rb-total">${money(r.total)}</dd>
          </dl>
        </div>`;
      const details = row.querySelector('.rate-details-btn');
      details.addEventListener('click', () => {
        const box = row.querySelector('.rate-break');
        box.hidden = !box.hidden;
        details.setAttribute('aria-expanded', !box.hidden);
      });
      const sel = row.querySelector('.btn-select');
      sel.addEventListener('click', () => {
        selectedRate = r;
        rateList.querySelectorAll('.rate-row').forEach((x) => {
          const on = x === row;
          x.classList.toggle('selected', on);
          const b = x.querySelector('.btn-select');
          b.innerHTML = on ? '<i class="bi bi-check-lg me-1" aria-hidden="true"></i>Selected' : 'Select';
          b.setAttribute('aria-pressed', on);
        });
        btnNext.disabled = false;
        btnNext.focus();
      });
      rateList.appendChild(row);
    });
    if (step === 5) btnNext.disabled = true;
  };

  /* ---------- Validation ---------- */
  const fieldsIn = (pane) => [...pane.querySelectorAll('input, select, textarea')]
    .filter((f) => !f.closest('[hidden]') && !f.disabled && f.type !== 'radio' && f.type !== 'checkbox');

  const validatePane = (n) => {
    const pane = panes[n - 1];
    let first = null;
    fieldsIn(pane).forEach((f) => {
      const ok = f.checkValidity();
      f.classList.toggle('is-invalid', !ok);
      if (!ok && !first) first = f;
    });
    if (first) first.focus();
    return !first;
  };
  // live-clear errors as the user fixes them
  form.addEventListener('input', (e) => { if (e.target.classList.contains('is-invalid') && e.target.checkValidity()) e.target.classList.remove('is-invalid'); });
  form.addEventListener('change', (e) => { if (e.target.classList.contains('is-invalid') && e.target.checkValidity()) e.target.classList.remove('is-invalid'); });
  form.addEventListener('focusout', (e) => {
    const f = e.target;
    if (f.matches('input, select, textarea') && f.value && f.type !== 'checkbox' && f.type !== 'radio') f.classList.toggle('is-invalid', !f.checkValidity());
  });
  form.addEventListener('submit', (e) => e.preventDefault());

  /* ---------- Navigation ---------- */
  const render = () => {
    panes.forEach((p) => { p.hidden = Number(p.dataset.pane) !== step; });
    stepItems.forEach((li) => {
      const n = Number(li.dataset.step);
      const btn = li.querySelector('button');
      li.classList.toggle('active', n === step);
      li.classList.toggle('done', n < step || (n <= maxReached && n !== step && step <= TOTAL));
      btn.disabled = !(n <= maxReached && n !== step) || step > TOTAL;
      if (n === step) btn.setAttribute('aria-current', 'step'); else btn.removeAttribute('aria-current');
    });
    const done = step > TOTAL;
    btnBack.hidden = step === 1 || done;
    btnNext.hidden = done;
    btnClose.hidden = !done;
    btnNew.hidden = !done;
    countEl.textContent = done ? '' : `Step ${step} of ${TOTAL}`;
    btnNext.innerHTML = step === TOTAL ? 'Submit Request<i class="bi bi-send ms-2" aria-hidden="true"></i>' : 'Next<i class="bi bi-arrow-right ms-1" aria-hidden="true"></i>';
    btnNext.disabled = step === TOTAL && !selectedRate;
    if (step === 2 || step === 3) renderRoute();
    if (step === TOTAL) { renderDates(); renderRates(); }
  };
  const goTo = (n) => {
    step = n;
    maxReached = Math.max(maxReached, n);
    render();
    const heading = panes[n - 1].querySelector('input, select, button, textarea');
    if (heading && n <= TOTAL) heading.focus({ preventScroll: true });
    modalEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  stepItems.forEach((li) => li.querySelector('button').addEventListener('click', () => {
    const n = Number(li.dataset.step);
    // moving forward via the stepper still validates every step in between
    for (let s = step; s < n; s++) { if (!validatePane(s)) { if (s !== step) goTo(s); return; } }
    goTo(n);
  }));
  btnBack.addEventListener('click', () => goTo(step - 1));
  btnNext.addEventListener('click', () => {
    if (step < TOTAL) {
      if (validatePane(step)) {
        // editing earlier answers invalidates later steps' rates
        if (step < TOTAL) selectedRate = null;
        goTo(step + 1);
      }
      return;
    }
    if (!selectedRate) return;
    submitQuote();
  });

  /* ---------- Submit ----------
     No backend yet: builds the payload, simulates sending and shows
     a confirmation. POST `payload` to the booking API when ready. */
  const submitQuote = () => {
    const payload = {
      from: Object.fromEntries(['Country', 'Name', 'Company', 'Addr1', 'Addr2', 'City', 'Zip', 'Dial', 'Phone', 'Email'].map((k) => [k, val(`from${k}`)])),
      to: Object.fromEntries(['Country', 'Name', 'Company', 'Addr1', 'Addr2', 'City', 'Zip', 'Dial', 'Phone', 'Email'].map((k) => [k, val(`to${k}`)])),
      type: isDocs() ? 'documents' : 'packages',
      contents: contents.value.trim(),
      value: isDocs() ? null : parseFloat(valueInput.value),
      packages: readPackages(),
      payment: pay.value,
      shipDate: toISO(shipDate),
      service: selectedRate.code,
      estimate: Number(selectedRate.total.toFixed(2))
    };
    btnNext.disabled = true;
    btnNext.innerHTML = '<span class="spinner-border spinner-border-sm me-2" aria-hidden="true"></span>Sending…';
    setTimeout(() => {
      const ref = 'SLQ-' + Date.now().toString(36).toUpperCase().slice(-6);
      document.getElementById('doneRef').textContent = ref;
      const t = totals();
      document.getElementById('doneSummary').innerHTML = `
        <dl>
          <dt>Route</dt><dd>${esc(payload.from.City)} → ${esc(payload.to.City)}, ${esc(countryBy(payload.to.Country)[1])}</dd>
          <dt>Service</dt><dd>${esc(selectedRate.name)}</dd>
          <dt>Ship date</dt><dd>${shipDate.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })}</dd>
          <dt>Est. delivery</dt><dd>${selectedRate.delivery.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })}, ${selectedRate.by}</dd>
          <dt>Packages</dt><dd>${t.count} · ${t.chargeable.toFixed(1)} kg chargeable</dd>
          <dt>Estimated price</dt><dd><strong>${CURRENCY} ${money(selectedRate.total)}</strong></dd>
        </dl>`;
      step = TOTAL + 1;
      render();
      modalEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      btnClose.focus();
    }, 900);
  };

  /* ---------- Start a new quote after a completed request ---------- */
  btnNew.addEventListener('click', () => {
    form.reset();
    ['from', 'to'].forEach((p) => { document.getElementById(`${p}Country`).value = 'AE'; document.getElementById(`${p}Dial`).value = '+971'; });
    form.querySelectorAll('.is-invalid').forEach((f) => f.classList.remove('is-invalid'));
    pkgRows.innerHTML = ''; addPackage();
    contentsCount.textContent = `0 / ${contents.maxLength}`;
    applyType();
    accountGroup.hidden = true; account.required = false;
    selectedRate = null; shipDate = null; moreWrap.hidden = true;
    step = 1; maxReached = 1;
    render();
  });

  render();
})();
