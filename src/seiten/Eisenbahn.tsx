import { BAHNJAHRE, DURCHSAGEN, SHINKANSEN } from '../inhalt/eisenbahn';
import { bahnsteig } from '../kern/effekte';
import { lektion } from '../kern/aufgaben';
import { auswahl } from '../kern/karten';
import { useZeichnen } from '../kern/geraet';
import { useStand } from '../kern/speicher';
import { roma } from '../kern/umschrift';
import { Linien } from './Linien';
import { Quellen, Themenbereich } from '../ui/Artikel';
import { Icon, Ja, melde, Ton, vorlesen } from '../ui/teile';
import type { Ablauf } from '../App';

export function Eisenbahn(ab: Ablauf) {
  const zn = useZeichnen(), s = useStand(), ws = auswahl('w:Eisenbahn'), max = Math.max(...SHINKANSEN.map(x => x[3]));
  return <div className="stapel weit"><div className="reihe"><button className="haupt" onClick={() => ab.uebe('Wörter der Eisenbahn', lektion(ws, s, zn))}>Fachwörter lernen</button><button onClick={() => ab.drucke({ art: 'karten', inhalt: 'w:Eisenbahn' })}>Lernkarten drucken</button><span className="leise">{ws.filter(w => s.karten[w.id]).length} von {ws.length} gelernt</span></div>
    <Linien />
    <section><h2>Längen im Vergleich</h2><p className="leise">Balken: Streckenlänge. Stand März 2025.</p><ul className="netz">{SHINKANSEN.map(([n, j, st, km, v, y]) => <li key={n}><div><b>{n}</b> <Ja>{j}</Ja><span className="leise"> ab {y}</span></div><div className="strecke" style={{ width: km / max * 100 + '%' }} /><div className="klein">{st}, {km.toLocaleString('de-CH')} km, bis {v} km/h</div></li>)}</ul><p>Geplant sind die Verlängerungen nach Sapporo und Shin-Ōsaka sowie die Magnetschwebebahn von Shinagawa nach Nagoya. Die Termine wurden mehrfach verschoben.</p><Quellen q={['nippon-netz', 'nippon-gesch']} /></section>
    <section><h2>150 Jahre auf Schienen</h2><ol className="jahre">{BAHNJAHRE.map(([y, t]) => <li key={y}><b>{y}</b><span>{t}</span></li>)}</ol><Quellen q={['gov-bahn', 'mlit', 'nippon-gesch', 'wiki-shink']} /></section>
    <section><h2>Durchsagen verstehen</h2><p>Typische Sätze, wie du sie am Bahnsteig und im Zug hörst. Der genaue Wortlaut unterscheidet sich je nach Bahn. Auf vielen Bahnsteigen erklingt vor der Abfahrt eine kurze Melodie, 発車メロディ (hassha merodī).</p><div className="reihe"><button onClick={() => { const d = bahnsteig(); if (d) setTimeout(() => vorlesen(DURCHSAGEN[0][1]), d); else melde('Die Klänge sind in den Einstellungen ausgeschaltet.'); }}><Icon n="ton" />Am Bahnsteig</button><span className="leise">Eigene Melodie, dann eine Durchsage</span></div><ul className="liste">{DURCHSAGEN.map(d => <li key={d[0]}><div className="w ein"><Ja>{d[1].replace(/ /g, '')}</Ja><span className="leise">{roma(d[0])}</span><span>{d[2]}</span></div><Ton t={d[1]} /><button className="icon" onClick={() => ab.sprich({ l: d[0], k: d[1], de: d[2] })} aria-label="Nachsprechen"><Icon n="mikro" /></button></li>)}</ul></section>
    <Themenbereich b="bahn" uebe={ab.uebe} /></div>;
}
