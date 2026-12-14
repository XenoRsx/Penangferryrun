import React, { useState, useEffect, useRef } from 'react';
import FpxMockupPage from './FpxMockupPage';
import { DEFAULT_MERCH_PRODUCTS } from '../data/merchData';
import { saveJSON, CHECKOUT_KEYS } from '../data/siteStore';
import { isComingSoonImage } from '../lib/merchUtils';
import { createCheckoutSession, describeCheckoutError } from '../lib/paymentApi';

const SST_RATE = 0.06;
const SHIPPING_FEE = 10;
const round2 = (n) => Math.round(n * 100) / 100;

const pad2 = (n) => String(n).padStart(2, '0');
const formatTimestamp = (d) =>
  `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())} ${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
const genOrderRef = (prefix) => `${prefix}-${Date.now().toString().slice(-6)}`;
const genFpxTxnId = () => `FPX${Date.now().toString().slice(-8)}`;

// Komponen Kotak Visual "COMING SOON"
function ComingSoonPlaceholder({ badgeText = 'NEW MERCHANDISE' }) {
  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        minHeight: '220px',
        background: 'linear-gradient(135deg, #053826 0%, #0B4D31 100%)',
        color: '#ffffff',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px',
        textAlign: 'center',
        boxSizing: 'border-box',
        borderRadius: '4px',
        position: 'relative',
      }}
    >
      <div
        style={{
          border: '1px solid rgba(220, 252, 231, 0.45)',
          padding: '6px 14px',
          borderRadius: '20px',
          fontSize: '0.65rem',
          letterSpacing: '2px',
          textTransform: 'uppercase',
          color: '#DCFCE7',
          marginBottom: '14px',
          fontWeight: '700',
        }}
      >
        {badgeText}
      </div>
      <div
        style={{
          fontSize: '1.35rem',
          fontWeight: '800',
          letterSpacing: '3px',
          textTransform: 'uppercase',
          color: '#ffffff',
          marginBottom: '8px',
        }}
      >
        COMING SOON
      </div>
      <div
        style={{
          fontSize: '0.75rem',
          color: 'rgba(255,255,255,0.65)',
          maxWidth: '200px',
          lineHeight: '1.4',
        }}
      >
        Official design &amp; item details will be revealed soon
      </div>
    </div>
  );
}

// Gaya kongsi untuk pemilih saiz / warna / kuantiti dalam pop-up produk
const optionLabelStyle = {
  display: 'block',
  fontSize: '0.7rem',
  fontWeight: 'bold',
  letterSpacing: '1px',
  color: '#767676',
  marginBottom: '8px',
};

const optionButtonStyle = (isActive) => ({
  minWidth: '44px',
  padding: '8px 14px',
  borderRadius: '30px',
  border: isActive ? '1px solid #0B6B43' : '1px solid #e5e5e5',
  background: isActive ? '#0B6B43' : '#ffffff',
  color: isActive ? '#ffffff' : '#0B6B43',
  fontSize: '0.75rem',
  fontWeight: '700',
  letterSpacing: '0.5px',
  cursor: 'pointer',
});

const qtyButtonStyle = (isDisabled) => ({
  width: '34px',
  height: '34px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  border: '1px solid #e5e5e5',
  background: '#ffffff',
  color: '#0B6B43',
  fontWeight: '700',
  fontSize: '1rem',
  lineHeight: 1,
  cursor: isDisabled ? 'not-allowed' : 'pointer',
  opacity: isDisabled ? 0.4 : 1,
});

// Laci "Shopping Bag" — senarai item, kawalan kuantiti & ringkasan bayaran
function CartDrawer({
  cart,
  isMobile,
  subtotal,
  tax,
  shipping,
  total,
  onChangeQty,
  onRemove,
  onCheckout,
  onClose,
}) {
  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: 'rgba(0, 0, 0, 0.5)',
        zIndex: 10001,
        display: 'flex',
        justifyContent: 'flex-end',
      }}
    >
      <aside
        onClick={(e) => e.stopPropagation()}
        aria-label="Shopping bag"
        style={{
          width: isMobile ? '100%' : '420px',
          maxWidth: '100%',
          height: '100%',
          background: '#ffffff',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: '-20px 0 40px rgba(0, 0, 0, 0.2)',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '20px',
            borderBottom: '1px solid #e5e5e5',
          }}
        >
          <h3
            style={{
              margin: 0,
              fontSize: '1rem',
              fontWeight: '800',
              letterSpacing: '1px',
              textTransform: 'uppercase',
            }}
          >
            Your Bag ({cart.reduce((n, i) => n + i.qty, 0)})
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close bag"
            style={{
              background: 'none',
              border: 'none',
              fontSize: '1.6rem',
              lineHeight: 1,
              cursor: 'pointer',
              color: '#0B6B43',
            }}
          >
            &times;
          </button>
        </div>

        <div
          style={{
            flexGrow: 1,
            overflowY: 'auto',
            padding: '20px',
            display: 'flex',
            flexDirection: 'column',
            gap: '18px',
          }}
        >
          {cart.length === 0 && (
            <p
              style={{
                fontSize: '0.85rem',
                color: '#767676',
                textAlign: 'center',
                marginTop: '40px',
              }}
            >
              Your bag is empty. Add an item to start your order.
            </p>
          )}

          {cart.map((item, index) => (
            <div
              key={`${item.id}-${item.size}-${item.color}-${index}`}
              style={{
                display: 'flex',
                gap: '12px',
                borderBottom: '1px solid #f1f1f1',
                paddingBottom: '15px',
              }}
            >
              <div
                style={{
                  width: '70px',
                  height: '85px',
                  background: '#f6f6f6',
                  flexShrink: 0,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {isComingSoonImage(item.image, item) ? (
                  <span style={{ fontSize: '0.6rem', fontWeight: 'bold', color: '#767676' }}>
                    TBA
                  </span>
                ) : (
                  <img
                    src={item.image}
                    alt={item.name}
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'contain',
                      padding: '5px',
                      boxSizing: 'border-box',
                    }}
                  />
                )}
              </div>

              <div style={{ flexGrow: 1, minWidth: 0 }}>
                <div
                  style={{
                    fontSize: '0.8rem',
                    fontWeight: '700',
                    color: '#0B6B43',
                    marginBottom: '4px',
                    overflowWrap: 'anywhere',
                  }}
                >
                  {item.name}
                </div>
                <div style={{ fontSize: '0.72rem', color: '#767676', marginBottom: '8px' }}>
                  {item.size} / {item.color}
                </div>

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '10px',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <button
                      type="button"
                      onClick={() => onChangeQty(index, -1)}
                      aria-label="Decrease quantity"
                      style={qtyButtonStyle(false)}
                    >
                      −
                    </button>
                    <span
                      style={{
                        minWidth: '20px',
                        textAlign: 'center',
                        fontSize: '0.85rem',
                        fontWeight: '700',
                      }}
                    >
                      {item.qty}
                    </span>
                    <button
                      type="button"
                      onClick={() => onChangeQty(index, 1)}
                      aria-label="Increase quantity"
                      style={qtyButtonStyle(false)}
                    >
                      +
                    </button>
                  </div>
                  <span style={{ fontSize: '0.85rem', fontWeight: '700' }}>
                    RM {(item.price * item.qty).toFixed(2)}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => onRemove(index)}
                  style={{
                    marginTop: '8px',
                    background: 'none',
                    border: 'none',
                    padding: 0,
                    fontSize: '0.7rem',
                    color: '#B3261E',
                    fontWeight: 'bold',
                    textDecoration: 'underline',
                    cursor: 'pointer',
                  }}
                >
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>

        <div
          style={{
            borderTop: '1px solid #e5e5e5',
            padding: '20px',
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
            background: '#ffffff',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: '#555555' }}>
            <span>Subtotal</span>
            <span>RM {subtotal.toFixed(2)}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: '#555555' }}>
            <span>SST (6%)</span>
            <span>RM {tax.toFixed(2)}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: '#555555' }}>
            <span>Shipping</span>
            <span>RM {shipping.toFixed(2)}</span>
          </div>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              fontWeight: '800',
              fontSize: '1rem',
              borderTop: '1px solid #e5e5e5',
              paddingTop: '10px',
              marginTop: '4px',
            }}
          >
            <span>Total</span>
            <span>RM {total.toFixed(2)}</span>
          </div>

          <button
            type="button"
            onClick={onCheckout}
            disabled={cart.length === 0}
            style={{
              marginTop: '10px',
              padding: '14px',
              background: '#0B6B43',
              color: '#ffffff',
              border: 'none',
              fontWeight: 'bold',
              fontSize: '0.8rem',
              letterSpacing: '1px',
              textTransform: 'uppercase',
              cursor: cart.length === 0 ? 'not-allowed' : 'pointer',
              opacity: cart.length === 0 ? 0.45 : 1,
            }}
          >
            Proceed to Checkout
          </button>
          <button
            type="button"
            onClick={onClose}
            style={{
              marginTop: '4px',
              padding: '12px',
              background: '#f5f5f5',
              color: '#0B6B43',
              border: 'none',
              fontWeight: 'bold',
              fontSize: '0.75rem',
              letterSpacing: '1px',
              textTransform: 'uppercase',
              cursor: 'pointer',
            }}
          >
            Continue Shopping
          </button>
        </div>
      </aside>
    </div>
  );
}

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
  const [checkoutNotice, setCheckoutNotice] = useState('');
  const [billingErrors, setBillingErrors] = useState({ address: '' });
  const [billingPhoneError, setBillingPhoneError] = useState('');
  const [billingSubmitError, setBillingSubmitError] = useState('');
  const addressRef = useRef(null);
  const billingPhoneRef = useRef(null);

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
      stock: 120,
      badge: 'OFFICIAL RUN',
      images: ['/tshirt5km.jpeg', '/size5km.png'],
      comingSoon: false,
      desc: 'Sweat-wicking athletic tee with a retro Penang Ferry graphic.',
      sizes: ['S', 'M', 'L', 'XL', 'XXL'],
      colors: ['Yellow', 'Red'],
    },
    {
      id: 'cap',
      name: 'EXCLUSIVE MERCHANDISE (TBA)',
      category: 'HEADWEAR',
      price: 45.0,
      stock: 0,
      badge: 'COMING SOON',
      images: ['COMING_SOON'],
      comingSoon: true,
      desc: 'New official Penang Ferry International Run merchandise item will be announced soon.',
      sizes: ['Free Size'],
      colors: ['Standard'],
    },
    {
      id: 'keychain',
      name: 'EXCLUSIVE MERCHANDISE (TBA)',
      category: 'ACCESSORIES',
      price: 25.0,
      stock: 0,
      badge: 'COMING SOON',
      images: ['COMING_SOON'],
      comingSoon: true,
      desc: 'New official Penang Ferry International Run merchandise item will be announced soon.',
      sizes: ['One Size'],
      colors: ['Standard'],
    },
    {
      id: 'bottle',
      name: 'EXCLUSIVE MERCHANDISE (TBA)',
      category: 'ACCESSORIES',
      price: 65.0,
      stock: 0,
      badge: 'COMING SOON',
      images: ['COMING_SOON'],
      comingSoon: true,
      desc: 'New official Penang Ferry International Run merchandise item will be announced soon.',
      sizes: ['One Size'],
      colors: ['Standard'],
    },
    {
      id: 'bag',
      name: 'EXCLUSIVE MERCHANDISE (TBA)',
      category: 'ACCESSORIES',
      price: 45.0,
      stock: 0,
      badge: 'COMING SOON',
      images: ['COMING_SOON'],
      comingSoon: true,
      desc: 'New official Penang Ferry International Run merchandise item will be announced soon.',
      sizes: ['One Size'],
      colors: ['Standard'],
    },
    {
      id: 'hoodie',
      name: 'EXCLUSIVE MERCHANDISE (TBA)',
      category: 'APPAREL',
      price: 110.0,
      stock: 0,
      badge: 'COMING SOON',
      images: ['COMING_SOON'],
      comingSoon: true,
      desc: 'New official Penang Ferry International Run merchandise item will be announced soon.',
      sizes: ['S', 'M', 'L', 'XL', 'XXL'],
      colors: ['Standard'],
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
    if (isComingSoonImage(p?.images?.[0], p)) return 0;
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
    if (isComingSoonImage(prod.images?.[0], prod)) {
      setAddedItem(`${prod.name} is coming soon!`);
      setTimeout(() => setAddedItem(''), 3000);
      return;
    }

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
            image: prod.images?.[0] || '',
            size: itemState.size,
            color: itemState.color,
            qty: itemQty,
            category: prod.category,
            comingSoon: false,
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

  const currentSubtotal = round2(totalCartPrice);
  const currentTax = round2(currentSubtotal * SST_RATE);
  const currentShipping = cart.length > 0 ? SHIPPING_FEE : 0;
  const currentGrandTotal = round2(currentSubtotal + currentTax + currentShipping);

  const validateShippingAddress = (value) => {
    const trimmed = String(value || '').trim();
    let message = '';
    if (!trimmed) {
      message = 'Sila masukkan alamat penghantaran.';
    } else if (trimmed.length < 15) {
      message = 'Alamat terlalu pendek. Masukkan alamat penuh (minimum 15 aksara).';
    } else if (!/\b\d{5}\b/.test(trimmed)) {
      message = 'Alamat mesti mengandungi kod pos 5 digit.';
    }
    setBillingErrors((prev) => ({ ...prev, address: message }));
    return !message;
  };

  const validateBillingPhone = (value) => {
    const digits = String(value || '').replace(/\D/g, '');
    if (digits.length < 10) {
      setBillingPhoneError('No. telefon mesti 10 angka atau lebih.');
      return false;
    }
    setBillingPhoneError('');
    return true;
  };

  const processBillingForm = async () => {
    if (cart.length === 0) {
      setBillingSubmitError('Bag anda kosong. Sila tambah item sebelum membuat bayaran.');
      setCheckoutStep('shop');
      return;
    }
    const addressOk = validateShippingAddress(billingDetails.address);
    const phoneOk = validateBillingPhone(billingDetails.phone);
    if (!addressOk || !phoneOk) {
      if (!addressOk) {
        addressRef.current?.focus();
        addressRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      } else {
        billingPhoneRef.current?.focus();
        billingPhoneRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      return;
    }
    if (
      !billingDetails.fullName ||
      !billingDetails.email ||
      !billingDetails.phone ||
      !billingDetails.address
    ) {
      setBillingSubmitError('Sila lengkapkan semua butiran maklumat penghantaran.');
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
    setCheckoutNotice('');
    try {
      const session = await createCheckoutSession({
        orderId: orderRef,
        email: billingDetails.email,
        amountRM: total,
        itemName: `Merchandise (${orderRef})`,
        metadata: { type: 'merchandise', orderRef },
      });
      saveJSON(CHECKOUT_KEYS.merch, orderDraft);
      window.location.assign(session.url);
      return;
    } catch (err) {
      // Stripe tidak dapat dihubungi → beritahu pengguna & teruskan FPX mockup
      console.warn('[Stripe] Merchandise checkout gagal:', err?.message);
      setCheckoutNotice(
        `Stripe tidak dapat dihubungi (${describeCheckoutError(
          err
        )}). Buat masa ini bayaran diteruskan melalui FPX demo di bawah.`
      );
    }
    setIsPaying(false);
    setOrder(orderDraft);
    setCheckoutStep('fpx');
  };

  const handleBillingSubmit = async (e) => {
    e.preventDefault();
    setBillingSubmitError('');
    try {
      await processBillingForm();
    } catch (err) {
      console.error('[Merchandise] Ralat memproses pembayaran:', err);
      setBillingSubmitError(
        err?.message
          ? `Ralat memproses pembayaran: ${err.message}`
          : 'Ralat memproses pembayaran. Sila cuba lagi.'
      );
    } finally {
      setIsPaying(false);
    }
  };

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

  // Nilai bantuan untuk pop-up produk yang sedang dibuka
  const activeItemState = activeProduct
    ? productStates[activeProduct.id] || {
        size: activeProduct.sizes?.[0] || 'One Size',
        color: activeProduct.colors?.[0] || 'Standard',
        qty: 1,
      }
    : null;
  const activeComingSoon = activeProduct
    ? isComingSoonImage(
        activeProduct.images?.[activeImgIndex] ?? activeProduct.images?.[0],
        activeProduct
      )
    : false;
  const activeAvailable = activeProduct ? availableFor(activeProduct.id) : 0;

  const openCart = () => setIsCartOpen(true);
  const closeCart = () => setIsCartOpen(false);

  const handleProceedToCheckout = () => {
    if (cart.length === 0) {
      setAddedItem('Bag anda kosong. Sila tambah item dahulu.');
      setTimeout(() => setAddedItem(''), 3000);
      return;
    }
    setIsCartOpen(false);
    setCheckoutStep('billing');
  };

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
        notice={checkoutNotice}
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

        {addedItem && (
          <div
            style={{
              position: 'fixed',
              bottom: '40px',
              right: '40px',
              background: '#0B6B43',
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

        {checkoutStep === 'shop' && (
          <>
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
                    color: '#0B6B43',
                    letterSpacing: '-0.5px',
                    textTransform: 'uppercase',
                  }}
                >
                  The Commemorative Collection
                </h2>
              </div>

              <div
                onClick={openCart}
                role="button"
                tabIndex={0}
                aria-label="Open shopping bag"
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') openCart();
                }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  fontSize: '0.85rem',
                  fontWeight: '600',
                  gap: '8px',
                  color: '#0B6B43',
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
                    color: selectedCategory === cat ? '#0B6B43' : '#767676',
                    cursor: 'pointer',
                    letterSpacing: '1px',
                    paddingBottom: '10px',
                    whiteSpace: 'nowrap',
                    borderBottom:
                      selectedCategory === cat ? '2px solid #0B6B43' : '2px solid transparent',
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
                const isComingSoon = isComingSoonImage(prod.images?.[0], prod);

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
                        padding: isComingSoon ? '0' : '15px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        boxSizing: 'border-box',
                      }}
                      onClick={() => handleOpenProduct(prod)}
                    >
                      {isComingSoon ? (
                        <ComingSoonPlaceholder badgeText={prod.category || 'MERCHANDISE'} />
                      ) : (
                        <img
                          src={prod.images[0]}
                          alt={prod.name}
                          style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                        />
                      )}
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
                          color: '#0B6B43',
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
                          color: isComingSoon
                            ? '#0B6B43'
                            : typeof prod.stock === 'number' && prod.stock <= 0
                            ? '#B3261E'
                            : '#2E7D32',
                        }}
                      >
                        {isComingSoon
                          ? 'Coming Soon'
                          : typeof prod.stock === 'number'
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
                        <span style={{ fontSize: '1.05rem', fontWeight: '700', color: '#0B6B43' }}>
                          {isComingSoon ? 'TBA' : `RM ${Number(prod.price || 0).toFixed(2)}`}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleOpenProduct(prod)}
                          style={{
                            padding: '8px 18px',
                            borderRadius: '30px',
                            fontWeight: 'bold',
                            fontSize: '0.75rem',
                            background: isComingSoon ? '#e5e5e5' : '#0B6B43',
                            color: isComingSoon ? '#555555' : '#ffffff',
                            border: 'none',
                            cursor: 'pointer',
                          }}
                        >
                          {isComingSoon ? 'Coming Soon' : 'View Details'}
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </>
        )}

        {/* FASA 2: BILLING */}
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
              {billingSubmitError && (
                <div className="alert-error" role="alert">
                  {billingSubmitError}
                </div>
              )}
              <div>
                <label style={{ fontSize: '0.75rem', fontWeight: 'bold', display: 'block', marginBottom: '6px' }}>
                  FULL NAME
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Muhammad Haikal"
                  value={billingDetails.fullName}
                  onChange={(e) => setBillingDetails({ ...billingDetails, fullName: e.target.value })}
                  style={{ width: '100%', padding: '12px', border: '1px solid #e5e5e5', boxSizing: 'border-box', outline: 'none' }}
                />
              </div>

              <div>
                <label style={{ fontSize: '0.75rem', fontWeight: 'bold', display: 'block', marginBottom: '6px' }}>
                  EMAIL ADDRESS
                </label>
                <input
                  type="email"
                  required
                  placeholder="e.g. haikal@gmail.com"
                  value={billingDetails.email}
                  onChange={(e) => setBillingDetails({ ...billingDetails, email: e.target.value })}
                  style={{ width: '100%', padding: '12px', border: '1px solid #e5e5e5', boxSizing: 'border-box', outline: 'none' }}
                />
              </div>

              <div>
                <label style={{ fontSize: '0.75rem', fontWeight: 'bold', display: 'block', marginBottom: '6px' }}>
                  PHONE NUMBER
                </label>
                <input
                  id="billing-phone"
                  type="tel"
                  ref={billingPhoneRef}
                  required
                  placeholder="e.g. +60123456789"
                  value={billingDetails.phone}
                  onChange={(e) => {
                    const { value } = e.target;
                    setBillingDetails({ ...billingDetails, phone: value });
                    if (billingPhoneError && value.replace(/\D/g, '').length >= 10) {
                      setBillingPhoneError('');
                    }
                  }}
                  onBlur={(e) => {
                    if (e.target.value.trim()) validateBillingPhone(e.target.value);
                  }}
                  aria-invalid={Boolean(billingPhoneError)}
                  aria-describedby={billingPhoneError ? 'billing-phone-error' : undefined}
                  style={{
                    width: '100%',
                    padding: '12px',
                    border: `1px solid ${billingPhoneError ? '#DC2626' : '#e5e5e5'}`,
                    boxSizing: 'border-box',
                    outline: 'none',
                  }}
                />
                {billingPhoneError && (
                  <p className="field-error" id="billing-phone-error" role="alert">
                    {billingPhoneError}
                  </p>
                )}
              </div>

              <div>
                <label style={{ fontSize: '0.75rem', fontWeight: 'bold', display: 'block', marginBottom: '6px' }}>
                  SHIPPING ADDRESS
                </label>
                <textarea
                  id="shipping-address"
                  ref={addressRef}
                  rows="3"
                  placeholder="Enter full physical address for postage"
                  value={billingDetails.address}
                  onChange={(e) => {
                    const { value } = e.target;
                    setBillingDetails({ ...billingDetails, address: value });
                    if (billingErrors.address && value.trim().length >= 15 && /\b\d{5}\b/.test(value)) {
                      setBillingErrors((prev) => ({ ...prev, address: '' }));
                    }
                  }}
                  onBlur={(e) => {
                    if (e.target.value.trim()) validateShippingAddress(e.target.value);
                  }}
                  aria-invalid={Boolean(billingErrors.address)}
                  aria-describedby={billingErrors.address ? 'shipping-address-error' : undefined}
                  style={{
                    width: '100%',
                    padding: '12px',
                    border: `1px solid ${billingErrors.address ? '#DC2626' : '#e5e5e5'}`,
                    boxSizing: 'border-box',
                    outline: 'none',
                    resize: 'vertical',
                    fontFamily: 'inherit',
                  }}
                />
                {billingErrors.address && (
                  <p
                    id="shipping-address-error"
                    role="alert"
                    style={{
                      margin: '6px 0 0',
                      color: '#B91C1C',
                      fontSize: '0.78rem',
                      fontWeight: 600,
                      lineHeight: 1.4,
                    }}
                  >
                    {billingErrors.address}
                  </p>
                )}
              </div>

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
                  onClick={() => {
                    setCheckoutStep('shop');
                    setIsCartOpen(true);
                  }}
                  disabled={isPaying}
                  style={{ width: '40%', padding: '14px', background: '#f5f5f5', color: '#0B6B43', border: 'none', fontWeight: 'bold', cursor: 'pointer' }}
                >
                  Back to Bag
                </button>
                <button
                  type="submit"
                  disabled={isPaying}
                  style={{ width: '60%', padding: '14px', background: '#0B6B43', color: '#ffffff', border: 'none', fontWeight: 'bold', cursor: isPaying ? 'not-allowed' : 'pointer', opacity: isPaying ? 0.7 : 1 }}
                >
                  {isPaying ? 'Connecting to Stripe...' : `Pay with Card / FPX (RM ${currentGrandTotal.toFixed(2)})`}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* FASA 4: RESIT */}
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

              <button
                onClick={() => setCheckoutStep('shop')}
                style={{
                  width: '100%',
                  padding: '14px',
                  background: '#0B6B43',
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

        {/* POP-UP DETAIL PRODUK */}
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
                  color: '#0B6B43',
                  width: '35px',
                  height: '35px',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                &times;
              </button>

              {/* SISI KIRI: GAMBAR ATAU COMING SOON */}
              <div
                style={{
                  background: '#f6f6f6',
                  padding: activeComingSoon ? '0' : '20px',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  position: 'relative',
                  minHeight: isMobile ? '280px' : '450px',
                }}
              >
                {activeComingSoon ? (
                  <ComingSoonPlaceholder badgeText={activeProduct.category || 'MERCHANDISE'} />
                ) : (
                  <>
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
                      }}
                    />
                    {activeProduct.images.length > 1 && (
                      <div
                        style={{
                          display: 'flex',
                          gap: '8px',
                          marginTop: '15px',
                          flexWrap: 'wrap',
                          justifyContent: 'center',
                        }}
                      >
                        {activeProduct.images.map((img, i) => (
                          <button
                            key={`${img}-${i}`}
                            type="button"
                            onClick={() => setActiveImgIndex(i)}
                            aria-label={`View image ${i + 1}`}
                            style={{
                              width: '54px',
                              height: '54px',
                              padding: '2px',
                              background: '#ffffff',
                              border:
                                i === activeImgIndex ? '2px solid #0B6B43' : '1px solid #e5e5e5',
                              cursor: 'pointer',
                              boxSizing: 'border-box',
                            }}
                          >
                            <img
                              src={img}
                              alt={`${activeProduct.name} ${i + 1}`}
                              style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                            />
                          </button>
                        ))}
                      </div>
                    )}
                  </>
                )}
              </div>

              {/* SISI KANAN: PERINCIAN */}
              <div style={{ padding: isMobile ? '25px' : '40px', display: 'flex', flexDirection: 'column' }}>
                <span style={{ fontSize: '0.7rem', fontWeight: 'bold', color: '#767676', letterSpacing: '1.5px', textTransform: 'uppercase' }}>
                  {activeComingSoon ? 'COMING SOON' : activeProduct.badge || 'MEMORABILIA'}
                </span>
                <h2 style={{ fontSize: isMobile ? '1.3rem' : '1.6rem', fontWeight: '800', margin: '5px 0 8px 0', color: '#0B6B43' }}>
                  {activeProduct.name}
                </h2>
                <div style={{ fontSize: '0.85rem', color: '#767676', marginBottom: '15px' }}>
                  {activeProduct.category}
                </div>

                <span style={{ fontSize: '1.3rem', fontWeight: '700', color: '#0B6B43', marginBottom: '15px' }}>
                  {activeComingSoon
                    ? 'Price To Be Announced'
                    : `RM ${Number(activeProduct.price || 0).toFixed(2)}`}
                </span>

                <hr style={{ border: '0', borderTop: '1px solid #e5e5e5', margin: '0 0 15px 0' }} />

                <p style={{ color: '#666666', fontSize: '0.85rem', lineHeight: '1.5', marginBottom: '20px' }}>
                  {activeProduct.desc}
                </p>

                {/* PILIHAN SAIZ / WARNA / KUANTITI */}
                {!activeComingSoon && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '15px', marginBottom: '20px' }}>
                    {activeProduct.sizes?.length > 1 && (
                      <div>
                        <span style={optionLabelStyle}>SIZE</span>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                          {activeProduct.sizes.map((size) => (
                            <button
                              key={size}
                              type="button"
                              onClick={() => updateProductState(activeProduct.id, 'size', size)}
                              style={optionButtonStyle(activeItemState.size === size)}
                            >
                              {size}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {activeProduct.colors?.length > 1 && (
                      <div>
                        <span style={optionLabelStyle}>COLOUR</span>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                          {activeProduct.colors.map((color) => (
                            <button
                              key={color}
                              type="button"
                              onClick={() => updateProductState(activeProduct.id, 'color', color)}
                              style={optionButtonStyle(activeItemState.color === color)}
                            >
                              {color}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    <div>
                      <span style={optionLabelStyle}>QUANTITY</span>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <button
                          type="button"
                          onClick={() =>
                            updateProductState(
                              activeProduct.id,
                              'qty',
                              Math.max(1, (activeItemState.qty || 1) - 1)
                            )
                          }
                          disabled={activeItemState.qty <= 1}
                          aria-label="Decrease quantity"
                          style={qtyButtonStyle(activeItemState.qty <= 1)}
                        >
                          −
                        </button>
                        <span style={{ minWidth: '28px', textAlign: 'center', fontWeight: '700' }}>
                          {activeItemState.qty}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateProductState(
                              activeProduct.id,
                              'qty',
                              Math.min(
                                Math.max(activeAvailable, 1),
                                (activeItemState.qty || 1) + 1
                              )
                            )
                          }
                          disabled={(activeItemState.qty || 1) >= activeAvailable}
                          aria-label="Increase quantity"
                          style={qtyButtonStyle((activeItemState.qty || 1) >= activeAvailable)}
                        >
                          +
                        </button>
                        {activeAvailable > 0 && (
                          <span style={{ fontSize: '0.75rem', color: '#767676' }}>
                            {activeAvailable} available
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                <button
                  onClick={() => handleAddToCart(activeProduct)}
                  disabled={activeComingSoon || activeAvailable <= 0}
                  style={{
                    marginTop: 'auto',
                    padding: '14px',
                    background: '#0B6B43',
                    color: '#ffffff',
                    border: 'none',
                    fontWeight: 'bold',
                    fontSize: '0.8rem',
                    letterSpacing: '1px',
                    textTransform: 'uppercase',
                    cursor: activeComingSoon || activeAvailable <= 0 ? 'not-allowed' : 'pointer',
                    opacity: activeComingSoon || activeAvailable <= 0 ? 0.45 : 1,
                  }}
                >
                  {activeComingSoon ? 'COMING SOON' : activeAvailable <= 0 ? 'SOLD OUT' : 'ADD TO BAG'}
                </button>
              </div>
            </div>
          </div>
        )}

        {isCartOpen && (
          <CartDrawer
            cart={cart}
            isMobile={isMobile}
            subtotal={currentSubtotal}
            tax={currentTax}
            shipping={currentShipping}
            total={currentGrandTotal}
            onChangeQty={updateCartQty}
            onRemove={removeFromCart}
            onCheckout={handleProceedToCheckout}
            onClose={closeCart}
          />
        )}

        {/* LIGHTBOX: gambar produk dibesarkan */}
        {zoomImage && (
          <div
            onClick={() => setZoomImage(null)}
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: 'rgba(0, 0, 0, 0.85)',
              zIndex: 10002,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '20px',
            }}
          >
            <button
              type="button"
              onClick={() => setZoomImage(null)}
              aria-label="Close image"
              style={{
                position: 'absolute',
                top: '15px',
                right: '20px',
                background: 'none',
                border: 'none',
                color: '#ffffff',
                fontSize: '2rem',
                lineHeight: 1,
                cursor: 'pointer',
              }}
            >
              &times;
            </button>
            <img
              src={zoomImage}
              alt="Enlarged product"
              onClick={(e) => e.stopPropagation()}
              style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }}
            />
          </div>
        )}
      </div>
    </section>
  );
}
