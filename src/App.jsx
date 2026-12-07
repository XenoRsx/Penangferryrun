import React, { useEffect, useState } from 'react';
import './App.css';
import AdminPage from './components/AdminPage';
import CountdownTimer from './components/CountdownTimer';
import FpxMockupPage from './components/FpxMockupPage';
import RegistrationPage from './components/RegistrationPage';
import MerchandiseSection from './components/MerchandiseSection';
import PackageComparison from './components/PackageComparison';
import ResultPage from './components/ResultPage';
import AboutPage from './components/AboutPage';

import {
  EVENT_INFO,
  INITIAL_RUNNERS,
  JERSEY_SIZES,
  KIT_COLLECTION_INFO,
  LUCKY_DRAW_PRIZES,
  PODIUM_PRIZES,
  RACE_CATEGORIES,
  RUNNER_PACKAGES,
  CONTACT_INFO,
  SOCIAL_LINKS,
} from './data/eventData';

const STORAGE_KEY_RUNNERS = 'penang_ferry_run_participants_v1';
const STORAGE_KEY_MERCH_ORDERS = 'penang_ferry_run_merch_orders_v1';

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
  return 'home';
}

function loadInitialRunners() {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY_RUNNERS);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch {
    // ignore storage errors
  }
  return INITIAL_RUNNERS;
}

export default function App() {
  const [page, setPage] = useState(getPageFromHash);
  const [menuOpen, setMenuOpen] = useState(false);
  const [runMenuOpen, setRunMenuOpen] = useState(false);
  const [resultMenuOpen, setResultMenuOpen] = useState(false);
  const [activeDistanceTab, setActiveDistanceTab] = useState('10KM');
  const [showSizeTable, setShowSizeTable] = useState(false);
  const [lightbox, setLightbox] = useState(null);
  const [isAdminAuthed, setIsAdminAuthed] = useState(
    () => window.sessionStorage.getItem('pfr_admin_authed') === '1'
  );

  const [formData, setFormData] = useState({
    fullName: '',
    icNumber: '',
    email: '',
    phone: '',
    categoryId: '12KM',
    packageId: 'standard',
    size: 'M',
    emergency: '',
    addOns: {},
  });

  const [checkoutOrder, setCheckoutOrder] = useState(null);
  const [lastReceipt, setLastReceipt] = useState(null);
  const [registeredRunners, setRegisteredRunners] = useState(loadInitialRunners);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEY_RUNNERS,
        JSON.stringify(registeredRunners)
      );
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

  const handleMerchOrderPaid = (order) => {
    setMerchOrders((prev) => [order, ...prev]);
  };

  const handleToggleOrderShipped = (orderRef) => {
    setMerchOrders((prev) =>
      prev.map((o) => (o.orderRef === orderRef ? { ...o, shipped: !o.shipped } : o))
    );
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

  // Close the "Run 2027" dropdown on outside click or Escape
  useEffect(() => {
    if (!runMenuOpen) return undefined;
    const onDocClick = (e) => {
      if (!e.target.closest('.dropdown-container')) setRunMenuOpen(false);
    };
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setRunMenuOpen(false);
    };
    document.addEventListener('click', onDocClick);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('click', onDocClick);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [runMenuOpen]);

  // Close the "Result" dropdown on outside click or Escape
  useEffect(() => {
    if (!resultMenuOpen) return undefined;
    const onDocClick = (e) => {
      if (!e.target.closest('.dropdown-container')) setResultMenuOpen(false);
    };
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setResultMenuOpen(false);
    };
    document.addEventListener('click', onDocClick);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('click', onDocClick);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [resultMenuOpen]);

  const navigateTo = (targetPage, sectionId) => {
    setMenuOpen(false);
    setRunMenuOpen(false);
    setResultMenuOpen(false);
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

  const handleProceedToFpx = ({ category, pkg, totalAmount, addOns = [] }) => {
    const orderRef = `PFR-${Date.now().toString().slice(-6)}`;
    setCheckoutOrder({
      orderRef,
      fullName: formData.fullName.trim(),
      icNumber: formData.icNumber.trim(),
      email: formData.email.trim(),
      phone: formData.phone.trim(),
      size: formData.size,
      emergency: formData.emergency.trim(),
      category,
      pkg,
      addOns,
      totalAmount,
    });
    navigateTo('fpx');
  };

  const handleCompletePayment = (bank) => {
    const newBib = `PFR-${1001 + registeredRunners.length}`;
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
      fullName: checkoutOrder.fullName,
      icNumber: checkoutOrder.icNumber,
      email: checkoutOrder.email,
      phone: checkoutOrder.phone,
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
      category: checkoutOrder.category.distance,
      pkg: checkoutOrder.pkg.name,
      size: checkoutOrder.size,
      bankName: bank.name,
      amount: checkoutOrder.totalAmount,
    };

    setRegisteredRunners((prev) => [newRunner, ...prev]);
    setLastReceipt(receipt);
    setFormData((prev) => ({
      ...prev,
      fullName: '',
      icNumber: '',
      email: '',
      phone: '',
      emergency: '',
      addOns: {},
    }));
    return receipt;
  };

  const handleToggleKitCollected = (bib) => {
    setRegisteredRunners((prev) =>
      prev.map((r) => (r.bib === bib ? { ...r, kitCollected: !r.kitCollected } : r))
    );
  };

  const handleAdminLoginSuccess = () => {
    setIsAdminAuthed(true);
    window.sessionStorage.setItem('pfr_admin_authed', '1');
  };

  const handleAdminLogout = () => {
    setIsAdminAuthed(false);
    window.sessionStorage.removeItem('pfr_admin_authed');
  };

  const activeCategory =
    RACE_CATEGORIES.find((c) => c.id === activeDistanceTab) || RACE_CATEGORIES[1];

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
          { label: 'Buyer Email', value: checkoutOrder.email },
        ]}
        cancelLabel="Cancel & Return to Registration"
        doneLabel="Return to Registration"
        onCancel={() => navigateTo('register')}
        onDone={() => navigateTo('register')}
        onCompletePayment={(bank) => {
          const r = handleCompletePayment(bank);
          return {
            fpxTxnId: r.fpxTxnId,
            bankName: r.bankName,
            amount: r.amount,
            rows: [
              { label: 'Assigned Race Bib', value: r.bib, highlight: true },
              { label: 'Runner Name', value: r.fullName },
              { label: 'Category & Package', value: `${r.category} · ${r.pkg} Package (Size ${r.size})` },
            ],
          };
        }}
      />
    );
  }

  return (
    <div id="top">
      {/* Sticky Navigation */}
      <header className="navbar">
        <div className="container nav-container">
          <a
            href="#top"
            className="brand"
            onClick={(e) => {
              e.preventDefault();
              navigateTo('home');
            }}
          >
            <img src="/logoferry.png" alt="Penang Ferry Logo" className="brand-logo" />
            <div className="brand-text">
              <strong>Penang Ferry International Run</strong>
              <span>2027 Heritage Edition</span>
            </div>
          </a>

          <nav aria-label="Primary Navigation">
            <ul className="nav-links">
              <li className="dropdown-container">
                <button
                  type="button"
                  className={`dropdown-toggle ${runMenuOpen ? 'open' : ''}`}
                  aria-expanded={runMenuOpen}
                  onClick={() => { setRunMenuOpen((v) => !v); setResultMenuOpen(false); }}
                >
                  Run 2027 ▾
                </button>
                <ul className={`dropdown-menu ${runMenuOpen ? 'open' : ''}`}>
                  <li><a href="#routes" onClick={(e) => { e.preventDefault(); navigateTo('home', 'routes'); }}>6 KM &amp; 12 KM Routes</a></li>
                  <li><a href="#kit" onClick={(e) => { e.preventDefault(); navigateTo('home', 'kit'); }}>Medals &amp; Jerseys</a></li>
                  <li><a href="#packages" onClick={(e) => { e.preventDefault(); navigateTo('home', 'packages'); }}>Entry Packages</a></li>
                  <li><a href="#prizes" onClick={(e) => { e.preventDefault(); navigateTo('home', 'prizes'); }}>Prizes &amp; Lucky Draw</a></li>
                  <li><a href="#collection" onClick={(e) => { e.preventDefault(); navigateTo('home', 'collection'); }}>Race Kit Collection</a></li>
                </ul>
              </li>
              <li>
                <a href="#merchandise" onClick={(e) => { e.preventDefault(); navigateTo('merchandise'); }}>
                  Merchandise
                </a>
              </li>
              <li className="dropdown-container">
                <button
                  type="button"
                  className={`dropdown-toggle ${resultMenuOpen ? 'open' : ''}`}
                  aria-expanded={resultMenuOpen}
                  onClick={() => { setResultMenuOpen((v) => !v); setRunMenuOpen(false); }}
                >
                  Result ▾
                </button>
                <ul className={`dropdown-menu ${resultMenuOpen ? 'open' : ''}`}>
                  <li>
                    <a href="#/results" onClick={(e) => { e.preventDefault(); navigateTo('results'); }}>
                      2026 Results
                    </a>
                  </li>
                </ul>
              </li>
              <li>
                <a href="#/about" onClick={(e) => { e.preventDefault(); navigateTo('about'); }}>
                  About
                </a>
              </li>
              <li>
                <button type="button" className="nav-admin-link" onClick={() => navigateTo('admin')}>
                  Admin
                </button>
              </li>
              <li>
                <button type="button" className="btn btn-gold btn-sm" onClick={() => handleOpenRegistration()}>
                  Register Now
                </button>
              </li>
            </ul>
          </nav>

          <button
            type="button"
            className={`mobile-menu-btn ${menuOpen ? 'open' : ''}`}
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-label="Toggle navigation menu"
          >
            <span className="hamburger-bar" />
            <span className="hamburger-bar" />
            <span className="hamburger-bar" />
          </button>
        </div>

        <div className={`mobile-drawer ${menuOpen ? 'open' : ''}`}>
          <a href="#routes" onClick={(e) => { e.preventDefault(); navigateTo('home', 'routes'); }}>
            6 KM &amp; 12 KM Routes
          </a>
          <a href="#kit" onClick={(e) => { e.preventDefault(); navigateTo('home', 'kit'); }}>
            Medals, Jerseys &amp; Sizing
          </a>
          <a href="#packages" onClick={(e) => { e.preventDefault(); navigateTo('home', 'packages'); }}>
            Packages (Normal / Elite / VIP)
          </a>
          <a href="#prizes" onClick={(e) => { e.preventDefault(); navigateTo('home', 'prizes'); }}>
            Podium Prizes &amp; Lucky Draw
          </a>
          <a href="#collection" onClick={(e) => { e.preventDefault(); navigateTo('home', 'collection'); }}>
            Race Kit Collection
          </a>
          {/* MOBILE MERCHANDISE LINK */}
          <a href="#/merchandise" onClick={(e) => { e.preventDefault(); navigateTo('merchandise'); }}>
            Official Merchandise
          </a>
          <a href="#/results" onClick={(e) => { e.preventDefault(); navigateTo('results'); }}>
            Result 2026
          </a>
          <a href="#/about" onClick={(e) => { e.preventDefault(); navigateTo('about'); }}>
            About the Run
          </a>
          <button type="button" className="btn btn-outline-dark btn-sm" onClick={() => navigateTo('admin')}>
            Admin Login
          </button>
          <button type="button" className="btn btn-gold btn-sm" onClick={() => handleOpenRegistration()}>
            Register Now
          </button>
        </div>
      </header>

      {page === 'register' && (
        <RegistrationPage
          formData={formData}
          setFormData={setFormData}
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
          merchOrders={merchOrders}
          onToggleOrderShipped={handleToggleOrderShipped}
          onBackHome={() => navigateTo('home')}
        />
      )}

      {/* RENDER HALAMAN MERCHANDISE SEBAGAI HALAMAN BEBAS */}
      {page === 'merchandise' && (
        <MerchandiseSection
          onBackHome={() => navigateTo('home')}
          onOrderPaid={handleMerchOrderPaid}
        />
      )}

      {page === 'results' && (
        <ResultPage onBackHome={() => navigateTo('home')} />
      )}

      {page === 'about' && (
        <AboutPage
          onBackHome={() => navigateTo('home')}
          onRegister={() => handleOpenRegistration()}
        />
      )}

      {page === 'home' && (
        <>
          <section className="hero-section">
            <div className="container hero-grid">
              <div className="hero-copy">
                <div className="hero-kicker">
                  <span>{EVENT_INFO.organizer}</span>
                  <span className="dot-sep">•</span>
                  <span>{EVENT_INFO.dateLabel}</span>
                </div>
                <h1>
                  Run for Our Ferry.
                  <br />
                  <span>Run for Our Heritage.</span>
                </h1>
                <p className="hero-lead">
                  Run the waterfront. Chase the sunrise. Take on 6 KM or 12 KM through George Town&apos;s living heritage  finish to a sculpted 3D Penang Ferry medal and a shot at RM 20,000+ in lucky draw prizes.
                </p>
                <CountdownTimer />
                <div className="hero-actions">
                  <button type="button" className="btn btn-gold btn-lg" onClick={() => handleOpenRegistration()}>
                    Register for 2027
                  </button>
                  <a href="#routes" className="btn btn-outline-light btn-lg">
                    View Route Maps
                  </a>
                </div>
              </div>
            </div>
          </section>

          <section className="facts-strip">
            <div className="container facts-grid">
              <div className="fact-item"><small>Race Day</small><strong>28 November 2027</strong></div>
              <div className="fact-item"><small>Start / Finish</small><strong>Pengkalan Weld, George Town</strong></div>
              <div className="fact-item"><small>Categories</small><strong>6 KM &amp; 12 KM</strong></div>
              <div className="fact-item"><small>Kit Collection</small><strong>27 Nov 2027 · Ferry Museum</strong></div>
            </div>
          </section>

          <section id="routes" className="section section-light">
            <div className="container">
              <div className="section-head">
                <div>
                  <span className="eyebrow-tag">Categories &amp; Course Maps</span>
                  <h2>6 KM &amp; 12 KM Waterfront Routes</h2>
                </div>
                <div className="tab-switch" role="tablist" aria-label="Select route distance">
                  {RACE_CATEGORIES.map((cat) => (
                    <button key={cat.id} type="button" role="tab" aria-selected={activeDistanceTab === cat.id} className={`tab-btn ${activeDistanceTab === cat.id ? 'active' : ''}`} onClick={() => setActiveDistanceTab(cat.id)}>
                      {cat.distance} Route
                    </button>
                  ))}
                </div>
              </div>
              <div className="route-feature-grid">
                <div className="route-image-frame">
                  <img src={activeCategory.routeImage} alt={`${activeCategory.distance} Official Route Map`} onClick={() => setLightbox({ src: activeCategory.routeImage, title: `${activeCategory.distance} Official Route Map — Penang Ferry International Run 2027` })}/>
                  <button type="button" className="zoom-hint" onClick={() => setLightbox({ src: activeCategory.routeImage, title: `${activeCategory.distance} Official Route Map — Penang Ferry International Run 2027` })}>
                    Click map to enlarge
                  </button>
                </div>
                <div className="route-details-card">
                  <div className="route-badge-row">
                    <span className="pill-label">{activeCategory.distance}</span>
                    <span className="route-price">From RM {activeCategory.price}</span>
                  </div>
                  <h3>{activeCategory.title}</h3>
                  <p className="route-summary">{activeCategory.routeSummary}</p>
                  <div className="route-meta-grid">
                    <div><small>Flag-Off</small><strong>{activeCategory.flagOff}</strong></div>
                    <div><small>Cut-Off Time</small><strong>{activeCategory.cutoff}</strong></div>
                    <div><small>Eligibility</small><strong>{activeCategory.minAge}</strong></div>
                  </div>
                  <div className="landmarks-box">
                    <h4>Key Course Checkpoints</h4>
                    <ol>{activeCategory.landmarks.map((lm) => (<li key={lm}>{lm}</li>))}</ol>
                  </div>
                  <ul className="check-list">{activeCategory.perks.map((perk) => (<li key={perk}>{perk}</li>))}</ul>
                  <button type="button" className="btn btn-primary btn-full" onClick={() => handleOpenRegistration({ categoryId: activeCategory.id })}>
                    Register for {activeCategory.distance} ({activeCategory.title})
                  </button>
                </div>
              </div>
            </div>
          </section>
          
          <section id="kit" className="section section-tinted">
            <div className="container">
              <div className="section-head">
                <div>
                  <span className="eyebrow-tag">Runner Entitlements</span>
                  <h2>Finisher Medals, Event Jerseys &amp; Sizing</h2>
                </div>
                <p className="section-sub">Every runner gets a micro-dry jersey and a 3D ferry finisher medal.</p>
              </div>
              <div className="kit-subsection">
                <div className="subsection-title">
                  <h3>3D Finisher Medals (5 KM Silver &amp; 10 KM Gold)</h3>
                  <p>Navy enamel waves, a sculpted double-ended ferry, and a navy-gold lanyard.</p>
                </div>
                <div className="media-two-col">
                  <article className="media-card">
                    <div className="media-thumb" onClick={() => setLightbox({ src: '/medal5km.jpeg', title: '5 KM Silver-Tone Finisher Medal' })}><img src="/medal5km.jpeg" alt="5 KM Finisher Medal" /></div>
                    <div className="media-card-body"><span className="pill-label">5 KM Medal</span><h4>Brushed Silver Penang Ferry Edition</h4><p>Classic ferry silhouette in raised silver, with the museum crest on the reverse.</p></div>
                  </article>
                  <article className="media-card">
                    <div className="media-thumb" onClick={() => setLightbox({ src: '/medal10km.jpeg', title: '10 KM Gold-Tone Finisher Medal' })}><img src="/medal10km.jpeg" alt="10 KM Finisher Medal" /></div>
                    <div className="media-card-body"><span className="pill-label gold">10 KM Medal</span><h4>Antique Gold Penang Ferry Edition</h4><p>Antique-gold plating over navy waves for the 10 KM course.</p></div>
                  </article>
                </div>
              </div>
              <div className="kit-subsection">
                <div className="subsection-title">
                  <h3>Official Event Jerseys — &quot;Run For More&quot;</h3>
                  <p>Quick-dry, breathable fabric with reflective details for pre-dawn runs.</p>
                </div>
                <div className="media-two-col">
                  <article className="media-card">
                    <div className="media-thumb" onClick={() => setLightbox({ src: '/tshirt5km.jpeg', title: '5 KM Event Jersey — Yellow & Crimson Edition' })}><img src="/tshirt5km.jpeg" alt="5 KM Event Jersey" /></div>
                    <div className="media-card-body"><span className="pill-label">5 KM Jersey</span><h4>Ferry Signal Yellow Micro-Dry Tee</h4><p>Vibrant yellow with navy accents and a ferry chest emblem.</p></div>
                  </article>
                  <article className="media-card">
                    <div className="media-thumb" onClick={() => setLightbox({ src: '/tshirt10km.jpeg', title: '10 KM Event Jersey — Charcoal & Gold Edition' })}><img src="/tshirt10km.jpeg" alt="10 KM Event Jersey" /></div>
                    <div className="media-card-body"><span className="pill-label gold">10 KM Jersey</span><h4>Harbour Charcoal Performance Tee</h4><p>Charcoal jersey with gold accents for high-tempo 10 KM pacing.</p></div>
                  </article>
                </div>
              </div>
              <div className="size-guide-card">
                <div className="size-guide-head">
                  <div>
                    <h3>Jersey Size Measurement Guide (3XS – 7XL)</h3>
                    <p>13 unisex sizes, 3XS–7XL. Sizes cannot be changed after registration.</p>
                  </div>
                  <div className="size-guide-actions"><button type="button" className="btn btn-outline-dark btn-sm" onClick={() => setShowSizeTable((prev) => !prev)}>{showSizeTable ? 'Hide Measurement Table' : 'View Measurement Table'}</button></div>
                </div>
                <div className="size-posters-row">
                  <figure className="size-poster-item" onClick={() => setLightbox({ src: '/size5km.png', title: '5 KM Event Jersey & Official Size Chart' })}><img src="/size5km.png" alt="5 KM Jersey Size Chart" /><figcaption>5 KM Jersey &amp; Size Chart (Click to enlarge)</figcaption></figure>
                  <figure className="size-poster-item" onClick={() => setLightbox({ src: '/size10km.png', title: '10 KM Event Jersey & Official Size Chart' })}><img src="/size10km.png" alt="10 KM Jersey Size Chart" /><figcaption>10 KM Jersey &amp; Size Chart (Click to enlarge)</figcaption></figure>
                </div>
                {showSizeTable && <div className="size-table-wrap"><table className="size-table"><thead><tr><th>Size</th><th>Chest</th><th>Length</th><th>Shoulder</th><th>Sleeve</th></tr></thead><tbody>{JERSEY_SIZES.map((row) => (<tr key={row.size}><td><strong>{row.size}</strong></td><td>{row.chest}</td><td>{row.length}</td><td>{row.shoulder}</td><td>{row.sleeve}</td></tr>))}</tbody></table></div>}
              </div>
            </div>
          </section>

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
                {RUNNER_PACKAGES.map((pkg) => (
                  <article key={pkg.id} className={`package-card package-${pkg.id}`}>
                    <div>
                      <div className="package-top"><span className="package-badge">{pkg.badge}</span><span className="package-price">{pkg.fixedPrice ? `RM ${pkg.fixedPrice}` : `6KM RM ${pkg.prices['6KM']} · 12KM RM ${pkg.prices['12KM']}`}</span></div>
                      <h3>{pkg.name} Package</h3>
                      <p className="package-tagline">{pkg.tagline}</p>
                      <ul className="check-list">{pkg.inclusions.map((item) => (<li key={item}>{item}</li>))}</ul>
                    </div>
                    <button type="button" className={pkg.id === 'vip' ? 'btn btn-gold btn-full' : pkg.id === 'elite' ? 'btn btn-primary btn-full' : 'btn btn-outline-dark btn-full'} onClick={() => handleOpenRegistration({ packageId: pkg.id })}>
                      Choose {pkg.name} Package
                    </button>
                  </article>
                ))}
              </div>
              <PackageComparison onSelectPackage={(packageId) => handleOpenRegistration({ packageId })} />
            </div>
          </section>

          <section id="prizes" className="section section-tinted">
            <div className="container">
              <div className="section-head">
                <div>
                  <span className="eyebrow-tag">Rewards &amp; Giveaways</span>
                  <h2>Podium Cash Prizes &amp; Lucky Draw</h2>
                </div>
                <p className="section-sub">Cash &amp; trophies across 8 divisions, plus a RM 20,000+ lucky draw.</p>
              </div>
              <div className="prizes-split">
                <article className="poster-info-card">
                  <div className="poster-frame" onClick={() => setLightbox({ src: '/prize.jpeg', title: 'Official Podium Prize Chart (5 KM & 10 KM)' })}><img src="/prize.jpeg" alt="Podium Prize Poster" /></div>
                  <div className="poster-info-body">
                    <h3>Podium Cash &amp; Trophy Categories</h3>
                    <p>Top 5 win trophies; the top 3 also win cash in every division.</p>
                    {PODIUM_PRIZES.map((p) => (<div key={p.group} className="prize-group-box"><strong>{p.group}</strong><small>{p.detail}</small><div className="prize-payout">{p.payout}</div></div>))}
                  </div>
                </article>
                <article className="poster-info-card">
                  <div className="poster-frame" onClick={() => setLightbox({ src: '/luckydraw.jpeg', title: 'Lucky Draw Gifts — Worth More Than RM 20,000' })}><img src="/luckydraw.jpeg" alt="Lucky Draw Gifts Poster" /></div>
                  <div className="poster-info-body">
                    <div className="lucky-title-row"><h3>Grand Lucky Draw Gifts</h3><span className="pill-label gold">Worth &gt; RM 20K</span></div>
                    <p>Every bib enters the lucky draw at the finish.</p>
                    <ol className="lucky-list">{LUCKY_DRAW_PRIZES.map((prize) => (<li key={prize.rank}><span className="lucky-rank">{prize.rank}</span><strong>{prize.item}</strong></li>))}</ol>
                  </div>
                </article>
              </div>
            </div>
          </section>

          <section id="collection" className="section section-light">
            <div className="container">
              <div className="collection-grid">
                <div className="collection-poster-wrap" onClick={() => setLightbox({ src: KIT_COLLECTION_INFO.image, title: 'Race Kit Collection Schedule & Policies' })}>
                  <img src={KIT_COLLECTION_INFO.image} alt="Race Kit Collection Details" />
                </div>
                <div className="collection-details">
                  <span className="eyebrow-tag">Pre-Race Briefing</span>
                  <h2>Race Kit Collection</h2>
                  <p className="collection-lead">Collect your jersey, bib and kit one day before race day at the Ferry Museum.</p>
                  <div className="collection-facts">
                    <div><small>Venue</small><strong>{KIT_COLLECTION_INFO.venue}</strong></div>
                    <div><small>Date</small><strong>{KIT_COLLECTION_INFO.date}</strong></div>
                    <div><small>Time</small><strong>{KIT_COLLECTION_INFO.time}</strong></div>
                  </div>
                  <div className="policies-box">
                    <h4>Collection Policies</h4>
                    <ol>{KIT_COLLECTION_INFO.policies.map((rule) => (<li key={rule}>{rule}</li>))}</ol>
                  </div>
                  <div className="collection-cta-row">
                    <button type="button" className="btn btn-primary" onClick={() => handleOpenRegistration()}>Register &amp; Reserve Kit</button>
                    <button type="button" className="btn btn-outline-dark" onClick={() => navigateTo('admin')}>Admin Kit Check-In Portal</button>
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
                <strong>Penang Ferry International Run 2027</strong>
                <span>Run for Our Ferry, Run for Our Heritage.</span>
              </div>
            </div>
            <p className="footer-about">A waterfront heritage run along George Town&apos;s coast.</p>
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
          </div>

          <div className="footer-col">
            <h4>Explore</h4>
            <ul className="footer-nav">
              <li><button type="button" onClick={() => navigateTo('home', 'routes')}>Routes</button></li>
              <li><button type="button" onClick={() => navigateTo('home', 'packages')}>Packages</button></li>
              <li><button type="button" onClick={() => navigateTo('merchandise')}>Merchandise</button></li>
              <li><button type="button" onClick={() => navigateTo('results')}>Results</button></li>
              <li><button type="button" onClick={() => navigateTo('about')}>About</button></li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>Contact</h4>
            <address className="footer-address">{CONTACT_INFO.address}</address>
            <p><a href={`mailto:${CONTACT_INFO.email}`}>{CONTACT_INFO.email}</a></p>
            <p><a href={`tel:${CONTACT_INFO.phone.replace(/\s/g, '')}`}>{CONTACT_INFO.phone}</a></p>
          </div>
        </div>
        <div className="footer-bottom">
          <div className="container footer-bottom-inner">
            <span>© 2027 {EVENT_INFO.organizer}. All rights reserved.</span>
            <button type="button" onClick={() => navigateTo('admin')}>Organizer Admin</button>
          </div>
        </div>
      </footer>

      {/* Image Lightbox Modal */}
      {lightbox && (
        <div className="lightbox-backdrop" role="dialog" aria-modal="true" aria-label={lightbox.title} onClick={() => setLightbox(null)}>
          <div className="lightbox-dialog" onClick={(e) => e.stopPropagation()}>
            <div className="lightbox-head">
              <strong>{lightbox.title}</strong>
              <button type="button" className="modal-close" onClick={() => setLightbox(null)} aria-label="Close image preview">×</button>
            </div>
            <img src={lightbox.src} alt={lightbox.title} />
          </div>
        </div>
      )}
    </div>
  );
}
