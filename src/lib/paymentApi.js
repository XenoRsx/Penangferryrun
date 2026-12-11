// URL backend Stripe (server.js).
// Keutamaan: VITE_API_URL → host semasa (telefon/LAN) → backend Render produksi.
const RAW_API_BASE = import.meta.env.VITE_API_URL;

const stripSlash = (value) => String(value || '').trim().replace(/\/+$/, '');

const isPrivateHost = (hostname) =>
  hostname === 'localhost' ||
  hostname === '127.0.0.1' ||
  hostname === '[::1]' ||
  /^10\./.test(hostname) ||
  /^192\.168\./.test(hostname) ||
  /^172\.(1[6-9]|2\d|3[01])\./.test(hostname) ||
  hostname.endsWith('.local');

export const PRODUCTION_API_BASE = 'https://penangferryrun.onrender.com';

/**
 * Tentukan URL backend secara automatik.
 * - Dev di desktop:          http://localhost:3000
 * - Dev di telefon/LAN:      http://<ip-mesin-dev>:3000 (bukan localhost telefon!)
 * - Build produksi tanpa env: backend Render rasmi
 */
export function resolveApiBaseUrl() {
  const pageLocation = typeof window !== 'undefined' ? window.location : null;
  const pageHost = pageLocation?.hostname || '';
  const configured = stripSlash(RAW_API_BASE);

  if (configured) {
    try {
      const url = new URL(configured);
      const isLoopback =
        url.hostname === 'localhost' || url.hostname === '127.0.0.1' || url.hostname === '[::1]';
      const pageIsLoopback =
        !pageHost || pageHost === 'localhost' || pageHost === '127.0.0.1' || pageHost === '[::1]';

      // Dev: .env menetapkan http://localhost:3000. Bila site dibuka dari telefon/LAN
      // (cth. http://192.168.1.5:5173), localhost merujuk telefon itu sendiri —
      // jadi tukar host kepada mesin dev yang sedang buka halaman ini.
      if (isLoopback && !pageIsLoopback) {
        if (isPrivateHost(pageHost)) {
          const port = url.port || (url.protocol === 'https:' ? '443' : '3000');
          return `${url.protocol}//${pageHost}:${port}`;
        }
        // Dibuka pada domain awam tetapi env masih localhost (build dev) → backend produksi
        return PRODUCTION_API_BASE;
      }

      // Halaman https + backend http = mixed content (disekat pelayar, terutama mudah alih)
      if (pageLocation?.protocol === 'https:' && url.protocol === 'http:' && !isLoopback) {
        console.warn(
          '[Stripe] VITE_API_URL guna http pada halaman https — pelayar mudah alih akan menyekat permintaan ini. Guna URL https.'
        );
      }
    } catch {
      // VITE_API_URL bukan URL penuh — guna nilai seperti yang diberi
    }
    return configured;
  }

  if (!pageLocation) return PRODUCTION_API_BASE;

  const { protocol, hostname } = pageLocation;

  if (hostname === 'localhost' || hostname === '127.0.0.1') {
    return 'http://localhost:3000';
  }

  if (isPrivateHost(hostname)) {
    return `${protocol === 'https:' ? 'https:' : 'http:'}//${hostname}:3000`;
  }

  return PRODUCTION_API_BASE;
}

export const API_BASE_URL = resolveApiBaseUrl();

const REQUEST_TIMEOUT_MS = 30000; // Render free tier cold start boleh ~50s

async function postCheckoutSession(payload) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const res = await fetch(`${API_BASE_URL}/api/create-checkout-session`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    const data = await res.json().catch(() => ({}));

    if (!res.ok || !data.url) {
      const error = new Error(
        data.error ||
          (res.status === 503
            ? 'Backend Stripe belum dikonfigurasi (STRIPE_SECRET_KEY tiada di server).'
            : `Stripe backend gagal (HTTP ${res.status})`)
      );
      error.status = res.status;
      throw error;
    }

    return data;
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Cipta Stripe Checkout Session melalui backend.
 * Satu retry untuk kes backend tidur (Render free tier) / rangkaian mudah alih lambat.
 * @returns {Promise<{ url: string, sessionId: string }>}
 */
export async function createCheckoutSession({
  orderId,
  email,
  amountRM,
  itemName,
  metadata = {},
}) {
  const payload = { orderId, email, amountRM, itemName, metadata };

  let lastError;
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      return await postCheckoutSession(payload);
    } catch (err) {
      lastError = err;
      // 4xx = isu konfigurasi/parameter, tiada guna ulang
      if (err.status && err.status < 500) throw err;
      if (attempt === 0) await new Promise((resolve) => setTimeout(resolve, 1500));
    }
  }

  throw lastError;
}

/** Mesej mesra pengguna bila Stripe tidak dapat dihubungi. */
export function describeCheckoutError(err) {
  if (err?.name === 'AbortError') {
    return 'Stripe ambil masa terlalu lama untuk dihubungi (server mungkin tidur). Sila cuba lagi.';
  }
  if (err?.message) return err.message;
  return 'Stripe tidak dapat dihubungi dari peranti ini.';
}
