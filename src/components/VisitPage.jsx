import React, { useState } from 'react';

const PARKING_SPOTS = [
  {
    name: 'Weld Quay Open Air Car Park',
    tag: 'NEAREST',
    distance: '±0.2 km',
    desc: 'Right opposite the Pengkalan Weld start/finish arch. Arrive before 5:00 AM.',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=Pengkalan+Weld+Car+Park+Penang',
  },
  {
    name: 'Victoria Street Multi-Storey Car Park',
    tag: 'COVERED',
    distance: '±0.4 km',
    desc: 'Multi-level covered parking a 5-minute walk from the race village.',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=Victoria+Street+Car+Park+Penang',
  },
  {
    name: 'Beach Street (Lebuh Pantai) Public Parking',
    tag: 'STREET',
    distance: '±0.5 km',
    desc: 'MBPP street parking bays along the heritage banking district.',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=Beach+Street+George+Town+Penang',
  },
  {
    name: 'Jetty Bus Terminal & Ferry Pier Parking',
    tag: 'TRANSIT HUB',
    distance: '±0.3 km',
    desc: 'Convenient drop-off and public bays next to Raja Tun Uda Ferry Terminal.',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=Raja+Tun+Uda+Ferry+Terminal+Penang',
  },
];

const HOTELS = [
  {
    name: 'Royale Chulan Penang',
    badge: '4-STAR',
    distance: '±0.7 km',
    desc: 'Heritage-style hotel a short walk from Weld Quay.',
    localImg: '/hotels/royale-chulan.jpg',
    image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=900&q=80',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=Royale+Chulan+Penang',
  },
  {
    name: 'The Prestige Hotel Penang',
    badge: 'BOUTIQUE',
    distance: '±1.0 km',
    desc: 'Glasshouse-style hotel in the heart of George Town.',
    localImg: '/hotels/the-prestige.jpg',
    image: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=900&q=80',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=The+Prestige+Hotel+Penang',
  },
  {
    name: 'Eastern & Oriental Hotel',
    badge: '5-STAR',
    distance: '±1.2 km',
    desc: 'Iconic seafront colonial hotel.',
    localImg: '/hotels/eastern-oriental.jpg',
    image: 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=900&q=80',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=Eastern+and+Oriental+Hotel+Penang',
  },
  {
    name: 'Bayview Hotel Georgetown',
    badge: '4-STAR',
    distance: '±1.1 km',
    desc: 'Central stay near Farquhar Street.',
    localImg: '/hotels/bayview-georgetown.jpg',
    image: 'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?auto=format&fit=crop&w=900&q=80',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=Bayview+Hotel+Georgetown+Penang',
  },
  {
    name: 'Seven Terraces',
    badge: 'BOUTIQUE',
    distance: '±1.1 km',
    desc: 'Award-winning Peranakan heritage hotel.',
    localImg: '/hotels/seven-terraces.jpg',
    image: 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=900&q=80',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=Seven+Terraces+Penang',
  },
  {
    name: 'Yeng Keng Hotel',
    badge: 'HERITAGE',
    distance: '±1.2 km',
    desc: 'Restored 19th-century mansion on Chulia Street.',
    localImg: '/hotels/yeng-keng.jpg',
    image: 'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&w=900&q=80',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=Yeng+Keng+Hotel+Penang',
  },
  {
    name: 'Cititel Penang',
    badge: '3-STAR',
    distance: '±1.3 km',
    desc: 'Value option along Penang Road.',
    localImg: '/hotels/cititel-penang.jpg',
    image: 'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=900&q=80',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=Cititel+Penang',
  },
  {
    name: 'The Wembley — A St Giles Hotel',
    badge: '4-STAR',
    distance: '±1.4 km',
    desc: 'Modern rooms near Magazine Road.',
    localImg: '/hotels/the-wembley.jpg',
    image: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=900&q=80',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=The+Wembley+A+St+Giles+Hotel+Penang',
  },
];

export default function VisitPage({ onBackHome }) {
  const [activeTab, setActiveTab] = useState('hotels'); // 'parking' | 'hotels'

  return (
    <section
      className="section"
      style={{
        background: '#faf8f3',
        minHeight: '100vh',
        padding: '40px 0 80px 0',
      }}
    >
      <div className="container" style={{ maxWidth: '1240px', margin: '0 auto', padding: '0 20px' }}>
        {onBackHome && (
          <button
            type="button"
            onClick={onBackHome}
            style={{
              background: 'none',
              border: 'none',
              fontSize: '0.85rem',
              fontWeight: 'bold',
              color: '#555555',
              cursor: 'pointer',
              marginBottom: '20px',
              padding: 0,
            }}
          >
            ← Back to Home
          </button>
        )}

        {/* Tab Switcher */}
        <div
          style={{
            display: 'inline-flex',
            background: '#ffffff',
            padding: '5px',
            borderRadius: '12px',
            border: '1px solid #e6e2d8',
            marginBottom: '30px',
            gap: '6px',
          }}
        >
          <button
            type="button"
            onClick={() => setActiveTab('parking')}
            style={{
              padding: '10px 20px',
              borderRadius: '8px',
              border: 'none',
              fontWeight: '700',
              fontSize: '0.9rem',
              cursor: 'pointer',
              background: activeTab === 'parking' ? '#111827' : 'transparent',
              color: activeTab === 'parking' ? '#ffffff' : '#111827',
            }}
          >
            Parking
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('hotels')}
            style={{
              padding: '10px 20px',
              borderRadius: '8px',
              border: 'none',
              fontWeight: '700',
              fontSize: '0.9rem',
              cursor: 'pointer',
              background: activeTab === 'hotels' ? '#111827' : 'transparent',
              color: activeTab === 'hotels' ? '#ffffff' : '#111827',
            }}
          >
            Nearest Hotels
          </button>
        </div>

        {/* SENARAI HOTEL DENGAN GAMBAR */}
        {activeTab === 'hotels' && (
          <>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(270px, 1fr))',
                gap: '22px',
              }}
            >
              {HOTELS.map((hotel) => (
                <article
                  key={hotel.name}
                  style={{
                    background: '#ffffff',
                    borderRadius: '14px',
                    border: '1px solid #e8e4da',
                    overflow: 'hidden',
                    display: 'flex',
                    flexDirection: 'column',
                    boxShadow: '0 4px 14px rgba(0, 0, 0, 0.03)',
                  }}
                >
                  {/* Bahagian Gambar Hotel */}
                  <div style={{ width: '100%', height: '175px', overflow: 'hidden', background: '#eae6dc', position: 'relative' }}>
                    <img
                      src={hotel.localImg}
                      alt={hotel.name}
                      onError={(e) => {
                        if (e.currentTarget.src !== hotel.image) {
                          e.currentTarget.src = hotel.image;
                        }
                      }}
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                        display: 'block',
                      }}
                    />
                  </div>

                  {/* Kandungan Kad Hotel */}
                  <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', flexGrow: 1 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '10px', marginBottom: '8px' }}>
                      <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: '800', color: '#111827', lineHeight: 1.3 }}>
                        {hotel.name}
                      </h3>
                      <span
                        style={{
                          background: '#f5eedc',
                          color: '#6b5722',
                          fontSize: '0.7rem',
                          fontWeight: '800',
                          padding: '4px 9px',
                          borderRadius: '6px',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {hotel.badge}
                      </span>
                    </div>

                    <div style={{ fontSize: '0.82rem', fontWeight: '700', color: '#111827', marginBottom: '10px' }}>
                      {hotel.distance}
                    </div>

                    <p style={{ fontSize: '0.88rem', color: '#4b5563', lineHeight: 1.5, margin: '0 0 18px 0', flexGrow: 1 }}>
                      {hotel.desc}
                    </p>

                    <div>
                      <a
                        href={hotel.mapUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{
                          display: 'inline-block',
                          padding: '9px 16px',
                          borderRadius: '8px',
                          border: '1px solid #d1d5db',
                          color: '#111827',
                          textDecoration: 'none',
                          fontSize: '0.82rem',
                          fontWeight: '700',
                          background: '#ffffff',
                        }}
                      >
                        Open in Maps ↗
                      </a>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            <p style={{ marginTop: '24px', fontSize: '0.82rem', color: '#6b7280' }}>
              Distances are approximate. Please verify availability.
            </p>
          </>
        )}

        {/* SENARAI PARKING */}
        {activeTab === 'parking' && (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(270px, 1fr))',
              gap: '22px',
            }}
          >
            {PARKING_SPOTS.map((spot) => (
              <article
                key={spot.name}
                style={{
                  background: '#ffffff',
                  borderRadius: '14px',
                  border: '1px solid #e8e4da',
                  padding: '22px',
                  display: 'flex',
                  flexDirection: 'column',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '10px', marginBottom: '8px' }}>
                  <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: '800', color: '#111827' }}>{spot.name}</h3>
                  <span
                    style={{
                      background: '#f5eedc',
                      color: '#6b5722',
                      fontSize: '0.7rem',
                      fontWeight: '800',
                      padding: '4px 9px',
                      borderRadius: '6px',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {spot.tag}
                  </span>
                </div>
                <div style={{ fontSize: '0.82rem', fontWeight: '700', color: '#111827', marginBottom: '10px' }}>{spot.distance}</div>
                <p style={{ fontSize: '0.88rem', color: '#4b5563', lineHeight: 1.5, margin: '0 0 18px 0', flexGrow: 1 }}>
                  {spot.desc}
                </p>
                <div>
                  <a
                    href={spot.mapUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      display: 'inline-block',
                      padding: '9px 16px',
                      borderRadius: '8px',
                      border: '1px solid #d1d5db',
                      color: '#111827',
                      textDecoration: 'none',
                      fontSize: '0.82rem',
                      fontWeight: '700',
                    }}
                  >
                    Open in Maps ↗
                  </a>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
