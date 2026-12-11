import React, { useState } from 'react';
import { FPX_BANKS } from '../data/eventData';

const formatRM = (n) => `RM ${Number(n).toFixed(2)}`;

/**
 * Halaman FPX mockup yang boleh dipakai semula (pendaftaran larian & merchandise).
 *
 * Props:
 * - orderRef        : nombor rujukan pesanan
 * - amount          : jumlah bayaran (number)
 * - merchantName    : nama merchant pada ringkasan
 * - paymentFor      : tajuk pembayaran, contoh "Penang Ferry International Run 2026"
 * - summaryRows     : [{ label, value }] baris ringkasan di panel kanan
 * - cancelLabel     : teks butang batal / kembali
 * - doneLabel       : teks butang selepas bayaran berjaya
 * - onCancel()      : dipanggil bila pengguna batal
 * - onCompletePayment(bank) : dipanggil bila bayaran diluluskan. Mesti pulangkan
 *                     { fpxTxnId, bankName, amount, rows: [{ label, value, highlight? }] }
 * - onDone()        : dipanggil bila pengguna tekan butang selepas resit
 */
export default function FpxMockupPage({
  orderRef,
  amount,
  merchantName = 'Penang Ferry Museum',
  paymentFor = 'Penang Ferry International Run 2026',
  summaryRows = [],
  notice = '',
  cancelLabel = 'Cancel & Return',
  doneLabel = 'Done',
  onCancel,
  onCompletePayment,
  onDone,
}) {
  const [selectedBankId, setSelectedBankId] = useState(FPX_BANKS[0].id);
  const [step, setStep] = useState('select-bank'); // 'select-bank' | 'bank-auth' | 'receipt'
  const [bankUsername, setBankUsername] = useState('demo_fpx');
  const [tacCode, setTacCode] = useState('482910');
  const [statusError, setStatusError] = useState('');
  const [receipt, setReceipt] = useState(null);
  const [failedInfo, setFailedInfo] = useState(null);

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
    setStatusError('');
    setStep('receipt');
  };

  const handleSimulateFailure = () => {
    setFailedInfo({
      bankName: selectedBank.name,
      code: '1C',
      reason: 'Cancelled by user / declined',
    });
    setStatusError('');
    setStep('failed');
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
        {step !== 'receipt' && step !== 'failed' && (
          <div className="fpx-back-row">
            <button type="button" className="fpx-link-btn" onClick={onCancel}>
              ← {cancelLabel}
            </button>
            <span className="fpx-ref-pill">Order Ref: {orderRef}</span>
          </div>
        )}

        <div className="fpx-grid">
          <div className="fpx-main-card">
            {notice && (
              <div
                role="status"
                style={{
                  background: '#fff7ed',
                  border: '1px solid #fdba74',
                  color: '#9a3412',
                  borderRadius: '8px',
                  padding: '10px 12px',
                  fontSize: '0.8rem',
                  lineHeight: 1.45,
                  marginBottom: '14px',
                }}
              >
                {notice}
              </div>
            )}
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
                    <strong>{paymentFor}</strong>.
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
                  <button type="button" className="fpx-btn-ghost" onClick={onCancel}>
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
                      Approve Payment ({formatRM(amount)})
                    </button>
                    <button type="button" className="fpx-btn-danger" onClick={handleSimulateFailure}>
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
                  {(receipt.rows || []).map((row) => (
                    <div key={row.label}>
                      <span>{row.label}</span>
                      {row.highlight ? (
                        <strong className="fpx-bib-highlight">{row.value}</strong>
                      ) : (
                        <strong>{row.value}</strong>
                      )}
                    </div>
                  ))}
                  <div>
                    <span>Paying Bank</span>
                    <strong>{receipt.bankName}</strong>
                  </div>
                  <div>
                    <span>Amount Paid</span>
                    <strong>{formatRM(receipt.amount)}</strong>
                  </div>
                </div>

                <div className="fpx-actions">
                  <button type="button" className="fpx-btn-primary" onClick={onDone}>
                    {doneLabel}
                  </button>
                </div>
              </div>
            )}

            {step === 'failed' && (
              <div className="fpx-receipt">
                <div className="fpx-receipt-status">
                  <span className="fpx-check-circle fpx-fail-circle">✕</span>
                  <div>
                    <small>FPX Transaction Status: FAILED ({failedInfo?.code || '1C'})</small>
                    <h2>Payment Unsuccessful</h2>
                  </div>
                </div>

                <div className="fpx-receipt-table">
                  <div>
                    <span>Order Reference</span>
                    <code>{orderRef}</code>
                  </div>
                  <div>
                    <span>Paying Bank</span>
                    <strong>{failedInfo?.bankName || selectedBank.name}</strong>
                  </div>
                  <div>
                    <span>Reason</span>
                    <strong>{failedInfo?.reason || 'Transaction declined'}</strong>
                  </div>
                  <div>
                    <span>Amount</span>
                    <strong>{formatRM(amount)}</strong>
                  </div>
                </div>

                <div className="fpx-actions">
                  <button
                    type="button"
                    className="fpx-btn-primary"
                    onClick={() => {
                      setFailedInfo(null);
                      setStep('bank-auth');
                    }}
                  >
                    Retry Payment
                  </button>
                  <button type="button" className="fpx-btn-ghost" onClick={onCancel}>
                    Cancel &amp; Return
                  </button>
                </div>
              </div>
            )}
          </div>

          <aside className="fpx-merchant-card">
            <h3>Merchant Summary</h3>
            <div className="fpx-merchant-row">
              <span>Merchant</span>
              <strong>{merchantName}</strong>
            </div>
            <div className="fpx-merchant-row">
              <span>Order Reference</span>
              <code>{orderRef}</code>
            </div>
            {summaryRows.map((row, i) => (
              <div className="fpx-merchant-row" key={`${row.label}-${i}`}>
                <span>{row.label}</span>
                <strong>{row.value}</strong>
              </div>
            ))}

            <div className="fpx-amount-box">
              <small>Total FPX Debit Amount</small>
              <strong>{formatRM(amount)}</strong>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
