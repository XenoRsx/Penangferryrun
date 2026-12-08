import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import Stripe from 'stripe';

const app = express();
const PORT = process.env.PORT || 3000;
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

app.use(cors({ origin: process.env.FRONTEND_URL }));

// 1. Webhook Stripe (MESTI diletakkan sebelum express.json() kerana perlukan raw body)
app.post('/api/stripe-webhook', express.raw({ type: 'application/json' }), (req, res) => {
  const sig = req.headers['stripe-signature'];

  let event;
  try {
    event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    console.error('Webhook signature error:', err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object;
    console.log('Bayaran berjaya untuk Order:', session.metadata?.orderId);
    // TODO: Kemas kini status pesanan kepada PAID dalam database anda di sini
  }

  res.json({ received: true });
});

// Middleware JSON untuk route lain
app.use(express.json());

// 2. Semak server hidup
app.get('/', (req, res) => {
  res.send('Penang Ferry Run Stripe backend is running.');
});

// 3. Cipta Stripe Checkout Session (FPX + Kad dalam MYR)
app.post('/api/create-checkout-session', async (req, res) => {
  try {
    const { orderId, email, amountRM, itemName } = req.body;
    const amountInSen = Math.round(Number(amountRM) * 100); // Contoh: RM50 -> 5000

    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      customer_email: email,
      line_items: [
        {
          price_data: {
            currency: 'myr',
            product_data: {
              name: itemName || 'Pendaftaran Penang Ferry Run',
            },
            unit_amount: amountInSen,
          },
          quantity: 1,
        },
      ],
      metadata: { orderId: String(orderId) },
      success_url: `${process.env.FRONTEND_URL}/payment-success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.FRONTEND_URL}/payment-cancel`,
    });

    res.json({ url: session.url, sessionId: session.id });
  } catch (err) {
    console.error('Stripe error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`Server Stripe berjalan di http://localhost:${PORT}`);
});
