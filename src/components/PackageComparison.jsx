import React from 'react';
import { PACKAGE_COMPARISON, RUNNER_PACKAGES, ADD_ON_ITEMS } from '../data/eventData';

function renderCell(value) {
  if (value === true) return <span className="cmp-check" aria-label="Included">✓</span>;
  if (value === false || value == null) return <span className="cmp-dash" aria-label="Not included">—</span>;
  return <span className="cmp-text">{value}</span>;
}

export default function PackageComparison({ onSelectPackage }) {
  return (
    <div className="comparison-block">
      <div className="comparison-head">
        <span className="eyebrow-tag">Side-by-Side Comparison</span>
        <h3>Compare All 2027 Runner Packages</h3>
        <p>Every inclusion, side by side.</p>
      </div>

      <div className="comparison-scroll">
        <table className="comparison-table">
          <thead>
            <tr>
              <th scope="col" className="cmp-feature-col">
                Included Items
              </th>
              {PACKAGE_COMPARISON.columns.map((col) => (
                <th key={col.id} scope="col" className={`cmp-col cmp-col-${col.id}`}>
                  <span className="cmp-name">{col.name}</span>
                  <span className="cmp-note">{col.note}</span>
                  <span className="cmp-price">{col.priceLine}</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {PACKAGE_COMPARISON.rows.map((row) => (
              <tr key={row.label}>
                <th scope="row" className="cmp-feature-col">
                  {row.label}
                </th>
                {PACKAGE_COMPARISON.columns.map((col) => (
                  <td key={col.id} className={`cmp-col cmp-col-${col.id}`}>
                    {renderCell(row[col.id])}
                  </td>
                ))}
              </tr>
            ))}
            <tr className="cmp-cta-row">
              <th scope="row" className="cmp-feature-col">
                Register
              </th>
              {RUNNER_PACKAGES.map((pkg) => (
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

      <div className="addon-block">
        <div className="addon-head">
          <div>
            <span className="eyebrow-tag">Optional Extras</span>
            <h4>Add-On Merchandise</h4>
          </div>
          <span className="addon-note">Free woven bag with any add-on purchase</span>
        </div>
        <div className="addon-grid">
          {ADD_ON_ITEMS.map((item) => (
            <div key={item.id} className="addon-item">
              <span>{item.name}</span>
              <strong>RM {item.price.toFixed(2)}</strong>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
