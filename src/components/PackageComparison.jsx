import React, { useMemo } from 'react';
import { RUNNER_PACKAGES, ADD_ON_ITEMS } from '../data/eventData';

function renderCell(value) {
  if (value === true) return <span className="cmp-check" aria-label="Included">✓</span>;
  if (value === false || value == null) return <span className="cmp-dash" aria-label="Not included">—</span>;
  return <span className="cmp-text">{value}</span>;
}

const priceLineFor = (pkg) => {
  if (!pkg) return '';
  if (typeof pkg.fixedPrice === 'number') return `RM ${pkg.fixedPrice} · 6 KM + 12 KM`;
  const six = pkg.prices?.['6KM'];
  const twelve = pkg.prices?.['12KM'];
  return `6 KM RM ${six ?? '—'} · 12 KM RM ${twelve ?? '—'}`;
};

export default function PackageComparison({
  packages = RUNNER_PACKAGES,
  addOns = ADD_ON_ITEMS,
  onSelectPackage,
}) {
  const columns = useMemo(
    () =>
      packages.map((pkg) => ({
        id: pkg.id,
        name: pkg.name,
        note: pkg.badge || '',
        priceLine: priceLineFor(pkg),
      })),
    [packages]
  );

  /* Baris perbandingan diterbitkan daripada inclusions setiap pakej,
     jadi bila admin edit inclusions, jadual comparison ikut berubah. */
  const rows = useMemo(() => {
    const labels = [];
    packages.forEach((pkg) => {
      (pkg.inclusions || []).forEach((item) => {
        if (!labels.includes(item)) labels.push(item);
      });
    });
    return labels.map((label) => ({
      label,
      included: packages.map((pkg) => (pkg.inclusions || []).includes(label)),
    }));
  }, [packages]);

  return (
    <div className="comparison-block">
      <div className="comparison-head">
        <span className="eyebrow-tag">Side-by-Side Comparison</span>
        <h3>Compare All Runner Packages</h3>
        <p>Every inclusion, side by side.</p>
      </div>

      <div className="comparison-scroll">
        <table className="comparison-table">
          <thead>
            <tr>
              <th scope="col" className="cmp-feature-col">
                Included Items
              </th>
              {columns.map((col) => (
                <th key={col.id} scope="col" className={`cmp-col cmp-col-${col.id}`}>
                  <span className="cmp-name">{col.name}</span>
                  <span className="cmp-note">{col.note}</span>
                  <span className="cmp-price">{col.priceLine}</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.label}>
                <th scope="row" className="cmp-feature-col">
                  {row.label}
                </th>
                {columns.map((col, index) => (
                  <td key={col.id} className={`cmp-col cmp-col-${col.id}`}>
                    {renderCell(row.included[index])}
                  </td>
                ))}
              </tr>
            ))}
            <tr className="cmp-cta-row">
              <th scope="row" className="cmp-feature-col">
                Register
              </th>
              {packages.map((pkg) => (
                <td key={pkg.id} className={`cmp-col cmp-col-${pkg.id}`}>
                  <button
                    type="button"
                    className="btn btn-outline-dark btn-sm btn-full"
                    onClick={() => onSelectPackage && onSelectPackage(pkg.id)}
                  >
                    Choose
                  </button>
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>

      {/* Mobile: kad per pakej — semua ciri kelihatan tanpa skrol mendatar */}
      <div className="cmp-mobile">
        {packages.map((pkg, index) => (
          <article key={pkg.id} className={`cmp-mobile-card cmp-mobile-${pkg.id}`}>
            <div className="cmp-mobile-head">
              <span className="cmp-name">{pkg.name}</span>
              {pkg.badge && <span className="cmp-note">{pkg.badge}</span>}
              <span className="cmp-price">{priceLineFor(pkg)}</span>
            </div>
            <ul className="cmp-mobile-list">
              {[...rows]
                .sort((a, b) => Number(b.included[index]) - Number(a.included[index]))
                .map((row) => (
                  <li key={row.label} className={row.included[index] ? 'is-in' : 'is-out'}>
                    <span className="cmp-mobile-feature">{row.label}</span>
                    <span className="cmp-mobile-value">{renderCell(row.included[index])}</span>
                  </li>
                ))}
            </ul>
            <button
              type="button"
              className="btn btn-outline-dark btn-sm btn-full"
              onClick={() => onSelectPackage && onSelectPackage(pkg.id)}
            >
              Choose {pkg.name}
            </button>
          </article>
        ))}
      </div>

      <div className="addon-block">
        <div className="addon-head">
          <div>
            <span className="eyebrow-tag">Optional Extras</span>
            <h4>Add-On Merchandise</h4>
          </div>
          <span className="addon-note">Free woven bag with any add-on purchase</span>
        </div>
        <div className="addon-grid">
          {addOns.map((item) => (
            <div key={item.id} className="addon-item">
              <span>{item.name}</span>
              <strong>RM {Number(item.price || 0).toFixed(2)}</strong>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

