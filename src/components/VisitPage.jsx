import React, { useState } from 'react';
import { PARKING_SPOTS, NEARBY_HOTELS } from '../data/eventData';

const TABS = [
  { id: 'parking', label: 'Parking' },
  { id: 'hotels', label: 'Nearest Hotels' },
];

const mapsUrl = (name) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${name}, Penang`)}`;

export default function VisitPage({ onBackHome }) {
  const [activeTab, setActiveTab] = useState('parking');
  const items = activeTab === 'parking' ? PARKING_SPOTS : NEARBY_HOTELS;

  return (
    <div className="subpage-wrap">
      <div className="page-header-strip">
        <div className="container page-header-inner">
          <div>
            <button type="button" className="back-pill" onClick={onBackHome}>
              ← Back to Event Overview
            </button>
            <h1>Parking &amp; Hotels</h1>
            <p>Nearest options to Penang Ferry Museum, Pengkalan Weld.</p>
          </div>
        </div>
      </div>

      <div className="container subpage-body">
        <div className="visit-tabs" role="tablist" aria-label="Parking or hotels">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              className={`visit-tab ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="visit-grid">
          {items.map((item) => (
            <article className="visit-card" key={item.name}>
              <div className="visit-card-head">
                <h3>{item.name}</h3>
                {item.badge && <span className="visit-badge">{item.badge}</span>}
              </div>
              <p className="visit-distance">{item.distance}</p>
              <p>{item.note}</p>
              <a
                className="btn btn-outline-dark btn-sm"
                href={mapsUrl(item.name)}
                target="_blank"
                rel="noreferrer"
              >
                Open in Maps ↗
              </a>
            </article>
          ))}
        </div>

        <p className="visit-note">Distances are approximate. Please verify availability.</p>
      </div>
    </div>
  );
}
