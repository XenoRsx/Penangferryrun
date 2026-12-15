export const EVENT_INFO = {
  title: 'Penang Ferry International Run 2027',
  shortTitle: 'Penang Ferry International Run',
  tagline: 'From the Straits to the Streets',
  organizer: 'Penang Ferry Museum',
  dateLabel: 'Sunday, 22 August 2027',
  firstFlagOff: '06:00 AM MYT',
  venue: 'Penang Ferry Museum, Pengkalan Weld, George Town, Pulau Pinang',
  shortVenue: 'Penang Ferry Museum, Pengkalan Weld, George Town',
  targetIso: '2027-08-22T06:00:00+08:00',
  fallbackIso: '2028-08-20T06:00:00+08:00',
};

export const RACE_RESULTS = [
  {
    year: '2026',
    label: 'Penang Ferry International Run 2026',
    albumUrl: 'https://photos.app.goo.gl/NANzwh2gi4qSVa6b9',
    coverImage:
      'https://lh3.googleusercontent.com/pw/AP1GczN3CoosybDlDuRWuLbeYkOgKx0Boenn8e0fZhGkbsljHMEUb6TSDG0TkqVMRSGfmDUTHS7Xh9mMlAiHQiD7hO9JLg7P2WIYQ2uXGnOtK79QFDjLrv26=w1200',
  },
];

export const CONTACT_INFO = {
  address: 'Penang Ferry Museum, Pengkalan Weld, 10300 George Town, Pulau Pinang',
  email: 'hello@penangferryrun.com',
  phone: '+60 4-263 0000',
};

export const SOCIAL_LINKS = [
  { id: 'instagram', label: 'Instagram', name: 'Instagram', url: 'https://www.instagram.com/penangferryrun?cnvx=bTFyNTRyZ3FlNTFh' },
  { id: 'facebook', label: 'Facebook', name: 'Facebook', url: 'https://www.facebook.com/share/1A6zhLjixu/' },
  { id: 'tiktok', label: 'TikTok', name: 'TikTok', url: 'https://www.tiktok.com/@penang.ferry.run?_r=1&_t=ZS-9C1fJOdt3jh' },
  { id: 'threads', label: 'Threads', name: 'Threads', url: 'https://www.threads.com/@penangferryrun' },
];

export const PARKING_SPOTS = [
  { name: 'Pengkalan Weld (Ferry Terminal) Car Park', distance: 'On-site · 0 m', badge: 'Closest', note: 'Right by the start/finish — arrive early, it fills fast.' },
  { name: 'Weld Quay Roadside Parking', distance: '±100 m', badge: 'Street', note: 'Roadside bays along Lebuh Weld Quay.' },
  { name: 'Esplanade (Padang Kota Lama) Car Park', distance: '±800 m', badge: 'Open-air', note: 'Open-air parking near the Esplanade.' },
  { name: 'Lebuh Light / Lebuh Pantai Parking', distance: '±900 m', badge: 'Street', note: 'Street bays near the courthouse district.' },
  { name: 'Komtar / Prangin Mall Multi-Storey', distance: '±1.5 km', badge: 'Covered', note: 'Covered parking, short e-hail to the venue.' },
  { name: 'Penang Times Square / Sia Boey', distance: '±1.8 km', badge: 'Covered', note: 'Multi-storey option with easy access.' },
];

export const NEARBY_HOTELS = [
  { name: 'Royale Chulan Penang', distance: '±0.7 km', badge: '4-star', note: 'Heritage-style hotel a short walk from Weld Quay.' },
  { name: 'The Prestige Hotel Penang', distance: '±1.0 km', badge: 'Boutique', note: 'Glasshouse-style hotel in the heart of George Town.' },
  { name: 'Eastern & Oriental Hotel', distance: '±1.2 km', badge: '5-star', note: 'Iconic seafront colonial hotel.' },
  { name: 'Bayview Hotel Georgetown', distance: '±1.1 km', badge: '4-star', note: 'Central stay near Farquhar Street.' },
  { name: 'Seven Terraces', distance: '±1.1 km', badge: 'Boutique', note: 'Award-winning Peranakan heritage hotel.' },
  { name: 'Yeng Keng Hotel', distance: '±1.2 km', badge: 'Heritage', note: 'Restored 19th-century mansion on Chulia Street.' },
  { name: 'Cititel Penang', distance: '±1.3 km', badge: '3-star', note: 'Value option along Penang Road.' },
  { name: 'The Wembley — A St Giles Hotel', distance: '±1.4 km', badge: '4-star', note: 'Modern rooms near Magazine Road.' },
];

export const RACE_CATEGORIES = [
  {
    id: '6KM',
    distance: '6 KM',
    title: 'Heritage Fun Run',
    price: 59,
    flagOff: '6:45 AM',
    cutoff: '1.5 Hours',
    minAge: 'Ages 7 and above',
    featured: false,
    routeImage: '/Routemap5km.jpeg',
    medalImage: '/medal5km.jpeg',
    jerseyImage: '/tshirt5km.jpeg',
    sizeChartImage: '/size5km.png',
    routeSummary:
      'Start & finish at Pengkalan Weld, looping the George Town waterfront and Padang Kota Lama.',
    landmarks: [
      'Start / Finish at Pengkalan Weld',
      'George Town Heritage Street Loop',
      'Jalan Sultan Ahmad Shah Stretch',
      'Esplanade Waterfront Return',
    ],
    perks: [
      'Official Event Tee',
      'Finisher Medal',
      'Race Bib',
      'String Bag',
      'Free Woven Bag (with Add-ons)',
    ],
  },
  {
    id: '12KM',
    distance: '12 KM',
    title: 'Straits Cruiser Run',
    price: 79,
    flagOff: '6:00 AM',
    cutoff: '2.5 Hours',
    minAge: 'Ages 13 and above',
    featured: true,
    routeImage: '/Routemap10km.jpeg',
    medalImage: '/medal10km.jpeg',
    jerseyImage: '/tshirt10km.jpeg',
    sizeChartImage: '/size10km.png',
    routeSummary:
      'Start at Pengkalan Weld, out to Gurney Drive, then back via Jalan Burma.',
    landmarks: [
      'Start / Finish at Pengkalan Weld',
      'Esplanade & Jalan Sultan Ahmad Shah',
      'Gurney Drive Coastal Turnaround',
      'Jalan Burma & Jalan Anson Return',
    ],
    perks: [
      'Official Event Tee',
      'Finisher Medal',
      'Race Bib',
      'String Bag',
      'Free Woven Bag (with Add-ons)',
    ],
  },
];

export const RUNNER_PACKAGES = [
  {
    id: 'standard',
    name: 'Standard Runner',
    adminLabel: 'Normal',
    badge: 'Standard Entry',
    tagline: 'Essential race kit for every participant.',
    prices: { '6KM': 59, '12KM': 79 },
    inclusions: [
      'Official Event Tee (3XS–7XL)',
      'Finisher Medal',
      'Race Bib',
      'String Bag',
      'Free Woven Bag (with Add-on items)',
    ],
  },
  {
    id: 'elite',
    name: 'Elite Runner',
    adminLabel: 'Elite',
    badge: 'Limited to 1,000 pax',
    tagline: 'Exclusive merch, sponsor goodies & trolley bag.',
    prices: { '6KM': 269, '12KM': 289 },
    inclusions: [
      '6 KM (RM 269) or 12 KM (RM 289) Entry',
      'Exclusive Elite Running Tee Design',
      'Get ALL Exclusive Merchandise Items',
      'At least 10 Items Sponsor Goodies',
      'Premium Trolley Bag',
    ],
  },
  {
    id: 'vip',
    name: 'VIP Runner',
    adminLabel: 'VIP',
    badge: 'Limited to 50 pax',
    tagline: 'The ultimate ferry heritage experience.',
    fixedPrice: 999,
    inclusions: [
      'Both 6 KM + 12 KM Entries Included',
      'VIP Special Design Tee',
      'Exclusive Elite Running Tee Design',
      'Get ALL Exclusive Merchandise Items',
      'At least 10 Items Sponsor Goodies',
      'Premium Trolley Bag',
      'Breakfast Private Lounge (Ferry Rooftop / Special Tent)',
      'A contribution towards preserving the Penang Ferry Museum heritage collection',
      'Your name elegantly engraved on a display plate, permanently showcased at the Penang Ferry Museum',
    ],
  },
];

/**
 * Returns the full payable amount for a package in a given distance.
 * Standard & Elite use per-distance `prices`; VIP uses a single fixed price.
 */
export function getPackagePrice(pkg, categoryId) {
  if (!pkg) return 0;
  if (typeof pkg.fixedPrice === 'number') return pkg.fixedPrice;
  if (pkg.prices && typeof pkg.prices[categoryId] === 'number') {
    return pkg.prices[categoryId];
  }
  return 0;
}

/**
 * Side-by-side feature matrix used by the PFIR 2027 package comparison table.
 * A `true` / `false` value renders as a tick / dash; a string renders as text.
 */
export const PACKAGE_COMPARISON = {
  columns: [
    {
      id: 'standard',
      name: 'Standard Runner',
      note: 'Standard Entry',
      priceLine: '6 KM RM 59 · 12 KM RM 79',
    },
    {
      id: 'elite',
      name: 'Elite Runner',
      note: 'Limited to 1,000 pax',
      priceLine: '6 KM RM 269 · 12 KM RM 289',
    },
    {
      id: 'vip',
      name: 'VIP Runner',
      note: 'Limited to 50 pax',
      priceLine: 'RM 999 · 6 KM + 12 KM',
    },
  ],
  rows: [
    {
      label: 'Distance Entry',
      standard: '6 KM or 12 KM',
      elite: '6 KM or 12 KM',
      vip: 'Both 6 KM + 12 KM',
    },
    {
      label: 'Official Event Tee',
      standard: true,
      elite: 'Exclusive Design',
      vip: 'VIP Special Design',
    },
    {
      label: 'Finisher Medal',
      standard: true,
      elite: true,
      vip: true,
    },
    {
      label: 'Race Bib',
      standard: true,
      elite: true,
      vip: true,
    },
    {
      label: 'String Bag',
      standard: true,
      elite: true,
      vip: true,
    },
    {
      label: 'Free Woven Bag (with Add-ons)',
      standard: true,
      elite: true,
      vip: true,
    },
    {
      label: 'All Exclusive Merchandise Items',
      standard: false,
      elite: true,
      vip: true,
    },
    {
      label: 'Exclusive Running Tee Design',
      standard: false,
      elite: true,
      vip: true,
    },
    {
      label: '10+ Sponsor Goodies',
      standard: false,
      elite: true,
      vip: true,
    },
    {
      label: 'Premium Trolley Bag',
      standard: false,
      elite: true,
      vip: true,
    },
    {
      label: 'VIP Special Design Tee',
      standard: false,
      elite: false,
      vip: true,
    },
    {
      label: 'Breakfast Private Lounge',
      standard: false,
      elite: false,
      vip: true,
    },
    {
      label: 'Museum Preservation Contribution',
      standard: false,
      elite: false,
      vip: true,
    },
    {
      label: 'Engraved Name Plate at Museum',
      standard: false,
      elite: false,
      vip: true,
    },
  ],
};

export const ADD_ON_ITEMS = [
  { id: 'finisher_tee', name: 'Finisher Tee Exclusive Edition', price: 49.90 },
  { id: 'bath_towel', name: 'Bath Towel', price: 39.90 },
  { id: 'face_towel', name: 'Face Towel', price: 19.90 },
  { id: 'headband', name: 'Headband', price: 15.90 },
  { id: 'wristband', name: 'Wristband', price: 12.90 },
  { id: 'socks', name: 'Socks', price: 19.90 },
  { id: 'cap', name: 'Running Cap', price: 25.90 },
  { id: 'arm_sleeve', name: 'Arm Sleeve', price: 19.90 },
  { id: 'singlet', name: 'Running Singlet', price: 22.90 },
  { id: 'pin', name: 'Enamel Pin (2 in 1)', price: 7.90 },
  { id: 'lanyard', name: 'Lanyard', price: 9.90 },
  { id: 'medal_stand', name: 'Medal Stand Display', price: 9.90 },
  { id: 'luggage_tag', name: 'Luggage Tag', price: 15.00 }, // price assumed
];

/**
 * Total price of a selected add-on map ({ [id]: qty }).
 */
export function getAddOnTotal(selectedAddOns) {
  if (!selectedAddOns) return 0;
  const total = ADD_ON_ITEMS.reduce((sum, item) => {
    const qty = Number(selectedAddOns[item.id]) || 0;
    return sum + qty * item.price;
  }, 0);
  return Math.round(total * 100) / 100;
}

/* =========================================================
   BIB NUMBER SYSTEM — 1 letter + 4 digits, colour by gender/age
   ========================================================= */
const pad4 = (n) => String(n).padStart(4, '0');

export const BIB_CATEGORIES = [
  { id: 'men_open', label: 'Men Open', letter: 'M', color: '#2E7DD1', gender: 'M', min: 13, max: 39 },
  { id: 'women_open', label: 'Women Open', letter: 'F', color: '#D4467A', gender: 'F', min: 13, max: 39 },
  { id: 'men_veteran', label: 'Men Veteran', letter: 'V', color: '#12324F', gender: 'M', min: 40, max: 200 },
  { id: 'women_veteran', label: 'Women Veteran', letter: 'W', color: '#6B4EE6', gender: 'F', min: 40, max: 200 },
  { id: 'boys', label: 'Boys', letter: 'B', color: '#1FA971', gender: 'M', min: 0, max: 12 },
  { id: 'girls', label: 'Girls', letter: 'G', color: '#EF8A3C', gender: 'F', min: 0, max: 12 },
];

const DEFAULT_BIB_CATEGORY = BIB_CATEGORIES[0];

/**
 * Extract gender + age from a Malaysian IC (YYMMDD-PB-###G).
 * Returns null when the IC/passport is not a valid MY IC.
 */
export function parseIcProfile(icNumber, eventYear = 2027) {
  const digits = String(icNumber || '').replace(/\D/g, '');
  if (digits.length < 12) return null;
  const yy = parseInt(digits.slice(0, 2), 10);
  const mm = parseInt(digits.slice(2, 4), 10);
  const dd = parseInt(digits.slice(4, 6), 10);
  if (!(mm >= 1 && mm <= 12 && dd >= 1 && dd <= 31)) return null;
  const currentYY = eventYear % 100;
  const year = yy <= currentYY ? 2000 + yy : 1900 + yy;
  const age = eventYear - year;
  const last = parseInt(digits.slice(-1), 10);
  return { age, gender: last % 2 === 1 ? 'M' : 'F' };
}

/**
 * Resolve the bib category from the runner's declared gender + age.
 * The runner's own selection always wins; the IC/passport is only a
 * fallback when age is missing, so a female runner registered with an
 * odd-digit IC or a foreign passport still gets a Women/Girls category.
 */
export function resolveBibCategory(icNumber, eventYear = 2027, profile = {}) {
  const ic = parseIcProfile(icNumber, eventYear);
  const rawGender = String(profile.gender || '').trim().toLowerCase();
  const gender = rawGender.startsWith('m')
    ? 'M'
    : rawGender.startsWith('f')
      ? 'F'
      : ic?.gender;
  const rawAge = Number(profile.age);
  const age = Number.isFinite(rawAge) && rawAge > 0 ? Math.floor(rawAge) : ic?.age;

  if (!gender) return DEFAULT_BIB_CATEGORY;
  if (!Number.isFinite(age)) {
    // Gender diketahui tetapi umur tiada — jangan jatuh ke Men Open.
    return gender === 'M' ? BIB_CATEGORIES[0] : BIB_CATEGORIES[1];
  }

  const found = BIB_CATEGORIES.find(
    (c) => c.gender === gender && age >= c.min && age <= c.max
  );
  if (found) return found;
  if (age <= 12) return gender === 'M' ? BIB_CATEGORIES[4] : BIB_CATEGORIES[5];
  if (age >= 40) return gender === 'M' ? BIB_CATEGORIES[2] : BIB_CATEGORIES[3];
  return gender === 'M' ? BIB_CATEGORIES[0] : BIB_CATEGORIES[1];
}

/**
 * Terbitkan label + warna bib daripada rekod peserta.
 * Digunakan selepas data disegerakkan dari Supabase (jadual `registrations`
 * tiada kolum bib_category/bib_color), supaya warna bib tidak jatuh ke
 * warna default hijau bila metadata tempatan hilang.
 */
export function resolveRunnerBibMeta(runner, eventYear = 2027) {
  const icNumber = runner?.icNumber || runner?.ic || '';
  const derived = resolveBibCategory(icNumber, eventYear, {
    gender: runner?.gender,
    age: runner?.age,
  });

  const label = String(runner?.bibCategory || '').trim();
  const selected = String(runner?.gender || '').trim().toLowerCase();
  const wantsFemale = selected.startsWith('f');
  const wantsMale = selected.startsWith('m');
  const conflict =
    (wantsFemale && /\b(men|male)\b/i.test(label) && !/women|female/i.test(label)) ||
    (wantsMale && /women|female/i.test(label));

  return {
    bibCategory: !label || conflict ? derived.label : label,
    bibColor: !runner?.bibColor || conflict ? derived.color : runner.bibColor,
  };
}


export function generateBibNumber(runners = [], bibCategory) {
  const letter = (bibCategory && bibCategory.letter) || 'M';
  const existing = new Set((runners || []).map((r) => r.bib).filter(Boolean));
  let max = 0;
  (runners || []).forEach((r) => {
    if (typeof r.bib === 'string' && r.bib.startsWith(letter)) {
      const n = parseInt(r.bib.slice(1), 10);
      if (!Number.isNaN(n) && n > max) max = n;
    }
  });
  let next = max + 1;
  let bib = `${letter}${pad4(next)}`;
  while (existing.has(bib)) {
    next += 1;
    bib = `${letter}${pad4(next)}`;
  }
  return bib;
}

const normalizeId = (value) => String(value || '').toLowerCase().replace(/[\s-]/g, '');

/**
 * Finds a participant by IC/passport, email, phone or bib number.
 */
export function findRunner(participants = [], query) {
  const q = normalizeId(query);
  if (!q) return null;
  return (
    (participants || []).find(
      (r) =>
        normalizeId(r.icNumber) === q ||
        normalizeId(r.email) === q ||
        normalizeId(r.phone) === q ||
        normalizeId(r.bib) === q
    ) || null
  );
}


export const PODIUM_PRIZES = [
  {
    group: '10 KM Categories (6 Divisions)',
    detail: 'Men Open (13–39), Women Open (13–39), Men Veteran (40+), Women Veteran (40+), Boys (13–17), Girls (13–17)',
    payout: '1st: RM 300 + Trophy · 2nd: RM 200 + Trophy · 3rd: RM 100 + Trophy · 4th & 5th: Trophy',
  },
  {
    group: '5 KM Junior Categories (2 Divisions)',
    detail: '5 KM Boys (7–12 Years) & 5 KM Girls (7–12 Years)',
    payout: '1st: RM 150 + Trophy · 2nd: RM 100 + Trophy · 3rd: RM 50 + Trophy · 4th & 5th: Trophy',
  },
];

export const LUCKY_DRAW_PRIZES = [
  { rank: '1st Prize', item: 'EV Bike (EV Lion G1)' },
  { rank: '2nd Prize', item: 'Steam Deck Gaming Console (256GB)' },
  { rank: '3rd Prize', item: 'Twitter Mantis Pro MTB' },
  { rank: '4th Prize', item: '5-Star Hotel Stay Voucher' },
  { rank: '5th Prize', item: '4-Star Hotel Stay Voucher' },
  { rank: '6th Prize', item: 'Garmin Forerunner 165' },
  { rank: '7th Prize', item: 'Sony SRS-NB10 Wireless Neckband Speaker' },
  { rank: '8th Prize', item: 'Sony Float Run Wireless Off-Ear Earphones' },
];

export const KIT_COLLECTION_INFO = {
  venue: 'Penang Ferry Museum, Pengkalan Weld, George Town',
  date: 'Friday & Saturday, 20–21 August 2027',
  time: '10:00 AM to 6:00 PM',
  image: '/racekitcollection.jpeg',
  policies: [
    'No jersey size changes after registration.',
    'No kit collection on race morning.',
    'Uncollected kits may be redistributed.',
    'A representative may collect with your IC/Passport copy.',
    'Bring your E-ticket to collect.',
  ],
};

export const JERSEY_SIZES = [
  { size: '3XS', chest: '15"', length: '23"', shoulder: '12"', sleeve: '5"' },
  { size: '2XS', chest: '17"', length: '25"', shoulder: '14"', sleeve: '6.5"' },
  { size: 'XS', chest: '18"', length: '26"', shoulder: '15"', sleeve: '7"' },
  { size: 'S', chest: '19"', length: '27"', shoulder: '16"', sleeve: '7.5"' },
  { size: 'M', chest: '20"', length: '28"', shoulder: '17"', sleeve: '8"' },
  { size: 'L', chest: '21"', length: '29"', shoulder: '18"', sleeve: '8.5"' },
  { size: 'XL', chest: '22"', length: '30"', shoulder: '19"', sleeve: '9"' },
  { size: '2XL', chest: '23"', length: '31"', shoulder: '20"', sleeve: '9.5"' },
  { size: '3XL', chest: '24"', length: '32"', shoulder: '21"', sleeve: '10"' },
  { size: '4XL', chest: '25"', length: '33"', shoulder: '22"', sleeve: '10"' },
  { size: '5XL', chest: '26"', length: '34"', shoulder: '23"', sleeve: '10"' },
  { size: '6XL', chest: '27"', length: '35"', shoulder: '24"', sleeve: '10"' },
  { size: '7XL', chest: '28"', length: '36"', shoulder: '25"', sleeve: '10"' },
];

export const FPX_BANKS = [
  { id: 'maybank', name: 'Maybank2u', short: 'M2U', color: '#FFC800', text: '#070B0C' },
  { id: 'cimb', name: 'CIMB Clicks', short: 'CIMB', color: '#D91A2A', text: '#FFFFFF' },
  { id: 'public', name: 'Public Bank', short: 'PBe', color: '#C8102E', text: '#FFFFFF' },
  { id: 'rhb', name: 'RHB Now', short: 'RHB', color: '#0067B1', text: '#FFFFFF' },
  { id: 'hlb', name: 'Hong Leong Connect', short: 'HLB', color: '#002D72', text: '#FFFFFF' },
  { id: 'ambank', name: 'AmOnline', short: 'AmBank', color: '#E31837', text: '#FFFFFF' },
  { id: 'bankislam', name: 'Bank Islam', short: 'BIMB', color: '#9E1B32', text: '#FFFFFF' },
  { id: 'bsn', name: 'myBSN', short: 'BSN', color: '#009B9E', text: '#FFFFFF' },
];

export const INITIAL_RUNNERS = [
  {
    bib: 'PFR-1001',
    fullName: 'Ahmad Syafiq Bin Roslan',
    icNumber: '940518-07-5123',
    email: 'syafiq.roslan@example.com',
    phone: '+60 12-488 9102',
    gender: 'Male',
    age: 33,
    emergency: 'Farah — +60 19-876 5432',
    category: '12 KM',
    pkg: 'Elite',
    size: 'M',
    amount: 999,
    payment: 'FPX (Maybank2u)',
    fpxTxnId: 'FPX88412031',
    registeredAt: '2026-10-12 09:14',
    kitCollected: true,
  },
  {
    bib: 'PFR-1002',
    fullName: 'Mei Ling Tan',
    icNumber: '971102-07-6044',
    email: 'meiling.tan@example.com',
    phone: '+60 16-521 3340',
    gender: 'Female',
    age: 30,
    emergency: 'Jason Tan — +60 16-400 8821',
    category: '6 KM',
    pkg: 'VIP',
    size: 'S',
    amount: 269,
    payment: 'FPX (CIMB Clicks)',
    fpxTxnId: 'FPX88412089',
    registeredAt: '2026-10-14 14:32',
    kitCollected: false,
  },
  {
    bib: 'PFR-1003',
    fullName: 'Karthik A/L Subramaniam',
    icNumber: '890324-07-5581',
    email: 'karthik.s@example.com',
    phone: '+60 17-412 7789',
    gender: 'Male',
    age: 38,
    emergency: 'Devi — +60 17-412 7700',
    category: '12 KM',
    pkg: 'Standard',
    size: 'L',
    amount: 79,
    payment: 'FPX (Public Bank)',
    fpxTxnId: 'FPX88412144',
    registeredAt: '2026-10-15 18:05',
    kitCollected: false,
  },
  {
    bib: 'PFR-1004',
    fullName: 'Nurul Huda Binti Aziz',
    icNumber: '010819-07-5210',
    email: 'nurul.huda@example.com',
    phone: '+60 13-902 1148',
    gender: 'Female',
    age: 26,
    emergency: 'Aziz — +60 19-442 3011',
    category: '6 KM',
    pkg: 'Standard',
    size: 'XS',
    amount: 59,
    payment: 'FPX (RHB Now)',
    fpxTxnId: 'FPX88412210',
    registeredAt: '2026-10-16 11:20',
    kitCollected: true,
  },
];
