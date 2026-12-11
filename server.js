import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import Stripe from 'stripe';

// ============================================================================
// KONFIGURASI
// ============================================================================
const PORT = Number(process.env.PORT || 3000);
const STRIPE_SECRET_KEY = String(process.env.STRIPE_SECRET_KEY || '').trim();
const STRIPE_WEBHOOK_SECRET = String(process.env.STRIPE_WEBHOOK_SECRET || '').trim();

const stripSlash = (value) => String(value || '').trim().replace(/\/+$/, '');
const FRONTEND_URL = stripSlash(process.env.FRONTEND_URL || 'http://localhost:5173');

// FRONTEND_URL + ALLOWED_ORIGINS (pisah dengan koma). Sokong wildcard, cth. https://*.pages.dev
const ALLOWED_ORIGINS = [
  ...new Set(
    [FRONTEND_URL, ...String(process.env.ALLOWED_ORIGINS || '').split(',')]
      .map(stripSlash)
      .filter(Boolean)
  ),
];

// Mod ketat (opt-in). Lalai: endpoint checkout ini awam (tiada cookie/sesi),
// jadi origin lain dibenarkan supaya telefon/LAN/pratonton Pages tidak gagal.
const CORS_STRICT = String(process.env.CORS_STRICT || '').toLowerCase() === 'true';

const toOriginRegExp = (pattern) =>
  new RegExp(
    '^' +
      pattern
        .replace(/[.+?^${}()|[\]\\]/g, '\\$&')
        .replace(/\*/g, '.*') +
      '$'
  );

const ORIGIN_PATTERNS = ALLOWED_ORIGINS.filter((o) => o.includes('*')).map(toOriginRegExp);

// localhost / IP LAN / mDNS — untuk ujian dari telefon dalam rangkaian yang sama
const PRIVATE_ORIGIN_PATTERN =
  /^https?:\/\/(localhost|127\.0\.0\.1|\[::1\]|10\.\d+\.\d+\.\d+|192\.168\.\d+\.\d+|172\.(1[6-9]|2\d|3[01])\.\d+\.\d+)(:\d+)?$/;

function isAllowedOrigin(origin) {
  const clean = stripSlash(origin);
  if (ALLOWED_ORIGINS.includes(clean)) return true;
  if (ORIGIN_PATTERNS.some((re) => re.test(clean))) return true;
  if (PRIVATE_ORIGIN_PATTERN.test(clean)) return true;
  return !CORS_STRICT;
}

const isLiveMode = STRIPE_SECRET_KEY.startsWith('sk_live_');
const STRIPE_CONFIGURED = /^sk_(test|live)_/.test(STRIPE_SECRET_KEY);
const KEY_LOOKS_CORRUPTED = STRIPE_CONFIGURED && STRIPE_SECRET_KEY.length > 120;

if (!STRIPE_CONFIGURED) {
  console.error('[Stripe] STRIPE_SECRET_KEY tiada/tidak sah. Checkout akan pulang 503 sehingga env dibetulkan.');
} else if (KEY_LOOKS_CORRUPTED) {
  console.warn('[Stripe] STRIPE_SECRET_KEY kelihatan terlalu panjang (' + STRIPE_SECRET_KEY.length + ' aksara) - mungkin tersilap tampal.');
}

const WEBHOOK_CONFIGURED =
  STRIPE_CONFIGURED &&
  STRIPE_WEBHOOK_SECRET.startsWith('whsec_') &&
  !/masukkan|placeholder|xxx/i.test(STRIPE_WEBHOOK_SECRET);

const stripe = STRIPE_CONFIGURED ? new Stripe(STRIPE_SECRET_KEY) : null;

// Semakan kunci Stripe (read-only) supaya status boleh dilihat di /api/health
const stripeKeyState = { valid: STRIPE_CONFIGURED ? null : false, checkedAt: null };

async function verifyStripeKey() {
  if (!stripe) return;
  try {
    await stripe.balance.retrieve();
    stripeKeyState.valid = true;
    console.log('[Stripe] Kunci API sah (balance retrieve OK).');
  } catch (err) {
    stripeKeyState.valid = false;
    console.error('[Stripe] Kunci API DITOLAK Stripe:', err.message);
  } finally {
    stripeKeyState.checkedAt = new Date().toISOString();
  }
}
const app = express();

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || isAllowedOrigin(origin)) {
        return callback(null, true);
      }
      console.warn('[CORS] Origin ditolak (CORS_STRICT=true):', origin);
      return callback(null, false);
    },
  })
);

// ============================================================================
// 1. WEBHOOK (sebelum express.json() â€” perlukan raw body)
// ============================================================================
app.post('/api/stripe-webhook', express.raw({ type: 'application/json' }), (req, res) => {
  if (!stripe) {
    return res.status(503).send('Stripe belum dikonfigurasi di server.');
  }

  if (!WEBHOOK_CONFIGURED) {
    console.error('[Stripe] STRIPE_WEBHOOK_SECRET belum dikonfigurasi dalam .env');
    return res.status(400).send('Webhook secret belum dikonfigurasi.');
  }

  let event;
  try {
    event = stripe.webhooks.constructEvent(
      req.body,
      req.headers['stripe-signature'],
      STRIPE_WEBHOOK_SECRET
    );
  } catch (err) {
    console.error('[Stripe] Tandatangan webhook tidak sah:', err.message);
    return res.status(400).send('Webhook Error: ' + err.message);
  }

  switch (event.type) {
    case 'checkout.session.completed':
    case 'checkout.session.async_payment_succeeded': {
      const session = event.data.object;
      console.log('[Stripe] Bayaran berjaya:', session.id, session.payment_status, session.metadata?.orderId);
      // TODO production: kemas kini status pesanan dalam Supabase di sini
      // (guna SERVICE ROLE key di server, bukan publishable key).
      break;
    }
    case 'checkout.session.expired':
    case 'checkout.session.async_payment_failed':
      console.warn('[Stripe] Checkout tidak selesai:', event.type, event.data.object.id);
      break;
    default:
      break;
  }

  res.json({ received: true });
});

// Middleware JSON untuk route lain
app.use(express.json({ limit: '100kb' }));

// ============================================================================
// 2. HEALTH CHECK
// ============================================================================
app.get('/', (req, res) => {
  res.send('Penang Ferry Run Stripe backend is running.');
});

app.get('/api/health', (req, res) => {
  res.json({
    ok: true,
    mode: !STRIPE_CONFIGURED ? 'unconfigured' : isLiveMode ? 'live' : 'test',
    stripeConfigured: STRIPE_CONFIGURED,
    stripeKeyValid: stripeKeyState.valid,
    stripeKeyCheckedAt: stripeKeyState.checkedAt,
    frontendUrl: FRONTEND_URL,
    allowedOrigins: ALLOWED_ORIGINS,
    corsStrict: CORS_STRICT,
    webhookConfigured: WEBHOOK_CONFIGURED,
  });
});

// ============================================================================
// 3. CIPTA STRIPE CHECKOUT SESSION (Kad + FPX, MYR)
// ============================================================================
const MAX_AMOUNT_RM = 20000;

function toStripeMetadata(input) {
  if (!input || typeof input !== 'object') return {};
  return Object.fromEntries(
    Object.entries(input)
      .filter(([, value]) => value !== undefined && value !== null && value !== '')
      .slice(0, 20)
      .map(([key, value]) => [String(key).slice(0, 40), String(value).slice(0, 500)])
  );
}

app.post('/api/create-checkout-session', async (req, res) => {
  if (!stripe) {
    return res.status(503).json({
      error: 'Stripe belum dikonfigurasi di server. Set STRIPE_SECRET_KEY di environment Render.',
    });
  }

  if (stripeKeyState.valid === false) {
    return res.status(503).json({
      error: 'Kunci Stripe di server ditolak oleh Stripe. Betulkan STRIPE_SECRET_KEY di environment Render.',
    });
  }

  try {
    const { orderId, email, amountRM, itemName, metadata } = req.body || {};
    const amount = Number(amountRM);

    if (!orderId || typeof orderId !== 'string') {
      return res.status(400).json({ error: 'orderId diperlukan.' });
    }
    if (!Number.isFinite(amount) || amount <= 0 || amount > MAX_AMOUNT_RM) {
      return res.status(400).json({ error: 'amountRM mesti antara 0.01 dan ' + MAX_AMOUNT_RM + '.' });
    }

    const sessionParams = {
      mode: 'payment',
      customer_email: email || undefined,
      line_items: [
        {
          price_data: {
            currency: 'myr',
            product_data: { name: String(itemName || 'Penang Ferry Run').slice(0, 250) },
            unit_amount: Math.round(amount * 100), // RM -> sen
          },
          quantity: 1,
        },
      ],
      metadata: { orderId: String(orderId).slice(0, 500), ...toStripeMetadata(metadata) },
      success_url: FRONTEND_URL + '/payment-success?session_id={CHECKOUT_SESSION_ID}',
      cancel_url: FRONTEND_URL + '/payment-cancel',
    };

    // Pastikan Kad + FPX ditawarkan (jika belum aktif, fallback ke default dashboard)
    let session;
    try {
      session = await stripe.checkout.sessions.create({
        ...sessionParams,
        allowed_payment_method_types: ['card', 'fpx'],
      });
    } catch (err) {
      console.warn('[Stripe] allowed_payment_method_types ditolak, guna default dashboard:', err.message);
      session = await stripe.checkout.sessions.create(sessionParams);
    }

    return res.json({ url: session.url, sessionId: session.id });
  } catch (err) {
    console.error('[Stripe] Ralat mencipta session:', err.message);
    return res.status(500).json({ error: err.message });
  }
});

app.listen(PORT, () => {
  const mode = !STRIPE_CONFIGURED ? 'UNCONFIGURED' : isLiveMode ? 'LIVE' : 'TEST';
  console.log('Stripe backend: http://localhost:' + PORT + ' (' + mode + ' mode)');
  if (!STRIPE_CONFIGURED) {
    console.error('[Stripe] Set STRIPE_SECRET_KEY di environment Render (107 aksara, tiada tanda petik).');
  }

  verifyStripeKey();
  console.log('Frontend dibenarkan:', ALLOWED_ORIGINS.join(', '));
  console.log(
    'CORS:',
    CORS_STRICT
      ? 'KETAT (hanya senarai di atas + LAN)'
      : 'TERBUKA (origin lain dibenarkan; set CORS_STRICT=true untuk ketatkan)'
  );
  console.log('Webhook secret:', WEBHOOK_CONFIGURED ? 'OK' : 'BELUM diset (stripe listen)');
});
