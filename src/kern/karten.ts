import { KANJI } from '../inhalt/kanji';
import { WOERTER } from '../inhalt/woerter';
import { ETAPPEN } from '../inhalt/etappen';
import { aussage, grund, VERBEN } from '../inhalt/verben';
import { WEG } from '../inhalt/lernweg';
import type { EigenesWort, Karte, Koennen } from './typen';
import { KANA } from './umschrift';

const FEST: Record<string, Karte> = {};
KANA.forEach(k => { FEST[k.id] = { id: k.id, typ: 'kana', ja: k.z, l: k.z, de: k.ro, m: k.m, art: k.art, r: k.r }; });
KANJI.forEach(k => { FEST['j:' + k.z] = { id: 'j:' + k.z, typ: 'kanji', ja: k.z, l: k.bsp.l, de: k.de, on: k.on, kun: k.kun, bsp: k.bsp, g: k.g }; });
WOERTER.forEach(w => { FEST[w.id] = { id: w.id, typ: 'wort', ja: w.k, l: w.l, de: w.de, t: w.t }; });
ETAPPEN.forEach(e => e.w.forEach(w => { const da = FEST[w.id]; FEST[w.id] = { ...(da ?? { id: w.id, typ: 'wort', ja: w.k, l: w.l, de: w.de, t: e.thema }), satz: w.satz, etappe: e.n }; }));

VERBEN.forEach(v => { const [l, k] = aussage(v, 0); FEST['v:' + v.id] = { id: 'v:' + v.id, typ: 'wort', ja: k.replace(/ /g, ''), l, de: grund(v), t: 'Verben' }; });

export let ART: Record<string, Karte> = { ...FEST };
export function setzeEigene(e: Record<string, EigenesWort>) {
  ART = { ...FEST };
  for (const [id, w] of Object.entries(e)) if (!w.weg) ART[id] = { id, typ: 'wort', ja: w.k || w.l, l: w.l, de: w.de, t: 'Eigene' };
}
export const alle = () => Object.values(ART);
export const KANJIGRUPPEN = [...new Set(KANJI.map(k => k.g))];
export const THEMEN = [...new Set(Object.values(FEST).filter(k => k.typ === 'wort').map(k => k.t!))];
/** Text für Ton und Tonhöhe: Kanji sichern die richtige Betonung. */
export const klang = (a: Karte) => a.typ === 'kanji' ? a.bsp!.k : a.ja;
/** Name jeder Kana-Reihe, in der üblichen Ordnung. */
export const REIHEN: Record<string, string> = { a: 'Vokale', ka: 'K', sa: 'S', ta: 'T', na: 'N', ha: 'H', ma: 'M', ya: 'Y', ra: 'R', wa: 'W, N', ga: 'G', za: 'Z', da: 'D', ba: 'B', pa: 'P' };
export const GRUNDREIHEN = ['a', 'ka', 'sa', 'ta', 'na', 'ha', 'ma', 'ya', 'ra', 'wa'];
export const wegKarten = (w: string[]): Karte[] => w[1] === 'j' ? alle().filter(k => k.g === w[2]) : alle().filter(k => k.typ === 'kana' && k.art === w[1] && w[2].split(' ').includes(k.r!));
export { WEG };
/** Auswahl wie h:a, h:a+ka, h:*, h+, j:Essen, j+, w:Garten, w:Alle */
export function auswahl(i: string): Karte[] {
  const a = i[0], b = i.slice(2); if (/^[hk]:.+\+/.test(i)) return b.split('+').flatMap(r => auswahl(`${a}:${r}`));
  if (a === 'e') return alle().filter(k => k.etappe === +b);
  if (a === 'w') return alle().filter(k => k.typ === 'wort' && (b === 'Alle' || k.t === b));
  if (a === 'j') return alle().filter(k => k.typ === 'kanji' && (i === 'j+' || k.g === b));
  return alle().filter(k => k.typ === 'kana' && k.art === a && (i[1] === '+' || (b === '*' ? GRUNDREIHEN.includes(k.r!) : k.r === b)));
}
export const koennenVon = (_: Karte): Koennen[] => ['lesen', 'verstehen', 'schreiben'];
export const NAMEN: Record<Koennen, string> = { lesen: 'Lesen', verstehen: 'Verstehen', schreiben: 'Schreiben' };
