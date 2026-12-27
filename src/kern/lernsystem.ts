import type { Kartenstand, Koennen, Lernstand, Stand } from './typen';
import { KOENNEN } from './typen';

/** Abstand in Tagen pro Fach. */
export const FACH = [0, 1, 2, 4, 8, 16, 35, 90];
/** Eine richtige Auswahlantwort kann geraten sein. Sie hebt eine Karte höchstens bis Fach 3. */
export const DECKEL_WAHL = 3;
export const FEST_AB = 5;
export type Beweis = 'wahl' | 'frei';

export const tag = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const inTagen = (n: number, von = new Date()) => { const d = new Date(von); d.setDate(d.getDate() + n); return tag(d); };

export function naechster(alt: Lernstand | undefined, ok: boolean, beweis: Beweis, jetzt = new Date()): Lernstand {
  const k: Lernstand = { ...(alt ?? { b: 0, d: tag(jetzt), ok: 0, no: 0, t: 0 }) }, reif = k.d <= tag(jetzt);
  if (ok) {
    if (reif) { k.b = Math.max(k.b, Math.min(k.b + 1, beweis === 'wahl' ? DECKEL_WAHL : 7)); k.d = inTagen(FACH[k.b], jetzt); }
    k.ok++;
  } else { k.b = Math.min(k.b, 1); k.no++; k.d = tag(jetzt); }
  k.t = jetzt.getTime(); return k;
}
export const gelernt = (k?: Kartenstand) => !!k && KOENNEN.some(f => k[f]);
export const sitztFest = (k?: Kartenstand) => !!k && KOENNEN.every(f => (k[f]?.b ?? 0) >= FEST_AB);
export const schwaechstes = (k?: Kartenstand) => k ? Math.min(...KOENNEN.map(f => k[f]?.b ?? 0)) : 0;
export function faellig(s: Stand, gibt: (id: string) => boolean, jetzt = new Date()): { id: string; f: Koennen }[] {
  const h = tag(jetzt), o: { id: string; f: Koennen; b: number }[] = [];
  for (const [id, k] of Object.entries(s.karten)) if (gibt(id)) for (const f of KOENNEN) { const l = k[f]; if (l && l.d <= h) o.push({ id, f, b: l.b }); }
  return o.sort((a, b) => a.b - b.b);
}
export function serie(tage: Record<string, number>, jetzt = new Date()) {
  let n = 0, i = tage[tag(jetzt)] ? 0 : -1; while (tage[inTagen(i, jetzt)]) { n++; i--; } return n;
}
export const mische = <T,>(a: T[]): T[] => { const o = [...a]; for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return o; };
