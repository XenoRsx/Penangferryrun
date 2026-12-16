import React, { useEffect } from 'react';

export default function PurchaseSummaryModal({
  rows = [],
  amount = 0,
  busy = false,
  confirmLabel = 'Continue to FPX Payment →',
  busyLabel = 'Redirecting to Payment...',
  onConfirm,
  onCancel,
}) {
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && !busy) onCancel?.();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [busy, onCancel]);

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="purchase-review-title"
      onClick={busy ? undefined : onCancel}
    >
      <div className="modal-card purchase-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <div>
            <span className="modal-eyebrow">Step 6 · Purchase Review</span>
            <h3 id="purchase-review-title">Confirm Your Purchase Details</h3>
          </div>
          <button
            type="button"
            className="modal-close"
            onClick={onCancel}
            disabled={busy}
            aria-label="Close purchase review"
          >
            ×
          </button>
        </div>

        <p className="modal-lead">
          Please check your details below. Once you confirm, you will be taken to the FPX payment
          page to complete payment.
        </p>

        <div className="modal-detail-list">
          {rows.map((row) => (
            <div key={row.label}>
              <span>{row.label}</span>
              <strong>{row.value}</strong>
            </div>
          ))}
        </div>

        <div className="modal-total">
          <span>Total Payable</span>
          <strong>RM {Number(amount || 0).toFixed(2)}</strong>
        </div>

        <div className="modal-actions">
          <button
            type="button"
            className="btn btn-outline-dark"
            onClick={onCancel}
            disabled={busy}
          >
            ← Edit Details
          </button>
          <button type="button" className="btn btn-primary" onClick={onConfirm} disabled={busy}>
            {busy ? busyLabel : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
