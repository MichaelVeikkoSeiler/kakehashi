import { useEffect, useRef, useState } from 'react';
import { EPOCHEN, GESCHICHTE } from '../inhalt/geschichte';
import { mische } from '../kern/lernsystem';
import type { Aufgabe } from '../kern/aufgaben';
import { kulturFrage } from '../kern/aufgaben';
import { Artikelkarte, Quellen } from '../ui/Artikel';
import { Ja } from '../ui/teile';
import type { Ablauf } from '../App';

const jahr = (n: number) => n > 9000 ? 'heute' : n < -1000 ? `um ${-n} v. Chr.` : n < 0 ? `um ${-n} v. Chr.` : n < 500 ? `um ${n}` : String(n);
export function Geschichte({ uebe }: Ablauf) {
  const [i, setI] = useState(5), e = EPOCHEN[i], r = useRef<HTMLDivElement>(null);
  useEffect(() => { const b = r.current?.children[i] as HTMLElement | undefined; if (b && r.current) r.current.scrollTo({ left: b.offsetLeft - r.current.clientWidth / 2 + b.clientWidth / 2 }); }, [i]);
  const fragen = (): Aufgabe[] => mische(EPOCHEN.slice(2)).slice(0, 8).map(x => { const f = mische(EPOCHEN.filter(y => y !== x)).slice(0, 2); return kulturFrage([`Welche Epoche ist das? ${x[4]}`, ...[x, ...f].map(y => `${y[0]} (${y[1]})`)]); });
  return <div className="stapel weit"><section className="stapel"><h2>Fünfzehn Epochen</h2><div className="zeit" ref={r} role="tablist" aria-label="Epochen">{EPOCHEN.map((x, k) => <button key={x[0]} role="tab" aria-selected={k === i} onClick={() => setI(k)} style={{ width: 74 + Math.min(150, Math.max(0, (Math.min(2026, x[3]) - Math.max(0, x[2])) * .32)) }}><Ja>{x[1]}</Ja>{x[0]}<span className="klein">{jahr(x[2])}</span></button>)}</div>
    <div className="epoche" role="tabpanel"><Ja>{e[1]}</Ja><div><h3>{e[0]}: {e[4]}</h3><p className="leise">{jahr(e[2])} bis {jahr(e[3])}</p><p>{e[5]}</p></div></div><p className="leise">Die Grenzen sind Konventionen. Vor allem bei den frühen Epochen nennen Fachleute verschiedene Jahre.</p><div className="reihe"><button disabled={!i} onClick={() => setI(i - 1)}>Früher</button><button disabled={i === EPOCHEN.length - 1} onClick={() => setI(i + 1)}>Später</button><button className="haupt" onClick={() => uebe('Epochen', fragen())}>Epochen-Quiz</button></div><Quellen q={['nabunken', 'guide-gesch', 'afe']} /></section>
    <div className="kultur">{GESCHICHTE.map(a => <Artikelkarte key={a.id} a={a} uebe={uebe} />)}</div></div>;
}
