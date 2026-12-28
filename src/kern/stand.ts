import type { Einstellungen, Kartenstand, Lernstand, Stand, Thema } from './typen';
import { KOENNEN } from './typen';
import { DECKEL_WAHL } from './lernsystem';

export const EIN: Einstellungen = { umschrift: true, tempo: .85, ziel: 20, thema: 'auto', spracheErlaubt: false, links: false, nurStift: false, neigung: true, druck: {}, quiz: {}, sicherung: 0, stimme: 'referenz', nachschub: true, klaenge: 'leise', t: 0 };
export const leer = (): Stand => ({ version: 1, karten: {}, tage: {}, eigene: {}, ein: { ...EIN }, kurse: {}, wegWerke: {}, themen: {}, orte: {} });
const schluessel = (a: object = {}, b: object = {}) => new Set([...Object.keys(a), ...Object.keys(b)]);

/** Der jüngere Eintrag gewinnt. Bei gleicher Zeit entscheidet der Inhalt, damit alle Geräte gleich wählen. */
const juenger = <T extends { t: number }>(x?: T, y?: T): T | undefined => !y ? x : !x ? y : x.t !== y.t ? (x.t > y.t ? x : y) : JSON.stringify(x) >= JSON.stringify(y) ? x : y;

/** Führt zwei Stände zusammen. Pro Können gewinnt der jüngere Eintrag, es geht nichts verloren. */
export function vereine(a: Stand, b: Stand): Stand {
  const o = leer();
  for (const id of schluessel(a.karten, b.karten)) { const k: Kartenstand = {}; for (const f of KOENNEN) { const n = juenger(a.karten[id]?.[f], b.karten[id]?.[f]); if (n) k[f] = n; } o.karten[id] = k; }
  for (const id of schluessel(a.eigene, b.eigene)) { o.eigene[id] = juenger(a.eigene[id], b.eigene[id])!; }
  for (const t of schluessel(a.tage, b.tage)) o.tage[t] = Math.max(a.tage[t] ?? 0, b.tage[t] ?? 0);
  for (const f of ['kurse', 'wegWerke'] as const) for (const k of schluessel(a[f], b[f])) o[f][k] = Math.max(a[f][k] ?? 0, b[f][k] ?? 0);
  for (const id of schluessel(a.themen, b.themen)) { const x = a.themen[id], y = b.themen[id]; o.themen[id] = x?.weg ? x : y?.weg ? y : x ?? y; }
  for (const id of schluessel(a.orte, b.orte)) o.orte[id] = juenger(a.orte[id], b.orte[id])!;
  o.ein = a.ein.t >= b.ein.t ? { ...EIN, ...a.ein } : { ...EIN, ...b.ein }; return o;
}

const istObj = (x: unknown): x is Record<string, any> => !!x && typeof x === 'object' && !Array.isArray(x);
const zahl = (x: unknown, min: number, max: number, sonst: number) => typeof x === 'number' && isFinite(x) ? Math.min(max, Math.max(min, x)) : sonst;
const lernstand = (x: any): Lernstand | undefined => istObj(x) && typeof x.d === 'string' && /^\d{4}-\d\d-\d\d$/.test(x.d) ? { b: Math.round(zahl(x.b, 0, 7, 0)), d: x.d, ok: zahl(x.ok, 0, 1e6, 0), no: zahl(x.no, 0, 1e6, 0), t: zahl(x.t, 0, 1e14, 0) } : undefined;

const kette = (x: unknown): x is string => typeof x === 'string' && x.length < 2000;
function pruefeThema(id: string, x: any): Thema | null {
  if (!/^n-[a-z0-9]+$/.test(id) || !istObj(x) || !['kultur', 'geschichte', 'bahn'].includes(x.bereich)) return null;
  if (![x.t, x.j, x.tipp].every(kette) || !Array.isArray(x.p) || !x.p.every(kette) || !Array.isArray(x.q) || !x.q.every((f: unknown) => Array.isArray(f) && f.length === 4 && f.every(kette)) || !Array.isArray(x.links)) return null;
  return { id, t: x.t, j: x.j, thema: 'Kultur', p: x.p, tipp: x.tipp, q: x.q, bereich: x.bereich, links: x.links.filter((l: any) => kette(l?.t) && kette(l?.u) && l.u.startsWith('https://')).map((l: any) => ({ t: l.t, u: l.u })), zeit: zahl(x.zeit, 0, 1e14, 0), ...(x.weg ? { weg: true } : {}) };
}

/** Prüft und übernimmt fremde Daten: eigene Sicherungen und den Lernstand aus Niwa (ein Wert pro Karte). */
export function lies(x: unknown): Stand | null {
  if (!istObj(x) || !istObj(x.karten)) return null;
  const s = leer(), niwa = x.version === undefined;
  for (const [id, k] of Object.entries(x.karten)) {
    if (!/^[kjwv]:./.test(id) || !istObj(k)) continue;
    if (niwa) { const l = lernstand(k); if (l) { const n = { ...l, b: Math.min(l.b, DECKEL_WAHL) }; s.karten[id] = { lesen: n, verstehen: { ...n }, schreiben: { ...n, b: Math.min(n.b, 1) } }; } }
    else { const o: Kartenstand = {}; for (const f of KOENNEN) { const l = lernstand(k[f]); if (l) o[f] = l; } if (Object.keys(o).length) s.karten[id] = o; }
  }
  if (istObj(x.tage)) for (const [t, n] of Object.entries(x.tage)) if (/^\d{4}-\d\d-\d\d$/.test(t)) s.tage[t] = zahl(n, 0, 1e5, 0);
  if (istObj(x.eigene)) for (const [id, w] of Object.entries(x.eigene)) if (/^w:./.test(id) && istObj(w)) s.eigene[id] = { l: String(w.l ?? ''), k: String(w.k ?? ''), de: String(w.de ?? ''), t: zahl(w.t, 0, 1e14, 0), ...(w.weg ? { weg: true } : {}) };
  for (const f of ['kurse', 'wegWerke'] as const) if (istObj(x[f])) for (const [k, n] of Object.entries(x[f])) s[f][k] = zahl(n, 0, 1e14, 0);
  if (istObj(x.themen)) for (const [id, v] of Object.entries(x.themen)) { const h = pruefeThema(id, v); if (h) s.themen[id] = h; }
  if (istObj(x.orte)) for (const [id, v] of Object.entries(x.orte)) { const n = lernstand(v); if (n && /^[rsl]:[a-z]+$/.test(id)) s.orte[id] = n; }
  if (!niwa && istObj(x.ein)) { const e = x.ein; s.ein = { ...EIN, ...Object.fromEntries(Object.entries(e).filter(([k, v]) => k in EIN && typeof v === typeof (EIN as any)[k])) } as Einstellungen; }
  if (!['referenz', 'claude', 'geraet'].includes(s.ein.stimme)) s.ein.stimme = 'referenz';
  if (!['aus', 'leise', 'normal'].includes(s.ein.klaenge)) s.ein.klaenge = 'leise';
  return s;
}
