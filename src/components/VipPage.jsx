import React, { useEffect, useState } from 'react';
import { RACE_CATEGORIES, RUNNER_PACKAGES } from '../data/eventData';
import { VipBib } from './RaceBib';

const ICONS = {
  route: 'M5 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4Zm14-10a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM7 17h8a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h8',
  bag: 'M5 8h14l-1 12H6L5 8Zm4 0V6a3 3 0 0 1 6 0v2',
  tee: 'M8 4 3 7l2 4 2-1v10h10V10l2 1 2-4-5-3a4 4 0 0 1-8 0Z',
  cup: 'M4 8h13v5a6 6 0 0 1-6 6h-1a6 6 0 0 1-6-6V8Zm13 2h1a3 3 0 0 1 0 6h-2M8 2v3m4-3v3',
  plate: 'M3 6h18v12H3V6Zm4 5h10M9 14h6',
  bolt: 'M13 2 4 14h7l-1 8 9-12h-7l1-8Z',
};

const PERKS = [
  { icon: 'route', name: 'Both Routes', stat: '6 + 12 KM', line: 'One weekend, two medals.' },
  { icon: 'bag', name: 'Elite Kit', stat: '10+ goodies', line: 'Exclusive merch, Elite tee and trolley bag.' },
  { icon: 'tee', name: 'VIP Tee', stat: 'Only 50', line: 'A design never sold publicly.' },
  { icon: 'cup', name: 'Lounge', stat: 'Private breakfast', line: 'Ferry rooftop or VIP tent before flag-off.' },
  { icon: 'plate', name: 'Name Plate', stat: 'Permanent', line: 'Engraved at the Penang Ferry Museum.' },
  { icon: 'bolt', name: 'Priority', stat: 'Skip the queue', line: 'Priority kit collection and VIP support line.' },
];

const FAQ_ITEMS = [
  { q: 'Slots?', a: 'Only 50 for the 2027 edition. Once sold out, the tier closes.' },
  { q: 'Which distance?', a: 'Both 6 KM and 12 KM are included. Run either or both, and keep both medals.' },
  { q: 'VIP tee?', a: 'It comes in your race kit at the Priority Collection counter.' },
  { q: 'Name plate?', a: 'Engraved as on your IC or passport, installed after the event. No changes after the engraving cut-off.' },
  { q: 'Companions?', a: 'Lounge access is for the VIP runner. Ask the secretariat about companion passes, subject to availability.' },
];

function Icon({ name }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={ICONS[name]} />
    </svg>
  );
}

/** Nombor yang mengira naik bila page dibuka. */
function useCountUp(target, duration = 1200) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    let frame;
    const start = performance.now();
    const tick = (now) => {
      const progress = Math.min(1, (now - start) / duration);
      setValue(Math.round(target * (1 - (1 - progress) ** 3)));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, duration]);
  return value;
}

export default function VipPage({
  currentEvent,
  categories = RACE_CATEGORIES,
  packages = RUNNER_PACKAGES,
  onBackHome,
  onRegister,
}) {
  const vip = packages.find((pkg) => pkg.id === 'vip') || packages[0];
  const eventYear = currentEvent?.year || '2027';
  const price = useCountUp(Number(vip.fixedPrice) || 0);

  const [name, setName] = useState('');
  const [flipped, setFlipped] = useState(false);
  const [distance, setDistance] = useState('12');
  const [perk, setPerk] = useState(0);
  const [packed, setPacked] = useState([]);
  const [faq, setFaq] = useState(null);

  const holder = name.trim() || 'Your Name';
  // Masa flag off diambil dari eventData ikut jarak yang dipilih
  const flagOff = categories?.find((c) => parseInt(c.distance, 10) === Number(distance))?.flagOff;
  const total = vip.inclusions.length;
  const allPacked = total > 0 && packed.length === total;

  const togglePacked = (item) =>
    setPacked((prev) => (prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]));

  // Kad condong & cahaya mengikut kursor
  const tilt = (e) => {
    const el = e.currentTarget;
    const box = el.getBoundingClientRect();
    const x = (e.clientX - box.left) / box.width;
    const y = (e.clientY - box.top) / box.height;
    el.style.setProperty('--rx', `${(0.5 - y) * 14}deg`);
    el.style.setProperty('--ry', `${(x - 0.5) * 18}deg`);
    el.style.setProperty('--gx', `${x * 100}%`);
    el.style.setProperty('--gy', `${y * 100}%`);
  };
  const untilt = (e) => {
    e.currentTarget.style.setProperty('--rx', '0deg');
    e.currentTarget.style.setProperty('--ry', '0deg');
  };

  return (
    <div className="vp">
      <div className="container vp-wrap">
        <button type="button" className="vp-back" onClick={onBackHome}>
          ← Back
        </button>

        {/* Hero: bib VIP 3D */}
        <header className="vp-hero">
          <div>
            <span className="vp-tag">Limited · 50 pax</span>
            <h1>
              VIP <em>Runner</em>
            </h1>
            <div className="vp-price">
              <span>RM</span>
              {price}
            </div>
            <label htmlFor="vpName">Put your name on your bib</label>
            <input id="vpName" type="text" maxLength={28} value={name} onChange={(e) => setName(e.target.value)} placeholder="Type your name" />
            <button type="button" className="vp-btn" onClick={onRegister}>
              Register VIP
            </button>
          </div>

          <div className="vp-stage">
            <button
              type="button"
              className={`vp-pass ${flipped ? 'flipped' : ''}`}
              onClick={() => setFlipped((v) => !v)}
              onMouseMove={tilt}
              onMouseLeave={untilt}
              aria-label="Flip VIP bib to see the name plate"
            >
              <span className="vp-pass-inner">
                <span className="vp-face front vp-bib-wrap">
                  <VipBib number="V 001" name={holder} distance={`${distance} KM`} flagOff={flagOff} year={eventYear} />
                </span>
                <span className="vp-face back">
                  <span className="vp-face-top">
                    <span>Penang Ferry Museum · VIP Wall</span>
                  </span>
                  <strong>{holder}</strong>
                  <span className="vp-face-bottom">
                    <span>Engraved name plate</span>
                    <span>{eventYear}</span>
                  </span>
                </span>
              </span>
            </button>
            <div className="vp-dist" role="group" aria-label="Bib distance">
              {['6', '12'].map((km) => (
                <button type="button" key={km} className={distance === km ? 'active' : ''} aria-pressed={distance === km} onClick={() => { setDistance(km); setFlipped(false); }}>
                  {km} KM
                </button>
              ))}
            </div>
            <p className="vp-hint">Tap the bib to see your name plate · sample bib number</p>
          </div>
        </header>

        {/* Perks: pilih ikon, lihat butiran */}
        <section>
          <h2>Your perks</h2>
          <div className="vp-perks">
            {PERKS.map((item, i) => (
              <button type="button" key={item.name} className={i === perk ? 'active' : ''} aria-pressed={i === perk} onClick={() => setPerk(i)}>
                <Icon name={item.icon} />
                <span>{item.name}</span>
              </button>
            ))}
          </div>
          <div className="vp-spot" key={perk} aria-live="polite">
            <Icon name={PERKS[perk].icon} />
            <div>
              <strong>{PERKS[perk].stat}</strong>
              <p>{PERKS[perk].line}</p>
            </div>
          </div>
        </section>

        {/* Kit: tekan setiap item untuk "pack" */}
        <section className="vp-kit">
          <div className="vp-ring" style={{ '--done': total ? packed.length / total : 0 }}>
            <div>
              <strong>
                {packed.length}/{total}
              </strong>
              <span>{allPacked ? 'All yours' : 'packed'}</span>
            </div>
          </div>
          <div>
            <h2>Pack your VIP kit</h2>
            <p className="vp-hint left">Tap each item to add it.</p>
            <div className="vp-items">
              {vip.inclusions.map((item) => (
                <button type="button" key={item} className={packed.includes(item) ? 'on' : ''} aria-pressed={packed.includes(item)} onClick={() => togglePacked(item)}>
                  <i aria-hidden="true">{packed.includes(item) ? '✓' : '+'}</i>
                  {item}
                </button>
              ))}
            </div>
            <button type="button" className="vp-link" onClick={() => setPacked(allPacked ? [] : [...vip.inclusions])}>
              {allPacked ? 'Clear' : 'Pack everything'}
            </button>
          </div>
        </section>

        {/* FAQ: cip soalan */}
        <section className="vp-faq">
          <h2>Quick questions</h2>
          <div className="vp-chips">
            {FAQ_ITEMS.map((item, i) => (
              <button type="button" key={item.q} className={faq === i ? 'active' : ''} aria-expanded={faq === i} onClick={() => setFaq(faq === i ? null : i)}>
                {item.q}
              </button>
            ))}
          </div>
          {faq !== null && (
            <p className="vp-answer" key={faq}>
              {FAQ_ITEMS[faq].a}
            </p>
          )}
        </section>

        {/* Bar daftar yang kekal di bawah */}
        <div className="vp-dock">
          <div>
            <strong>RM {vip.fixedPrice}</strong>
            <span>{name.trim() || 'VIP Runner · 6 KM + 12 KM'}</span>
          </div>
          <button type="button" className="vp-btn" onClick={onRegister}>
            Register VIP
          </button>
        </div>
      </div>
    </div>
  );
}
