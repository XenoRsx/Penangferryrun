import React, { useState } from 'react';

export default function MerchandiseSection({ onBackHome }) {
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [addedItem, setAddedItem] = useState('');
  const [activeProduct, setActiveProduct] = useState(null);
  
  // State untuk menyimpan barangan di dalam troli belanja (Shopping Cart)
  const [cart, setCart] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false); // Mengawal paparan laci troli (Cart Drawer)

  // State untuk pilihan atribut produk sebelum dimasukkan ke dalam troli
  const [productStates, setProductStates] = useState({
    tee: { size: 'M', color: 'Yellow', qty: 1 },
    cap: { size: 'Free Size', color: 'Black', qty: 1 },
    keychain: { size: 'One Size', color: 'Gold', qty: 1 },
    bottle: { size: '750ml', color: 'Matte Grey', qty: 1 },
    bag: { size: 'One Size', color: 'Black', qty: 1 },
    hoodie: { size: 'L', color: 'Black', qty: 1 },
  });

  const categories = ['ALL', 'APPAREL', 'HEADWEAR', 'ACCESSORIES'];

  const products = [
    {
      id: 'tee',
      name: 'PENANG FERRY HERITAGE TEE',
      category: 'APPAREL',
      price: 55.00,
      badge: 'OFFICIAL RUN',
      image: '/tshirt5km.jpeg', 
      desc: 'Engineered with professional-grade, sweat-wicking athletic fabric. Features a clean retro Penang Ferry vector graphic across the chest. Built to keep you cool, dry, and focused during long miles.',
      sizes: ['S', 'M', 'L', 'XL', 'XXL'],
      colors: ['Yellow', 'Red']
    },
    {
      id: 'cap',
      name: 'ISLAND COMMUTER CAP',
      category: 'HEADWEAR',
      price: 45.00,
      badge: 'BEST SELLER',
      image: '/merch-cap.png', 
      desc: 'A premium 6-panel adjustable sports hat tailored with structured cotton twill. Features highly-detailed, custom yellow embroidery of the historical Penang double-ended ferry on the center crown.',
      sizes: ['Free Size'],
      colors: ['Black', 'Navy']
    },
    {
      id: 'keychain',
      name: '3D BRASS FERRY KEYCHAIN',
      category: 'ACCESSORIES',
      price: 25.00,
      badge: 'LIMITED EDITION',
      image: '/merch-keychain.png',
      desc: 'A highly collectible, solid antique brass keychain precision-molded to showcase the iconic architecture of Penang\'s ferry. Comes encased in a premium velvet-lined presentation box.',
      sizes: ['One Size'],
      colors: ['Gold']
    },
    {
      id: 'bottle',
      name: 'INSULATED SPORTS BOTTLE',
      category: 'ACCESSORIES',
      price: 65.00,
      badge: 'ESSENTIAL',
      image: '/merch-bottle.png',
      desc: 'Double-walled vacuum insulated professional-grade stainless steel bottle. Finished in iconic Ferry Yellow. Keeps your hydration ice-cold for up to 24 hours or hot for 12 hours.',
      sizes: ['750ml'],
      colors: ['Matte Grey']
    },
    {
      id: 'bag',
      name: 'WATERFRONT WAIST BAG',
      category: 'ACCESSORIES',
      price: 45.00,
      badge: 'EASY CARRY',
      image: '/merch-bag.png',
      desc: 'Ultralight, heavy-duty water-resistant ripstop nylon waist bag. Spacious main compartment designed for rapid transition gear, keys, and runner essentials.',
      sizes: ['One Size'],
      colors: ['Black']
    },
    {
      id: 'hoodie',
      name: 'PREMIUM FLEECE HOODIE',
      category: 'APPAREL',
      price: 110.00,
      badge: 'VIP EXCLUSIVE',
      image: '/merch-hoodie.png', 
      desc: 'Crafted from premium heavyweight combed cotton-fleece for absolute warmth and comfort. Styled with dropped shoulders, custom gold-stitched embroidery of the ferry on center-chest, and ribbed trimmings.',
      sizes: ['S', 'M', 'L', 'XL', 'XXL'],
      colors: ['Black', 'Grey']
    },
  ];

  const updateProductState = (id, key, value) => {
    setProductStates((prev) => ({
      ...prev,
      [id]: { ...prev[id], [key]: value },
    }));
  };

  // Fungsi menambah barang ke dalam troli belanja yang betul-betul berfungsi
  const handleAddToCart = (prod) => {
    const itemState = productStates[prod.id];
    const itemQty = itemState.qty;
    
    setCart((prevCart) => {
      const existingItemIndex = prevCart.findIndex(
        (item) => 
          item.id === prod.id && 
          item.size === itemState.size && 
          item.color === itemState.color
      );

      if (existingItemIndex > -1) {
        // Jika produk dengan saiz & warna yang sama sudah ada, tambahkan kuantiti sahaja
        const newCart = [...prevCart];
        newCart[existingItemIndex].qty += itemQty;
        return newCart;
      } else {
        // Jika produk baharu, masukkan ke dalam senarai troli
        return [
          ...prevCart,
          {
            id: prod.id,
            name: prod.name,
            price: prod.price,
            image: prod.image,
            size: itemState.size,
            color: itemState.color,
            qty: itemQty,
            category: prod.category
          }
        ];
      }
    });

    setAddedItem(`${itemQty}x ${prod.name} successfully added to cart!`);
    setActiveProduct(null);
    // Set semula kuantiti produk kepada 1
    updateProductState(prod.id, 'qty', 1);
    setTimeout(() => setAddedItem(''), 3000);
  };

  // Fungsi mengawal kuantiti barangan terus dari dalam troli
  const updateCartQty = (index, delta) => {
    setCart((prevCart) => {
      const newCart = [...prevCart];
      const newQty = newCart[index].qty + delta;
      if (newQty <= 0) {
        // Jika kuantiti sifar, buang dari troli
        newCart.splice(index, 1);
      } else {
        newCart[index].qty = newQty;
      }
      return newCart;
    });
  };

  const removeFromCart = (index) => {
    setCart((prevCart) => prevCart.filter((_, i) => i !== index));
  };

  // Kira jumlah kuantiti barangan di dalam troli
  const totalCartCount = cart.reduce((total, item) => total + item.qty, 0);

  // Kira jumlah harga keseluruhan
  const totalCartPrice = cart.reduce((total, item) => total + (item.price * item.qty), 0);

  const filteredProducts = selectedCategory === 'ALL'
    ? products
    : products.filter(p => p.category === selectedCategory);

  return (
    <section id="merchandise" className="section" style={{ padding: '40px 0 100px 0', background: '#ffffff', fontFamily: '"Helvetica Neue", Helvetica, Arial, sans-serif', minHeight: '100vh', position: 'relative' }}>
      <div className="container" style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 20px' }}>
        
        {/* Butang Kembali */}
        <div style={{ marginBottom: '30px' }}>
          <button 
            onClick={onBackHome}
            style={{
              background: 'none',
              border: 'none',
              fontSize: '0.9rem',
              fontWeight: 'bold',
              color: '#767676',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              textTransform: 'uppercase',
              letterSpacing: '1px',
              padding: '0'
            }}
            onMouseEnter={(e) => e.currentTarget.style.color = '#111111'}
            onMouseLeave={(e) => e.currentTarget.style.color = '#767676'}
          >
            ← Back to Home
          </button>
        </div>

        {/* Toast Notifikasi Minimalis */}
        {addedItem && (
          <div style={{
            position: 'fixed',
            bottom: '40px',
            right: '40px',
            background: '#111111',
            color: '#ffffff',
            padding: '18px 28px',
            boxShadow: '0 15px 35px rgba(0,0,0,0.15)',
            zIndex: 9999,
            fontSize: '0.8rem',
            letterSpacing: '1px',
            fontWeight: '600',
            textTransform: 'uppercase',
          }}>
            Added to cart: {addedItem}
          </div>
        )}

        {/* Header Seksyen Bersih */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '30px', paddingBottom: '15px' }}>
          <div style={{ textAlign: 'left' }}>
            <span style={{ letterSpacing: '2px', textTransform: 'uppercase', color: '#767676', fontWeight: 'bold', fontSize: '0.75rem' }}>
              PENANG FERRY RUN 2026
            </span>
            <h2 style={{ fontSize: '2.5rem', fontWeight: '800', marginTop: '5px', color: '#111111', letterSpacing: '-1px', textTransform: 'uppercase' }}>
              The Commemorative Collection
            </h2>
          </div>
          
          {/* Butang Bag / Troli Belanja */}
          <div 
            onClick={() => setIsCartOpen(true)} // <-- Buka Laci Troli
            style={{
              display: 'flex',
              alignItems: 'center',
              fontSize: '0.85rem',
              fontWeight: '600',
              gap: '8px',
              color: '#111111',
              letterSpacing: '1px',
              textTransform: 'uppercase',
              cursor: 'pointer',
              border: '1px solid #e5e5e5',
              padding: '8px 16px',
              borderRadius: '20px'
            }}
          >
            <span>CART ({totalCartCount})</span>
            <span style={{ fontSize: '1.1rem' }}>👜</span>
          </div>
        </div>

        {/* Bar Menu Kategori */}
        <div style={{ display: 'flex', gap: '25px', marginBottom: '40px', borderBottom: '1px solid #f1f1f1', paddingBottom: '15px' }}>
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              style={{
                background: 'none',
                border: 'none',
                fontSize: '0.85rem',
                fontWeight: '700',
                color: selectedCategory === cat ? '#111111' : '#767676',
                cursor: 'pointer',
                letterSpacing: '1px',
                paddingBottom: '12px',
                position: 'relative',
                borderBottom: selectedCategory === cat ? '2px solid #111111' : '2px solid transparent',
                transition: 'all 0.2s ease',
              }}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Grid Produk */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '60px 30px' }}>
          {filteredProducts.map((prod) => {
            return (
              <article key={prod.id} style={{ background: '#ffffff', display: 'flex', flexDirection: 'column', height: '100%' }}>
                
                {/* Bingkai Imej */}
                <div 
                  style={{ 
                    aspectRatio: '3/4', 
                    overflow: 'hidden', 
                    background: '#f6f6f6', 
                    cursor: 'pointer',
                    position: 'relative',
                    padding: '20px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxSizing: 'border-box'
                  }}
                  onClick={() => setActiveProduct(prod)}
                >
                  <img 
                    src={prod.image} 
                    alt={prod.name} 
                    style={{ 
                      width: '100%', 
                      height: '100%', 
                      objectFit: 'contain',
                      transition: 'transform 0.4s ease'
                    }} 
                    onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.03)'}
                    onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1.0)'}
                  />
                  <div style={{
                    position: 'absolute',
                    bottom: '0',
                    left: '0',
                    right: '0',
                    background: 'rgba(17,17,17,0.7)',
                    color: '#ffffff',
                    padding: '10px',
                    textAlign: 'center',
                    fontSize: '0.8rem',
                    fontWeight: 'bold',
                    letterSpacing: '1px',
                    opacity: 0,
                    transition: 'opacity 0.2s ease',
                  }}
                  className="quick-view-overlay"
                  onMouseEnter={(e) => e.currentTarget.style.opacity = 1}
                  onMouseLeave={(e) => e.currentTarget.style.opacity = 0}
                  >
                    QUICK VIEW / DETAILS
                  </div>
                  {prod.badge && (
                    <span style={{ position: 'absolute', top: '15px', left: '15px', background: '#111111', color: '#ffffff', fontSize: '0.65rem', fontWeight: 'bold', padding: '5px 10px', letterSpacing: '1px' }}>
                      {prod.badge}
                    </span>
                  )}
                </div>

                {/* Info Produk */}
                <div style={{ padding: '20px 0 0 0', display: 'flex', flexDirection: 'column', flexGrow: 1 }}>
                  <h3 
                    style={{ fontSize: '1.05rem', fontWeight: '700', margin: '0 0 6px 0', color: '#111111', letterSpacing: '0.5px', cursor: 'pointer', lineHeight: '1.3' }}
                    onClick={() => setActiveProduct(prod)}
                  >
                    {prod.name}
                  </h3>
                  
                  <div style={{ fontSize: '0.85rem', color: '#767676', marginBottom: '15px', display: 'block', fontWeight: '500' }}>
                    {prod.category}
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 'auto', paddingTop: '15px', borderTop: '1px solid #f5f5f5' }}>
                    <span style={{ fontSize: '1.1rem', fontWeight: '700', color: '#111111' }}>
                      RM {prod.price.toFixed(2)}
                    </span>
                    <button 
                      type="button" 
                      onClick={() => setActiveProduct(prod)}
                      style={{ 
                        padding: '10px 22px', 
                        borderRadius: '30px', 
                        fontWeight: 'bold',
                        fontSize: '0.8rem',
                        background: '#111111',
                        color: '#ffffff',
                        border: 'none',
                        cursor: 'pointer',
                        transition: 'background 0.2s',
                        textTransform: 'uppercase',
                        letterSpacing: '1.5px'
                      }}
                    >
                      View Details
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* POP-UP DETAIL PRODUK (QUICK VIEW MODAL) */}
        {activeProduct && (
          <div 
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: 'rgba(0, 0, 0, 0.5)',
              backdropFilter: 'blur(3px)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 10000,
              padding: '20px'
            }}
            onClick={() => setActiveProduct(null)}
          >
            <div 
              style={{
                background: '#ffffff',
                width: '100%',
                maxWidth: '850px',
                borderRadius: '0px',
                position: 'relative',
                boxShadow: '0 20px 40px rgba(0, 0, 0, 0.15)',
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))',
                overflow: 'hidden',
                maxHeight: '90vh',
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <button 
                onClick={() => setActiveProduct(null)}
                style={{
                  position: 'absolute',
                  top: '15px',
                  right: '20px',
                  background: 'none',
                  border: 'none',
                  fontSize: '2rem',
                  cursor: 'pointer',
                  zIndex: 10,
                  color: '#111111',
                  fontWeight: '300'
                }}
              >
                &times;
              </button>

              <div style={{ background: '#f6f6f6', padding: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <img 
                  src={activeProduct.image} 
                  alt={activeProduct.name} 
                  style={{ width: '100%', height: 'auto', maxHeight: '400px', objectFit: 'contain' }} 
                />
              </div>

              <div style={{ padding: '40px', display: 'flex', flexDirection: 'column', overflowY: 'auto' }}>
                <span style={{ fontSize: '0.75rem', fontWeight: 'bold', color: '#bfa15f', letterSpacing: '1.5px', textTransform: 'uppercase' }}>
                  {activeProduct.badge || 'MEMORABILIA'}
                </span>
                <h2 style={{ fontSize: '1.6rem', fontWeight: '800', margin: '5px 0 10px 0', color: '#111111', letterSpacing: '-0.5px' }}>
                  {activeProduct.name}
                </h2>
                <div style={{ fontSize: '0.9rem', color: '#767676', marginBottom: '20px', display: 'block', fontWeight: '500' }}>
                  {activeProduct.category}
                </div>

                <span style={{ fontSize: '1.4rem', fontWeight: '700', color: '#111111', marginBottom: '20px' }}>
                  RM {activeProduct.price.toFixed(2)}
                </span>

                <hr style={{ border: '0', borderTop: '1px solid #e5e5e5', margin: '0 0 20px 0' }} />

                <p style={{ color: '#666666', fontSize: '0.85rem', lineHeight: '1.6', marginBottom: '25px' }}>
                  {activeProduct.desc}
                </p>

                {/* Pilihan Warna */}
                {activeProduct.colors.length > 1 && (
                  <div style={{ marginBottom: '20px' }}>
                    <span style={{ fontSize: '0.75rem', fontWeight: 'bold', color: '#111111', display: 'block', marginBottom: '8px' }}>
                      COLOUR: {productStates[activeProduct.id].color.toUpperCase()}
                    </span>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      {activeProduct.colors.map((c) => (
                        <button
                          key={c}
                          onClick={() => updateProductState(activeProduct.id, 'color', c)}
                          style={{
                            padding: '6px 16px',
                            fontSize: '0.75rem',
                            fontWeight: '600',
                            background: productStates[activeProduct.id].color === c ? '#111111' : '#ffffff',
                            color: productStates[activeProduct.id].color === c ? '#ffffff' : '#111111',
                            border: '1px solid #111111',
                            borderRadius: '20px',
                            cursor: 'pointer'
                          }}
                        >
                          {c}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Pilihan Saiz */}
                {activeProduct.sizes.length > 0 && (
                  <div style={{ marginBottom: '25px' }}>
                    <span style={{ fontSize: '0.75rem', fontWeight: 'bold', color: '#111111', display: 'block', marginBottom: '8px' }}>
                      SELECT SIZE
                    </span>
                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                      {activeProduct.sizes.map((s) => (
                        <button
                          key={s}
                          disabled={s === 'Free Size' || s === 'One Size' || s === '750ml'}
                          onClick={() => updateProductState(activeProduct.id, 'size', s)}
                          style={{
                            width: s.length > 3 ? 'auto' : '40px',
                            height: '40px',
                            padding: s.length > 3 ? '0 16px' : '0',
                            fontSize: '0.75rem',
                            fontWeight: 'bold',
                            background: productStates[activeProduct.id].size === s ? '#111111' : '#ffffff',
                            color: productStates[activeProduct.id].size === s ? '#ffffff' : '#111111',
                            border: productStates[activeProduct.id].size === s ? '1px solid #111111' : '1px solid #e5e5e5',
                            borderRadius: '0px',
                            cursor: (s === 'Free Size' || s === 'One Size' || s === '750ml') ? 'default' : 'pointer'
                          }}
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Kuantiti & Tambah Ke Beg */}
                <div style={{ display: 'flex', gap: '15px', alignItems: 'center', marginTop: 'auto' }}>
                  <div style={{ display: 'flex', alignItems: 'center', border: '1px solid #111111', padding: '2px' }}>
                    <button 
                      onClick={() => updateProductState(activeProduct.id, 'qty', Math.max(1, productStates[activeProduct.id].qty - 1))}
                      style={{ width: '32px', height: '32px', background: 'none', border: 'none', fontSize: '1.1rem', cursor: 'pointer' }}
                    >
                      -
                    </button>
                    <span style={{ minWidth: '26px', textAlign: 'center', fontWeight: 'bold', fontSize: '0.9rem' }}>
                      {productStates[activeProduct.id].qty}
                    </span>
                    <button 
                      onClick={() => updateProductState(activeProduct.id, 'qty', productStates[activeProduct.id].qty + 1)}
                      style={{ width: '32px', height: '32px', background: 'none', border: 'none', fontSize: '1.1rem', cursor: 'pointer' }}
                    >
                      +
                    </button>
                  </div>

                  <button 
                    onClick={() => handleAddToCart(activeProduct)}
                    style={{
                      flexGrow: 1,
                      padding: '14px',
                      background: '#111111',
                      color: '#ffffff',
                      border: 'none',
                      fontWeight: 'bold',
                      fontSize: '0.85rem',
                      letterSpacing: '1px',
                      textTransform: 'uppercase',
                      cursor: 'pointer',
                      transition: 'background 0.2s'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.background = '#767676'}
                    onMouseLeave={(e) => e.currentTarget.style.background = '#111111'}
                  >
                    ADD TO CART
                  </button>
                </div>

              </div>
            </div>
          </div>
        )}

        {/* ==================================================== */}
        {/* PREMIUM SHOPPING CART DRAWER (LACI TROLI BELANJA) */}
        {/* ==================================================== */}
        {isCartOpen && (
          <div 
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: 'rgba(0, 0, 0, 0.4)',
              backdropFilter: 'blur(2px)',
              zIndex: 10001,
              display: 'flex',
              justifyContent: 'flex-end',
            }}
            onClick={() => setIsCartOpen(false)} // Tutup laci apabila klik luar
          >
            <div 
              style={{
                width: '100%',
                maxWidth: '420px',
                background: '#ffffff',
                height: '100vh',
                boxShadow: '-10px 0 30px rgba(0,0,0,0.1)',
                display: 'flex',
                flexDirection: 'column',
                padding: '30px',
                boxSizing: 'border-box',
                animation: 'slideLeft 0.3s ease'
              }}
              onClick={(e) => e.stopPropagation()} // Halang tertutup sendiri
            >
              {/* Kepala Laci */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '35px', borderBottom: '1px solid #e5e5e5', paddingBottom: '15px' }}>
                <h3 style={{ fontSize: '1.25rem', fontWeight: '800', margin: 0, letterSpacing: '0.5px' }}>CART  ({totalCartCount})</h3>
                <button 
                  onClick={() => setIsCartOpen(false)}
                  style={{ background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer', color: '#111111' }}
                >
                  &times;
                </button>
              </div>

              {/* Senarai Barangan Dalam Troli (Kawasan Tatal/Scroll) */}
              <div style={{ flexGrow: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '25px', paddingRight: '5px' }}>
                {cart.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '50px 0', color: '#767676' }}>
                    <span style={{ fontSize: '3rem', display: 'block', marginBottom: '15px' }}>👜</span>
                    <p style={{ fontWeight: '600', fontSize: '0.95rem' }}>Your shopping cart is empty.</p>
                  </div>
                ) : (
                  cart.map((item, index) => (
                    <div key={`${item.id}-${item.size}-${item.color}`} style={{ display: 'flex', gap: '15px', borderBottom: '1px solid #f5f5f5', paddingBottom: '20px' }}>
                      {/* Gambar Item */}
                      <div style={{ width: '80px', height: '100px', background: '#f6f6f6', borderRadius: '4px', overflow: 'hidden', padding: '5px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <img src={item.image} alt={item.name} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                      </div>
                      
                      {/* Informasi Item */}
                      <div style={{ flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                          <h4 style={{ fontSize: '0.9rem', fontWeight: 'bold', margin: '0 0 4px 0', color: '#111111', lineHeight: '1.3' }}>{item.name}</h4>
                          <button 
                            onClick={() => removeFromCart(index)}
                            style={{ background: 'none', border: 'none', color: '#767676', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 'bold', textDecoration: 'underline' }}
                          >
                            Remove
                          </button>
                        </div>
                        <span style={{ fontSize: '0.8rem', color: '#767676', marginBottom: '10px' }}>
                          Size: {item.size} / Color: {item.color}
                        </span>
                        
                        {/* Kuantiti & Harga Terperinci */}
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto' }}>
                          {/* Pengawal Kuantiti */}
                          <div style={{ display: 'flex', alignItems: 'center', border: '1px solid #e5e5e5', borderRadius: '4px', padding: '1px' }}>
                            <button 
                              onClick={() => updateCartQty(index, -1)}
                              style={{ width: '24px', height: '24px', background: 'none', border: 'none', fontWeight: 'bold', cursor: 'pointer', fontSize: '0.9rem' }}
                            >
                              -
                            </button>
                            <span style={{ minWidth: '18px', textAlign: 'center', fontSize: '0.8rem', fontWeight: 'bold' }}>{item.qty}</span>
                            <button 
                              onClick={() => updateCartQty(index, 1)}
                              style={{ width: '24px', height: '24px', background: 'none', border: 'none', fontWeight: 'bold', cursor: 'pointer', fontSize: '0.9rem' }}
                            >
                              +
                            </button>
                          </div>
                          
                          {/* Harga Seunit / Jumlah Harga Item */}
                          <span style={{ fontSize: '0.95rem', fontWeight: 'bold', color: '#111111' }}>
                            RM {(item.price * item.qty).toFixed(2)}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Bahagian Bawah Troli (Pengiraan Subtotal & Checkout) */}
              {cart.length > 0 && (
                <div style={{ borderTop: '1px solid #e5e5e5', paddingTop: '25px', marginTop: '20px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px', fontWeight: 'bold', fontSize: '1.05rem', color: '#111111' }}>
                    <span>SUBTOTAL</span>
                    <span>RM {totalCartPrice.toFixed(2)}</span>
                  </div>
                  
                  <p style={{ fontSize: '0.75rem', color: '#767676', lineHeight: '1.4', marginBottom: '20px' }}>
                    SST and shipping rates will be calculated during the final step at checkout.
                  </p>
                  
                  <button 
                    onClick={() => alert('Sistem checkout akan disepadukan bersama bayaran pendaftaran FPX rasmi larian anda!')}
                    style={{
                      width: '100%',
                      padding: '16px',
                      background: '#111111',
                      color: '#ffffff',
                      border: 'none',
                      fontWeight: 'bold',
                      fontSize: '0.85rem',
                      letterSpacing: '1px',
                      textTransform: 'uppercase',
                      cursor: 'pointer',
                      borderRadius: '30px',
                      transition: 'background 0.2s'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.background = '#767676'}
                    onMouseLeave={(e) => e.currentTarget.style.background = '#111111'}
                  >
                    CHECKOUT
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

      </div>
    </section>
  );
}
