import React, { useState } from 'react';

export default function OrderTrackingPage({ orders = [], onBackHome }) {
  const [ref, setRef] = useState('');
  const [email, setEmail] = useState('');
  const [result, setResult] = useState(null);
  const [searched, setSearched] = useState(false);
  const [error, setError] = useState('');

  const handleSearch = (e) => {
    e.preventDefault();
    setError('');
    try {
      const key = ref.trim().toUpperCase();
      const mail = email.trim().toLowerCase();
      const found =
        orders.find(
          (o) =>
            String(o.orderRef || '').toUpperCase() === key &&
            (!mail || String(o.billing?.email || '').toLowerCase() === mail)
        ) || null;
      setResult(found);
      setSearched(true);
    } catch (err) {
      console.error('[Order Tracking] Ralat mencari pesanan:', err);
      setResult(null);
      setSearched(false);
      setError('Ralat mencari pesanan. Sila cuba lagi.');
    }
  };

  const items = result?.items || [];

  return (
    <div className="subpage-wrap">
      <div className="page-header-strip">
        <div className="container page-header-inner">
          <div>
            <button type="button" className="back-pill" onClick={onBackHome}>
              ← Back to Event Overview
            </button>
            <h1>Track Your Order</h1>
            <p>Check your official merchandise order status.</p>
          </div>
        </div>
      </div>

      <div className="container subpage-body">
        <form className="track-form panel-card" onSubmit={handleSearch}>
          <label className="se-field">
            <span>Order Reference</span>
            <input
              type="text"
              value={ref}
              onChange={(e) => setRef(e.target.value)}
              placeholder="MRC-123456"
              required
            />
          </label>
          <label className="se-field">
            <span>Email (optional)</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
            />
          </label>
          <button type="submit" className="btn btn-primary">Track Order</button>
        </form>

        {error && (
          <p className="alert-error" role="alert">
            {error}
          </p>
        )}

        {searched && !result && (
          <div className="track-empty">
            No order found for that reference. Please check your receipt or confirmation email.
          </div>
        )}

        {result && (
          <article className="track-card panel-card">
            <div className="track-head">
              <div>
                <span className="pill-label">Order {result.orderRef}</span>
                <h2>{result.billing?.fullName}</h2>
                <p className="track-sub">{result.paidAt} · {result.bank}</p>
              </div>
              <span className={`track-status ${result.shipped ? 'shipped' : 'processing'}`}>
                {result.shipped ? 'Shipped' : 'Processing'}
              </span>
            </div>

            <ul className="track-items">
              {items.map((it, idx) => (
                <li key={`${it.id}-${idx}`}>
                  <div>
                    <strong>{it.name}</strong>
                    <span>{it.size} / {it.color} × {it.qty}</span>
                  </div>
                  <span>RM {(Number(it.price) * it.qty).toFixed(2)}</span>
                </li>
              ))}
            </ul>

            <div className="track-totals">
              <div><span>Subtotal</span><strong>RM {Number(result.subtotal).toFixed(2)}</strong></div>
              <div><span>SST</span><strong>RM {Number(result.tax).toFixed(2)}</strong></div>
              <div><span>Shipping</span><strong>RM {Number(result.shipping).toFixed(2)}</strong></div>
              <div className="grand"><span>Total</span><strong>RM {Number(result.total).toFixed(2)}</strong></div>
            </div>

            <div className="track-meta">
              <div><span>Ship to</span><strong>{result.billing?.address}</strong></div>
              <div><span>Receipt</span><strong>{result.receiptNo}</strong></div>
              <div><span>Transaction</span><strong>{result.fpxTxnId}</strong></div>
            </div>
          </article>
        )}
      </div>
    </div>
  );
}
