import { KANA } from '../src/kern/umschrift';
import { LESETEXTE } from '../src/inhalt/lesen';
import { SUCHWOERTER } from '../src/inhalt/suche';
import { SPALTEN, ZEILEN, laute, suchspiel, suchwoerter } from '../src/kern/suche';
import { silben } from '../src/kern/umschrift';
import { ton, blattWoerter, blattManuskript, blattZeichen, heften, leereRuecken, nummeriere, Seite } from '../src/kern/druck';
import { aussage, deutsch, geht, PERSONEN, VERBEN, type Form } from '../src/inhalt/verben';
import { verbFragen } from '../src/kern/aufgaben';
import { LINIEN } from '../src/inhalt/linien';
import { abstandZu, labfrage, linienAn, lkurs, naechsterHalt, type Netz } from '../src/kern/linien';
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
import { EBENEN, rundgang, ORTE, S_ORTE, SCHRITTE } from '../src/inhalt/orte';
import { abfrage, auffrischen, faelligeOrte, kurs } from '../src/kern/orte';
import { archiv, liesThema, offene } from '../src/kern/themen';
import { lektion } from '../src/kern/aufgaben';
import { fuege, zerlege } from '../src/kern/konto';
import { zip } from '../src/kern/zip';
import { moren } from '../src/kern/umschrift';
import { alle, ART, auswahl, REIHEN } from '../src/kern/karten';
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
  it('hat für jede Karte und jeden Satz eine Spur mit passender Tonhöhe', () => { const fehlt: string[] = [], schief: string[] = []; for (const a of alle()) { const t = (a.typ === 'kanji' ? a.bsp!.k : a.ja), s = ton[t]; if (!s) fehlt.push(t); else if (a.typ !== 'kana' && s[3].replace(/\|/g, '').length !== moren(a.l.replace(/ /g, '')).length) schief.push(t + s[3]); } for (const e of ETAPPEN) for (const w of e.w) if (!ton[w.satz.k.replace(/ /g, '')]) fehlt.push(w.satz.k); expect(fehlt).toEqual([]); expect(schief.length, schief.join(' ')).toBeLessThan(6); expect(ton['箸'][3]).toBe('HT'); expect(ton['橋'][3]).toBe('TH'); });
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

describe('Neue Themen', () => {
  const roh = { titel: 'Moosgärten', kanji: '苔', absaetze: ['Ein Absatz mit ß und <b>x</b>.', 'Zwei.', 'Drei.'], tipp: 'Leise gehen.', fragen: [1, 2, 3].map(n => ({ frage: 'F' + n, richtig: 'a', falsch: ['b', 'c'] })), quellen: [{ titel: 'Museum', url: 'https://example.org/a' }, { titel: 'Böse', url: 'javascript:alert(1)' }] };
  it('werden geprüft übernommen, ohne Eszett und nur mit echten Quellen', () => { const h = liesThema(roh, 'kultur', 'n-abc', 5)!; expect(h.p[0]).toContain('ss und'); expect(h.links).toHaveLength(1); expect(h.q[0]).toEqual(['F1', 'a', 'b', 'c']); expect(liesThema({ ...roh, quellen: [] }, 'kultur', 'n-a', 5)).toBeNull(); expect(liesThema({ ...roh, fragen: roh.fragen.slice(1) }, 'kultur', 'n-a', 5)).toBeNull(); expect(liesThema(null, 'kultur', 'n-a', 5)).toBeNull(); });
  it('wandern nach dem Abschluss ins Archiv und überstehen den Abgleich', () => { const s = leer(); s.themen['n-abc'] = liesThema(roh, 'bahn', 'n-abc', 5)!; expect(offene(s, 'bahn')[0].id).toBe('n-abc'); s.kurse['n-abc'] = 9; expect(offene(s, 'bahn').some(a => a.id === 'n-abc')).toBe(false); expect(archiv(s)[0].a.t).toBe('Moosgärten'); expect(fuege(zerlege(s))!.themen).toEqual(s.themen); const w = leer(); w.themen['n-abc'] = { ...s.themen['n-abc'], weg: true }; expect(archiv(vereine(s, w))).toHaveLength(0); expect(archiv(vereine(w, s))).toHaveLength(0); });
});
describe('Gerät ohne Stift', () => { it('bekommt keine Strichübungen, Wörter bleiben vollständig', () => { const k = alle().filter(a => a.typ === 'kana').slice(0, 5), w = alle().filter(a => a.typ === 'wort').slice(0, 5); expect(lektion(k, leer(), false).some(a => a.art === 'nach' || a.art === 'aus')).toBe(false); expect(lektion(k, leer(), false).filter(a => a.art === 'schau')).toHaveLength(5); expect(lektion(k, leer(), true).filter(a => a.art === 'aus')).toHaveLength(5); expect(lektion(w, leer(), false).some(a => a.art === 'tippen')).toBe(true); }); });
it('Strichprüfung akzeptiert gewöhnliche Handschrift', () => { let sd = 3; const z = () => (sd = (sd * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff - .5; let n = 0, ok = 0; for (const c of 'あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわをんアイウエオカキクケコ山川木永') STR[c].forEach((s, i) => { for (let r = 0; r < 6; r++) { const p = punkte(s, 80), a = z() * 7, b = z() * 7, f = 1 + z() * .16, h = z() * 6, m = p[40]; n++; if (pruefeStrich(p.slice(2, 77).map(([x, y], k) => [m[0] + (x - m[0]) * f + a + Math.sin(k / 12 + h) * 2 + z(), m[1] + (y - m[1]) * f + b + Math.cos(k / 12 + h) * 2 + z()] as [number, number]), STR[c], i).ok) ok++; } }); expect(ok / n).toBeGreaterThan(.97); });

describe('Kartenkurs', () => {
  it('zeigt jeden Ort, bevor er gefragt wird, und bietet genau drei Antworten', () => { for (const x of SCHRITTE) { const f = kurs(x.orte), da = new Set<string>(); for (const q of f) { if (q.art === 'zeig') da.add(q.o.id); else expect(da.has(q.o.id)).toBe(true); if (q.art === 'was') { expect(new Set(q.wahl!.map(o => o.id)).size).toBe(3); expect(q.wahl).toContain(q.o); } } expect(da.size).toBe(x.orte.length); } expect(Object.keys(ORTE)).toHaveLength(27); expect(new Set(SCHRITTE.flatMap(x => x.orte)).size).toBe(27); });
  it('merkt sich Orte über den Abgleich und fragt später ohne Punkte', () => { const s = leer(), id = S_ORTE[0].id; s.orte[id] = { b: 2, d: '2026-01-01', ok: 2, no: 0, t: 7 }; expect(fuege(zerlege(s))!.orte).toEqual(s.orte); expect(vereine(leer(), s).orte).toEqual(s.orte); expect(auffrischen(s, faelligeOrte(s))[0].art).toBe('blind'); });
});

it('Kartenabfrage bleibt bei der gewählten Ebene', () => { expect(abfrage(EBENEN.regionen.orte, 12).every(f => !f.o.xy)).toBe(true); expect(abfrage(EBENEN.staedte.orte, 12).every(f => f.o.xy)).toBe(true); for (let i = 0; i < 30; i++) for (const f of abfrage(EBENEN.mix.orte, 12)) if (f.wahl) { expect(f.wahl).toHaveLength(3); expect(f.wahl.every(o => !o.xy === !f.o.xy)).toBe(true); } });

it('Rundgang zeigt jeden Ort einmal, Städte haben drei Sätze', () => { expect(new Set(rundgang('mix')).size).toBe(27); expect(rundgang('staedte')).toHaveLength(19); for (const o of S_ORTE) expect(`${o.text} ${o.mehr}`.replace(/(\d)\. /g, '$1 ').match(/\.(?= |$)/g), o.de).toHaveLength(3); });

describe('Shinkansen-Linien', () => {
  const netz = JSON.parse(readFileSync('public/data/linien.json', 'utf8')) as Netz, ton = JSON.parse(readFileSync('public/ton/ton.json', 'utf8'));
  it('haben Bahnhöfe, passende Enden, durchgehende Strecken und Ton', () => { for (const l of LINIEN) { const { st, w } = netz[l.id]; expect(st[0][2], l.de).toBe(l.von); expect(st.at(-1)![2], l.de).toBe(l.bis); expect(w).toHaveLength(st.length - 1); st.forEach((h, i) => { expect(ton[h[0]], h[0]).toBeTruthy(); if (i) expect(abstandZu([h[3], h[4]], w[i - 1])).toBeLessThan(.2); if (i < w.length) expect(abstandZu([h[3], h[4]], w[i])).toBeLessThan(.2); }); expect(ton[l.j], l.j).toBeTruthy(); } });
  it('fragen eindeutig mit genau drei Antworten', () => { for (let i = 0; i < 40; i++) for (const f of [...labfrage(netz), ...lkurs(netz, LINIEN.slice(5))]) { if (f.wahl) { expect(new Set(f.wahl).size).toBe(3); expect(f.wahl).toContain(f.l); } if (f.art === 'ziel') expect(linienAn(netz, f.halt![0])).toEqual([f.l]); } for (const l of LINIEN) { const st = netz[l.id].st; for (let i = 0; i < st.length - 1; i++) { const h = naechsterHalt(st, i); expect(new Set(h).size).toBe(3); expect(h).toContain(st[i + 1]); expect(h).not.toContain(st[i]); } } });
  it('Fortschritt übersteht den Abgleich', () => { const s = leer(); s.orte['l:tokaido'] = { b: 1, d: '2026-01-01', ok: 1, no: 0, t: 3 }; expect(fuege(zerlege(s))!.orte).toEqual(s.orte); });
});

describe('Verben', () => {
  const F: Form[] = [0, 1, 2, 3], ton = JSON.parse(readFileSync('public/ton/ton.json', 'utf8')), v = (id: string) => VERBEN.find(x => x.id === id)!;
  it('bilden alle Formen, mit Ton und sauberem Deutsch', () => { expect(new Set(VERBEN.map(x => x.id)).size).toBe(VERBEN.length); for (const x of VERBEN) { expect(x.pr, x.id).toHaveLength(6); for (const f of F) { const [l, k] = aussage(x, f); expect(ton[k.replace(/ /g, '')], k).toBeTruthy(); expect(l).toMatch(/^[\u3040-\u30ff ]+$/); for (const p of PERSONEN) expect(deutsch(x, p, f)).toMatch(/^[A-ZÄÖÜ][^ ß]*( [^ ß]+)+\.$/); } } PERSONEN.forEach(p => expect(ton[p.k + 'は']).toBeTruthy()); });
  it('stimmen an schwierigen Stellen', () => { expect(deutsch(v('okimasu'), PERSONEN[3], 0)).toBe('Sie steht früh auf.'); expect(deutsch(v('nemasu'), PERSONEN[0], 3)).toBe('Ich bin nicht früh schlafen gegangen.'); expect(deutsch(v('nomimasu'), PERSONEN[6], 3)).toBe('Ihr habt keinen Tee getrunken.'); expect(deutsch(v('iimasu'), PERSONEN[1], 0)).toBe('Du heisst Tanaka.'); expect(aussage(v('shitteimasu'), 1)[1]).toBe('この 人 を 知りません'); expect(aussage(v('desu'), 3)[1]).toBe('元気 じゃありませんでした'); expect(aussage(v('tai'), 2)[1]).toBe('ラーメン を 食べたかった です'); });
  it('fragen mit genau drei verschiedenen Antworten', () => { for (const f of [F, [0] as Form[], [3] as Form[]]) for (let i = 0; i < 20; i++) for (const q of verbFragen(VERBEN, PERSONEN, f, 20)) { if (q.art !== 'wahl') throw 0; expect(new Set(q.opt.map(o => o.t)).size).toBe(3); expect(q.opt.filter(o => o.ok)).toHaveLength(1); } expect(geht(v('tai'), PERSONEN[2])).toBe(false); });
});
it('Seitenzahlen nur bei mehreren Seiten', () => { const z = (n: number) => nummeriere(Array.from({ length: n }, () => new Seite())).map(s => s.o.map(q => q.t).join()); expect(z(1)).toEqual(['']); expect(z(3)).toEqual(['1 / 3', '2 / 3', '3 / 3']); });
it('Heftrand: 22 mm vorne links, hinten rechts', () => { const o = { zeilen: 2, spuren: 9, hell: 78, dick: 1.6, nummern: true, folge: true, kalli: 1, umriss: false, gitter: 'kreuz' };
  for (const gr of [12, 15, 18, 20, 25, 30]) for (const s of [heften(blattZeichen([...'あいうえおかきくけこさしすせそ'], { ...o, gr }, 'Probe')), heften(blattManuskript('あ'.repeat(450), { ...o, gr }))]) { expect(s.length).toBeGreaterThan(1);
    s.forEach((x, i) => { const k = x.o.filter(q => q.a === 'r'), l = Math.min(...k.map(q => q.x), ...x.o.filter(q => q.a === 't' && q.al === 'left' && q.pt > 8).map(q => q.x)), r = Math.max(...k.map(q => q.x + q.b), ...x.o.filter(q => q.a === 'l').map(q => q.x2)); expect(l).toBeGreaterThanOrEqual(i % 2 ? 11.99 : 21.99); expect(r).toBeLessThanOrEqual(i % 2 ? 188.01 : 198.01); }); }
  expect(leereRuecken([new Seite(), new Seite()]).length).toBe(4); });
it('Vorlagen werden heller, Datum nur auf der ersten Seite, kein Name', () => { const o = { gr: 18, zeilen: 2, spuren: 9, hell: 78, dick: 1.6, nummern: false, folge: false, kalli: 1, umriss: false, gitter: 'kreuz', verlauf: true };
  const t = [1, 2, 3, 4, 5, 6, 7, 8, 9].map(k => parseInt(ton(o, k, 9).slice(1, 3), 16)); expect(t).toEqual([...t].sort((a, b) => a - b)); expect(new Set(t).size).toBe(9); expect(t[8]).toBeLessThan(250); expect(ton({ ...o, verlauf: false }, 5, 9)).toBe(ton(o, 1, 9)); expect(ton({ ...o, hell: 97 }, 9, 9)).toBe(ton({ ...o, hell: 97 }, 1, 9));
  for (const s of [blattZeichen([...'あいうえおかきくけこさし'], o, 'P'), blattWoerter(Array(14).fill({ l: 'いえ', k: 'いえ', de: 'Haus' }), o, 'P'), blattManuskript('あ'.repeat(300), o)]) { expect(s.length).toBeGreaterThan(1); expect(s.map(x => x.o.filter(q => q.t === 'Datum').length)).toEqual(s.map((_, i) => i ? 0 : 1)); expect(s.some(x => x.o.some(q => q.t === 'Name'))).toBe(false); } });
it('Zwei Reihen ergeben ein Blatt', () => { expect(auswahl('h:a+ka').map(k => k.ja).join('')).toBe('あいうえおかきくけこ'); expect(auswahl('k:pa+pa').length).toBe(10); expect(auswahl('h+').length).toBeGreaterThan(60);
  const o = { gr: 12, zeilen: 1, spuren: 9, hell: 78, dick: 1.6, nummern: false, folge: false, kalli: 1, umriss: false, gitter: 'kreuz' }; expect(blattZeichen([...'あいうえおかきくけこ'], o, 'P').length).toBe(1); expect(blattZeichen([...'あいうえおかきくけこ'], o, 'P', [5]).length).toBe(2); });
it('Fünf Zeichen mit zwei Zeilen passen bis 18 mm auf eine Seite', () => { for (const gr of [12, 15, 18]) { const s = blattZeichen([...'あいうえお'], { gr, zeilen: 2, spuren: 9, hell: 78, dick: 1.6, nummern: true, folge: true, kalli: 1, umriss: false, gitter: 'kreuz' }, 'P'); expect(s.length).toBe(1); expect(Math.max(...s[0].o.filter(q => q.a === 'r').map(q => q.y + q.h))).toBeLessThan(288.1); } });
it('Quiz mit einzelnen Reihen', () => { const v = auswahl('h:a'); for (let i = 0; i < 30; i++) { const q = quiz(v, 'lesen', 20); expect(q.length).toBe(20); q.forEach((x, j) => { if (j) expect(x.a).not.toBe(q[j - 1].a); if (x.art === 'wahl') { expect(x.opt.length).toBe(3); expect(x.opt.every(o => v.some(k => k.de === o.t))).toBe(true); } }); expect(new Set(q.slice(0, 5).map(x => x.a)).size).toBe(5); }
  expect(quiz(auswahl('e:1'), 'lesen', 40).length).toBe(10); for (const k of auswahl('h:za+da')) { const w = quiz([k, ...auswahl('h:za+da')], 'lesen', 5); w.forEach(x => { if (x.art === 'wahl') expect(x.opt.filter(o => o.t === x.a!.de).length).toBe(1); }); } });
it('Silben zum Erlesen', () => { const r = (l: string) => silben(l).s.map(x => x.r).join('-'); expect(r('こんにちは')).toBe('ko-n-ni-chi-wa'); expect(silben('こんにちは').regeln.join()).toContain('wa'); expect(r('おはよう')).toBe('o-ha-yo-u'); expect(r('はし')).toBe('ha-shi'); expect(r('まっちゃ')).toBe('ma-t-cha'); expect(r('きって')).toBe('ki-t-te'); expect(r('コーヒー')).toBe('ko-o-hi-i'); expect(r('わたし は うち へ')).toBe('wa-ta-shi-wa-u-chi-e'); expect(r('とうきょう')).toBe('to-u-kyo-u'); expect(r('は')).toBe('ha'); expect(silben('みずうみ').regeln).toEqual([]); });
it('Quiz ohne Hörfragen', () => { const f = (h: boolean) => quiz(auswahl('h:*'), 'gemischt', 300, h).filter(x => x.art === 'wahl' && x.frage === 'hoeren').length; expect(f(false)).toBe(0); expect(f(true)).toBeGreaterThan(0); });
it('Suchspiel: jedes Wort steht genau einmal im Feld', () => {
  expect(new Set(SUCHWOERTER.map(w => w.l)).size).toBe(SUCHWOERTER.length); expect(SUCHWOERTER.every(w => w.l.length > 1 && w.l.length <= SPALTEN && w.de && /^[ぁ-ん]+$/.test(w.l) && !/[ゃゅょっ]/.test(w.l))).toBe(true); expect(suchwoerter(Object.keys(REIHEN)).length).toBe(SUCHWOERTER.length);
  for (const r of [['a'], ['a', 'ka'], ['ka', 'sa'], ['a', 'ka', 'sa', 'ta'], Object.keys(REIHEN)]) for (let i = 0; i < 40; i++) { const f = suchspiel(r, r.flatMap(x => auswahl('h:' + x)).map(k => k.ja), 10); expect(f.length).toBeGreaterThan(0);
    for (const x of f) { expect(x.zeichen.length).toBe(SPALTEN * ZEILEN); const z = Array.from({ length: ZEILEN }, (_, k) => x.zeichen.slice(k * SPALTEN, (k + 1) * SPALTEN).join('')); for (const v of x.ziele) { expect(v.felder.map(n => x.zeichen[n]).join('')).toBe(v.wort.l); expect(z.reduce((n, t) => n + t.split(v.wort.l).length - 1, 0)).toBe(1); } } const alle = f.flatMap(x => x.ziele.map(v => v.wort.l)); expect(new Set(alle).size).toBe(alle.length); }
  expect(laute('おおきい').join('')).toBe('ookii'); });
it('Zerlegter Beispielsatz passt zum Satz', () => { for (const g of GRAMMATIK) if (g.mix) { expect(g.mix.map(x => x[0]).join('') + '。').toBe(g.b[0][1].replace(/ /g, '')); expect(g.mix.map(x => x[1] || x[0]).join('') + '。').toBe(g.b[0][0].replace(/ /g, '')); const m = { Kanji: /^[一-龯]+$/, Hiragana: /^[ぁ-ん]+$/, Katakana: /^[ァ-ヶー]+$/ }; g.mix.forEach(x => expect(x[0]).toMatch(m[x[2]])); } });
it('Lesetexte benutzen nur Zeichen bis zu ihrer Reihe', () => {
  const ordnung = Object.keys(REIHEN), reihe = Object.fromEntries(KANA.filter(k => k.art === 'h').map(k => [k.z, k.r])); expect(new Set(LESETEXTE.map(t => t.id)).size).toBe(LESETEXTE.length); let vorher = 0;
  for (const t of LESETEXTE) { const bis = ordnung.indexOf(t.r); expect(bis).toBeGreaterThanOrEqual(vorher); vorher = bis; for (const z of t.s) { expect(z.l.length, z.de).toBe(z.k.length); expect(z.w.every(Boolean), z.l.join(' ')).toBe(true); for (const c of z.l.join('')) { expect(ordnung.indexOf(reihe[c]), c + ' in ' + z.l.join(' ')).toBeGreaterThanOrEqual(0); expect(ordnung.indexOf(reihe[c]), c + ' in ' + z.l.join(' ')).toBeLessThanOrEqual(bis); } } } });
