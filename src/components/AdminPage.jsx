import React, { useMemo, useState } from 'react';

const DEMO_ADMIN_USER = 'admin';
const DEMO_ADMIN_PASS = 'ferry2026';

export default function AdminPage({
  isAdminAuthed,
  onLoginSuccess,
  onLogout,
  participants,
  onToggleKitCollected,
  onBackHome,
}) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [packageFilter, setPackageFilter] = useState('ALL');
  const [kitFilter, setKitFilter] = useState('ALL');
  const [selectedParticipant, setSelectedParticipant] = useState(null);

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

  const filteredParticipants = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return participants.filter((p) => {
      const matchesSearch =
        !q ||
        p.bib.toLowerCase().includes(q) ||
        p.fullName.toLowerCase().includes(q) ||
        (p.icNumber && p.icNumber.toLowerCase().includes(q)) ||
        (p.email && p.email.toLowerCase().includes(q)) ||
        (p.phone && p.phone.toLowerCase().includes(q));

      const matchesCategory = categoryFilter === 'ALL' || p.category === categoryFilter;
      const matchesPackage = packageFilter === 'ALL' || p.pkg === packageFilter;
      const matchesKit =
        kitFilter === 'ALL' ||
        (kitFilter === 'COLLECTED' && p.kitCollected) ||
        (kitFilter === 'PENDING' && !p.kitCollected);

      return matchesSearch && matchesCategory && matchesPackage && matchesKit;
    });
  }, [participants, searchQuery, categoryFilter, packageFilter, kitFilter]);

  const stats = useMemo(() => {
    const total = participants.length;
    const count5K = participants.filter((p) => p.category === '5 KM').length;
    const count10K = participants.filter((p) => p.category === '10 KM').length;
    const collected = participants.filter((p) => p.kitCollected).length;
    const revenue = participants.reduce((acc, p) => acc + (Number(p.amount) || 0), 0);
    return { total, count5K, count10K, collected, revenue };
  }, [participants]);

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
      p.bib,
      p.fullName,
      p.icNumber || '-',
      p.email || '-',
      p.phone || '-',
      p.category,
      p.pkg,
      p.size,
      p.amount || 0,
      p.payment,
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
            <button type="button" className="btn btn-outline-light btn-sm" onClick={handleExportCsv}>
              Export CSV ({filteredParticipants.length})
            </button>
            <button type="button" className="btn btn-gold btn-sm" onClick={onLogout}>
              Sign Out
            </button>
          </div>
        </div>
      </div>

      <div className="container admin-body">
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
                  filteredParticipants.map((runner) => (
                    <tr key={runner.bib}>
                      <td>
                        <span className="bib-tag">{runner.bib}</span>
                      </td>
                      <td>
                        <div className="runner-cell-name">{runner.fullName}</div>
                        <div className="runner-cell-sub">
                          {runner.icNumber || 'IC N/A'} · {runner.phone || 'Phone N/A'}
                        </div>
                      </td>
                      <td>
                        <div className="runner-cell-name">{runner.category}</div>
                        <span className={`pkg-chip pkg-chip-${runner.pkg.toLowerCase()}`}>
                          {runner.pkg}
                        </span>
                      </td>
                      <td>
                        <strong>{runner.size}</strong>
                      </td>
                      <td>
                        <div className="runner-cell-name">RM {runner.amount || '-'}</div>
                        <div className="runner-cell-sub">
                          {runner.payment} · {runner.fpxTxnId || 'N/A'}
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
                            onClick={() => setSelectedParticipant(runner)}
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
      </div>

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
                <span className="bib-tag">{selectedParticipant.bib}</span>
                <h3>{selectedParticipant.fullName}</h3>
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
                  {selectedParticipant.category} · {selectedParticipant.pkg} Package
                </strong>
              </div>
              <div>
                <span>Event Jersey Size</span>
                <strong>{selectedParticipant.size}</strong>
              </div>
              <div>
                <span>Payment &amp; FPX Ref</span>
                <strong>
                  RM {selectedParticipant.amount || 0} ({selectedParticipant.payment} /{' '}
                  {selectedParticipant.fpxTxnId || '-'})
                </strong>
              </div>
              <div>
                <span>Registered Timestamp</span>
                <strong>{selectedParticipant.registeredAt || '-'}</strong>
              </div>
            </div>
            <div className="modal-actions">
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
                onClick={() => setSelectedParticipant(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
