import React from 'react';

const showValue = (value) =>
  value === null || value === undefined || value === '' ? '—' : value;

export default function PaymentSuccessModal({ receipt = {}, doneLabel = 'Done', onDone }) {
  const {
    fpxTxnId,
    bankName,
    amount,
    bib,
    fullName,
    email,
    phone,
    gender,
    age,
    category,
    pkg,
    size,
    addOns,
  } = receipt;

  const addOnText =
    Array.isArray(addOns) && addOns.length > 0
      ? addOns.map((item) => `${item.name} ×${item.qty}`).join(', ')
      : 'None';

  const rows = [
    { label: 'Reference No.', value: showValue(fpxTxnId) },
    { label: 'Payment Method', value: `FPX (${showValue(bankName)})` },
    { label: 'Runner Name', value: showValue(fullName) },
    { label: 'Email (E-Ticket)', value: showValue(email) },
    { label: 'Mobile Number', value: showValue(phone) },
    {
      label: 'Gender / Age',
      value:
        gender || age
          ? `${gender || '—'}${age ? ` · ${age} yrs` : ''}`
          : '—',
    },
    { label: 'Category', value: showValue(category) },
    { label: 'Package', value: pkg ? `${pkg} Package` : '—' },
    { label: 'Jersey Size', value: showValue(size) },
    { label: 'Add-Ons', value: addOnText },
  ];

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="payment-success-title"
    >
      <div className="modal-card success-modal" onClick={(e) => e.stopPropagation()}>
        <div className="success-badge" aria-hidden="true">
          ✓
        </div>
        <div className="success-head">
          <h3 id="payment-success-title">Payment Successful!</h3>
          <p className="modal-lead">
            Thank you{fullName ? `, ${fullName}` : ''}. Your payment has been received and your
            registration is confirmed.
            {email ? (
              <>
                {' '}
                A confirmation e-ticket has been sent to <strong>{email}</strong>.
              </>
            ) : (
              ' A confirmation e-ticket will be sent to your registered email address.'
            )}
          </p>
        </div>

        {bib && (
          <div className="success-bib">
            <span>Assigned Race Bib</span>
            <strong>{bib}</strong>
          </div>
        )}

        <div className="modal-detail-list">
          {rows.map((row) => (
            <div key={row.label}>
              <span>{row.label}</span>
              <strong>{row.value}</strong>
            </div>
          ))}
        </div>

        <div className="modal-total">
          <span>Total Paid</span>
          <strong>RM {Number(amount || 0).toFixed(2)}</strong>
        </div>

        <div className="modal-actions">
          <button type="button" className="btn btn-primary btn-full" onClick={onDone}>
            {doneLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
