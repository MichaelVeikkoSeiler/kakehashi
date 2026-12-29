/* Was kann dieses Gerät sinnvoll? Zeichnen braucht Stift oder Finger. Laptops mit Maus oder Trackpad bekommen darum keine Strichübungen.
   Die Wahl gilt nur für dieses Gerät und wird nicht abgeglichen. */
import { useSyncExternalStore } from 'react';
export type Zeichnen = 'auto' | 'ja' | 'nein';
const K = 'kakehashi-zeichnen', H = new Set<() => void>(); let wahl: Zeichnen = 'auto'; try { const w = localStorage.getItem(K); if (w === 'ja' || w === 'nein') wahl = w; } catch { /* auto */ }
const fein = globalThis.matchMedia?.('(pointer: fine) and (hover: hover)');
export const istIPad = () => /iPad/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
/** Ein iPad mit Tastatur bleibt ein Schreibgerät, ein Laptop mit Touchscreen bleibt ein Laptop. */
export const erkannt = () => istIPad() || !fein?.matches;
export const kannZeichnen = () => wahl === 'auto' ? erkannt() : wahl === 'ja';
export const zeichenWahl = () => wahl;
export function setzeZeichnen(w: Zeichnen) { wahl = w; try { w === 'auto' ? localStorage.removeItem(K) : localStorage.setItem(K, w); } catch { /* gilt bis zum Neuladen */ } H.forEach(h => h()); }
fein?.addEventListener?.('change', () => H.forEach(h => h()));
export const useZeichnen = () => useSyncExternalStore(h => { H.add(h); return () => { H.delete(h); }; }, kannZeichnen);
/** Handys und Android-Geräte: eigene Auswahl statt der riesigen Systemliste. */
export const kompakt = () => /Android/.test(navigator.userAgent) || !!globalThis.matchMedia?.('(pointer: coarse) and (max-width: 700px)').matches;
