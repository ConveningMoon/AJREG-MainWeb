// Photos a visitor marked with a heart. Kept only in their own browser.
const KEY = "ajreg.winter-gala.favorites";
const EMPTY: number[] = [];
let cache: number[] | null = null;
const listeners = new Set<() => void>();

function read(): number[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(value) ? value.filter((id): id is number => Number.isInteger(id)) : EMPTY;
  } catch {
    return EMPTY;
  }
}

export const favorites = {
  get: () => (cache ??= read()),
  getServer: () => EMPTY,
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => { listeners.delete(listener); };
  },
  toggle(id: number) {
    const current = favorites.get();
    cache = current.includes(id) ? current.filter((item) => item !== id) : [...current, id];
    try { localStorage.setItem(KEY, JSON.stringify(cache)); } catch { /* storage off: hearts last until the page closes */ }
    listeners.forEach((listener) => listener());
  },
};
