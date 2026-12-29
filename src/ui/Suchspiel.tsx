/** Wörter suchen: Oben steht die Umschrift, im Feld tippt man die Zeichen an. Nach dem Fund steht die Bedeutung darunter, wie im Übungsheft. */
import { useState } from 'react';
import { auswahl } from '../kern/karten';
import { effekt } from '../kern/effekte';
import { zaehle } from '../kern/speicher';
import { KANA } from '../kern/umschrift';
import { SPALTEN, ZEILEN, laute, suchspiel } from '../kern/suche';
import { Balken, Blatt, Ja, vorlesen } from './teile';
const LAUT = Object.fromEntries(KANA.map(k => [k.z, k.ro]));
export function Suchspiel({ reihen, anzahl, zu }: { reihen: string[]; anzahl: number; zu: () => void }) {
  const neu = () => suchspiel(reihen, reihen.flatMap(r => auswahl('h:' + r)).map(k => k.ja), anzahl);
  const [felder, setFelder] = useState(neu), [f, setF] = useState(0), [i, setI] = useState(0), [hit, setHit] = useState<number[]>([]), [falsch, setFalsch] = useState(-1), [hilfe, setHilfe] = useState(0), [ohne, setOhne] = useState(0), [text, setText] = useState('');
  const alle = felder.flatMap(x => x.ziele), vorher = felder.slice(0, f).reduce((n, x) => n + x.ziele.length, 0), fertig = f >= felder.length, feld = felder[f], ziel = feld?.ziele[i], gefunden = feld?.ziele.slice(0, i) ?? [];
  const nochmal = () => { setFelder(neu()); setF(0); setI(0); setHit([]); setHilfe(0); setOhne(0); setText(''); setFalsch(-1); };
  const tippe = (n: number) => {
    if (!ziel || hit.includes(n)) return; const c = feld.zeichen[n];
    if (!ziel.felder.includes(n)) { setFalsch(n); effekt('falsch'); setText(`Das ist ${LAUT[c]}${[...ziel.wort.l].includes(c) ? ', aber daneben steht nicht das ganze Wort' : ''}.`); return; }
    const h = [...hit, n]; setFalsch(-1); setText(''); if (h.length < ziel.felder.length) { setHit(h); return; }
    effekt('richtig'); zaehle(); if (!hilfe) setOhne(ohne + 1); setText(`Gefunden: ${laute(ziel.wort.l).join('')} heisst «${ziel.wort.de}».`); setHit([]); setHilfe(0); setI(i + 1); if (i + 1 === feld.ziele.length && f + 1 === felder.length) effekt('fertig');
  };
  if (fertig) return <Blatt key="aus" name="Wörter suchen" zu={zu} kopf={<h2>{alle.length} Wörter gefunden</h2>}><div className="stapel breit"><p>{ohne === alle.length ? 'Alle ohne Hilfe. Stark!' : ohne ? `${ohne} davon ohne Hilfe.` : 'Beim nächsten Mal geht es schon leichter.'} Lies sie nochmals laut, Antippen spricht vor.</p><ul className="ueberblick woerter">{alle.map(({ wort: w }) => <li key={w.l}><button type="button" onClick={() => vorlesen(w.k)}><Ja>{w.l}</Ja><span>{w.de}<small>{laute(w.l).join('')}{w.k !== w.l && <> · <Ja>{w.k}</Ja></>}</small></span></button></li>)}</ul><div className="reihe schauknopf"><button type="button" onClick={zu}>Fertig</button><button type="button" className="haupt" onClick={nochmal}>Nochmal</button></div></div></Blatt>;
  return <Blatt key="spiel" name="Wörter suchen" zu={zu} kopf={<Balken w={(vorher + i) / alle.length} t="Fortschritt" />}><div className="suche">
    <p className="suchwort" aria-live="polite">{ziel ? <>Suche <b>{laute(ziel.wort.l).join(hilfe ? '-' : '')}</b></> : 'Alle Wörter in diesem Feld gefunden'}</p>
    <div className="suchfeld">{Array.from({ length: ZEILEN }, (_, z) => { const fund = gefunden.find(v => Math.floor(v.felder[0] / SPALTEN) === z); return <div key={z}>{feld.zeichen.slice(z * SPALTEN, (z + 1) * SPALTEN).map((c, s) => { const n = z * SPALTEN + s, da = !!fund?.felder.includes(n); return <button type="button" key={s} className={hit.includes(n) ? 'an' : da ? 'da' : n === falsch ? 'nein' : hilfe > 1 && ziel?.felder.includes(n) ? 'tipp' : undefined} onClick={() => tippe(n)}><Ja>{c}</Ja></button>; })}{fund && <small style={{ gridColumn: `${fund.felder[0] % SPALTEN + 1} / -1` }}>{fund.wort.de}</small>}</div>; })}</div>
    <p className="suchtext" role="status">{text || (ziel ? 'Tippe die Zeichen an. Jede Silbe ist ein Zeichen.' : '')}</p>
    {ziel ? <button type="button" disabled={hilfe > 1} onClick={() => setHilfe(hilfe + 1)}>{hilfe ? 'Zeig es mir' : 'In Silben zerlegen'}</button> : <button type="button" className="haupt" onClick={() => { setF(f + 1); setI(0); setText(''); }}>Weiter</button>}
  </div></Blatt>;
}
