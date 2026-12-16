import React, { useMemo, useState } from 'react';
import ConfirmDialog from './ConfirmDialog';
import { MERCH_CATEGORIES } from '../data/merchData';
import {
  cloneDefaultContent,
  linesToText,
  normalizeSiteContent,
  textToLines,
} from '../data/siteContent';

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

const TABS = [
  ['event', 'Event'],
  ['hero', 'Hero & Facts'],
  ['routes', 'Routes'],
  ['packages', 'Packages'],
  ['addons', 'Add-ons'],
  ['prizes', 'Prizes'],
  ['kit', 'Kit Collection'],
  ['contact', 'Contact & Social'],
  ['merch', 'Merchandise'],
  ['results', 'Results'],
  ['backup', 'Backup & Reset'],
];

// Item labels used by the delete confirmation dialog (Site Editor tabs).
const REMOVAL_TARGETS = {
  facts: { label: 'fact', name: (item) => item?.label },
  categories: {
    label: 'route category',
    name: (item) => [item?.distance, item?.title].filter(Boolean).join(' — '),
  },
  packages: { label: 'package', name: (item) => item?.name },
  addOns: { label: 'add-on', name: (item) => item?.name },
  podiumPrizes: { label: 'podium prize group', name: (item) => item?.group },
  luckyDrawPrizes: { label: 'lucky draw prize', name: (item) => item?.rank },
  socials: { label: 'social link', name: (item) => item?.name || item?.label },
};

function Field({ label, value, onChange, type = 'text', placeholder, min, max, step, full, children }) {
  return (
    <label className={`se-field ${full ? 'se-field-full' : ''}`}>
      <span>{label}</span>
      {children || (
        <input
          type={type}
          value={value ?? ''}
          placeholder={placeholder}
          min={min}
          max={max}
          step={step}
          onChange={(e) => onChange(e.target.value)}
        />
      )}
    </label>
  );
}

function EditorCard({ title, subtitle, onRemove, children }) {
  return (
    <div className="se-card">
      <div className="se-card-head">
        <div>
          <strong>{title}</strong>
          {subtitle && <span>{subtitle}</span>}
        </div>
        {onRemove && (
          <button type="button" className="btn btn-outline-dark btn-sm" onClick={onRemove}>
            Remove
          </button>
        )}
      </div>
      {children}
    </div>
  );
}

export default function SiteEditor({
  currentEvent,
  setCurrentEvent,
  results,
  setResults,
  products,
  setProducts,
  siteContent,
  setSiteContent,
}) {
  const content = useMemo(() => normalizeSiteContent(siteContent), [siteContent]);
  const [tab, setTab] = useState('event');
  const [backupText, setBackupText] = useState('');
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
  // Confirmation dialog: { title, message, detail, confirmLabel, action }
  const [pendingRemoval, setPendingRemoval] = useState(null);

  /* ---------------- Content helpers ---------------- */
  const updateContent = (patch) => setSiteContent(normalizeSiteContent({ ...content, ...patch }));
  const setBlock = (key, field, value) =>
    updateContent({ [key]: { ...content[key], [field]: value } });
  const setList = (key, value) => updateContent({ [key]: value });
  const updateItem = (key, index, patch) =>
    setList(key, content[key].map((item, i) => (i === index ? { ...item, ...patch } : item)));
  const addItem = (key, item) => setList(key, [...content[key], item]);

  /* Every delete action must go through the confirmation dialog first. */
  const confirmRemoval = ({ title, message, detail, confirmLabel, action }) =>
    setPendingRemoval({ title, message, detail, confirmLabel, action });

  const runPendingRemoval = () => {
    const action = pendingRemoval?.action;
    setPendingRemoval(null);
    if (action) action();
  };

  const removeItem = (key, index) => {
    const item = content[key]?.[index];
    if (!item) return;
    const target = REMOVAL_TARGETS[key] || { label: 'item', name: () => '' };
    const itemName = target.name(item);
    confirmRemoval({
      title: 'Delete this item?',
      message: `You are about to delete the ${target.label}${
        itemName ? ` "${itemName}"` : ''
      } from the site content.`,
      detail:
        'This action cannot be undone. Create a backup first if you need a copy.',
      confirmLabel: 'Yes, delete',
      action: () => setList(key, content[key].filter((_, i) => i !== index)),
    });
  };

  const setEventField = (key, type, value) => {
    setCurrentEvent((prev) => ({ ...prev, [key]: type === 'number' ? Number(value) : value }));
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
    const result = results.find((r) => r.year === year);
    confirmRemoval({
      title: 'Delete this result?',
      message: `You are about to delete the archive entry "${
        result?.label || year
      }" (${year}).`,
      detail: 'This action cannot be undone.',
      confirmLabel: 'Yes, delete',
      action: () => setResults((prev) => prev.filter((r) => r.year !== year)),
    });
  };

  const download = (filename, text) => {
    const blob = new Blob([text], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const backupBundle = () => ({
    exportedAt: new Date().toISOString(),
    event: currentEvent,
    content,
    results,
    products,
  });

  const importBackup = () => {
    try {
      const data = JSON.parse(backupText);
      if (data.event) setCurrentEvent(data.event);
      if (data.content) setSiteContent(normalizeSiteContent(data.content));
      if (Array.isArray(data.results)) setResults(data.results);
      if (Array.isArray(data.products)) setProducts(data.products);
      window.alert('Backup berjaya diimport.');
    } catch {
      window.alert('JSON backup tidak sah.');
    }
  };

  const resetContent = () => {
    confirmRemoval({
      title: 'Reset site content?',
      message:
        'All Hero, Facts, Routes, Packages, Add-ons, Prizes, Kit & Contact content will be reset to defaults.',
      detail:
        'Participant records, merchandise and results will not be deleted, but current site content edits will be lost.',
      confirmLabel: 'Yes, reset',
      action: () => setSiteContent(cloneDefaultContent()),
    });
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
    const product = newProduct.comingSoon ? withComingSoon(baseProduct, true) : baseProduct;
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

  const toggleComingSoon = (product) => {
    setProducts((prev) =>
      prev.map((item) =>
        item.id === product.id ? withComingSoon(item, !isComingSoonProduct(item)) : item
      )
    );
  };

  const removeProduct = (id) => {
    const product = products.find((p) => p.id === id);
    confirmRemoval({
      title: 'Delete merchandise product?',
      message: `You are about to delete the product "${
        product?.name || id
      }" from the merchandise catalogue.`,
      detail:
        'This action cannot be undone. The product will disappear from the public site immediately.',
      confirmLabel: 'Yes, delete',
      action: () => {
        setProducts((prev) => prev.filter((p) => p.id !== id));
        if (editingId === id) {
          setEditingId(null);
          setEditForm(null);
        }
      },
    });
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
        {TABS.map(([id, label]) => (
          <button
            key={id}
            type="button"
            className={`se-tab ${tab === id ? 'active' : ''}`}
            onClick={() => setTab(id)}
          >
            {label}
            {id === 'merch' ? ` (${products.length})` : ''}
            {id === 'routes' ? ` (${content.categories.length})` : ''}
            {id === 'packages' ? ` (${content.packages.length})` : ''}
          </button>
        ))}
      </div>

      {tab === 'event' && (
        <div className="se-panel">
          <h3>Current Event</h3>
          <p className="se-hint">Semua suntingan disimpan automatik dan terus digunakan oleh laman awam.</p>
          <div className="se-grid">
            <Field label="Event Title" value={currentEvent.title} onChange={(v) => setEventField('title', 'text', v)} />
            <Field label="Short Title" value={currentEvent.shortTitle} onChange={(v) => setEventField('shortTitle', 'text', v)} />
            <Field label="Tagline" value={currentEvent.tagline} onChange={(v) => setEventField('tagline', 'text', v)} />
            <Field label="Organizer" value={currentEvent.organizer} onChange={(v) => setEventField('organizer', 'text', v)} />
            <Field label="Year" type="number" value={currentEvent.year} onChange={(v) => setEventField('year', 'number', v)} />
            <Field label="Date Label" value={currentEvent.dateLabel} onChange={(v) => setEventField('dateLabel', 'text', v)} />
            <Field label="First Flag-off" value={currentEvent.firstFlagOff} onChange={(v) => setEventField('firstFlagOff', 'text', v)} />
            <Field label="Venue (full)" value={currentEvent.venue} onChange={(v) => setEventField('venue', 'text', v)} />
            <Field label="Venue (short)" value={currentEvent.shortVenue} onChange={(v) => setEventField('shortVenue', 'text', v)} />
            <Field label="Countdown Target (ISO)" value={currentEvent.targetIso} onChange={(v) => setEventField('targetIso', 'text', v)} />
            <Field label="Fallback Countdown ISO" value={currentEvent.fallbackIso} onChange={(v) => setEventField('fallbackIso', 'text', v)} />
          </div>
          <div className="se-actions">
            <button type="button" className="btn btn-gold btn-sm" onClick={archiveCurrentEvent}>
              Archive Current Event → Results &amp; Start New Year
            </button>
          </div>
        </div>
      )}

      {tab === 'hero' && (
        <div className="se-panel">
          <h3>Hero &amp; Facts Strip</h3>
          <p className="se-hint">Teks utama landing page dan jalur fakta di bawah hero.</p>
          <div className="se-grid">
            <Field label="Hero Title (satu baris = satu span)" full>
              <textarea
                rows={4}
                defaultValue={linesToText(content.hero.titleLines)}
                onChange={(e) => setBlock('hero', 'titleLines', textToLines(e.target.value))}
              />
            </Field>
            <Field label="Hero Lead Paragraph" full>
              <textarea
                rows={4}
                value={content.hero.lead}
                onChange={(e) => setBlock('hero', 'lead', e.target.value)}
              />
            </Field>
          </div>

          <h3 style={{ marginTop: '1.5rem' }}>Facts Strip</h3>
          {content.facts.map((fact, index) => (
            <EditorCard
              key={`fact-${index}`}
              title={fact.label || `Fact ${index + 1}`}
              onRemove={() => removeItem('facts', index)}
            >
              <div className="se-grid">
                <Field label="Label" value={fact.label} onChange={(v) => updateItem('facts', index, { label: v })} />
                <Field label="Value" value={fact.value} onChange={(v) => updateItem('facts', index, { value: v })} />
              </div>
            </EditorCard>
          ))}
          <button
            type="button"
            className="btn btn-outline-dark btn-sm"
            onClick={() => addItem('facts', { label: 'Label', value: 'Value' })}
          >
            + Add Fact
          </button>
        </div>
      )}

      {tab === 'routes' && (
        <div className="se-panel">
          <h3>Route Categories</h3>
          <p className="se-hint">
            Harga asas, flag-off, cut-off, imej dan senarai checkpoint/perks. Jika tambah jarak
            baharu, tetapkan harga pakejnya di tab Packages.
          </p>
          {content.categories.map((cat, index) => (
            <EditorCard
              key={cat.id || index}
              title={`${cat.distance || 'Route'} — ${cat.title || ''}`}
              subtitle={`ID: ${cat.id || index}`}
              onRemove={content.categories.length > 1 ? () => removeItem('categories', index) : null}
            >
              <div className="se-grid">
                <Field label="Distance Label" value={cat.distance} onChange={(v) => updateItem('categories', index, { distance: v })} />
                <Field label="Category Title" value={cat.title} onChange={(v) => updateItem('categories', index, { title: v })} />
                <Field label="Base Price (RM)" type="number" value={cat.price} onChange={(v) => updateItem('categories', index, { price: Number(v) })} />
                <Field label="Flag-off" value={cat.flagOff} onChange={(v) => updateItem('categories', index, { flagOff: v })} />
                <Field label="Cut-off Time" value={cat.cutoff} onChange={(v) => updateItem('categories', index, { cutoff: v })} />
                <Field label="Eligibility / Min Age" value={cat.minAge} onChange={(v) => updateItem('categories', index, { minAge: v })} />
                <Field label="Route Image URL" value={cat.routeImage} onChange={(v) => updateItem('categories', index, { routeImage: v })} />
                <Field label="Medal Image URL" value={cat.medalImage} onChange={(v) => updateItem('categories', index, { medalImage: v })} />
                <Field label="Jersey Image URL" value={cat.jerseyImage} onChange={(v) => updateItem('categories', index, { jerseyImage: v })} />
                <Field label="Size Chart Image URL" value={cat.sizeChartImage} onChange={(v) => updateItem('categories', index, { sizeChartImage: v })} />
                <Field label="Route Summary" full>
                  <textarea
                    rows={3}
                    value={cat.routeSummary || ''}
                    onChange={(e) => updateItem('categories', index, { routeSummary: e.target.value })}
                  />
                </Field>
                <Field label="Course Checkpoints (satu baris satu item)" full>
                  <textarea
                    rows={5}
                    defaultValue={linesToText(cat.landmarks)}
                    onChange={(e) => updateItem('categories', index, { landmarks: textToLines(e.target.value) })}
                  />
                </Field>
                <Field label="Runner Perks (satu baris satu item)" full>
                  <textarea
                    rows={5}
                    defaultValue={linesToText(cat.perks)}
                    onChange={(e) => updateItem('categories', index, { perks: textToLines(e.target.value) })}
                  />
                </Field>
              </div>
            </EditorCard>
          ))}
          <button
            type="button"
            className="btn btn-outline-dark btn-sm"
            onClick={() =>
              addItem('categories', {
                id: `custom-${Date.now().toString(36)}`,
                distance: 'NEW DISTANCE',
                title: 'New Category',
                price: 0,
                flagOff: 'TBA',
                cutoff: 'TBA',
                minAge: 'Ages 13 and above',
                featured: false,
                routeImage: '',
                medalImage: '',
                jerseyImage: '',
                sizeChartImage: '',
                routeSummary: '',
                landmarks: [],
                perks: [],
              })
            }
          >
            + Add Route Category
          </button>
        </div>
      )}

      {tab === 'packages' && (
        <div className="se-panel">
          <h3>Runner Packages</h3>
          <p className="se-hint">
            Nama, badge, harga dan inclusions. Jadual perbandingan di laman awam dikira semula
            daripada senarai inclusions ini.
          </p>
          {content.packages.map((pkg, index) => (
            <EditorCard
              key={pkg.id || index}
              title={pkg.name || `Package ${index + 1}`}
              subtitle={`ID: ${pkg.id || index}`}
              onRemove={content.packages.length > 1 ? () => removeItem('packages', index) : null}
            >
              <div className="se-grid">
                <Field label="Display Name" value={pkg.name} onChange={(v) => updateItem('packages', index, { name: v })} />
                <Field label="Admin Label" value={pkg.adminLabel} onChange={(v) => updateItem('packages', index, { adminLabel: v })} />
                <Field label="Badge" value={pkg.badge} onChange={(v) => updateItem('packages', index, { badge: v })} />
                <Field label="Tagline" value={pkg.tagline} onChange={(v) => updateItem('packages', index, { tagline: v })} />
                <Field
                  label="Fixed Price (RM) — kosongkan untuk harga ikut jarak"
                  type="number"
                  value={pkg.fixedPrice ?? ''}
                  onChange={(v) =>
                    updateItem('packages', index, { fixedPrice: v === '' ? undefined : Number(v) })
                  }
                />
                <Field
                  label="6 KM Price (RM)"
                  type="number"
                  value={pkg.prices?.['6KM'] ?? ''}
                  onChange={(v) =>
                    updateItem('packages', index, {
                      prices: { ...(pkg.prices || {}), '6KM': Number(v) },
                    })
                  }
                />
                <Field
                  label="12 KM Price (RM)"
                  type="number"
                  value={pkg.prices?.['12KM'] ?? ''}
                  onChange={(v) =>
                    updateItem('packages', index, {
                      prices: { ...(pkg.prices || {}), '12KM': Number(v) },
                    })
                  }
                />
                <Field label="Inclusions (satu baris satu item)" full>
                  <textarea
                    rows={8}
                    defaultValue={linesToText(pkg.inclusions)}
                    onChange={(e) =>
                      updateItem('packages', index, { inclusions: textToLines(e.target.value) })
                    }
                  />
                </Field>
              </div>
            </EditorCard>
          ))}
        </div>
      )}

      {tab === 'addons' && (
        <div className="se-panel">
          <h3>Add-On Merchandise</h3>
          <p className="se-hint">Item tambahan yang boleh dipilih semasa pendaftaran.</p>
          <div className="se-list">
            {content.addOns.map((item, index) => (
              <div className="se-list-row" key={item.id || index}>
                <div className="se-product-edit">
                  <input
                    type="text"
                    value={item.name}
                    aria-label="Add-on name"
                    onChange={(e) => updateItem('addOns', index, { name: e.target.value })}
                  />
                  <input
                    type="number"
                    step="0.01"
                    value={item.price}
                    aria-label="Add-on price"
                    onChange={(e) => updateItem('addOns', index, { price: Number(e.target.value) })}
                  />
                </div>
                <div className="se-list-actions">
                  <button
                    type="button"
                    className="btn btn-outline-dark btn-sm"
                    onClick={() => removeItem('addOns', index)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
          <button
            type="button"
            className="btn btn-outline-dark btn-sm"
            onClick={() =>
              addItem('addOns', { id: `addon-${Date.now().toString(36)}`, name: 'New Add-On', price: 0 })
            }
          >
            + Add Add-On
          </button>
        </div>
      )}

      {tab === 'prizes' && (
        <div className="se-panel">
          <h3>Podium Prizes</h3>
          <p className="se-hint">Kumpulan hadiah utama yang dipaparkan di landing page.</p>
          {content.podiumPrizes.map((prize, index) => (
            <EditorCard
              key={`podium-${index}`}
              title={prize.group || `Group ${index + 1}`}
              onRemove={() => removeItem('podiumPrizes', index)}
            >
              <div className="se-grid">
                <Field label="Group" value={prize.group} onChange={(v) => updateItem('podiumPrizes', index, { group: v })} />
                <Field label="Detail" value={prize.detail} onChange={(v) => updateItem('podiumPrizes', index, { detail: v })} />
                <Field label="Payout" full>
                  <textarea
                    rows={2}
                    value={prize.payout || ''}
                    onChange={(e) => updateItem('podiumPrizes', index, { payout: e.target.value })}
                  />
                </Field>
              </div>
            </EditorCard>
          ))}
          <button
            type="button"
            className="btn btn-outline-dark btn-sm"
            onClick={() => addItem('podiumPrizes', { group: 'New Group', detail: '', payout: '' })}
          >
            + Add Podium Group
          </button>

          <h3 style={{ marginTop: '1.75rem' }}>Lucky Draw Prizes</h3>
          <div className="se-list">
            {content.luckyDrawPrizes.map((prize, index) => (
              <div className="se-list-row" key={`lucky-${index}`}>
                <div className="se-product-edit">
                  <input
                    type="text"
                    value={prize.rank}
                    aria-label="Prize rank"
                    onChange={(e) => updateItem('luckyDrawPrizes', index, { rank: e.target.value })}
                  />
                  <input
                    type="text"
                    value={prize.item}
                    aria-label="Prize item"
                    onChange={(e) => updateItem('luckyDrawPrizes', index, { item: e.target.value })}
                  />
                </div>
                <div className="se-list-actions">
                  <button
                    type="button"
                    className="btn btn-outline-dark btn-sm"
                    onClick={() => removeItem('luckyDrawPrizes', index)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
          <button
            type="button"
            className="btn btn-outline-dark btn-sm"
            onClick={() => addItem('luckyDrawPrizes', { rank: 'New Prize', item: '' })}
          >
            + Add Lucky Draw Prize
          </button>
        </div>
      )}

      {tab === 'kit' && (
        <div className="se-panel">
          <h3>Race Kit Collection</h3>
          <p className="se-hint">Maklumat ini dipaparkan di landing page &amp; halaman Bib Collection.</p>
          <div className="se-grid">
            <Field label="Venue" value={content.kitCollection.venue} onChange={(v) => setBlock('kitCollection', 'venue', v)} />
            <Field label="Date" value={content.kitCollection.date} onChange={(v) => setBlock('kitCollection', 'date', v)} />
            <Field label="Time" value={content.kitCollection.time} onChange={(v) => setBlock('kitCollection', 'time', v)} />
            <Field label="Poster Image URL" value={content.kitCollection.image} onChange={(v) => setBlock('kitCollection', 'image', v)} />
            <Field label="Policies (satu baris satu peraturan)" full>
              <textarea
                rows={6}
                defaultValue={linesToText(content.kitCollection.policies)}
                onChange={(e) => setBlock('kitCollection', 'policies', textToLines(e.target.value))}
              />
            </Field>
          </div>
        </div>
      )}

      {tab === 'contact' && (
        <div className="se-panel">
          <h3>Contact Details</h3>
          <p className="se-hint">Digunakan di footer, halaman About dan pautan e-mel/telefon.</p>
          <div className="se-grid">
            <Field label="Address" full>
              <textarea
                rows={2}
                value={content.contact.address || ''}
                onChange={(e) => setBlock('contact', 'address', e.target.value)}
              />
            </Field>
            <Field label="Email" type="email" value={content.contact.email} onChange={(v) => setBlock('contact', 'email', v)} />
            <Field label="Phone" value={content.contact.phone} onChange={(v) => setBlock('contact', 'phone', v)} />
          </div>

          <h3 style={{ marginTop: '1.75rem' }}>Social Links</h3>
          <div className="se-list">
            {content.socials.map((link, index) => (
              <div className="se-list-row" key={link.id || index}>
                <div className="se-product-edit">
                  <input
                    type="text"
                    value={link.name}
                    aria-label="Social name"
                    onChange={(e) => updateItem('socials', index, { label: e.target.value, name: e.target.value })}
                  />
                  <input
                    type="text"
                    value={link.url}
                    aria-label="Social URL"
                    onChange={(e) => updateItem('socials', index, { url: e.target.value })}
                  />
                </div>
                <div className="se-list-actions">
                  <button
                    type="button"
                    className="btn btn-outline-dark btn-sm"
                    onClick={() => removeItem('socials', index)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
          <button
            type="button"
            className="btn btn-outline-dark btn-sm"
            onClick={() =>
              addItem('socials', {
                id: `social-${Date.now().toString(36)}`,
                label: 'New Link',
                name: 'New Link',
                url: '',
              })
            }
          >
            + Add Social Link
          </button>
        </div>
      )}

      {tab === 'merch' && (
        <div className="se-panel">
          <h3>Add Merchandise</h3>
          <form className="se-grid" onSubmit={addProduct}>
            <Field label="Name">
              <input type="text" value={newProduct.name} onChange={(e) => setNewProduct((p) => ({ ...p, name: e.target.value }))} required />
            </Field>
            <Field label="Category">
              <select value={newProduct.category} onChange={(e) => setNewProduct((p) => ({ ...p, category: e.target.value }))}>
                {MERCH_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </Field>
            <Field label="Price (RM)">
              <input type="number" step="0.01" value={newProduct.price} onChange={(e) => setNewProduct((p) => ({ ...p, price: e.target.value }))} required />
            </Field>
            <Field label="Stock Available">
              <input type="number" value={newProduct.stock} onChange={(e) => setNewProduct((p) => ({ ...p, stock: e.target.value }))} />
            </Field>
            <Field label="Badge">
              <input type="text" value={newProduct.badge} onChange={(e) => setNewProduct((p) => ({ ...p, badge: e.target.value }))} placeholder="NEW" />
            </Field>
            <Field label="Image URL">
              <input type="text" value={newProduct.image} onChange={(e) => setNewProduct((p) => ({ ...p, image: e.target.value }))} placeholder="/merch-cap.png" />
            </Field>
            <Field label="Sizes (comma separated)">
              <input type="text" value={newProduct.sizes} onChange={(e) => setNewProduct((p) => ({ ...p, sizes: e.target.value }))} />
            </Field>
            <Field label="Colours (comma separated)">
              <input type="text" value={newProduct.colors} onChange={(e) => setNewProduct((p) => ({ ...p, colors: e.target.value }))} />
            </Field>
            <Field label="Description" full>
              <input type="text" value={newProduct.desc} onChange={(e) => setNewProduct((p) => ({ ...p, desc: e.target.value }))} />
            </Field>
            <Field label="Status">
              <select
                value={newProduct.comingSoon ? 'COMING_SOON' : 'AVAILABLE'}
                onChange={(e) => setNewProduct((p) => ({ ...p, comingSoon: e.target.value === 'COMING_SOON' }))}
              >
                <option value="AVAILABLE">Available for sale</option>
                <option value="COMING_SOON">Coming Soon (TBA)</option>
              </select>
            </Field>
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
                      <span className="se-prod-cat" style={{ color: '#0B6B43', fontWeight: 700 }}>
                        COMING SOON
                      </span>
                    )}
                  </div>
                  <div className="se-list-actions">
                    <button type="button" className="btn btn-outline-dark btn-sm" onClick={() => toggleComingSoon(p)}>
                      {isComingSoonProduct(p) ? 'Make Available' : 'Set Coming Soon'}
                    </button>
                    <button type="button" className="btn btn-primary btn-sm" onClick={() => (editingId === p.id ? saveEdit(p.id) : startEdit(p))}>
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
                    <Field label="Name">
                      <input type="text" value={editForm.name} onChange={(e) => setEditForm((f) => ({ ...f, name: e.target.value }))} />
                    </Field>
                    <Field label="Category">
                      <select value={editForm.category} onChange={(e) => setEditForm((f) => ({ ...f, category: e.target.value }))}>
                        {MERCH_CATEGORIES.map((c) => (
                          <option key={c} value={c}>{c}</option>
                        ))}
                      </select>
                    </Field>
                    <Field label="Price (RM)">
                      <input type="number" step="0.01" value={editForm.price} onChange={(e) => setEditForm((f) => ({ ...f, price: e.target.value }))} />
                    </Field>
                    <Field label="Stock Available">
                      <input type="number" value={editForm.stock} disabled={editForm.comingSoon} onChange={(e) => setEditForm((f) => ({ ...f, stock: e.target.value }))} />
                    </Field>
                    <Field label="Badge">
                      <input type="text" value={editForm.comingSoon ? 'COMING SOON' : editForm.badge} disabled={editForm.comingSoon} onChange={(e) => setEditForm((f) => ({ ...f, badge: e.target.value }))} />
                    </Field>
                    <Field label="Image URL">
                      <input
                        type="text"
                        value={editForm.comingSoon ? COMING_SOON_IMAGE : editForm.image}
                        disabled={editForm.comingSoon}
                        placeholder="/tshirt5km.jpeg"
                        onChange={(e) => setEditForm((f) => ({ ...f, image: e.target.value }))}
                      />
                    </Field>
                    <Field label="Status">
                      <select value={editForm.comingSoon ? 'COMING_SOON' : 'AVAILABLE'} onChange={(e) => setEditForm((f) => ({ ...f, comingSoon: e.target.value === 'COMING_SOON' }))}>
                        <option value="AVAILABLE">Available for sale</option>
                        <option value="COMING_SOON">Coming Soon (TBA)</option>
                      </select>
                    </Field>
                    <Field label="Sizes (comma separated)">
                      <input type="text" value={editForm.sizes} onChange={(e) => setEditForm((f) => ({ ...f, sizes: e.target.value }))} />
                    </Field>
                    <Field label="Colours (comma separated)">
                      <input type="text" value={editForm.colors} onChange={(e) => setEditForm((f) => ({ ...f, colors: e.target.value }))} />
                    </Field>
                    <Field label="Description" full>
                      <input type="text" value={editForm.desc} onChange={(e) => setEditForm((f) => ({ ...f, desc: e.target.value }))} />
                    </Field>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'results' && (
        <div className="se-panel">
          <h3>Race Results / Past Events</h3>
          <p className="se-hint">Arkib keputusan yang dipaparkan di halaman Results.</p>
          <form className="se-grid" onSubmit={addResult}>
            <Field label="Year">
              <input type="text" value={newResult.year} onChange={(e) => setNewResult((p) => ({ ...p, year: e.target.value }))} placeholder="2026" />
            </Field>
            <Field label="Label">
              <input type="text" value={newResult.label} onChange={(e) => setNewResult((p) => ({ ...p, label: e.target.value }))} placeholder="Penang Ferry International Run 2026" />
            </Field>
            <Field label="Album URL">
              <input type="text" value={newResult.albumUrl} onChange={(e) => setNewResult((p) => ({ ...p, albumUrl: e.target.value }))} />
            </Field>
            <Field label="Cover Image URL">
              <input type="text" value={newResult.coverImage} onChange={(e) => setNewResult((p) => ({ ...p, coverImage: e.target.value }))} />
            </Field>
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

      {tab === 'backup' && (
        <div className="se-panel">
          <h3>Backup &amp; Restore</h3>
          <p className="se-hint">
            Simpan semua kandungan (event, hero, routes, packages, add-ons, prizes, kit, contact,
            produk merchandise &amp; results) sebagai satu fail JSON.
          </p>
          <div className="se-actions" style={{ justifyContent: 'flex-start' }}>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => setBackupText(JSON.stringify(backupBundle(), null, 2))}
            >
              Generate JSON
            </button>
            <button
              type="button"
              className="btn btn-gold btn-sm"
              onClick={() => download('pfir-site-backup.json', JSON.stringify(backupBundle(), null, 2))}
            >
              Download Backup
            </button>
            <button type="button" className="btn btn-outline-dark btn-sm" onClick={importBackup}>
              Import JSON
            </button>
            <button type="button" className="btn btn-outline-dark btn-sm" onClick={resetContent}>
              Reset Content to Default
            </button>
          </div>
          <Field label="Backup JSON" full>
            <textarea
              rows={14}
              value={backupText}
              onChange={(e) => setBackupText(e.target.value)}
              placeholder="Paste JSON di sini, kemudian klik Import JSON."
            />
          </Field>
          <p className="se-hint">
            Reset hanya menetapkan semula kandungan laman. Rekod peserta, merchandise dan results
            tidak dipadam.
          </p>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(pendingRemoval)}
        title={pendingRemoval?.title}
        message={pendingRemoval?.message}
        detail={pendingRemoval?.detail}
        confirmLabel={pendingRemoval?.confirmLabel}
        onConfirm={runPendingRemoval}
        onCancel={() => setPendingRemoval(null)}
      />
    </div>
  );
}

