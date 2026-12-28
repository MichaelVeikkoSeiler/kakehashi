import { useState } from 'react';
import { aussage, BEUGUNG, deutsch, FORMEN, geht, PERSONEN, VERBEN, VGRUPPEN, type Form, type Verb } from '../inhalt/verben';
import { lektion, verbFragen } from '../kern/aufgaben';
import { useZeichnen } from '../kern/geraet';
import { auswahl } from '../kern/karten';
import { useStand } from '../kern/speicher';
import { roma } from '../kern/umschrift';
import { Icon, Ja, Schalter, vorlesenFolge } from '../ui/teile';
import type { Ablauf } from '../App';

/** Verbenliste: Person und Zeitform wählen, alle Sätze passen sich an. */
export function Verben({ uebe, drucke, sprich }: Ablauf) {
  const s = useStand(), zn = useZeichnen(), [pi, setPi] = useState(0), [f, setF] = useState<Form>(0), [ohne, setOhne] = useState(false), p = PERSONEN[pi], ks = auswahl('w:Verben'), d = ks.filter(k => s.karten[k.id]).length;
  const teile = (v: Verb, q = p) => { const k = aussage(v, f)[1]; return ohne ? [k] : [q.k + 'は', k]; };
  const satz = (v: Verb, q = p) => { const [l, k] = aussage(v, f); return <><Ja k="vsatz">{!ohne && <i>{q.k}は</i>}{k.replace(/ /g, '')}</Ja><span className="leise"><Ja>{(ohne ? '' : q.l + 'は ') + l}</Ja></span>{s.ein.umschrift && <span className="leise">{roma((ohne ? '' : q.l + ' は ') + l)}</span>}</>; };
  return <div className="stapel"><p>Das japanische Verb bleibt für alle Personen gleich. Du wechselst nur das Wort davor, und meist lässt man es ganz weg.</p>
    <div className="vwahl"><div><h3>Wer?</h3><div className="reihe" role="group" aria-label="Person">{PERSONEN.map((x, i) => <button key={x.k} aria-pressed={pi === i} onClick={() => setPi(i)}><Ja>{x.k}</Ja> {x.name}</button>)}</div><p className="leise">{p.hinweis}</p></div>
      <div><h3>Wann?</h3><div className="reihe" role="group" aria-label="Zeitform">{FORMEN.map((x, i) => <button key={x} aria-pressed={f === i} onClick={() => setF(i as Form)}>{x}</button>)}</div><p className="leise">Die Gegenwart gilt auch für die Zukunft.</p></div></div>
    <Schalter an={ohne} setze={setOhne}>Person weglassen, wie im Alltag üblich</Schalter>
    <div className="reihe"><button className="haupt" onClick={() => uebe('Verben', lektion(ks, s, zn))}>{d < ks.length ? 'Fünf neue lernen' : 'Verben üben'}</button><button onClick={() => uebe(`Verben, ${FORMEN[f]}`, verbFragen(VERBEN, PERSONEN, [f], 10))}>{FORMEN[f]} abfragen</button><button onClick={() => uebe('Verben gemischt', verbFragen(VERBEN, PERSONEN, [0, 1, 2, 3], 12))}>Alles gemischt</button><button onClick={() => drucke({ art: 'karten', inhalt: 'w:Verben' })}>Lernkarten drucken</button><span className="leise">{d} von {ks.length} gelernt</span></div>
    {VGRUPPEN.map(g => <section key={g}><h2>{g}</h2><ul className="verben">{VERBEN.filter(v => v.g === g).map(v => { const ok = geht(v, p); return <li key={v.id}><div className="vkopf"><div className="vsinn"><b>{v.inf}</b>{ok ? <span>{deutsch(v, p, f)}</span> : <span className="leise">Nur für «ich» und «wir» üblich</span>}</div>{ok && <><div className="vja">{satz(v)}</div><div className="reihe vtat"><button className="icon" onClick={() => vorlesenFolge(teile(v))} aria-label={deutsch(v, p, f) + ' anhören'}><Icon n="ton" /></button><button className="icon" onClick={() => { const [l, k] = aussage(v, f); sprich({ l: ohne ? l : p.l + ' は ' + l, k: ohne ? k : p.k + ' は ' + k, de: deutsch(v, p, f) }); }} aria-label={deutsch(v, p, f) + ' nachsprechen'}><Icon n="mikro" /></button></div></>}</div>
      <details><summary>Alle Personen und Formen</summary><div className="stapel">{v.tipp && <p>{v.tipp}</p>}<p className="leise">Im Wörterbuch: <Ja>{v.wk}</Ja>{v.wk !== v.wl && <> <Ja>{v.wl}</Ja></>} ({roma(v.wl)}), {BEUGUNG[v.b]}</p><ul className="vtafel">{PERSONEN.filter(q => geht(v, q)).map(q => <li key={q.k}><button className="mini" onClick={() => vorlesenFolge([q.k + 'は', aussage(v, f)[1]])} aria-label={deutsch(v, q, f) + ' anhören'}><Icon n="ton" /></button><Ja><i>{q.k}は</i>{aussage(v, f)[1].replace(/ /g, '')}</Ja><span>{deutsch(v, q, f)}</span></li>)}</ul><ul className="vtafel">{FORMEN.map((x, i) => <li key={x}><button className="mini" onClick={() => vorlesenFolge([aussage(v, i as Form)[1]])} aria-label={x + ' anhören'}><Icon n="ton" /></button><Ja>{aussage(v, i as Form)[1].replace(/ /g, '')}</Ja><span>{x}</span></li>)}</ul></div></details></li>; })}</ul></section>)}</div>;
}
