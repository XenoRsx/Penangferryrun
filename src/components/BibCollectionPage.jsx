import React, { useState } from 'react';
import { KIT_COLLECTION_INFO, findRunner } from '../data/eventData';

export default function BibCollectionPage({ participants = [], onBackHome, onRegister }) {
  const [query, setQuery] = useState('');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const handleCheck = (e) => {
    e.preventDefault();
    try {
      const found = findRunner(participants, query);
      if (found) {
        setResult(found);
        setError('');
      } else {
        setResult(null);
        setError('No registration found. Check your IC, email, phone or bib number.');
      }
    } catch (err) {
      console.error('[Bib Collection] Ralat menyemak pendaftaran:', err);
      setResult(null);
      setError('Ralat menyemak pendaftaran. Sila cuba lagi.');
    }
  };

  return (
    <div className="subpage-wrap">
      <div className="page-header-strip">
        <div className="container page-header-inner">
          <div>
            <button type="button" className="back-pill" onClick={onBackHome}>
              ← Back to Event Overview
            </button>
            <h1>Bib Collection</h1>
            <p>Check your bib number and collection status.</p>
          </div>
        </div>
      </div>

      <div className="container subpage-body">
        <div className="bib-grid">
          <div className="panel-card">
            <div className="form-step-label">Find your bib</div>
            <form onSubmit={handleCheck} className="bib-search-form">
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="IC / Passport, email, phone or bib no."
                aria-label="Search participant"
                required
              />
              <button type="submit" className="btn btn-primary">Check</button>
            </form>
            {error && <p className="alert-error" role="alert">{error}</p>}

            <div className="bib-collect-info">
              <h3>Collection details</h3>
              <div className="collection-facts">
                <div>
                  <small>Venue</small>
                  <strong>{KIT_COLLECTION_INFO.venue}</strong>
                </div>
                <div>
                  <small>Date</small>
                  <strong>{KIT_COLLECTION_INFO.date}</strong>
                </div>
                <div>
                  <small>Time</small>
                  <strong>{KIT_COLLECTION_INFO.time}</strong>
                </div>
              </div>
              <p className="field-note">Bring your IC/Passport and E-ticket.</p>
            </div>
          </div>

          <div className="panel-card">
            {result ? (
              <>
                <div className="bib-pass">
                  <div className="bib-pass-head" style={result.bibColor ? { background: result.bibColor } : undefined}>
                    <span>Penang Ferry International Run</span>
                    <span>{result.category}</span>
                  </div>
                  <div className="bib-pass-number">{result.bib}</div>
                  <div className="bib-pass-name">{result.fullName}</div>
                  <div className="bib-pass-meta">
                    <span>{result.pkg} Package</span>
                    <span>Size {result.size}</span>
                    {result.bibCategory && <span>{result.bibCategory}</span>}
                  </div>
                  <div className={`bib-status ${result.kitCollected ? 'done' : 'pending'}`}>
                    {result.kitCollected ? 'Collected ✓' : 'Pending collection'}
                  </div>
                </div>
                <ul className="summary-inclusions">
                  <li>Name: {result.fullName}</li>
                  <li>Category: {result.category}</li>
                  <li>Package: {result.pkg}</li>
                  <li>Jersey size: {result.size}</li>
                  <li>Status: {result.kitCollected ? 'Collected' : 'Pending'}</li>
                </ul>
              </>
            ) : (
              <div className="bib-empty">
                <p className="bib-empty-title">Your bib pass appears here</p>
                <p className="field-note">Enter your details and tap Check.</p>
                <button type="button" className="btn btn-outline-dark" onClick={onRegister}>
                  Not registered yet? Register
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
