import { MODULES, MODULE_ORDER, PROFILE_MODULE } from './modules.js';
import { escapeHTML, safeExternalUrl, formatDateRange } from './utils.js';
import { isSupabaseConfigured, supabase, getPublicAssetUrl, uploadPortfolioFile, removePortfolioFiles } from './supabase.js';

const $ = (selector) => document.querySelector(selector);
const loginScreen = $('#login-screen');
const adminApp = $('#admin-app');
const contentRoot = $('#admin-content');
let activeModule = 'dashboard';
let editingRecord = null;
let toastTimer;

function showToast(message, isError = false) {
  const region = $('#toast-region');
  region.innerHTML = `<div class="toast ${isError ? 'error' : ''}" role="status">${escapeHTML(message)}</div>`;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { region.innerHTML = ''; }, 4500);
}

function showLoginError(message) {
  const box = $('#login-error');
  box.textContent = message;
  box.classList.remove('hidden');
}

function clearLoginError() {
  $('#login-error').classList.add('hidden');
  $('#login-error').textContent = '';
}

function setButtonBusy(button, busy, busyText = 'Memproses...') {
  if (!button) return;
  if (busy) {
    button.dataset.originalText = button.innerHTML;
    button.disabled = true;
    button.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> ${busyText}`;
  } else {
    button.disabled = false;
    if (button.dataset.originalText) button.innerHTML = button.dataset.originalText;
  }
}

function showLogin() {
  adminApp.classList.add('hidden');
  loginScreen.classList.remove('hidden');
}

function showAdmin(user) {
  loginScreen.classList.add('hidden');
  adminApp.classList.remove('hidden');
  $('#admin-email-label').textContent = user.email || 'Admin';
  renderNavigation();
  navigate('dashboard');
}

async function verifyAdmin(user) {
  if (!supabase || !user) return false;
  const { data, error } = await supabase
    .from('portfolio_admins')
    .select('user_id')
    .eq('user_id', user.id)
    .maybeSingle();
  if (error) {
    throw new Error(`Tidak dapat memeriksa izin admin. Pastikan schema.sql sudah dijalankan. Detail: ${error.message}`);
  }
  return Boolean(data?.user_id);
}

function renderNavigation() {
  const items = [
    { key: 'dashboard', label: 'Dashboard', icon: 'fa-chart-pie' },
    { key: 'profile', label: 'Profil Website', icon: 'fa-id-card' },
    ...MODULE_ORDER.map((key) => ({ key, label: MODULES[key].label, icon: MODULES[key].icon }))
  ];
  $('#admin-navigation').innerHTML = items.map((item) => `
    <button type="button" class="admin-nav-button ${activeModule === item.key ? 'active' : ''}" data-nav="${escapeHTML(item.key)}">
      <i class="fa-solid ${escapeHTML(item.icon)} w-5 text-center"></i><span>${escapeHTML(item.label)}</span>
    </button>`).join('');
}

function navigate(key) {
  activeModule = key;
  editingRecord = null;
  renderNavigation();
  const isDashboard = key === 'dashboard';
  const isProfile = key === 'profile';
  const module = MODULES[key];
  $('#page-title').textContent = isDashboard ? 'Dashboard' : isProfile ? 'Profil Website' : module?.label || 'Dashboard';
  $('#page-description').textContent = isDashboard
    ? 'Pantau isi portofolio dan kelola seluruh modul dari satu tempat.'
    : isProfile ? PROFILE_MODULE.description : module?.description || '';
  $('#admin-sidebar').classList.remove('open');
  $('#sidebar-backdrop').classList.add('hidden');
  if (isDashboard) renderDashboard();
  else if (isProfile) renderProfileEditor();
  else if (module) renderModulePage(key);
}

async function renderDashboard() {
  contentRoot.innerHTML = '<div class="glass rounded-2xl p-8 text-center text-slate-400"><i class="fa-solid fa-spinner fa-spin mr-2"></i>Memuat ringkasan...</div>';
  try {
    const requests = MODULE_ORDER.map((key) => supabase.from(MODULES[key].table).select('id,is_published', { count: 'exact' }));
    const results = await Promise.all(requests);
    const cards = results.map((result, index) => {
      const module = MODULES[MODULE_ORDER[index]];
      const rows = result.data || [];
      const published = rows.filter((row) => row.is_published).length;
      return { label: module.label, total: result.count ?? rows.length, published, error: result.error?.message };
    });
    const total = cards.reduce((sum, item) => sum + item.total, 0);
    const published = cards.reduce((sum, item) => sum + item.published, 0);
    contentRoot.innerHTML = `
    <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <div class="admin-stat"><p class="font-mono text-xs text-slate-500">TOTAL KONTEN</p><p class="mt-2 text-3xl font-bold text-white">${total}</p><p class="mt-1 text-xs text-slate-500">Semua modul</p></div>
      <div class="admin-stat"><p class="font-mono text-xs text-slate-500">DIPUBLIKASIKAN</p><p class="mt-2 text-3xl font-bold text-emerald-300">${published}</p><p class="mt-1 text-xs text-slate-500">Tampil di website publik</p></div>
      <div class="admin-stat"><p class="font-mono text-xs text-slate-500">DRAFT</p><p class="mt-2 text-3xl font-bold text-amber-200">${total - published}</p><p class="mt-1 text-xs text-slate-500">Belum dipublikasikan</p></div>
      <div class="admin-stat"><p class="font-mono text-xs text-slate-500">MODUL AKTIF</p><p class="mt-2 text-3xl font-bold text-sky-300">${MODULE_ORDER.length}</p><p class="mt-1 text-xs text-slate-500">Siap dikelola</p></div>
    </div>
    <div class="mt-7 grid gap-4 lg:grid-cols-2">
      <div class="glass rounded-2xl p-5"><div class="flex items-center justify-between"><h2 class="font-bold text-white">Ringkasan modul</h2><span class="data-chip">CONTENT STATUS</span></div><div class="mt-4 divide-y divide-white/5">${cards.map((item) => `<div class="flex items-center justify-between gap-3 py-3"><span class="text-sm text-slate-300">${escapeHTML(item.label)}</span><span class="font-mono text-xs text-slate-400">${item.error ? 'Error' : `${item.published} / ${item.total} publik`}</span></div>`).join('')}</div></div>
      <div class="glass rounded-2xl p-5"><h2 class="font-bold text-white">Mulai mengisi website</h2><p class="mt-2 text-sm leading-6 text-slate-400">Isi profil terlebih dahulu, lalu tambahkan konten ke setiap modul. Simpan sebagai draft untuk pemeriksaan sebelum dipublikasikan.</p><div class="mt-5 grid gap-3 sm:grid-cols-2"><button class="cyber-button" data-quick-nav="profile"><i class="fa-solid fa-user-pen"></i> Lengkapi profil</button><button class="cyber-button secondary" data-quick-nav="education"><i class="fa-solid fa-graduation-cap"></i> Tambah pendidikan</button><a class="cyber-button secondary" href="/" target="_blank" rel="noopener noreferrer"><i class="fa-solid fa-eye"></i> Lihat website</a></div><div class="mt-6 rounded-xl border border-sky-400/15 bg-sky-400/5 p-4"><p class="font-mono text-xs text-sky-300">PUBLISH FLOW</p><p class="mt-2 text-sm leading-6 text-slate-300">Buat data → simpan sebagai draft → periksa tampilan → aktifkan “Tampilkan di website publik”. Perubahan tersimpan langsung ke database tanpa deployment ulang.</p></div></div>
    </div>`;
  } catch (error) {
    contentRoot.innerHTML = `<div class="empty-state"><i class="fa-solid fa-triangle-exclamation"></i><p class="font-semibold text-rose-200">Ringkasan gagal dimuat.</p><p class="mt-2 text-sm">${escapeHTML(error.message)}</p></div>`;
  }
}

function fieldValue(record, field) {
  const value = record?.[field.name];
  if (value !== null && value !== undefined) return value;
  if (field.type === 'checkbox') return field.defaultValue ?? false;
  return '';
}

function renderField(field, record = {}) {
  const value = fieldValue(record, field);
  const id = `field-${field.name}`;
  if (field.type === 'checkbox') {
    return `<label class="flex cursor-pointer items-start gap-3 rounded-xl border border-white/10 bg-black/20 p-3"><input class="mt-1 h-4 w-4 accent-sky-400" id="${id}" name="${escapeHTML(field.name)}" type="checkbox" ${value ? 'checked' : ''}><span><span class="block text-sm font-medium text-slate-200">${escapeHTML(field.label)}</span>${field.help ? `<span class="admin-help">${escapeHTML(field.help)}</span>` : ''}</span></label>`;
  }
  if (field.type === 'file-image' || field.type === 'file-pdf') {
    const currentPath = value || '';
    const currentUrl = currentPath ? safeExternalUrl(getPublicAssetUrl(currentPath)) : '';
    const accept = field.type === 'file-image' ? 'image/jpeg,image/png,image/webp,image/gif' : 'application/pdf';
    return `<div class="admin-field"><label class="admin-label" for="${id}">${escapeHTML(field.label)}</label><input class="admin-input !p-2" id="${id}" name="${escapeHTML(field.name)}" type="file" accept="${accept}" ${field.required && !currentPath ? 'required' : ''}><input type="hidden" name="${escapeHTML(field.name)}__existing" value="${escapeHTML(currentPath)}">${field.help ? `<span class="admin-help">${escapeHTML(field.help)}</span>` : '<span class="admin-help">Format gambar atau PDF sesuai jenis kolom.</span>'}${currentUrl ? `<a class="file-preview" href="${escapeHTML(currentUrl)}" target="_blank" rel="noopener noreferrer"><i class="fa-solid ${field.type === 'file-image' ? 'fa-image' : 'fa-file-pdf'} text-sky-300"></i><span class="min-w-0 flex-1">File saat ini: ${escapeHTML(currentPath.split('/').pop())}</span><i class="fa-solid fa-arrow-up-right-from-square"></i></a>` : ''}</div>`;
  }
  const isTextarea = field.type === 'textarea';
  const required = field.required && !value ? 'required' : '';
  const placeholder = field.placeholder ? `placeholder="${escapeHTML(field.placeholder)}"` : '';
  const control = isTextarea
    ? `<textarea class="admin-input" id="${id}" name="${escapeHTML(field.name)}" rows="${field.rows || 3}" ${required} ${placeholder}>${escapeHTML(value)}</textarea>`
    : `<input class="admin-input" id="${id}" name="${escapeHTML(field.name)}" type="${escapeHTML(field.type)}" value="${escapeHTML(value)}" ${required} ${placeholder} ${field.type === 'number' ? 'step="1"' : ''}>`;
  return `<div class="admin-field"><label class="admin-label" for="${id}">${escapeHTML(field.label)}${field.required ? ' *' : ''}</label>${control}${field.help ? `<span class="admin-help">${escapeHTML(field.help)}</span>` : ''}</div>`;
}

function renderForm(module, record = null, isProfile = false) {
  const fields = module.fields;
  const heading = isProfile ? 'Pengaturan profil utama' : record ? `Edit ${module.singular}` : `Tambah ${module.singular}`;
  return `
    <section id="editor-panel" class="glass mb-7 rounded-2xl p-5 md:p-6">
      <div class="mb-5 flex flex-wrap items-start justify-between gap-3"><div><p class="section-kicker">CONTENT EDITOR</p><h2 class="mt-2 text-lg font-bold text-white">${escapeHTML(heading)}</h2><p class="mt-1 text-xs text-slate-500">Kolom bertanda * wajib diisi.</p></div>${!isProfile ? '<button id="close-editor" type="button" class="cyber-button secondary !px-3 !py-2"><i class="fa-solid fa-xmark"></i> Tutup</button>' : ''}</div>
      <form id="record-form" class="space-y-5" novalidate>
        <div class="grid gap-4 md:grid-cols-2">${fields.map((field) => renderField(field, record || {})).join('')}</div>
        <div class="flex flex-wrap gap-3 border-t border-white/10 pt-5"><button id="save-record-button" type="submit" class="cyber-button"><i class="fa-solid fa-floppy-disk"></i> Simpan ${isProfile ? 'Profil' : 'Data'}</button>${!isProfile ? '<button id="cancel-editor" type="button" class="cyber-button secondary">Batal</button>' : ''}</div>
      </form>
    </section>`;
}

function recordTitle(module, record) {
  return record[module.primaryField] || 'Tanpa judul';
}

function recordSubtitle(record) {
  return record.company || record.organization || record.issuer || record.institution || record.category || record.role || '';
}

function renderRecordCard(module, record) {
  const status = record.is_published
    ? '<span class="status-pill status-published">PUBLISHED</span>'
    : '<span class="status-pill status-draft">DRAFT</span>';
  const subtitle = recordSubtitle(record);
  const period = record.start_date || record.end_date
    ? formatDateRange(record.start_date, record.end_date, record.is_current)
    : record.achievement_date || record.issue_date || record.publication_date || record.taken_at || '';
  const media = record.image_path || record.file_path;
  return `<article class="glass flex flex-col gap-4 rounded-2xl p-4 sm:flex-row sm:items-center"><div class="min-w-0 flex-1"><div class="flex flex-wrap items-center gap-2">${status}${record.sort_order !== undefined ? `<span class="font-mono text-[10px] text-slate-600">ORDER ${record.sort_order}</span>` : ''}</div><h3 class="mt-2 break-words font-semibold text-white">${escapeHTML(recordTitle(module, record))}</h3>${subtitle ? `<p class="mt-1 text-sm text-slate-400">${escapeHTML(subtitle)}</p>` : ''}${period ? `<p class="mt-1 font-mono text-xs text-slate-500">${escapeHTML(period)}</p>` : ''}${media ? '<p class="mt-2 text-[11px] text-sky-300"><i class="fa-solid fa-paperclip mr-1"></i>Memiliki file</p>' : ''}</div><div class="flex flex-wrap gap-2"><button class="cyber-button secondary !px-3 !py-2" data-action="edit" data-id="${escapeHTML(record.id)}"><i class="fa-solid fa-pen"></i>Edit</button><button class="cyber-button secondary !px-3 !py-2" data-action="toggle" data-id="${escapeHTML(record.id)}" data-published="${record.is_published ? 'true' : 'false'}"><i class="fa-solid ${record.is_published ? 'fa-eye-slash' : 'fa-eye'}"></i>${record.is_published ? 'Draft' : 'Publish'}</button><button class="cyber-button danger !px-3 !py-2" data-action="delete" data-id="${escapeHTML(record.id)}"><i class="fa-solid fa-trash"></i></button></div></article>`;
}

async function fetchModuleRows(key) {
  const module = MODULES[key];
  const { data, error } = await supabase.from(module.table).select('*').order('sort_order', { ascending: true }).order('created_at', { ascending: false });
  if (error) throw error;
  return data || [];
}

async function renderModulePage(key) {
  const module = MODULES[key];
  contentRoot.innerHTML = '<div class="glass rounded-2xl p-8 text-center text-slate-400"><i class="fa-solid fa-spinner fa-spin mr-2"></i>Memuat data...</div>';
  try {
    const rows = await fetchModuleRows(key);
    contentRoot.innerHTML = `
      <div class="mb-5 flex flex-wrap items-center justify-between gap-3"><div><p class="font-mono text-xs text-slate-500">${rows.length} ENTRI TERSIMPAN</p><p class="mt-1 text-sm text-slate-400">Data yang disimpan sebagai draft tidak tampil pada website publik.</p></div><button id="add-record" type="button" class="cyber-button"><i class="fa-solid fa-plus"></i> Tambah ${escapeHTML(module.singular)}</button></div>
      <div id="editor-slot"></div>
      <div id="record-list" class="space-y-3">${rows.length ? rows.map((row) => renderRecordCard(module, row)).join('') : '<div class="empty-state"><i class="fa-regular fa-folder-open"></i><p class="font-semibold text-slate-300">Belum ada data.</p><p class="mt-2 text-sm">Mulai dari tombol Tambah di atas. Semua data awal memang dikosongkan.</p></div>'}</div>`;
    $('#add-record')?.addEventListener('click', () => openEditor(key, null));
    $('#record-list')?.addEventListener('click', (event) => handleRecordAction(event, key));
  } catch (error) {
    contentRoot.innerHTML = `<div class="empty-state"><i class="fa-solid fa-triangle-exclamation"></i><p class="font-semibold text-rose-200">Gagal memuat modul.</p><p class="mt-2 text-sm">${escapeHTML(error.message)}</p></div>`;
  }
}

function openEditor(key, record) {
  const module = MODULES[key];
  editingRecord = record;
  $('#editor-slot').innerHTML = renderForm(module, record);
  $('#record-form').addEventListener('submit', (event) => saveRecord(event, key));
  $('#close-editor')?.addEventListener('click', () => { $('#editor-slot').innerHTML = ''; editingRecord = null; });
  $('#cancel-editor')?.addEventListener('click', () => { $('#editor-slot').innerHTML = ''; editingRecord = null; });
  $('#editor-panel').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function openProfileForm(profile) {
  contentRoot.innerHTML = renderForm(PROFILE_MODULE, profile || {}, true) + `
    <div class="glass rounded-2xl p-5"><p class="font-mono text-xs text-sky-300">CATATAN</p><p class="mt-2 text-sm leading-6 text-slate-400">Profil utama adalah satu record khusus. File foto dan CV disimpan di Supabase Storage. Simpan profil untuk memperbarui website publik.</p></div>`;
  $('#record-form').addEventListener('submit', (event) => saveProfile(event, profile || {}));
}

async function renderProfileEditor() {
  contentRoot.innerHTML = '<div class="glass rounded-2xl p-8 text-center text-slate-400"><i class="fa-solid fa-spinner fa-spin mr-2"></i>Memuat profil...</div>';
  try {
    const { data, error } = await supabase.from('site_profile').select('*').eq('id', 1).maybeSingle();
    if (error) throw error;
    openProfileForm(data || { id: 1 });
  } catch (error) {
    contentRoot.innerHTML = `<div class="empty-state"><i class="fa-solid fa-triangle-exclamation"></i><p class="font-semibold text-rose-200">Gagal membaca profil.</p><p class="mt-2 text-sm">${escapeHTML(error.message)}</p></div>`;
  }
}

function readFormPayload(form, fields) {
  const payload = {};
  for (const field of fields) {
    if (field.type.startsWith('file-')) continue;
    const input = form.elements.namedItem(field.name);
    if (!input) continue;
    if (field.type === 'checkbox') payload[field.name] = input.checked;
    else if (field.type === 'number') payload[field.name] = input.value === '' ? 0 : Number(input.value);
    else payload[field.name] = input.value.trim() || null;
  }
  return payload;
}

async function uploadFormFiles(form, fields, oldRecord, folder) {
  const payload = {};
  const newPaths = [];
  const oldPaths = [];
  try {
    for (const field of fields.filter((item) => item.type.startsWith('file-'))) {
      const input = form.elements.namedItem(field.name);
      const file = input?.files?.[0];
      const oldPath = oldRecord?.[field.name] || null;
      if (!file) {
        payload[field.name] = oldPath;
        continue;
      }
      if (field.type === 'file-image' && !file.type.startsWith('image/')) throw new Error(`${field.label}: pilih file gambar.`);
      if (field.type === 'file-pdf' && file.type !== 'application/pdf') throw new Error(`${field.label}: pilih file PDF.`);
      if (field.type === 'file-image' && file.size > 8 * 1024 * 1024) throw new Error(`${field.label}: ukuran gambar maksimal 8 MB.`);
      const path = await uploadPortfolioFile(file, folder);
      payload[field.name] = path;
      newPaths.push(path);
      if (oldPath && oldPath !== path) oldPaths.push(oldPath);
    }
    return { payload, newPaths, oldPaths };
  } catch (error) {
    if (newPaths.length) await removePortfolioFiles(newPaths).catch(() => {});
    throw error;
  }
}

async function saveRecord(event, key) {
  event.preventDefault();
  const form = event.currentTarget;
  if (!form.reportValidity()) return;
  const module = MODULES[key];
  const button = $('#save-record-button');
  setButtonBusy(button, true, 'Menyimpan...');
  let uploaded = [];
  let oldFiles = [];
  try {
    const payload = readFormPayload(form, module.fields);
    const uploads = await uploadFormFiles(form, module.fields, editingRecord, module.table);
    Object.assign(payload, uploads.payload);
    uploaded = uploads.newPaths;
    oldFiles = uploads.oldPaths;
    if (editingRecord?.id) {
      const { error } = await supabase.from(module.table).update(payload).eq('id', editingRecord.id);
      if (error) throw error;
    } else {
      const { error } = await supabase.from(module.table).insert(payload);
      if (error) throw error;
    }
    if (oldFiles.length) await removePortfolioFiles(oldFiles).catch((error) => console.warn('File lama belum terhapus:', error));
    showToast(`${module.singular} berhasil disimpan ke database.`);
    editingRecord = null;
    await renderModulePage(key);
  } catch (error) {
    if (uploaded.length) await removePortfolioFiles(uploaded).catch(() => {});
    showToast(`Gagal menyimpan: ${error.message}`, true);
  } finally {
    setButtonBusy(button, false);
  }
}

async function saveProfile(event, oldProfile) {
  event.preventDefault();
  const form = event.currentTarget;
  if (!form.reportValidity()) return;
  const button = $('#save-record-button');
  setButtonBusy(button, true, 'Menyimpan...');
  let uploaded = [];
  let oldFiles = [];
  try {
    const payload = readFormPayload(form, PROFILE_MODULE.fields);
    const uploads = await uploadFormFiles(form, PROFILE_MODULE.fields, oldProfile, 'profile');
    Object.assign(payload, uploads.payload);
    uploaded = uploads.newPaths;
    oldFiles = uploads.oldPaths;
    const { error } = await supabase.from('site_profile').upsert({ id: 1, ...payload }, { onConflict: 'id' });
    if (error) throw error;
    if (oldFiles.length) await removePortfolioFiles(oldFiles).catch((error) => console.warn('File profil lama belum terhapus:', error));
    showToast('Profil website berhasil diperbarui.');
    await renderProfileEditor();
  } catch (error) {
    if (uploaded.length) await removePortfolioFiles(uploaded).catch(() => {});
    showToast(`Gagal menyimpan profil: ${error.message}`, true);
  } finally {
    setButtonBusy(button, false);
  }
}

async function handleRecordAction(event, key) {
  const button = event.target.closest('button[data-action]');
  if (!button) return;
  const id = button.dataset.id;
  const action = button.dataset.action;
  const module = MODULES[key];
  if (action === 'edit') {
    try {
      const { data, error } = await supabase.from(module.table).select('*').eq('id', id).single();
      if (error) throw error;
      openEditor(key, data);
    } catch (error) { showToast(`Gagal membuka data: ${error.message}`, true); }
    return;
  }
  if (action === 'toggle') {
    const nextPublished = button.dataset.published !== 'true';
    button.disabled = true;
    const { error } = await supabase.from(module.table).update({ is_published: nextPublished }).eq('id', id);
    if (error) showToast(`Gagal mengubah status: ${error.message}`, true);
    else showToast(nextPublished ? 'Konten dipublikasikan.' : 'Konten dipindahkan ke draft.');
    await renderModulePage(key);
    return;
  }
  if (action === 'delete') {
    if (!window.confirm(`Hapus data ini dari modul ${module.label}? Tindakan ini tidak dapat dibatalkan.`)) return;
    button.disabled = true;
    try {
      const { data: record, error: readError } = await supabase.from(module.table).select('*').eq('id', id).single();
      if (readError) throw readError;
      const { error } = await supabase.from(module.table).delete().eq('id', id);
      if (error) throw error;
      const paths = [record.image_path, record.file_path].filter(Boolean);
      if (paths.length) await removePortfolioFiles(paths).catch((fileError) => console.warn('File terkait belum terhapus:', fileError));
      showToast('Data berhasil dihapus.');
      await renderModulePage(key);
    } catch (error) { showToast(`Gagal menghapus: ${error.message}`, true); }
  }
}

async function handleLogin(event) {
  event.preventDefault();
  clearLoginError();
  if (!supabase) {
    showLoginError('Supabase belum dikonfigurasi. Isi environment variables terlebih dahulu.');
    return;
  }
  const form = event.currentTarget;
  const button = $('#login-button');
  setButtonBusy(button, true, 'Memeriksa akun...');
  try {
    const email = form.elements.email.value.trim();
    const password = form.elements.password.value;
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    const allowed = await verifyAdmin(data.user);
    if (!allowed) {
      await supabase.auth.signOut();
      throw new Error('Akun berhasil login, tetapi belum terdaftar sebagai admin. Tambahkan UUID akun ke tabel portfolio_admins melalui SQL Editor.');
    }
    showAdmin(data.user);
  } catch (error) {
    showLoginError(error.message || 'Login gagal. Periksa email dan password.');
  } finally {
    setButtonBusy(button, false);
  }
}

async function bootstrap() {
  let restoredAdminSession = false;
  if (!isSupabaseConfigured || !supabase) {
    const warning = $('#login-config-warning');
    warning.textContent = 'Supabase belum dikonfigurasi. Ikuti PANDUAN-SETUP-LENGKAP.md, lalu isi SUPABASE_URL dan SUPABASE_PUBLISHABLE_KEY.';
    warning.classList.remove('hidden');
  } else {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        const allowed = await verifyAdmin(session.user);
        if (allowed) {
          showAdmin(session.user);
          restoredAdminSession = true;
        } else {
          await supabase.auth.signOut();
          showLoginError('Akun ini belum terdaftar sebagai admin.');
        }
      }
    } catch (error) {
      showLoginError(error.message);
    }
    supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_OUT' || !session) showLogin();
    });
  }
  if (!restoredAdminSession) showLogin();
}

$('#login-form').addEventListener('submit', handleLogin);
$('#logout-button').addEventListener('click', async () => {
  if (!supabase) return;
  const { error } = await supabase.auth.signOut();
  if (error) showToast(`Gagal keluar: ${error.message}`, true);
  else { showLogin(); showToast('Kamu sudah keluar dari dashboard.'); }
});
$('#admin-navigation').addEventListener('click', (event) => {
  const button = event.target.closest('[data-nav]');
  if (button) navigate(button.dataset.nav);
});
contentRoot.addEventListener('click', (event) => {
  const button = event.target.closest('[data-quick-nav]');
  if (button) navigate(button.dataset.quickNav);
});
$('#open-sidebar').addEventListener('click', () => {
  $('#admin-sidebar').classList.add('open');
  $('#sidebar-backdrop').classList.remove('hidden');
});
function closeSidebar() {
  $('#admin-sidebar').classList.remove('open');
  $('#sidebar-backdrop').classList.add('hidden');
}
$('#close-sidebar').addEventListener('click', closeSidebar);
$('#sidebar-backdrop').addEventListener('click', closeSidebar);

bootstrap();
