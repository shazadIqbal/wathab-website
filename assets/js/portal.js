/* Salassil Express — Customer Portal login */
(function () {
  'use strict';

  /* ==========================================================
     CONFIG — set these when the portal backend is ready.
     While AUTH_URL is empty the form validates but shows a
     "not connected yet" notice instead of signing in.
     ========================================================== */
  const AUTH_URL = '';            // e.g. 'https://portal.salassil.com/api/login'
  const RESET_URL = '';           // e.g. 'https://portal.salassil.com/api/password-reset'
  const PORTAL_HOME = '';         // where to go after a successful sign-in
  const REMEMBER_KEY = 'slx-portal-user'; // stores the username only — never the password

  const modalEl = document.getElementById('loginModal');
  const views = [...modalEl.querySelectorAll('.login-view')];
  const loginForm = document.getElementById('loginForm');
  const user = document.getElementById('loginUser');
  const pass = document.getElementById('loginPass');
  const remember = document.getElementById('loginRemember');
  const loginBtn = document.getElementById('loginBtn');
  const alertBox = document.getElementById('loginAlert');
  const toggle = document.getElementById('passToggle');
  const caps = document.getElementById('capsWarn');
  const forgotForm = document.getElementById('forgotForm');
  const forgotEmail = document.getElementById('forgotEmail');
  const forgotBtn = document.getElementById('forgotBtn');

  const store = {
    get() { try { return localStorage.getItem(REMEMBER_KEY) || ''; } catch (e) { return ''; } },
    set(v) { try { v ? localStorage.setItem(REMEMBER_KEY, v) : localStorage.removeItem(REMEMBER_KEY); } catch (e) { /* storage unavailable */ } }
  };

  /* ---------- Views ---------- */
  const show = (name) => {
    views.forEach((v) => { v.hidden = v.dataset.view !== name; });
    const first = modalEl.querySelector(`[data-view="${name}"] input, [data-view="${name}"] .btn`);
    if (first) first.focus();
  };
  modalEl.addEventListener('click', (e) => {
    const b = e.target.closest('[data-goto-view]');
    if (!b) return;
    if (b.dataset.gotoView === 'forgot' && user.value.includes('@')) forgotEmail.value = user.value.trim();
    show(b.dataset.gotoView);
  });

  modalEl.addEventListener('show.bs.modal', () => {
    show('signin');
    hideAlert();
    const saved = store.get();
    if (saved && !user.value) { user.value = saved; remember.checked = true; }
  });
  modalEl.addEventListener('shown.bs.modal', () => (user.value ? pass : user).focus());
  modalEl.addEventListener('hidden.bs.modal', () => {
    pass.value = '';
    setPassVisible(false);
    [user, pass, forgotEmail].forEach((f) => f.classList.remove('is-invalid'));
  });

  /* ---------- Helpers ---------- */
  const setLoading = (btn, on, label) => {
    btn.disabled = on;
    btn.setAttribute('aria-busy', on);
    btn.querySelector('.spinner-border').classList.toggle('d-none', !on);
    btn.querySelector('.btn-label').textContent = label;
  };
  const showAlert = (msg, type) => {
    alertBox.className = `login-alert${type === 'info' ? ' info' : ''}`;
    alertBox.innerHTML = `<i class="bi ${type === 'info' ? 'bi-info-circle' : 'bi-exclamation-circle'}" aria-hidden="true"></i><span></span>`;
    alertBox.querySelector('span').textContent = msg;
    alertBox.hidden = false;
  };
  const hideAlert = () => { alertBox.hidden = true; };
  const validate = (fields) => {
    let first = null;
    fields.forEach((f) => {
      const ok = f.checkValidity();
      f.classList.toggle('is-invalid', !ok);
      if (!ok && !first) first = f;
    });
    if (first) first.focus();
    return !first;
  };
  [user, pass, forgotEmail].forEach((f) => {
    f.addEventListener('input', () => { if (f.classList.contains('is-invalid') && f.checkValidity()) f.classList.remove('is-invalid'); hideAlert(); });
    f.addEventListener('blur', () => { if (f.value) f.classList.toggle('is-invalid', !f.checkValidity()); });
  });

  /* ---------- Show / hide password & Caps Lock hint ---------- */
  const setPassVisible = (on) => {
    pass.type = on ? 'text' : 'password';
    toggle.setAttribute('aria-pressed', on);
    toggle.setAttribute('aria-label', on ? 'Hide password' : 'Show password');
    toggle.querySelector('i').className = on ? 'bi bi-eye-slash' : 'bi bi-eye';
  };
  toggle.addEventListener('click', () => { setPassVisible(pass.type === 'password'); pass.focus(); });
  const capsCheck = (e) => { if (e.getModifierState) caps.hidden = !e.getModifierState('CapsLock'); };
  pass.addEventListener('keydown', capsCheck);
  pass.addEventListener('keyup', capsCheck);
  pass.addEventListener('blur', () => { caps.hidden = true; });

  /* ---------- Sign in ---------- */
  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    hideAlert();
    user.value = user.value.trim();
    if (!validate([user, pass])) return;

    store.set(remember.checked ? user.value : '');
    setLoading(loginBtn, true, 'Signing in…');
    try {
      if (!AUTH_URL) {
        await new Promise((r) => setTimeout(r, 700));
        showAlert('The customer portal isn’t connected yet. Please contact customer service for help with your account.', 'info');
        return;
      }
      const res = await fetch(AUTH_URL, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: user.value, password: pass.value, remember: remember.checked })
      });
      if (res.ok) {
        if (PORTAL_HOME) window.location.assign(PORTAL_HOME);
        return;
      }
      pass.value = '';
      pass.focus();
      showAlert(res.status === 429
        ? 'Too many attempts. Please wait a few minutes and try again.'
        : 'Incorrect email/account number or password.');
    } catch (err) {
      showAlert('We couldn’t reach the portal. Check your connection and try again.');
    } finally {
      setLoading(loginBtn, false, 'Sign in');
    }
  });

  /* ---------- Forgot password ---------- */
  forgotForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    forgotEmail.value = forgotEmail.value.trim();
    if (!validate([forgotEmail])) return;
    setLoading(forgotBtn, true, 'Sending…');
    try {
      if (RESET_URL) {
        await fetch(RESET_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: forgotEmail.value }) });
      } else {
        await new Promise((r) => setTimeout(r, 700));
      }
    } catch (err) { /* same message either way — don't reveal whether an account exists */ }
    finally {
      setLoading(forgotBtn, false, 'Send reset link');
    }
    document.getElementById('sentEmail').textContent = forgotEmail.value;
    show('sent');
  });
})();
