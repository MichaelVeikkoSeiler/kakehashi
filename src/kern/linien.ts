import { LINIE, LINIEN, type Linie } from '../inhalt/linien';
import { mische, tag } from './lernsystem';
import type { Stand } from './typen';
/** [Kanji, Kana, Umschrift, x, y] */
export type Halt = [string, string, string, number, number];
export type Netz = Record<string, { st: Halt[]; w: string[] }>;
/** zeig = kennenlernen, wo = Linie antippen, was = Linie benennen, ziel = welche Linie hält in … */
export interface LFrage { art: 'zeig' | 'wo' | 'was' | 'ziel'; l: Linie; wahl?: Linie[]; halt?: Halt; nochmals?: number }
const drei = (l: Linie, aus: Linie[] = LINIEN) => mische([l, ...mische((aus.length > 2 ? aus : LINIEN).filter(x => x !== l)).slice(0, 2)]);
/** Alle Linien, die an einem Bahnhof halten. */
export const linienAn = (n: Netz, k: string) => LINIEN.filter(l => n[l.id].st.some(s => s[0] === k));
/** Fragt nur Bahnhöfe, an denen genau eine Linie hält, sonst wären mehrere Antworten richtig. */
export function zielFrage(n: Netz, l: Linie, aus?: Linie[]): LFrage { const h = mische(n[l.id].st.filter(s => linienAn(n, s[0]).length === 1))[0]; return h ? { art: 'ziel', l, halt: h, wahl: drei(l, aus) } : { art: 'was', l, wahl: drei(l, aus) }; }
export function lkurs(n: Netz, ls: Linie[]): LFrage[] {
  const o: LFrage[] = []; for (let i = 0; i < ls.length; i += 3) { const g = ls.slice(i, i + 3); o.push(...g.map(l => ({ art: 'zeig' as const, l })), ...mische(g).map(l => ({ art: 'wo' as const, l }))); }
  return [...o, ...mische(ls).map(l => ({ art: 'was' as const, l, wahl: drei(l, ls) })), ...mische(ls).map(l => zielFrage(n, l, ls))];
}
export const labfrage = (n: Netz, ls: Linie[] = LINIEN): LFrage[] => mische(ls).map((l, i) => i % 3 === 0 ? { art: 'wo', l } : i % 3 === 1 ? { art: 'was', l, wahl: drei(l) } : zielFrage(n, l));
export const faelligeLinien = (s: Stand, jetzt = new Date()) => Object.entries(s.orte).filter(([id, x]) => LINIE[id] && x.d <= tag(jetzt)).map(([id]) => LINIE[id]);
/** Drei mögliche nächste Halte, alle von derselben Linie und noch nicht befahren. */
export function naechsterHalt(st: Halt[], i: number): Halt[] { const r = st[i + 1], rest = [...st.slice(i + 2), ...st.slice(0, i).reverse()].slice(0, 6); return mische([r, ...mische(rest).slice(0, 2)]); }
export const punkteVon = (w: string): [number, number][] => w.slice(1).split('L').map(p => p.split(' ').map(Number) as [number, number]);
/** Abstand eines Punkts zu einem Linienzug. */
export function abstandZu(p: [number, number], w: string) { const q = punkteVon(w); let d = Infinity; for (let i = 1; i < q.length; i++) { const [a, b] = [q[i - 1], q[i]], x = b[0] - a[0], y = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * x + (p[1] - a[1]) * y) / (x * x + y * y || 1))); d = Math.min(d, Math.hypot(p[0] - a[0] - t * x, p[1] - a[1] - t * y)); } return d; }
export const L_ASPEKT = .957, L_ALLE = '102 88 264 275.9';
/** Ausschnitt, in den eine Linie ganz hineinpasst. */
export function ausschnitt(st: Halt[]) { const X = st.map(s => s[3]), Y = st.map(s => s[4]), a = Math.min(...X), b = Math.max(...X), c = Math.min(...Y), d = Math.max(...Y), w = Math.min(264, Math.max(34, (b - a) * 1.45, (d - c) * 1.3 * L_ASPEKT)), h = w / L_ASPEKT; return [(a + b - w) / 2, (c + d - h) / 2, w, h].map(v => +v.toFixed(1)).join(' '); }
