export function getAuthFlowRequest({ search = '', hash = '' } = {}) {
  const query = new URLSearchParams(String(search).replace(/^\?/, ''));
  const fragment = new URLSearchParams(String(hash).replace(/^#/, ''));
  const errorCode = fragment.get('error_code') || query.get('error_code') || '';
  const errorDescription = fragment.get('error_description') || query.get('error_description') || '';

  if (errorCode || fragment.get('error') || query.get('error')) {
    return { mode: 'error', errorCode, errorDescription };
  }
  if (query.get('activate') === '1') {
    return { mode: 'invite', errorCode: '', errorDescription: '' };
  }
  if (query.get('recovery') === '1') {
    return { mode: 'recovery', errorCode: '', errorDescription: '' };
  }
  if (['invite', 'recovery'].includes(fragment.get('type')) && fragment.get('access_token')) {
    return { mode: 'password', errorCode: '', errorDescription: '' };
  }
  return { mode: 'none', errorCode: '', errorDescription: '' };
}

export function validateInviteOtpInput({ email = '', token = '' } = {}) {
  const normalizedEmail = String(email).trim();
  const normalizedToken = String(token).trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) return 'Masukkan alamat email yang valid.';
  if (!/^\d{6,10}$/.test(normalizedToken)) return 'Kode verifikasi harus berupa 6–10 digit angka.';
  return '';
}

export function validatePasswordInput({ password = '', confirmation = '' } = {}) {
  if (String(password).length < 8) return 'Password harus terdiri dari minimal 8 karakter.';
  if (password !== confirmation) return 'Konfirmasi password tidak sama.';
  return '';
}
