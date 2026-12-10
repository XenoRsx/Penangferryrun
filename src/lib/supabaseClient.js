import { createClient } from '@supabase/supabase-js';

// 1. Project URL Supabase — TANPA laluan /rest/v1/ (createClient tambah sendiri)
const DEFAULT_SUPABASE_URL = 'https://sfwrpuuqaijoscujhywb.supabase.co';

// 2. Kunci Publishable rasmi anda sudah dimasukkan siap-siap di sini:
const DEFAULT_SUPABASE_KEY = 'sb_publishable_rv1Bq6i1KpVNycyHcf4nfA_jKTgxzx5';

const rawUrl = String(import.meta.env.VITE_SUPABASE_URL || DEFAULT_SUPABASE_URL || '').trim();
const supabaseAnonKey = String(
  import.meta.env.VITE_SUPABASE_ANON_KEY || DEFAULT_SUPABASE_KEY || ''
).trim();

/**
 * Buang "/rest/v1/" dan trailing slash — dua kesilapan biasa bila copy URL dari dashboard.
 * Contoh: "https://xyz.supabase.co/rest/v1/" -> "https://xyz.supabase.co"
 */
export const SUPABASE_URL = rawUrl
  .replace(/\/+$/, '')
  .replace(/\/rest\/v1$/i, '');

const isPlaceholderUrl =
  !SUPABASE_URL || /YOUR[-_]?PROJECT|example\.com|contoh/i.test(SUPABASE_URL);

export const supabase =
  !isPlaceholderUrl && SUPABASE_URL.startsWith('https://') && supabaseAnonKey
    ? createClient(SUPABASE_URL, supabaseAnonKey)
    : null;

if (!supabase) {
  console.warn(
    '[Supabase] Client tidak dikonfigurasi (URL/kunci tidak sah) — data hanya disimpan dalam localStorage.'
  );
}

export const isSupabaseConfigured = () => Boolean(supabase);
