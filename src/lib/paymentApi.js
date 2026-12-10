// URL backend Stripe (server.js).
// Dev: http://localhost:3000 — Production: set VITE_API_URL ke URL backend awam.
const RAW_API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export const API_BASE_URL = String(RAW_API_BASE).trim().replace(/\/+$/, '');

/**
 * Cipta Stripe Checkout Session melalui backend.
 * @returns {Promise<{ url: string, sessionId: string }>}
 */
export async function createCheckoutSession({
  orderId,
  email,
  amountRM,
  itemName,
  metadata = {},
}) {
  const res = await fetch(`${API_BASE_URL}/api/create-checkout-session`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ orderId, email, amountRM, itemName, metadata }),
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok || !data.url) {
    throw new Error(data.error || `Stripe backend gagal (HTTP ${res.status})`);
  }

  return data;
}
