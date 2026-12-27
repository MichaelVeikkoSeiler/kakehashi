import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { KANJI } from '../src/inhalt/kanji';
import { MUSTER } from '../src/inhalt/saetze';
import { WOERTER } from '../src/inhalt/woerter';
import { KULTUR } from '../src/inhalt/kultur';
import { ETAPPEN } from '../src/inhalt/etappen';
import { GRAMMATIK } from '../src/inhalt/grammatik';
import { SZENEN } from '../src/inhalt/reisen';
import { BAHN, DURCHSAGEN } from '../src/inhalt/eisenbahn';
import { EPOCHEN, GESCHICHTE } from '../src/inhalt/geschichte';
import { SHODO } from '../src/inhalt/shodo';
import { QUELLEN } from '../src/inhalt/quellen';
import { HERKUNFT } from '../src/inhalt/herkunft';
import { entzerre, findeEcken, maske, optimiere, REGLER, vergleiche, type Bild, type Ecken } from '../src/kern/bild';
import { fuege, zerlege } from '../src/kern/konto';
import { zip } from '../src/kern/zip';
import { moren } from '../src/kern/umschrift';
import { alle, ART } from '../src/kern/karten';
import { pruefe, quiz, wahl } from '../src/kern/aufgaben';
import { faellig, inTagen, naechster, serie, sitztFest, tag } from '../src/kern/lernsystem';
import { leer, lies, vereine } from '../src/kern/stand';
import { pruefeSprache, setzeLesungen } from '../src/kern/sprache';
import { pruefeStrich, pruefeZeichen, punkte, type Pfad } from '../src/kern/strichpruefung';
import { aussprache, roma, vergleicheUmschrift } from '../src/kern/umschrift';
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
  it('versteht jeden Mustersatz', () => { for (const m of MUSTER) for (const s of m.s) { expect(pruefeSprache({ l: s[0], k: s[1] }, [s[1].replace(/ /g, '')]).w).toBe(1); } });
  it('lässt gleich klingende Kanji gelten, andere nicht', () => { const z = { l: 'はし', k: '橋' }; expect(pruefeSprache(z, ['端']).w).toBe(1); expect(pruefeSprache(z, ['犬']).w).toBe(0); expect(pruefeSprache({ l: 'みず を ください 。', k: '水 を ください 。' }, ['見ずください']).w).toBeLessThan(1); });
});

describe('Neue Inhalte', () => {
  const saetze: [string, string, string][] = [...ETAPPEN.flatMap(e => e.w.map(w => [w.satz.l, w.satz.k, w.satz.de] as [string, string, string])), ...GRAMMATIK.flatMap(g => g.b as [string, string, string][]), ...SZENEN.flatMap(s => s.z.flatMap(z => [z.er, ...z.ich].map(x => [x.l, x.k, x.de] as [string, string, string]))), ...(DURCHSAGEN as [string, string, string][])];
  it('100 Wörter in zehn Etappen, jedes mit Satz', () => { expect(ETAPPEN).toHaveLength(10); expect(new Set(ETAPPEN.flatMap(e => e.w.map(w => w.id))).size).toBe(100); for (const e of ETAPPEN) { expect(e.w).toHaveLength(10); for (const w of e.w) { expect(ART[w.id].etappe).toBe(e.n); expect(w.satz.de, w.l).toBeTruthy(); } } });
  it('Sätze haben gleich viele Bausteine und eine saubere Umschrift', () => { for (const [l, k, de] of saetze) { expect(l.split(' ').length, k).toBe(k.split(' ').length); expect(de).toBeTruthy(); expect(roma(l), l).toMatch(/^[a-zāīūēō' .,]+$/); expect(l, l).not.toMatch(/[一-龯]/); } });
  it('Reiseszenen haben pro Zug eine richtige und zwei begründet falsche Antworten', () => { for (const s of SZENEN) for (const z of s.z) { expect(z.ich.filter(x => x.ok), z.er.k).toHaveLength(1); expect(z.ich).toHaveLength(3); expect(z.ich.filter(x => !x.ok).every(x => x.grund)).toBe(true); } });
  it('Fragen haben drei verschiedene Antworten, Quellen gibt es', () => { for (const a of [...KULTUR, ...BAHN, ...GESCHICHTE, ...SHODO, ...GRAMMATIK]) { for (const q of a.q) { expect(q).toHaveLength(4); expect(new Set(q.slice(1)).size, q[0]).toBe(3); } for (const k of (a as any).quellen ?? []) expect(QUELLEN[k], k).toBeTruthy(); } for (const a of [...BAHN, ...GESCHICHTE, ...SHODO]) expect(a.quellen?.length, a.id).toBeTruthy(); });
  it('kommen ohne Eszett aus', () => { expect(JSON.stringify([ETAPPEN, GRAMMATIK, SZENEN, BAHN, DURCHSAGEN, EPOCHEN, GESCHICHTE, SHODO])).not.toContain('ß'); });
  it('Herkunft deckt alle 92 Grundzeichen ab', () => { expect(Object.keys(HERKUNFT)).toHaveLength(92); });
});
describe('Ton', () => { const ton = json('../ton/ton.json');
  it('hat für jede Karte und jeden Satz eine Spur mit passender Tonhöhe', () => { const fehlt: string[] = [], schief: string[] = []; for (const a of alle()) { const t = (a.typ === 'kanji' ? a.bsp!.k : a.ja), s = ton[t]; if (!s) fehlt.push(t); else if (a.typ !== 'kana' && s[3].replace(/\|/g, '').length !== moren(a.l).length) schief.push(t + s[3]); } for (const e of ETAPPEN) for (const w of e.w) if (!ton[w.satz.k.replace(/ /g, '')]) fehlt.push(w.satz.k); expect(fehlt).toEqual([]); expect(schief.length, schief.join(' ')).toBeLessThan(6); expect(ton['箸'][3]).toBe('HT'); expect(ton['橋'][3]).toBe('TH'); });
});
describe('Scan', () => {
  /* Schiefes Blatt mit Verlauf und einem dunklen Balken auf dunklem Tisch */
  const W = 600, H = 800, E: Ecken = [[.15, .12], [.88, .18], [.82, .9], [.1, .84]], foto = (): Bild => { const d = new Uint8ClampedArray(W * H * 4), p = E.map(([x, y]) => [x * W, y * H]); const in_ = (x: number, y: number) => p.every((a, i) => { const b = p[(i + 1) % 4]; return (b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0]) >= 0; }); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = (y * W + x) * 4, v = in_(x, y) ? (Math.abs(x - 290) < 22 && y > 280 && y < 520 ? 35 : 235 - x * .16) : 48; d[i] = v; d[i + 1] = v * .98; d[i + 2] = v * .92; d[i + 3] = 255; } return { w: W, h: H, d }; };
  it('findet die Ecken des Papiers', () => { const e = findeEcken(foto())!; e.forEach((p, i) => expect(Math.hypot(p[0] - E[i][0], p[1] - E[i][1]), 'Ecke ' + i).toBeLessThan(.02)); });
  it('meldet ein leeres Bild als unklar', () => { expect(findeEcken({ w: 100, h: 100, d: new Uint8ClampedArray(40000).fill(90) })).toBeNull(); });
  it('richtet gerade, macht das Papier hell und lässt die Tusche dunkel', () => { const g = entzerre(foto(), E, 500), o = optimiere(g, REGLER), px = (x: number, y: number) => o.d[(Math.floor(y * o.h) * o.w + Math.floor(x * o.w)) * 4]; for (const [x, y] of [[.05, .05], [.95, .05], [.95, .95], [.05, .95], [.8, .5]]) expect(px(x, y), `${x} ${y}`).toBeGreaterThan(235); const m = maske(o)!; expect(m).toBeTruthy(); expect(Math.min(...[...Array(100)].map((_, i) => px(i / 100, .5)))).toBeLessThan(60); });
  it('dreht in Vierteln', () => { const a = entzerre(foto(), E, 500), b = entzerre(foto(), E, 500, 1); expect(b.w).toBe(a.h); expect(b.h).toBe(a.w); });
  it('vergleicht Silhouetten', () => { const g = maske(optimiere(entzerre(foto(), E, 500), REGLER))!; expect(vergleiche(g, g).aehnlich).toBe(1); });
});
it('ZIP beginnt und endet richtig', async () => { const b = new Uint8Array(await (await zip([{ name: 'ä.txt', b: new Blob(['hallo']) }])).arrayBuffer()); expect([...b.slice(0, 4)]).toEqual([80, 75, 3, 4]); expect([...b.slice(-22, -18)]).toEqual([80, 75, 5, 6]); });

describe('Konto', () => {
  const l = (b: number, t: number) => ({ b, d: '2026-12-28', ok: b, no: 0, t });
  it('zerlegt und fügt den Stand verlustfrei, auch gross', () => { const s = leer(); for (const a of alle()) s.karten[a.id] = { lesen: l(3, 1798407427000), verstehen: l(2, 1798407427001), schreiben: l(1, 1798407427002) }; s.tage['2026-12-27'] = 4; s.kurse.x = 5; const t = zerlege(s); for (const j of Object.values(t)) expect(new Blob([j]).size).toBeLessThan(100000); const f = fuege(t)!; expect(f.karten).toEqual(s.karten); expect(f.tage).toEqual(s.tage); expect(f.kurse).toEqual(s.kurse); });
  it('kommt auf zwei Geräten zum selben Text, egal in welcher Reihenfolge', () => { const a = leer(), b = leer(); a.karten = { 'k:い': { lesen: l(1, 7) }, 'k:あ': { lesen: l(2, 7) } }; b.karten = { 'k:あ': { lesen: l(3, 7) }, 'k:う': { lesen: l(1, 2) } }; a.ein.nurStift = true; b.ein.links = true; expect(zerlege(vereine(a, b))).toEqual(zerlege(vereine(b, a))); });
});
