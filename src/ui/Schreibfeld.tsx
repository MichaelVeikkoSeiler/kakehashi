import { useEffect, useRef, useState } from 'react';
import { verbinde } from '../atelier/eingabe';
import { holeStand, stelle } from '../kern/speicher';
import { effekt } from '../kern/effekte';
import { useZeichnen } from '../kern/geraet';
import { useStriche } from '../kern/striche';
import { pfad, pruefeStrich, type Ort } from '../kern/strichpruefung';

import { fingerFrage } from './finger';

type Modus = 'zeig' | 'nach' | 'aus';
/** Übungsfeld mit Prüfung nach jedem Strich. fertig meldet die Zahl der Fehlversuche und ob auswendig geschrieben wurde. */
export function Schreibfeld({ z, fertig, modus: m0 = 'nach', fest }: { z: string; fertig?: (patzer: number, auswendig: boolean) => void; modus?: Modus; fest?: boolean }) {
  const zn = useZeichnen(), [daneben, setDaneben] = useState(''), S = useStriche(z), [m, setM] = useState<Modus>(m0), [i, setI] = useState(0), [fehl, setFehl] = useState(0), [hin, setHin] = useState(''), [lauf, setLauf] = useState(0);
  const feld = useRef<HTMLDivElement>(null), stift = useRef<SVGPathElement>(null), roh = useRef<Ort[] | null>(null), patzer = useRef(0);
  const j = useRef({ S, i, m, fehl, fertig }); j.current = { S, i, m, fehl, fertig };
  const neu = (x: Modus) => { setM(x); setDaneben(''); setI(0); setFehl(0); patzer.current = 0; setHin(''); setLauf(l => l + 1); };
  useEffect(() => { neu(m0); }, [z, m0]);
  useEffect(() => {
    if (!zn) return; const el = feld.current!; const mal = () => stift.current?.setAttribute('d', roh.current ? 'M' + roh.current.map(p => p.map(v => v.toFixed(1)).join(' ')).join('L') : 'M0 0'); const weg = () => { roh.current = null; mal(); };
    return verbinde(el, () => ({ nurStift: holeStand().ein.nurStift, neigung: false }), {
      beginn(p) { setDaneben(''); if (j.current.m === 'zeig') neu('nach'); roh.current = [[p[0] * 109, p[1] * 109]]; },
      weiter(p) { roh.current?.push([p[0] * 109, p[1] * 109]); mal(); }, abbruch: weg, stiftErkannt() { if (!holeStand().ein.nurStift) stelle({ nurStift: true }); }, fingerIgnoriert: fingerFrage,
      ende() {
        const r = roh.current; weg(); const { S, i, m, fertig } = j.current; if (!r || !S || i >= S.length || m === 'zeig') return; const u = pruefeStrich(r, S, i);
        if (u.ok) { setI(i + 1); setFehl(0); if (i + 1 === S.length) { setHin(patzer.current ? 'Geschafft. Noch einmal, dann sitzt es.' : 'Sauber geschrieben, jeder Strich stimmt.'); if (!fertig) effekt('richtig'); fertig?.(patzer.current, m === 'aus'); } else { effekt('strich'); setHin(''); } }
        else { effekt('falsch'); patzer.current++; setDaneben('M' + r.map(p => p.map(v => v.toFixed(1)).join(' ')).join('L')); setFehl(f => f + 1); setHin(u.t + '.'); }
      },
    });
  }, [zn]);
  const start = S && S[i]; const zeigVor = m === 'nach' || (m === 'aus' && fehl >= 2);
  return <div className="uebung"><div className={'feld' + (holeStand().ein.links ? ' links' : '') + (zn ? '' : ' nurschau')} ref={feld} aria-label={'Schreibfeld für ' + z}><svg viewBox="0 0 109 109"><path className="gitter" d="M54.5 0V109M0 54.5H109" />
    {S && m === 'zeig' && <g key={lauf} className="s-lauf bleibt">{S.map((s, k) => <path key={k} d={pfad(s)} pathLength={1} style={{ animationDelay: k * .75 + 's' }} />)}</g>}
    {S && m !== 'zeig' && <>{zeigVor && <g className="vor">{S.map((s, k) => k >= i && <path key={k} d={pfad(s)} />)}</g>}<g className="ich">{S.slice(0, i).map((s, k) => <path key={k} d={pfad(s)} />)}</g>{start && (m === 'nach' || fehl > 0) && <circle className="anfang" cx={start[0]} cy={start[1]} r="3" />}</>}
    {daneben && <path className="daneben" d={daneben} />}<path className="stift" ref={stift} d="M0 0" /></svg></div>
    <p className="hinweis" role="status">{S === null ? 'Für dieses Zeichen gibt es keine Strichdaten.' : !S ? 'Lädt …' : hin || (m === 'zeig' ? `${S.length} ${S.length === 1 ? 'Strich' : 'Striche'}` : i < S.length ? `Strich ${i + 1} von ${S.length}` : '')}</p>
    {!fest && !zn && <button type="button" onClick={() => neu('zeig')}>Nochmals vormachen</button>}{!fest && zn && <div className="reihe mitte">{([['zeig', 'Vormachen'], ['nach', 'Nachzeichnen'], ['aus', 'Auswendig']] as const).map(([k, t]) => <button type="button" key={k} aria-pressed={m === k} onClick={() => neu(k)}>{t}</button>)}</div>}</div>;
}
