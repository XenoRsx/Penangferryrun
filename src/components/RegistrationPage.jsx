import React from 'react';
import { JERSEY_SIZES, RACE_CATEGORIES, RUNNER_PACKAGES } from '../data/eventData';

export default function RegistrationPage({
  formData,
  setFormData,
  lastReceipt,
  onBackHome,
  onProceedToFpx,
  onOpenImage,
}) {
  const selectedCategory =
    RACE_CATEGORIES.find((cat) => cat.id === formData.categoryId) || RACE_CATEGORIES[1];
  const selectedPackage =
    RUNNER_PACKAGES.find((pkg) => pkg.id === formData.packageId) || RUNNER_PACKAGES[0];
  const totalAmount = selectedCategory.price + selectedPackage.addOnPrice;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onProceedToFpx({
      category: selectedCategory,
      pkg: selectedPackage,
      totalAmount,
    });
  };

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
              Select your distance (5 KM or 10 KM), choose a runner package (Normal, Elite, or VIP), and complete payment via FPX Online Banking.
            </p>
          </div>
          <div className="total-summary-chip">
            <small>Total Entry Fee</small>
            <strong>RM {totalAmount}.00</strong>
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
              {lastReceipt.size}) paid <strong>RM {lastReceipt.amount}.00</strong> via{' '}
              <strong>FPX ({lastReceipt.bankName})</strong> · Reference:{' '}
              <code>{lastReceipt.fpxTxnId}</code>
            </p>
          </div>
        )}

        <div className="register-layout">
          <div className="panel-card">
            <form onSubmit={handleSubmit}>
              <div className="form-step-label">1. Select Distance Category</div>
              <div className="selector-grid two-col">
                {RACE_CATEGORIES.map((cat) => {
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
                {RUNNER_PACKAGES.map((pkg) => {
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
                          {pkg.addOnPrice === 0 ? 'Standard' : `+RM ${pkg.addOnPrice}`}
                        </span>
                      </div>
                      <small>{pkg.badge}</small>
                    </button>
                  );
                })}
              </div>

              <div className="form-step-label" style={{ marginTop: '1.75rem' }}>
                3. Runner Information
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
                    value={formData.phone}
                    onChange={handleChange}
                    required
                    placeholder="+60 12-345 6789"
                  />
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
                    Note: Strictly no size changes after registration.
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

                <div className="form-group full" style={{ marginTop: '0.5rem' }}>
                  <button type="submit" className="btn btn-primary btn-full btn-lg">
                    Proceed to FPX Online Banking (RM {totalAmount}.00) →
                  </button>
                </div>
              </div>
            </form>
          </div>

          <aside className="sidebar-stack">
            <div className="panel-card">
              <div className="summary-card-head">
                <h4>Registration Summary</h4>
                <span className="fpx-chip">FPX Checkout</span>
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
                <span>
                  {selectedCategory.distance} — {selectedCategory.title}
                </span>
                <strong>RM {selectedCategory.price}.00</strong>
              </div>
              <div className="summary-line">
                <span>{selectedPackage.name} Package</span>
                <strong>
                  {selectedPackage.addOnPrice === 0
                    ? 'RM 0.00'
                    : `RM ${selectedPackage.addOnPrice}.00`}
                </strong>
              </div>
              <div className="summary-line">
                <span>Jersey Size</span>
                <strong>{formData.size}</strong>
              </div>
              <div className="summary-total">
                <span>Total Payable</span>
                <strong>RM {totalAmount}.00</strong>
              </div>
              <ul className="summary-inclusions">
                {selectedPackage.inclusions.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
