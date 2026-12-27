import { useSyncExternalStore } from 'react';
import { ART, setzeEigene } from './karten';
import { naechster, tag, type Beweis } from './lernsystem';
import { leer, lies, vereine } from './stand';
import type { Einstellungen, Koennen, Stand, Werk } from './typen';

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
export const stelle = (e: Partial<Einstellungen>) => aendere(s => ({ ...s, ein: { ...s.ein, ...e, t: Date.now() } }));
export function setzeWort(l: string, k: string, de: string): boolean { const id = 'w:' + l + (k ? '/' + k : ''); if (ART[id]) return false; aendere(s => ({ ...s, eigene: { ...s.eigene, [id]: { l, k, de, t: Date.now() } } })); setzeEigene(stand.eigene); melde(); return true; }
export function loescheWort(id: string) { aendere(s => ({ ...s, eigene: { ...s.eigene, [id]: { ...s.eigene[id], weg: true, t: Date.now() } } })); setzeEigene(stand.eigene); melde(); }

export async function sichereWerk(w: Werk) { if (!db) throw new Error('Kein Speicher'); const t = db.transaction('werke', 'readwrite'); t.objectStore('werke').put(w); await fertig(t); werke = [w, ...werke.filter(x => x.id !== w.id)].sort((a, b) => b.datum - a.datum); melde(); }
export async function loescheWerk(id: string) { if (!db) return; const t = db.transaction('werke', 'readwrite'); t.objectStore('werke').delete(id); await fertig(t); werke = werke.filter(x => x.id !== id); melde(); }

/* ---------- Sicherung: eine Datei mit Lernstand und Werken ---------- */
const zuText = (b: Blob) => new Promise<string>((ja, nein) => { const r = new FileReader(); r.onload = () => ja(String(r.result)); r.onerror = () => nein(r.error); r.readAsDataURL(b); });
const zuBlob = (s: string) => { const [k, d] = s.split(','), b = atob(d), a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return new Blob([a], { type: /data:([^;]+)/.exec(k)?.[1] ?? 'image/png' }); };
export async function sicherung(): Promise<Blob> {
  return new Blob([JSON.stringify({ app: 'kakehashi', datum: new Date().toISOString(), stand, werke: await Promise.all(werke.map(async w => ({ ...w, bild: await zuText(w.bild) }))) })], { type: 'application/json' });
}
export async function spieleEin(text: string): Promise<{ karten: number; werke: number }> {
  const x = JSON.parse(text), neu = lies(x?.app === 'kakehashi' ? x.stand : x); if (!neu) throw new Error('Format');
  const da = new Set(werke.map(w => w.id)); let n = 0;
  for (const w of Array.isArray(x.werke) ? x.werke : []) { if (typeof w?.id !== 'string' || da.has(w.id) || typeof w.bild !== 'string' || !w.bild.startsWith('data:image/png') || !Array.isArray(w.striche)) continue;
    await sichereWerk({ id: w.id, datum: Number(w.datum) || Date.now(), zeichen: String(w.zeichen ?? ''), notiz: String(w.notiz ?? ''), format: ['quadrat', 'vier', 'hanshi'].includes(w.format) ? w.format : 'quadrat', striche: w.striche, bild: zuBlob(w.bild) }); n++; }
  aendere(s => vereine(s, neu)); setzeEigene(stand.eigene); await schreibe(); melde(); return { karten: Object.keys(neu.karten).length, werke: n };
}
