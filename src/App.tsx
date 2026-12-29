import { Marke } from './ui/Marke';
import { lazy, Suspense, useEffect, useState } from 'react';
import type { Aufgabe, QuizArt } from './kern/aufgaben';
import { kulturFrage, quiz } from './kern/aufgaben';
import { ART, GRUNDREIHEN, KANJIGRUPPEN, REIHEN, THEMEN, auswahl, klang } from './kern/karten';
import type { Karte } from './kern/typen';
import { roma } from './kern/umschrift';
import { mische } from './kern/lernsystem';
import { holeStand, stelle, useStand } from './kern/speicher';
import { ETAPPEN } from './inhalt/etappen';
import { BAHN } from './inhalt/eisenbahn';
import { GESCHICHTE } from './inhalt/geschichte';
import { SHODO } from './inhalt/shodo';
import { KULTUR } from './inhalt/kultur';
import { Blatt, Icon, Ja, Meldung, Schalter, Waehler, melde, vorlesen, vorlesenFolge } from './ui/teile';
import { Nachsprechen, Sprache, T_SPRACHE, type Satz } from './seiten/Sprache';
import { holeEntwurf } from './atelier/entwurf';
import { Korrektur } from './ui/Korrektur';
import { Sitzung } from './ui/Sitzung';
import { Suchspiel } from './ui/Suchspiel';
import { suchwoerter } from './kern/suche';
import { Start, T_START } from './seiten/Start';
import { Schrift, T_SCHRIFT } from './seiten/Schrift';
import { kannZeichnen, useZeichnen } from './kern/geraet';
import { Atelier, teileAtelier } from './seiten/Atelier';
import { Japan, T_JAPAN } from './seiten/Japan';
import { Einstellungen } from './seiten/Einstellungen';
import { Drucken, VOREIN, type Druck } from './seiten/Drucken';

const Schreibansicht = lazy(() => import('./atelier/Schreibansicht'));

export interface Ablauf { uebe: (titel: string, a: Aufgabe[], anlegen?: boolean, fertig?: () => void) => void; sprich: (z: Satz) => void; schreibe: (z: string) => void; quizze: () => void; drucke: (d: Partial<Druck>) => void }
const NAV = [['start', 'Heute'], ['schrift', 'Schrift'], ['sprache', 'Sprache'], ['atelier', 'Atelier'], ['japan', 'Japan'], ['drucken', 'Drucken'], ['einstellungen', 'Einstellungen']];
const TEILE: Record<string, string[][]> = { start: T_START, schrift: T_SCHRIFT, sprache: T_SPRACHE, japan: T_JAPAN };
const ort = (): [string, string] => { const [h, t] = location.hash.slice(1).split('-'), s = NAV.some(n => n[0] === h) ? h : 'start', l = s === 'atelier' ? teileAtelier(kannZeichnen()) : TEILE[s]; return [s, l ? (l.some(x => x[0] === t) ? t : l[0][0]) : '']; };
/** Welche Kana-Reihen im Quiz vorkommen. */
function Reihenwahl({ art, r, setze }: { art: string; r: string[]; setze: (r: string[]) => void }) {
  const alle = Object.keys(REIHEN), knopf = (k: string) => { const an = r.includes(k), n = REIHEN[k]; return <button type="button" key={k} aria-pressed={an} aria-label={k === 'a' ? n : 'Reihe ' + n} onClick={() => setze(alle.filter(x => x === k ? !an : r.includes(x)))}><span lang="ja">{auswahl(`${art}:${k}`)[0].ja}</span>{n}</button>; };
  return <div className="reihenwahl" role="group" aria-label="Reihen"><p>Grundzeichen</p><div>{GRUNDREIHEN.map(knopf)}</div><p>Mit Zusatzzeichen <span lang="ja">゛゜</span></p><div>{alle.filter(k => !GRUNDREIHEN.includes(k)).map(knopf)}</div><div className="reihe"><button type="button" onClick={() => setze(GRUNDREIHEN)}>Alle Grundzeichen</button><button type="button" onClick={() => setze(alle)}>Alle Reihen</button><button type="button" onClick={() => setze([])}>Keine</button></div></div>;
}
/** Alles aus der gewählten Auswahl auf einen Blick, zum Einprägen vor den Fragen. Antippen spricht vor. */
function Uebersicht({ ks }: { ks: Karte[] }) {
  if (ks[0]?.typ !== 'kana') return <ul className="ueberblick woerter">{ks.map(k => <li key={k.id}><button type="button" onClick={() => vorlesen(klang(k))}><Ja>{k.ja}</Ja><span>{k.de}<small>{roma(k.l)}</small></span></button></li>)}</ul>;
  const reihen = Object.keys(REIHEN).map(r => ks.filter(k => k.r === r)).filter(x => x.length);
  return <>{reihen.map(z => <div key={z[0].r} className="ueberblick">{z.map(k => <button type="button" key={k.id} aria-label={`${k.de} anhören`} onClick={() => vorlesen(klang(k))}><Ja>{k.ja}</Ja>{k.de}</button>)}<button type="button" className="reihenton" aria-label="Ganze Reihe anhören" onClick={() => vorlesenFolge(z.map(klang))}><Icon n="ton" /></button></div>)}</>;
}
function Quizwahl({ zu, uebe, suche }: { zu: () => void; uebe: Ablauf['uebe']; suche: (reihen: string[], n: number) => void }) {
  const zn = useZeichnen(), [w, setW] = useState(() => { const s = holeStand(), g = { i: 'h', a: 'gemischt', n: 'alle', ton: 'ja', sn: '5', ...s.ein.quiz }; if (!zn && g.a === 'schreiben') g.a = 'gemischt'; return g; }), kana = w.i === 'h' || w.i === 'k';
  /* Ohne eigene Wahl sind die Reihen an, aus denen du schon etwas gelernt hast, sonst nur die Vokale. */
  const [r, setR] = useState(() => { const s = holeStand(), v = (s.ein.quiz.r ?? '').split('+').filter(x => x in REIHEN); if (v.length) return v; const g = Object.keys(REIHEN).filter(x => auswahl('h:' + x).some(k => s.karten[k.id])); return g.length ? g : ['a']; }), zeichen = kana && r.length ? auswahl(`${w.i}:${r.join('+')}`) : [], [schau, setSchau] = useState(false);
  const kultur = () => [...KULTUR, ...GESCHICHTE, ...BAHN, ...SHODO, ...Object.values(holeStand().themen).filter(t => !t.weg)].flatMap(k => k.q), topf = w.i === 'kultur' ? [] : w.i === 'gelernt' ? Object.keys(holeStand().karten).map(x => ART[x]).filter(Boolean) : kana ? zeichen : auswahl(w.i), menge = w.i === 'kultur' ? kultur().length : topf.length;
  const sucht = w.a === 'suche' && w.i === 'h', vorrat = sucht ? suchwoerter(r).length : 0, sn = w.sn === '10' ? 10 : 5, bereit = sucht ? vorrat > 2 : !kana || r.length > 0;
  const los = () => { if (!bereit) return; stelle({ quiz: { ...w, r: r.join('+') } }); if (sucht) { suche(r, sn); return; } const n = w.n === 'alle' ? menge : +w.n; if (w.i === 'kultur') { uebe('Kulturwissen', mische(kultur()).slice(0, n).map(kulturFrage)); return; }
    const a = quiz(topf, (w.a === 'suche' ? 'gemischt' : w.a) as QuizArt, n, w.ton !== 'nein'); if (!a.length) { melde('Für diese Auswahl gibt es keine Aufgaben.'); return; } uebe('Quiz', a, false); };
  if (schau) return <Blatt key="schau" name="Übersicht" zu={zu} kopf={<h2>Zuerst ansehen</h2>}><div className="stapel breit"><p className="leise">Tippe auf ein Feld, dann hörst du es. Sprich laut nach.</p><Uebersicht ks={topf} /><div className="reihe schauknopf"><button type="button" onClick={() => setSchau(false)}>Zurück</button><button type="button" className="haupt" onClick={los}>Quiz starten</button></div></div></Blatt>;
  return <Blatt key="wahl" name="Quiz" zu={zu} kopf={<h2>Quiz</h2>}><form className="stapel breit" onSubmit={e => { e.preventDefault(); los(); }}><label>Inhalt<Waehler value={w.i} onChange={e => setW({ ...w, i: e.target.value })} opt={[['Zeichen', [['h', 'Hiragana'], ['k', 'Katakana']]], ['Kanji', [['j+', 'Alle Kanji'], ...KANJIGRUPPEN.map(g => ['j:' + g, 'Kanji: ' + g] as [string, string])]], ['Wörter', [['w:Alle', 'Alle Wörter'], ...ETAPPEN.map(e => ['e:' + e.n, `Etappe ${e.n}: ${e.titel}`] as [string, string]), ...THEMEN.map(t => ['w:' + t, t] as [string, string])]], ['Anderes', [['gelernt', 'Nur Gelerntes'], ['kultur', 'Kulturwissen']]]]} /></label>{kana && <Reihenwahl art={w.i} r={r} setze={setR} />}
    <label>Aufgabe<Waehler value={w.a === 'suche' && !sucht ? 'gemischt' : w.a} onChange={e => setW({ ...w, a: e.target.value })} opt={[['gemischt', 'Gemischt'], ['lesen', 'Japanisch zu Deutsch'], ['finden', 'Deutsch zu Japanisch'], ['hoeren', 'Hören'], ['tippen', 'Umschrift tippen'], ['karten', 'Lernkarten umdrehen'], ...(w.i === 'h' ? [['suche', 'Wörter suchen']] as [string, string][] : []), ...(zn ? [['schreiben', 'Von Hand schreiben']] as [string, string][] : [])]} /></label>{w.a === 'gemischt' && w.i !== 'kultur' && <Schalter an={w.ton !== 'nein'} setze={x => setW({ ...w, ton: x ? 'ja' : 'nein' })}>Mit Hörfragen</Schalter>}{sucht ? <div role="group" aria-label="Anzahl Wörter" className="anzahl"><p>Anzahl Wörter</p><div className="reihe">{[5, 10].map(k => <button type="button" key={k} aria-pressed={sn === k} onClick={() => setW({ ...w, sn: String(k) })}>{k}</button>)}</div>{r.length > 0 && <p className="leise">{vorrat > 2 ? `${vorrat} Wörter lassen sich mit diesen Reihen schreiben.` : 'Dafür gibt es noch zu wenige Wörter. Nimm eine Reihe dazu.'}</p>}</div> : <div role="group" aria-label="Anzahl Fragen" className="anzahl"><p>Anzahl Fragen</p><div className="reihe">{[['alle', menge ? `Jedes einmal (${menge})` : 'Jedes einmal'], ['10', '10'], ['20', '20'], ['40', '40']].map(([k, t]) => <button type="button" key={k} aria-pressed={w.n === k} onClick={() => setW({ ...w, n: k })}>{t}</button>)}</div></div>}<div className="reihe schauknopf">{w.i !== 'kultur' && menge > 0 && <button type="button" onClick={() => setSchau(true)}>Zuerst ansehen</button>}<button className="haupt" disabled={!bereit}>{kana && !r.length ? 'Wähle eine Reihe' : bereit ? 'Starten' : 'Zu wenige Wörter'}</button></div></form></Blatt>;
}
export default function App() {
  const zn = useZeichnen();
  const { ein } = useStand(), [[seite, teil], setOrt] = useState(ort), [satz, setSatz] = useState<Satz | null>(null), [sitz, setSitz] = useState<{ titel: string; a: Aufgabe[]; anlegen: boolean; n: number; fertig?: () => void } | null>(null), [blatt, setBlatt] = useState<string | null>(null), [qz, setQz] = useState(false), [such, setSuch] = useState<{ r: string[]; n: number } | null>(null), [korr, setKorr] = useState<string | null>(null), [neu, setNeu] = useState<ServiceWorker | null>(null);
  useEffect(() => { let alt = ort()[0]; const h = () => { const o = ort(); setOrt(o); if (o[0] !== alt) scrollTo(0, 0); alt = o[0]; }, n = (e: Event) => setNeu((e as CustomEvent).detail); addEventListener('hashchange', h); addEventListener('neueversion', n); const k = (e: Event) => setKorr((e as CustomEvent).detail); addEventListener('korrektur', k); return () => { removeEventListener('korrektur', k); removeEventListener('hashchange', h); removeEventListener('neueversion', n); }; }, []);
  useEffect(() => { const d = document.documentElement; if (ein.thema === 'auto') { if (d.dataset.von === 'app') { delete d.dataset.theme; delete d.dataset.von; } } else { d.dataset.theme = ein.thema === 'hell' ? 'light' : 'dark'; d.dataset.von = 'app'; } }, [ein.thema]);
  useEffect(() => { const e = holeEntwurf(); if (e && kannZeichnen()) melde('Ein Blatt war noch nicht gesichert.', { t: 'Weiterschreiben', f: () => setBlatt(e.z) }); }, []);
  useEffect(() => { setOrt(ort()); }, [zn]);
  const ab: Ablauf = { sprich: setSatz, uebe: (titel, a, anlegen = true, fertig) => { if (!a.length) { melde('Hier gibt es gerade nichts zu üben.'); return; } setQz(false); setSitz({ titel, a, anlegen, fertig, n: Date.now() }); }, schreibe: setBlatt, quizze: () => setQz(true), drucke: d => { stelle({ druck: { ...VOREIN, ...holeStand().ein.druck, ...d } }); location.hash = 'drucken'; } };
  const link = ([h, t]: string[]) => <a key={h} href={'#' + h} aria-current={seite === h ? 'page' : undefined} className={h === 'drucken' || h === 'einstellungen' ? 'neben' : ''}><Icon n={h} /><span>{t}</span></a>;
  return <><header className="kopf"><a className="logo" href="#start"><Marke /><span lang="ja">架け橋</span> Kakehashi</a><nav aria-label="Weitere"><button onClick={() => setKorr('')} aria-label="Korrektur melden"><Icon n="fahne" /></button>{NAV.slice(5).map(link)}</nav></header><nav className="leiste" aria-label="Bereiche"><a className="logo" href="#start"><Marke /><span lang="ja">架け橋</span> Kakehashi</a>{NAV.map(link)}{true && <button className="neben" onClick={() => setKorr('')}><Icon n="fahne" /><span>Korrektur</span></button>}</nav>
    <main><Suspense fallback={<p className="band">Lädt …</p>}>{seite === 'schrift' ? <Schrift {...ab} teil={teil} /> : seite === 'sprache' ? <Sprache {...ab} teil={teil} /> : seite === 'atelier' ? <Atelier {...ab} teil={teil} /> : seite === 'japan' ? <Japan {...ab} teil={teil} /> : seite === 'drucken' ? <Drucken /> : seite === 'einstellungen' ? <Einstellungen /> : <Start {...ab} teil={teil} />}</Suspense></main>
    {qz && <Quizwahl zu={() => setQz(false)} uebe={ab.uebe} suche={(r, n) => { setQz(false); setSuch({ r, n }); }} />}{such && <Suchspiel reihen={such.r} anzahl={such.n} zu={() => setSuch(null)} />}{sitz && <Sitzung key={sitz.n} titel={sitz.titel} aufgaben={sitz.a} anlegen={sitz.anlegen} fertig={sitz.fertig} zu={() => setSitz(null)} />}<Suspense fallback={null}>{blatt !== null && <Schreibansicht start={blatt} zu={() => setBlatt(null)} />}</Suspense>{satz && <Nachsprechen z={satz} zu={() => setSatz(null)} />}
    {neu && <div className="update" role="status">Eine neue Version ist bereit. <button onClick={() => neu.postMessage('weiter')}>Neu laden</button></div>}{korr !== null && <Korrektur zusammenhang={korr} zu={() => setKorr(null)} />}<Meldung /></>;
}
