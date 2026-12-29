import { aussage, deutsch, geht, PERSONEN, VERBEN, type Form, type Person, type Verb } from '../inhalt/verben';
import type { Frage } from '../inhalt/kultur';
import { alle, wegKarten } from './karten';
import { DECKEL_WAHL, mische } from './lernsystem';
import type { Karte, Koennen, Stand } from './typen';

export interface Moeglichkeit { t: string; ja: boolean; ok: boolean }
/** frei = ohne Auswahl beantwortet, zählt als starker Beweis. ohneWertung = Übung ohne Einfluss auf den Lernstand. */
export type Aufgabe = { schluessel: string; a?: Karte; f?: Koennen; ohneWertung?: boolean; zweit?: number } & (
  | { art: 'neu' } | { art: 'nach' } | { art: 'schau' } | { art: 'aus' }
  | { art: 'wahl'; frage: 'lesen' | 'finden' | 'hoeren' | 'kultur'; text?: string; jaText?: string; ton?: string[]; opt: Moeglichkeit[] }
  | { art: 'tippen'; frage: 'lesen' | 'hoeren' | 'deutsch' }
  | { art: 'karte'; von: 'ja' | 'de' });
let nr = 0; const s = () => 'a' + ++nr;
/** Immer genau drei Antworten: eine richtige und zwei falsche, möglichst aus demselben Thema. */
export function wahl(a: Karte, frage: 'lesen' | 'finden' | 'hoeren', eng: Karte[] = []): Aufgabe {
  const feld = frage === 'finden' ? 'ja' : 'de', topf = alle().filter(x => x.typ === a.typ && (a.typ !== 'kana' || x.art === a.art)), nah = topf.filter(x => a.t ? x.t === a.t : a.g ? x.g === a.g : true);
  const da = new Set([a[feld]]), f: Karte[] = []; for (const x of [...mische(eng), ...mische(nah), ...mische(topf)]) { if (f.length === 2) break; if (!da.has(x[feld]) && x.de !== a.de && x.l !== a.l) { da.add(x[feld]); f.push(x); } }
  return { schluessel: s(), a, f: frage === 'lesen' ? 'lesen' : 'verstehen', art: 'wahl', frage, opt: mische([a, ...f]).map(x => ({ t: x[feld], ja: frage === 'finden', ok: x === a })) };
}
export const kulturFrage = (q: Frage): Aufgabe => ({ schluessel: s(), art: 'wahl', frage: 'kultur', text: q[0], opt: mische(q.slice(1, 4).map((t, i) => ({ t, ja: false, ok: i === 0 }))) });
/** Fragt Sätze aus der Verbenliste ab. formen = welche Zeitformen vorkommen dürfen. */
export function verbFragen(vs: Verb[], ps: Person[], formen: Form[], n: number): Aufgabe[] {
  const satz = (v: Verb, p: Person, f: Form) => p.k + 'は' + aussage(v, f)[1].replace(/ /g, '');
  return mische(vs.flatMap(v => ps.filter(p => geht(v, p)).map(p => ({ v, p })))).slice(0, n).map(({ v, p }, i) => {
    const f = mische(formen)[0], ja = i % 2 === 0, text = (w: Verb, q: Person, g: Form) => ja ? satz(w, q, g) : deutsch(w, q, g), r = text(v, p, f), o = new Set([r]);
    const fern = [...mische(formen.filter(g => g !== f)).slice(0, 1).map(g => text(v, p, g)), ...mische(VERBEN.filter(w => w !== v && geht(w, p))).slice(0, 4).map(w => text(w, p, f))], person = mische(PERSONEN.filter(q => q !== p && geht(v, q))).map(q => text(v, q, f));
    for (const x of [person[0], ...fern, ...person]) { if (o.size === 3) break; if (x) o.add(x); }
    return { schluessel: s(), art: 'wahl', frage: 'kultur', text: ja ? `Wie sagst du «${deutsch(v, p, f)}»` : 'Was heisst das?', jaText: ja ? undefined : satz(v, p, f), ton: [p.k + 'は', aussage(v, f)[1]], opt: mische([...o].map(t => ({ t, ja, ok: t === r }))) };
  });
}
export const neu = (a: Karte): Aufgabe => ({ schluessel: s(), a, art: 'neu' });
/** Passende Aufgabe zu einem Können. Ab Fach 3 ohne Auswahl, denn Wiedererkennen ist noch kein Beherrschen. */
export function pruefe(a: Karte, f: Koennen, fach: number): Aufgabe {
  const b = { schluessel: s(), a, f };
  if (f === 'schreiben') return a.typ === 'wort' ? { ...b, art: 'tippen', frage: 'deutsch' } : { ...b, art: 'aus' };
  if (fach < DECKEL_WAHL) return wahl(a, f === 'lesen' ? 'lesen' : a.typ === 'kanji' ? 'finden' : Math.random() < .5 ? 'hoeren' : 'finden');
  if (a.typ === 'kana') return { ...b, art: 'tippen', frage: f === 'lesen' ? 'lesen' : 'hoeren' };
  return f === 'verstehen' && a.typ === 'wort' && Math.random() < .5 ? { ...b, art: 'tippen', frage: 'hoeren' } : { ...b, art: 'karte', von: f === 'lesen' ? 'ja' : 'de' };
}
/** zeichnen = false: Am Laptop schaut man die Strichfolge nur an. Das Schreiben wartet dann auf iPad oder Handy. */
export const brauchtStift = (a: Karte, f: Koennen) => f === 'schreiben' && a.typ !== 'wort';
export function lektion(karten: Karte[], stand: Stand, zeichnen: boolean): Aufgabe[] {
  const offen = karten.filter(a => !stand.karten[a.id]).slice(0, 5);
  if (!offen.length) return mische(karten).slice(0, 12).map(a => { const f = mische<Koennen>(['lesen', 'verstehen', 'schreiben']).find(f => zeichnen || !brauchtStift(a, f))!; return pruefe(a, f, stand.karten[a.id]?.[f]?.b ?? 0); });
  const m = mische(offen);
  return [...offen.flatMap(a => a.typ === 'wort' ? [neu(a)] : [neu(a), { schluessel: s(), a, art: zeichnen ? 'nach' as const : 'schau' as const }]), ...m.map(a => wahl(a, 'lesen')), ...mische(offen).map(a => wahl(a, a.typ === 'kanji' ? 'finden' : 'hoeren')), ...mische(offen).filter(a => zeichnen || !brauchtStift(a, 'schreiben')).map(a => pruefe(a, 'schreiben', 0))];
}
export type QuizArt = 'gemischt' | 'lesen' | 'finden' | 'hoeren' | 'tippen' | 'schreiben' | 'karten';
/** hoeren = false: «Gemischt» stellt keine Hörfragen, zum Beispiel unterwegs ohne Ton. */
export function quiz(karten: Karte[], art: QuizArt, n: number, hoeren = true): Aufgabe[] {
  if (art === 'hoeren') karten = karten.filter(a => a.typ !== 'kanji'); if (art === 'schreiben') karten = karten.filter(a => a.typ !== 'wort');
  /* Eine kleine Zeichenauswahl läuft mehrmals durch. Dasselbe Zeichen kommt nie zweimal hintereinander. */
  const kana = karten.length > 1 && karten.every(a => a.typ === 'kana'), z = mische(karten); while (kana && z.length < n) { const m = mische(karten); if (m[0] === z[z.length - 1]) m.push(m.shift()!); z.push(...m); }
  return z.slice(0, n).map(a => { const b = { schluessel: s(), a }; const x = art === 'gemischt' ? mische<QuizArt>(a.typ === 'kanji' ? ['lesen', 'finden', 'karten'] : hoeren ? ['lesen', 'finden', 'hoeren', 'tippen'] : ['lesen', 'finden', 'tippen'])[0] : art;
    return x === 'tippen' ? { ...b, f: 'lesen', art: 'tippen', frage: 'lesen' } : x === 'schreiben' ? { ...b, f: 'schreiben', art: 'aus' } : x === 'karten' ? { ...b, f: 'lesen', art: 'karte', von: 'ja' } : wahl(a, x as 'lesen', kana ? karten : []); });
}
export { wegKarten };
