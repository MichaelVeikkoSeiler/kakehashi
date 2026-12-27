import { useState, type ReactNode } from 'react';
import { QUELLEN } from '../inhalt/quellen';
import type { Artikel } from '../inhalt/kultur';
import { kulturFrage, type Aufgabe } from '../kern/aufgaben';
import { lerne, stelle, useStand } from '../kern/speicher';
import { alleThemen, BEREICHE, fuelleAuf, kannSchreiben, offene, schreibeThema, useSchreibt } from '../kern/themen';
import type { Bereich, Thema } from '../kern/typen';
import { Ja, Schalter } from './teile';

type Uebe = (t: string, x: Aufgabe[], anlegen?: boolean, fertig?: () => void) => void;
export const Quellen = ({ q }: { q?: string[] }) => q?.length ? <p className="quellen">Quellen: {q.map((k, i) => <span key={k}>{i > 0 && ', '}<a href={QUELLEN[k][1]} target="_blank" rel="noreferrer">{QUELLEN[k][0]}</a></span>)}</p> : null;
/** Quellen eines Themas, fest hinterlegt oder von Claude gefunden. */
export function Belege({ a }: { a: Artikel }) {
  const l = (a as Thema).links; return l ? <p className="quellen">Von Claude geschrieben am {new Date((a as Thema).zeit).toLocaleDateString('de-CH')}. Quellen: {l.map((x, i) => <span key={x.u}>{i > 0 && ', '}<a href={x.u} target="_blank" rel="noreferrer">{x.t}</a></span>)}</p> : <Quellen q={a.quellen} />;
}
export function Artikelkarte({ a, uebe, extra, nachher }: { a: Artikel; uebe: Uebe; extra?: ReactNode; nachher?: () => void }) {
  const s = useStand(); return <article id={a.id}><header><Ja>{a.j}</Ja><h2>{a.t}{s.kurse[a.id] ? <small>abgeschlossen</small> : null}</h2></header>{a.p.map(p => <p key={p}>{p}</p>)}<p className="tipp">{a.tipp}</p><div className="reihe"><button onClick={() => uebe(a.t, a.q.map(kulturFrage), true, () => { lerne(a.id); nachher?.(); })}>{s.kurse[a.id] ? 'Fragen wiederholen' : 'Drei Fragen, dann abschliessen'}</button>{extra}</div><Belege a={a} /></article>;
}
/** Offene Themen eines Bereichs. Abgeschlossene ziehen ins Archiv um, Claude schreibt neue nach. */
export function Themenbereich({ b, uebe }: { b: Bereich; uebe: Uebe }) {
  const s = useStand(), l = useSchreibt(), [w, setW] = useState(''), o = offene(s, b), fertig = alleThemen(s, b).length - o.length;
  return <div className="stapel weit">{o.length ? <div className="kultur">{o.map(a => <Artikelkarte key={a.id} a={a} uebe={uebe} nachher={() => fuelleAuf(b)} />)}</div> : <p>Alles abgeschlossen. {kannSchreiben ? 'Lass dir unten ein neues Thema schreiben.' : 'Im Archiv kannst du alles nochmals lesen.'}</p>}
    <section className="nachschub"><h2>Neue Themen</h2>{fertig > 0 && <p>{fertig} {fertig === 1 ? 'Thema ist' : 'Themen sind'} abgeschlossen und {fertig === 1 ? 'liegt' : 'liegen'} im <a href="#japan-archiv">Archiv</a>.</p>}
      {kannSchreiben && <><p>Claude recherchiert im Web und schreibt ein Lesestück mit Quellen und drei Fragen. Das zählt zu deinem Claude-Kontingent.</p><form className="reihe" onSubmit={e => { e.preventDefault(); schreibeThema(b, w.trim()).then(ok => { if (ok) setW(''); }); }}><input value={w} maxLength={120} onChange={e => setW(e.target.value)} placeholder="Wunsch, zum Beispiel: Moosgärten in Kyoto" aria-label="Wunschthema" style={{ flex: '1 1 240px' }} /><button className="haupt" disabled={!!l.bereich}>{l.bereich ? 'Schreibt …' : w.trim() ? 'Thema schreiben' : 'Überrasch mich'}</button></form><p role="status" className="leise">{l.bereich === b ? `Claude recherchiert ein neues Thema für ${BEREICHE[b]}. Das dauert etwas, du kannst weiterlesen.` : l.t}</p><Schalter an={s.ein.nachschub} setze={x => stelle({ nachschub: x })}>Nach einem Abschluss von selbst nachfüllen</Schalter></>}</section></div>;
}
