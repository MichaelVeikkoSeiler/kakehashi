import { useZeichnen } from '../kern/geraet';
import { KALLI } from '../inhalt/vorlagen';
import { ART } from '../kern/karten';
import { useStand } from '../kern/speicher';
import { Scan } from '../atelier/Scan';
import { Gartenklang, Icon, Ja, Reiter } from '../ui/teile';
import { Shodo } from './Shodo';
import { Werke } from './Werke';
import type { Ablauf } from '../App';

const T = [['schreiben', '書', 'Schreiben'], ['scan', '写', 'Scannen'], ['werke', '蔵', 'Werke'], ['shodo', '道', 'Shodō']];
/** Am Laptop fällt «Schreiben» weg, die Werke stehen zuvorderst. */
export const teileAtelier = (zeichnen: boolean) => zeichnen ? T : [T[2], T[1], T[3]];
export function Atelier(ab: Ablauf & { teil: string }) {
  const zn = useZeichnen(), { ein } = useStand(), { teil, schreibe, drucke } = ab;
  return <section className="band stapel"><h1>Kreativatelier</h1><Reiter seite="atelier" teile={teileAtelier(zn)} jetzt={teil} />{teil === 'scan' ? <Scan fertig={() => { location.hash = 'atelier-werke'; }} /> : teil === 'werke' ? <Werke {...ab} /> : teil === 'shodo' ? <Shodo {...ab} /> : <div className="stapel weit"><div className="stapel"><p>Schreibe mit Apple Pencil, S Pen, Finger oder Maus. Mit Druck wird der Pinsel breiter, schnell gezogen wird er trocken.{ein.nurStift ? ' Gerade schreibt nur der Stift, deine Hand darf aufliegen.' : ''}</p><div className="reihe"><button className="haupt" onClick={() => schreibe('')}><Icon n="atelier" />Leeres Blatt</button><button onClick={() => drucke({ art: 'kalli', inhalt: 'kalli' })}>Vorlagen auf Papier</button><button onClick={() => drucke({ art: 'kontrolle', inhalt: 'monat' })}>Kontrollblatt</button><Gartenklang /></div></div>
    <section className="stapel"><h2>Mit Vorlage schreiben</h2><div className="vorlagen">{KALLI.map(z => <button key={z} onClick={() => schreibe(z)}><Ja>{z}</Ja>{ART['j:' + z]?.de.split(',')[0]}</button>)}</div><p className="leise">Jedes andere Zeichen gibst du im Blatt unter «Mehr» ein: alle Kana und die 2136 Jōyō-Kanji.</p></section></div>}</section>;
}
