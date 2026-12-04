import React, { useState } from 'react';
import { FPX_BANKS } from '../data/eventData';

export default function FpxMockupPage({
  checkoutOrder,
  onCancelToRegister,
  onCompletePayment,
}) {
  const [selectedBankId, setSelectedBankId] = useState(FPX_BANKS[0].id);
  const [step, setStep] = useState('select-bank'); // 'select-bank' | 'bank-auth' | 'receipt'
  const [bankUsername, setBankUsername] = useState('runner_fpx');
  const [tacCode, setTacCode] = useState('482910');
  const [statusError, setStatusError] = useState('');
  const [receipt, setReceipt] = useState(null);

  const selectedBank = FPX_BANKS.find((b) => b.id === selectedBankId) || FPX_BANKS[0];

  const handleProceedToBank = (e) => {
    e.preventDefault();
    setStatusError('');
    setStep('bank-auth');
  };

  const handleApprovePayment = (e) => {
    e.preventDefault();
    if (!tacCode.trim() || tacCode.trim().length < 6) {
      setStatusError('Please enter the 6-digit mock TAC code to authorize.');
      return;
    }
    const createdReceipt = onCompletePayment(selectedBank);
    setReceipt(createdReceipt);
    setStep('receipt');
  };

  const handleSimulateFailure = () => {
    setStatusError(
      `Transaction declined by ${selectedBank.name} (Mock Error Code: 1C — Cancelled by User). Please retry or select another bank.`
    );
    setStep('select-bank');
  };

  return (
    <div className="fpx-shell">
      <div className="fpx-topbar">
        <div className="container fpx-topbar-inner">
          <div className="fpx-brand-lockup">
            <span className="fpx-logo-pill">FPX</span>
            <div>
              <strong>Financial Process Exchange (PayNet)</strong>
              <small>Retail Internet Banking · B2C Checkout</small>
            </div>
          </div>
          <span className="fpx-sandbox-badge">MOCKUP GATEWAY SIMULATION</span>
        </div>
      </div>

      <div className="container fpx-container">
        {step !== 'receipt' && (
          <div className="fpx-back-row">
            <button type="button" className="fpx-link-btn" onClick={onCancelToRegister}>
              ← Cancel &amp; Return to Registration
            </button>
            <span className="fpx-ref-pill">Order Ref: {checkoutOrder.orderRef}</span>
          </div>
        )}

        <div className="fpx-grid">
          <div className="fpx-main-card">
            {statusError && (
              <div className="fpx-error-box" role="alert">
                {statusError}
              </div>
            )}

            {step === 'select-bank' && (
              <form onSubmit={handleProceedToBank}>
                <div className="fpx-card-head">
                  <h2>Select Your Internet Banking</h2>
                  <p>
                    Choose your participating Malaysian bank to complete payment for{' '}
                    <strong>Penang Ferry Run 2026</strong>.
                  </p>
                </div>

                <div className="fpx-bank-grid">
                  {FPX_BANKS.map((bank) => {
                    const active = bank.id === selectedBankId;
                    return (
                      <button
                        key={bank.id}
                        type="button"
                        className={`fpx-bank-tile ${active ? 'active' : ''}`}
                        onClick={() => setSelectedBankId(bank.id)}
                      >
                        <span
                          className="fpx-bank-swatch"
                          style={{ backgroundColor: bank.color, color: bank.text }}
                        >
                          {bank.short}
                        </span>
                        <span className="fpx-bank-name">{bank.name}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="fpx-terms-note">
                  Front-end FPX B2C mockup simulation for demonstration. No actual banking credentials or real funds are processed.
                </div>

                <div className="fpx-actions">
                  <button type="submit" className="fpx-btn-primary">
                    Proceed to {selectedBank.name} Login →
                  </button>
                  <button
                    type="button"
                    className="fpx-btn-ghost"
                    onClick={onCancelToRegister}
                  >
                    Cancel Payment
                  </button>
                </div>
              </form>
            )}

            {step === 'bank-auth' && (
              <form onSubmit={handleApprovePayment}>
                <div
                  className="fpx-bank-banner"
                  style={{ backgroundColor: selectedBank.color, color: selectedBank.text }}
                >
                  <div>
                    <small>Simulated Banking Portal</small>
                    <h2>{selectedBank.name} Online</h2>
                  </div>
                  <span className="fpx-bank-banner-tag">FPX B2C</span>
                </div>

                <div className="fpx-auth-body">
                  <p className="fpx-auth-hint">
                    Review your order amount and enter the 6-digit mock TAC / Secure2u code to authorize payment.
                  </p>

                  <div className="fpx-auth-fields">
                    <div>
                      <label htmlFor="bankUsername">Demo Banking Username</label>
                      <input
                        id="bankUsername"
                        type="text"
                        value={bankUsername}
                        onChange={(e) => setBankUsername(e.target.value)}
                        required
                      />
                    </div>
                    <div>
                      <label htmlFor="tacCode">6-Digit Mock TAC Code</label>
                      <input
                        id="tacCode"
                        type="text"
                        maxLength={6}
                        value={tacCode}
                        onChange={(e) => setTacCode(e.target.value)}
                        required
                      />
                    </div>
                  </div>

                  <div className="fpx-actions">
                    <button type="submit" className="fpx-btn-approve">
                      Approve Payment (RM {checkoutOrder.totalAmount}.00)
                    </button>
                    <button
                      type="button"
                      className="fpx-btn-danger"
                      onClick={handleSimulateFailure}
                    >
                      Simulate Failed / Cancel
                    </button>
                  </div>
                </div>
              </form>
            )}

            {step === 'receipt' && receipt && (
              <div className="fpx-receipt">
                <div className="fpx-receipt-status">
                  <span className="fpx-check-circle">✓</span>
                  <div>
                    <small>FPX Transaction Status: APPROVED (00)</small>
                    <h2>Payment Successful</h2>
                  </div>
                </div>

                <div className="fpx-receipt-table">
                  <div>
                    <span>FPX Transaction ID</span>
                    <code>{receipt.fpxTxnId}</code>
                  </div>
                  <div>
                    <span>Assigned Race Bib</span>
                    <strong className="fpx-bib-highlight">{receipt.bib}</strong>
                  </div>
                  <div>
                    <span>Runner Name</span>
                    <strong>{receipt.fullName}</strong>
                  </div>
                  <div>
                    <span>Category &amp; Package</span>
                    <strong>
                      {receipt.category} · {receipt.pkg} Package (Size {receipt.size})
                    </strong>
                  </div>
                  <div>
                    <span>Paying Bank</span>
                    <strong>{receipt.bankName}</strong>
                  </div>
                  <div>
                    <span>Amount Paid</span>
                    <strong>RM {receipt.amount}.00</strong>
                  </div>
                </div>

                <div className="fpx-actions">
                  <button
                    type="button"
                    className="fpx-btn-primary"
                    onClick={onCancelToRegister}
                  >
                    Return to Registration
                  </button>
                </div>
              </div>
            )}
          </div>

          <aside className="fpx-merchant-card">
            <h3>Merchant Summary</h3>
            <div className="fpx-merchant-row">
              <span>Merchant</span>
              <strong>Penang Ferry Museum</strong>
            </div>
            <div className="fpx-merchant-row">
              <span>Order Reference</span>
              <code>{checkoutOrder.orderRef}</code>
            </div>
            <div className="fpx-merchant-row">
              <span>Runner</span>
              <strong>{checkoutOrder.fullName}</strong>
            </div>
            <div className="fpx-merchant-row">
              <span>Distance</span>
              <strong>
                {checkoutOrder.category.distance} ({checkoutOrder.category.title})
              </strong>
            </div>
            <div className="fpx-merchant-row">
              <span>Package Tier</span>
              <strong>{checkoutOrder.pkg.name}</strong>
            </div>
            <div className="fpx-merchant-row">
              <span>Jersey Size</span>
              <strong>{checkoutOrder.size}</strong>
            </div>
            <div className="fpx-merchant-row">
              <span>Buyer Email</span>
              <strong>{checkoutOrder.email}</strong>
            </div>

            <div className="fpx-amount-box">
              <small>Total FPX Debit Amount</small>
              <strong>RM {checkoutOrder.totalAmount}.00</strong>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
