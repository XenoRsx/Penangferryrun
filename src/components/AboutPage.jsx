import React from 'react';
import { EVENT_INFO, CONTACT_INFO, SOCIAL_LINKS, RACE_CATEGORIES } from '../data/eventData';

export default function AboutPage({ onBackHome, onRegister }) {
  return (
    <div className="subpage-wrap">
      <div className="page-header-strip">
        <div className="container page-header-inner">
          <div>
            <button type="button" className="back-pill" onClick={onBackHome}>
              ← Back to Event Overview
            </button>
            <h1>About the Run</h1>
            <p>A waterfront heritage run along George Town&apos;s coast.</p>
          </div>
        </div>
      </div>

      <div className="container subpage-body">
        <div className="about-grid">
          <div className="about-main panel-card">
            <h2>Run for Our Ferry. Run for Our Heritage.</h2>
            <p>
              {EVENT_INFO.organizer} brings runners along Penang&apos;s historic ferry waterfront,
              celebrating the iconic double-ended ferry.
            </p>
            <div className="about-facts">
              <div>
                <small>Date</small>
                <strong>{EVENT_INFO.dateLabel}</strong>
              </div>
              <div>
                <small>Flag-off</small>
                <strong>{EVENT_INFO.firstFlagOff}</strong>
              </div>
              <div>
                <small>Venue</small>
                <strong>{EVENT_INFO.shortVenue}</strong>
              </div>
            </div>
            <h3>What to Expect</h3>
            <ul className="check-list">
              <li>Coastal 6 KM &amp; 12 KM routes</li>
              <li>3D Penang Ferry finisher medal</li>
              <li>RM 20,000+ lucky draw</li>
            </ul>
            <button type="button" className="btn btn-primary" onClick={onRegister}>
              Register Now
            </button>
          </div>

          <aside className="about-side panel-card">
            <h3>Visit Us</h3>
            <address className="about-address">{CONTACT_INFO.address}</address>
            <p className="about-contact">
              <a href={`mailto:${CONTACT_INFO.email}`}>{CONTACT_INFO.email}</a>
            </p>
            <p className="about-contact">
              <a href={`tel:${CONTACT_INFO.phone.replace(/\s/g, '')}`}>{CONTACT_INFO.phone}</a>
            </p>

            <h3>Follow Us</h3>
            <div className="footer-social">
              {SOCIAL_LINKS.map((social) => (
                <a
                  key={social.id}
                  className="social-badge"
                  href={social.url}
                  target="_blank"
                  rel="noreferrer"
                  title={social.name}
                  aria-label={social.name}
                >
                  {social.label}
                </a>
              ))}
            </div>

            <h3>Categories</h3>
            <ul className="about-cats">
              {RACE_CATEGORIES.map((cat) => (
                <li key={cat.id}>
                  <strong>{cat.distance}</strong> — {cat.title}
                </li>
              ))}
            </ul>
          </aside>
        </div>
      </div>
    </div>
  );
}
