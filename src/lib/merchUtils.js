// Utiliti kongsi untuk katalog merchandise.
// Tentukan sama ada produk/imej masih berstatus "Coming Soon" (belum ada reka bentuk rasmi).

// Nama fail imej lama yang sudah tidak lagi mewakili reka bentuk rasmi 2026.
// Semua perbandingan dibuat dalam HURUF BESAR kerana `src` di-uppercase dahulu.
const COMING_SOON_IMAGE_HINTS = [
  'MERCH-CAP',
  'MERCH-KEYCHAIN',
  'MERCH-BOTTLE',
  'MERCH-BAG',
  'MERCH-HOODIE',
];

export const isComingSoonImage = (src, prod) => {
  if (prod?.comingSoon) return true;
  if (!src || typeof src !== 'string') return true;

  const trimmed = src.trim().toUpperCase();
  if (trimmed === '' || trimmed === 'COMING_SOON' || trimmed === 'COMING SOON') return true;

  return COMING_SOON_IMAGE_HINTS.some((hint) => trimmed.includes(hint));
};
