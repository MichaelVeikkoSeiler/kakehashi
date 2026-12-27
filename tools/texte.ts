/* Liefert alle Texte für die Tonspuren als JSON. */
import { ETAPPEN } from '../src/inhalt/etappen'; import { DURCHSAGEN } from '../src/inhalt/eisenbahn'; import { GRAMMATIK } from '../src/inhalt/grammatik'; import { KANJI } from '../src/inhalt/kanji'; import { KOMBI } from '../src/inhalt/kombi'; import { REGIONEN } from '../src/inhalt/regionen'; import { S_ORTE } from '../src/inhalt/orte'; import { SZENEN } from '../src/inhalt/reisen'; import { MUSTER } from '../src/inhalt/saetze'; import { WOERTER } from '../src/inhalt/woerter'; import { KANA } from '../src/kern/umschrift';
const o: { k: string; l: string; p: string }[] = [], da = new Set<string>(); const add = (p: string, l: string, k: string) => { const s = k.replace(/ /g, ''); if (!da.has(s)) { da.add(s); o.push({ k, l, p }); } };
KANA.forEach(k => add('kana', k.z, k.z)); Object.values(KOMBI).forEach(s => s.split(' ').forEach(k => add('kana', k, k)));
WOERTER.forEach(w => add('woerter', w.l, w.k)); ETAPPEN.forEach(e => e.w.forEach(w => add('woerter', w.l, w.k))); KANJI.forEach(k => add('woerter', k.bsp.l, k.bsp.k)); REGIONEN.forEach(r => add('woerter', r[2], r[1])); S_ORTE.forEach(o => add('woerter', o.l, o.k));
MUSTER.forEach(m => m.s.forEach(s => add('saetze', s[0], s[1]))); ETAPPEN.forEach(e => e.w.forEach(w => add('saetze', w.satz.l, w.satz.k))); GRAMMATIK.forEach(g => g.b.forEach(s => add('saetze', s[0], s[1])));
SZENEN.forEach(s => s.z.forEach(z => [z.er, ...z.ich].forEach(x => add('reisen', x.l, x.k)))); DURCHSAGEN.forEach(s => add('reisen', s[0], s[1]));
process.stdout.write(JSON.stringify(o));
