const KEY = 'laa-save-v1';
const DEFAULT = { stars: 0, pax: 0, done: { checkin: false, passport: false } };

function load() {
  try {
    const p = JSON.parse(localStorage.getItem(KEY) || '{}');
    return { ...DEFAULT, ...p, done: { ...DEFAULT.done, ...(p.done || {}) } };
  } catch {
    return structuredClone(DEFAULT);
  }
}

export const state = load();

export function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* private mode */ }
}