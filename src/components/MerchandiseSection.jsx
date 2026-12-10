import React, { useState, useEffect } from 'react';
import FpxMockupPage from './FpxMockupPage';
import { DEFAULT_MERCH_PRODUCTS } from '../data/merchData';
import { saveJSON, CHECKOUT_KEYS } from '../data/siteStore';

const SST_RATE = 0.06;
const SHIPPING_FEE = 10;
const round2 = (n) => Math.round(n * 100) / 100;

const pad2 = (n) => String(n).padStart(2, '0');
const formatTimestamp = (d) =>
  `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())} ${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
const genOrderRef = (prefix) => `${prefix}-${Date.now().toString().slice(-6)}`;
const genFpxTxnId = () => `FPX${Date.now().toString().slice(-8)}`;

export default function MerchandiseSection({
  onBackHome,
  onOrderPaid,
  products: productProp = DEFAULT_MERCH_PRODUCTS,
}) {
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [addedItem, setAddedItem] = useState('');
  const [activeProduct, setActiveProduct] = useState(null);
  const [activeImgIndex, setActiveImgIndex] = useState(0);
  const [zoomImage, setZoomImage] = useState(null);
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);
  const [isPaying, setIsPaying] = useState(false);

  // State untuk Shopping Cart
  const [cart, setCart] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  // Aliran Checkout & Pembayaran
  const [checkoutStep, setCheckoutStep] = useState('shop'); // 'shop' | 'billing' | 'fpx' | 'success'
  const [billingDetails, setBillingDetails] = useState({
    fullName: '',
    email: '',
    phone: '',
    address: '',
  });
  const [order, setOrder] = useState(null);
  const [paymentReceipt, setPaymentReceipt] = useState(null);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth <= 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const categories = ['ALL', 'APPAREL', 'HEADWEAR', 'ACCESSORIES'];

  const fallbackProducts = [
    {
      id: 'tee',
      name: 'PENANG FERRY HERITAGE TEE',
      category: 'APPAREL',
      price: 55.0,
      badge: 'OFFICIAL RUN',
      images: ['/tshirt5km.jpeg', '/size5km.png'],
      desc: 'Sweat-wicking athletic tee with a retro Penang Ferry graphic.',
      sizes: ['S', 'M', 'L', 'XL', 'XXL'],
      colors: ['Yellow', 'Red'],
    },
    {
      id: 'cap',
      name: 'ISLAND COMMUTER CAP',
      category: 'HEADWEAR',
      price: 45.0,
      badge: 'BEST SELLER',
      images: ['/merch-cap.png'],
      desc: 'Adjustable cotton-twill cap with an embroidered ferry crest.',
      sizes: ['Free Size'],
      colors: ['Black', 'Navy'],
    },
    {
      id: 'keychain',
      name: '3D BRASS FERRY KEYCHAIN',
      category: 'ACCESSORIES',
      price: 25.0,
      badge: 'LIMITED EDITION',
      images: ['/merch-keychain.png'],
      desc: 'Solid brass ferry keychain in a velvet gift box.',
      sizes: ['One Size'],
      colors: ['Gold'],
    },
    {
      id: 'bottle',
      name: 'INSULATED SPORTS BOTTLE',
      category: 'ACCESSORIES',
      price: 65.0,
      badge: 'ESSENTIAL',
      images: ['/merch-bottle.png'],
      desc: 'Double-walled insulated bottle — 24h cold, 12h hot.',
      sizes: ['750ml'],
      colors: ['Matte Grey'],
    },
    {
      id: 'bag',
      name: 'WATERFRONT WAIST BAG',
      category: 'ACCESSORIES',
      price: 45.0,
      badge: 'EASY CARRY',
      images: ['/merch-bag.png'],
      desc: 'Lightweight, water-resistant waist bag for run essentials.',
      sizes: ['One Size'],
      colors: ['Black'],
    },
    {
      id: 'hoodie',
      name: 'PREMIUM FLEECE HOODIE',
      category: 'APPAREL',
      price: 110.0,
      badge: 'VIP EXCLUSIVE',
      images: [
        '/merch-hoodie-folded.png',
        '/merch-hoodie-front.png',
        '/merch-hoodie-back.png',
        '/size10km.png',
      ],
      desc: 'Heavyweight fleece hoodie with gold ferry embroidery.',
      sizes: ['S', 'M', 'L', 'XL', 'XXL'],
      colors: ['Black', 'Grey'],
    },
  ];

  const products = productProp && productProp.length ? productProp : fallbackProducts;

  const [productStates, setProductStates] = useState(() =>
    Object.fromEntries(
      products.map((p) => [
        p.id,
        {
          size: p.sizes?.[0] || 'One Size',
          color: p.colors?.[0] || 'Standard',
          qty: 1,
        },
      ])
    )
  );

  const updateProductState = (id, key, value) => {
    setProductStates((prev) => ({
      ...prev,
      [id]: { ...prev[id], [key]: value },
    }));
  };

  const cartQtyFor = (id) => cart.filter((i) => i.id === id).reduce((s, i) => s + i.qty, 0);
  const stockFor = (id) => {
    const p = products.find((x) => x.id === id);
    return typeof p?.stock === 'number' ? p.stock : Infinity;
  };
  const availableFor = (id) => Math.max(0, stockFor(id) - cartQtyFor(id));

  const handleOpenProduct = (prod) => {
    setProductStates((prev) =>
      prev[prod.id]
        ? prev
        : {
            ...prev,
            [prod.id]: {
              size: prod.sizes?.[0] || 'One Size',
              color: prod.colors?.[0] || 'Standard',
              qty: 1,
            },
          }
    );
    setActiveProduct(prod);
    setActiveImgIndex(0);
  };

  const handleAddToCart = (prod) => {
    const itemState = productStates[prod.id] || {
      size: prod.sizes?.[0] || 'One Size',
      color: prod.colors?.[0] || 'Standard',
      qty: 1,
    };
    const available = availableFor(prod.id);
    if (available <= 0) {
      setAddedItem(`${prod.name} is sold out.`);
      setTimeout(() => setAddedItem(''), 3000);
      return;
    }
    const itemQty = Math.min(itemState.qty, available);

    setCart((prevCart) => {
      const existingItemIndex = prevCart.findIndex(
        (item) =>
          item.id === prod.id &&
          item.size === itemState.size &&
          item.color === itemState.color
      );
      if (existingItemIndex > -1) {
        return prevCart.map((item, i) =>
          i === existingItemIndex ? { ...item, qty: item.qty + itemQty } : item
        );
      } else {
        return [
          ...prevCart,
          {
            id: prod.id,
            name: prod.name,
            price: prod.price,
            image: prod.images[0],
            size: itemState.size,
            color: itemState.color,
            qty: itemQty,
            category: prod.category,
          },
        ];
      }
    });

    setAddedItem(`${itemQty}x ${prod.name} added to bag!`);
    setActiveProduct(null);
    updateProductState(prod.id, 'qty', 1);
    setTimeout(() => setAddedItem(''), 3000);
  };

  const updateCartQty = (index, delta) => {
    setCart((prevCart) =>
      prevCart
        .map((item, i) => {
          if (i !== index) return item;
          if (delta > 0) {
            const stock = stockFor(item.id);
            const inCart = prevCart
              .filter((x) => x.id === item.id)
              .reduce((s, x) => s + x.qty, 0);
            if (inCart >= stock) return item;
          }
          return { ...item, qty: item.qty + delta };
        })
        .filter((item) => item.qty > 0)
    );
  };

  const removeFromCart = (index) => {
    setCart((prevCart) => prevCart.filter((_, i) => i !== index));
  };

  const totalCartCount = cart.reduce((total, item) => total + item.qty, 0);
  const totalCartPrice = cart.reduce((total, item) => total + item.price * item.qty, 0);

  // Kira anggaran penuh untuk paparan di borang Billing
  const currentSubtotal = round2(totalCartPrice);
  const currentTax = round2(currentSubtotal * SST_RATE);
  const currentShipping = cart.length > 0 ? SHIPPING_FEE : 0;
  const currentGrandTotal = round2(currentSubtotal + currentTax + currentShipping);

  // Billing → Stripe Checkout (fallback ke FPX mockup jika backend tiada)
  const handleBillingSubmit = async (e) => {
    e.preventDefault();
    if (
      !billingDetails.fullName ||
      !billingDetails.email ||
      !billingDetails.phone ||
      !billingDetails.address
    ) {
      alert('Sila lengkapkan semua butiran maklumat penghantaran.');
      return;
    }

    const orderRef = genOrderRef('MRC');
    const subtotal = round2(totalCartPrice);
    const tax = round2(subtotal * SST_RATE);
    const shipping = SHIPPING_FEE;
    const total = round2(subtotal + tax + shipping);
    const orderDraft = {
      orderRef,
      items: cart.map((item) => ({ ...item })),
      subtotal,
      tax,
      shipping,
      total,
      billing: { ...billingDetails },
    };

    setIsPaying(true);
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:3000'}/api/create-checkout-session`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderId: orderRef,
          email: billingDetails.email,
          amountRM: total,
          itemName: `Merchandise (${orderRef})`,
        }),
      });
      const data = await res.json();
      if (data.url) {
        saveJSON(CHECKOUT_KEYS.merch, orderDraft);
        window.location.assign(data.url);
        return;
      }
    } catch {
      // Stripe backend unavailable → FPX mockup fallback
    }
    setIsPaying(false);
    setOrder(orderDraft);
    setCheckoutStep('fpx');
  };

  // Dipanggil oleh FpxMockupPage jika masih digunakan
  const handleCompletePayment = (bank) => {
    const fpxTxnId = genFpxTxnId();
    const receiptNo = genOrderRef('TXN-MERCH');
    const now = new Date();

    if (onOrderPaid) {
      onOrderPaid({
        orderRef: order.orderRef,
        receiptNo,
        fpxTxnId,
        paidAt: formatTimestamp(now),
        bank: bank.name,
        items: order.items.map((item) => ({
          id: item.id,
          name: item.name,
          category: item.category,
          size: item.size,
          color: item.color,
          qty: item.qty,
          price: item.price,
        })),
        subtotal: order.subtotal,
        tax: order.tax,
        shipping: order.shipping,
        total: order.total,
        billing: { ...order.billing },
        shipped: false,
      });
    }

    setPaymentReceipt({
      receiptNo,
      orderRef: order.orderRef,
      fpxTxnId,
      date: now.toLocaleString(),
      items: order.items,
      subtotal: order.subtotal,
      tax: order.tax,
      shipping: order.shipping,
      total: order.total,
      bank: bank.name,
      billing: order.billing,
    });
    setCart([]);

    const itemCount = order.items.reduce((sum, item) => sum + item.qty, 0);
    return {
      fpxTxnId,
      bankName: bank.name,
      amount: order.total,
      rows: [
        { label: 'Order Reference', value: order.orderRef, highlight: true },
        { label: 'Buyer Name', value: order.billing.fullName },
        { label: 'Items', value: `${itemCount} item${itemCount > 1 ? 's' : ''}` },
      ],
    };
  };

  const filteredProducts =
    selectedCategory === 'ALL'
      ? products
      : products.filter((p) => p.category === selectedCategory);

  if (checkoutStep === 'fpx' && order) {
    return (
      <FpxMockupPage
        orderRef={order.orderRef}
        amount={order.total}
        merchantName="Penang Ferry Museum"
        paymentFor="Penang Ferry International Run Merchandise"
        summaryRows={[
          ...order.items.map((item) => ({
            label: `${item.name} (${item.size} / ${item.color}) × ${item.qty}`,
            value: `RM ${(item.price * item.qty).toFixed(2)}`,
          })),
          { label: 'Subtotal', value: `RM ${order.subtotal.toFixed(2)}` },
          { label: 'SST (6%)', value: `RM ${order.tax.toFixed(2)}` },
          { label: 'Shipping & Delivery', value: `RM ${order.shipping.toFixed(2)}` },
          { label: 'Buyer', value: order.billing.fullName },
          { label: 'Buyer Email', value: order.billing.email },
        ]}
        cancelLabel="Cancel & Back to Billing"
        doneLabel="View Order Receipt"
        onCancel={() => setCheckoutStep('billing')}
        onCompletePayment={handleCompletePayment}
        onDone={() => setCheckoutStep('success')}
      />
    );
  }

  return (
    <section
      id="merchandise"
      className="section"
      style={{
        padding: isMobile ? '20px 0 60px 0' : '40px 0 100px 0',
        background: '#ffffff',
        fontFamily: '"Helvetica Neue", Helvetica, Arial, sans-serif',
        minHeight: '100vh',
        position: 'relative',
      }}
    >
      <div className="container" style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 20px' }}>
        {/* Butang Kembali (Hanya dipaparkan di fasa membeli-belah) */}
        {checkoutStep === 'shop' && (
          <div style={{ marginBottom: '20px' }}>
            <button
              onClick={onBackHome}
              style={{
                background: 'none',
                border: 'none',
                fontSize: '0.85rem',
                fontWeight: 'bold',
                color: '#767676',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                textTransform: 'uppercase',
                letterSpacing: '1px',
                padding: '0',
              }}
            >
              ← Back to Home
            </button>
          </div>
        )}

        {/* Toast Notifikasi Tambah Bag */}
        {addedItem && (
          <div
            style={{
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
            }}
          >
            {addedItem}
          </div>
        )}

        {/* ============================================== */}
        {/* FASA 1: HALAMAN UTAMA MERCHANDISE SHOPPING */}
        {/* ============================================== */}
        {checkoutStep === 'shop' && (
          <>
            {/* Header Seksyen */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: isMobile ? 'flex-start' : 'flex-end',
                flexDirection: isMobile ? 'column' : 'row',
                gap: '15px',
                marginBottom: '30px',
                paddingBottom: '15px',
              }}
            >
              <div style={{ textAlign: 'left' }}>
                <span
                  style={{
                    letterSpacing: '2px',
                    textTransform: 'uppercase',
                    color: '#767676',
                    fontWeight: 'bold',
                    fontSize: '0.75rem',
                  }}
                >
                  PENANG FERRY INTERNATIONAL RUN 2026
                </span>
                <h2
                  style={{
                    fontSize: isMobile ? '1.8rem' : '2.5rem',
                    fontWeight: '800',
                    marginTop: '5px',
                    color: '#111111',
                    letterSpacing: '-0.5px',
                    textTransform: 'uppercase',
                  }}
                >
                  The Commemorative Collection
                </h2>
              </div>

              {/* Bag Counter */}
              <div
                onClick={() => setIsCartOpen(true)}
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
                  borderRadius: '20px',
                  width: isMobile ? '100%' : 'auto',
                  justifyContent: 'center',
                  boxSizing: 'border-box',
                }}
              >
                <span>Bag ({totalCartCount})</span>
                <span style={{ fontSize: '1.1rem' }}>👜</span>
              </div>
            </div>

            {/* Bar Menu Kategori */}
            <div
              style={{
                display: 'flex',
                gap: isMobile ? '15px' : '25px',
                marginBottom: '30px',
                borderBottom: '1px solid #f1f1f1',
                paddingBottom: '15px',
                overflowX: 'auto',
                width: '100%',
              }}
            >
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  style={{
                    background: 'none',
                    border: 'none',
                    fontSize: '0.8rem',
                    fontWeight: '700',
                    color: selectedCategory === cat ? '#111111' : '#767676',
                    cursor: 'pointer',
                    letterSpacing: '1px',
                    paddingBottom: '10px',
                    whiteSpace: 'nowrap',
                    borderBottom:
                      selectedCategory === cat ? '2px solid #111111' : '2px solid transparent',
                  }}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Grid Produk */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: isMobile ? '1fr' : 'repeat(auto-fill, minmax(320px, 1fr))',
                gap: '40px 20px',
              }}
            >
              {filteredProducts.map((prod) => {
                return (
                  <article
                    key={prod.id}
                    style={{
                      background: '#ffffff',
                      display: 'flex',
                      flexDirection: 'column',
                      height: '100%',
                    }}
                  >
                    <div
                      style={{
                        aspectRatio: '3/4',
                        overflow: 'hidden',
                        background: '#f6f6f6',
                        cursor: 'pointer',
                        position: 'relative',
                        padding: '15px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        boxSizing: 'border-box',
                      }}
                      onClick={() => handleOpenProduct(prod)}
                    >
                      <img
                        src={prod.images[0]}
                        alt={prod.name}
                        style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                      />
                    </div>

                    <div
                      style={{
                        padding: '15px 0 0 0',
                        display: 'flex',
                        flexDirection: 'column',
                        flexGrow: 1,
                      }}
                    >
                      <h3
                        style={{
                          fontSize: '1rem',
                          fontWeight: '700',
                          margin: '0 0 4px 0',
                          color: '#111111',
                          cursor: 'pointer',
                        }}
                        onClick={() => handleOpenProduct(prod)}
                      >
                        {prod.name}
                      </h3>
                      <div
                        style={{
                          fontSize: '0.8rem',
                          color: '#767676',
                          marginBottom: '5px',
                          display: 'block',
                          fontWeight: '500',
                        }}
                      >
                        {prod.category}
                      </div>
                      <div
                        style={{
                          fontSize: '0.75rem',
                          fontWeight: '700',
                          marginBottom: '12px',
                          color:
                            typeof prod.stock === 'number' && prod.stock <= 0
                              ? '#B3261E'
                              : '#2E7D32',
                        }}
                      >
                        {typeof prod.stock === 'number'
                          ? prod.stock > 0
                            ? `In stock: ${prod.stock}`
                            : 'Sold out'
                          : 'In stock'}
                      </div>

                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          marginTop: 'auto',
                          paddingTop: '10px',
                          borderTop: '1px solid #f5f5f5',
                        }}
                      >
                        <span style={{ fontSize: '1.05rem', fontWeight: '700', color: '#111111' }}>
                          RM {prod.price.toFixed(2)}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleOpenProduct(prod)}
                          style={{
                            padding: '8px 18px',
                            borderRadius: '30px',
                            fontWeight: 'bold',
                            fontSize: '0.75rem',
                            background: '#111111',
                            color: '#ffffff',
                            border: 'none',
                            cursor: 'pointer',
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
          </>
        )}

        {/* ============================================== */}
        {/* FASA 2: ISI MAKLUMAT PENGHANTARAN / BILLING */}
        {/* ============================================== */}
        {checkoutStep === 'billing' && (
          <div
            style={{
              maxWidth: '600px',
              margin: '40px auto',
              background: '#ffffff',
              border: '1px solid #e5e5e5',
              padding: isMobile ? '20px' : '40px',
              boxSizing: 'border-box',
            }}
          >
            <h3
              style={{
                fontSize: '1.5rem',
                fontWeight: '800',
                marginBottom: '20px',
                letterSpacing: '-0.5px',
              }}
            >
              SHIPPING &amp; BILLING INFO
            </h3>

            <form
              onSubmit={handleBillingSubmit}
              style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}
            >
              <div>
                <label
                  style={{
                    fontSize: '0.75rem',
                    fontWeight: 'bold',
                    display: 'block',
                    marginBottom: '6px',
                  }}
                >
                  FULL NAME
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Muhammad Haikal"
                  value={billingDetails.fullName}
                  onChange={(e) =>
                    setBillingDetails({ ...billingDetails, fullName: e.target.value })
                  }
                  style={{
                    width: '100%',
                    padding: '12px',
                    border: '1px solid #e5e5e5',
                    boxSizing: 'border-box',
                    outline: 'none',
                  }}
                />
              </div>

              <div>
                <label
                  style={{
                    fontSize: '0.75rem',
                    fontWeight: 'bold',
                    display: 'block',
                    marginBottom: '6px',
                  }}
                >
                  EMAIL ADDRESS
                </label>
                <input
                  type="email"
                  required
                  placeholder="e.g. haikal@gmail.com"
                  value={billingDetails.email}
                  onChange={(e) =>
                    setBillingDetails({ ...billingDetails, email: e.target.value })
                  }
                  style={{
                    width: '100%',
                    padding: '12px',
                    border: '1px solid #e5e5e5',
                    boxSizing: 'border-box',
                    outline: 'none',
                  }}
                />
              </div>

              <div>
                <label
                  style={{
                    fontSize: '0.75rem',
                    fontWeight: 'bold',
                    display: 'block',
                    marginBottom: '6px',
                  }}
                >
                  PHONE NUMBER
                </label>
                <input
                  type="tel"
                  required
                  placeholder="e.g. +60123456789"
                  value={billingDetails.phone}
                  onChange={(e) =>
                    setBillingDetails({ ...billingDetails, phone: e.target.value })
                  }
                  style={{
                    width: '100%',
                    padding: '12px',
                    border: '1px solid #e5e5e5',
                    boxSizing: 'border-box',
                    outline: 'none',
                  }}
                />
              </div>

              <div>
                <label
                  style={{
                    fontSize: '0.75rem',
                    fontWeight: 'bold',
                    display: 'block',
                    marginBottom: '6px',
                  }}
                >
                  SHIPPING ADDRESS
                </label>
                <textarea
                  required
                  rows="3"
                  placeholder="Enter full physical address for postage"
                  value={billingDetails.address}
                  onChange={(e) =>
                    setBillingDetails({ ...billingDetails, address: e.target.value })
                  }
                  style={{
                    width: '100%',
                    padding: '12px',
                    border: '1px solid #e5e5e5',
                    boxSizing: 'border-box',
                    outline: 'none',
                    resize: 'vertical',
                    fontFamily: 'inherit',
                  }}
                />
              </div>

              {/* Ringkasan Harga Sebelum ke FPX */}
              <div
                style={{
                  background: '#f9f9f9',
                  padding: '15px',
                  border: '1px solid #eeeeee',
                  fontSize: '0.85rem',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '6px',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Subtotal</span>
                  <span>RM {currentSubtotal.toFixed(2)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>SST (6%)</span>
                  <span>RM {currentTax.toFixed(2)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Shipping Fee</span>
                  <span>RM {currentShipping.toFixed(2)}</span>
                </div>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontWeight: 'bold',
                    fontSize: '1rem',
                    borderTop: '1px solid #e5e5e5',
                    paddingTop: '8px',
                    marginTop: '4px',
                  }}
                >
                  <span>Total Payable</span>
                  <span>RM {currentGrandTotal.toFixed(2)}</span>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '15px', marginTop: '10px' }}>
                <button
                  type="button"
                  onClick={() => setCheckoutStep('shop')}
                  disabled={isPaying}
                  style={{
                    width: '40%',
                    padding: '14px',
                    background: '#f5f5f5',
                    color: '#111111',
                    border: 'none',
                    fontWeight: 'bold',
                    cursor: 'pointer',
                  }}
                >
                  Back to Bag
                </button>
                <button
                  type="submit"
                  disabled={isPaying}
                  style={{
                    width: '60%',
                    padding: '14px',
                    background: '#111111',
                    color: '#ffffff',
                    border: 'none',
                    fontWeight: 'bold',
                    cursor: isPaying ? 'not-allowed' : 'pointer',
                    opacity: isPaying ? 0.7 : 1,
                  }}
                >
                  {isPaying
                    ? 'Connecting to Stripe...'
                    : `Pay with Card / FPX (RM ${currentGrandTotal.toFixed(2)})`}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* ============================================== */}
        {/* FASA 4: RESIT RASMI BAYARAN BERJAYA (SUCCESS / RECEIPT) */}
        {/* ============================================== */}
        {checkoutStep === 'success' && paymentReceipt && (
          <div
            style={{
              maxWidth: '600px',
              margin: '40px auto',
              background: '#ffffff',
              border: '1px solid #e5e5e5',
              boxShadow: '0 10px 30px rgba(0,0,0,0.05)',
              boxSizing: 'border-box',
            }}
          >
            <div style={{ background: '#2e7d32', color: '#ffffff', padding: '30px', textAlign: 'center' }}>
              <span style={{ fontSize: '3rem', display: 'block', marginBottom: '10px' }}>✅</span>
              <h3 style={{ margin: '0 0 5px 0', fontSize: '1.5rem', fontWeight: '800' }}>
                PAYMENT SUCCESSFUL!
              </h3>
              <p style={{ margin: 0, opacity: 0.9, fontSize: '0.85rem' }}>
                Thank you for purchasing the Penang Ferry International Run 2026 Memorabilia.
              </p>
            </div>

            <div style={{ padding: isMobile ? '20px' : '40px' }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  borderBottom: '1px dashed #e5e5e5',
                  paddingBottom: '15px',
                  marginBottom: '20px',
                  fontSize: '0.8rem',
                  color: '#767676',
                }}
              >
                <div>
                  <p style={{ margin: '0 0 4px 0' }}>
                    Receipt No: <strong>{paymentReceipt.receiptNo}</strong>
                  </p>
                  <p style={{ margin: '0 0 4px 0' }}>
                    Order Ref: <strong>{paymentReceipt.orderRef}</strong>
                  </p>
                  <p style={{ margin: 0 }}>Date: {paymentReceipt.date}</p>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <p style={{ margin: '0 0 4px 0' }}>
                    Payment Mode: <strong>FPX ({paymentReceipt.bank})</strong>
                  </p>
                  <p style={{ margin: '0 0 4px 0' }}>
                    FPX Ref: <strong>{paymentReceipt.fpxTxnId}</strong>
                  </p>
                  <p style={{ margin: 0 }}>Merchant: Rakyat Digital</p>
                </div>
              </div>

              <div style={{ marginBottom: '25px', fontSize: '0.85rem' }}>
                <h5
                  style={{
                    margin: '0 0 8px 0',
                    fontWeight: 'bold',
                    textTransform: 'uppercase',
                    color: '#111111',
                  }}
                >
                  Shipping Details:
                </h5>
                <p style={{ margin: '0 0 4px 0' }}>
                  <strong>Name:</strong> {paymentReceipt.billing.fullName}
                </p>
                <p style={{ margin: '0 0 4px 0' }}>
                  <strong>Phone:</strong> {paymentReceipt.billing.phone}
                </p>
                <p style={{ margin: '0 0 4px 0' }}>
                  <strong>Email:</strong> {paymentReceipt.billing.email}
                </p>
                <p style={{ margin: 0 }}>
                  <strong>Address:</strong> {paymentReceipt.billing.address}
                </p>
              </div>

              <h5
                style={{
                  margin: '0 0 10px 0',
                  fontWeight: 'bold',
                  textTransform: 'uppercase',
                  color: '#111111',
                  fontSize: '0.85rem',
                }}
              >
                Order Summary:
              </h5>
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '12px',
                  borderBottom: '1px solid #e5e5e5',
                  paddingBottom: '15px',
                  marginBottom: '15px',
                }}
              >
                {paymentReceipt.items.map((item) => (
                  <div
                    key={`${item.id}-${item.size}-${item.color}`}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      fontSize: '0.85rem',
                    }}
                  >
                    <div>
                      <strong>{item.name}</strong>
                      <span style={{ display: 'block', fontSize: '0.75rem', color: '#767676' }}>
                        Size: {item.size} / Qty: {item.qty}
                      </span>
                    </div>
                    <strong>RM {(item.price * item.qty).toFixed(2)}</strong>
                  </div>
                ))}
              </div>

              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '8px',
                  fontSize: '0.85rem',
                  color: '#111111',
                  borderBottom: '1px solid #e5e5e5',
                  paddingBottom: '15px',
                  marginBottom: '20px',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Subtotal</span>
                  <span>RM {paymentReceipt.subtotal.toFixed(2)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>SST (6%)</span>
                  <span>RM {paymentReceipt.tax.toFixed(2)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Shipping &amp; Delivery Fee</span>
                  <span>RM {paymentReceipt.shipping.toFixed(2)}</span>
                </div>
              </div>

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontWeight: 'bold',
                  fontSize: '1.15rem',
                  color: '#111111',
                  marginBottom: '30px',
                }}
              >
                <span>TOTAL PAID</span>
                <span>RM {paymentReceipt.total.toFixed(2)}</span>
              </div>

              <button
                onClick={() => setCheckoutStep('shop')}
                style={{
                  width: '100%',
                  padding: '14px',
                  background: '#111111',
                  color: '#ffffff',
                  border: 'none',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  borderRadius: '30px',
                  fontSize: '0.85rem',
                }}
              >
                Continue Shopping
              </button>
            </div>
          </div>
        )}

        {/* POP-UP DETAIL PRODUK (SLIDER GAMBAR & CARTA SAIZ) */}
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
              padding: isMobile ? '10px' : '20px',
            }}
            onClick={() => setActiveProduct(null)}
          >
            <div
              style={{
                background: '#ffffff',
                width: '100%',
                maxWidth: '850px',
                position: 'relative',
                boxShadow: '0 20px 40px rgba(0, 0, 0, 0.15)',
                display: 'grid',
                gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr',
                overflowY: 'auto',
                maxHeight: '95vh',
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <button
                onClick={() => setActiveProduct(null)}
                style={{
                  position: 'absolute',
                  top: '10px',
                  right: '15px',
                  background: 'rgba(255, 255, 255, 0.8)',
                  border: 'none',
                  fontSize: '1.8rem',
                  cursor: 'pointer',
                  zIndex: 10,
                  color: '#111111',
                  width: '35px',
                  height: '35px',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 4px 10px rgba(0,0,0,0.05)',
                }}
              >
                &times;
              </button>

              {/* SISI KIRI: SLIDER GAMBAR */}
              <div
                style={{
                  background: '#f6f6f6',
                  padding: '20px',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  position: 'relative',
                  minHeight: isMobile ? '280px' : '450px',
                }}
              >
                {activeProduct.images.length > 1 && (
                  <button
                    onClick={() =>
                      setActiveImgIndex((prev) =>
                        prev === 0 ? activeProduct.images.length - 1 : prev - 1
                      )
                    }
                    style={{
                      position: 'absolute',
                      left: '15px',
                      background: '#ffffff',
                      border: '1px solid #e5e5e5',
                      borderRadius: '50%',
                      width: '36px',
                      height: '36px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                      zIndex: 2,
                      fontWeight: 'bold',
                      boxShadow: '0 4px 10px rgba(0,0,0,0.05)',
                    }}
                  >
                    ❮
                  </button>
                )}

                <img
                  src={activeProduct.images[activeImgIndex]}
                  alt={activeProduct.name}
                  onClick={() => {
                    setZoomImage(activeProduct.images[activeImgIndex]);
                    setActiveProduct(null);
                  }}
                  title="Click to enlarge"
                  style={{
                    width: '100%',
                    height: 'auto',
                    maxHeight: isMobile ? '220px' : '380px',
                    objectFit: 'contain',
                    cursor: 'zoom-in',
                    transition: 'all 0.3s ease',
                  }}
                />

                {activeProduct.images.length > 1 && (
                  <button
                    onClick={() =>
                      setActiveImgIndex((prev) =>
                        prev === activeProduct.images.length - 1 ? 0 : prev + 1
                      )
                    }
                    style={{
                      position: 'absolute',
                      right: '15px',
                      background: '#ffffff',
                      border: '1px solid #e5e5e5',
                      borderRadius: '50%',
                      width: '36px',
                      height: '36px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                      zIndex: 2,
                      fontWeight: 'bold',
                      boxShadow: '0 4px 10px rgba(0,0,0,0.05)',
                    }}
                  >
                    ❯
                  </button>
                )}

                {activeProduct.images.length > 1 && (
                  <div
                    style={{
                      marginTop: '15px',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: '8px',
                    }}
                  >
                    <div style={{ display: 'flex', gap: '8px' }}>
                      {activeProduct.images.map((_, idx) => (
                        <span
                          key={idx}
                          onClick={() => setActiveImgIndex(idx)}
                          style={{
                            width: '8px',
                            height: '8px',
                            borderRadius: '50%',
                            background: activeImgIndex === idx ? '#111111' : '#cccccc',
                            cursor: 'pointer',
                            display: 'inline-block',
                            transition: 'background 0.2s',
                          }}
                        />
                      ))}
                    </div>
                    <span
                      style={{
                        fontSize: '0.75rem',
                        fontWeight: 'bold',
                        color: '#767676',
                        letterSpacing: '0.5px',
                      }}
                    >
                      {activeImgIndex === activeProduct.images.length - 1
                        ? 'VIEWING SIZE CHART'
                        : 'SLIDE TO VIEW NEXT IMAGE'}
                    </span>
                  </div>
                )}
              </div>

              {/* SISI KANAN: Perincian Atribut */}
              <div style={{ padding: isMobile ? '25px' : '40px', display: 'flex', flexDirection: 'column' }}>
                <span
                  style={{
                    fontSize: '0.7rem',
                    fontWeight: 'bold',
                    color: '#767676',
                    letterSpacing: '1.5px',
                    textTransform: 'uppercase',
                  }}
                >
                  {activeProduct.badge || 'MEMORABILIA'}
                </span>
                <h2
                  style={{
                    fontSize: isMobile ? '1.3rem' : '1.6rem',
                    fontWeight: '800',
                    margin: '5px 0 8px 0',
                    color: '#111111',
                    letterSpacing: '-0.5px',
                    lineHeight: '1.2',
                  }}
                >
                  {activeProduct.name}
                </h2>
                <div style={{ fontSize: '0.85rem', color: '#767676', marginBottom: '15px', display: 'block' }}>
                  {activeProduct.category}
                </div>

                <span
                  style={{
                    fontSize: '1.3rem',
                    fontWeight: '700',
                    color: '#111111',
                    marginBottom: '15px',
                  }}
                >
                  RM {activeProduct.price.toFixed(2)}
                </span>

                <hr style={{ border: '0', borderTop: '1px solid #e5e5e5', margin: '0 0 15px 0' }} />

                <p style={{ color: '#666666', fontSize: '0.8rem', lineHeight: '1.5', marginBottom: '20px' }}>
                  {activeProduct.desc}
                </p>

                {/* Pilihan Warna */}
                {activeProduct.colors.length > 1 && (
                  <div style={{ marginBottom: '15px' }}>
                    <span
                      style={{
                        fontSize: '0.7rem',
                        fontWeight: 'bold',
                        color: '#111111',
                        display: 'block',
                        marginBottom: '6px',
                      }}
                    >
                      COLOUR: {productStates[activeProduct.id].color.toUpperCase()}
                    </span>
                    <div style={{ display: 'flex', gap: '6px' }}>
                      {activeProduct.colors.map((c) => (
                        <button
                          key={c}
                          onClick={() => updateProductState(activeProduct.id, 'color', c)}
                          style={{
                            padding: '4px 12px',
                            fontSize: '0.7rem',
                            fontWeight: '600',
                            background:
                              productStates[activeProduct.id].color === c ? '#111111' : '#ffffff',
                            color:
                              productStates[activeProduct.id].color === c ? '#ffffff' : '#111111',
                            border: '1px solid #111111',
                            borderRadius: '20px',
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
                  <div style={{ marginBottom: '20px' }}>
                    <span
                      style={{
                        fontSize: '0.7rem',
                        fontWeight: 'bold',
                        color: '#111111',
                        display: 'block',
                        marginBottom: '6px',
                      }}
                    >
                      SELECT SIZE
                    </span>
                    <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                      {activeProduct.sizes.map((s) => (
                        <button
                          key={s}
                          disabled={s === 'Free Size' || s === 'One Size' || s === '750ml'}
                          onClick={() => updateProductState(activeProduct.id, 'size', s)}
                          style={{
                            width: s.length > 3 ? 'auto' : '36px',
                            height: '36px',
                            padding: s.length > 3 ? '0 12px' : '0',
                            fontSize: '0.75rem',
                            fontWeight: 'bold',
                            background:
                              productStates[activeProduct.id].size === s ? '#111111' : '#ffffff',
                            color:
                              productStates[activeProduct.id].size === s ? '#ffffff' : '#111111',
                            border:
                              productStates[activeProduct.id].size === s
                                ? '1px solid #111111'
                                : '1px solid #e5e5e5',
                          }}
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Kuantiti & Tambah Ke Beg */}
                <div
                  style={{
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    marginTop: 'auto',
                    marginBottom: '6px',
                    color: availableFor(activeProduct.id) <= 0 ? '#B3261E' : '#2E7D32',
                  }}
                >
                  {availableFor(activeProduct.id) <= 0
                    ? 'Sold out'
                    : `In stock: ${stockFor(activeProduct.id)} · ${availableFor(activeProduct.id)} available`}
                </div>
                <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', border: '1px solid #111111', padding: '1px' }}>
                    <button
                      onClick={() =>
                        updateProductState(
                          activeProduct.id,
                          'qty',
                          Math.max(1, productStates[activeProduct.id].qty - 1)
                        )
                      }
                      style={{ width: '28px', height: '28px', background: 'none', border: 'none', fontSize: '1rem' }}
                    >
                      -
                    </button>
                    <span style={{ minWidth: '22px', textAlign: 'center', fontWeight: 'bold', fontSize: '0.85rem' }}>
                      {productStates[activeProduct.id].qty}
                    </span>
                    <button
                      onClick={() =>
                        updateProductState(
                          activeProduct.id,
                          'qty',
                          Math.min(
                            Math.max(1, availableFor(activeProduct.id)),
                            productStates[activeProduct.id].qty + 1
                          )
                        )
                      }
                      style={{ width: '28px', height: '28px', background: 'none', border: 'none', fontSize: '1rem' }}
                    >
                      +
                    </button>
                  </div>

                  <button
                    onClick={() => handleAddToCart(activeProduct)}
                    disabled={availableFor(activeProduct.id) <= 0}
                    style={{
                      flexGrow: 1,
                      padding: '12px',
                      background: '#111111',
                      color: '#ffffff',
                      border: 'none',
                      fontWeight: 'bold',
                      fontSize: '0.8rem',
                      letterSpacing: '1px',
                      textTransform: 'uppercase',
                      cursor: availableFor(activeProduct.id) <= 0 ? 'not-allowed' : 'pointer',
                      opacity: availableFor(activeProduct.id) <= 0 ? 0.5 : 1,
                    }}
                  >
                    {availableFor(activeProduct.id) <= 0 ? 'SOLD OUT' : 'ADD TO BAG'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* LACI TROLI BELANJA */}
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
            onClick={() => setIsCartOpen(false)}
          >
            <div
              style={{
                width: '100%',
                maxWidth: isMobile ? '100%' : '420px',
                background: '#ffffff',
                height: '100vh',
                boxShadow: '-10px 0 30px rgba(0,0,0,0.1)',
                display: 'flex',
                flexDirection: 'column',
                padding: isMobile ? '20px' : '30px',
                boxSizing: 'border-box',
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '25px',
                  borderBottom: '1px solid #e5e5e5',
                  paddingBottom: '15px',
                }}
              >
                <h3 style={{ fontSize: '1.1rem', fontWeight: '800', margin: 0, letterSpacing: '0.5px' }}>
                  CART BAG ({totalCartCount})
                </h3>
                <button
                  onClick={() => setIsCartOpen(false)}
                  style={{ background: 'none', border: 'none', fontSize: '1.5rem', color: '#111111' }}
                >
                  &times;
                </button>
              </div>

              <div
                style={{
                  flexGrow: 1,
                  overflowY: 'auto',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '20px',
                }}
              >
                {cart.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '50px 0', color: '#767676' }}>
                    <span style={{ fontSize: '2.5rem', display: 'block', marginBottom: '10px' }}>👜</span>
                    <p style={{ fontWeight: '600', fontSize: '0.9rem' }}>Your bag is empty.</p>
                  </div>
                ) : (
                  cart.map((item, index) => (
                    <div
                      key={`${item.id}-${item.size}-${item.color}`}
                      style={{
                        display: 'flex',
                        gap: '15px',
                        borderBottom: '1px solid #f5f5f5',
                        paddingBottom: '15px',
                      }}
                    >
                      <div
                        style={{
                          width: '70px',
                          height: '90px',
                          background: '#f6f6f6',
                          borderRadius: '4px',
                          overflow: 'hidden',
                          padding: '5px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <img
                          src={item.image}
                          alt={item.name}
                          style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                        />
                      </div>

                      <div style={{ flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                          <h4
                            style={{
                              fontSize: '0.85rem',
                              fontWeight: 'bold',
                              margin: '0 0 4px 0',
                              color: '#111111',
                              lineHeight: '1.2',
                            }}
                          >
                            {item.name}
                          </h4>
                          <button
                            onClick={() => removeFromCart(index)}
                            style={{
                              background: 'none',
                              border: 'none',
                              color: '#767676',
                              fontSize: '0.75rem',
                              textDecoration: 'underline',
                            }}
                          >
                            Remove
                          </button>
                        </div>
                        <span style={{ fontSize: '0.75rem', color: '#767676', marginBottom: '8px' }}>
                          Size: {item.size} / Color: {item.color}
                        </span>

                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            marginTop: 'auto',
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', border: '1px solid #e5e5e5', borderRadius: '4px' }}>
                            <button
                              onClick={() => updateCartQty(index, -1)}
                              style={{ width: '22px', height: '22px', background: 'none', border: 'none', fontWeight: 'bold' }}
                            >
                              -
                            </button>
                            <span style={{ minWidth: '16px', textAlign: 'center', fontSize: '0.75rem', fontWeight: 'bold' }}>
                              {item.qty}
                            </span>
                            <button
                              onClick={() => updateCartQty(index, 1)}
                              style={{ width: '22px', height: '22px', background: 'none', border: 'none', fontWeight: 'bold' }}
                            >
                              +
                            </button>
                          </div>
                          <span style={{ fontSize: '0.9rem', fontWeight: 'bold', color: '#111111' }}>
                            RM {(item.price * item.qty).toFixed(2)}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {cart.length > 0 && (
                <div style={{ borderTop: '1px solid #e5e5e5', paddingTop: '20px', marginTop: '15px' }}>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      marginBottom: '15px',
                      fontWeight: 'bold',
                      fontSize: '0.95rem',
                      color: '#111111',
                    }}
                  >
                    <span>SUBTOTAL</span>
                    <span>RM {totalCartPrice.toFixed(2)}</span>
                  </div>
                  <button
                    onClick={() => {
                      setIsCartOpen(false);
                      setCheckoutStep('billing');
                    }}
                    style={{
                      width: '100%',
                      padding: '14px',
                      background: '#111111',
                      color: '#ffffff',
                      border: 'none',
                      fontWeight: 'bold',
                      fontSize: '0.8rem',
                      letterSpacing: '1px',
                      textTransform: 'uppercase',
                      borderRadius: '30px',
                      cursor: 'pointer',
                    }}
                  >
                    CHECKOUT
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {zoomImage && (
        <div
          onClick={() => setZoomImage(null)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 3000,
            background: 'rgba(0, 0, 0, 0.9)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px',
            cursor: 'zoom-out',
          }}
        >
          <button
            onClick={() => setZoomImage(null)}
            aria-label="Close"
            style={{
              position: 'absolute',
              top: '16px',
              right: '16px',
              width: '42px',
              height: '42px',
              borderRadius: '50%',
              border: '1px solid rgba(255, 255, 255, 0.4)',
              background: 'rgba(0, 0, 0, 0.5)',
              color: '#ffffff',
              fontSize: '1.4rem',
              lineHeight: 1,
              cursor: 'pointer',
            }}
          >
            ×
          </button>
          <img
            src={zoomImage}
            alt="Enlarged product"
            onClick={(e) => e.stopPropagation()}
            style={{
              maxWidth: '92vw',
              maxHeight: '88vh',
              objectFit: 'contain',
              borderRadius: '10px',
              background: '#ffffff',
            }}
          />
        </div>
      )}
    </section>
  );
}
