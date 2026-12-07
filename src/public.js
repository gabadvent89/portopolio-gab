import { isSupabaseConfigured, supabase, getPublicAssetUrl } from './supabase.js';
import { initializeAuthActivation } from './auth-activation.js';
import { getAuthFlowRequest } from './auth-flow.js';
import { escapeHTML as esc, safeExternalUrl, splitLines, formatDate, formatDateRange } from './utils.js';

const $ = (id) => document.getElementById(id);
const asset = (path) => safeExternalUrl(getPublicAssetUrl(path));

const link = (url, label) => url ? `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label)}</a>` : '';
const links = (...items) => items.join('') ? `<div class="links">${items.join('')}</div>` : '';
const img = (path, alt, cls = 'cover') => asset(path) ? `<img class="${cls}" src="${esc(asset(path))}" alt="${esc(alt)}" loading="lazy">` : '';
const line = (value, cls = 'mute') => value ? `<p class="${cls}">${esc(value)}</p>` : '';
const joined = (...values) => values.filter(Boolean).join(' · ');
const bullets = (value) => splitLines(value).length ? `<ul>${splitLines(value).map((v) => `<li>${esc(v)}</li>`).join('')}</ul>` : '';
const row = (when, body) => `<article class="row"><div class="when">${esc(when)}</div><div>${body}</div></article>`;
const card = (body) => `<article class="card">${body}</article>`;

// Setiap fungsi mengubah satu baris database menjadi satu kartu di halaman.
const views = {
  education: (i) => row(formatDateRange(i.start_date, i.end_date),
    `<h3>${esc(i.institution)}</h3>${line(joined(i.degree, i.field_of_study, i.grade), 'sub')}${line(i.location)}${line(i.description, 'text')}`),
  experiences: (i) => row(formatDateRange(i.start_date, i.end_date, i.is_current),
    `${img(i.image_path, i.company, 'logo-img')}<h3>${esc(i.position)}</h3>${line(i.company, 'sub')}${line(joined(i.employment_type, i.location))}${line(i.description, 'text')}${bullets(i.highlights)}`),
  organizations: (i) => row(formatDateRange(i.start_date, i.end_date, i.is_current),
    `${img(i.image_path, i.organization, 'logo-img')}<h3>${esc(i.organization)}</h3>${line(i.role, 'sub')}${line(i.location)}${line(i.description, 'text')}${bullets(i.highlights)}`),
  achievements: (i) => card(`${img(i.image_path, i.title)}<h3>${esc(i.title)}</h3>${line(joined(i.issuer, i.category, formatDate(i.achievement_date)))}${line(i.description, 'text')}${links(link(safeExternalUrl(i.credential_url), 'Verifikasi'), link(asset(i.file_path), 'Bukti PDF'))}`),
  certifications: (i) => card(`${img(i.image_path, i.title)}<h3>${esc(i.title)}</h3>${line(joined(i.issuer, formatDate(i.issue_date)))}${line(i.expiry_date && `Berlaku hingga ${formatDate(i.expiry_date)}`)}${line(i.credential_id && `ID: ${i.credential_id}`)}${line(i.description, 'text')}${links(link(safeExternalUrl(i.credential_url), 'Verifikasi'), link(asset(i.file_path), 'Lihat sertifikat'))}`),
  projects: (i) => card(`${img(i.image_path, i.title)}<h3>${esc(i.title)}</h3>${line(joined(i.category, i.role), 'sub')}${line(i.description, 'text')}${i.tools ? `<div class="tags">${splitLines(i.tools).map((t) => `<span>${esc(t)}</span>`).join('')}</div>` : ''}${links(link(safeExternalUrl(i.project_url), 'Lihat proyek'), link(safeExternalUrl(i.repository_url), 'Repository'), link(asset(i.file_path), 'Dokumen'))}`),
  publications: (i) => row(formatDate(i.publication_date),
    `<h3>${esc(i.title)}</h3>${line(i.authors, 'sub')}${line(joined(i.publication_name, i.publication_type))}${line(i.abstract, 'text')}${links(link(safeExternalUrl(i.doi_url), 'DOI'), link(safeExternalUrl(i.publication_url), 'Buka publikasi'), link(asset(i.file_path), 'Unduh PDF'))}`),
  gallery: (i) => `<figure>${img(i.image_path, i.title)}<figcaption><strong>${esc(i.title)}</strong>${line(i.caption)}</figcaption></figure>`
};

function renderSkills(items) {
  const groups = new Map();
  for (const item of items) {
    const key = item.category || 'Lainnya';
    groups.set(key, [...(groups.get(key) || []), item]);
  }
  return [...groups].map(([name, list]) => `<div class="group"><h3>${esc(name)}</h3><div class="tags">${list.map((s) => `<span>${s.icon ? `<i class="fa-solid ${esc(s.icon)}"></i> ` : ''}${esc(joined(s.name, s.level))}</span>`).join('')}</div></div>`).join('');
}

const tables = ['education', 'experiences', 'organizations', 'achievements', 'certifications', 'projects', 'skills', 'publications', 'gallery'];

function renderProfile(p) {
  const name = p.full_name?.trim();
  document.title = name ? `${name} | Portofolio` : 'Portofolio';
  $('hero-name').textContent = name ? `Halo, saya ${name}.` : 'Halo.';
  $('logo').textContent = $('footer-name').textContent = name || 'Portofolio';
  $('hero-headline').textContent = p.headline || '';
  $('hero-tagline').textContent = p.tagline || '';
  $('about-text').textContent = p.about || 'Profil belum diisi.';
  // Kolom "teks berjalan" dari dashboard tampil di kotak kuning.
  $('status').textContent = p.marquee_text?.trim() || 'Selamat datang';

  const photo = asset(p.profile_image_path);
  if (photo) $('photo').src = photo;
  $('photo').hidden = !photo;
  $('photo-empty').hidden = Boolean(photo);

  const cv = asset(p.resume_path);
  if (cv) Object.assign($('resume'), { href: cv, target: '_blank', rel: 'noopener noreferrer' });
  $('resume').hidden = !cv;

  $('meta').innerHTML = p.location ? `<span>${esc(p.location)}</span>` : '';

  const button = (url, label) => url ? `<a class="btn" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${label}</a>` : '';
  const wa = String(p.whatsapp || '').replace(/\D/g, '');
  const phone = String(p.phone || '').replace(/[^+0-9]/g, '');
  $('contact-links').innerHTML = [
    button(p.email && safeExternalUrl(`mailto:${p.email}`), 'Email'),
    button(wa && `https://wa.me/${wa}`, 'WhatsApp'),
    button(phone && `tel:${phone}`, 'Telepon'),
    button(safeExternalUrl(p.linkedin_url), 'LinkedIn'),
    button(safeExternalUrl(p.github_url), 'GitHub'),
    button(safeExternalUrl(p.instagram_url), 'Instagram'),
    button(safeExternalUrl(p.website_url), 'Website')
  ].join('') || '<p>Kontak belum diisi.</p>';
}

function showNotice(message) {
  $('notice').textContent = message;
  $('notice').hidden = false;
}

async function loadPortfolio() {
  if (!isSupabaseConfigured || !supabase) {
    showNotice('Supabase belum terhubung. Isi SUPABASE_URL dan SUPABASE_PUBLISHABLE_KEY, lalu deploy ulang.');
    renderProfile({});
    for (const table of tables) $(`${table}-list`).innerHTML = '<p class="mute">Belum ada data.</p>';
    return;
  }
  const [profile, ...results] = await Promise.all([
    supabase.from('site_profile').select('*').eq('id', 1).maybeSingle(),
    ...tables.map((table) => supabase.from(table).select('*').eq('is_published', true).order('sort_order', { ascending: true }).order('created_at', { ascending: false }))
  ]);
  if (profile.error) showNotice(`Gagal membaca profil: ${profile.error.message}`);
  else renderProfile(profile.data || {});

  results.forEach(({ data, error }, index) => {
    const table = tables[index];
    const html = error ? '' : table === 'skills' ? renderSkills(data || []) : (data || []).map(views[table]).join('');
    $(`${table}-list`).innerHTML = html || `<p class="mute">${error ? `Gagal memuat: ${esc(error.message)}` : 'Belum ada data.'}</p>`;
  });
}

function subscribeToChanges() {
  if (!supabase) return;
  let timer;
  const channel = supabase.channel('portfolio-public-content');
  for (const table of ['site_profile', ...tables]) {
    channel.on('postgres_changes', { event: '*', schema: 'public', table }, () => {
      clearTimeout(timer);
      timer = setTimeout(loadPortfolio, 250);
    });
  }
  channel.subscribe();
}

// Halaman aktivasi undangan memakai gaya dashboard, jadi dimuat hanya saat dibutuhkan.
function loadActivationStyles() {
  if (getAuthFlowRequest({ search: location.search, hash: location.hash }).mode === 'none') return;
  const css = Object.assign(document.createElement('link'), { rel: 'stylesheet', href: '/admin.css' });
  const tailwind = Object.assign(document.createElement('script'), { src: 'https://cdn.tailwindcss.com' });
  document.head.append(css, tailwind);
}

$('year').textContent = new Date().getFullYear();
$('theme-toggle').addEventListener('click', () => {
  const root = document.documentElement;
  const dark = root.dataset.theme ? root.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
  root.dataset.theme = dark ? 'light' : 'dark';
});
loadActivationStyles();
initializeAuthActivation().then((handled) => {
  if (handled) return;
  return loadPortfolio().then(subscribeToChanges);
}).catch((error) => {
  showNotice(`Terjadi kesalahan saat memuat website: ${error.message}`);
  console.error(error);
});
