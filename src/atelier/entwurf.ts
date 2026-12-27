import type { Format, Strich } from '../kern/typen';
/* Ungesichertes Blatt überlebt ein Neuladen, etwa wenn eine neue Version erscheint. */
export interface Entwurf { z: string; format: Format; s: Strich[] }
const K = 'kakehashi-entwurf';
export const merkeEntwurf = (e: Entwurf | null) => { try { if (e?.s.length) localStorage.setItem(K, JSON.stringify(e)); else localStorage.removeItem(K); } catch { /* zu gross oder gesperrt */ } };
export function holeEntwurf(): Entwurf | null { try { const e = JSON.parse(localStorage.getItem(K) ?? 'null'); return e && typeof e.z === 'string' && Array.isArray(e.s) && e.s.length ? e : null; } catch { return null; } }
