import React, { useState } from 'react';
import { MERCH_CATEGORIES } from '../data/merchData';

const slug = (s) =>
  String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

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
  });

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
      dateLabel: `Sunday, 18 July ${nextYear}`,
      targetIso: `${nextYear}-07-18T06:00:00+08:00`,
      fallbackIso: `${nextYear + 1}-07-16T06:00:00+08:00`,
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
    const product = {
      id: `${slug(newProduct.name) || 'item'}-${Date.now().toString().slice(-5)}`,
      name: newProduct.name.toUpperCase(),
      category: newProduct.category,
      price: Number(newProduct.price),
      badge: newProduct.badge || 'NEW',
      images: [newProduct.image || '/merch-cap.png'],
      desc: newProduct.desc || '',
      sizes: newProduct.sizes.split(',').map((s) => s.trim()).filter(Boolean),
      colors: newProduct.colors.split(',').map((s) => s.trim()).filter(Boolean),
    };
    setProducts((prev) => [...prev, product]);
    setNewProduct({ name: '', category: MERCH_CATEGORIES[0], price: '', badge: '', image: '', desc: '', sizes: 'S,M,L,XL', colors: 'Black' });
  };

  const updateProduct = (id, key, value) => {
    setProducts((prev) => prev.map((p) => (p.id === id ? { ...p, [key]: value } : p)));
  };

  const removeProduct = (id) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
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
            <div className="se-actions">
              <button type="submit" className="btn btn-primary btn-sm">Add Product</button>
            </div>
          </form>


          <div className="se-list">
            {products.map((p) => (
              <div className="se-list-row" key={p.id}>
                <div className="se-product-edit">
                  <input
                    type="text"
                    value={p.name}
                    onChange={(e) => updateProduct(p.id, 'name', e.target.value)}
                    aria-label="Product name"
                  />
                  <input
                    type="number"
                    step="0.01"
                    value={p.price}
                    onChange={(e) => updateProduct(p.id, 'price', Number(e.target.value))}
                    aria-label="Product price"
                  />
                  <span className="se-prod-cat">{p.category}</span>
                </div>
                <button type="button" className="btn btn-outline-dark btn-sm" onClick={() => removeProduct(p.id)}>
                  Delete
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

