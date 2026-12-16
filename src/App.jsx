import React, { useEffect, useRef, useState } from 'react';
import './App.css';
import AdminPage from './components/AdminPage';
import FpxMockupPage from './components/FpxMockupPage';
import RegistrationPage from './components/RegistrationPage';
import MerchandiseSection from './components/MerchandiseSection';
import PackageComparison from './components/PackageComparison';
import ResultPage from './components/ResultPage';
import AboutPage from './components/AboutPage';
import VisitPage from './components/VisitPage';
import SocialLinks from './components/SocialLinks';
import PaymentResultPage from './components/PaymentResultPage';
import OrderTrackingPage from './components/OrderTrackingPage';
import BibCollectionPage from './components/BibCollectionPage';
import VipPage from './components/VipPage';
import { createCheckoutSession, describeCheckoutError } from './lib/paymentApi';
import {
  saveMerchOrderDB,
  fetchMerchOrdersDB,
  toggleMerchShippedDB,
  saveRegistrationDB,
  fetchRegistrationsDB,
  toggleRegistrationCheckedInDB,
} from './lib/dbService';
import {
  INITIAL_RUNNERS,
  JERSEY_SIZES,
  generateBibNumber,
  resolveBibCategory,
  resolveRunnerBibMeta,
} from './data/eventData';
import {
  STORAGE_KEYS,
  loadJSON,
  saveJSON,
  takeJSON,
  CHECKOUT_KEYS,
  DEFAULT_CURRENT_EVENT,
  DEFAULT_RESULTS,
  DEFAULT_PRODUCTS,
} from './data/siteStore';
import { DEFAULT_SITE_CONTENT, normalizeSiteContent } from './data/siteContent';

// Gambar latar hero (belah kiri, di belakang tajuk)
const HERO_SLIDES = ['/background.jpg', '/background1.jpg', '/background2.jpg'];

/** Lukisan garisan di latar hero: feri + ombak (kiri), laluan larian (kanan). */
function HeroArt() {
  return (
    <div className="pf-art" aria-hidden="true">
      <svg className="pf-art-ferry" viewBox="0 0 420 240" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M10 150H390L362 186H42Z M48 150V104H350V150 M72 104V74H322V104 M150 74V52H250V74" />
        <path d="M98 52V8 M300 74V6 M98 14l22 8-22 8 M300 12l22 8-22 8 M180 52V34h40v18" />
        <path d="M62 116h30v22H62z M106 116h30v22h-30z M150 116h30v22h-30z M194 116h30v22h-30z M238 116h30v22h-30z M282 116h30v22h-30z" />
        <path d="M84 82h24v14H84z M124 82h24v14h-24z M164 82h24v14h-24z M204 82h24v14h-24z M244 82h24v14h-24z M284 82h24v14h-24z" />
        <path d="M0 202q26-14 52 0t52 0t52 0t52 0t52 0t52 0t52 0t52 0 M20 222q26-14 52 0t52 0t52 0t52 0t52 0t52 0t52 0" />
      </svg>
      <svg className="pf-art-route" viewBox="0 0 520 640" fill="none" stroke="currentColor" strokeLinejoin="round" strokeLinecap="round">
        <path strokeWidth="3" d="M20 40L96 96L150 70L236 128L330 116L352 60L470 44L512 92" />
        <path strokeWidth="8" d="M492 130L392 138C350 142 372 196 330 206C270 220 250 268 290 296C336 328 440 236 470 290C500 346 330 330 326 392C322 452 470 410 462 476C454 540 334 500 330 566L372 624" />
        <path strokeWidth="2" d="M506 150L406 158C372 164 396 210 344 226C290 240 280 270 304 282C348 306 448 214 490 280C526 356 348 348 346 394C342 434 488 392 482 478C472 566 356 518 352 566L396 616" />
        <path strokeWidth="2" d="M60 0L190 74 M420 20V0 M404 150l-26-34 M300 470l-90 46l-20 80" />
        <circle cx="392" cy="138" r="9" /><circle cx="330" cy="566" r="9" />
      </svg>
    </div>
  );
}

/** Countdown interaktif: klik satu kotak untuk lihat jumlah baki dalam unit itu. */
function InteractiveCountdown({ event }) {
  const [now, setNow] = useState(() => Date.now());
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const left = Math.max(0, new Date(event.targetIso).getTime() - now) || 0;
  const units = [
    { label: 'Days', value: Math.floor(left / 86400000), size: 86400000 },
    { label: 'Hours', value: Math.floor(left / 3600000) % 24, size: 3600000 },
    { label: 'Minutes', value: Math.floor(left / 60000) % 60, size: 60000 },
    { label: 'Seconds', value: Math.floor(left / 1000) % 60, size: 1000 },
  ];
  const picked = units.find((u) => u.label === selected);

  return (
    <div className="countdown-panel pf-count">
      <div className="countdown-meta">
        <span>Race Day Countdown</span>
        <span>{event.dateLabel}</span>
      </div>
      <div className="countdown-grid">
        {units.map((u) => (
          <button
            type="button"
            key={u.label}
            className={`countdown-box ${selected === u.label ? 'selected' : ''}`}
            aria-pressed={selected === u.label}
            onClick={() => setSelected((prev) => (prev === u.label ? null : u.label))}
          >
            {/* key berubah bila nombor berubah, jadi animasi flip dimainkan semula */}
            <span className="countdown-num" key={u.value}>
              {String(u.value).padStart(2, '0')}
            </span>
            <span className="countdown-unit">{u.label}</span>
          </button>
        ))}
      </div>
      <p className="pf-count-hint" aria-live={picked && picked.label !== 'Seconds' ? 'polite' : 'off'}>
        {left === 0
          ? 'Race day is here!'
          : picked
            ? `${Math.floor(left / picked.size).toLocaleString('en-MY')} ${picked.label.toLowerCase()} to go`
            : 'Tap a box to see the total time left'}
      </p>
    </div>
  );
}

const STORAGE_KEY_RUNNERS = 'penang_ferry_run_participants_v1';
const STORAGE_KEY_MERCH_ORDERS = 'penang_ferry_run_merch_orders_v1';

/** Gambar dengan sandaran: cuba PNG lutsinar dulu, kalau tak ada guna gambar asal. */
function KitImage({ src, fallback, alt }) {
  return (
    <img
      src={src}
      alt={alt}
      onError={(e) => {
        if (e.currentTarget.dataset.fallback) return;
        e.currentTarget.dataset.fallback = '1';
        e.currentTarget.src = fallback;
      }}
    />
  );
}

const KIT_ITEMS = [
  { label: '5 KM Jersey', title: '5 KM Event Jersey — Yellow & Crimson Edition', src: '/kit-jersey5.png', fallback: '/tshirt5km.jpeg', stand: 'round' },
  { label: '5 KM Medal', title: '5 KM Silver-Tone Finisher Medal', src: '/kit-medal5.png', fallback: '/medal5km.jpeg', stand: 'box' },
  { label: '10 KM Medal', title: '10 KM Gold-Tone Finisher Medal', src: '/kit-medal10.png', fallback: '/medal10km.jpeg', stand: 'box' },
  { label: '10 KM Jersey', title: '10 KM Event Jersey — Charcoal & Gold Edition', src: '/kit-jersey10.png', fallback: '/tshirt10km.jpeg', stand: 'round' },
];

const SIZE_SLIDES = [
  { title: '5 KM Event Jersey & Official Size Chart', src: '/model5km.png', fallback: '/size5km.png' },
  { title: '10 KM Event Jersey & Official Size Chart', src: '/model10km.png', fallback: '/size10km.png' },
];

/** Section "Runner Entitlements" + "Sizing Guide". */
function KitShowcase({ onOpen }) {
  const [sizeIndex, setSizeIndex] = useState(0);
  const [slide, setSlide] = useState(0);
  const [showTable, setShowTable] = useState(false);
  const row = JERSEY_SIZES[sizeIndex] || {};
  const current = SIZE_SLIDES[slide];
  const step = (dir) => setSlide((i) => (i + dir + SIZE_SLIDES.length) % SIZE_SLIDES.length);
  // Buka gambar yang sedang dipaparkan (PNG atau sandaran)
  const openShown = (e, title) => {
    const img = e.currentTarget.querySelector('img');
    onOpen(img.getAttribute('src'), title);
  };

  return (
    <section id="kit" className="ks">
      <div className="container ks-wrap">
        <span className="ks-eyebrow">Finisher Medals &amp; Event Jerseys</span>
        <h2>Runner Entitlements</h2>
        <p className="ks-sub">Every runner gets a micro-dry jersey and a 3D ferry finisher medal.</p>

        <div className="ks-stage">
          {KIT_ITEMS.map((item) => (
            <button type="button" key={item.label} className="ks-item" onClick={(e) => openShown(e, item.title)}>
              <span className="ks-product">
                <KitImage src={item.src} fallback={item.fallback} alt={item.title} />
              </span>
              <span className={`ks-stand ${item.stand}`} aria-hidden="true" />
              <span className="ks-label">{item.label}</span>
            </button>
          ))}
        </div>

        <div className="ks-sizing">
          <div className="ks-sizing-copy">
            <span className="ks-eyebrow">Size Guide</span>
            <h2>Sizing Guide</h2>
            <p className="ks-sub">13 unisex sizes, 3XS–7XL. Sizes cannot be changed after registration.</p>

            <div className="ks-sizes" role="group" aria-label="Choose a size">
              {JERSEY_SIZES.map((item, i) => (
                <button
                  type="button"
                  key={item.size}
                  className={i === sizeIndex ? 'active' : ''}
                  aria-pressed={i === sizeIndex}
                  onClick={() => setSizeIndex(i)}
                >
                  {item.size}
                </button>
              ))}
            </div>
            <dl className="ks-measure" aria-live="polite">
              {['chest', 'length', 'shoulder', 'sleeve'].map((key) => (
                <div key={key}>
                  <dt>{key}</dt>
                  <dd>{row[key]}</dd>
                </div>
              ))}
            </dl>
            <button type="button" className="ks-btn" onClick={() => setShowTable((v) => !v)}>
              {showTable ? 'Hide Measurement Table' : 'View Measurement Table'}
            </button>
          </div>

          <div className="ks-carousel">
            <button type="button" className="ks-slide" onClick={(e) => openShown(e, current.title)}>
              <KitImage key={current.src} src={current.src} fallback={current.fallback} alt={current.title} />
            </button>
            <button type="button" className="ks-arrow prev" onClick={() => step(-1)} aria-label="Previous jersey">
              ‹
            </button>
            <button type="button" className="ks-arrow next" onClick={() => step(1)} aria-label="Next jersey">
              ›
            </button>
          </div>
        </div>

        {showTable && (
          <div className="size-table-wrap ks-table">
            <table className="size-table">
              <thead>
                <tr>
                  <th>Size</th>
                  <th>Chest</th>
                  <th>Length</th>
                  <th>Shoulder</th>
                  <th>Sleeve</th>
                </tr>
              </thead>
              <tbody>
                {JERSEY_SIZES.map((r) => (
                  <tr key={r.size}>
                    <td>
                      <strong>{r.size}</strong>
                    </td>
                    <td>{r.chest}</td>
                    <td>{r.length}</td>
                    <td>{r.shoulder}</td>
                    <td>{r.sleeve}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}

function loadInitialMerchOrders() {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY_MERCH_ORDERS);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore storage errors
  }
  return [];
}

function getPageFromHash() {
  const hash = window.location.hash;
  if (hash === '#/register') return 'register';
  if (hash === '#/fpx') return 'fpx';
  if (hash === '#/admin') return 'admin';
  if (hash === '#/merchandise') return 'merchandise'; // <-- MENGHUBUNGKAN HALAMAN BARU
  if (hash === '#/results') return 'results';
  if (hash === '#/about') return 'about';
  if (hash === '#/visit') return 'visit';
  if (hash === '#/bib') return 'bib';
  if (hash === '#/vip') return 'vip';
  if (hash === '#/track-order') return 'trackorder';
  return 'home';
}

function loadInitialRunners() {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY_RUNNERS);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed.map((runner) => ({ ...runner, ...resolveRunnerBibMeta(runner) }));
      }
    }
  } catch {
    // ignore storage errors
  }
  return INITIAL_RUNNERS.map((runner) => ({ ...runner, ...resolveRunnerBibMeta(runner) }));
}

/**
 * Normalises a row returned by Supabase into the shape the UI expects.
 * The `registrations` table has no bib/bib_category/bib_color columns, so
 * those values are derived from gender + age (or the IC) instead of falling
 * back to the default "unknown" bib colour.
 */
function normalizeDbRunner(runner, eventYear = 2027) {
  const icNumber = runner.icNumber || runner.ic || '';
  return {
    ...runner,
    ...resolveRunnerBibMeta({ ...runner, icNumber }, eventYear),
    bib: runner.bib || runner.regId || runner.id || '',
    icNumber,
    size: runner.size || runner.tshirtSize || '',
    kitCollected: Boolean(runner.kitCollected ?? runner.checkedIn),
  };
}

/**
 * Merges database records with local records without duplicates.
 * DB records take precedence, local-only records are preserved.
 */
function mergeRecords(primary, secondary, keyOf) {
  const seen = new Set();
  const merged = [];
  [...(primary || []), ...(secondary || [])].forEach((item) => {
    const key = keyOf(item);
    if (key && seen.has(key)) return;
    if (key) seen.add(key);
    merged.push(item);
  });
  return merged;
}

// Bib demo dalam eventData — jangan push ke Supabase
const SEED_RUNNER_BIBS = new Set(INITIAL_RUNNERS.map((r) => r.bib));

/** Maps a UI runner object to the fields dbService.saveRegistrationDB expects. */
function toRegistrationRecord(runner, bankName = 'FPX') {
  return {
    ...runner,
    regId: runner.regId || runner.id || runner.bib,
    ic: runner.icNumber || runner.ic || '',
    emergencyName: runner.emergencyName || runner.emergency || '',
    paymentStatus: runner.paymentStatus || 'Paid',
    bank: bankName || runner.bank || 'FPX',
    checkedIn: Boolean(runner.kitCollected ?? runner.checkedIn),
  };
}

/** Stable key to detect whether a runner already exists in Supabase. */
function runnerSyncKey(runner) {
  const email = String(runner.email || '').trim().toLowerCase();
  const name = String(runner.fullName || runner.name || '').trim().toLowerCase();
  const category = String(runner.category || '').trim().toLowerCase();
  if (!email && !name) return `reg:${runner.regId || runner.id || runner.bib || ''}`;
  return `${email}|${name}|${category}`;
}

export default function App() {
  const [page, setPage] = useState(getPageFromHash);
  const [menuOpen, setMenuOpen] = useState(false);
  const [heroSlide, setHeroSlide] = useState(0);
  const [runMenuOpen, setRunMenuOpen] = useState(false);
  const [resultsMenuOpen, setResultsMenuOpen] = useState(false);
  const [activeDistanceTab, setActiveDistanceTab] = useState('10KM');
  const [lightbox, setLightbox] = useState(null);
  const [isAdminAuthed, setIsAdminAuthed] = useState(
    () => window.sessionStorage.getItem('pfr_admin_authed') === '1'
  );

  const [formData, setFormData] = useState({
    fullName: '',
    icNumber: '',
    email: '',
    phone: '',
    gender: 'Male',
    age: '',
    categoryId: '12KM',
    packageId: 'standard',
    size: 'M',
    emergency: '',
    addOns: {},
    consent: false,
  });

  const [checkoutOrder, setCheckoutOrder] = useState(null);
  const [fpxNotice, setFpxNotice] = useState('');
  const [paymentOutcome, setPaymentOutcome] = useState(null);
  const didHandlePaymentReturn = useRef(false);
  const [lastReceipt, setLastReceipt] = useState(null);
  const [registeredRunners, setRegisteredRunners] = useState(loadInitialRunners);

  const [currentEvent, setCurrentEvent] = useState(() =>
    loadJSON(STORAGE_KEYS.event, DEFAULT_CURRENT_EVENT)
  );
  const [results, setResults] = useState(() => loadJSON(STORAGE_KEYS.results, DEFAULT_RESULTS));
  const [products, setProducts] = useState(() => loadJSON(STORAGE_KEYS.products, DEFAULT_PRODUCTS));
  const [siteContent, setSiteContent] = useState(() =>
    normalizeSiteContent(loadJSON(STORAGE_KEYS.content, DEFAULT_SITE_CONTENT))
  );

  useEffect(() => {
    saveJSON(STORAGE_KEYS.event, currentEvent);
  }, [currentEvent]);

  useEffect(() => {
    saveJSON(STORAGE_KEYS.results, results);
  }, [results]);

  useEffect(() => {
    saveJSON(STORAGE_KEYS.products, products);
  }, [products]);

  useEffect(() => {
    saveJSON(STORAGE_KEYS.content, siteContent);
  }, [siteContent]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY_RUNNERS, JSON.stringify(registeredRunners));
    } catch {
      // ignore storage quota errors
    }
  }, [registeredRunners]);

  // Order merchandise yang telah dibayar (dipaparkan dalam Admin)
  const [merchOrders, setMerchOrders] = useState(loadInitialMerchOrders);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY_MERCH_ORDERS, JSON.stringify(merchOrders));
    } catch {
      // ignore storage quota errors
    }
  }, [merchOrders]);

  // Segerakkan Supabase <-> localStorage semasa aplikasi dimuatkan & apabila buka halaman Register/Admin
  useEffect(() => {
    let isCancelled = false;

    async function syncFromDatabase() {
      const localRunners = loadInitialRunners();
      const localOrders = loadInitialMerchOrders();

      const [dbOrders, dbRunners] = await Promise.all([
        fetchMerchOrdersDB(),
        fetchRegistrationsDB(),
      ]);
      if (isCancelled) return;

      if (!dbOrders && !dbRunners) return;

      if (dbOrders && dbOrders.length > 0) {
        setMerchOrders((prev) => mergeRecords(dbOrders, prev, (o) => o.orderRef));
      }

      if (dbRunners && dbRunners.length > 0) {
        setRegisteredRunners((prev) =>
          mergeRecords(
            dbRunners.map((r) => normalizeDbRunner(r, currentEvent.year)),
            prev,
            (r) => r.bib
          )
        );
      }

      // Backfill: hantar rekod localStorage yang belum wujud dalam Supabase
      const remoteOrderRefs = new Set((dbOrders || []).map((o) => o.orderRef));
      const remoteRunnerKeys = new Set((dbRunners || []).map(runnerSyncKey));

      const pendingOrders = (localOrders || []).filter(
        (o) => o.orderRef && !remoteOrderRefs.has(o.orderRef)
      );
      const pendingRunners = (localRunners || []).filter(
        (r) => r.bib && !SEED_RUNNER_BIBS.has(r.bib) && !remoteRunnerKeys.has(runnerSyncKey(r))
      );

      await Promise.all([
        ...pendingOrders.map((order) => saveMerchOrderDB(order)),
        ...pendingRunners.map((runner) => saveRegistrationDB(toRegistrationRecord(runner))),
      ]);
    }

    syncFromDatabase().catch((err) => {
      console.error('[Sync] Ralat menyegerakkan data dengan Supabase:', err);
    });

    return () => {
      isCancelled = true;
    };
  }, [page, currentEvent.year]);

  // Handle Stripe return URLs (/payment-success or /payment-cancel) dengan Jana Bib Pusat (Supabase)
  useEffect(() => {
    if (didHandlePaymentReturn.current) return;
    const path = window.location.pathname;
    const isSuccess = path.endsWith('/payment-success');
    const isCancel = path.endsWith('/payment-cancel');
    if (!isSuccess && !isCancel) return;
    didHandlePaymentReturn.current = true;

    const sessionId = new URLSearchParams(window.location.search).get('session_id') || '';
    const now = new Date();
    const stamp = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
      now.getDate()
    ).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(
      now.getMinutes()
    ).padStart(2, '0')}`;

    async function processStripeReturn() {
      try {
        if (isSuccess) {
        const pendingRunner = takeJSON(CHECKOUT_KEYS.runner);
        const pendingMerch = takeJSON(CHECKOUT_KEYS.merch);
        let runnerInfo = null;
        let orderInfo = null;

        if (!pendingRunner && !pendingMerch) {
          setPaymentOutcome({
            status: 'error',
            message:
              'Tiada data pembayaran ditemui untuk rujukan ini. Sila semak status pesanan anda atau hubungi pihak penganjur.',
          });
          window.history.replaceState({}, '', '/');
          return;
        }

        if (pendingRunner) {
          // 1. Tarik senarai peserta paling terkini terus daripada Supabase sebelum jana Bib
          //    supaya 2 telefon berbeza tidak akan dapat nombor Bib yang sama!
          let latestRunners = registeredRunners;
          try {
            const dbRunners = await fetchRegistrationsDB();
            if (dbRunners && dbRunners.length > 0) {
              latestRunners = mergeRecords(
                dbRunners.map((r) => normalizeDbRunner(r, currentEvent.year)),
                registeredRunners,
                (r) => r.bib
              );
            }
          } catch {
            // fallback ke senarai sedia ada jika offline
          }

          // 2. Elak jana 2 Bib jika peserta refresh halaman /payment-success yang sama
          const existingBySession = sessionId
            ? latestRunners.find((r) => r.fpxTxnId === sessionId)
            : null;

          if (existingBySession) {
            runnerInfo = existingBySession;
          } else {
            const bibCategory = resolveBibCategory(pendingRunner.icNumber, currentEvent.year, {
              gender: pendingRunner.gender,
              age: pendingRunner.age,
            });
            const bib = generateBibNumber(latestRunners, bibCategory);

            const runner = {
              bib,
              bibCategory: bibCategory.label,
              bibColor: bibCategory.color,
              fullName: pendingRunner.fullName,
              icNumber: pendingRunner.icNumber,
              email: pendingRunner.email,
              phone: pendingRunner.phone,
              gender: pendingRunner.gender === 'Female' ? 'Female' : 'Male',
              age: pendingRunner.age ?? '',
              emergency: pendingRunner.emergency,
              category: pendingRunner.category?.distance || '',
              pkg: pendingRunner.pkg?.adminLabel || pendingRunner.pkg?.name || '',
              size: pendingRunner.size,
              amount: pendingRunner.totalAmount,
              payment: 'Stripe Checkout',
              fpxTxnId: sessionId || bib,
              registeredAt: stamp,
              kitCollected: false,
              addOns: pendingRunner.addOns || [],
            };

            setRegisteredRunners([runner, ...latestRunners]);
            // Simpan terus ke Supabase supaya telefon lain terus nampak nombor Bib ini sudah diambil
            await saveRegistrationDB(toRegistrationRecord(runner, 'Stripe Checkout'));
            runnerInfo = runner;
          }
        }

        if (pendingMerch) {
          const order = {
            orderRef: pendingMerch.orderRef,
            receiptNo: `TXN-${(sessionId || String(Date.now())).slice(-6)}`,
            fpxTxnId: sessionId || `CHK${Date.now().toString().slice(-8)}`,
            paidAt: stamp,
            bank: 'Stripe Checkout',
            items: pendingMerch.items || [],
            subtotal: pendingMerch.subtotal,
            tax: pendingMerch.tax,
            shipping: pendingMerch.shipping,
            total: pendingMerch.total,
            billing: pendingMerch.billing || {},
            shipped: false,
          };
          setMerchOrders((prev) => [order, ...prev]);
          await saveMerchOrderDB(order);
          orderInfo = order;
        }

        setPaymentOutcome({ status: 'success', sessionId, runner: runnerInfo, order: orderInfo });
      } else {
        takeJSON(CHECKOUT_KEYS.runner);
        takeJSON(CHECKOUT_KEYS.merch);
        setPaymentOutcome({ status: 'cancel' });
      }

        window.history.replaceState({}, '', '/');
      } catch (err) {
        console.error('[Payment] Ralat memproses keputusan pembayaran:', err);
        setPaymentOutcome({
          status: 'error',
          message:
            err?.message ||
            'Ralat memproses keputusan pembayaran. Sila semak status pesanan anda atau hubungi pihak penganjur.',
        });
        window.history.replaceState({}, '', '/');
      }
    }

    processStripeReturn().catch((err) => {
      console.error('[Payment] Ralat tidak dijangka semasa memproses pembayaran:', err);
    });
  }, [registeredRunners, currentEvent.year]);

  // Order merchandise dibayar: kemas kini state + simpan ke Supabase
  const handleMerchOrderPaid = (order) => {
    setMerchOrders((prev) => [order, ...prev]);
    saveMerchOrderDB(order).catch((err) => {
      console.error('[Merchandise] Ralat menyimpan pesanan ke Supabase:', err);
    });
  };

  const handleToggleOrderShipped = (orderRef) => {
    const target = merchOrders.find((o) => o.orderRef === orderRef);
    setMerchOrders((prev) =>
      prev.map((o) => (o.orderRef === orderRef ? { ...o, shipped: !o.shipped } : o))
    );
    if (target) {
      toggleMerchShippedDB(orderRef, !target.shipped).catch((err) => {
        console.error('[Merchandise] Ralat mengemas kini status penghantaran:', err);
      });
    }
  };

  useEffect(() => {
    const onHashChange = () => {
      const next = getPageFromHash();
      if (next === 'fpx' && !checkoutOrder) {
        setPage('register');
        window.location.hash = '#/register';
        return;
      }
      setPage(next);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [checkoutOrder]);

  useEffect(() => {
    if (!lightbox) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setLightbox(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightbox]);

  // Close the side navigation drawer on Escape
  useEffect(() => {
    if (!menuOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  // Hero background 3D slideshow (cycles every 5s on home)
  useEffect(() => {
    if (page !== 'home') return undefined;
    const slideTimer = setInterval(() => {
      setHeroSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 5000);
    return () => clearInterval(slideTimer);
  }, [page]);

  // Auto-switch the route distance ONCE after 1.5s (home only)
  useEffect(() => {
    if (page !== 'home') return undefined;
    const timeoutId = setTimeout(() => {
      setActiveDistanceTab((prev) => {
        const list = siteContent.categories;
        const idx = list.findIndex((c) => c.id === prev);
        return list[(idx + 1) % list.length].id;
      });
    }, 1500);
    return () => clearTimeout(timeoutId);
  }, [page, siteContent.categories]);

  const navigateTo = (targetPage, sectionId) => {
    setMenuOpen(false);
    setRunMenuOpen(false);
    setResultsMenuOpen(false);
    setPage(targetPage);

    if (targetPage === 'register') {
      window.location.hash = '#/register';
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (targetPage === 'fpx') {
      window.location.hash = '#/fpx';
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (targetPage === 'admin') {
      window.location.hash = '#/admin';
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (targetPage === 'merchandise') {
      window.location.hash = '#/merchandise';
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (targetPage === 'results') {
      window.location.hash = '#/results';
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (targetPage === 'about') {
      window.location.hash = '#/about';
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (targetPage === 'visit') {
      window.location.hash = '#/visit';
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (targetPage === 'bib') {
      window.location.hash = '#/bib';
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (targetPage === 'vip') {
      window.location.hash = '#/vip';
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (targetPage === 'trackorder') {
      window.location.hash = '#/track-order';
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    window.location.hash = sectionId ? `#${sectionId}` : '';
    if (sectionId) {
      setTimeout(() => {
        const el = document.getElementById(sectionId);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 40);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleOpenRegistration = ({ categoryId, packageId } = {}) => {
    setFormData((prev) => ({
      ...prev,
      categoryId: categoryId || prev.categoryId,
      packageId: packageId || prev.packageId,
    }));
    navigateTo('register');
  };

  const handleProceedToFpx = async ({ category, pkg, totalAmount, addOns = [] }) => {
    try {
      const orderRef = `PFR-${Date.now().toString().slice(-6)}`;
      const order = {
        orderRef,
        fullName: formData.fullName.trim(),
        icNumber: formData.icNumber.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        gender: formData.gender === 'Female' ? 'Female' : 'Male',
        age: formData.age === '' || formData.age == null ? '' : Number(formData.age),
        size: formData.size,
        emergency: formData.emergency.trim(),
        consentGiven: formData.consent === true,
        category,
        pkg,
        addOns,
        totalAmount,
      };
      setCheckoutOrder(order);

      // Prefer Stripe Checkout; fall back to the built-in FPX mockup if the backend is unavailable.
      try {
        setFpxNotice('');
        const session = await createCheckoutSession({
          orderId: orderRef,
          email: order.email,
          amountRM: totalAmount,
          itemName: `Penang Ferry International Run — ${category.distance} (${pkg.name})`,
          metadata: { type: 'registration', distance: category.distance, package: pkg.id },
        });
        saveJSON(CHECKOUT_KEYS.runner, order);
        window.location.assign(session.url);
        return;
      } catch (err) {
        console.warn('[Stripe] Checkout tidak tersedia, guna FPX mockup:', err.message);
        setFpxNotice(
          `Stripe tidak dapat dihubungi (${describeCheckoutError(
            err
          )}). Buat masa ini pendaftaran diteruskan melalui FPX demo di bawah.`
        );
      }
      navigateTo('fpx');
    } catch (err) {
      console.error('[Registration] Ralat memproses pendaftaran:', err);
      setFpxNotice(
        `Ralat memproses pendaftaran (${err?.message || 'ralat tidak diketahui'}). Sila cuba lagi.`
      );
      throw err;
    }
  };

  const handleCompletePayment = async (bank) => {
    const bibCategory = resolveBibCategory(checkoutOrder.icNumber, currentEvent.year, {
      gender: checkoutOrder.gender,
      age: checkoutOrder.age,
    });
    const newBib = generateBibNumber(registeredRunners, bibCategory);
    const fpxTxnId = `FPX${Date.now().toString().slice(-8)}`;
    const now = new Date();
    const timestamp = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(
      2,
      '0'
    )}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(
      2,
      '0'
    )}:${String(now.getMinutes()).padStart(2, '0')}`;

    const newRunner = {
      bib: newBib,
      bibCategory: bibCategory.label,
      bibColor: bibCategory.color,
      fullName: checkoutOrder.fullName,
      icNumber: checkoutOrder.icNumber,
      email: checkoutOrder.email,
      phone: checkoutOrder.phone,
      gender: checkoutOrder.gender === 'Female' ? 'Female' : 'Male',
      age: checkoutOrder.age ?? '',
      emergency: checkoutOrder.emergency,
      category: checkoutOrder.category.distance,
      pkg: checkoutOrder.pkg.adminLabel || checkoutOrder.pkg.name,
      size: checkoutOrder.size,
      addOns: checkoutOrder.addOns || [],
      amount: checkoutOrder.totalAmount,
      payment: `FPX (${bank.name})`,
      fpxTxnId,
      registeredAt: timestamp,
      kitCollected: false,
    };

    const receipt = {
      bib: newBib,
      fpxTxnId,
      fullName: checkoutOrder.fullName,
      email: checkoutOrder.email,
      phone: checkoutOrder.phone,
      gender: checkoutOrder.gender,
      category: checkoutOrder.category.distance,
      pkg: checkoutOrder.pkg.name,
      size: checkoutOrder.size,
      age: checkoutOrder.age ?? '',
      addOns: checkoutOrder.addOns || [],
      bankName: bank.name,
      amount: checkoutOrder.totalAmount,
    };

    setRegisteredRunners((prev) => [newRunner, ...prev]);
    // Automatik simpan pendaftaran ke Supabase
    try {
      await saveRegistrationDB(toRegistrationRecord(newRunner, bank.name));
    } catch (err) {
      console.error('[Registration] Ralat menyimpan pendaftaran ke Supabase:', err);
    }
    setLastReceipt(receipt);
    setFormData((prev) => ({
      ...prev,
      fullName: '',
      icNumber: '',
      email: '',
      phone: '',
      age: '',
      emergency: '',
      addOns: {},
      consent: false,
    }));
    return receipt;
  };

  const handleUpdateParticipant = (originalBib, updates) => {
    const target = registeredRunners.find((r) => r.bib === originalBib);
    if (!target) return;

    const merged = { ...target, ...updates };
    // Kira semula kategori bib ikut gender + umur yang dikemaskini admin,
    // supaya label "Men/Women" tidak lagi bercanggah dengan pilihan pendaftaran.
    const bibCategory = resolveBibCategory(merged.icNumber, currentEvent.year, {
      gender: merged.gender,
      age: merged.age,
    });
    // Hormati label bib yang admin taip sendiri; jika tidak, guna hasil kiraan gender + umur.
    const categoryManuallyEdited =
      updates.bibCategory !== undefined && updates.bibCategory !== target.bibCategory;
    const updated = {
      ...merged,
      bibCategory: categoryManuallyEdited ? updates.bibCategory : bibCategory.label,
      bibColor: categoryManuallyEdited ? merged.bibColor : bibCategory.color,
    };

    setRegisteredRunners((prev) =>
      prev.map((r) => (r.bib === originalBib ? updated : r))
    );
    saveRegistrationDB(toRegistrationRecord(updated, updated.bank || 'FPX')).catch((err) => {
      console.error('[Registration] Ralat menyimpan kemas kini peserta:', err);
    });
  };

  const handleToggleKitCollected = (bib) => {
    const target = registeredRunners.find((r) => r.bib === bib);
    setRegisteredRunners((prev) =>
      prev.map((r) => (r.bib === bib ? { ...r, kitCollected: !r.kitCollected } : r))
    );
    if (target) {
      toggleRegistrationCheckedInDB(
        target.regId || target.id || target.bib,
        !target.kitCollected
      ).catch((err) => {
        console.error('[Registration] Ralat mengemas kini status kit:', err);
      });
    }
  };

  const handleAdminLoginSuccess = () => {
    setIsAdminAuthed(true);
    window.sessionStorage.setItem('pfr_admin_authed', '1');
  };

  const handleAdminLogout = () => {
    setIsAdminAuthed(false);
    window.sessionStorage.removeItem('pfr_admin_authed');
  };

  const categories = siteContent.categories;
  const packages = siteContent.packages;
  const kitInfo = siteContent.kitCollection;
  const contactInfo = siteContent.contact;

  const activeCategory =
    categories.find((c) => c.id === activeDistanceTab) || categories[1] || categories[0];

  const cycleDistance = (dir) => {
    const idx = categories.findIndex((c) => c.id === activeDistanceTab);
    const count = categories.length;
    const next = (idx + dir + count) % count;
    setActiveDistanceTab(categories[next].id);
  };

  if (paymentOutcome) {
    return (
      <PaymentResultPage
        outcome={paymentOutcome}
        onHome={() => {
          setPaymentOutcome(null);
          navigateTo('home');
        }}
        onRetry={() => {
          setPaymentOutcome(null);
          navigateTo('register');
        }}
        onTrack={() => {
          setPaymentOutcome(null);
          navigateTo('trackorder');
        }}
      />
    );
  }

  const featuredTee = products.find((p) => p.id === 'tee') || products[0] || {};

  if (page === 'fpx' && checkoutOrder) {
    return (
      <FpxMockupPage
        orderRef={checkoutOrder.orderRef}
        amount={checkoutOrder.totalAmount}
        merchantName="Penang Ferry Museum"
        paymentFor="Penang Ferry International Run 2027"
        summaryRows={[
          { label: 'Runner', value: checkoutOrder.fullName },
          {
            label: 'Distance',
            value: `${checkoutOrder.category.distance} (${checkoutOrder.category.title})`,
          },
          { label: 'Package Tier', value: checkoutOrder.pkg.name },
          {
            label: 'Add-Ons',
            value:
              checkoutOrder.addOns && checkoutOrder.addOns.length > 0
                ? checkoutOrder.addOns.map((a) => `${a.name} ×${a.qty}`).join(', ')
                : 'None',
          },
          { label: 'Jersey Size', value: checkoutOrder.size },
          {
            label: 'Gender / Age',
            value: `${checkoutOrder.gender || '—'}${
              checkoutOrder.age ? ` · ${checkoutOrder.age} yrs` : ''
            }`,
          },
          { label: 'Buyer Email', value: checkoutOrder.email },
        ]}
        cancelLabel="Cancel & Return to Registration"
        doneLabel="Return to Registration"
        notice={fpxNotice}
        onCancel={() => navigateTo('register')}
        onDone={() => navigateTo('register')}
        onCompletePayment={async (bank) => {
          const r = await handleCompletePayment(bank);
          return {
            fpxTxnId: r.fpxTxnId,
            bankName: r.bankName,
            amount: r.amount,
            bib: r.bib,
            fullName: r.fullName,
            email: r.email,
            phone: r.phone,
            gender: r.gender,
            age: r.age,
            category: r.category,
            pkg: r.pkg,
            size: r.size,
            addOns: r.addOns,
          };
        }}
      />
    );
  }

  return (
    <div id="top" className="app-shell">
      {/* Top bar (semua saiz skrin) */}
      <header className="pf-topbar">
        <div className="pf-topbar-left">
          <button
            type="button"
            className={`hamburger-btn ${menuOpen ? 'open' : ''}`}
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-label="Toggle navigation menu"
          >
            <span className="hamburger-bar" />
            <span className="hamburger-bar" />
            <span className="hamburger-bar" />
          </button>
        </div>
        <a
          href="#top"
          className="pf-brand"
          onClick={(e) => {
            e.preventDefault();
            navigateTo('home');
          }}
        >
          <img src="/logoferry.png" alt="" />
          <span>Penang Ferry International Run</span>
        </a>
        <button type="button" className="btn btn-gold btn-sm pf-register" onClick={() => handleOpenRegistration()}>
          Register
        </button>
      </header>

      <div
        className={`side-overlay ${menuOpen ? 'open' : ''}`}
        onClick={() => setMenuOpen(false)}
        aria-hidden="true"
      />

      {/* Side navigation */}
      <aside className={`side-nav ${menuOpen ? 'open' : ''}`} aria-label="Primary Navigation">
        <div className="side-nav-head">
          <a
            href="#top"
            className="side-brand"
            onClick={(e) => {
              e.preventDefault();
              navigateTo('home');
            }}
          >
            <img src="/logoferry.png" alt="Penang Ferry Logo" />
            <span>
              Penang Ferry
              <br />
              International Run
            </span>
          </a>
          <button
            type="button"
            className="side-close"
            onClick={() => setMenuOpen(false)}
            aria-label="Close menu"
          >
            ×
          </button>
        </div>

        <nav className="side-nav-body">
          <ul className="side-links">
            <li>
              <button
                type="button"
                className={`side-link ${page === 'home' ? 'active' : ''}`}
                onClick={() => navigateTo('home')}
              >
                Home
              </button>
            </li>
            <li>
              <button
                type="button"
                className={`side-link ${page === 'about' ? 'active' : ''}`}
                onClick={() => navigateTo('about')}
              >
                About
              </button>
            </li>
            <li>
              <button
                type="button"
                className={`side-link ${page === 'vip' ? 'active' : ''}`}
                onClick={() => navigateTo('vip')}
              >
                VIP Experience
              </button>
            </li>
            <li className="side-group">
              <button
                type="button"
                className={`side-group-toggle ${runMenuOpen ? 'open' : ''}`}
                aria-expanded={runMenuOpen}
                onClick={() => setRunMenuOpen((v) => !v)}
              >
                Run 2027 <span className="chev">▾</span>
              </button>
              <ul className={`side-sub ${runMenuOpen ? 'open' : ''}`}>
                <li>
                  <button type="button" onClick={() => navigateTo('home', 'routes')}>
                    Routes
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigateTo('home', 'kit')}>
                    Medals, Jerseys &amp; Sizing
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigateTo('home', 'packages')}>
                    Packages
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigateTo('home', 'prizes')}>
                    Prizes
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigateTo('bib')}>
                    Bib Collection
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigateTo('visit')}>
                    Parking &amp; Hotels
                  </button>
                </li>
              </ul>
            </li>
            <li>
              <button
                type="button"
                className={`side-link ${page === 'merchandise' ? 'active' : ''}`}
                onClick={() => navigateTo('merchandise')}
              >
                Merchandise
              </button>
            </li>
            <li>
              <button
                type="button"
                className={`side-link ${page === 'trackorder' ? 'active' : ''}`}
                onClick={() => navigateTo('trackorder')}
              >
                Track Order
              </button>
            </li>
            <li className="side-group">
              <button
                type="button"
                className={`side-group-toggle ${resultsMenuOpen ? 'open' : ''}`}
                aria-expanded={resultsMenuOpen}
                onClick={() => setResultsMenuOpen((v) => !v)}
              >
                Results <span className="chev">▾</span>
              </button>
              <ul className={`side-sub ${resultsMenuOpen ? 'open' : ''}`}>
                <li>
                  <button type="button" onClick={() => navigateTo('results')}>
                    2026
                  </button>
                </li>
              </ul>
            </li>
            <li>
              <button
                type="button"
                className={`side-link ${page === 'admin' ? 'active' : ''}`}
                onClick={() => navigateTo('admin')}
              >
                Admin
              </button>
            </li>
          </ul>
        </nav>

        <div className="side-nav-foot">
          <button
            type="button"
            className="btn btn-gold btn-full"
            onClick={() => handleOpenRegistration()}
          >
            Register Now
          </button>
          <div className="side-social">
            <SocialLinks links={siteContent.socials} />
          </div>
        </div>
      </aside>

      {page === 'register' && (
        <RegistrationPage
          formData={formData}
          setFormData={setFormData}
          categories={categories}
          packages={packages}
          addOnItems={siteContent.addOns}
          lastReceipt={lastReceipt}
          onBackHome={() => navigateTo('home')}
          onProceedToFpx={handleProceedToFpx}
          onOpenImage={(src, title) => setLightbox({ src, title })}
        />
      )}

      {page === 'admin' && (
        <AdminPage
          isAdminAuthed={isAdminAuthed}
          onLoginSuccess={handleAdminLoginSuccess}
          onLogout={handleAdminLogout}
          participants={registeredRunners}
          onToggleKitCollected={handleToggleKitCollected}
          onUpdateParticipant={handleUpdateParticipant}
          merchOrders={merchOrders}
          onToggleOrderShipped={handleToggleOrderShipped}
          onBackHome={() => navigateTo('home')}
          currentEvent={currentEvent}
          setCurrentEvent={setCurrentEvent}
          results={results}
          setResults={setResults}
          products={products}
          setProducts={setProducts}
          siteContent={siteContent}
          setSiteContent={setSiteContent}
        />
      )}

      {/* RENDER HALAMAN MERCHANDISE SEBAGAI HALAMAN BEBAS */}
      {page === 'merchandise' && (
        <MerchandiseSection
          onBackHome={() => navigateTo('home')}
          onOrderPaid={handleMerchOrderPaid}
          products={products}
        />
      )}

      {page === 'trackorder' && (
        <OrderTrackingPage orders={merchOrders} onBackHome={() => navigateTo('home')} />
      )}

      {page === 'results' && (
        <ResultPage onBackHome={() => navigateTo('home')} results={results} />
      )}

      {page === 'about' && (
        <AboutPage
          onBackHome={() => navigateTo('home')}
          onRegister={() => handleOpenRegistration()}
          event={currentEvent}
          contact={contactInfo}
          categories={categories}
          socials={siteContent.socials}
        />
      )}

      {page === 'visit' && <VisitPage onBackHome={() => navigateTo('home')} />}

      {page === 'bib' && (
        <BibCollectionPage
          participants={registeredRunners}
          kitInfo={kitInfo}
          categories={categories}
          onBackHome={() => navigateTo('home')}
          onRegister={() => handleOpenRegistration()}
        />
      )}

      {page === 'vip' && (
        <VipPage
          currentEvent={currentEvent}
          categories={categories}
          packages={packages}
          onBackHome={() => navigateTo('home')}
          onRegister={() => handleOpenRegistration({ packageId: 'vip' })}
        />
      )}

      {page === 'home' && (
        <>
          <section className="pf-hero">
            <div className="hero-slideshow" aria-hidden="true">
              {HERO_SLIDES.map((src, index) => (
                <div
                  key={src}
                  className={`hero-slide ${heroSlide === index ? 'active' : ''}`}
                  style={{ backgroundImage: `url(${src})` }}
                />
              ))}
            </div>
            <HeroArt />
            <div className="pf-hero-grid">
              <div className="pf-copy">
                <div className="pf-kicker">
                  <span>{currentEvent.organizer}</span>
                  <span aria-hidden="true">•</span>
                  <span>{currentEvent.dateLabel}</span>
                </div>
                <h1 className="pf-title">
                  {siteContent.hero.titleLines.map((line, index) => (
                    <span key={`${line}-${index}`}>{line}</span>
                  ))}
                </h1>
                <p className="pf-lead">{siteContent.hero.lead}</p>
                <InteractiveCountdown event={currentEvent} />
              </div>

              <div className="hero-merch-panel">
                <div className="hero-merch-panel-head">
                  <span className="eyebrow-tag">Official Merchandise</span>
                  <button type="button" onClick={() => navigateTo('merchandise')}>
                    Explore All →
                  </button>
                </div>
                <button
                  type="button"
                  className="hero-merch-panel-img"
                  onClick={() => navigateTo('merchandise')}
                  aria-label="Featured Heritage Tee"
                >
                  <img
                    src={featuredTee.images?.[0]}
                    alt={featuredTee.name || 'Heritage Tee'}
                    loading="lazy"
                  />
                </button>
                <div className="hero-merch-panel-info">
                  <strong>{featuredTee.name}</strong>
                  <span>RM {Number(featuredTee.price || 0).toFixed(2)}</span>
                </div>
                <div className="hero-merch-panel-thumbs">
                  {products
                    .filter((p) => p.id !== 'tee')
                    .slice(0, 3)
                    .map((product) => (
                      <button
                        type="button"
                        key={product.id}
                        onClick={() => navigateTo('merchandise')}
                        title={product.name}
                      >
                        <img src={product.images?.[0]} alt={product.name} loading="lazy" />
                      </button>
                    ))}
                </div>
                <button
                  type="button"
                  className="btn btn-gold btn-full"
                  onClick={() => navigateTo('merchandise')}
                >
                  Shop Now
                </button>
              </div>
            </div>
          </section>

          <section className="facts-strip">
            <div className="container facts-grid">
              {siteContent.facts.map((fact, index) => (
                <div className="fact-item" key={`${fact.label}-${index}`}>
                  <small>{fact.label}</small>
                  <strong>{fact.value}</strong>
                </div>
              ))}
            </div>
          </section>

          <section className="merch-sneak">
            <div className="container merch-sneak-grid">
              <div className="merch-sneak-copy">
                <span className="eyebrow-tag">Official Merchandise</span>
                <h2>
                  Wear the <span>heritage</span>.
                </h2>
                <p>Limited-edition tees, caps and collectibles — made for the run.</p>
                <button
                  type="button"
                  className="btn btn-gold"
                  onClick={() => navigateTo('merchandise')}
                >
                  Explore Our Merchandise →
                </button>
              </div>
              <div className="merch-sneak-media">
                <button
                  type="button"
                  className="sneak-hero"
                  onClick={() => navigateTo('merchandise')}
                  aria-label="Explore merchandise"
                >
                  <img src="/tshirt5km.jpeg" alt="Official event tee" />
                </button>
                <div className="sneak-thumbs">
                  <button
                    type="button"
                    onClick={() => navigateTo('merchandise')}
                    aria-label="Explore merchandise"
                  >
                    <img src="/merch-cap.png" alt="Merchandise cap" />
                  </button>
                  <button
                    type="button"
                    onClick={() => navigateTo('merchandise')}
                    aria-label="Explore merchandise"
                  >
                    <img src="/merch-hoodie.png" alt="Merchandise hoodie" />
                  </button>
                </div>
              </div>
            </div>
          </section>

          <section id="routes" className="section section-light">
            <div className="container">
              <div className="section-head">
                <div>
                  <span className="eyebrow-tag">Categories &amp; Course Maps</span>
                  <h2>6 KM &amp; 12 KM Waterfront Routes</h2>
                </div>
                <div className="distance-switch">
                  <button
                    type="button"
                    className="distance-arrow"
                    aria-label="Previous distance"
                    onClick={() => cycleDistance(-1)}
                  >
                    ‹
                  </button>
                  <div className="tab-switch" role="tablist" aria-label="Select route distance">
                    {categories.map((cat) => (
                      <button
                        key={cat.id}
                        type="button"
                        role="tab"
                        aria-selected={activeDistanceTab === cat.id}
                        className={`tab-btn ${activeDistanceTab === cat.id ? 'active' : ''}`}
                        onClick={() => setActiveDistanceTab(cat.id)}
                      >
                        {cat.distance} Route
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    className="distance-arrow"
                    aria-label="Next distance"
                    onClick={() => cycleDistance(1)}
                  >
                    ›
                  </button>
                </div>
              </div>
              <div className="route-feature-grid">
                <div className="route-image-frame" key={`img-${activeCategory.id}`}>
                  <img
                    src={activeCategory.routeImage}
                    alt={`${activeCategory.distance} Official Route Map`}
                    onClick={() =>
                      setLightbox({
                        src: activeCategory.routeImage,
                        title: `${activeCategory.distance} Official Route Map — Penang Ferry International Run 2027`,
                      })
                    }
                  />
                  <button
                    type="button"
                    className="zoom-hint"
                    onClick={() =>
                      setLightbox({
                        src: activeCategory.routeImage,
                        title: `${activeCategory.distance} Official Route Map — Penang Ferry International Run 2027`,
                      })
                    }
                  >
                    Click map to enlarge
                  </button>
                </div>
                <div className="route-details-card" key={`detail-${activeCategory.id}`}>
                  <div className="route-badge-row">
                    <span className="pill-label">{activeCategory.distance}</span>
                    <span className="route-price">From RM {activeCategory.price}</span>
                  </div>
                  <h3>{activeCategory.title}</h3>
                  <p className="route-summary">{activeCategory.routeSummary}</p>
                  <div className="route-meta-grid">
                    <div>
                      <small>Flag-Off</small>
                      <strong>{activeCategory.flagOff}</strong>
                    </div>
                    <div>
                      <small>Cut-Off Time</small>
                      <strong>{activeCategory.cutoff}</strong>
                    </div>
                    <div>
                      <small>Eligibility</small>
                      <strong>{activeCategory.minAge}</strong>
                    </div>
                  </div>
                  <div className="landmarks-box">
                    <h4>Key Course Checkpoints</h4>
                    <ol>
                      {activeCategory.landmarks.map((lm) => (
                        <li key={lm}>{lm}</li>
                      ))}
                    </ol>
                  </div>
                  <ul className="check-list">
                    {activeCategory.perks.map((perk) => (
                      <li key={perk}>{perk}</li>
                    ))}
                  </ul>
                  <button
                    type="button"
                    className="btn btn-primary btn-full"
                    onClick={() => handleOpenRegistration({ categoryId: activeCategory.id })}
                  >
                    Register for {activeCategory.distance} ({activeCategory.title})
                  </button>
                </div>
              </div>
            </div>
          </section>

          <KitShowcase onOpen={(src, title) => setLightbox({ src, title })} />

          <section id="packages" className="section section-light">
            <div className="container">
              <div className="section-head section-head-center">
                <div>
                  <span className="eyebrow-tag">Entry Packages</span>
                  <h2>Normal, Elite &amp; VIP Packages</h2>
                </div>
                <p className="section-sub">Pick your distance, then choose a package tier.</p>
              </div>
              <div className="packages-grid">
                {packages.map((pkg) => (
                  <article key={pkg.id} className={`package-card package-${pkg.id}`}>
                    <div>
                      <div className="package-top">
                        <span className="package-badge">{pkg.badge}</span>
                      </div>
                      <h3>{pkg.name} Package</h3>
                      <p className="package-tagline">{pkg.tagline}</p>
                      {pkg.fixedPrice ? (
                        <div className="package-price-block">
                          <div className="package-price-row">
                            <span className="package-price-label">Both distances</span>
                            <strong className="package-price-value">RM {pkg.fixedPrice}</strong>
                          </div>
                        </div>
                      ) : (
                        <div className="package-price-block">
                          <div className="package-price-row">
                            <span className="package-price-label">6 KM</span>
                            <strong className="package-price-value">RM {pkg.prices['6KM']}</strong>
                          </div>
                          <div className="package-price-row">
                            <span className="package-price-label">12 KM</span>
                            <strong className="package-price-value">RM {pkg.prices['12KM']}</strong>
                          </div>
                        </div>
                      )}
                      <ul className="check-list">
                        {pkg.inclusions.map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>
                    </div>
                    <div className="package-actions">
                      <button
                        type="button"
                        className={
                          pkg.id === 'vip'
                            ? 'btn btn-gold btn-full'
                            : pkg.id === 'elite'
                            ? 'btn btn-primary btn-full'
                            : 'btn btn-outline-dark btn-full'
                        }
                        onClick={() => handleOpenRegistration({ packageId: pkg.id })}
                      >
                        Choose {pkg.name} Package
                      </button>
                      {pkg.id === 'vip' && (
                        <button
                          type="button"
                          className="btn btn-vip-ghost btn-full"
                          onClick={() => navigateTo('vip')}
                        >
                          Explore VIP Experience →
                        </button>
                      )}
                    </div>
                  </article>
                ))}
              </div>
              <PackageComparison
                packages={packages}
                addOns={siteContent.addOns}
                onSelectPackage={(packageId) => handleOpenRegistration({ packageId })}
              />
            </div>
          </section>

          <section id="prizes" className="section section-tinted">
            <div className="container">
              <div className="section-head">
                <div>
                  <span className="eyebrow-tag">Rewards &amp; Giveaways</span>
                  <h2>Podium Cash Prizes &amp; Lucky Draw</h2>
                </div>
                <p className="section-sub">
                  Cash &amp; trophies across 8 divisions, plus a RM 20,000+ lucky draw.
                </p>
              </div>
              <div className="prizes-split">
                <article className="poster-info-card">
                  <div
                    className="poster-frame"
                    onClick={() =>
                      setLightbox({
                        src: '/prize.jpeg',
                        title: 'Official Podium Prize Chart (5 KM & 10 KM)',
                      })
                    }
                  >
                    <img src="/prize.jpeg" alt="Podium Prize Poster" />
                  </div>
                  <div className="poster-info-body">
                    <h3>Podium Cash &amp; Trophy Categories</h3>
                    <p>Top 5 win trophies; the top 3 also win cash in every division.</p>
                    {siteContent.podiumPrizes.map((p) => (
                      <div key={p.group} className="prize-group-box">
                        <strong>{p.group}</strong>
                        <small>{p.detail}</small>
                        <div className="prize-payout">{p.payout}</div>
                      </div>
                    ))}
                  </div>
                </article>
                <article className="poster-info-card">
                  <div
                    className="poster-frame"
                    onClick={() =>
                      setLightbox({
                        src: '/luckydraw.jpeg',
                        title: 'Lucky Draw Gifts — Worth More Than RM 20,000',
                      })
                    }
                  >
                    <img src="/luckydraw.jpeg" alt="Lucky Draw Gifts Poster" />
                  </div>
                  <div className="poster-info-body">
                    <div className="lucky-title-row">
                      <h3>Grand Lucky Draw Gifts</h3>
                      <span className="pill-label gold">Worth &gt; RM 20K</span>
                    </div>
                    <p>Every bib enters the lucky draw at the finish.</p>
                    <ol className="lucky-list">
                      {siteContent.luckyDrawPrizes.map((prize) => (
                        <li key={prize.rank}>
                          <span className="lucky-rank">{prize.rank}</span>
                          <strong>{prize.item}</strong>
                        </li>
                      ))}
                    </ol>
                  </div>
                </article>
              </div>
            </div>
          </section>

          <section id="collection" className="section section-light">
            <div className="container">
              <div className="collection-grid">
                <div
                  className="collection-poster-wrap"
                  onClick={() =>
                    setLightbox({
                      src: kitInfo.image,
                      title: 'Race Kit Collection Schedule & Policies',
                    })
                  }
                >
                  <img src={kitInfo.image} alt="Race Kit Collection Details" />
                </div>
                <div className="collection-details">
                  <span className="eyebrow-tag">Pre-Race Briefing</span>
                  <h2>Race Kit Collection</h2>
                  <p className="collection-lead">
                    Collect your jersey, bib and kit one day before race day at the Ferry Museum.
                  </p>
                  <div className="collection-facts">
                    <div>
                      <small>Venue</small>
                      <strong>{kitInfo.venue}</strong>
                    </div>
                    <div>
                      <small>Date</small>
                      <strong>{kitInfo.date}</strong>
                    </div>
                    <div>
                      <small>Time</small>
                      <strong>{kitInfo.time}</strong>
                    </div>
                  </div>
                  <div className="policies-box">
                    <h4>Collection Policies</h4>
                    <ol>
                      {kitInfo.policies.map((rule) => (
                        <li key={rule}>{rule}</li>
                      ))}
                    </ol>
                  </div>
                  <div className="collection-cta-row">
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={() => handleOpenRegistration()}
                    >
                      Register &amp; Reserve Kit
                    </button>
                    <button
                      type="button"
                      className="btn btn-outline-dark"
                      onClick={() => navigateTo('admin')}
                    >
                      Admin Kit Check-In Portal
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </>
      )}

      {/* Footer */}
      <footer className="footer-band">
        <div className="container footer-grid">
          <div className="footer-col footer-brand-col">
            <div className="footer-brand">
              <div className="footer-logo-badge">
                <img src="/logoferry.png" alt="Penang Ferry Logo" />
              </div>
              <div>
                <strong>{currentEvent.title}</strong>
                <span>From the Straits to the Streets.</span>
              </div>
            </div>
            <p className="footer-about">A waterfront heritage run along George Town&apos;s coast.</p>
            <div className="footer-social">
              <SocialLinks links={siteContent.socials} />
            </div>
          </div>

          <div className="footer-col">
            <h4>Explore</h4>
            <ul className="footer-nav">
              <li>
                <button type="button" onClick={() => navigateTo('home', 'routes')}>
                  Routes
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigateTo('home', 'packages')}>
                  Packages
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigateTo('merchandise')}>
                  Merchandise
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigateTo('trackorder')}>
                  Track Order
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigateTo('results')}>
                  Results
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigateTo('about')}>
                  About
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigateTo('visit')}>
                  Parking &amp; Hotels
                </button>
              </li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>Contact</h4>
            <address className="footer-address">{contactInfo.address}</address>
            <p>
              <a href={`mailto:${contactInfo.email}`}>{contactInfo.email}</a>
            </p>
            <p>
              <a href={`tel:${contactInfo.phone.replace(/\s/g, '')}`}>{contactInfo.phone}</a>
            </p>
          </div>
        </div>
        <div className="footer-bottom">
          <div className="container footer-bottom-inner">
            <span>
              © {currentEvent.year} {currentEvent.organizer}. All rights reserved.
            </span>
            <button type="button" onClick={() => navigateTo('admin')}>
              Organizer Admin
            </button>
          </div>
        </div>
      </footer>

      {/* Image Lightbox Modal */}
      {lightbox && (
        <div
          className="lightbox-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={lightbox.title}
          onClick={() => setLightbox(null)}
        >
          <div className="lightbox-dialog" onClick={(e) => e.stopPropagation()}>
            <div className="lightbox-head">
              <strong>{lightbox.title}</strong>
              <button
                type="button"
                className="modal-close"
                onClick={() => setLightbox(null)}
                aria-label="Close image preview"
              >
                ×
              </button>
            </div>
            <img src={lightbox.src} alt={lightbox.title} />
          </div>
        </div>
      )}
    </div>
  );
}
