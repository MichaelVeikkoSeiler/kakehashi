import { Marke } from './ui/Marke';
import { lazy, Suspense, useEffect, useState } from 'react';
import type { Aufgabe, QuizArt } from './kern/aufgaben';
import { kulturFrage, quiz } from './kern/aufgaben';
import { ART, KANJIGRUPPEN, THEMEN, auswahl } from './kern/karten';
import { mische } from './kern/lernsystem';
import { holeStand, stelle, useStand } from './kern/speicher';
import { ETAPPEN } from './inhalt/etappen';
import { BAHN } from './inhalt/eisenbahn';
import { GESCHICHTE } from './inhalt/geschichte';
import { SHODO } from './inhalt/shodo';
import { KULTUR } from './inhalt/kultur';
import { Blatt, Icon, Meldung, Waehler, melde } from './ui/teile';
import { Nachsprechen, Sprache, T_SPRACHE, type Satz } from './seiten/Sprache';
import { holeEntwurf } from './atelier/entwurf';
import { Korrektur } from './ui/Korrektur';
import { inVorschau } from './kern/plattform';
import { Sitzung } from './ui/Sitzung';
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
const gewaehlt = { i: 'h:*', a: 'gemischt', n: '10' };
function Quizwahl({ zu, uebe }: { zu: () => void; uebe: Ablauf['uebe'] }) {
  const zn = useZeichnen(), [w, setW] = useState(!zn && gewaehlt.a === 'schreiben' ? { ...gewaehlt, a: 'gemischt' } : gewaehlt); const los = () => { Object.assign(gewaehlt, w); const n = +w.n; if (w.i === 'kultur') { uebe('Kulturwissen', mische([...KULTUR, ...GESCHICHTE, ...BAHN, ...SHODO, ...Object.values(holeStand().themen).filter(t => !t.weg)].flatMap(k => k.q)).slice(0, n).map(kulturFrage)); return; }
    const a = quiz(w.i === 'gelernt' ? Object.keys(holeStand().karten).map(x => ART[x]).filter(Boolean) : auswahl(w.i), w.a as QuizArt, n); if (!a.length) { melde('Für diese Auswahl gibt es keine Aufgaben.'); return; } uebe('Quiz', a, false); };
  return <Blatt name="Quiz" zu={zu} kopf={<h2>Quiz</h2>}><form className="stapel breit" onSubmit={e => { e.preventDefault(); los(); }}><label>Inhalt<Waehler value={w.i} onChange={e => setW({ ...w, i: e.target.value })} opt={[['Zeichen', [['h:*', 'Hiragana, Grundzeichen'], ['h+', 'Hiragana, alle'], ['k:*', 'Katakana, Grundzeichen'], ['k+', 'Katakana, alle'], ['j+', 'Kanji, alle'], ...KANJIGRUPPEN.map(g => ['j:' + g, 'Kanji: ' + g] as [string, string])]], ['Wörter', [['w:Alle', 'Alle Wörter'], ...ETAPPEN.map(e => ['e:' + e.n, `Etappe ${e.n}: ${e.titel}`] as [string, string]), ...THEMEN.map(t => ['w:' + t, t] as [string, string])]], ['Anderes', [['gelernt', 'Nur Gelerntes'], ['kultur', 'Kulturwissen']]]]} /></label>
    <label>Aufgabe<Waehler value={w.a} onChange={e => setW({ ...w, a: e.target.value })} opt={[['gemischt', 'Gemischt'], ['lesen', 'Japanisch zu Deutsch'], ['finden', 'Deutsch zu Japanisch'], ['hoeren', 'Hören'], ['tippen', 'Umschrift tippen'], ['karten', 'Lernkarten umdrehen'], ...(zn ? [['schreiben', 'Von Hand schreiben']] as [string, string][] : [])]} /></label><label>Anzahl<Waehler value={w.n} onChange={e => setW({ ...w, n: e.target.value })} opt={[['10', '10'], ['20', '20'], ['40', '40']]} /></label><button className="haupt">Starten</button></form></Blatt>;
}
export default function App() {
  const zn = useZeichnen();
  const { ein } = useStand(), [[seite, teil], setOrt] = useState(ort), [satz, setSatz] = useState<Satz | null>(null), [sitz, setSitz] = useState<{ titel: string; a: Aufgabe[]; anlegen: boolean; n: number; fertig?: () => void } | null>(null), [blatt, setBlatt] = useState<string | null>(null), [qz, setQz] = useState(false), [korr, setKorr] = useState<string | null>(null), [neu, setNeu] = useState<ServiceWorker | null>(null);
  useEffect(() => { let alt = ort()[0]; const h = () => { const o = ort(); setOrt(o); if (o[0] !== alt) scrollTo(0, 0); alt = o[0]; }, n = (e: Event) => setNeu((e as CustomEvent).detail); addEventListener('hashchange', h); addEventListener('neueversion', n); const k = (e: Event) => setKorr((e as CustomEvent).detail); addEventListener('korrektur', k); return () => { removeEventListener('korrektur', k); removeEventListener('hashchange', h); removeEventListener('neueversion', n); }; }, []);
  useEffect(() => { const d = document.documentElement; if (ein.thema === 'auto') { if (d.dataset.von === 'app') { delete d.dataset.theme; delete d.dataset.von; } } else { d.dataset.theme = ein.thema === 'hell' ? 'light' : 'dark'; d.dataset.von = 'app'; } }, [ein.thema]);
  useEffect(() => { const e = holeEntwurf(); if (e && kannZeichnen()) melde('Ein Blatt war noch nicht gesichert.', { t: 'Weiterschreiben', f: () => setBlatt(e.z) }); }, []);
  useEffect(() => { setOrt(ort()); }, [zn]);
  const ab: Ablauf = { sprich: setSatz, uebe: (titel, a, anlegen = true, fertig) => { if (!a.length) { melde('Hier gibt es gerade nichts zu üben.'); return; } setQz(false); setSitz({ titel, a, anlegen, fertig, n: Date.now() }); }, schreibe: setBlatt, quizze: () => setQz(true), drucke: d => { stelle({ druck: { ...VOREIN, ...holeStand().ein.druck, ...d } }); location.hash = 'drucken'; } };
  const link = ([h, t]: string[]) => <a key={h} href={'#' + h} aria-current={seite === h ? 'page' : undefined} className={h === 'drucken' || h === 'einstellungen' ? 'neben' : ''}><Icon n={h} /><span>{t}</span></a>;
  return <><header className="kopf"><a className="logo" href="#start"><Marke /><span lang="ja">架け橋</span> Kakehashi</a><nav aria-label="Weitere">{inVorschau && <button onClick={() => setKorr('')} aria-label="Korrektur melden"><Icon n="fahne" /></button>}{NAV.slice(5).map(link)}</nav></header><nav className="leiste" aria-label="Bereiche"><a className="logo" href="#start"><Marke /><span lang="ja">架け橋</span> Kakehashi</a>{NAV.map(link)}{inVorschau && <button className="neben" onClick={() => setKorr('')}><Icon n="fahne" /><span>Korrektur</span></button>}</nav>
    <main><Suspense fallback={<p className="band">Lädt …</p>}>{seite === 'schrift' ? <Schrift {...ab} teil={teil} /> : seite === 'sprache' ? <Sprache {...ab} teil={teil} /> : seite === 'atelier' ? <Atelier {...ab} teil={teil} /> : seite === 'japan' ? <Japan {...ab} teil={teil} /> : seite === 'drucken' ? <Drucken /> : seite === 'einstellungen' ? <Einstellungen /> : <Start {...ab} teil={teil} />}</Suspense></main>
    {qz && <Quizwahl zu={() => setQz(false)} uebe={ab.uebe} />}{sitz && <Sitzung key={sitz.n} titel={sitz.titel} aufgaben={sitz.a} anlegen={sitz.anlegen} fertig={sitz.fertig} zu={() => setSitz(null)} />}<Suspense fallback={null}>{blatt !== null && <Schreibansicht start={blatt} zu={() => setBlatt(null)} />}</Suspense>{satz && <Nachsprechen z={satz} zu={() => setSatz(null)} />}
    {neu && <div className="update" role="status">Eine neue Version ist bereit. <button onClick={() => neu.postMessage('weiter')}>Neu laden</button></div>}{korr !== null && <Korrektur zusammenhang={korr} zu={() => setKorr(null)} />}<Meldung /></>;
}
