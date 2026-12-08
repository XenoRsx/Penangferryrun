import React from 'react';
import { RACE_RESULTS } from '../data/eventData';

export default function ResultPage({ onBackHome, results = RACE_RESULTS }) {
  return (
    <div className="subpage-wrap">
      <div className="page-header-strip">
        <div className="container page-header-inner">
          <div>
            <button type="button" className="back-pill" onClick={onBackHome}>
              ← Back to Event Overview
            </button>
            <h1>Race Results</h1>
            <p>Results and photos from past editions.</p>
          </div>
        </div>
      </div>

      <div className="container subpage-body">
        <div className="results-grid">
          {results.map((result) => (
            <article key={result.year} className="result-card">
              <span className="result-year-badge">{result.year}</span>
              <a
                className="result-cover"
                href={result.albumUrl || '#'}
                target="_blank"
                rel="noreferrer"
                aria-label={`View ${result.label} photo album`}
              >
                <img src={result.coverImage || '/logoferry.png'} alt={`${result.label} photo album`} loading="lazy" />
                <span className="result-cover-cta">View album ↗</span>
              </a>
              <div className="result-body">
                <h3>{result.label}</h3>
                <p>Results &amp; photos.</p>
                <div className="result-actions">
                  <a
                    className="btn btn-primary btn-sm"
                    href={result.albumUrl || '#'}
                    target="_blank"
                    rel="noreferrer"
                  >
                    View Results &amp; Photos
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
