import React, { useRef, useState } from 'react';
import {
  JERSEY_SIZES,
  RACE_CATEGORIES,
  RUNNER_PACKAGES,
  ADD_ON_ITEMS,
  getPackagePrice,
  getAddOnTotal,
} from '../data/eventData';
import PurchaseSummaryModal from './PurchaseSummaryModal';

export default function RegistrationPage({
  formData,
  setFormData,
  categories = RACE_CATEGORIES,
  packages = RUNNER_PACKAGES,
  addOnItems = ADD_ON_ITEMS,
  lastReceipt,
  onBackHome,
  onProceedToFpx,
  onOpenImage,
}) {
  const [showReview, setShowReview] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [phoneError, setPhoneError] = useState('');
  const [ageError, setAgeError] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [consentError, setConsentError] = useState('');
  const phoneRef = useRef(null);
  const ageRef = useRef(null);
  const consentRef = useRef(null);

  const selectedCategory =
    categories.find((cat) => cat.id === formData.categoryId) || categories[1] || categories[0];
  const selectedPackage =
    packages.find((pkg) => pkg.id === formData.packageId) || packages[0];
  const packagePrice = getPackagePrice(selectedPackage, selectedCategory.id);
  const addOns = formData.addOns || {};
  const addOnTotal = getAddOnTotal(addOns);
  const totalAmount = packagePrice + addOnTotal;
  const selectedAddOnList = addOnItems.filter((item) => (addOns[item.id] || 0) > 0).map(
    (item) => ({
      id: item.id,
      name: item.name,
      price: item.price,
      qty: addOns[item.id],
      subtotal: Math.round(item.price * addOns[item.id] * 100) / 100,
    })
  );

  const countPhoneDigits = (value) => String(value || '').replace(/\D/g, '').length;

  const validatePhone = (value) => {
    if (countPhoneDigits(value) < 10) {
      setPhoneError('No. telefon mesti 10 angka atau lebih.');
      return false;
    }
    setPhoneError('');
    return true;
  };

  const validateAge = (value) => {
    const age = Number(value);
    if (value === '' || value === null || value === undefined || !Number.isFinite(age)) {
      setAgeError('Sila masukkan umur anda.');
      return false;
    }
    if (age < 5 || age > 100) {
      setAgeError('Umur mesti antara 5 dan 100 tahun.');
      return false;
    }
    setAgeError('');
    return true;
  };

  const validateConsent = (value) => {
    if (!value) {
      setConsentError('Please tick the consent checkbox to continue with your registration.');
      return false;
    }
    setConsentError('');
    return true;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handlePhoneChange = (e) => {
    const { value } = e.target;
    setFormData((prev) => ({ ...prev, phone: value }));
    if (phoneError && countPhoneDigits(value) >= 10) setPhoneError('');
  };

  const handleAgeChange = (e) => {
    const { value } = e.target;
    setFormData((prev) => ({ ...prev, age: value }));
    if (ageError && value !== '') validateAge(value);
  };

  const setAddOnQty = (id, delta) => {
    setFormData((prev) => {
      const current = prev.addOns?.[id] || 0;
      const next = Math.max(0, current + delta);
      const nextAddOns = { ...(prev.addOns || {}) };
      if (next === 0) {
        delete nextAddOns[id];
      } else {
        nextAddOns[id] = next;
      }
      return { ...prev, addOns: nextAddOns };
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitError('');
    if (!validatePhone(formData.phone)) {
      phoneRef.current?.focus();
      return;
    }
    if (!validateAge(formData.age)) {
      ageRef.current?.focus();
      return;
    }
    if (!validateConsent(formData.consent)) {
      consentRef.current?.focus();
      return;
    }
    // Tunjuk popup ringkasan pembelian dahulu; pembayaran FPX hanya bermula selepas pesanan disahkan.
    setShowReview(true);
  };

  const handleConfirmPayment = async () => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    setSubmitError('');
    try {
      await onProceedToFpx({
        category: selectedCategory,
        pkg: selectedPackage,
        addOns: selectedAddOnList,
        totalAmount,
      });
    } catch (err) {
      console.error('[Registration] Ralat memproses pendaftaran:', err);
      setShowReview(false);
      setSubmitError(
        err?.message
          ? `Ralat memproses pendaftaran: ${err.message}`
          : 'Ralat memproses pendaftaran. Sila cuba lagi.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const reviewRows = [
    { label: 'Runner Name', value: formData.fullName.trim() || '—' },
    { label: 'IC / Passport No.', value: formData.icNumber.trim() || '—' },
    { label: 'Email (E-Ticket)', value: formData.email.trim() || '—' },
    { label: 'Mobile Number', value: formData.phone.trim() || '—' },
    {
      label: 'Gender / Age',
      value: `${formData.gender || 'Male'}${
        formData.age ? ` · ${formData.age} yrs` : ''
      }`,
    },
    {
      label: 'Distance Category',
      value: `${selectedCategory.distance} — ${selectedCategory.title}`,
    },
    { label: 'Package Tier', value: `${selectedPackage.name} Package` },
    {
      label: 'Add-Ons',
      value:
        selectedAddOnList.length > 0
          ? selectedAddOnList.map((a) => `${a.name} ×${a.qty}`).join(', ')
          : 'None',
    },
    { label: 'Jersey Size', value: formData.size },
    { label: 'Emergency Contact', value: formData.emergency.trim() || '—' },
  ];

  return (
    <div className="subpage-wrap">
      <div className="page-header-strip">
        <div className="container page-header-inner">
          <div>
            <button type="button" className="back-pill" onClick={onBackHome}>
              ← Back to Event Overview
            </button>
            <h1>Participant Registration</h1>
            <p>
              Choose your distance, package and add-ons, then pay securely (card or FPX).
            </p>
          </div>
          <div className="total-summary-chip">
            <small>Total Entry Fee</small>
            <strong>RM {totalAmount.toFixed(2)}</strong>
            <span>
              {selectedCategory.distance} · {selectedPackage.name} Package
            </span>
          </div>
        </div>
      </div>

      <div className="container subpage-body">
        {lastReceipt && (
          <div className="alert-success" role="status">
            <strong>Registration Confirmed — Bib #{lastReceipt.bib}</strong>
            <p>
              {lastReceipt.fullName} ({lastReceipt.category} · {lastReceipt.pkg} · Size{' '}
              {lastReceipt.size}
              {lastReceipt.age ? ` · ${lastReceipt.age} yrs` : ''}) paid{' '}
              <strong>RM {lastReceipt.amount}.00</strong> via{' '}
              <strong>FPX ({lastReceipt.bankName})</strong> · Reference:{' '}
              <code>{lastReceipt.fpxTxnId}</code>
            </p>
          </div>
        )}

        <div className="register-layout">
          <div className="panel-card">
            <form onSubmit={handleSubmit}>
              {submitError && (
                <div className="alert-error" role="alert">
                  {submitError}
                </div>
              )}
              <div className="form-step-label">1. Select Distance Category</div>
              <div className="selector-grid two-col">
                {categories.map((cat) => {
                  const active = formData.categoryId === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      className={`choice-tile ${active ? 'active' : ''}`}
                      onClick={() => setFormData((prev) => ({ ...prev, categoryId: cat.id }))}
                    >
                      <div className="choice-tile-top">
                        <span className="choice-distance">{cat.distance}</span>
                        <span className="choice-price">RM {cat.price}</span>
                      </div>
                      <strong>{cat.title}</strong>
                      <small>
                        Flag-off {cat.flagOff} · {cat.minAge}
                      </small>
                    </button>
                  );
                })}
              </div>

              <div className="form-step-label" style={{ marginTop: '1.65rem' }}>
                2. Select Package Tier
              </div>
              <div className="selector-grid three-col">
                {packages.map((pkg) => {
                  const active = formData.packageId === pkg.id;
                  return (
                    <button
                      key={pkg.id}
                      type="button"
                      className={`choice-tile ${active ? 'active' : ''}`}
                      onClick={() => setFormData((prev) => ({ ...prev, packageId: pkg.id }))}
                    >
                      <div className="choice-tile-top">
                        <span className="choice-distance">{pkg.name}</span>
                        <span className="choice-price">
                          RM {getPackagePrice(pkg, selectedCategory.id)}
                        </span>
                      </div>
                      <small>{pkg.badge}</small>
                    </button>
                  );
                })}
              </div>

              <div className="form-step-label" style={{ marginTop: '1.75rem' }}>
                3. Add-On Merchandise <span className="step-optional">(optional)</span>
              </div>
              <p className="field-note" style={{ marginBottom: '0.75rem' }}>
                Free woven bag with any add-on.
              </p>
              <div className="addon-select-grid">
                {addOnItems.map((item) => {
                  const qty = addOns[item.id] || 0;
                  return (
                    <div
                      key={item.id}
                      className={`addon-select-item ${qty > 0 ? 'active' : ''}`}
                    >
                      <div className="addon-select-info">
                        <strong>{item.name}</strong>
                        <span>RM {item.price.toFixed(2)}</span>
                      </div>
                      <div className="qty-stepper">
                        <button
                          type="button"
                          onClick={() => setAddOnQty(item.id, -1)}
                          disabled={qty === 0}
                          aria-label={`Remove one ${item.name}`}
                        >
                          −
                        </button>
                        <span aria-live="polite">{qty}</span>
                        <button
                          type="button"
                          onClick={() => setAddOnQty(item.id, 1)}
                          aria-label={`Add one ${item.name}`}
                        >
                          +
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="form-step-label" style={{ marginTop: '1.75rem' }}>
                4. Runner Information
              </div>
              <div className="form-grid">
                <div className="form-group">
                  <label htmlFor="fullName">Full Name (as per IC / Passport)</label>
                  <input
                    type="text"
                    id="fullName"
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleChange}
                    required
                    placeholder="Ahmad Syafiq Bin Roslan"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="icNumber">IC / Passport Number</label>
                  <input
                    type="text"
                    id="icNumber"
                    name="icNumber"
                    value={formData.icNumber}
                    onChange={handleChange}
                    required
                    placeholder="940518-07-5123"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="email">Email Address (for E-Ticket)</label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    placeholder="runner@example.com"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="phone">Mobile Number</label>
                  <input
                    type="tel"
                    id="phone"
                    name="phone"
                    ref={phoneRef}
                    value={formData.phone}
                    onChange={handlePhoneChange}
                    onBlur={(e) => {
                      if (e.target.value.trim()) validatePhone(e.target.value);
                    }}
                    required
                    placeholder="+60 12-345 6789"
                    className={phoneError ? 'input-error' : undefined}
                    aria-invalid={Boolean(phoneError)}
                    aria-describedby={phoneError ? 'phone-error' : undefined}
                  />
                  {phoneError && (
                    <small className="field-error" id="phone-error" role="alert">
                      {phoneError}
                    </small>
                  )}
                </div>

                <div className="form-group">
                  <label htmlFor="gender">Gender</label>
                  <select
                    id="gender"
                    name="gender"
                    value={formData.gender || 'Male'}
                    onChange={handleChange}
                    required
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="age">Age (years)</label>
                  <input
                    type="number"
                    id="age"
                    name="age"
                    ref={ageRef}
                    value={formData.age ?? ''}
                    onChange={handleAgeChange}
                    onBlur={(e) => {
                      if (e.target.value !== '') validateAge(e.target.value);
                    }}
                    min="5"
                    max="100"
                    step="1"
                    inputMode="numeric"
                    required
                    placeholder="30"
                    className={ageError ? 'input-error' : undefined}
                    aria-invalid={Boolean(ageError)}
                    aria-describedby={ageError ? 'age-error' : undefined}
                  />
                  {ageError && (
                    <small className="field-error" id="age-error" role="alert">
                      {ageError}
                    </small>
                  )}
                  <small className="field-note">
                    Used to place you in the correct Men/Women Open or Veteran bib category.
                  </small>
                </div>

                <div className="form-group">
                  <div className="label-row">
                    <label htmlFor="size">Event Jersey Size (3XS – 7XL)</label>
                    <button
                      type="button"
                      className="link-inline"
                      onClick={() =>
                        onOpenImage(
                          selectedCategory.sizeChartImage,
                          `${selectedCategory.distance} Event Jersey Size Chart`
                        )
                      }
                    >
                      View Size Chart
                    </button>
                  </div>
                  <select id="size" name="size" value={formData.size} onChange={handleChange}>
                    {JERSEY_SIZES.map((s) => (
                      <option key={s.size} value={s.size}>
                        {s.size} — Chest {s.chest} · Length {s.length}
                      </option>
                    ))}
                  </select>
                  <small className="field-note">
                    No size changes after registration.
                  </small>
                </div>

                <div className="form-group">
                  <label htmlFor="emergency">Emergency Contact Name &amp; Phone</label>
                  <input
                    type="text"
                    id="emergency"
                    name="emergency"
                    value={formData.emergency}
                    onChange={handleChange}
                    required
                    placeholder="Farah — +60 19-876 5432"
                  />
                </div>

                <div className="form-group full" style={{ marginTop: '1rem' }}>
                  <div className="form-step-label" style={{ marginBottom: '0.75rem' }}>
                    5. Consent for Personal Data Processing
                  </div>
                  <div className={`consent-box ${consentError ? 'has-error' : ''}`}>
                    <p className="consent-text">
                      <strong>Personal Data Protection Notice:</strong> I confirm that the personal
                      data I have provided in this registration form — my full name, IC / passport
                      number, email address, mobile number, gender, age, emergency contact, jersey
                      size and add-on orders — is true, accurate and complete. I consent to the
                      organiser of the Penang Ferry International Run collecting, recording,
                      storing, using and processing this personal data to register and manage my
                      participation, assign my race category, bib number and entitlements, issue my
                      E-Ticket, contact me regarding event updates and emergencies, publish race
                      results, and comply with legal and regulatory requirements, in accordance with
                      the Personal Data Protection Act 2010 (PDPA) of Malaysia. I understand that
                      providing this consent is necessary to complete my registration, that my data
                      will only be disclosed to authorised parties such as the payment gateway
                      (Stripe / FPX), timing and results partners, medical and emergency services
                      and relevant authorities, and that I may withdraw my consent or request
                      access to or correction of my personal data by contacting the organiser.
                    </p>
                    <label className="consent-check" htmlFor="dataConsent">
                      <input
                        type="checkbox"
                        id="dataConsent"
                        name="dataConsent"
                        ref={consentRef}
                        checked={Boolean(formData.consent)}
                        onChange={(e) => {
                          const checked = e.target.checked;
                          setFormData((prev) => ({ ...prev, consent: checked }));
                          if (checked) setConsentError('');
                        }}
                        aria-invalid={Boolean(consentError)}
                        aria-describedby={consentError ? 'consent-error' : undefined}
                      />
                      <span>
                        I have read and understood the Personal Data Protection Notice above, and I
                        voluntarily consent to the collection and processing of my personal data for
                        the purposes stated.
                      </span>
                    </label>
                    {consentError && (
                      <small className="field-error" id="consent-error" role="alert">
                        {consentError}
                      </small>
                    )}
                  </div>
                </div>

                <div className="form-group full" style={{ marginTop: '0.5rem' }}>
                  <button
                    type="submit"
                    className="btn btn-primary btn-full btn-lg"
                    disabled={isSubmitting}
                  >
                    Pay with Card / FPX (RM {totalAmount.toFixed(2)}) →
                  </button>
                </div>
              </div>
            </form>
          </div>

          <aside className="sidebar-stack">
            <div className="panel-card">
              <div className="summary-card-head">
                <h4>Registration Summary</h4>
                <span className="fpx-chip">Secure Checkout</span>
              </div>

              <div className="mini-kit-preview">
                <img
                  src={selectedCategory.jerseyImage}
                  alt={`${selectedCategory.distance} Event Jersey`}
                  onClick={() =>
                    onOpenImage(
                      selectedCategory.jerseyImage,
                      `${selectedCategory.distance} Event Jersey`
                    )
                  }
                />
                <img
                  src={selectedCategory.medalImage}
                  alt={`${selectedCategory.distance} Finisher Medal`}
                  onClick={() =>
                    onOpenImage(
                      selectedCategory.medalImage,
                      `${selectedCategory.distance} Finisher Medal`
                    )
                  }
                />
              </div>

              <div className="summary-line">
                <span>Distance</span>
                <strong>
                  {selectedPackage.fixedPrice ? '6 KM + 12 KM' : selectedCategory.distance}
                </strong>
              </div>
              <div className="summary-line">
                <span>{selectedPackage.name} Package</span>
                <strong>RM {packagePrice}.00</strong>
              </div>
              {selectedAddOnList.length > 0 && (
                <div className="summary-line">
                  <span>
                    Add-Ons ({selectedAddOnList.reduce((n, a) => n + a.qty, 0)} item
                    {selectedAddOnList.reduce((n, a) => n + a.qty, 0) === 1 ? '' : 's'})
                  </span>
                  <strong>RM {addOnTotal.toFixed(2)}</strong>
                </div>
              )}
              <div className="summary-line">
                <span>Jersey Size</span>
                <strong>{formData.size}</strong>
              </div>
              <div className="summary-line">
                <span>Gender</span>
                <strong>{formData.gender || 'Male'}</strong>
              </div>
              <div className="summary-line">
                <span>Age</span>
                <strong>{formData.age ? `${formData.age} years` : '—'}</strong>
              </div>
              <div className="summary-total">
                <span>Total Payable</span>
                <strong>RM {totalAmount.toFixed(2)}</strong>
              </div>
              <ul className="summary-inclusions">
                {selectedPackage.inclusions.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              {selectedAddOnList.length > 0 && (
                <ul className="summary-inclusions">
                  {selectedAddOnList.map((a) => (
                    <li key={a.id}>
                      {a.name} ×{a.qty} — RM {a.subtotal.toFixed(2)}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </aside>
        </div>
      </div>

      {showReview && (
        <PurchaseSummaryModal
          rows={reviewRows}
          amount={totalAmount}
          busy={isSubmitting}
          onConfirm={handleConfirmPayment}
          onCancel={() => {
            if (!isSubmitting) setShowReview(false);
          }}
        />
      )}
    </div>
  );
}
