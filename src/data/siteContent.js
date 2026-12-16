import {
  ADD_ON_ITEMS,
  CONTACT_INFO,
  EVENT_INFO,
  KIT_COLLECTION_INFO,
  LUCKY_DRAW_PRIZES,
  PODIUM_PRIZES,
  RACE_CATEGORIES,
  RUNNER_PACKAGES,
  SOCIAL_LINKS,
} from './eventData.js';

/**
 * Kandungan laman yang boleh disunting melalui Admin → Site Editor.
 * Semua nilai di bawah ialah DEFAULT; rekod sebenar disimpan dalam
 * localStorage (STORAGE_KEYS.content) dan dinormalisasi bila dimuatkan.
 */
export const DEFAULT_SITE_CONTENT = {
  hero: {
    titleLines: ['From The', 'Straits To', 'The Streets.'],
    lead:
      "Run the waterfront. Chase the sunrise. Take on 6 KM or 12 KM through George Town's living heritage — finish to a sculpted 3D Penang Ferry medal and a shot at RM 20,000+ in lucky draw prizes.",
    registerLabel: 'Register Now',
  },
  facts: [
    { label: 'Race Day', value: EVENT_INFO.dateLabel },
    { label: 'Start / Finish', value: 'Penang Ferry Museum, Pengkalan Weld, George Town' },
    { label: 'Categories', value: '6 KM & 12 KM' },
    { label: 'Kit Collection', value: '20–21 Aug 2027 · Ferry Museum' },
  ],
  categories: RACE_CATEGORIES,
  packages: RUNNER_PACKAGES,
  addOns: ADD_ON_ITEMS,
  podiumPrizes: PODIUM_PRIZES,
  luckyDrawPrizes: LUCKY_DRAW_PRIZES,
  kitCollection: KIT_COLLECTION_INFO,
  contact: CONTACT_INFO,
  socials: SOCIAL_LINKS,
};

const clone = (value) => JSON.parse(JSON.stringify(value));

export const cloneDefaultContent = () => clone(DEFAULT_SITE_CONTENT);

/** Gabungkan rekod tersimpan dengan default supaya medan baharu tidak hilang. */
export function normalizeSiteContent(value) {
  const base = cloneDefaultContent();
  if (!value || typeof value !== 'object') return base;

  const list = (candidate, fallback) =>
    Array.isArray(candidate) && candidate.length > 0 ? candidate : fallback;

  return {
    ...base,
    ...value,
    hero: { ...base.hero, ...(value.hero || {}) },
    facts: Array.isArray(value.facts) ? value.facts : base.facts,
    categories: list(value.categories, base.categories),
    packages: list(value.packages, base.packages),
    addOns: Array.isArray(value.addOns) ? value.addOns : base.addOns,
    podiumPrizes: Array.isArray(value.podiumPrizes) ? value.podiumPrizes : base.podiumPrizes,
    luckyDrawPrizes: Array.isArray(value.luckyDrawPrizes)
      ? value.luckyDrawPrizes
      : base.luckyDrawPrizes,
    kitCollection: { ...base.kitCollection, ...(value.kitCollection || {}) },
    contact: { ...base.contact, ...(value.contact || {}) },
    socials: Array.isArray(value.socials) ? value.socials : base.socials,
  };
}

/** Senarai baris teks ↔ textarea (satu item setiap baris). */
export const linesToText = (lines) => (Array.isArray(lines) ? lines.join('\n') : '');
export const textToLines = (text) =>
  String(text || '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
