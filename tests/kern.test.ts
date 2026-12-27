import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { KANJI } from '../src/inhalt/kanji';
import { MUSTER } from '../src/inhalt/saetze';
import { WOERTER } from '../src/inhalt/woerter';
import { KULTUR } from '../src/inhalt/kultur';
import { alle, ART } from '../src/kern/karten';
import { pruefe, quiz, wahl } from '../src/kern/aufgaben';
import { faellig, inTagen, naechster, serie, sitztFest, tag } from '../src/kern/lernsystem';
import { leer, lies, vereine } from '../src/kern/stand';
import { lesung, pruefeSprache, rein, setzeLesungen } from '../src/kern/sprache';
import { pruefeStrich, pruefeZeichen, punkte, type Pfad } from '../src/kern/strichpruefung';
import { aussprache, KANA, roma, vergleicheUmschrift } from '../src/kern/umschrift';
const json = (f: string) => JSON.parse(readFileSync('public/data/' + f, 'utf8'));
const STR: Record<string, Pfad[]> = Object.fromEntries(json('striche.json'));

describe('Umschrift nach Hepburn', () => {
  it.each([['ありがとう', 'arigatō'], ['おはよう', 'ohayō'], ['さようなら', 'sayōnara'], ['コーヒー', 'kōhī'], ['ラーメン', 'rāmen'], ['ぎゅうにく', 'gyūniku'], ['おおきい', 'ōkii'], ['いいえ', 'iie'], ['まっちゃ', 'matcha'], ['きっぷ', 'kippu'], ['しんかんせん', 'shinkansen'], ['せんえん', "sen'en"], ['みずうみ', 'mizuumi'], ['とうきょう', 'tōkyō'], ['せんせい', 'sensei'], ['は', 'ha'], ['ティ', 'ti'], ['ジェ', 'je'], ['わたし は スイスじん です 。', 'watashi wa suisujin desu.'], ['みず を ください 。', 'mizu o kudasai.']])('%s wird %s', (a, b) => expect(roma(a)).toBe(b));
  it('akzeptiert andere Schreibweisen, meldet aber kurze Vokale', () => { expect(vergleicheUmschrift('arigatou', 'arigatō')).toBe('ja'); expect(vergleicheUmschrift('Koohii', 'kōhī')).toBe('ja'); expect(vergleicheUmschrift('arigato', 'arigatō')).toBe('laenge'); expect(vergleicheUmschrift('si', 'shi')).toBe('ja'); expect(vergleicheUmschrift('sakana', 'yasai')).toBe('nein'); });
  it('hilft bei der Aussprache', () => { expect(aussprache('おはよう')).toBe('o-ha-joo'); expect(aussprache('まっちゃ')).toBe('mat-tscha'); expect(aussprache('こんにちは')).toBe('kon-ni-tschi-wa'); expect(aussprache('しんかんせん')).toBe('schin-kan-ssen'); });
});
describe('Inhalte', () => {
  it('sind vollständig und eindeutig', () => { const ids = WOERTER.map(w => w.id); expect(new Set(ids).size).toBe(ids.length); for (const w of WOERTER) { expect(w.de, w.l).toBeTruthy(); expect(roma(w.l), w.l).toMatch(/^[a-zāīūēō']+$/); } for (const k of KANJI) { expect(k.bsp.de, k.z).toBeTruthy(); expect(STR[k.z], k.z).toBeTruthy(); } for (const k of KULTUR) for (const q of k.q) expect(q).toHaveLength(4); });
  it('haben in Sätzen gleich viele Bausteine in beiden Schreibweisen', () => { for (const m of MUSTER) for (const s of m.s) expect(s[0].split(' ').length, s[0]).toBe(s[1].split(' ').length); });
  it('enthalten Veikkos bisherigen Wortschatz', () => { for (const w of 'こんにちは おはよう こんばんは おやすみ ありがとう すみません はい いいえ おねがいします さようなら いち に さん よん ご ろく なな はち きゅう じゅう みず おちゃ ごはん にく さかな やさい とりにく ぎゅうにく ぶたにく おいしい'.split(' ')) expect(WOERTER.some(x => x.l === w), w).toBe(true); });
  it('kommen ohne Eszett aus', () => { expect(JSON.stringify([WOERTER, KANJI, MUSTER, KULTUR])).not.toContain('ß'); });
});
describe('Lernsystem', () => {
  const T = new Date(2026, 11, 27, 12);
  it('lässt Auswahlantworten höchstens bis Fach 3 steigen', () => { let k = naechster(undefined, true, 'wahl', T); for (let i = 0; i < 9; i++) k = naechster({ ...k, d: tag(T) }, true, 'wahl', T); expect(k.b).toBe(3); k = naechster({ ...k, d: tag(T) }, true, 'frei', T); expect(k.b).toBe(4); expect(naechster({ ...k, d: tag(T) }, true, 'wahl', T).b).toBe(4); });
  it('steigt nicht durch Üben vor der Zeit', () => { const k = naechster(undefined, true, 'frei', T); expect(naechster(k, true, 'frei', T).b).toBe(k.b); });
  it('holt Vergessenes am selben Tag zurück', () => { const k = naechster({ b: 6, d: tag(T), ok: 9, no: 0, t: 0 }, false, 'frei', T); expect(k.b).toBe(1); expect(k.d).toBe(tag(T)); });
  it('gilt erst als fest, wenn alle drei Können sitzen', () => { const l = { b: 6, d: '2027-01-01', ok: 1, no: 0, t: 1 }; expect(sitztFest({ lesen: l, verstehen: l })).toBe(false); expect(sitztFest({ lesen: l, verstehen: l, schreiben: l })).toBe(true); });
  it('zählt Serie und Fälligkeit', () => { expect(serie({ [inTagen(-1, T)]: 3, [inTagen(-2, T)]: 1 }, T)).toBe(2); const s = leer(); s.karten['k:あ'] = { lesen: { b: 1, d: tag(T), ok: 1, no: 0, t: 1 }, schreiben: { b: 1, d: inTagen(1, T), ok: 1, no: 0, t: 1 } }; expect(faellig(s, () => true, T)).toHaveLength(1); });
  it('stellt immer genau drei Antworten, eine davon richtig', () => { for (const a of alle()) for (const f of ['lesen', 'finden', 'hoeren'] as const) { const w = wahl(a, f); if (w.art !== 'wahl') throw 0; expect(w.opt).toHaveLength(3); expect(w.opt.filter(o => o.ok)).toHaveLength(1); expect(new Set(w.opt.map(o => o.t)).size).toBe(3); } });
  it('fragt ab Fach 3 ohne Auswahl', () => { expect(pruefe(ART['k:あ'], 'lesen', 3).art).toBe('tippen'); expect(pruefe(ART['j:山'], 'verstehen', 4).art).toBe('karte'); expect(quiz(alle(), 'schreiben', 10).every(a => a.art === 'aus')).toBe(true); });
});
describe('Daten', () => {
  const l = (b: number, t: number) => ({ b, d: '2026-12-28', ok: b, no: 0, t });
  it('führen zusammen statt zu überschreiben', () => { const a = leer(), b = leer(); a.karten.x = { lesen: l(3, 10), schreiben: l(1, 5) }; b.karten.x = { lesen: l(2, 20) }; b.karten.y = { lesen: l(1, 1) }; const v = vereine(a, b); expect(v.karten.x.lesen!.b).toBe(2); expect(v.karten.x.schreiben!.b).toBe(1); expect(v.karten.y).toBeTruthy(); expect(vereine(b, a).karten).toEqual(v.karten); });
  it('übernehmen den Lernstand aus Niwa', () => { const s = lies({ karten: { 'k:あ': l(5, 9), quatsch: 1 }, tage: { '2026-12-27': 12 }, eigene: {}, ein: { romaji: true } })!; expect(s.karten['k:あ'].lesen!.b).toBe(3); expect(s.karten['k:あ'].schreiben!.b).toBe(1); expect(s.tage['2026-12-27']).toBe(12); expect(Object.keys(s.karten)).toHaveLength(1); });
  it('weisen Fremdes zurück und überstehen eine Runde', () => { expect(lies('x')).toBeNull(); expect(lies({ a: 1 })).toBeNull(); const s = leer(); s.karten['k:あ'] = { lesen: l(2, 3) }; s.ein.links = true; expect(lies(JSON.parse(JSON.stringify(s)))).toEqual(s); });
});
describe('Strichprüfung', () => {
  it('erkennt jedes Zeichen in richtiger Ausführung', () => { for (const [z, S] of Object.entries(STR)) S.forEach((s, i) => expect(pruefeStrich(punkte(s, 40), S, i).ok, z + i).toBe(true)); });
  it('bemerkt Richtung und Reihenfolge', () => { const S = STR['あ']; expect(pruefeStrich([...punkte(S[0])].reverse(), S, 0)).toMatchObject({ art: 'richtung' }); expect(pruefeStrich(punkte(S[1]), S, 0)).toMatchObject({ art: 'folge' }); });
  it('beurteilt ganze Zeichen unabhängig von der Grösse', () => { const S = STR['永'], g = S.map(s => punkte(s, 30).map(([x, y]) => [x * .5 + 27, y * .5 + 27] as [number, number])); const r = pruefeZeichen(g, S).join(' '); expect(r).toContain('stimmen'); expect(r).toContain('grösser'); expect(pruefeZeichen(g.slice(1), S)[0]).toContain('gezählt'); });
});
describe('Spracherkennung', () => {
  setzeLesungen(json('lesungen.json'));
  it('versteht jeden Mustersatz', () => { for (const m of MUSTER) for (const s of m.s) { expect(lesung(s[1]), s[1]).toBe(rein(s[0])); expect(pruefeSprache({ l: s[0], k: s[1] }, [s[1].replace(/ /g, '')]).w).toBe(1); } });
  it('lässt gleich klingende Kanji gelten, andere nicht', () => { const z = { l: 'はし', k: '橋' }; expect(pruefeSprache(z, ['端']).w).toBe(1); expect(pruefeSprache(z, ['犬']).w).toBe(0); expect(pruefeSprache({ l: 'みず を ください 。', k: '水 を ください 。' }, ['見ずください']).w).toBeLessThan(1); });
});
void KANA;
