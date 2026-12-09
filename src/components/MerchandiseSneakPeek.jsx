import React from 'react';

export default function MerchandiseSneakPeek({ products = [], onExplore }) {
  const items = products.slice(0, 4);

  return (
    <section id="merchandise-preview" className="section section-light">
      <div className="container">
        <div className="section-head section-head-center">
          <div>
            <span className="eyebrow-tag">Official Merchandise</span>
            <h2>Explore Our Merchandise</h2>
          </div>
          <p className="section-sub">Race-day gear and collectibles — wear the heritage.</p>
        </div>

        <div className="merch-preview-grid">
          {items.map((product) => (
            <button
              type="button"
              key={product.id}
              className="merch-preview-card"
              onClick={onExplore}
            >
              <div className="merch-preview-thumb">
                <img src={product.images?.[0]} alt={product.name} loading="lazy" />
                {product.badge && <span className="merch-preview-badge">{product.badge}</span>}
              </div>
              <div className="merch-preview-body">
                <strong>{product.name}</strong>
                <span>RM {Number(product.price).toFixed(2)}</span>
              </div>
            </button>
          ))}
        </div>

        <div className="merch-preview-cta">
          <button type="button" className="btn btn-primary" onClick={onExplore}>
            View All Merchandise
          </button>
        </div>
      </div>
    </section>
  );
}
