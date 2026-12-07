import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.119.0/+esm';

export const STORAGE_BUCKET = 'portfolio-assets';
const runtimeConfig = window.__PORTFOLIO_CONFIG__ || {};
const supabaseUrl = String(runtimeConfig.supabaseUrl || '').trim();
const publishableKey = String(runtimeConfig.supabasePublishableKey || '').trim();

export const isSupabaseConfigured = Boolean(supabaseUrl && publishableKey);
export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, publishableKey, {
      auth: {
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: true
      },
      global: {
        headers: { 'X-Client-Info': 'portofolio-bento/1.0.0' }
      }
    })
  : null;

export function getPublicAssetUrl(path) {
  if (!path || !supabase) return '';
  if (/^https?:\/\//i.test(path)) return path;
  return supabase.storage.from(STORAGE_BUCKET).getPublicUrl(path).data.publicUrl;
}

export async function uploadPortfolioFile(file, folder) {
  if (!supabase) throw new Error('Supabase belum dikonfigurasi.');
  if (!(file instanceof File)) throw new Error('File tidak valid.');

  const isImage = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(file.type);
  const isPdf = file.type === 'application/pdf';
  if (!isImage && !isPdf) throw new Error('Format file tidak didukung. Gunakan JPG, PNG, WebP, GIF, atau PDF.');
  if (file.size > 10 * 1024 * 1024) throw new Error('Ukuran file melebihi batas 10 MB.');

  const safeName = file.name
    .normalize('NFKD')
    .replace(/[^a-zA-Z0-9._-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 80) || 'upload';
  const path = `${folder}/${crypto.randomUUID()}-${safeName}`;
  const { error } = await supabase.storage.from(STORAGE_BUCKET).upload(path, file, {
    cacheControl: '3600',
    contentType: file.type,
    upsert: false
  });
  if (error) throw error;
  return path;
}

export async function removePortfolioFiles(paths = []) {
  const validPaths = paths.filter((path) => typeof path === 'string' && path && !/^https?:\/\//i.test(path));
  if (!supabase || validPaths.length === 0) return;
  const { error } = await supabase.storage.from(STORAGE_BUCKET).remove(validPaths);
  if (error) throw error;
}
