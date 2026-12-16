import { EVENT_INFO, RACE_RESULTS } from './eventData';
import { DEFAULT_MERCH_PRODUCTS } from './merchData';

export const STORAGE_KEYS = {
  event: 'pfir_current_event_v2',
  results: 'pfir_results_v1',
  products: 'pfir_products_v1',
  content: 'pfir_site_content_v1',
};

export const CHECKOUT_KEYS = {
  runner: 'pfir_pending_runner_v1',
  merch: 'pfir_pending_merch_v1',
};

export function loadJSON(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed) return parsed;
    }
  } catch {
    // ignore storage errors
  }
  return fallback;
}

export function saveJSON(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage errors
  }
}

export function takeJSON(key) {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw) {
      window.localStorage.removeItem(key);
      return JSON.parse(raw);
    }
  } catch {
    // ignore storage errors
  }
  return null;
}

export const DEFAULT_CURRENT_EVENT = {
  ...EVENT_INFO,
  year: Number(String(EVENT_INFO.targetIso).slice(0, 4)) || 2027,
};

export const DEFAULT_RESULTS = RACE_RESULTS;
export const DEFAULT_PRODUCTS = DEFAULT_MERCH_PRODUCTS;
