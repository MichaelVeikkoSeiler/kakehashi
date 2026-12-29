import { GRAMMATIK, type Stueck } from '../inhalt/grammatik';
import { kulturFrage } from '../kern/aufgaben';
import { mische } from '../kern/lernsystem';
import { lerne, useStand } from '../kern/speicher';
import { roma } from '../kern/umschrift';
import { Balken, Icon, Ja, Ton } from '../ui/teile';
import type { Ablauf } from '../App';

/** Beispielsatz mit gefärbten Schriften und Furigana. */
const Schriftmix = ({ m }: { m: Stueck[] }) => <Ja k="mix">{m.map(([t, l, a], i) => <span key={i} className={a}>{l ? <ruby>{t}<rp>(</rp><rt>{l}</rt><rp>)</rp></ruby> : t}</span>)}。</Ja>;
const Schriftliste = ({ m }: { m: Stueck[] }) => <dl className="mixliste">{(['Kanji', 'Hiragana', 'Katakana'] as const).map(a => <div key={a}><dt className={a}>{a}</dt>{m.filter(x => x[2] === a).map(([t, , , u, d]) => <dd key={t}><Ja k={a}>{t}</Ja><span><b>{u}</b> {d}</span></dd>)}</div>)}</dl>;
export function Grammatik({ uebe, sprich }: Ablauf) {
  const s = useStand(), da = GRAMMATIK.filter(g => s.kurse['gr-' + g.id]), naechst = GRAMMATIK.findIndex(g => !s.kurse['gr-' + g.id]);
  return <div className="stapel"><p>Vierzehn kurze Kapitel vom ersten Satz bis zum kleinen Gespräch. Lies, höre die Beispiele und beantworte die Fragen.</p><div><p>{da.length} von {GRAMMATIK.length} Kapiteln gelernt</p><Balken w={da.length / GRAMMATIK.length} t="Grammatik" /></div>{da.length > 1 && <div><button className="haupt" onClick={() => uebe('Grundlagen auffrischen', mische(da.flatMap(g => g.q)).slice(0, 10).map(kulturFrage))}>Grundlagen auffrischen</button></div>}
    <div>{GRAMMATIK.map((g, i) => <details key={g.id} open={i === naechst}><summary><Ja k="zz">{g.j}</Ja><h3>{g.t}</h3>{s.kurse['gr-' + g.id] ? <span className="leise">gelernt</span> : null}</summary><div className="stapel">{g.p.map(p => <p key={p}>{p}</p>)}{g.b.length > 0 && <ul className="liste">{g.b.map((b, bi) => <li key={b[0]}><div className="w ein">{g.mix && !bi ? <Schriftmix m={g.mix} /> : <Ja>{b[1].replace(/ /g, '')}</Ja>}<span className="leise">{roma(b[0])}</span><span>{b[2]}</span></div><Ton t={b[1]} /><button className="icon" onClick={() => sprich({ l: b[0], k: b[1], de: b[2] })} aria-label="Nachsprechen"><Icon n="mikro" /></button></li>)}</ul>}{g.mix && <Schriftliste m={g.mix} />}<div><button className="haupt" onClick={() => uebe(g.t, g.q.map(kulturFrage), true, () => lerne('gr-' + g.id))}>Fragen beantworten</button></div></div></details>)}</div></div>;
}
