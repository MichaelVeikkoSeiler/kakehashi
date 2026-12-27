import { useZeichnen } from '../kern/geraet';
import { useEffect, useMemo, useState } from 'react';
import { basis } from '../kern/plattform';
import { hira, roma } from '../kern/umschrift';
import { Schreibfeld } from '../ui/Schreibfeld';
import { Blatt, Ja } from '../ui/teile';
import { zaehle } from '../kern/speicher';
import type { Ablauf } from '../App';
type Z = [string, number, number | null, string, string, string, string, string];
let alles: Promise<Z[]> | null = null; const lade = () => alles ??= fetch(basis('data/lexikon.json')).then(r => r.json()).catch(e => { alles = null; throw e; });
export function Lexikon({ schreibe, drucke }: Ablauf) {
  const zn = useZeichnen(), [d, setD] = useState<Z[] | null | false>(null), [q, setQ] = useState(''), [stufe, setStufe] = useState(1), [n, setN] = useState(120), [z, setZ] = useState<Z | null>(null);
  useEffect(() => { lade().then(setD).catch(() => setD(false)); }, []);
  const l = useMemo(() => { if (!d) return []; const s = q.trim().toLowerCase(); if (!s) return d.filter(x => (x[2] ?? 8) === stufe); const h = hira(s), zahl = /^\d+$/.test(s) ? +s : 0; return d.filter(x => s.includes(x[0]) || x[6].includes(s) || (zahl && x[1] === zahl) || [...x[3].split('、').map(hira), ...x[4].split('、').map(y => y.replace(/[.\-]/g, ''))].some(y => y && (y === h || roma(y) === s)) || (s.length > 2 && x[5].toLowerCase().split(/[, ]+/).some(y => y.startsWith(s)))); }, [d, q, stufe]);
  const les = (t: string) => t.split('、').filter(Boolean).slice(0, 6).map(x => x.replace('.', '·')).join('、');
  return <div className="stapel"><p>Alle 2136 Jōyō-Kanji mit Lesungen, Strichzahl und Bestandteilen. Die deutschen Bedeutungen sind Kurzfassungen, von Claude übersetzt.</p><label>Suchen<input type="search" value={q} onChange={e => { setQ(e.target.value); setN(120); }} placeholder="Kanji, Lesung, Bestandteil, Strichzahl oder Deutsch" /></label>
    {!q && <div className="reihe" role="group" aria-label="Schulstufe">{[1, 2, 3, 4, 5, 6, 8].map(x => <button key={x} aria-pressed={stufe === x} onClick={() => { setStufe(x); setN(120); }}>{x === 8 ? 'Oberstufe' : `${x}. Klasse`}</button>)}</div>}
    {d === false ? <p>Das Lexikon konnte nicht geladen werden.</p> : !d ? <p>Lädt …</p> : <><p className="leise">{l.length} Kanji</p><div className="kanji">{l.slice(0, n).map(x => <button key={x[0]} onClick={() => setZ(x)}><Ja>{x[0]}</Ja>{x[5].split(',')[0]}</button>)}</div>{l.length > n && <div><button onClick={() => setN(n + 240)}>Mehr zeigen</button></div>}</>}
    {z && <Blatt name={'Kanji ' + z[0]} zu={() => setZ(null)} kopf={<h2><Ja>{z[0]}</Ja> {z[5]}</h2>}><Schreibfeld key={z[0]} z={z[0]} modus="zeig" fertig={zaehle} /><dl className="daten"><dt>On’yomi</dt><dd><Ja>{les(z[3]) || '–'}</Ja></dd><dt>Kun’yomi</dt><dd><Ja>{les(z[4]) || '–'}</Ja></dd><dt>Striche</dt><dd>{z[1]}</dd><dt>Bestandteile</dt><dd>{[...z[6]].length ? [...z[6]].map((x, i) => <button key={i} className="teil" onClick={() => { const y = d && d.find(k => k[0] === x); if (y) setZ(y); else { setQ(x); setZ(null); } }}><Ja>{x}</Ja></button>) : 'nicht weiter zerlegt'}</dd>{z[7] && <><dt>Radikal</dt><dd><Ja>{z[7]}</Ja></dd></>}</dl><div className="reihe mitte">{zn && <button onClick={() => { const x = z[0]; setZ(null); schreibe(x); }}>Im Atelier</button>}<button onClick={() => { const x = z[0]; setZ(null); drucke({ art: 'zeichen', inhalt: 'text', text: x }); }}>A4-Blatt</button></div></Blatt>}</div>;
}
