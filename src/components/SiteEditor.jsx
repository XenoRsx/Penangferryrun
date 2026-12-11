import React, { useState } from 'react';
import { MERCH_CATEGORIES } from '../data/merchData';

const slug = (s) =>
  String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

const COMING_SOON_IMAGE = 'COMING_SOON';
const FALLBACK_IMAGE = '/merch-cap.png';

const isPlaceholderImage = (src) => {
  const value = String(src || '').trim().toUpperCase();
  return !value || value === COMING_SOON_IMAGE || value === 'COMING SOON';
};

const isComingSoonProduct = (product) =>
  Boolean(product?.comingSoon) || isPlaceholderImage(product?.images?.[0]);

/** Set status Coming Soon (imej asal disimpan sebagai imej kedua untuk dipulihkan). */
const withComingSoon = (product, comingSoon) => {
  const rest = (product.images || []).slice(1).filter(Boolean);
  const currentImage = String(product.images?.[0] || '').trim();

  if (comingSoon) {
    const keepImage = isPlaceholderImage(currentImage) ? rest : [currentImage, ...rest];
    return {
      ...product,
      comingSoon: true,
      badge: 'COMING SOON',
      stock: 0,
      images: [COMING_SOON_IMAGE, ...keepImage],
    };
  }

  const restored =
    [currentImage, ...rest].find((src) => !isPlaceholderImage(src)) || FALLBACK_IMAGE;

  return {
    ...product,
    comingSoon: false,
    badge: product.badge === 'COMING SOON' ? 'NEW' : product.badge,
    stock: Number(product.stock) > 0 ? Number(product.stock) : 50,
    images: [restored],
  };
};

export default function SiteEditor({
  currentEvent,
  setCurrentEvent,
  results,
  setResults,
  products,
  setProducts,
}) {
  const [tab, setTab] = useState('events');
  const [newResult, setNewResult] = useState({ year: '', label: '', albumUrl: '', coverImage: '' });
  const [newProduct, setNewProduct] = useState({
    name: '',
    category: MERCH_CATEGORIES[0],
    price: '',
    badge: '',
    image: '',
    desc: '',
    sizes: 'S,M,L,XL',
    colors: 'Black',
    stock: '100',
    comingSoon: false,
  });
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState(null);

  const setEventField = (key, type, value) => {
    setCurrentEvent((prev) => ({
      ...prev,
      [key]: type === 'number' ? Number(value) : value,
    }));
  };

  const archiveCurrentEvent = () => {
    const entry = {
      year: String(currentEvent.year),
      label: currentEvent.title,
      albumUrl: '',
      coverImage: '',
    };
    setResults((prev) => [entry, ...prev.filter((r) => r.year !== entry.year)]);

    const nextYear = (Number(currentEvent.year) || 2027) + 1;
    setCurrentEvent((prev) => ({
      ...prev,
      year: nextYear,
      title: String(prev.title).replace(String(prev.year), String(nextYear)),
      dateLabel: `Sunday, 22 August ${nextYear}`,
      targetIso: `${nextYear}-08-22T06:00:00+08:00`,
      fallbackIso: `${nextYear + 1}-08-20T06:00:00+08:00`,
    }));
  };

  const addResult = (e) => {
    e.preventDefault();
    if (!newResult.year || !newResult.label) return;
    setResults((prev) => [newResult, ...prev]);
    setNewResult({ year: '', label: '', albumUrl: '', coverImage: '' });
  };

  const removeResult = (year) => {
    setResults((prev) => prev.filter((r) => r.year !== year));
  };

  const addProduct = (e) => {
    e.preventDefault();
    if (!newProduct.name || !newProduct.price) return;
    const baseProduct = {
      id: `${slug(newProduct.name) || 'item'}-${Date.now().toString().slice(-5)}`,
      name: newProduct.name.toUpperCase(),
      category: newProduct.category,
      price: Number(newProduct.price),
      badge: newProduct.badge || 'NEW',
      images: [newProduct.image.trim() || FALLBACK_IMAGE],
      desc: newProduct.desc || '',
      sizes: newProduct.sizes.split(',').map((s) => s.trim()).filter(Boolean),
      colors: newProduct.colors.split(',').map((s) => s.trim()).filter(Boolean),
      stock: Number(newProduct.stock) || 0,
      comingSoon: false,
    };
    const product = newProduct.comingSoon
      ? withComingSoon(baseProduct, true)
      : baseProduct;
    setProducts((prev) => [...prev, product]);
    setNewProduct({
      name: '',
      category: MERCH_CATEGORIES[0],
      price: '',
      badge: '',
      image: '',
      desc: '',
      sizes: 'S,M,L,XL',
      colors: 'Black',
      stock: '100',
      comingSoon: false,
    });
  };

  /** Butang pantas: tanda Coming Soon atau kembalikan boleh dijual. */
  const toggleComingSoon = (product) => {
    setProducts((prev) =>
      prev.map((item) =>
        item.id === product.id ? withComingSoon(item, !isComingSoonProduct(item)) : item
      )
    );
  };

  const removeProduct = (id) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
    if (editingId === id) {
      setEditingId(null);
      setEditForm(null);
    }
  };

  const startEdit = (p) => {
    setEditingId(p.id);
    setEditForm({
      name: p.name,
      category: p.category,
      price: String(p.price),
      stock: String(p.stock ?? 0),
      badge: p.badge || '',
      image: isPlaceholderImage(p.images?.[0]) ? '' : p.images?.[0] || '',
      desc: p.desc || '',
      sizes: (p.sizes || []).join(', '),
      colors: (p.colors || []).join(', '),
      comingSoon: isComingSoonProduct(p),
    });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditForm(null);
  };

  const saveEdit = (id) => {
    if (!editForm) return;
    setProducts((prev) =>
      prev.map((p) => {
        if (p.id !== id) return p;

        const updated = {
          ...p,
          name: editForm.name.toUpperCase(),
          category: editForm.category,
          price: Number(editForm.price) || 0,
          badge: editForm.badge,
          images: [editForm.image.trim() || p.images?.[1] || p.images?.[0] || FALLBACK_IMAGE],
          desc: editForm.desc,
          sizes: editForm.sizes.split(',').map((s) => s.trim()).filter(Boolean),
          colors: editForm.colors.split(',').map((s) => s.trim()).filter(Boolean),
          stock: Number(editForm.stock) || 0,
          comingSoon: false,
        };

        return editForm.comingSoon ? withComingSoon(updated, true) : updated;
      })
    );
    cancelEdit();
  };

  return (
    <div className="site-editor">
      <div className="se-tabs">
        <button type="button" className={`se-tab ${tab === 'events' ? 'active' : ''}`} onClick={() => setTab('events')}>
          Events &amp; Results
        </button>
        <button type="button" className={`se-tab ${tab === 'merch' ? 'active' : ''}`} onClick={() => setTab('merch')}>
          Merchandise ({products.length})
        </button>
      </div>

      {tab === 'events' && (
        <div className="se-panel">
          <h3>Current Event</h3>
          <p className="se-hint">Edits save instantly and update the live site.</p>
          <div className="se-grid">
            <label className="se-field">
              <span>Event Title</span>
              <input type="text" value={currentEvent.title || ''} onChange={(e) => setEventField('title', 'text', e.target.value)} />
            </label>
            <label className="se-field">
              <span>Year</span>
              <input type="number" value={currentEvent.year || ''} onChange={(e) => setEventField('year', 'number', e.target.value)} />
            </label>
            <label className="se-field">
              <span>Date Label</span>
              <input type="text" value={currentEvent.dateLabel || ''} onChange={(e) => setEventField('dateLabel', 'text', e.target.value)} />
            </label>
            <label className="se-field">
              <span>First Flag-off</span>
              <input type="text" value={currentEvent.firstFlagOff || ''} onChange={(e) => setEventField('firstFlagOff', 'text', e.target.value)} />
            </label>
            <label className="se-field">
              <span>Short Venue</span>
              <input type="text" value={currentEvent.shortVenue || ''} onChange={(e) => setEventField('shortVenue', 'text', e.target.value)} />
            </label>
            <label className="se-field">
              <span>Countdown Target (ISO)</span>
              <input type="text" value={currentEvent.targetIso || ''} onChange={(e) => setEventField('targetIso', 'text', e.target.value)} />
            </label>
          </div>
          <button type="button" className="btn btn-gold btn-sm" onClick={archiveCurrentEvent}>
            Archive Current Event → Results &amp; Start New Year
          </button>

          <h3 style={{ marginTop: '1.75rem' }}>Add Result / Past Event</h3>
          <form className="se-grid" onSubmit={addResult}>
            <label className="se-field">
              <span>Year</span>
              <input type="text" value={newResult.year} onChange={(e) => setNewResult((p) => ({ ...p, year: e.target.value }))} placeholder="2026" />
            </label>
            <label className="se-field">
              <span>Label</span>
              <input type="text" value={newResult.label} onChange={(e) => setNewResult((p) => ({ ...p, label: e.target.value }))} placeholder="Penang Ferry International Run 2026" />
            </label>
            <label className="se-field">
              <span>Album URL</span>
              <input type="text" value={newResult.albumUrl} onChange={(e) => setNewResult((p) => ({ ...p, albumUrl: e.target.value }))} />
            </label>
            <label className="se-field">
              <span>Cover Image URL</span>
              <input type="text" value={newResult.coverImage} onChange={(e) => setNewResult((p) => ({ ...p, coverImage: e.target.value }))} />
            </label>
            <div className="se-actions">
              <button type="submit" className="btn btn-primary btn-sm">Add Result</button>
            </div>
          </form>

          <div className="se-list">
            {results.map((r) => (
              <div className="se-list-row" key={r.year}>
                <div>
                  <strong>{r.year}</strong>
                  <span>{r.label}</span>
                </div>
                <button type="button" className="btn btn-outline-dark btn-sm" onClick={() => removeResult(r.year)}>
                  Delete
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'merch' && (
        <div className="se-panel">
          <h3>Add Merchandise</h3>
          <p className="se-hint">
            Coming Soon: item dipaparkan sebagai “COMING SOON” (tiada harga) di laman merchandise dan
            tidak boleh dibeli. Bila ditukar kembali “Available for sale”, stok ditetapkan 50 jika
            sebelum ini 0 — ubah nilai stok di borang Edit.
          </p>
          <form className="se-grid" onSubmit={addProduct}>
            <label className="se-field">
              <span>Name</span>
              <input type="text" value={newProduct.name} onChange={(e) => setNewProduct((p) => ({ ...p, name: e.target.value }))} required />
            </label>
            <label className="se-field">
              <span>Category</span>
              <select value={newProduct.category} onChange={(e) => setNewProduct((p) => ({ ...p, category: e.target.value }))}>
                {MERCH_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </label>
            <label className="se-field">
              <span>Price (RM)</span>
              <input type="number" step="0.01" value={newProduct.price} onChange={(e) => setNewProduct((p) => ({ ...p, price: e.target.value }))} required />
            </label>
            <label className="se-field">
              <span>Stock Available</span>
              <input type="number" value={newProduct.stock} onChange={(e) => setNewProduct((p) => ({ ...p, stock: e.target.value }))} />
            </label>
            <label className="se-field">
              <span>Badge</span>
              <input type="text" value={newProduct.badge} onChange={(e) => setNewProduct((p) => ({ ...p, badge: e.target.value }))} placeholder="NEW" />
            </label>
            <label className="se-field">
              <span>Image URL</span>
              <input type="text" value={newProduct.image} onChange={(e) => setNewProduct((p) => ({ ...p, image: e.target.value }))} placeholder="/merch-cap.png" />
            </label>
            <label className="se-field">
              <span>Sizes (comma separated)</span>
              <input type="text" value={newProduct.sizes} onChange={(e) => setNewProduct((p) => ({ ...p, sizes: e.target.value }))} />
            </label>
            <label className="se-field">
              <span>Colours (comma separated)</span>
              <input type="text" value={newProduct.colors} onChange={(e) => setNewProduct((p) => ({ ...p, colors: e.target.value }))} />
            </label>
            <label className="se-field se-field-full">
              <span>Description</span>
              <input type="text" value={newProduct.desc} onChange={(e) => setNewProduct((p) => ({ ...p, desc: e.target.value }))} />
            </label>
            <label className="se-field">
              <span>Status</span>
              <select
                value={newProduct.comingSoon ? 'COMING_SOON' : 'AVAILABLE'}
                onChange={(e) =>
                  setNewProduct((p) => ({ ...p, comingSoon: e.target.value === 'COMING_SOON' }))
                }
              >
                <option value="AVAILABLE">Available for sale</option>
                <option value="COMING_SOON">Coming Soon (TBA)</option>
              </select>
            </label>
            <div className="se-actions">
              <button type="submit" className="btn btn-primary btn-sm">Add Product</button>
            </div>
          </form>


          <div className="se-list">
            {products.map((p) => (
              <div key={p.id}>
                <div className="se-list-row">
                  <div className="se-product-edit">
                    <strong>{p.name}</strong>
                    <span className="se-prod-cat">{p.category}</span>
                    <span className="se-prod-cat">RM {Number(p.price).toFixed(2)}</span>
                    <span className="se-prod-cat">Stock: {p.stock ?? 0}</span>
                    {isComingSoonProduct(p) && (
                      <span className="se-prod-cat" style={{ color: '#b45309', fontWeight: 700 }}>
                        COMING SOON
                      </span>
                    )}
                  </div>
                  <div className="se-list-actions">
                    <button
                      type="button"
                      className="btn btn-outline-dark btn-sm"
                      onClick={() => toggleComingSoon(p)}
                    >
                      {isComingSoonProduct(p) ? 'Make Available' : 'Set Coming Soon'}
                    </button>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => (editingId === p.id ? saveEdit(p.id) : startEdit(p))}
                    >
                      {editingId === p.id ? 'Save' : 'Edit'}
                    </button>
                    {editingId === p.id && (
                      <button type="button" className="btn btn-outline-dark btn-sm" onClick={cancelEdit}>
                        Cancel
                      </button>
                    )}
                    <button type="button" className="btn btn-outline-dark btn-sm" onClick={() => removeProduct(p.id)}>
                      Delete
                    </button>
                  </div>
                </div>

                {editingId === p.id && editForm && (
                  <div className="se-grid se-edit-grid">
                    <label className="se-field">
                      <span>Name</span>
                      <input type="text" value={editForm.name} onChange={(e) => setEditForm((f) => ({ ...f, name: e.target.value }))} />
                    </label>
                    <label className="se-field">
                      <span>Category</span>
                      <select value={editForm.category} onChange={(e) => setEditForm((f) => ({ ...f, category: e.target.value }))}>
                        {MERCH_CATEGORIES.map((c) => (
                          <option key={c} value={c}>{c}</option>
                        ))}
                      </select>
                    </label>
                    <label className="se-field">
                      <span>Price (RM)</span>
                      <input type="number" step="0.01" value={editForm.price} onChange={(e) => setEditForm((f) => ({ ...f, price: e.target.value }))} />
                    </label>
                    <label className="se-field">
                      <span>Stock Available</span>
                      <input
                        type="number"
                        value={editForm.stock}
                        disabled={editForm.comingSoon}
                        onChange={(e) => setEditForm((f) => ({ ...f, stock: e.target.value }))}
                      />
                    </label>
                    <label className="se-field">
                      <span>Badge</span>
                      <input
                        type="text"
                        value={editForm.comingSoon ? 'COMING SOON' : editForm.badge}
                        disabled={editForm.comingSoon}
                        onChange={(e) => setEditForm((f) => ({ ...f, badge: e.target.value }))}
                      />
                    </label>
                    <label className="se-field">
                      <span>Image URL</span>
                      <input
                        type="text"
                        value={editForm.comingSoon ? COMING_SOON_IMAGE : editForm.image}
                        disabled={editForm.comingSoon}
                        placeholder="/tshirt5km.jpeg"
                        onChange={(e) => setEditForm((f) => ({ ...f, image: e.target.value }))}
                      />
                    </label>
                    <label className="se-field">
                      <span>Status</span>
                      <select
                        value={editForm.comingSoon ? 'COMING_SOON' : 'AVAILABLE'}
                        onChange={(e) =>
                          setEditForm((f) => ({
                            ...f,
                            comingSoon: e.target.value === 'COMING_SOON',
                          }))
                        }
                      >
                        <option value="AVAILABLE">Available for sale</option>
                        <option value="COMING_SOON">Coming Soon (TBA)</option>
                      </select>
                    </label>
                    <label className="se-field">
                      <span>Sizes (comma separated)</span>
                      <input type="text" value={editForm.sizes} onChange={(e) => setEditForm((f) => ({ ...f, sizes: e.target.value }))} />
                    </label>
                    <label className="se-field">
                      <span>Colours (comma separated)</span>
                      <input type="text" value={editForm.colors} onChange={(e) => setEditForm((f) => ({ ...f, colors: e.target.value }))} />
                    </label>
                    <label className="se-field se-field-full">
                      <span>Description</span>
                      <input type="text" value={editForm.desc} onChange={(e) => setEditForm((f) => ({ ...f, desc: e.target.value }))} />
                    </label>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

