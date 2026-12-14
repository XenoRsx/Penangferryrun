import React, { useState } from 'react';

const FPX_BANKS = [
  { id: 'maybank2u', name: 'Maybank2u', short: 'M2U', color: '#ffc800', text: '#111111' },
  { id: 'cimb', name: 'CIMB Clicks', short: 'CIMB', color: '#d71920', text: '#ffffff' },
  { id: 'pbe', name: 'Public Bank', short: 'PBe', color: '#b31b1b', text: '#ffffff' },
  { id: 'rhb', name: 'RHB Now', short: 'RHB', color: '#0066b3', text: '#ffffff' },
  { id: 'hlb', name: 'Hong Leong Connect', short: 'HLB', color: '#003366', text: '#ffffff' },
  { id: 'ambank', name: 'AmOnline', short: 'AmB', color: '#ed1c24', text: '#ffffff' },
  { id: 'bimb', name: 'Bank Islam', short: 'BIMB', color: '#8a1538', text: '#ffffff' },
  { id: 'bsn', name: 'myBSN', short: 'BSN', color: '#008080', text: '#ffffff' },
];

export default function FpxMockupPage({
  orderRef = 'PFR-000001',
  amount = 0,
  merchantName = 'Penang Ferry Museum',
  paymentFor = 'Penang Ferry International Run',
  summaryRows = [],
  cancelLabel = 'Cancel & Return',
  doneLabel = 'Done',
  notice = '',
  onCancel,
  onDone,
  onCompletePayment,
}) {
  const [selectedBankId, setSelectedBankId] = useState(FPX_BANKS[0].id);
  const [step, setStep] = useState('select'); // 'select' | 'login' | 'receipt'
  const [username, setUsername] = useState('runner_demo');
  const [password, setPassword] = useState('••••••••');
  const [isProcessing, setIsProcessing] = useState(false);
  const [receiptData, setReceiptData] = useState(null);
  const [paymentError, setPaymentError] = useState('');

  const selectedBank = FPX_BANKS.find((b) => b.id === selectedBankId) || FPX_BANKS[0];

  const handleProceedToBank = (e) => {
    e.preventDefault();
    try {
      setPaymentError('');
      setStep('login');
    } catch (err) {
      console.error('Ralat membuka login FPX:', err);
      setPaymentError('Ralat membuka halaman login FPX. Sila cuba lagi.');
    }
  };

  // Menyokong kedua-dua fungsi async (Promise) & sync supaya nombor Bib keluar tepat!
  const handleApprovePayment = async (e) => {
    e.preventDefault();
    if (isProcessing) return;
    setIsProcessing(true);
    setPaymentError('');

    try {
      let result = null;
      if (onCompletePayment) {
        result = await Promise.resolve(onCompletePayment(selectedBank));
      }

      setReceiptData(
        result || {
          fpxTxnId: `FPX${Date.now().toString().slice(-8)}`,
          bankName: selectedBank.name,
          amount,
          rows: [],
        }
      );
      setStep('receipt');
    } catch (err) {
      console.error('Ralat memproses bayaran FPX:', err);
      setPaymentError(
        err?.message
          ? `Ralat memproses bayaran: ${err.message}`
          : 'Ralat memproses bayaran. Sila cuba sekali lagi.'
      );
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <section
      style={{
        minHeight: '100vh',
        background: '#f3f4f6',
        padding: '40px 16px',
        fontFamily: '"Helvetica Neue", Helvetica, Arial, sans-serif',
      }}
    >
      <div
        style={{
          maxWidth: '680px',
          margin: '0 auto',
          background: '#ffffff',
          borderRadius: '16px',
          boxShadow: '0 16px 40px rgba(0, 0, 0, 0.08)',
          overflow: 'hidden',
          border: '1px solid #e5e7eb',
        }}
      >
        {/* Header Bar FPX */}
        <div
          style={{
            background: '#0f172a',
            color: '#ffffff',
            padding: '22px 28px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '12px',
          }}
        >
          <div>
            <span
              style={{
                fontSize: '0.7rem',
                letterSpacing: '1.5px',
                textTransform: 'uppercase',
                color: '#94a3b8',
                fontWeight: 700,
                display: 'block',
              }}
            >
              FPX ONLINE BANKING GATEWAY
            </span>
            <h2 style={{ margin: '4px 0 0 0', fontSize: '1.25rem', fontWeight: 800 }}>
              {merchantName}
            </h2>
          </div>
          <div style={{ textAlign: 'right' }}>
            <span style={{ fontSize: '0.75rem', color: '#cbd5e1', display: 'block' }}>
              Order Ref: {orderRef}
            </span>
            <strong style={{ fontSize: '1.35rem', color: '#DCFCE7' }}>
              RM {Number(amount || 0).toFixed(2)}
            </strong>
          </div>
        </div>

        {/* Notice Banner (Jika ada) */}
        {notice && (
          <div
            style={{
              background: '#EFF7F1',
              borderBottom: '1px solid #CFE9D6',
              color: '#0B6B43',
              padding: '12px 28px',
              fontSize: '0.82rem',
              lineHeight: 1.4,
            }}
          >
            {notice}
          </div>
        )}

        {paymentError && (
          <div
            role="alert"
            style={{
              background: '#FEF2F2',
              borderBottom: '1px solid #FECACA',
              color: '#991B1B',
              padding: '12px 28px',
              fontSize: '0.85rem',
              fontWeight: 600,
              lineHeight: 1.4,
            }}
          >
            {paymentError}
          </div>
        )}

        <div style={{ padding: '28px' }}>
          {/* STEP 1: PILIH BANK FPX */}
          {step === 'select' && (
            <form onSubmit={handleProceedToBank}>
              <div style={{ marginBottom: '22px' }}>
                <h3 style={{ margin: '0 0 6px 0', fontSize: '1rem', fontWeight: 800, color: '#111827' }}>
                  Payment Summary — {paymentFor}
                </h3>
                <div
                  style={{
                    background: '#f8fafc',
                    border: '1px solid #e2e8f0',
                    borderRadius: '10px',
                    padding: '14px 18px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '8px',
                    fontSize: '0.85rem',
                  }}
                >
                  {summaryRows.map((row, idx) => (
                    <div
                      key={idx}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        gap: '12px',
                        borderBottom:
                          idx < summaryRows.length - 1 ? '1px dashed #e2e8f0' : 'none',
                        paddingBottom: idx < summaryRows.length - 1 ? '6px' : 0,
                      }}
                    >
                      <span style={{ color: '#64748b' }}>{row.label}</span>
                      <strong style={{ color: '#0f172a', textAlign: 'right' }}>{row.value}</strong>
                    </div>
                  ))}
                </div>
              </div>

              <div style={{ marginBottom: '24px' }}>
                <label
                  style={{
                    display: 'block',
                    fontSize: '0.78rem',
                    fontWeight: 800,
                    textTransform: 'uppercase',
                    letterSpacing: '1px',
                    color: '#334155',
                    marginBottom: '10px',
                  }}
                >
                  Select Your FPX Bank
                </label>

                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(145px, 1fr))',
                    gap: '10px',
                  }}
                >
                  {FPX_BANKS.map((bank) => {
                    const isSelected = bank.id === selectedBankId;
                    return (
                      <button
                        key={bank.id}
                        type="button"
                        onClick={() => setSelectedBankId(bank.id)}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '10px',
                          padding: '12px',
                          borderRadius: '10px',
                          border: isSelected ? '2px solid #0f172a' : '1px solid #cbd5e1',
                          background: isSelected ? '#f1f5f9' : '#ffffff',
                          cursor: 'pointer',
                          textAlign: 'left',
                        }}
                      >
                        <span
                          style={{
                            width: '34px',
                            height: '34px',
                            borderRadius: '8px',
                            background: bank.color,
                            color: bank.text,
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontWeight: 800,
                            fontSize: '0.72rem',
                            flexShrink: 0,
                          }}
                        >
                          {bank.short}
                        </span>
                        <span
                          style={{
                            fontSize: '0.82rem',
                            fontWeight: 700,
                            color: '#0f172a',
                            lineHeight: 1.2,
                          }}
                        >
                          {bank.name}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                {onCancel && (
                  <button
                    type="button"
                    onClick={onCancel}
                    style={{
                      flex: '1 1 180px',
                      padding: '14px',
                      borderRadius: '10px',
                      border: '1px solid #cbd5e1',
                      background: '#ffffff',
                      color: '#334155',
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    {cancelLabel}
                  </button>
                )}
                <button
                  type="submit"
                  style={{
                    flex: '2 1 240px',
                    padding: '14px',
                    borderRadius: '10px',
                    border: 'none',
                    background: '#0f172a',
                    color: '#ffffff',
                    fontWeight: 800,
                    cursor: 'pointer',
                  }}
                >
                  Proceed to {selectedBank.name} Login →
                </button>
              </div>
            </form>
          )}

          {/* STEP 2: LOG MASUK & LULUSKAN BAYARAN */}
          {step === 'login' && (
            <form onSubmit={handleApprovePayment}>
              <div
                style={{
                  background: selectedBank.color,
                  color: selectedBank.text,
                  padding: '16px 20px',
                  borderRadius: '10px',
                  marginBottom: '20px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <strong>{selectedBank.name} — FPX Secure Authorization</strong>
                <span style={{ fontSize: '0.8rem', fontWeight: 700 }}>
                  RM {Number(amount || 0).toFixed(2)}
                </span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: '22px' }}>
                <div>
                  <label
                    style={{
                      display: 'block',
                      fontSize: '0.75rem',
                      fontWeight: 700,
                      color: '#475569',
                      marginBottom: '6px',
                    }}
                  >
                    BANK USERNAME
                  </label>
                  <input
                    type="text"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '12px',
                      borderRadius: '8px',
                      border: '1px solid #cbd5e1',
                      boxSizing: 'border-box',
                    }}
                  />
                </div>

                <div>
                  <label
                    style={{
                      display: 'block',
                      fontSize: '0.75rem',
                      fontWeight: 700,
                      color: '#475569',
                      marginBottom: '6px',
                    }}
                  >
                    PASSWORD / SECURE TAC
                  </label>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '12px',
                      borderRadius: '8px',
                      border: '1px solid #cbd5e1',
                      boxSizing: 'border-box',
                    }}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', gap: '12px' }}>
                <button
                  type="button"
                  disabled={isProcessing}
                  onClick={() => setStep('select')}
                  style={{
                    flex: 1,
                    padding: '14px',
                    borderRadius: '10px',
                    border: '1px solid #cbd5e1',
                    background: '#ffffff',
                    color: '#334155',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  ← Change Bank
                </button>
                <button
                  type="submit"
                  disabled={isProcessing}
                  style={{
                    flex: 2,
                    padding: '14px',
                    borderRadius: '10px',
                    border: 'none',
                    background: '#16a34a',
                    color: '#ffffff',
                    fontWeight: 800,
                    cursor: isProcessing ? 'not-allowed' : 'pointer',
                    opacity: isProcessing ? 0.75 : 1,
                  }}
                >
                  {isProcessing
                    ? 'Mengunci Nombor Bib & Meluluskan...'
                    : `Approve RM ${Number(amount || 0).toFixed(2)}`}
                </button>
              </div>
            </form>
          )}

          {/* STEP 3: RESIT RASMI & NOMBOR BIB */}
          {step === 'receipt' && receiptData && (
            <div>
              <div
                style={{
                  background: '#ecfdf5',
                  border: '1px solid #a7f3d0',
                  borderRadius: '12px',
                  padding: '22px',
                  textAlign: 'center',
                  marginBottom: '22px',
                }}
              >
                <div style={{ fontSize: '2.4rem', marginBottom: '6px' }}>✅</div>
                <h3 style={{ margin: '0 0 4px 0', color: '#065f46', fontSize: '1.25rem', fontWeight: 800 }}>
                  FPX Payment Approved!
                </h3>
                <p style={{ margin: 0, color: '#047857', fontSize: '0.85rem' }}>
                  Transaction Ref: <strong>{receiptData.fpxTxnId}</strong> · {receiptData.bankName}
                </p>
              </div>

              <div
                style={{
                  background: '#f8fafc',
                  border: '1px solid #e2e8f0',
                  borderRadius: '10px',
                  padding: '16px 20px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '10px',
                  marginBottom: '22px',
                  fontSize: '0.9rem',
                }}
              >
                {(receiptData.rows || []).map((row, idx) => (
                  <div
                    key={idx}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: row.highlight ? '10px 12px' : '4px 0',
                      background: row.highlight ? '#E7F6EE' : 'transparent',
                      borderRadius: row.highlight ? '8px' : 0,
                      border: row.highlight ? '1px solid #86EFAC' : 'none',
                    }}
                  >
                    <span style={{ color: '#475569', fontWeight: row.highlight ? 700 : 500 }}>
                      {row.label}
                    </span>
                    <strong
                      style={{
                        color: '#0f172a',
                        fontSize: row.highlight ? '1.15rem' : '0.9rem',
                      }}
                    >
                      {row.value}
                    </strong>
                  </div>
                ))}

                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    borderTop: '1px solid #cbd5e1',
                    paddingTop: '10px',
                    marginTop: '4px',
                    fontWeight: 800,
                    fontSize: '1rem',
                  }}
                >
                  <span>Total Paid</span>
                  <span>RM {Number(receiptData.amount ?? amount ?? 0).toFixed(2)}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={onDone || onCancel}
                style={{
                  width: '100%',
                  padding: '14px',
                  borderRadius: '10px',
                  border: 'none',
                  background: '#0f172a',
                  color: '#ffffff',
                  fontWeight: 800,
                  cursor: 'pointer',
                }}
              >
                {doneLabel}
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
