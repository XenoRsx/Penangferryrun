import React, { useMemo, useState } from 'react';
import SiteEditor from './SiteEditor';
import { isComingSoonImage } from '../lib/merchUtils';

const DEMO_ADMIN_USER = 'admin';
const DEMO_ADMIN_PASS = 'ferry2026';

// --- Pembantu keselamatan data -------------------------------------------
// Rekod dari Supabase / localStorage lama boleh jadi tidak lengkap
// (cth. jadual `registrations` tiada kolum pakej, order lama tiada `items`).
// Semua akses di bawah dibuat defensif supaya halaman admin tidak crash.
const asText = (value) => (value === null || value === undefined ? '' : String(value));
const asList = (value) => (Array.isArray(value) ? value : []);
const orderItems = (order) => asList(order?.items);

export default function AdminPage({
  isAdminAuthed,
  onLoginSuccess,
  onLogout,
  participants,
  onToggleKitCollected,
  onUpdateParticipant,
  merchOrders = [],
  onToggleOrderShipped,
  onBackHome,
  currentEvent,
  setCurrentEvent,
  results,
  setResults,
  products = [],
  setProducts,
}) {
  // Senarai yang selamat digunakan walaupun props tidak lengkap
  const participantList = asList(participants);
  const orderList = asList(merchOrders);
  const productList = asList(products);

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [packageFilter, setPackageFilter] = useState('ALL');
  const [kitFilter, setKitFilter] = useState('ALL');
  const [selectedParticipant, setSelectedParticipant] = useState(null);
  const [editingParticipant, setEditingParticipant] = useState(false);
  const [editForm, setEditForm] = useState({});

  // Tab: 'participants' | 'orders' | 'catalog' | 'editor'
  const [activeTab, setActiveTab] = useState('participants');
  const [orderSearch, setOrderSearch] = useState('');
  const [shipFilter, setShipFilter] = useState('ALL');
  const [selectedOrderRef, setSelectedOrderRef] = useState(null);

  const handleLoginSubmit = (e) => {
    e.preventDefault();
    if (
      username.trim().toLowerCase() === DEMO_ADMIN_USER &&
      password === DEMO_ADMIN_PASS
    ) {
      setLoginError('');
      onLoginSuccess();
    } else {
      setLoginError('Invalid organizer username or password. Use the demo credentials below.');
    }
  };

  const fillDemoCredentials = () => {
    setUsername(DEMO_ADMIN_USER);
    setPassword(DEMO_ADMIN_PASS);
    setLoginError('');
  };

  /* ---------------- Pengurusan Katalog Merchandise (Coming Soon & Tukar Nama) ---------------- */
  const handleUpdateProductField = (index, field, value) => {
    if (!setProducts) return;
    const next = [...productList];
    next[index] = { ...next[index], [field]: value };
    setProducts(next);
  };

  const handleSetProductComingSoon = (index) => {
    if (!setProducts) return;
    const next = [...productList];
    const current = next[index] || {};
    next[index] = {
      ...current,
      name: asText(current.name).includes('(TBA)') ? current.name : 'EXCLUSIVE MERCHANDISE (TBA)',
      badge: 'COMING SOON',
      images: ['COMING_SOON'],
      comingSoon: true,
      stock: 0,
      desc: 'New official Penang Ferry International Run merchandise item will be announced soon.',
    };
    setProducts(next);
  };

  const handleSetAllNonTeeComingSoon = () => {
    if (!setProducts) return;
    const next = productList.map((p, idx) => {
      if (p.id === 'tee') return p;
      return {
        ...p,
        name: `EXCLUSIVE MERCHANDISE #${idx + 1} (TBA)`,
        badge: 'COMING SOON',
        images: ['COMING_SOON'],
        comingSoon: true,
        stock: 0,
        desc: 'New official Penang Ferry International Run merchandise item will be announced soon.',
      };
    });
    setProducts(next);
  };

  const handleAddNewProduct = () => {
    if (!setProducts) return;
    const newProd = {
      id: `merch-${Date.now().toString().slice(-5)}`,
      name: 'NEW MERCHANDISE ITEM (TBA)',
      category: 'ACCESSORIES',
      price: 35.0,
      stock: 0,
      badge: 'COMING SOON',
      images: ['COMING_SOON'],
      comingSoon: true,
      desc: 'New official Penang Ferry International Run merchandise item will be announced soon.',
      sizes: ['One Size'],
      colors: ['Standard'],
    };
    setProducts([...productList, newProd]);
  };

  const handleDeleteProduct = (index) => {
    if (!setProducts) return;
    const next = productList.filter((_, i) => i !== index);
    setProducts(next);
  };

  const filteredParticipants = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return participantList.filter((p) => {
      const haystack = [p.bib, p.fullName, p.icNumber, p.email, p.phone]
        .map(asText)
        .join(' ')
        .toLowerCase();
      const matchesSearch = !q || haystack.includes(q);

      const matchesCategory = categoryFilter === 'ALL' || p.category === categoryFilter;
      const matchesPackage = packageFilter === 'ALL' || p.pkg === packageFilter;
      const matchesKit =
        kitFilter === 'ALL' ||
        (kitFilter === 'COLLECTED' && p.kitCollected) ||
        (kitFilter === 'PENDING' && !p.kitCollected);

      return matchesSearch && matchesCategory && matchesPackage && matchesKit;
    });
  }, [participantList, searchQuery, categoryFilter, packageFilter, kitFilter]);

  const stats = useMemo(() => {
    const total = participantList.length;
    const count5K = participantList.filter((p) => p.category === '5 KM').length;
    const count10K = participantList.filter((p) => p.category === '10 KM').length;
    const collected = participantList.filter((p) => p.kitCollected).length;
    const revenue = participantList.reduce((acc, p) => acc + (Number(p.amount) || 0), 0);
    return { total, count5K, count10K, collected, revenue };
  }, [participantList]);

  /* ---------------- Merchandise orders ---------------- */
  const filteredOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase();
    return orderList.filter((o) => {
      const haystack = [
        o.orderRef,
        o.fpxTxnId,
        o.billing?.fullName,
        o.billing?.email,
        o.billing?.phone,
      ]
        .map(asText)
        .join(' ')
        .toLowerCase();
      const matchesSearch = !q || haystack.includes(q);
      const matchesShip =
        shipFilter === 'ALL' ||
        (shipFilter === 'SHIPPED' && o.shipped) ||
        (shipFilter === 'PENDING' && !o.shipped);
      return matchesSearch && matchesShip;
    });
  }, [orderList, orderSearch, shipFilter]);

  const orderStats = useMemo(() => {
    const totalOrders = orderList.length;
    const itemsSold = orderList.reduce(
      (acc, o) => acc + orderItems(o).reduce((sum, it) => sum + (Number(it?.qty) || 0), 0),
      0
    );
    const shipped = orderList.filter((o) => o.shipped).length;
    const revenue = orderList.reduce((acc, o) => acc + (Number(o.total) || 0), 0);
    return { totalOrders, itemsSold, shipped, revenue };
  }, [orderList]);

  const selectedOrder = orderList.find((o) => o.orderRef === selectedOrderRef) || null;

  const describeItems = (o) =>
    orderItems(o)
      .map((it) => `${asText(it?.name)} (${asText(it?.size)}/${asText(it?.color)}) x${asText(it?.qty)}`)
      .join('; ');

  const csvCell = (val) => {
    let s = String(val ?? '');
    if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
    return `"${s.replace(/"/g, '""')}"`;
  };

  const handleExportOrdersCsv = () => {
    const headers = [
      'Order Ref', 'Paid At', 'Name', 'Email', 'Phone', 'Address', 'Items',
      'Subtotal (RM)', 'SST (RM)', 'Shipping (RM)', 'Total (RM)',
      'Bank', 'FPX Ref', 'Status',
    ];
    const rows = filteredOrders.map((o) => [
      o.orderRef || '-', o.paidAt || '-', o.billing?.fullName || '-', o.billing?.email || '-',
      o.billing?.phone || '-', o.billing?.address || '-', describeItems(o),
      Number(o.subtotal || 0).toFixed(2), Number(o.tax || 0).toFixed(2),
      Number(o.shipping || 0).toFixed(2), Number(o.total || 0).toFixed(2),
      o.bank || '-', o.fpxTxnId || '-', o.shipped ? 'Shipped' : 'Pending shipment',
    ]);
    const csvContent = [headers, ...rows].map((r) => r.map(csvCell).join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'penang-ferry-run-merchandise-orders.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleExportCsv = () => {
    const headers = [
      'Bib',
      'Full Name',
      'IC/Passport',
      'Email',
      'Phone',
      'Category',
      'Package',
      'Size',
      'Amount (RM)',
      'Payment',
      'FPX Ref',
      'Kit Collected',
    ];
    const rows = filteredParticipants.map((p) => [
      p.bib || '-',
      p.fullName || '-',
      p.icNumber || '-',
      p.email || '-',
      p.phone || '-',
      p.category || '-',
      p.pkg || '-',
      p.size || '-',
      p.amount || 0,
      p.payment || '-',
      p.fpxTxnId || '-',
      p.kitCollected ? 'Collected' : 'Pending',
    ]);
    const csvContent = [headers, ...rows]
      .map((row) =>
        row.map((val) => `"${String(val).replace(/"/g, '""')}"`).join(',')
      )
      .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'penang-ferry-run-participants.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  if (!isAdminAuthed) {
    return (
      <div className="admin-login-page">
        <div className="container">
          <div className="admin-login-card">
            <div className="admin-login-header">
              <span className="pill-label">Penang Ferry Museum Secretariat</span>
              <h1>Organizer &amp; Admin Portal</h1>
              <p>
                Sign in to verify registered participants, check FPX payment references, and mark Race Kit Collection status.
              </p>
            </div>

            {loginError && (
              <div className="alert-error" role="alert">
                {loginError}
              </div>
            )}

            <form onSubmit={handleLoginSubmit} className="admin-login-form">
              <div className="form-group">
                <label htmlFor="adminUser">Admin Username</label>
                <input
                  id="adminUser"
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Enter username"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="adminPass">Password</label>
                <input
                  id="adminPass"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  required
                />
              </div>

              <button type="submit" className="btn btn-primary btn-full">
                Sign In to Participant Checker
              </button>
            </form>

            <div className="demo-cred-box">
              <div>
                <strong>Demo Organizer Credentials</strong>
                <span>
                  Username: <code>{DEMO_ADMIN_USER}</code> · Password: <code>{DEMO_ADMIN_PASS}</code>
                </span>
              </div>
              <button type="button" className="btn btn-outline-dark btn-sm" onClick={fillDemoCredentials}>
                Fill Demo
              </button>
            </div>

            <div className="admin-login-footer">
              <button type="button" className="link-btn" onClick={onBackHome}>
                ← Return to Public Event Page
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-dashboard-page">
      <div className="page-header-strip">
        <div className="container page-header-inner">
          <div>
            <span className="pill-label dark">Organizer Portal · Live Participant Checker</span>
            <h1>Participant &amp; Kit Verification</h1>
            <p>
              Search runners by Bib #, Name, IC/Passport, or Phone and update Race Kit Collection status at Penang Ferry Museum.
            </p>
          </div>
          <div className="admin-header-actions">
            {(activeTab === 'participants' || activeTab === 'orders') && (
              <button
                type="button"
                className="btn btn-outline-light btn-sm"
                onClick={activeTab === 'orders' ? handleExportOrdersCsv : handleExportCsv}
              >
                Export CSV ({activeTab === 'orders' ? filteredOrders.length : filteredParticipants.length})
              </button>
            )}
            <button type="button" className="btn btn-gold btn-sm" onClick={onLogout}>
              Sign Out
            </button>
          </div>
        </div>
      </div>

      <div className="container admin-body">
        {/* Tab: Participants / Merchandise Orders / Merchandise Catalog / Site Editor */}
        <div className="admin-tabs">
          <div className="tab-switch" role="tablist" aria-label="Admin sections">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'participants'}
              className={`tab-btn ${activeTab === 'participants' ? 'active' : ''}`}
              onClick={() => setActiveTab('participants')}
            >
              Participants ({participantList.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'orders'}
              className={`tab-btn ${activeTab === 'orders' ? 'active' : ''}`}
              onClick={() => setActiveTab('orders')}
            >
              Merchandise Orders ({orderList.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'catalog'}
              className={`tab-btn ${activeTab === 'catalog' ? 'active' : ''}`}
              onClick={() => setActiveTab('catalog')}
            >
              Merchandise Catalog (Coming Soon)
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'editor'}
              className={`tab-btn ${activeTab === 'editor' ? 'active' : ''}`}
              onClick={() => setActiveTab('editor')}
            >
              Site Editor
            </button>
          </div>
        </div>

        {/* ========================================================= */}
        {/* TAB BAHARU: PENGURUSAN KATALOG MERCHANDISE & COMING SOON */}
        {/* ========================================================= */}
        {activeTab === 'catalog' && (
          <div
            style={{
              background: '#ffffff',
              border: '1px solid #e5e5e5',
              borderRadius: '12px',
              padding: '24px',
              marginBottom: '30px',
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '12px',
                marginBottom: '20px',
                paddingBottom: '16px',
                borderBottom: '1px solid #eeeeee',
              }}
            >
              <div>
                <h2 style={{ margin: '0 0 4px 0', fontSize: '1.25rem' }}>
                  Merchandise Items &amp; &quot;Coming Soon&quot; Manager
                </h2>
                <p style={{ margin: 0, fontSize: '0.85rem', color: '#666666' }}>
                  Tukar nama barang, kategori, harga, atau tetapkan gambar kepada <strong>COMING SOON</strong> (hoodie, botol, beg, keychain, dll.).
                </p>
              </div>
              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  onClick={handleSetAllNonTeeComingSoon}
                  style={{
                    padding: '10px 16px',
                    background: '#161a22',
                    color: '#e5c158',
                    border: 'none',
                    borderRadius: '6px',
                    fontWeight: 'bold',
                    fontSize: '0.8rem',
                    cursor: 'pointer',
                  }}
                >
                  ⚡ Set All Non-Tee Items to &quot;Coming Soon&quot;
                </button>
                <button
                  type="button"
                  onClick={handleAddNewProduct}
                  style={{
                    padding: '10px 16px',
                    background: '#111111',
                    color: '#ffffff',
                    border: 'none',
                    borderRadius: '6px',
                    fontWeight: 'bold',
                    fontSize: '0.8rem',
                    cursor: 'pointer',
                  }}
                >
                  + Add New Item
                </button>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {productList.map((prod, idx) => {
                const comingSoon = isComingSoonImage(prod?.images?.[0], prod);
                return (
                  <div
                    key={prod.id || idx}
                    style={{
                      border: comingSoon ? '2px solid #e5c158' : '1px solid #e0e0e0',
                      borderRadius: '10px',
                      padding: '18px',
                      background: comingSoon ? '#fffdf7' : '#ffffff',
                      display: 'grid',
                      gridTemplateColumns: '110px 1fr',
                      gap: '18px',
                      alignItems: 'start',
                    }}
                  >
                    {/* Pratonton Gambar atau Kotak Coming Soon */}
                    <div
                      style={{
                        width: '110px',
                        height: '130px',
                        borderRadius: '8px',
                        overflow: 'hidden',
                        background: comingSoon ? '#161a22' : '#f4f4f4',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        textAlign: 'center',
                        padding: '8px',
                        boxSizing: 'border-box',
                        color: '#ffffff',
                      }}
                    >
                      {comingSoon ? (
                        <>
                          <span style={{ fontSize: '0.55rem', color: '#e5c158', letterSpacing: '1px', fontWeight: 'bold' }}>
                            {prod.category}
                          </span>
                          <strong style={{ fontSize: '0.75rem', marginTop: '6px', letterSpacing: '1px' }}>
                            COMING SOON
                          </strong>
                        </>
                      ) : (
                        <img
                          src={prod.images?.[0]}
                          alt={prod.name}
                          style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                        />
                      )}
                    </div>

                    {/* Borang Kawalan Item */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                      <div
                        style={{
                          display: 'grid',
                          gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                          gap: '12px',
                        }}
                      >
                        <div>
                          <label style={{ fontSize: '0.72rem', fontWeight: 'bold', display: 'block', marginBottom: '4px' }}>
                            Nama Barang (Product Name)
                          </label>
                          <input
                            type="text"
                            value={prod.name || ''}
                            onChange={(e) => handleUpdateProductField(idx, 'name', e.target.value)}
                            placeholder="Contoh: EXCLUSIVE MERCHANDISE (TBA)"
                            style={{ width: '100%', padding: '8px 10px', border: '1px solid #cccccc', borderRadius: '6px', boxSizing: 'border-box' }}
                          />
                        </div>

                        <div>
                          <label style={{ fontSize: '0.72rem', fontWeight: 'bold', display: 'block', marginBottom: '4px' }}>
                            Kategori (Category)
                          </label>
                          <select
                            value={prod.category || 'ACCESSORIES'}
                            onChange={(e) => handleUpdateProductField(idx, 'category', e.target.value)}
                            style={{ width: '100%', padding: '8px 10px', border: '1px solid #cccccc', borderRadius: '6px', boxSizing: 'border-box' }}
                          >
                            <option value="APPAREL">APPAREL</option>
                            <option value="HEADWEAR">HEADWEAR</option>
                            <option value="ACCESSORIES">ACCESSORIES</option>
                          </select>
                        </div>

                        <div>
                          <label style={{ fontSize: '0.72rem', fontWeight: 'bold', display: 'block', marginBottom: '4px' }}>
                            Harga (RM)
                          </label>
                          <input
                            type="number"
                            step="0.10"
                            value={prod.price ?? 0}
                            onChange={(e) => handleUpdateProductField(idx, 'price', parseFloat(e.target.value) || 0)}
                            style={{ width: '100%', padding: '8px 10px', border: '1px solid #cccccc', borderRadius: '6px', boxSizing: 'border-box' }}
                          />
                        </div>

                        <div>
                          <label style={{ fontSize: '0.72rem', fontWeight: 'bold', display: 'block', marginBottom: '4px' }}>
                            Stok (Stock)
                          </label>
                          <input
                            type="number"
                            value={prod.stock ?? 0}
                            onChange={(e) => handleUpdateProductField(idx, 'stock', parseInt(e.target.value, 10) || 0)}
                            style={{ width: '100%', padding: '8px 10px', border: '1px solid #cccccc', borderRadius: '6px', boxSizing: 'border-box' }}
                          />
                        </div>
                      </div>

                      {/* Baris Kawalan Gambar & Butang Coming Soon */}
                      <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
                        <div style={{ flexGrow: 1, minWidth: '220px' }}>
                          <label style={{ fontSize: '0.72rem', fontWeight: 'bold', display: 'block', marginBottom: '4px' }}>
                            URL Gambar (Taip COMING_SOON jika belum ada gambar)
                          </label>
                          <input
                            type="text"
                            value={prod.images?.[0] || ''}
                            placeholder="Contoh: /tshirt5km.jpeg atau COMING_SOON"
                            onChange={(e) => {
                              const val = e.target.value;
                              const isCS = val.trim().toUpperCase() === 'COMING_SOON' || val.trim() === '';
                              const next = [...productList];
                              next[idx] = {
                                ...prod,
                                images: [val, ...(prod.images?.slice(1) || [])],
                                comingSoon: isCS,
                                badge: isCS ? 'COMING SOON' : prod.badge,
                              };
                              setProducts(next);
                            }}
                            style={{ width: '100%', padding: '8px 10px', border: '1px solid #cccccc', borderRadius: '6px', boxSizing: 'border-box' }}
                          />
                        </div>

                        <div style={{ display: 'flex', gap: '8px', alignSelf: 'flex-end' }}>
                          <button
                            type="button"
                            onClick={() => handleSetProductComingSoon(idx)}
                            style={{
                              padding: '9px 14px',
                              background: comingSoon ? '#b45309' : '#161a22',
                              color: '#ffffff',
                              border: 'none',
                              borderRadius: '6px',
                              fontWeight: 'bold',
                              fontSize: '0.75rem',
                              cursor: 'pointer',
                              whiteSpace: 'nowrap',
                            }}
                          >
                            {comingSoon ? '✓ Coming Soon Active' : 'Set Coming Soon'}
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDeleteProduct(idx)}
                            style={{
                              padding: '9px 12px',
                              background: '#fee2e2',
                              color: '#b91c1c',
                              border: '1px solid #fecaca',
                              borderRadius: '6px',
                              fontWeight: 'bold',
                              fontSize: '0.75rem',
                              cursor: 'pointer',
                            }}
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === 'editor' && (
          <SiteEditor
            currentEvent={currentEvent}
            setCurrentEvent={setCurrentEvent}
            results={results}
            setResults={setResults}
            products={productList}
            setProducts={setProducts}
          />
        )}

        {activeTab === 'participants' && (
          <>
            {/* KPI Metrics */}
            <div className="admin-stats-grid">
              <div className="stat-card">
                <small>Total Participants</small>
                <strong>{stats.total}</strong>
                <span>Confirmed via FPX</span>
              </div>
              <div className="stat-card">
                <small>Distance Split</small>
                <strong>
                  {stats.count5K} / {stats.count10K}
                </strong>
                <span>5 KM vs 10 KM Runners</span>
              </div>
              <div className="stat-card">
                <small>Race Kits Collected</small>
                <strong>
                  {stats.collected} / {stats.total}
                </strong>
                <span>Penang Ferry Museum Check-In</span>
              </div>
              <div className="stat-card">
                <small>Total Collected</small>
                <strong>RM {stats.revenue.toLocaleString()}</strong>
                <span>Entry + Package Tiers</span>
              </div>
            </div>

            {/* Filter Toolbar */}
            <div className="admin-toolbar">
              <div className="search-wrap">
                <label htmlFor="participantSearch" className="sr-only">
                  Search participants
                </label>
                <input
                  id="participantSearch"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search Bib #, Name, IC/Passport, Email, or Phone..."
                />
              </div>
              <div className="filter-group">
                <select
                  aria-label="Filter by category"
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                >
                  <option value="ALL">All Distances</option>
                  <option value="5 KM">5 KM</option>
                  <option value="10 KM">10 KM</option>
                </select>

                <select
                  aria-label="Filter by package"
                  value={packageFilter}
                  onChange={(e) => setPackageFilter(e.target.value)}
                >
                  <option value="ALL">All Packages</option>
                  <option value="Normal">Normal</option>
                  <option value="Elite">Elite</option>
                  <option value="VIP">VIP</option>
                </select>

                <select
                  aria-label="Filter by kit status"
                  value={kitFilter}
                  onChange={(e) => setKitFilter(e.target.value)}
                >
                  <option value="ALL">All Kit Status</option>
                  <option value="COLLECTED">Collected</option>
                  <option value="PENDING">Pending Collection</option>
                </select>
              </div>
            </div>

            {/* Participants Table */}
            <div className="table-card">
              <div className="table-scroll">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Bib #</th>
                      <th>Participant</th>
                      <th>Category &amp; Pkg</th>
                      <th>Jersey Size</th>
                      <th>Payment &amp; Ref</th>
                      <th>Kit Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredParticipants.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="empty-table-cell">
                          No participants match your search or filter criteria.
                        </td>
                      </tr>
                    ) : (
                      filteredParticipants.map((runner, idx) => (
                        <tr key={runner.bib || `runner-${idx}`}>
                          <td>
                            <span
                              className="bib-tag"
                              style={
                                runner.bibColor
                                  ? { background: runner.bibColor, color: '#ffffff' }
                                  : undefined
                              }
                            >
                              {runner.bib || '—'}
                            </span>
                          </td>
                          <td>
                            <div className="runner-cell-name">{runner.fullName || '—'}</div>
                            <div className="runner-cell-sub">
                              {runner.icNumber || 'IC N/A'} · {runner.phone || 'Phone N/A'}
                            </div>
                          </td>
                          <td>
                            <div className="runner-cell-name">{runner.category || '—'}</div>
                            <span className={`pkg-chip pkg-chip-${asText(runner.pkg).toLowerCase()}`}>
                              {runner.pkg || '—'}
                            </span>
                          </td>
                          <td>
                            <strong>{runner.size || '—'}</strong>
                          </td>
                          <td>
                            <div className="runner-cell-name">RM {runner.amount || '-'}</div>
                            <div className="runner-cell-sub">
                              {runner.payment || 'FPX'} · {runner.fpxTxnId || 'N/A'}
                            </div>
                          </td>
                          <td>
                            <span
                              className={`status-pill ${
                                runner.kitCollected ? 'status-done' : 'status-pending'
                              }`}
                            >
                              {runner.kitCollected ? 'Collected' : 'Pending'}
                            </span>
                          </td>
                          <td>
                            <div className="row-actions">
                              <button
                                type="button"
                                className="btn-table"
                                onClick={() => onToggleKitCollected(runner.bib)}
                              >
                                {runner.kitCollected ? 'Undo' : 'Check In'}
                              </button>
                              <button
                                type="button"
                                className="btn-table-ghost"
                                onClick={() => {
                                  setSelectedParticipant(runner);
                                  setEditingParticipant(false);
                                  setEditForm({});
                                }}
                              >
                                Details
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}

        {activeTab === 'orders' && (
          <>
            <div className="admin-stats-grid">
              <div className="stat-card">
                <small>Total Orders</small>
                <strong>{orderStats.totalOrders}</strong>
                <span>Paid via FPX</span>
              </div>
              <div className="stat-card">
                <small>Items Sold</small>
                <strong>{orderStats.itemsSold}</strong>
                <span>Across all orders</span>
              </div>
              <div className="stat-card">
                <small>Orders Shipped</small>
                <strong>
                  {orderStats.shipped} / {orderStats.totalOrders}
                </strong>
                <span>Marked as shipped</span>
              </div>
              <div className="stat-card">
                <small>Merchandise Revenue</small>
                <strong>
                  RM{' '}
                  {orderStats.revenue.toLocaleString(undefined, {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </strong>
                <span>Incl. SST &amp; shipping</span>
              </div>
            </div>

            <div className="admin-toolbar">
              <div className="search-wrap">
                <label htmlFor="orderSearch" className="sr-only">
                  Search orders
                </label>
                <input
                  id="orderSearch"
                  type="search"
                  value={orderSearch}
                  onChange={(e) => setOrderSearch(e.target.value)}
                  placeholder="Search Order Ref, FPX Ref, Name, Email, or Phone..."
                />
              </div>
              <div className="filter-group">
                <select
                  aria-label="Filter by shipping status"
                  value={shipFilter}
                  onChange={(e) => setShipFilter(e.target.value)}
                >
                  <option value="ALL">All Orders</option>
                  <option value="PENDING">Pending Shipment</option>
                  <option value="SHIPPED">Shipped</option>
                </select>
              </div>
            </div>

            <div className="table-card">
              <div className="table-scroll">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Order Ref</th>
                      <th>Customer</th>
                      <th>Items</th>
                      <th>Payment &amp; Ref</th>
                      <th>Shipping</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredOrders.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="empty-table-cell">
                          {orderList.length === 0
                            ? 'No merchandise orders yet. Paid checkouts will appear here.'
                            : 'No orders match your search or filter criteria.'}
                        </td>
                      </tr>
                    ) : (
                      filteredOrders.map((o, idx) => {
                        const items = orderItems(o);
                        const count = items.reduce((sum, it) => sum + (Number(it?.qty) || 0), 0);
                        return (
                          <tr key={o.orderRef || `order-${idx}`}>
                            <td>
                              <span className="bib-tag">{o.orderRef || '—'}</span>
                              <div className="runner-cell-sub">{o.paidAt || '—'}</div>
                            </td>
                            <td>
                              <div className="runner-cell-name">{o.billing?.fullName || '—'}</div>
                              <div className="runner-cell-sub">
                                {o.billing?.phone || '—'} · {o.billing?.email || '—'}
                              </div>
                            </td>
                            <td>
                              <div className="runner-cell-name">
                                {count} item{count > 1 ? 's' : ''}
                              </div>
                              <div className="runner-cell-sub">
                                {items[0]?.name || 'No item details'}
                                {items.length > 1 ? ` +${items.length - 1} more` : ''}
                              </div>
                            </td>
                            <td>
                              <div className="runner-cell-name">
                                RM {Number(o.total || 0).toFixed(2)}
                              </div>
                              <div className="runner-cell-sub">
                                FPX ({o.bank || '—'}) · {o.fpxTxnId || 'N/A'}
                              </div>
                            </td>
                            <td>
                              <span
                                className={`status-pill ${
                                  o.shipped ? 'status-done' : 'status-pending'
                                }`}
                              >
                                {o.shipped ? 'Shipped' : 'Pending'}
                              </span>
                            </td>
                            <td>
                              <div className="row-actions">
                                <button
                                  type="button"
                                  className="btn-table"
                                  onClick={() =>
                                    onToggleOrderShipped && onToggleOrderShipped(o.orderRef)
                                  }
                                >
                                  {o.shipped ? 'Undo' : 'Mark Shipped'}
                                </button>
                                <button
                                  type="button"
                                  className="btn-table-ghost"
                                  onClick={() => setSelectedOrderRef(o.orderRef)}
                                >
                                  Details
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Merchandise Order Detail Modal */}
      {selectedOrder && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Order Details"
          onClick={() => setSelectedOrderRef(null)}
        >
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-head">
              <div>
                <span className="bib-tag">{selectedOrder.orderRef}</span>
                <h3>{selectedOrder.billing?.fullName}</h3>
              </div>
              <button
                type="button"
                className="modal-close"
                onClick={() => setSelectedOrderRef(null)}
                aria-label="Close modal"
              >
                ×
              </button>
            </div>
            <div className="modal-detail-list">
              <div>
                <span>Email</span>
                <strong>{selectedOrder.billing?.email || '-'}</strong>
              </div>
              <div>
                <span>Phone</span>
                <strong>{selectedOrder.billing?.phone || '-'}</strong>
              </div>
              <div>
                <span>Shipping Address</span>
                <strong className="modal-address">{selectedOrder.billing?.address || '-'}</strong>
              </div>
              <div>
                <span>Payment</span>
                <strong>
                  FPX ({selectedOrder.bank}) / {selectedOrder.fpxTxnId}
                </strong>
              </div>
              <div>
                <span>Paid At</span>
                <strong>{selectedOrder.paidAt}</strong>
              </div>
            </div>

            <div className="order-items-box">
              <h4>Items</h4>
              {orderItems(selectedOrder).length === 0 && (
                <div className="order-item-row">
                  <div>
                    <strong>No item details recorded</strong>
                    <span>This order was saved without item lines.</span>
                  </div>
                  <strong>-</strong>
                </div>
              )}
              {orderItems(selectedOrder).map((it, idx) => (
                <div
                  className="order-item-row"
                  key={`${it?.id}-${it?.size}-${it?.color}-${idx}`}
                >
                  <div>
                    <strong>{it?.name || 'Item'}</strong>
                    <span>
                      Size {it?.size || '—'} · {it?.color || '—'} · Qty {it?.qty || 0}
                    </span>
                  </div>
                  <strong>
                    RM {(Number(it?.price || 0) * (Number(it?.qty) || 0)).toFixed(2)}
                  </strong>
                </div>
              ))}
              <div className="order-total-row">
                <span>Subtotal</span>
                <span>RM {Number(selectedOrder.subtotal || 0).toFixed(2)}</span>
              </div>
              <div className="order-total-row">
                <span>SST (6%)</span>
                <span>RM {Number(selectedOrder.tax || 0).toFixed(2)}</span>
              </div>
              <div className="order-total-row">
                <span>Shipping</span>
                <span>RM {Number(selectedOrder.shipping || 0).toFixed(2)}</span>
              </div>
              <div className="order-total-row grand">
                <span>Total Paid</span>
                <span>RM {Number(selectedOrder.total || 0).toFixed(2)}</span>
              </div>
            </div>

            <div className="modal-actions">
              <button
                type="button"
                className="btn btn-primary"
                onClick={() =>
                  onToggleOrderShipped && onToggleOrderShipped(selectedOrder.orderRef)
                }
              >
                {selectedOrder.shipped ? 'Mark as Pending Shipment' : 'Mark as Shipped'}
              </button>
              <button
                type="button"
                className="btn btn-outline-dark"
                onClick={() => setSelectedOrderRef(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Participant Detail Modal */}
      {selectedParticipant && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Participant Details"
          onClick={() => setSelectedParticipant(null)}
        >
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-head">
              <div>
                <span
                  className="bib-tag"
                  style={
                    selectedParticipant.bibColor
                      ? { background: selectedParticipant.bibColor, color: '#ffffff' }
                      : undefined
                  }
                >
                  {selectedParticipant.bib}
                </span>
                <h3>{selectedParticipant.fullName}</h3>
                {selectedParticipant.bibCategory && (
                  <span className="runner-cell-sub">
                    Bib category: {selectedParticipant.bibCategory}
                  </span>
                )}
              </div>
              <button
                type="button"
                className="modal-close"
                onClick={() => setSelectedParticipant(null)}
                aria-label="Close modal"
              >
                ×
              </button>
            </div>
            <div className="modal-detail-list">
              <div>
                <span>IC / Passport</span>
                <strong>{selectedParticipant.icNumber || '-'}</strong>
              </div>
              <div>
                <span>Email</span>
                <strong>{selectedParticipant.email || '-'}</strong>
              </div>
              <div>
                <span>Mobile Phone</span>
                <strong>{selectedParticipant.phone || '-'}</strong>
              </div>
              <div>
                <span>Emergency Contact</span>
                <strong>{selectedParticipant.emergency || '-'}</strong>
              </div>
              <div>
                <span>Category &amp; Package</span>
                <strong>
                  {selectedParticipant.category || '—'} · {selectedParticipant.pkg || '—'} Package
                </strong>
              </div>
              <div>
                <span>Event Jersey Size</span>
                <strong>{selectedParticipant.size || '—'}</strong>
              </div>
              <div>
                <span>Payment &amp; FPX Ref</span>
                <strong>
                  RM {selectedParticipant.amount || 0} ({selectedParticipant.payment || 'FPX'} /{' '}
                  {selectedParticipant.fpxTxnId || '-'})
                </strong>
              </div>
              <div>
                <span>Registered Timestamp</span>
                <strong>{selectedParticipant.registeredAt || '-'}</strong>
              </div>
            </div>

            {editingParticipant && (
              <div className="admin-edit-form">
                <div className="form-grid">
                  <div className="form-group">
                    <label htmlFor="editName">Full Name</label>
                    <input
                      id="editName"
                      value={editForm.fullName || ''}
                      onChange={(e) => setEditForm((p) => ({ ...p, fullName: e.target.value }))}
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="editIc">IC / Passport</label>
                    <input
                      id="editIc"
                      value={editForm.icNumber || ''}
                      onChange={(e) => setEditForm((p) => ({ ...p, icNumber: e.target.value }))}
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="editEmail">Email</label>
                    <input
                      id="editEmail"
                      value={editForm.email || ''}
                      onChange={(e) => setEditForm((p) => ({ ...p, email: e.target.value }))}
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="editPhone">Phone</label>
                    <input
                      id="editPhone"
                      value={editForm.phone || ''}
                      onChange={(e) => setEditForm((p) => ({ ...p, phone: e.target.value }))}
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="editEmergency">Emergency Contact</label>
                    <input
                      id="editEmergency"
                      value={editForm.emergency || ''}
                      onChange={(e) => setEditForm((p) => ({ ...p, emergency: e.target.value }))}
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="editBib">Bib No</label>
                    <input
                      id="editBib"
                      value={editForm.bib || ''}
                      onChange={(e) => setEditForm((p) => ({ ...p, bib: e.target.value }))}
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="editCategory">Category (distance)</label>
                    <input
                      id="editCategory"
                      value={editForm.category || ''}
                      onChange={(e) => setEditForm((p) => ({ ...p, category: e.target.value }))}
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="editPkg">Package</label>
                    <input
                      id="editPkg"
                      value={editForm.pkg || ''}
                      onChange={(e) => setEditForm((p) => ({ ...p, pkg: e.target.value }))}
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="editSize">Jersey Size</label>
                    <input
                      id="editSize"
                      value={editForm.size || ''}
                      onChange={(e) => setEditForm((p) => ({ ...p, size: e.target.value }))}
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="editBibCategory">Bib Category</label>
                    <input
                      id="editBibCategory"
                      value={editForm.bibCategory || ''}
                      onChange={(e) => setEditForm((p) => ({ ...p, bibCategory: e.target.value }))}
                    />
                  </div>
                </div>
              </div>
            )}

            <div className="modal-actions">
              {editingParticipant ? (
                <>
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => {
                      const updates = { ...editForm };
                      if (onUpdateParticipant)
                        onUpdateParticipant(selectedParticipant.bib, updates);
                      setSelectedParticipant((prev) => (prev ? { ...prev, ...updates } : null));
                      setEditingParticipant(false);
                    }}
                  >
                    Save Changes
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline-dark"
                    onClick={() => setEditingParticipant(false)}
                  >
                    Cancel
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => {
                      onToggleKitCollected(selectedParticipant.bib);
                      setSelectedParticipant((prev) =>
                        prev ? { ...prev, kitCollected: !prev.kitCollected } : null
                      );
                    }}
                  >
                    {selectedParticipant.kitCollected
                      ? 'Mark Kit as Pending'
                      : 'Confirm Race Kit Collected'}
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline-dark"
                    onClick={() => {
                      setEditForm({ ...selectedParticipant });
                      setEditingParticipant(true);
                    }}
                  >
                    Edit Details
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline-dark"
                    onClick={() => setSelectedParticipant(null)}
                  >
                    Close
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}