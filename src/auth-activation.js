import { isSupabaseConfigured, supabase } from './supabase.js';
import { getAuthFlowRequest, validateInviteOtpInput, validatePasswordInput } from './auth-flow.js';

const PANEL_ID = 'portfolio-auth-activation';

function createPanel() {
  let panel = document.getElementById(PANEL_ID);
  if (panel) return panel;
  panel = document.createElement('section');
  panel.id = PANEL_ID;
  panel.className = 'fixed inset-0 z-[100] flex min-h-screen items-center justify-center overflow-y-auto bg-[#030712] px-4 py-10';
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-modal', 'true');
  panel.setAttribute('aria-labelledby', 'auth-panel-title');
  panel.innerHTML = `
    <div class="cyber-grid pointer-events-none absolute inset-0"></div>
    <div class="ambient-orb orb-blue pointer-events-none absolute"></div>
    <div class="ambient-orb orb-pink pointer-events-none absolute"></div>
    <div class="glass relative z-10 w-full max-w-lg rounded-3xl p-6 shadow-2xl sm:p-9">
      <a href="/" class="font-mono text-xs text-sky-300"><i class="fa-solid fa-arrow-left mr-2"></i>Kembali ke website</a>
      <div class="mb-7 mt-8 text-center">
        <div class="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-sky-400/30 bg-sky-400/10 text-2xl text-sky-300"><i class="fa-solid fa-shield-halved"></i></div>
        <p class="section-kicker mt-5">SECURE ACCOUNT ACTIVATION</p>
        <h1 id="auth-panel-title" class="font-cyber mt-3 text-2xl">ADMIN<span class="gradient-text">_ACTIVATION</span></h1>
        <p class="mt-3 text-sm leading-6 text-slate-400">Aktifkan akun admin untuk mengelola portofolio.</p>
      </div>
      <div id="auth-panel-message" class="mb-5 hidden rounded-xl border p-3 text-sm leading-6" role="status" aria-live="polite"></div>
      <div id="auth-panel-content"></div>
    </div>`;
  document.body.append(panel);
  return panel;
}

function setMessage(message, isError = false) {
  const target = document.getElementById('auth-panel-message');
  target.textContent = message;
  target.classList.remove('hidden', 'border-rose-400/30', 'bg-rose-400/10', 'text-rose-100', 'border-emerald-400/30', 'bg-emerald-400/10', 'text-emerald-100');
  target.classList.add(...(isError
    ? ['border-rose-400/30', 'bg-rose-400/10', 'text-rose-100']
    : ['border-emerald-400/30', 'bg-emerald-400/10', 'text-emerald-100']));
}

function clearMessage() {
  const target = document.getElementById('auth-panel-message');
  target.textContent = '';
  target.classList.add('hidden');
}

function renderError(message) {
  const panel = createPanel();
  document.getElementById('auth-panel-content').innerHTML = `
    <div class="space-y-4">
      <p class="text-sm leading-7 text-slate-300" id="auth-error-copy"></p>
      <a href="/?activate=1" class="cyber-button block w-full text-center !py-3"><i class="fa-solid fa-key mr-2"></i>Buka halaman aktivasi kode</a>
      <p class="text-xs leading-5 text-slate-500">Jika kode belum tersedia, minta undangan baru setelah template email Supabase diubah ke metode kode OTP.</p>
    </div>`;
  document.getElementById('auth-error-copy').textContent = message;
  panel.scrollTop = 0;
}

function renderOtpForm() {
  const panel = createPanel();
  clearMessage();
  document.getElementById('auth-panel-content').innerHTML = `
    <form id="invite-otp-form" class="space-y-4" novalidate>
      <div><label class="admin-label" for="invite-email">EMAIL YANG MENERIMA UNDANGAN</label><input class="admin-input" id="invite-email" name="email" type="email" autocomplete="email" placeholder="nama@email.com" required></div>
      <div><label class="admin-label" for="invite-token">KODE VERIFIKASI</label><input class="admin-input tracking-[.35em]" id="invite-token" name="token" type="text" inputmode="numeric" autocomplete="one-time-code" maxlength="10" placeholder="123456" required></div>
      <button id="invite-verify-button" class="cyber-button w-full !py-3" type="submit"><i class="fa-solid fa-key mr-2"></i>Verifikasi kode</button>
      <p class="text-xs leading-5 text-slate-500">Gunakan kode dari email undangan terbaru. Kode hanya dapat dipakai satu kali dan memiliki batas waktu.</p>
    </form>`;
  const form = document.getElementById('invite-otp-form');
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    clearMessage();
    const email = form.elements.email.value.trim();
    const token = form.elements.token.value.trim();
    const validation = validateInviteOtpInput({ email, token });
    if (validation) return setMessage(validation, true);
    const button = document.getElementById('invite-verify-button');
    button.disabled = true;
    button.innerHTML = '<i class="fa-solid fa-spinner fa-spin mr-2"></i>Memverifikasi...';
    try {
      const { data, error } = await supabase.auth.verifyOtp({ email, token, type: 'invite' });
      if (error) throw error;
      if (!data?.session) throw new Error('Kode diterima, tetapi sesi akun tidak terbentuk. Kirim ulang undangan dari Supabase lalu coba lagi.');
      renderPasswordForm();
    } catch (error) {
      setMessage(error.message || 'Kode tidak dapat diverifikasi. Periksa kembali kode dan email undangan.', true);
      button.disabled = false;
      button.innerHTML = '<i class="fa-solid fa-key mr-2"></i>Verifikasi kode';
    }
  });
  panel.scrollTop = 0;
}

function renderPasswordForm() {
  const panel = createPanel();
  clearMessage();
  document.getElementById('auth-panel-content').innerHTML = `
    <form id="set-admin-password-form" class="space-y-4" novalidate>
      <div><label class="admin-label" for="new-admin-password">PASSWORD BARU</label><input class="admin-input" id="new-admin-password" name="password" type="password" autocomplete="new-password" minlength="8" placeholder="Minimal 8 karakter" required></div>
      <div><label class="admin-label" for="confirm-admin-password">ULANGI PASSWORD</label><input class="admin-input" id="confirm-admin-password" name="confirmation" type="password" autocomplete="new-password" minlength="8" placeholder="Masukkan ulang password" required></div>
      <button id="save-admin-password-button" class="cyber-button w-full !py-3" type="submit"><i class="fa-solid fa-lock mr-2"></i>Simpan password dan lanjutkan</button>
      <p class="text-xs leading-5 text-slate-500">Gunakan password unik yang tidak dipakai pada akun lain.</p>
    </form>`;
  const form = document.getElementById('set-admin-password-form');
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    clearMessage();
    const password = form.elements.password.value;
    const confirmation = form.elements.confirmation.value;
    const validation = validatePasswordInput({ password, confirmation });
    if (validation) return setMessage(validation, true);
    const button = document.getElementById('save-admin-password-button');
    button.disabled = true;
    button.innerHTML = '<i class="fa-solid fa-spinner fa-spin mr-2"></i>Menyimpan password...';
    try {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) throw error;
      setMessage('Password berhasil dibuat. Mengarahkan ke Admin Dashboard...', false);
      window.setTimeout(() => window.location.replace('/admin/'), 700);
    } catch (error) {
      setMessage(error.message || 'Password gagal disimpan. Coba lagi.', true);
      button.disabled = false;
      button.innerHTML = '<i class="fa-solid fa-lock mr-2"></i>Simpan password dan lanjutkan';
    }
  });
  panel.scrollTop = 0;
}

export async function initializeAuthActivation() {
  const request = getAuthFlowRequest({ search: window.location.search, hash: window.location.hash });
  if (request.mode === 'none') return false;

  createPanel();
  if (!isSupabaseConfigured || !supabase) {
    renderError('Supabase belum terhubung pada website ini. Periksa konfigurasi environment variables dan deploy ulang.');
    return true;
  }

  if (request.mode === 'error') {
    const isExpired = ['otp_expired', 'invite_not_found'].includes(request.errorCode);
    renderError(isExpired
      ? 'Tautan undangan sudah kedaluwarsa atau pernah digunakan. Tautan lama tidak dapat dipakai kembali. Setelah pengaturan email diperbaiki, kirim undangan baru dan gunakan kode OTP dari email.'
      : request.errorDescription || 'Proses autentikasi tidak berhasil. Minta undangan baru atau periksa konfigurasi URL Supabase.');
    return true;
  }

  if (request.mode === 'password') {
    const { data, error } = await supabase.auth.getSession();
    if (error) {
      renderError(`Sesi autentikasi gagal dibaca: ${error.message}`);
      return true;
    }
    if (!data.session) {
      renderError('Sesi undangan tidak ditemukan atau sudah kedaluwarsa. Minta undangan baru.');
      return true;
    }
    renderPasswordForm();
    return true;
  }

  if (request.mode === 'invite') {
    const { data, error } = await supabase.auth.getSession();
    if (error) {
      renderError(`Sesi autentikasi gagal dibaca: ${error.message}`);
      return true;
    }
    if (data.session) renderPasswordForm();
    else renderOtpForm();
    return true;
  }

  if (request.mode === 'recovery') {
    renderError('Halaman pemulihan password belum diaktifkan. Gunakan alur undangan admin yang tersedia.');
    return true;
  }
  return false;
}
