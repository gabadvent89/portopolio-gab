import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = path.join(root, 'dist');
const publicFiles = ['index.html', 'admin', 'src', 'styles.css', 'admin.css'];

function validateUrl(value) {
  if (!value) return '';
  try {
    const url = new URL(value);
    if (url.protocol !== 'https:') throw new Error('SUPABASE_URL harus menggunakan HTTPS.');
    return url.toString().replace(/\/$/, '');
  } catch (error) {
    throw new Error(`SUPABASE_URL tidak valid: ${error.message}`);
  }
}

function parseEnv(source) {
  const values = {};
  for (const line of source.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const separator = trimmed.indexOf('=');
    if (separator < 1) continue;
    const key = trimmed.slice(0, separator).trim();
    let value = trimmed.slice(separator + 1).trim();
    if ((value.startsWith('\"') && value.endsWith('\"')) || (value.startsWith("'") && value.endsWith("'"))) value = value.slice(1, -1);
    values[key] = value;
  }
  return values;
}

let localEnv = {};
try { localEnv = parseEnv(await readFile(path.join(root, '.env.local'), 'utf8')); } catch { /* optional on Vercel */ }
const supabaseUrl = validateUrl(process.env.SUPABASE_URL || localEnv.SUPABASE_URL || '');
const publishableKey = String(process.env.SUPABASE_PUBLISHABLE_KEY || localEnv.SUPABASE_PUBLISHABLE_KEY || '').trim();

await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });
for (const item of publicFiles) {
  await cp(path.join(root, item), path.join(out, item), { recursive: true });
}

const runtimeConfig = `// Generated during build. Only the Supabase publishable key belongs here.\nwindow.__PORTFOLIO_CONFIG__ = Object.freeze(${JSON.stringify({
  supabaseUrl,
  supabasePublishableKey: publishableKey
}, null, 2)});\n`;
await writeFile(path.join(out, 'runtime-config.js'), runtimeConfig, 'utf8');

if (!supabaseUrl || !publishableKey) {
  console.warn('WARNING: Supabase environment variables are missing. The site will build, but data features will remain disconnected until configured.');
} else {
  console.log('Supabase public runtime configuration generated.');
}
console.log(`Static website built successfully: ${out}`);
