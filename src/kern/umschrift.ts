import { KANA_ROH } from '../inhalt/kana';
import { zeilen } from '../inhalt/zeilen';

export const KANA = (['h', 'k'] as const).flatMap(a => zeilen(KANA_ROH[a]).map(([r, z, ro, m]) => ({ art: a, r, z, ro, m, id: 'k:' + z })));
const ROM: Record<string, string> = Object.fromEntries(KANA.map(k => [k.z, k.ro]));
export const hira = (s: string) => s.replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0) - 96));

/** Partikel und Grüsse, deren は als «wa» gelesen wird. */
const FEST: Record<string, string> = { は: 'wa', へ: 'e', を: 'o', こんにちは: 'konnichiwa', こんばんは: 'konbanwa', みずうみ: 'mizuumi' };
const KLEIN: Record<string, string> = { ゃ: 'a', ゅ: 'u', ょ: 'o' }, KLEINV: Record<string, string> = { ぁ: 'a', ぃ: 'i', ぅ: 'u', ぇ: 'e', ぉ: 'o' };
const STRICH: Record<string, string> = { a: 'ā', i: 'ī', u: 'ū', e: 'ē', o: 'ō' };

/** Zerlegt ein Wort in Moren mit Umschrift. っ, ん und ー sind eigene Moren. */
export function moren(w: string): { k: string; r: string }[] {
  const h = hira(w), o: { k: string; r: string }[] = [];
  for (let i = 0; i < h.length; i++) {
    const c = h[i], n = h[i + 1];
    let r = ROM[c] ?? c, k = w[i];
    if (n && KLEIN[n]) { r = r.slice(0, -1) + (/^(sh|ch|j)/.test(r) ? '' : 'y') + KLEIN[n]; k += w[++i]; }
    else if (n && KLEINV[n] && c !== 'っ') { r = r.slice(0, -1) + KLEINV[n]; k += w[++i]; }
    o.push({ k, r });
  }
  return o;
}
function wort(w: string): string {
  if (FEST[w]) return FEST[w];
  let o = '', dop = false;
  for (const { k, r } of moren(w)) {
    if (k === 'っ' || k === 'ッ') { dop = true; continue; }
    const v = o.slice(-1);
    if (k === 'ー') { o = o.slice(0, -1) + (STRICH[v] ?? v); continue; }
    if (k === '。') { o = o.trimEnd() + '.'; continue; }
    if (k === '、') { o += ','; continue; }
    /* Hepburn: ou und oo werden ō, uu wird ū, aa ā, ee ē. Doppeltes i bleibt ii. */
    if ((r === 'u' && (v === 'o' || v === 'u')) || (r === 'o' && v === 'o') || (r === 'a' && v === 'a') || (r === 'e' && v === 'e')) { o = o.slice(0, -1) + STRICH[v]; continue; }
    o += (dop ? (r.startsWith('ch') ? 't' : r[0]) : '') + (v === 'n' && o.endsWith('n') && /^[aiueoy]/.test(r) && letztesN ? "'" : '') + r;
    dop = false; letztesN = k === 'ん' || k === 'ン';
  }
  letztesN = false;
  return o;
}
let letztesN = false;

/** Hepburn-Umschrift. Leerzeichen trennt Satzbausteine; einzeln stehende は, へ, を sind dann Partikel. */
export const roma = (s: string): string => s.includes(' ') ? s.split(' ').map(wort).join(' ').replace(/ ([.,])/g, '$1') : (ROM[s] ?? wort(s));

/** Vergleicht eine getippte Umschrift. «laenge» heisst: stimmt bis auf lange Vokale. */
export function vergleicheUmschrift(ein: string, soll: string): 'ja' | 'laenge' | 'nein' {
  const n = (s: string) => s.toLowerCase().normalize('NFC').replace(/[āâ]/g, 'aa').replace(/[īî]/g, 'ii').replace(/[ūû]/g, 'uu').replace(/[ēê]/g, 'ee').replace(/[ōô]/g, 'ou').replace(/[^a-z]/g, '')
    .replace(/oo/g, 'ou').replace(/si/g, 'shi').replace(/ti/g, 'chi').replace(/tu/g, 'tsu').replace(/hu/g, 'fu').replace(/zi/g, 'ji').replace(/mb/g, 'nb').replace(/mp/g, 'np').replace(/mm/g, 'nm');
  const a = n(ein), b = n(soll); if (a === b) return 'ja';
  const k = (s: string) => s.replace(/ou/g, 'o').replace(/([aiueo])\1/g, '$1');
  return k(a) === k(b) ? 'laenge' : 'nein';
}

/** Vereinfachte Aussprachehilfe für Deutschsprachige, zum Beispiel o-ha-joo. */
export function aussprache(s: string): string {
  return s.split(' ').map(w => {
    if (w === '。' || w === '、') return '';
    if (w === 'です') return 'dess';
    const f: Record<string, string> = { は: 'wa', へ: 'e', を: 'o', こんにちは: 'kon-ni-tschi-wa', こんばんは: 'kon-ban-wa' };
    if (f[w] && s.includes(' ') || (f[w] && w.length > 1)) return f[w];
    const o: string[] = []; let dop = false;
    for (const { k, r } of moren(w)) {
      const l = o.length - 1, v = l >= 0 ? o[l].slice(-1) : '';
      if (k === '。' || k === '、') continue;
      if (/[っッ]/.test(k)) { dop = true; continue; }
      if (/[んン]/.test(k) && l >= 0) { o[l] += 'n'; continue; }
      if (k === 'ー') { if (l >= 0) o[l] += v; continue; }
      if (l >= 0 && ((r === 'u' && (v === 'o' || v === 'u')) || (r.length === 1 && r === v))) { o[l] += v; continue; }
      let d = r.replace(/^ch/, 'tsch').replace(/^sh/, 'sch').replace(/^j/, 'dsch').replace(/^z/, 'ds').replace(/^s(?!ch)/, 'ss').replace(/^y/, 'j').replace(/^([kgnhbpmr])y/, '$1j').replace(/^tsu/, 'tsu');
      if (dop) { if (l >= 0) o[l] += /^t/.test(d) ? 't' : d[0]; dop = false; }
      if (d === 'ssu' && w.endsWith('ます') && k === 'す') { o[l] += 'ss'; continue; }
      if (!o.length) d = d.replace(/^ss/, 'ss');
      o.push(d);
    }
    return o.join('-');
  }).filter(Boolean).join(' ');
}

export interface Silbe { k: string; r: string; ton?: string; anders?: boolean }
/** Zum Erlesen: jede Silbe mit ihrem Laut in diesem Wort, dazu die Regeln, die gerade vorkommen. */
export function silben(s: string): { s: Silbe[]; regeln: string[] } {
  const o: Silbe[] = [], R = new Set<string>(), satz = s.trim().includes(' ');
  for (const w of s.split(' ')) {
    const m = moren(w.replace(/[。、？！]/g, '')); let v = '';
    m.forEach(({ k, r }, i) => {
      const n = m[i + 1]?.r ?? '', partikel = m.length === 1 && satz;
      if ((k === 'は' && (partikel || (i === m.length - 1 && /^こん(にち|ばん)は/.test(w)))) || (k === 'へ' && partikel) || k === 'を') {
        const l = k === 'は' ? 'wa' : k === 'へ' ? 'e' : 'o'; o.push({ k, r: l, ton: k === 'は' ? 'わ' : k === 'へ' ? 'え' : 'を', anders: true });
        R.add(k === 'は' ? (partikel ? 'は heisst sonst ha. Als Partikel liest man es wa.' : 'は heisst sonst ha. In diesem Gruss liest man es wa.') : k === 'へ' ? 'へ heisst sonst he. Als Partikel liest man es e.' : 'を schreibt man oft wo, gesprochen wird es o.');
      } else if (/[っッ]/.test(k)) { o.push({ k, r: n.startsWith('ch') ? 't' : n[0] ?? '', anders: true }); R.add(`Kleines ${k} ist eine kurze Pause. Der nächste Laut wird doppelt geschrieben.`); }
      else if (k === 'ー') { o.push({ k, r: v, anders: true }); R.add('ー zieht den Vokal davor in die Länge.'); }
      else { const lang = i > 0 && w !== 'みずうみ' && ((k === 'う' && (v === 'o' || v === 'u')) || (k === 'お' && v === 'o')); o.push({ k, r, ton: /[んン]/.test(k) ? undefined : k, anders: lang }); if (lang) R.add(`${k} zieht hier das ${v} in die Länge: ${v} + ${r} = ${v === 'o' ? 'ō' : 'ū'}.`); if (k.length > 1) R.add(`${k[0]} und kleines ${k[1]} verschmelzen zu einer Silbe: ${r}.`); }
      v = /[んンっッ]/.test(k) ? '' : k === 'ー' ? v : r.slice(-1);
    });
  }
  return { s: o, regeln: [...R] };
}
