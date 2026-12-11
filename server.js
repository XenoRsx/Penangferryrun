import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import Stripe from 'stripe';
import fs from 'fs';
import path from 'path';

const app = express();
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173';

// Fail simpanan pusat sementara (sebelum sambung Supabase bulan depan)
const DATA_FILE = path.resolve('./central_db.json');

function loadDB() {
  try {
    if (fs.existsSync(DATA_FILE)) {
      return JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8'));
    }
  } catch (e) {
    console.error('Ralat baca DB:', e.message);
  }
  return {
    bibCounters: { '6KM': 1000, '12KM': 2000 }, // 6KM mula 1001, 12KM mula 2001
    runners: [],
    merchOrders: [],
  };
}

function saveDB(db) {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(db, null, 2), 'utf-8');
  } catch (e) {
    console.error('Ralat simpan DB:', e.message);
  }
}

// Fungsi Jana Nombor Bib Pusat (Dijamin Unik & Ikut Giliran)
function generateCentralBib(db, categoryInput) {
  const raw = String(
    categoryInput?.id || categoryInput?.distance || categoryInput || '12KM'
  )
    .toUpperCase()
    .replace(/\s+/g, '');

  const key = raw.includes('6') || raw.includes('5') ? '6KM' : '12KM';
  const prefix = key === '6KM' ? '6K' : '12K';

  if (!db.bibCounters) {
    db.bibCounters = { '6KM': 1000, '12KM': 2000 };
  }

  // Naikkan nombor giliran +1 secara atomik di server
  db.bibCounters[key] = (db.bibCounters[key] || (key === '6KM' ? 1000 : 2000)) + 1;
  return `${prefix}-${db.bibCounters[key]}`;
}

// 1. Webhook Stripe (mesti berada SEBELUM express.json)
app.post(
  '/api/stripe-webhook',
  express.raw({ type: 'application/json' }),
  (req, res) => {
    const sig = req.headers['stripe-signature'];
    let event;

    try {
      if (process.env.STRIPE_WEBHOOK_SECRET) {
        event = stripe.webhooks.constructEvent(
          req.body,
          sig,
          process.env.STRIPE_WEBHOOK_SECRET
        );
      } else {
        event = JSON.parse(req.body.toString());
      }
    } catch (err) {
      console.error('Webhook Error:', err.message);
      return res.status(400).send(`Webhook Error: ${err.message}`);
    }

    if (event.type === 'checkout.session.completed') {
      const session = event.data.object;
      console.log('✅ Bayaran Stripe Berjaya! Order ID:', session.metadata?.orderId);
    }

    res.json({ received: true });
  }
);

app.use(cors());
app.use(express.json());

// 2. Endpoint Health Check (Untuk Render & Cron-job.org)
app.get('/api/health', (req, res) => {
  res.status(200).json({ ok: true, status: 'Server Penang Ferry Run aktif!' });
});

// 3. Endpoint Cipta Sesi Checkout Stripe
app.post('/api/create-checkout-session', async (req, res) => {
  try {
    const { orderId, email, amountRM, itemName, returnHash } = req.body;
    const targetHash = returnHash || '#/register';

    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      customer_email: email,
      line_items: [
        {
          price_data: {
            currency: 'myr',
            product_data: {
              name: itemName || `Penang Ferry Run (${orderId})`,
            },
            unit_amount: Math.round(Number(amountRM) * 100),
          },
          quantity: 1,
        },
      ],
      metadata: {
        project: 'Penang Ferry Run',
        orderId: String(orderId || ''),
      },
      // Jika guna /payment-success dalam App.jsx atau returnHash
      success_url: returnHash
        ? `${FRONTEND_URL}/${targetHash}?session_id={CHECKOUT_SESSION_ID}`
        : `${FRONTEND_URL}/payment-success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: returnHash
        ? `${FRONTEND_URL}/${targetHash}`
        : `${FRONTEND_URL}/payment-cancel`,
    });

    res.json({ url: session.url });
  } catch (error) {
    console.error('Ralat Stripe:', error.message);
    res.status(500).json({ error: error.message });
  }
});

// 4. Endpoint Jana Nombor Bib Rasmi & Simpan Peserta di Server Pusat
app.post('/api/confirm-runner', (req, res) => {
  try {
    const { sessionId, runnerData } = req.body;
    const db = loadDB();

    // Elak jana 2 kali jika pengguna refresh halaman resit yang sama
    if (sessionId) {
      const existing = db.runners.find((r) => r.fpxTxnId === sessionId);
      if (existing) {
        return res.json({ runner: existing });
      }
    }

    const bib = generateCentralBib(db, runnerData?.category);
    const now = new Date();
    const stamp = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
      now.getDate()
    ).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(
      now.getMinutes()
    ).padStart(2, '0')}`;

    const newRunner = {
      bib,
      fullName: runnerData.fullName,
      icNumber: runnerData.icNumber,
      email: runnerData.email,
      phone: runnerData.phone,
      emergency: runnerData.emergency,
      category: runnerData.category?.distance || runnerData.category || '',
      pkg: runnerData.pkg?.adminLabel || runnerData.pkg?.name || runnerData.pkg || '',
      size: runnerData.size,
      amount: runnerData.totalAmount || runnerData.amount,
      payment: runnerData.payment || 'Stripe Checkout',
      fpxTxnId: sessionId || bib,
      registeredAt: stamp,
      kitCollected: false,
      addOns: runnerData.addOns || [],
    };

    db.runners.unshift(newRunner);
    saveDB(db);

    console.log(`🎽 Bib Baharu Dijana: ${bib} (${newRunner.fullName})`);
    res.json({ runner: newRunner });
  } catch (error) {
    console.error('Ralat jana Bib:', error.message);
    res.status(500).json({ error: error.message });
  }
});

// 5. Endpoint Ambil Senarai Peserta Pusat (Untuk Admin & Semakan Bib)
app.get('/api/runners', (req, res) => {
  const db = loadDB();
  res.json({ runners: db.runners });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Server Stripe & Bib Pusat berjalan di http://localhost:${PORT}`);
});
// ============================================================================
// PENGUNCI NOMBOR BIB ATOMIK (ELAK 2 ORANG DAPAT BIB SAMA BILA KLIK SERENTAK)
// ============================================================================
app.post('/api/claim-bib', (req, res) => {
  try {
    const { candidateBib, lockKey } = req.body;
    const db = loadDB();

    if (!db.bibCounters) db.bibCounters = {};
    if (!db.claimedLocks) db.claimedLocks = {};

    // Jika sesi/order yang sama refresh halaman, pulangkan Bib asal (jangan lompat nombor)
    if (lockKey && db.claimedLocks[lockKey]) {
      return res.json({ bib: db.claimedLocks[lockKey] });
    }

    // Pisahkan prefix kategori dan nombor (contoh: "M-1001" -> prefix "M-", nombor "1001")
    const rawBib = String(candidateBib || 'PFR-1001').trim();
    const match = rawBib.match(/^(.*?)(\d+)$/);

    let finalBib = rawBib;
    if (match) {
      const prefix = match[1];
      const numStr = match[2];
      const candidateNum = parseInt(numStr, 10);

      // Kunci nombor seterusnya secara atomik di memori server
      const currentMax = db.bibCounters[prefix] ?? (candidateNum - 1);
      const assignedNum = Math.max(candidateNum, currentMax + 1);
      db.bibCounters[prefix] = assignedNum;

      finalBib = `${prefix}${String(assignedNum).padStart(numStr.length, '0')}`;
    }

    if (lockKey) {
      db.claimedLocks[lockKey] = finalBib;
    }

    saveDB(db);
    console.log(`🔒 Bib Dikunci: ${finalBib} (Key: ${lockKey || 'tiada'})`);
    res.json({ bib: finalBib });
  } catch (error) {
    console.error('Ralat claim-bib:', error.message);
    res.status(500).json({ error: error.message });
  }
});
