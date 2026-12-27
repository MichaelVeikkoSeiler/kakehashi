import { KANJI } from '../inhalt/kanji';
import { ETAPPEN } from '../inhalt/etappen';
import { SZENEN } from '../inhalt/reisen';
import { MUSTER } from '../inhalt/saetze';
import { WOERTER } from '../inhalt/woerter';
import { basis, ruhe } from './plattform';
import { hira } from './umschrift';

const SR = (globalThis as any).SpeechRecognition ?? (globalThis as any).webkitSpeechRecognition;
export const kannHoeren = !!SR;
export const FEHLER: Record<string, string> = { 'not-allowed': 'Das Mikrofon ist nicht freigegeben. Erlaube es in den Einstellungen deines Browsers.', 'service-not-allowed': 'Dieser Browser erlaubt hier keine Spracherkennung. Versuche es mit Chrome.', 'audio-capture': 'Es wurde kein Mikrofon gefunden.', 'no-speech': 'Ich habe nichts gehört. Tippe nochmals und sprich gleich los.', network: 'Für die Erkennung braucht es Internet.', 'language-not-supported': 'Dieser Browser erkennt kein Japanisch.' };
export function hoer(w: { zwischen: (t: string) => void; fertig: (a: string[]) => void; fehler: (f: string) => void }): () => void {
  const r = new SR(); r.lang = 'ja-JP'; r.interimResults = true; r.maxAlternatives = 5; let alt: string[] = [], aus = false;
  r.onresult = (e: any) => { const x = e.results[e.results.length - 1]; alt = [...x].map((a: any) => a.transcript); if (e.results.length > 1) alt = [[...e.results].map((q: any) => q[0].transcript).join(''), ...alt]; w.zwischen(alt[0]); };
  r.onerror = (e: any) => { if (!aus) { aus = true; w.fehler(e.error); } };
  r.onend = () => { if (!aus) { aus = true; alt.length ? w.fertig(alt) : w.fehler('no-speech'); } };
  ruhe(); r.start(); ladeLesungen(); return () => r.stop();
}
export const rein = (s: string) => hira(s.normalize('NFKC')).replace(/[\s。、.,!?！？・「」]/g, '').replace(/\d/g, d => '〇一二三四五六七八九'[+d]);
let LES: [string, string][] | null = null;
export function lesung(s: string): string {
  if (!LES) {
    const m = new Map<string, string>(), add = (k: string, l: string) => { k = rein(k); l = rein(l); if (/[一-龯]/.test(k) && !m.has(k)) m.set(k, l); };
    const satz = (l: string, k: string) => { const a = l.split(' '); k.split(' ').forEach((x, i) => add(x, a[i])); };
    MUSTER.forEach(p => p.s.forEach(([l, k]) => satz(l, k))); ETAPPEN.forEach(e => e.w.forEach(w => { satz(w.satz.l, w.satz.k); add(w.k, w.l); })); SZENEN.forEach(s => s.z.forEach(z => z.ich.forEach(x => satz(x.l, x.k)))); WOERTER.forEach(w => add(w.k, w.l)); KANJI.forEach(k => add(k.bsp.k, k.bsp.l));
    LES = [...m].sort((a, b) => b[0].length - a[0].length);
  }
  s = rein(s); for (const [k, l] of LES) s = s.split(k).join(l); return s;
}
let KL: Record<string, string> = {}, KLp: Promise<void> | null = null;
export const setzeLesungen = (x: Record<string, string>) => { KL = x; };
const ladeLesungen = () => KLp ??= fetch(basis('data/lesungen.json')).then(r => r.json()).then(setzeLesungen).catch(() => { KLp = null; });
/** Die Erkennung schreibt Gleichklingendes oft mit anderen Kanji (見ず statt 水). Darum gelten alle Lesungen. */
function klingtWie(s: string, l: string) { if (!/^[\u3040-\u30ff一-龯〇]+$/.test(s) || !/[一-龯]/.test(s)) return false; let ok = true; const m = [...s].map(c => /[一-龯]/.test(c) ? (KL[c] ? `(?:${KL[c]})` : (ok = false, '')) : c).join(''); return ok && new RegExp('^' + m + '$').test(l); }
export function abgleich(a: string, b: string) {
  const n = a.length, m = b.length, D = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) D[i][j] = a[i] === b[j] ? D[i + 1][j + 1] + 1 : Math.max(D[i + 1][j], D[i][j + 1]);
  const ok: boolean[] = []; let i = 0, j = 0; while (i < n) { if (j < m && a[i] === b[j]) { ok.push(true); i++; j++; } else if (j < m && D[i][j + 1] >= D[i + 1][j]) j++; else { ok.push(false); i++; } }
  return { ok, w: n + m ? 2 * D[0][0] / (n + m) : 0 };
}
export interface Ergebnis { ok: boolean[]; w: number; text: string; l: string }
export function pruefeSprache(z: { l: string; k: string }, alts: string[]): Ergebnis {
  const l = rein(z.l), k = rein(z.k); let b: Ergebnis | null = null;
  for (const a of alts) { const g = lesung(a), v = abgleich(l, g); if (rein(a) === k || klingtWie(g, l) || klingtWie(rein(a), l)) { v.w = 1; v.ok = v.ok.map(() => true); } if (!b || v.w > b.w) b = { ...v, text: a, l }; }
  return b ?? { ok: [], w: 0, text: '', l };
}
