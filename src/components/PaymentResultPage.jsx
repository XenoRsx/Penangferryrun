import React from 'react';

export default function PaymentResultPage({ outcome, onHome, onRetry, onTrack }) {
  const success = outcome?.status === 'success';
  const isError = outcome?.status === 'error';

  return (
    <div className="subpage-wrap">
      <div className="container subpage-body">
        <div className="payment-result panel-card">
          <div className={`pr-icon ${success ? 'ok' : 'fail'}`}>
            {success ? '✓' : isError ? '!' : '✕'}
          </div>
          <h1>
            {success
              ? 'Payment Successful'
              : isError
                ? 'Payment Processing Error'
                : 'Payment Unsuccessful'}
          </h1>
          <p className="pr-lead">
            {success
              ? 'Thank you — your payment was received successfully.'
              : isError
                ? outcome?.message ||
                  'We could not confirm your payment result. Please check your order status or contact the organiser.'
                : 'Your payment was cancelled or declined. No charge was made.'}
          </p>

          {outcome?.sessionId && (
            <p className="pr-ref">
              Reference: <code>{outcome.sessionId}</code>
            </p>
          )}

          {success && outcome?.runner && (
            <div className="pr-details">
              <div><span>Race Bib</span><strong>{outcome.runner.bib}</strong></div>
              <div><span>Runner</span><strong>{outcome.runner.fullName}</strong></div>
              <div><span>Category &amp; Package</span><strong>{outcome.runner.category} · {outcome.runner.pkg}</strong></div>
              <div><span>Amount Paid</span><strong>RM {Number(outcome.runner.amount).toFixed(2)}</strong></div>
            </div>
          )}

          {success && outcome?.order && (
            <div className="pr-details">
              <div><span>Order Ref</span><strong>{outcome.order.orderRef}</strong></div>
              <div><span>Buyer</span><strong>{outcome.order.billing?.fullName}</strong></div>
              <div><span>Items</span><strong>{outcome.order.items.reduce((n, i) => n + i.qty, 0)}</strong></div>
              <div><span>Total Paid</span><strong>RM {Number(outcome.order.total).toFixed(2)}</strong></div>
            </div>
          )}

          <div className="pr-actions">
            <button type="button" className="btn btn-primary" onClick={onHome}>
              Back to Home
            </button>
            {success && outcome?.order && onTrack && (
              <button type="button" className="btn btn-gold" onClick={onTrack}>
                Track Order
              </button>
            )}
            {!success && (
              <button type="button" className="btn btn-gold" onClick={onRetry}>
                Try Again
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
