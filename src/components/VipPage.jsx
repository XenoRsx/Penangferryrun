import React, { useState } from 'react';
import { RUNNER_PACKAGES } from '../data/eventData';

const VIP_TABS = [
  { id: 'experience', label: 'Experience' },
  { id: 'inclusions', label: 'All Inclusions' },
  { id: 'legacy', label: 'Museum Legacy' },
  { id: 'faq', label: 'FAQ' },
];

const HIGHLIGHTS = [
  {
    icon: '🚢',
    title: 'Run Both Routes',
    text: 'Both the 6 KM and 12 KM entries are included — one weekend, two medals, zero compromises.',
  },
  {
    icon: '🧳',
    title: 'Everything From Elite',
    text: 'All exclusive merchandise items, the Elite running tee, premium trolley bag and 10+ sponsor goodies.',
  },
  {
    icon: '👕',
    title: 'VIP Special Design Tee',
    text: 'A limited-edition VIP tee design that is never sold publicly — only 50 made for the 2027 edition.',
  },
  {
    icon: '🍳',
    title: 'Private Breakfast Lounge',
    text: 'Relax before flag-off at the ferry rooftop or the VIP tent with a private breakfast spread.',
  },
  {
    icon: '🏛️',
    title: 'Name at the Museum',
    text: 'Your name is elegantly engraved on a display plate at the Penang Ferry Museum — permanently.',
  },
  {
    icon: '⚡',
    title: 'Priority Treatment',
    text: 'Priority race kit collection and a dedicated VIP runner support line throughout the weekend.',
  },
];

const FAQ_ITEMS = [
  {
    q: 'How many VIP slots are available?',
    a: 'Only 50 VIP Runner places are released for the 2027 edition, and each is tied to the engraved museum plate. Once sold out, the tier closes for the year.',
  },
  {
    q: 'Can I still choose a distance?',
    a: 'No need — the VIP package already covers both the 6 KM and the 12 KM entries, so you can run either (or both) and keep both finisher medals.',
  },
  {
    q: 'When do I get the VIP special tee?',
    a: 'The VIP special design tee is included in your VIP race kit, collected together with your bib and other merchandise at the Priority Collection counter.',
  },
  {
    q: 'How does the museum name plate work?',
    a: 'Your registered full name is engraved exactly as it appears on your IC/passport. The plate is installed at the Penang Ferry Museum display wall after the event. Name changes are not allowed after the engraving cut-off date.',
  },
  {
    q: 'Is the private lounge accessible to companions?',
    a: 'The VIP runner has lounge access. Companion passes can be requested from the secretariat before the event, subject to availability.',
  },
];
export default function VipPage({ currentEvent, onBackHome, onRegister }) {
  const vip = RUNNER_PACKAGES.find((pkg) => pkg.id === 'vip') || RUNNER_PACKAGES[0];
  const [activeTab, setActiveTab] = useState('experience');
  const [engraveName, setEngraveName] = useState('');
  const [openFaq, setOpenFaq] = useState(0);

  const plateName = engraveName.trim() || 'YOUR NAME';
  const eventYear = currentEvent?.year || '2027';

  return (
    <div className="vip-page">
      <div className="page-header-strip vip-header">
        <div className="container page-header-inner">
          <div>
            <button type="button" className="back-pill" onClick={onBackHome}>
              ← Back to Event Overview
            </button>
            <span className="pill-label gold">VIP Runner · Limited to 50 pax</span>
            <h1>VIP Runner Experience</h1>
            <p>
              The ultimate Penang Ferry heritage experience — both routes, every exclusive merch item,
              a private breakfast lounge, and your name permanently engraved at the museum.
            </p>
          </div>
          <div className="total-summary-chip">
            <small>VIP Entry · Both Distances</small>
            <strong>RM {vip.fixedPrice}</strong>
            <span>6 KM + 12 KM · All-inclusive</span>
          </div>
        </div>
      </div>

      <div className="container vip-body">
        <div className="vip-stats">
          <div className="stat-card">
            <small>VIP Slots</small>
            <strong>50</strong>
            <span>Strictly limited edition</span>
          </div>
          <div className="stat-card">
            <small>Routes Included</small>
            <strong>2</strong>
            <span>6 KM + 12 KM entries</span>
          </div>
          <div className="stat-card">
            <small>Inclusions</small>
            <strong>{vip.inclusions.length}+</strong>
            <span>Merch, lounge &amp; legacy</span>
          </div>
          <div className="stat-card">
            <small>Museum Plate</small>
            <strong>1</strong>
            <span>Your name, permanently</span>
          </div>
        </div>

        <div className="vip-tabs" role="tablist" aria-label="VIP experience sections">
          {VIP_TABS.map((tabItem) => (
            <button
              key={tabItem.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tabItem.id}
              className={`vip-tab ${activeTab === tabItem.id ? 'active' : ''}`}
              onClick={() => setActiveTab(tabItem.id)}
            >
              {tabItem.label}
            </button>
          ))}
        </div>

        {activeTab === 'experience' && (
          <div className="vip-panel">
            <div className="vip-highlight-grid">
              {HIGHLIGHTS.map((item) => (
                <article className="vip-highlight" key={item.title}>
                  <span className="vip-highlight-icon" aria-hidden="true">
                    {item.icon}
                  </span>
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                </article>
              ))}
            </div>
          </div>
        )}
        {activeTab === 'inclusions' && (
          <div className="vip-panel">
            <h3 className="vip-panel-title">Everything Included in the VIP Package</h3>
            <ul className="vip-inclusions">
              {vip.inclusions.map((item) => (
                <li key={item}>
                  <span className="vip-check" aria-hidden="true">
                    ✓
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </div>
        )}

        {activeTab === 'legacy' && (
          <div className="vip-panel vip-legacy">
            <h3 className="vip-panel-title">Leave Your Name at the Penang Ferry Museum</h3>
            <p>
              Every VIP Runner becomes part of the museum collection. Your name is engraved on a display
              plate that stays at the Penang Ferry Museum — a lasting contribution to preserving the
              heritage of the ferry that carried Penang for generations.
            </p>
            <div className="vip-engrave">
              <label htmlFor="vipEngraveName">Preview your engraved name plate</label>
              <input
                id="vipEngraveName"
                type="text"
                maxLength={28}
                value={engraveName}
                onChange={(e) => setEngraveName(e.target.value)}
                placeholder="Type your full name"
              />
              <div className="vip-plate">
                <span className="vip-plate-label">Penang Ferry Museum · VIP Wall</span>
                <strong>{plateName}</strong>
                <span className="vip-plate-year">
                  {eventYear} · VIP Runner · Limited Edition
                </span>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'faq' && (
          <div className="vip-panel vip-faq">
            {FAQ_ITEMS.map((item, index) => {
              const isOpen = openFaq === index;
              return (
                <div className={`vip-faq-item ${isOpen ? 'open' : ''}`} key={item.q}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? -1 : index)}
                  >
                    <span>{item.q}</span>
                    <span className="vip-faq-plus" aria-hidden="true">
                      {isOpen ? '−' : '+'}
                    </span>
                  </button>
                  {isOpen && <p>{item.a}</p>}
                </div>
              );
            })}
          </div>
        )}

        <div className="vip-cta">
          <div>
            <h3>Ready to run as a VIP?</h3>
            <p>Only 50 slots for the {eventYear} edition. Secure your place before it closes.</p>
          </div>
          <button type="button" className="btn btn-gold btn-lg" onClick={onRegister}>
            Register VIP — RM {vip.fixedPrice}
          </button>
        </div>
      </div>
    </div>
  );
}
