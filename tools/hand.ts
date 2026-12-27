import { readFileSync } from 'node:fs';
import { pruefeStrich, punkte, type Ort, type Pfad } from '../src/kern/strichpruefung';
const STR: Record<string, Pfad[]> = Object.fromEntries(JSON.parse(readFileSync('public/data/striche.json','utf8')));
let sd = 7; const z = () => { sd = (sd * 1103515245 + 12345) & 0x7fffffff; return sd / 0x7fffffff; }, n = () => (z() + z() + z() - 1.5) / .5;
// Handschrift: Versatz, Grösse, weiches Schwanken, Zittern, ungenaue Enden
export const hand = (S: Pfad, a: number): Ort[] => { const p = punkte(S, 90), ox = n() * 2.2 * a, oy = n() * 2.2 * a, k = 1 + n() * .035 * a, cx = p[45][0], cy = p[45][1], f = 1 + z() * 2, ph = z() * 6, w = 2 * a, v = Math.floor(z() * 4 * a), e = Math.floor(z() * 4 * a); const q = p.map(([x, y], i) => [cx + (x - cx) * k + ox + Math.sin(i / 90 * 6.3 * f + ph) * w + n() * .35 * a, cy + (y - cy) * k + oy + Math.cos(i / 90 * 6.3 * f + ph) * w + n() * .35 * a] as Ort); return q.slice(v, 90 - e); };
const kana = (c: string) => c >= '\u3041' && c <= '\u30f6';
for (const a of [1, 1.6, 2.4]) { let N = 0, ok = 0; const schlecht: Record<string, number> = {}, art: Record<string, number> = {}; for (const [c, S] of Object.entries(STR)) if (kana(c) || '山川木水庭永書'.includes(c)) S.forEach((s, i) => { for (let r = 0; r < 25; r++) { N++; const u = pruefeStrich(hand(s, a), S, i); if (u.ok) ok++; else { schlecht[c + (i + 1)] = (schlecht[c + (i + 1)] ?? 0) + 1; art[(u as any).art] = (art[(u as any).art] ?? 0) + 1; } } });
  console.log(`Ungenauigkeit ${a}: ${(ok / N * 100).toFixed(1)} % angenommen`, art, Object.entries(schlecht).sort((x, y) => y[1] - x[1]).slice(0, 9).map(x => x.join(':')).join(' ')); }
let F = 0, fo = 0, R = 0, ro = 0; for (const [c, S] of Object.entries(STR)) if (kana(c) || '山川木水庭永書'.includes(c)) S.forEach((s, i) => { const lang = punkte(s).lang!; if (lang > 14) { R++; if (pruefeStrich([...hand(s, 1)].reverse(), S, i).ok) ro++; } S.forEach((t, k) => { if (k > i) { F++; if (pruefeStrich(hand(t, 1), S, i).ok) fo++; } }); });
console.log(`falscher Strich angenommen: ${fo}/${F}, falsche Richtung angenommen: ${ro}/${R}`);
