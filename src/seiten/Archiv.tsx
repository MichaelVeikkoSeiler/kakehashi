import { useState } from 'react';
import { kulturFrage } from '../kern/aufgaben';
import { mische } from '../kern/lernsystem';
import { setzeThema, useStand } from '../kern/speicher';
import { archiv, BEREICHE } from '../kern/themen';
import type { Bereich, Thema } from '../kern/typen';
import { Artikelkarte } from '../ui/Artikel';
import { Blatt, Ja } from '../ui/teile';
import type { Ablauf } from '../App';

/** Alles Abgeschlossene, nach Monaten. Nachlesen, auffrischen, bei eigenen Themen auch löschen. */
export function Archiv({ uebe }: Ablauf) {
  const s = useStand(), [f, setF] = useState<Bereich | 'alle'>('alle'), [id, setId] = useState<string | null>(null), [weg, setWeg] = useState(false), alle = archiv(s), z = alle.filter(x => f === 'alle' || x.b === f), auf = alle.find(x => x.a.id === id), mo = (t: number) => new Date(t).toLocaleDateString('de-CH', { month: 'long', year: 'numeric' }), monate = [...new Set(z.map(x => mo(x.t)))];
  if (!alle.length) return <p>Noch leer. Lies ein Thema und beantworte die drei Fragen, dann erscheint es hier mit Datum.</p>;
  return <div className="stapel"><p>{alle.length} {alle.length === 1 ? 'Thema' : 'Themen'} abgeschlossen. Tippe eines an, um es nochmals zu lesen.</p><div className="reihe"><button aria-pressed={f === 'alle'} onClick={() => setF('alle')}>Alle</button>{(Object.keys(BEREICHE) as Bereich[]).map(b => <button key={b} aria-pressed={f === b} onClick={() => setF(b)}>{BEREICHE[b]}</button>)}<button className="haupt" disabled={!z.length} onClick={() => uebe('Auffrischen', mische(z.flatMap(x => x.a.q)).slice(0, 10).map(kulturFrage))}>Auffrischen</button></div>
    {monate.map(m => <section key={m}><h2>{m}</h2><ul className="archiv">{z.filter(x => mo(x.t) === m).map(x => <li key={x.a.id}><button onClick={() => { setWeg(false); setId(x.a.id); }}><Ja>{x.a.j}</Ja><b>{x.a.t}</b><span className="leise">{BEREICHE[x.b]}, {new Date(x.t).toLocaleDateString('de-CH')}</span></button></li>)}</ul></section>)}{!z.length && <p>In diesem Bereich ist noch nichts abgeschlossen.</p>}
    {auf && <Blatt name={auf.a.t} zu={() => setId(null)} kopf={<h2>{BEREICHE[auf.b]}</h2>}><div className="kultur einzeln"><Artikelkarte a={auf.a} uebe={uebe} extra={(auf.a as Thema).links && (weg ? <><button className="haupt" onClick={() => { setzeThema({ ...(auf.a as Thema), weg: true }); setId(null); }}>Endgültig löschen</button><button onClick={() => setWeg(false)}>Behalten</button></> : <button onClick={() => setWeg(true)}>Löschen</button>)} /></div></Blatt>}</div>;
}
