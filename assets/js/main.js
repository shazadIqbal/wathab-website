/* Salassil Express — site interactions */
(function () {
  'use strict';
  document.documentElement.classList.add('js');

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Navbar: solid background after scrolling past the hero top ---------- */
  const nav = document.getElementById('mainNav');
  const setNavState = () => nav.classList.toggle('scrolled', window.scrollY > 40);
  setNavState();
  window.addEventListener('scroll', setNavState, { passive: true });

  /* Close the mobile offcanvas when a link inside it is chosen */
  const offcanvasEl = document.getElementById('navOffcanvas');
  offcanvasEl.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', () => {
      const oc = bootstrap.Offcanvas.getInstance(offcanvasEl);
      if (oc) oc.hide();
    });
  });

  /* ---------- Reveal on scroll ---------- */
  const revealEls = document.querySelectorAll('.reveal');
  if (reduceMotion || !('IntersectionObserver' in window)) {
    revealEls.forEach((el) => el.classList.add('in'));
  } else {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        // small stagger for siblings revealed together
        const siblings = [...entry.target.parentElement.children].filter((c) => c.classList.contains('reveal'));
        const idx = Math.max(0, siblings.indexOf(entry.target));
        entry.target.style.transitionDelay = `${Math.min(idx * 70, 280)}ms`;
        entry.target.classList.add('in');
        io.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach((el) => io.observe(el));
  }

  /* ---------- Animated counters ---------- */
  const fmt = new Intl.NumberFormat('en-US');
  const runCounter = (el) => {
    const target = Number(el.dataset.count);
    const suffix = el.dataset.suffix || '';
    const plain = el.dataset.plain === 'true';
    const render = (v) => { el.textContent = (plain ? String(v) : fmt.format(v)) + suffix; };
    if (reduceMotion) return render(target);
    const start = plain ? Math.max(0, target - 30) : 0;
    const duration = 1400;
    const t0 = performance.now();
    const tick = (now) => {
      const p = Math.min((now - t0) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      render(Math.round(start + (target - start) * eased));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  const counters = document.querySelectorAll('[data-count]');
  if ('IntersectionObserver' in window) {
    const cio = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { runCounter(e.target); cio.unobserve(e.target); } });
    }, { threshold: 0.6 });
    counters.forEach((c) => cio.observe(c));
  }

  /* ---------- Toast helper ---------- */
  const toastEl = document.getElementById('siteToast');
  const toast = bootstrap.Toast.getOrCreateInstance(toastEl, { delay: 5000 });
  const showToast = (msg, isError) => {
    toastEl.querySelector('.toast-body').textContent = msg;
    toastEl.classList.toggle('toast-error', !!isError);
    toast.show();
  };

  const setLoading = (btn, on) => {
    btn.disabled = on;
    btn.querySelector('.spinner-border').classList.toggle('d-none', !on);
    btn.setAttribute('aria-busy', on ? 'true' : 'false');
  };

  /* ---------- Shipment tracking ----------
     No tracking API is connected yet, so this renders an illustrative
     timeline. Replace `fetchTracking` with a call to the real endpoint. */
  const fetchTracking = (id) => new Promise((resolve) => {
    setTimeout(() => {
      const now = new Date();
      const d = (h) => new Date(now.getTime() - h * 3600e3)
        .toLocaleString('en-GB', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
      resolve({
        id: id.toUpperCase(),
        status: 'In transit',
        events: [
          { label: 'Out for delivery — Dubai hub', when: d(1), state: 'current' },
          { label: 'Arrived at sorting facility', when: d(9), state: 'done' },
          { label: 'Picked up by courier', when: d(20), state: 'done' },
          { label: 'Shipment created', when: d(26), state: 'done' }
        ]
      });
    }, 700);
  });

  const trackForm = document.getElementById('trackForm');
  const trackInput = document.getElementById('trackInput');
  const trackBtn = document.getElementById('trackBtn');
  const trackResult = document.getElementById('trackResult');

  if (trackForm) trackInput.addEventListener('blur', () => {
    if (trackInput.value) trackForm.classList.add('was-validated');
  });

  if (trackForm) trackForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    trackInput.value = trackInput.value.trim();
    trackForm.classList.add('was-validated');
    if (!trackForm.checkValidity()) { trackInput.focus(); return; }

    setLoading(trackBtn, true);
    trackResult.innerHTML = '';
    try {
      const data = await fetchTracking(trackInput.value);
      const head = document.createElement('div');
      head.className = 'track-head';
      const idEl = document.createElement('span');
      idEl.className = 'track-id';
      idEl.textContent = data.id;
      const pill = document.createElement('span');
      pill.className = 'status-pill';
      pill.textContent = data.status;
      head.append(idEl, pill);

      const list = document.createElement('ol');
      list.className = 'timeline';
      data.events.forEach((ev) => {
        const li = document.createElement('li');
        li.className = ev.state;
        li.textContent = ev.label;
        const when = document.createElement('span');
        when.className = 't-when';
        when.textContent = ev.when;
        li.appendChild(when);
        list.appendChild(li);
      });

      const note = document.createElement('p');
      note.className = 'demo-note';
      note.textContent = 'Sample data shown — live tracking will appear here once connected.';

      trackResult.append(head, list, note);
    } catch (err) {
      showToast('We couldn’t reach the tracking service. Please try again.', true);
    } finally {
      setLoading(trackBtn, false);
    }
  });

  /* ---------- Quote request form ----------
     No backend endpoint yet: validates, simulates sending and confirms.
     Point `submitQuote` at the real API / form service when available. */
  const submitQuote = (payload) => new Promise((resolve) => setTimeout(() => resolve(payload), 900));

  const quoteForm = document.getElementById('quoteForm');
  const quoteBtn = document.getElementById('quoteBtn');

  // Inline validation once a field has been touched
  if (quoteForm) quoteForm.querySelectorAll('input, select, textarea').forEach((field) => {
    field.addEventListener('blur', () => {
      if (field.value) field.classList.toggle('is-invalid', !field.checkValidity());
      if (field.value && field.checkValidity()) field.classList.add('is-valid');
    });
    field.addEventListener('input', () => {
      if (field.classList.contains('is-invalid') && field.checkValidity()) {
        field.classList.remove('is-invalid');
        field.classList.add('is-valid');
      }
    });
  });

  if (quoteForm) quoteForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    quoteForm.classList.add('was-validated');
    if (!quoteForm.checkValidity()) {
      const firstInvalid = quoteForm.querySelector(':invalid');
      if (firstInvalid) firstInvalid.focus();
      return;
    }
    setLoading(quoteBtn, true);
    try {
      await submitQuote(Object.fromEntries(new FormData(quoteForm)));
      quoteForm.reset();
      quoteForm.classList.remove('was-validated');
      quoteForm.querySelectorAll('.is-valid, .is-invalid').forEach((f) => f.classList.remove('is-valid', 'is-invalid'));
      showToast('Thank you! Your quote request has been received — we’ll be in touch shortly.');
    } catch (err) {
      showToast('Something went wrong sending your request. Please try again.', true);
    } finally {
      setLoading(quoteBtn, false);
    }
  });

  /* ---------- Footer year ---------- */
  document.getElementById('year').textContent = new Date().getFullYear();
})();
