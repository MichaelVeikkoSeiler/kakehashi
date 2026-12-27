import { lazy, Suspense, useEffect, useState } from 'react';
import type { Aufgabe, QuizArt } from './kern/aufgaben';
import { kulturFrage, quiz } from './kern/aufgaben';
import { ART, KANJIGRUPPEN, THEMEN, auswahl } from './kern/karten';
import { mische } from './kern/lernsystem';
import { holeStand, stelle, useStand } from './kern/speicher';
import { KULTUR } from './inhalt/kultur';
import { Blatt, Icon, Meldung, Waehler, melde } from './ui/teile';
import { Sitzung } from './ui/Sitzung';
import { Start } from './seiten/Start';
import { Schrift } from './seiten/Schrift';
import { Sprache } from './seiten/Sprache';
import { Atelier } from './seiten/Atelier';
import { Japan } from './seiten/Japan';
import { Einstellungen } from './seiten/Einstellungen';
import { Drucken, VOREIN, type Druck } from './seiten/Drucken';

const Schreibansicht = lazy(() => import('./atelier/Schreibansicht'));

export interface Ablauf { uebe: (titel: string, a: Aufgabe[], anlegen?: boolean) => void; schreibe: (z: string) => void; quizze: () => void; drucke: (d: Partial<Druck>) => void }
const NAV = [['start', 'Start'], ['schrift', 'Schrift'], ['sprache', 'Sprache'], ['atelier', 'Atelier'], ['japan', 'Japan'], ['drucken', 'Drucken'], ['einstellungen', 'Einstellungen']];
const ort = () => { const h = location.hash.slice(1); return NAV.some(n => n[0] === h) ? h : 'start'; };
const gewaehlt = { i: 'h:*', a: 'gemischt', n: '10' };
function Quizwahl({ zu, uebe }: { zu: () => void; uebe: Ablauf['uebe'] }) {
  const [w, setW] = useState(gewaehlt); const los = () => { Object.assign(gewaehlt, w); const n = +w.n; if (w.i === 'kultur') { uebe('Kulturwissen', mische(KULTUR.flatMap(k => k.q)).slice(0, n).map(kulturFrage)); return; }
    const a = quiz(w.i === 'gelernt' ? Object.keys(holeStand().karten).map(x => ART[x]).filter(Boolean) : auswahl(w.i), w.a as QuizArt, n); if (!a.length) { melde('Für diese Auswahl gibt es keine Aufgaben.'); return; } uebe('Quiz', a, false); };
  return <Blatt name="Quiz" zu={zu} kopf={<h2>Quiz</h2>}><form className="stapel breit" onSubmit={e => { e.preventDefault(); los(); }}><label>Inhalt<Waehler value={w.i} onChange={e => setW({ ...w, i: e.target.value })} opt={[['Zeichen', [['h:*', 'Hiragana, Grundzeichen'], ['h+', 'Hiragana, alle'], ['k:*', 'Katakana, Grundzeichen'], ['k+', 'Katakana, alle'], ['j+', 'Kanji, alle'], ...KANJIGRUPPEN.map(g => ['j:' + g, 'Kanji: ' + g] as [string, string])]], ['Wörter', [['w:Alle', 'Alle Wörter'], ...THEMEN.map(t => ['w:' + t, t] as [string, string])]], ['Anderes', [['gelernt', 'Nur Gelerntes'], ['kultur', 'Kulturwissen']]]]} /></label>
    <label>Aufgabe<Waehler value={w.a} onChange={e => setW({ ...w, a: e.target.value })} opt={[['gemischt', 'Gemischt'], ['lesen', 'Japanisch zu Deutsch'], ['finden', 'Deutsch zu Japanisch'], ['hoeren', 'Hören'], ['tippen', 'Umschrift tippen'], ['karten', 'Lernkarten umdrehen'], ['schreiben', 'Von Hand schreiben']]} /></label><label>Anzahl<Waehler value={w.n} onChange={e => setW({ ...w, n: e.target.value })} opt={[['10', '10'], ['20', '20'], ['40', '40']]} /></label><button className="haupt">Starten</button></form></Blatt>;
}
export default function App() {
  const { ein } = useStand(), [seite, setSeite] = useState(ort), [sitz, setSitz] = useState<{ titel: string; a: Aufgabe[]; anlegen: boolean; n: number } | null>(null), [blatt, setBlatt] = useState<string | null>(null), [qz, setQz] = useState(false), [neu, setNeu] = useState<ServiceWorker | null>(null);
  useEffect(() => { const h = () => { setSeite(ort()); scrollTo(0, 0); }, n = (e: Event) => setNeu((e as CustomEvent).detail); addEventListener('hashchange', h); addEventListener('neueversion', n); return () => { removeEventListener('hashchange', h); removeEventListener('neueversion', n); }; }, []);
  useEffect(() => { const d = document.documentElement; if (ein.thema === 'auto') { if (d.dataset.von === 'app') { delete d.dataset.theme; delete d.dataset.von; } } else { d.dataset.theme = ein.thema === 'hell' ? 'light' : 'dark'; d.dataset.von = 'app'; } }, [ein.thema]);
  const ab: Ablauf = { uebe: (titel, a, anlegen = true) => { if (!a.length) { melde('Hier gibt es gerade nichts zu üben.'); return; } setQz(false); setSitz({ titel, a, anlegen, n: Date.now() }); }, schreibe: setBlatt, quizze: () => setQz(true), drucke: d => { stelle({ druck: { ...VOREIN, ...holeStand().ein.druck, ...d } }); location.hash = 'drucken'; } };
  const link = ([h, t]: string[]) => <a key={h} href={'#' + h} aria-current={seite === h ? 'page' : undefined} className={h === 'drucken' || h === 'einstellungen' ? 'neben' : ''}><Icon n={h} /><span>{t}</span></a>;
  return <><header className="kopf"><a className="logo" href="#start"><span lang="ja">架け橋</span> Kakehashi</a><nav aria-label="Weitere">{NAV.slice(5).map(link)}</nav></header><nav className="leiste" aria-label="Bereiche"><a className="logo" href="#start"><span lang="ja">架け橋</span> Kakehashi</a>{NAV.map(link)}</nav>
    <main><Suspense fallback={<p className="band">Lädt …</p>}>{seite === 'schrift' ? <Schrift {...ab} /> : seite === 'sprache' ? <Sprache {...ab} /> : seite === 'atelier' ? <Atelier {...ab} /> : seite === 'japan' ? <Japan {...ab} /> : seite === 'drucken' ? <Drucken /> : seite === 'einstellungen' ? <Einstellungen /> : <Start {...ab} />}</Suspense></main>
    {qz && <Quizwahl zu={() => setQz(false)} uebe={ab.uebe} />}{sitz && <Sitzung key={sitz.n} titel={sitz.titel} aufgaben={sitz.a} anlegen={sitz.anlegen} zu={() => setSitz(null)} />}<Suspense fallback={null}>{blatt !== null && <Schreibansicht start={blatt} zu={() => setBlatt(null)} />}</Suspense>
    {neu && <div className="update" role="status">Eine neue Version ist bereit. <button onClick={() => neu.postMessage('weiter')}>Neu laden</button></div>}<Meldung /></>;
}
