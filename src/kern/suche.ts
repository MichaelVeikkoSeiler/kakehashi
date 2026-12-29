/* Suchspiel: In jeder zweiten bis letzten Zeile versteckt sich höchstens ein Wort, von links nach rechts. Der Rest sind Zeichen aus den gewählten Reihen. */
import { SUCHWOERTER, type Suchwort } from '../inhalt/suche';
import { mische } from './lernsystem';
import { KANA, moren } from './umschrift';
export const SPALTEN = 6, ZEILEN = 7, PRO_FELD = 5;
const REIHE: Record<string, string> = Object.fromEntries(KANA.filter(k => k.art === 'h').map(k => [k.z, k.r]));
export const suchwoerter = (reihen: string[]) => SUCHWOERTER.filter(w => [...w.l].every(c => reihen.includes(REIHE[c])));
/** Umschrift Silbe für Silbe, ohne Längenstriche: So lässt sich jedes Zeichen einzeln suchen. */
export const laute = (l: string) => moren(l).map(m => m.r);
export interface Versteck { wort: Suchwort; felder: number[] }
export interface Suchfeld { zeichen: string[]; ziele: Versteck[] }
const vor = (z: string, w: string) => { let n = 0; for (let i = z.indexOf(w); i >= 0; i = z.indexOf(w, i + 1)) n++; return n; };
export function baueSuchfeld(woerter: Suchwort[], zeichen: string[]): Suchfeld {
  for (let versuch = 0; versuch < 400; versuch++) {
    const orte = mische(Array.from({ length: ZEILEN }, (_, i) => i)).slice(0, woerter.length), zeilen: string[] = [], ziele: Versteck[] = []; let gut = true;
    for (let z = 0; z < ZEILEN && gut; z++) {
      const i = orte.indexOf(z), w = i < 0 ? '' : woerter[i].l, start = w ? Math.floor(Math.random() * (SPALTEN - w.length + 1)) : 0; const f: string[] = Array(SPALTEN).fill(''); [...w].forEach((c, j) => { f[start + j] = c; });
      if (w) ziele.push({ wort: woerter[i], felder: [...w].map((_, j) => z * SPALTEN + start + j) });
      /* Füllzeichen dürfen kein gesuchtes Wort ein zweites Mal bilden */
      for (let s = 0; s < SPALTEN && gut; s++) { if (f[s]) continue; const c = mische(zeichen).find(c => { const g = [...f]; g[s] = c; const t = g.map(x => x || '·').join(''); return woerter.every(x => vor(t, x.l) === (x.l === w ? 1 : 0)) && !(s > 1 && g[s - 1] === c && g[s - 2] === c); }); if (c) f[s] = c; else gut = false; }
      zeilen.push(f.join(''));
    }
    if (gut && woerter.every(w => zeilen.reduce((n, z) => n + vor(z, w.l), 0) === 1)) return { zeichen: [...zeilen.join('')], ziele: woerter.map(w => ziele.find(v => v.wort === w)!) };
  }
  throw new Error('Suchfeld liess sich nicht füllen');
}
/** Baut so viele Felder wie nötig. Kein Wort steckt in einem anderen desselben Feldes. */
export function suchspiel(reihen: string[], zeichen: string[], anzahl: number): Suchfeld[] {
  const rest = mische(suchwoerter(reihen)), o: Suchfeld[] = []; let n = Math.min(anzahl, rest.length);
  while (n > 0 && rest.length) {
    const g: Suchwort[] = []; for (let i = 0; i < rest.length && g.length < Math.min(PRO_FELD, n);) { const w = rest[i]; if (g.some(x => x.l.includes(w.l) || w.l.includes(x.l))) i++; else { g.push(w); rest.splice(i, 1); } }
    n -= g.length; o.push(baueSuchfeld(g, zeichen));
  }
  return o;
}
