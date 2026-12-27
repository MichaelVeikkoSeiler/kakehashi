import { useEffect, useState } from 'react';
import { KULTUR } from '../inhalt/kultur';
import { REGIONEN } from '../inhalt/regionen';
import { kulturFrage } from '../kern/aufgaben';
import { mische } from '../kern/lernsystem';
import { basis } from '../kern/plattform';
import { roma } from '../kern/umschrift';
import { Artikelkarte } from '../ui/Artikel';
import { Eisenbahn } from './Eisenbahn';
import { Geschichte } from './Geschichte';
import { Ja, Reiter, Ton } from '../ui/teile';
import type { Ablauf } from '../App';

type Abfrage = { rest: number[]; ok: number[]; gut: number; fehl: number; t: string };
export const T_JAPAN = [['kultur', '和', 'Kultur'], ['geschichte', '史', 'Geschichte'], ['bahn', '鉄', 'Eisenbahn'], ['karte', '図', 'Karte']];
export function Japan(ab: Ablauf & { teil: string }) {
  const { uebe, teil } = ab;
  const [k, setK] = useState<{ vb: string; p: Record<string, string> } | null | false>(null), [reg, setReg] = useState(-1), [q, setQ] = useState<Abfrage | null>(null), r = REGIONEN[reg], ziel = q && REGIONEN[q.rest[0]];
  useEffect(() => { fetch(basis('data/karte.json')).then(x => x.json()).then(setK).catch(() => setK(false)); }, []);
  const tipp = (i: number) => { if (q?.rest.length) setQ(i === q.rest[0] ? { rest: q.rest.slice(1), ok: [...q.ok, i], gut: q.gut + (q.fehl ? 0 : 1), fehl: 0, t: 'Richtig.' } : { ...q, fehl: q.fehl + 1, t: `Das ist ${REGIONEN[i][0]}. Versuch es nochmals.` }); else { setQ(null); setReg(i); } };
  return <><section className="band stapel"><h1>Japan entdecken</h1><Reiter seite="japan" teile={T_JAPAN} jetzt={teil} />{teil === 'geschichte' ? <Geschichte {...ab} /> : teil === 'bahn' ? <Eisenbahn {...ab} /> : teil === 'karte' ? <div className="zwei"><div className="stapel"><h2>Acht Regionen</h2><div className="stapel" role="status">{q ? ziel ? <><p>Wo liegt</p><h2><Ja>{ziel[1]}</Ja> {ziel[0]}?</h2><p>{q.t}</p></> : <h2>{q.gut} von 8 auf Anhieb</h2> : r ? <><h3><Ja>{r[1]}</Ja> {r[0]}</h3><p><Ja>{r[2]}</Ja> <span className="leise">{roma(r[2])}</span></p><p>{r[4]}</p><div><Ton t={r[1]} /></div></> : <p>Tippe eine Region an.</p>}</div><div><button className="haupt" onClick={() => { setReg(-1); setQ(q ? null : { rest: mische(REGIONEN.map((_, i) => i)), ok: [], gut: 0, fehl: 0, t: '' }); }}>{q ? 'Abfrage beenden' : 'Frag mich ab'}</button></div></div>
      {k ? <svg className="karte" viewBox={k.vb} aria-label="Karte von Japan">{REGIONEN.map((x, i) => <g key={x[0]} tabIndex={0} role="button" aria-label={q ? 'Region ' + (i + 1) : x[0]} className={!q && reg === i ? 'an' : q?.ok.includes(i) ? 'ok' : ''} onClick={() => tipp(i)} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tipp(i); } }}>{x[3].split(' ').map(p => <path key={p} d={k.p[p]} />)}</g>)}</svg> : <p>{k === false ? 'Die Karte konnte nicht geladen werden.' : 'Karte wird geladen …'}</p>}</div> : <><div><button className="haupt" onClick={() => uebe('Kulturwissen', mische(KULTUR.flatMap(a => a.q)).slice(0, 10).map(kulturFrage))}>Quer durch alle Themen</button></div><div className="kultur">{KULTUR.map(a => <Artikelkarte key={a.id} a={a} uebe={uebe} />)}</div></>}</section>
    <section className="band"><p className="leise">Strichdaten: <a href="https://kanjivg.tagaini.net">KanjiVG</a> von Ulrich Apel, CC BY-SA 3.0. Lesungen: kanji-data, auf Basis von KANJIDIC (EDRDG). Schriften: Klee One, Yuji Syuku, Spectral und Hanken Grotesk, SIL OFL. Karte: svg-maps, CC BY 4.0. Tonspuren: Open JTalk mit der Stimme «Mei», MMDAgent Project Team am Nagoya Institute of Technology, CC BY 3.0.</p></section></>;
}
