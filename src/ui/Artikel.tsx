import type { ReactNode } from 'react';
import { QUELLEN } from '../inhalt/quellen';
import type { Artikel } from '../inhalt/kultur';
import { kulturFrage, type Aufgabe } from '../kern/aufgaben';
import { lerne, useStand } from '../kern/speicher';
import { Ja } from './teile';

export const Quellen = ({ q }: { q?: string[] }) => q?.length ? <p className="quellen">Quellen: {q.map((k, i) => <span key={k}>{i > 0 && ', '}<a href={QUELLEN[k][1]} target="_blank" rel="noreferrer">{QUELLEN[k][0]}</a></span>)}</p> : null;
export function Artikelkarte({ a, uebe, extra }: { a: Artikel; uebe: (t: string, x: Aufgabe[], anlegen?: boolean, fertig?: () => void) => void; extra?: ReactNode }) {
  const s = useStand(); return <article id={a.id}><header><Ja>{a.j}</Ja><h2>{a.t}{s.kurse[a.id] ? <small>gelernt</small> : null}</h2></header>{a.p.map(p => <p key={p}>{p}</p>)}<p className="tipp">{a.tipp}</p><div className="reihe"><button onClick={() => uebe(a.t, a.q.map(kulturFrage), true, () => lerne(a.id))}>Drei Fragen dazu</button>{extra}</div><Quellen q={a.quellen} /></article>;
}
