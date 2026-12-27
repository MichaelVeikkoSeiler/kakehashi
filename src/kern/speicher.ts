import { useSyncExternalStore } from 'react';
import { ART, setzeEigene } from './karten';
import { naechster, tag, type Beweis } from './lernsystem';
import { leer, lies, vereine } from './stand';
import type { Einstellungen, Koennen, Stand, Thema, Werk } from './typen';

/* IndexedDB «kakehashi»: Lager «stand» (ein Dokument) und «werke». Neue Versionen ergänzen Lager, sie löschen nie eines. */
let db: IDBDatabase | null = null;
const warte = <T,>(r: IDBRequest<T>) => new Promise<T>((ja, nein) => { r.onsuccess = () => ja(r.result); r.onerror = () => nein(r.error); });
const fertig = (t: IDBTransaction) => new Promise<void>((ja, nein) => { t.oncomplete = () => ja(); t.onerror = t.onabort = () => nein(t.error); });
function oeffne(): Promise<IDBDatabase> {
  return new Promise((ja, nein) => {
    const r = indexedDB.open('kakehashi', 1);
    r.onupgradeneeded = () => { const d = r.result; if (!d.objectStoreNames.contains('stand')) d.createObjectStore('stand'); if (!d.objectStoreNames.contains('werke')) d.createObjectStore('werke', { keyPath: 'id' }); };
    r.onsuccess = () => ja(r.result); r.onerror = () => nein(r.error); r.onblocked = () => nein(new Error('blockiert'));
  });
}
let stand: Stand = leer(), werke: Werk[] = [], nummer = 0; let uhr: ReturnType<typeof setTimeout> | undefined;
export let dauerhaft = false;
const hoerer = new Set<() => void>();
const melde = () => { nummer++; hoerer.forEach(h => h()); };
const abo = (h: () => void) => { hoerer.add(h); return () => { hoerer.delete(h); }; };
/** Meldet jede Änderung an Lernstand oder Werken. */
export const abonniere = abo;
export const holeStand = () => stand;
export const useStand = () => { useSyncExternalStore(abo, () => nummer); return stand; };
export const useWerke = () => { useSyncExternalStore(abo, () => nummer); return werke; };

export async function start() {
  try {
    db = await oeffne(); db.onversionchange = () => { db?.close(); db = null; };
    const roh = await warte(db.transaction('stand').objectStore('stand').get('ich')); if (roh) stand = lies(roh) ?? leer();
    werke = (await warte(db.transaction('werke').objectStore('werke').getAll()) as Werk[]).sort((a, b) => b.datum - a.datum); dauerhaft = true;
    navigator.storage?.persist?.().catch(() => {});
  } catch { dauerhaft = false; }
  setzeEigene(stand.eigene); melde();
}
/* Zusammenführen statt überschreiben: Ein zweites offenes Fenster verliert so nichts. */
async function schreibe() {
  clearTimeout(uhr); uhr = undefined; if (!db) return;
  try { const t = db.transaction('stand', 'readwrite'), s = t.objectStore('stand'), alt = await warte(s.get('ich')); const a = alt && lies(alt); if (a) { stand = vereine(stand, a); setzeEigene(stand.eigene); } s.put(stand, 'ich'); await fertig(t); }
  catch { dauerhaft = false; melde(); }
}
if (typeof document !== 'undefined') document.addEventListener('visibilitychange', () => { if (document.hidden && uhr) schreibe(); });
function aendere(f: (s: Stand) => Stand) { stand = f(stand); clearTimeout(uhr); uhr = setTimeout(schreibe, 250); melde(); }

export const zaehle = () => aendere(s => ({ ...s, tage: { ...s.tage, [tag()]: (s.tage[tag()] ?? 0) + 1 } }));
export function werte(id: string, f: Koennen, ok: boolean, beweis: Beweis, anlegen = true) {
  if (!ART[id] || (!anlegen && !stand.karten[id]?.[f])) { zaehle(); return; }
  aendere(s => ({ ...s, karten: { ...s.karten, [id]: { ...s.karten[id], [f]: naechster(s.karten[id]?.[f], ok, beweis) } } })); zaehle();
}
/** Merkt ein Zeichen zum Schreiben vor. Es erscheint auf dem nächsten Gerät mit Stift oder Finger. */
export const merkeSchreiben = (id: string) => { if (ART[id] && !stand.karten[id]?.schreiben) aendere(s => ({ ...s, karten: { ...s.karten, [id]: { ...s.karten[id], schreiben: { b: 0, d: tag(), ok: 0, no: 0, t: Date.now() } } } })); };
export const stelle = (e: Partial<Einstellungen>) => aendere(s => ({ ...s, ein: { ...s.ein, ...e, t: Date.now() } }));
export function setzeWort(l: string, k: string, de: string): boolean { const id = 'w:' + l + (k ? '/' + k : ''); if (ART[id]) return false; aendere(s => ({ ...s, eigene: { ...s.eigene, [id]: { l, k, de, t: Date.now() } } })); setzeEigene(stand.eigene); melde(); return true; }
export function loescheWort(id: string) { aendere(s => ({ ...s, eigene: { ...s.eigene, [id]: { ...s.eigene[id], weg: true, t: Date.now() } } })); setzeEigene(stand.eigene); melde(); }

export async function sichereWerk(w: Werk) { w = { ...w, t: w.t ?? Date.now() }; if (!db) throw new Error('Kein Speicher'); const t = db.transaction('werke', 'readwrite'); t.objectStore('werke').put(w); await fertig(t); werke = [w, ...werke.filter(x => x.id !== w.id)].sort((a, b) => b.datum - a.datum); melde(); }
/** Ändert einzelne Angaben. Nimmt immer den neusten Stand, damit zwei schnelle Änderungen sich nicht überschreiben. */
export async function aendereWerk(id: string, o: Partial<Werk>) { const w = werke.find(x => x.id === id); if (!w) return; const n = { ...w, ...o, t: Date.now() }; werke = werke.map(x => x.id === id ? n : x).sort((a, b) => b.datum - a.datum); melde(); await sichereWerk(n); }
export async function loescheWerk(id: string) { if (!db) return; const t = db.transaction('werke', 'readwrite'); t.objectStore('werke').delete(id); await fertig(t); werke = werke.filter(x => x.id !== id); aendere(s => ({ ...s, wegWerke: { ...s.wegWerke, [id]: Date.now() } })); }

/* ---------- Sicherung: eine Datei mit Lernstand und Werken ---------- */
export const zuText = (b: Blob) => new Promise<string>((ja, nein) => { const r = new FileReader(); r.onload = () => ja(String(r.result)); r.onerror = () => nein(r.error); r.readAsDataURL(b); });
export const zuBlob = (s: string) => { const [k, d] = s.split(','), b = atob(d), a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return new Blob([a], { type: /data:([^;]+)/.exec(k)?.[1] ?? 'image/png' }); };
/** Werk als JSON-taugliches Objekt und zurück. Nur geprüfte Felder und Bildarten kommen herein. */
export const packe = async (w: Werk) => ({ ...w, bild: await zuText(w.bild), ...(w.original ? { original: await zuText(w.original) } : {}) });
const BILD = /^data:image\/(png|jpeg|webp);base64,/;
export function entpacke(w: any): Werk | null {
  if (typeof w?.id !== 'string' || w.id.length > 80 || typeof w.bild !== 'string' || !BILD.test(w.bild) || !Array.isArray(w.striche)) return null; const s = (x: unknown) => typeof x === 'string' ? x : '';
  return { id: w.id, datum: Number(w.datum) || Date.now(), zeichen: s(w.zeichen), notiz: s(w.notiz), format: ['quadrat', 'vier', 'hanshi'].includes(w.format) ? w.format : 'quadrat', striche: w.striche, bild: zuBlob(w.bild), quelle: w.quelle === 'papier' ? 'papier' : 'digital', sammlung: s(w.sammlung), material: s(w.material), favorit: !!w.favorit, t: Number(w.t) || Number(w.datum) || 1, ...(typeof w.original === 'string' && BILD.test(w.original) ? { original: zuBlob(w.original) } : {}) };
}
export const holeWerke = () => werke;
export const werteOrt = (id: string, ok: boolean, beweis: Beweis) => { aendere(s => ({ ...s, orte: { ...s.orte, [id]: naechster(s.orte[id], ok, beweis) } })); zaehle(); };
export const lerne = (id: string) => aendere(s => ({ ...s, kurse: { ...s.kurse, [id]: s.kurse[id] ?? Date.now() } }));
export const setzeThema = (t: Thema) => aendere(s => ({ ...s, themen: { ...s.themen, [t.id]: t } }));
/** Übernimmt einen fremden Stand. Einstellungen, die zum Gerät gehören, bleiben. */
export async function uebernimm(neu: Stand) { const { nurStift, links, thema } = stand.ein; aendere(s => { const v = vereine(s, neu); return { ...v, ein: { ...v.ein, nurStift, links, thema } }; }); setzeEigene(stand.eigene); await schreibe(); for (const id of Object.keys(stand.wegWerke)) if (werke.some(w => w.id === id)) { const t = db!.transaction('werke', 'readwrite'); t.objectStore('werke').delete(id); await fertig(t); werke = werke.filter(w => w.id !== id); } melde(); }
export async function sicherung(): Promise<Blob> {
  return new Blob([JSON.stringify({ app: 'kakehashi', datum: new Date().toISOString(), stand, werke: await Promise.all(werke.map(packe)) })], { type: 'application/json' });
}
export async function spieleEin(text: string): Promise<{ karten: number; werke: number }> {
  const x = JSON.parse(text), neu = lies(x?.app === 'kakehashi' ? x.stand : x); if (!neu) throw new Error('Format');
  const da = new Set(werke.map(w => w.id)); let n = 0;
  for (const r of Array.isArray(x.werke) ? x.werke : []) { const w = entpacke(r); if (!w || da.has(w.id)) continue; await sichereWerk(w); n++; }
  aendere(s => vereine(s, neu)); setzeEigene(stand.eigene); await schreibe(); melde(); return { karten: Object.keys(neu.karten).length, werke: n };
}
