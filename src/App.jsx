import React, { useEffect, useRef, useState } from 'react';
import './App.css';
import AdminPage from './components/AdminPage';
import CountdownTimer from './components/CountdownTimer';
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
  KIT_COLLECTION_INFO,
  LUCKY_DRAW_PRIZES,
  PODIUM_PRIZES,
  RACE_CATEGORIES,
  RUNNER_PACKAGES,
  CONTACT_INFO,
  generateBibNumber,
  resolveBibCategory,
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

const HERO_SLIDES = ['/background.jpg', '/background1.jpg', '/background2.jpg'];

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
  if (hash === '#/visit') return 'visit';
  if (hash === '#/bib') return 'bib';
  if (hash === '#/track-order') return 'trackorder';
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

/**
 * Normalises a row returned by Supabase into the shape the UI expects.
 * The `registrations` table has no bib column, so fall back to the reg id.
 */
function normalizeDbRunner(runner) {
  return {
    ...runner,
    bib: runner.bib || runner.regId || runner.id || '',
    icNumber: runner.icNumber || runner.ic || '',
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
          mergeRecords(dbRunners.map(normalizeDbRunner), prev, (r) => r.bib)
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

    syncFromDatabase();

    return () => {
      isCancelled = true;
    };
  }, [page]);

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
      if (isSuccess) {
        const pendingRunner = takeJSON(CHECKOUT_KEYS.runner);
        const pendingMerch = takeJSON(CHECKOUT_KEYS.merch);
        let runnerInfo = null;
        let orderInfo = null;

        if (pendingRunner) {
          // 1. Tarik senarai peserta paling terkini terus daripada Supabase sebelum jana Bib
          //    supaya 2 telefon berbeza tidak akan dapat nombor Bib yang sama!
          let latestRunners = registeredRunners;
          try {
            const dbRunners = await fetchRegistrationsDB();
            if (dbRunners && dbRunners.length > 0) {
              latestRunners = mergeRecords(
                dbRunners.map(normalizeDbRunner),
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
            const bibCategory = resolveBibCategory(pendingRunner.icNumber, currentEvent.year);
            const bib = generateBibNumber(latestRunners, bibCategory);

            const runner = {
              bib,
              bibCategory: bibCategory.label,
              bibColor: bibCategory.color,
              fullName: pendingRunner.fullName,
              icNumber: pendingRunner.icNumber,
              email: pendingRunner.email,
              phone: pendingRunner.phone,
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
    }

    processStripeReturn();
  }, [registeredRunners, currentEvent.year]);

  // Order merchandise dibayar: kemas kini state + simpan ke Supabase
  const handleMerchOrderPaid = (order) => {
    setMerchOrders((prev) => [order, ...prev]);
    saveMerchOrderDB(order);
  };

  const handleToggleOrderShipped = (orderRef) => {
    const target = merchOrders.find((o) => o.orderRef === orderRef);
    setMerchOrders((prev) =>
      prev.map((o) => (o.orderRef === orderRef ? { ...o, shipped: !o.shipped } : o))
    );
    if (target) toggleMerchShippedDB(orderRef, !target.shipped);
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
        const idx = RACE_CATEGORIES.findIndex((c) => c.id === prev);
        return RACE_CATEGORIES[(idx + 1) % RACE_CATEGORIES.length].id;
      });
    }, 1500);
    return () => clearTimeout(timeoutId);
  }, [page]);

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
    const orderRef = `PFR-${Date.now().toString().slice(-6)}`;
    const order = {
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
  };

  const handleCompletePayment = (bank) => {
    const bibCategory = resolveBibCategory(checkoutOrder.icNumber, currentEvent.year);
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
    // Automatik simpan pendaftaran ke Supabase
    saveRegistrationDB(toRegistrationRecord(newRunner, bank.name));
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

  const handleUpdateParticipant = (originalBib, updates) => {
    setRegisteredRunners((prev) =>
      prev.map((r) => (r.bib === originalBib ? { ...r, ...updates } : r))
    );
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
      );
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

  const activeCategory =
    RACE_CATEGORIES.find((c) => c.id === activeDistanceTab) || RACE_CATEGORIES[1];

  const cycleDistance = (dir) => {
    const idx = RACE_CATEGORIES.findIndex((c) => c.id === activeDistanceTab);
    const count = RACE_CATEGORIES.length;
    const next = (idx + dir + count) % count;
    setActiveDistanceTab(RACE_CATEGORIES[next].id);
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
          { label: 'Buyer Email', value: checkoutOrder.email },
        ]}
        cancelLabel="Cancel & Return to Registration"
        doneLabel="Return to Registration"
        notice={fpxNotice}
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
              {
                label: 'Category & Package',
                value: `${r.category} · ${r.pkg} Package (Size ${r.size})`,
              },
            ],
          };
        }}
      />
    );
  }

  return (
    <div id="top" className="app-shell">
      {/* Mobile top bar (desktop uses the side nav) */}
      <header className="mobile-topbar">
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
        <a
          href="#top"
          className="mobile-brand"
          onClick={(e) => {
            e.preventDefault();
            navigateTo('home');
          }}
        >
          <img src="/logoferry.png" alt="Penang Ferry Logo" />
          <span>Penang Ferry International Run</span>
        </a>
        <button
          type="button"
          className="btn btn-gold btn-sm"
          onClick={() => handleOpenRegistration()}
        >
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
            <SocialLinks />
          </div>
        </div>
      </aside>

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
        />
      )}

      {page === 'visit' && <VisitPage onBackHome={() => navigateTo('home')} />}

      {page === 'bib' && (
        <BibCollectionPage
          participants={registeredRunners}
          onBackHome={() => navigateTo('home')}
          onRegister={() => handleOpenRegistration()}
        />
      )}

      {page === 'home' && (
        <>
          <section className="hero-section">
            <div className="hero-slideshow" aria-hidden="true">
              {HERO_SLIDES.map((src, index) => (
                <div
                  key={src}
                  className={`hero-slide ${heroSlide === index ? 'active' : ''}`}
                  style={{ backgroundImage: `url(${src})` }}
                />
              ))}
            </div>
            <div className="hero-overlay" aria-hidden="true" />
            <div className="container hero-grid">
              <div className="hero-copy">
                <div className="hero-kicker">
                  <span>{currentEvent.organizer}</span>
                  <span className="dot-sep">•</span>
                  <span>{currentEvent.dateLabel}</span>
                </div>
                <h1>
                  From the Straits
                  <button
                    type="button"
                    className="hero-title-icon"
                    onClick={() => navigateTo('about')}
                    title="About the Penang Ferry International Run"
                    aria-label="About the Penang Ferry International Run"
                  >
                    <img src="/logoferry.png" alt="" aria-hidden="true" />
                  </button>
                  <br />
                  <span>to the Streets.</span>
                </h1>
                <p className="hero-lead">
                  Run the waterfront. Chase the sunrise. Take on 6 KM or 12 KM through George
                  Town&apos;s living heritage — finish to a sculpted 3D Penang Ferry medal and a
                  shot at RM 20,000+ in lucky draw prizes.
                </p>
                <CountdownTimer key={currentEvent.targetIso} event={currentEvent} />
                <div className="hero-actions">
                  <button
                    type="button"
                    className="btn btn-gold btn-lg"
                    onClick={() => handleOpenRegistration()}
                  >
                    Register for {currentEvent.year}
                  </button>
                  <a href="#routes" className="btn btn-outline-light btn-lg">
                    View Route Maps
                  </a>
                </div>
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
              <div className="fact-item">
                <small>Race Day</small>
                <strong>{currentEvent.dateLabel}</strong>
              </div>
              <div className="fact-item">
                <small>Start / Finish</small>
                <strong>Penang Ferry Museum, Pengkalan Weld, George Town</strong>
              </div>
              <div className="fact-item">
                <small>Categories</small>
                <strong>6 KM &amp; 12 KM</strong>
              </div>
              <div className="fact-item">
                <small>Kit Collection</small>
                <strong>20–21 Aug 2027 · Ferry Museum</strong>
              </div>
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
                    {RACE_CATEGORIES.map((cat) => (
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

          <section id="kit" className="section section-tinted">
            <div className="container">
              <div className="section-head">
                <div>
                  <span className="eyebrow-tag">Runner Entitlements</span>
                  <h2>Finisher Medals, Event Jerseys &amp; Sizing</h2>
                </div>
                <p className="section-sub">
                  Every runner gets a micro-dry jersey and a 3D ferry finisher medal.
                </p>
              </div>
              <div className="kit-subsection">
                <div className="subsection-title">
                  <h3>3D Finisher Medals (5 KM Silver &amp; 10 KM Gold)</h3>
                  <p>Navy enamel waves, a sculpted double-ended ferry, and a navy-gold lanyard.</p>
                </div>
                <div className="media-two-col">
                  <article className="media-card">
                    <div
                      className="media-thumb"
                      onClick={() =>
                        setLightbox({
                          src: '/medal5km.jpeg',
                          title: '5 KM Silver-Tone Finisher Medal',
                        })
                      }
                    >
                      <img src="/medal5km.jpeg" alt="5 KM Finisher Medal" />
                    </div>
                    <div className="media-card-body">
                      <span className="pill-label">5 KM Medal</span>
                      <h4>Brushed Silver Penang Ferry Edition</h4>
                      <p>
                        Classic ferry silhouette in raised silver, with the museum crest on the
                        reverse.
                      </p>
                    </div>
                  </article>
                  <article className="media-card">
                    <div
                      className="media-thumb"
                      onClick={() =>
                        setLightbox({
                          src: '/medal10km.jpeg',
                          title: '10 KM Gold-Tone Finisher Medal',
                        })
                      }
                    >
                      <img src="/medal10km.jpeg" alt="10 KM Finisher Medal" />
                    </div>
                    <div className="media-card-body">
                      <span className="pill-label gold">10 KM Medal</span>
                      <h4>Antique Gold Penang Ferry Edition</h4>
                      <p>Antique-gold plating over navy waves for the 10 KM course.</p>
                    </div>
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
                    <div
                      className="media-thumb"
                      onClick={() =>
                        setLightbox({
                          src: '/tshirt5km.jpeg',
                          title: '5 KM Event Jersey — Yellow & Crimson Edition',
                        })
                      }
                    >
                      <img src="/tshirt5km.jpeg" alt="5 KM Event Jersey" />
                    </div>
                    <div className="media-card-body">
                      <span className="pill-label">5 KM Jersey</span>
                      <h4>Ferry Signal Yellow Micro-Dry Tee</h4>
                      <p>Vibrant yellow with navy accents and a ferry chest emblem.</p>
                    </div>
                  </article>
                  <article className="media-card">
                    <div
                      className="media-thumb"
                      onClick={() =>
                        setLightbox({
                          src: '/tshirt10km.jpeg',
                          title: '10 KM Event Jersey — Charcoal & Gold Edition',
                        })
                      }
                    >
                      <img src="/tshirt10km.jpeg" alt="10 KM Event Jersey" />
                    </div>
                    <div className="media-card-body">
                      <span className="pill-label gold">10 KM Jersey</span>
                      <h4>Harbour Charcoal Performance Tee</h4>
                      <p>Charcoal jersey with gold accents for high-tempo 10 KM pacing.</p>
                    </div>
                  </article>
                </div>
              </div>
              <div className="size-guide-card">
                <div className="size-guide-head">
                  <div>
                    <h3>Jersey Size Measurement Guide (3XS – 7XL)</h3>
                    <p>13 unisex sizes, 3XS–7XL. Sizes cannot be changed after registration.</p>
                  </div>
                  <div className="size-guide-actions">
                    <button
                      type="button"
                      className="btn btn-outline-dark btn-sm"
                      onClick={() => setShowSizeTable((prev) => !prev)}
                    >
                      {showSizeTable ? 'Hide Measurement Table' : 'View Measurement Table'}
                    </button>
                  </div>
                </div>
                <div className="size-posters-row">
                  <figure
                    className="size-poster-item"
                    onClick={() =>
                      setLightbox({
                        src: '/size5km.png',
                        title: '5 KM Event Jersey & Official Size Chart',
                      })
                    }
                  >
                    <img src="/size5km.png" alt="5 KM Jersey Size Chart" />
                    <figcaption>5 KM Jersey &amp; Size Chart (Click to enlarge)</figcaption>
                  </figure>
                  <figure
                    className="size-poster-item"
                    onClick={() =>
                      setLightbox({
                        src: '/size10km.png',
                        title: '10 KM Event Jersey & Official Size Chart',
                      })
                    }
                  >
                    <img src="/size10km.png" alt="10 KM Jersey Size Chart" />
                    <figcaption>10 KM Jersey &amp; Size Chart (Click to enlarge)</figcaption>
                  </figure>
                </div>
                {showSizeTable && (
                  <div className="size-table-wrap">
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
                        {JERSEY_SIZES.map((row) => (
                          <tr key={row.size}>
                            <td>
                              <strong>{row.size}</strong>
                            </td>
                            <td>{row.chest}</td>
                            <td>{row.length}</td>
                            <td>{row.shoulder}</td>
                            <td>{row.sleeve}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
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
                  </article>
                ))}
              </div>
              <PackageComparison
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
                    {PODIUM_PRIZES.map((p) => (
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
                      {LUCKY_DRAW_PRIZES.map((prize) => (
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
                      src: KIT_COLLECTION_INFO.image,
                      title: 'Race Kit Collection Schedule & Policies',
                    })
                  }
                >
                  <img src={KIT_COLLECTION_INFO.image} alt="Race Kit Collection Details" />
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
                  <div className="policies-box">
                    <h4>Collection Policies</h4>
                    <ol>
                      {KIT_COLLECTION_INFO.policies.map((rule) => (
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
              <SocialLinks />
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
            <address className="footer-address">{CONTACT_INFO.address}</address>
            <p>
              <a href={`mailto:${CONTACT_INFO.email}`}>{CONTACT_INFO.email}</a>
            </p>
            <p>
              <a href={`tel:${CONTACT_INFO.phone.replace(/\s/g, '')}`}>{CONTACT_INFO.phone}</a>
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
