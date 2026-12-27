import { GRAMMATIK } from '../inhalt/grammatik';
import { kulturFrage } from '../kern/aufgaben';
import { mische } from '../kern/lernsystem';
import { lerne, useStand } from '../kern/speicher';
import { roma } from '../kern/umschrift';
import { Balken, Icon, Ja, Ton } from '../ui/teile';
import type { Ablauf } from '../App';

export function Grammatik({ uebe, sprich }: Ablauf) {
  const s = useStand(), da = GRAMMATIK.filter(g => s.kurse['gr-' + g.id]), naechst = GRAMMATIK.findIndex(g => !s.kurse['gr-' + g.id]);
  return <div className="stapel"><p>Vierzehn kurze Kapitel vom ersten Satz bis zum kleinen Gespräch. Lies, höre die Beispiele und beantworte die Fragen.</p><div><p>{da.length} von {GRAMMATIK.length} Kapiteln gelernt</p><Balken w={da.length / GRAMMATIK.length} t="Grammatik" /></div>{da.length > 1 && <div><button className="haupt" onClick={() => uebe('Grundlagen auffrischen', mische(da.flatMap(g => g.q)).slice(0, 10).map(kulturFrage))}>Grundlagen auffrischen</button></div>}
    <div>{GRAMMATIK.map((g, i) => <details key={g.id} open={i === naechst}><summary><Ja k="zz">{g.j}</Ja><h3>{g.t}</h3>{s.kurse['gr-' + g.id] ? <span className="leise">gelernt</span> : null}</summary><div className="stapel">{g.p.map(p => <p key={p}>{p}</p>)}{g.b.length > 0 && <ul className="liste">{g.b.map(b => <li key={b[0]}><div className="w ein"><Ja>{b[1].replace(/ /g, '')}</Ja><span className="leise">{roma(b[0])}</span><span>{b[2]}</span></div><Ton t={b[1]} /><button className="icon" onClick={() => sprich({ l: b[0], k: b[1], de: b[2] })} aria-label="Nachsprechen"><Icon n="mikro" /></button></li>)}</ul>}<div><button className="haupt" onClick={() => uebe(g.t, g.q.map(kulturFrage), true, () => lerne('gr-' + g.id))}>Fragen beantworten</button></div></div></details>)}</div></div>;
}
