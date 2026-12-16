import React from 'react';
import { EVENT_INFO, CONTACT_INFO, RACE_CATEGORIES, SOCIAL_LINKS } from '../data/eventData';
import SocialLinks from './SocialLinks';

export default function AboutPage({
  onBackHome,
  onRegister,
  event = EVENT_INFO,
  contact = CONTACT_INFO,
  categories = RACE_CATEGORIES,
  socials = SOCIAL_LINKS,
}) {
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
            <h2>From the Straits to the Streets.</h2>
            <p>
              A waterfront heritage run celebrating Penang&apos;s iconic double-ended ferry.
            </p>
            <div className="about-facts">
              <div>
                <small>Date</small>
                <strong>{event.dateLabel}</strong>
              </div>
              <div>
                <small>Flag-off</small>
                <strong>{event.firstFlagOff}</strong>
              </div>
              <div>
                <small>Venue</small>
                <strong>{event.shortVenue}</strong>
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
            <address className="about-address">{contact.address}</address>
            <p className="about-contact">
              <a href={`mailto:${contact.email}`}>{contact.email}</a>
            </p>
            <p className="about-contact">
              <a href={`tel:${contact.phone.replace(/\s/g, '')}`}>{contact.phone}</a>
            </p>

            <h3>Follow Us</h3>
            <div className="footer-social">
              <SocialLinks links={socials} />
            </div>

            <h3>Categories</h3>
            <ul className="about-cats">
              {categories.map((cat) => (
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
