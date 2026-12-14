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
    title: 'Run Both Routes',
    text: 'Both the 6 KM and 12 KM entries are included — one weekend, two medals, zero compromises.',
  },
  {
    title: 'Everything From Elite',
    text: 'All exclusive merchandise items, the Elite running tee, premium trolley bag and 10+ sponsor goodies.',
  },
  {
    title: 'VIP Special Design Tee',
    text: 'A limited-edition VIP tee design that is never sold publicly — only 50 made for the 2027 edition.',
  },
  {
    title: 'Private Breakfast Lounge',
    text: 'Relax before flag-off at the ferry rooftop or the VIP tent with a private breakfast spread.',
  },
  {
    title: 'Name at the Museum',
    text: 'Your name is elegantly engraved on a display plate at the Penang Ferry Museum — permanently.',
  },
  {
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

  // Kesan cahaya mengikut kursor pada kad
  const handleGlow = (e) => {
    const box = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--x', `${e.clientX - box.left}px`);
    e.currentTarget.style.setProperty('--y', `${e.clientY - box.top}px`);
  };

  const stats = [
    { value: '50', label: 'VIP slots' },
    { value: '2', label: 'Routes, 6 + 12 KM' },
    { value: `${vip.inclusions.length}+`, label: 'Inclusions' },
    { value: '1', label: 'Museum name plate' },
  ];

  return (
    <div className="vp">
      <div className="container vp-wrap">
        <button type="button" className="vp-back" onClick={onBackHome}>
          ← Back to Event Overview
        </button>

        <header className="vp-hero">
          <div>
            <span className="vp-tag">VIP Runner · Limited to 50 pax</span>
            <h1>
              VIP Runner <em>Experience</em>
            </h1>
            <p>
              The ultimate Penang Ferry heritage experience — both routes, every exclusive merch item,
              a private breakfast lounge, and your name permanently engraved at the museum.
            </p>
          </div>
          <div className="vp-price">
            <small>VIP Entry · Both Distances</small>
            <strong>
              <span>RM</span>
              {vip.fixedPrice}
            </strong>
            <button type="button" className="vp-btn" onClick={onRegister}>
              Register VIP
            </button>
          </div>
        </header>

        <dl className="vp-stats">
          {stats.map((stat) => (
            <div key={stat.label}>
              <dt>{stat.label}</dt>
              <dd>{stat.value}</dd>
            </div>
          ))}
        </dl>

        <div className="vp-tabs" role="tablist" aria-label="VIP experience sections">
          {VIP_TABS.map((tabItem) => (
            <button
              key={tabItem.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tabItem.id}
              className={activeTab === tabItem.id ? 'active' : ''}
              onClick={() => setActiveTab(tabItem.id)}
            >
              {tabItem.label}
            </button>
          ))}
        </div>

        <div className="vp-panel" key={activeTab}>
          {activeTab === 'experience' && (
            <div className="vp-grid">
              {HIGHLIGHTS.map((item, index) => (
                <article className="vp-card" key={item.title} onMouseMove={handleGlow}>
                  <span className="vp-num" aria-hidden="true">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                </article>
              ))}
            </div>
          )}

          {activeTab === 'inclusions' && (
            <>
              <h2>Everything Included in the VIP Package</h2>
              <ul className="vp-list">
                {vip.inclusions.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </>
          )}

          {activeTab === 'legacy' && (
            <div className="vp-legacy">
              <div>
                <h2>Leave Your Name at the Penang Ferry Museum</h2>
                <p>
                  Every VIP Runner becomes part of the museum collection. Your name is engraved on a
                  display plate that stays at the Penang Ferry Museum — a lasting contribution to
                  preserving the heritage of the ferry that carried Penang for generations.
                </p>
                <label htmlFor="vipEngraveName">Preview your engraved name plate</label>
                <input
                  id="vipEngraveName"
                  type="text"
                  maxLength={28}
                  value={engraveName}
                  onChange={(e) => setEngraveName(e.target.value)}
                  placeholder="Type your full name"
                />
              </div>
              <div className="vp-plate">
                <span>Penang Ferry Museum · VIP Wall</span>
                <strong>{plateName}</strong>
                <span>{eventYear} · VIP Runner · Limited Edition</span>
              </div>
            </div>
          )}

          {activeTab === 'faq' && (
            <div className="vp-faq">
              {FAQ_ITEMS.map((item, index) => {
                const isOpen = openFaq === index;
                return (
                  <div className={isOpen ? 'open' : ''} key={item.q}>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaq(isOpen ? -1 : index)}
                    >
                      <span>{item.q}</span>
                      <span aria-hidden="true">{isOpen ? '−' : '+'}</span>
                    </button>
                    {isOpen && <p>{item.a}</p>}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="vp-cta">
          <div>
            <h2>Ready to run as a VIP?</h2>
            <p>Only 50 slots for the {eventYear} edition. Secure your place before it closes.</p>
          </div>
          <button type="button" className="vp-btn" onClick={onRegister}>
            Register VIP — RM {vip.fixedPrice}
          </button>
        </div>
      </div>
    </div>
  );
}
