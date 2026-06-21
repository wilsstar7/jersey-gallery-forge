// Simple localStorage-backed guest cart with a tiny pub/sub.
export type GuestCartItem = { variantId: string; quantity: number };
const KEY = "tlr_guest_cart_v1";
type Listener = (items: GuestCartItem[]) => void;
const listeners = new Set<Listener>();

export function getGuestCart(): GuestCartItem[] {
  if (typeof window === "undefined") return [];
  try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch { return []; }
}
function persist(items: GuestCartItem[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(KEY, JSON.stringify(items));
  listeners.forEach((l) => l(items));
}
export function addGuest(variantId: string, qty = 1) {
  const items = getGuestCart();
  const idx = items.findIndex((i) => i.variantId === variantId);
  if (idx >= 0) items[idx].quantity += qty;
  else items.push({ variantId, quantity: qty });
  persist(items);
}
export function updateGuest(variantId: string, qty: number) {
  const items = getGuestCart().map((i) => (i.variantId === variantId ? { ...i, quantity: qty } : i)).filter((i) => i.quantity > 0);
  persist(items);
}
export function removeGuest(variantId: string) {
  persist(getGuestCart().filter((i) => i.variantId !== variantId));
}
export function clearGuest() { persist([]); }
export function subscribeGuest(l: Listener) { listeners.add(l); return () => listeners.delete(l); }
