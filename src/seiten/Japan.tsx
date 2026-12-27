import { KULTUR } from '../inhalt/kultur';
import { kulturFrage } from '../kern/aufgaben';
import { mische } from '../kern/lernsystem';
import { Themenbereich } from '../ui/Artikel';
import { Archiv } from './Archiv';
import { Eisenbahn } from './Eisenbahn';
import { Karte } from './Karte';
import { Geschichte } from './Geschichte';
import { Reiter } from '../ui/teile';
import type { Ablauf } from '../App';

export const T_JAPAN = [['kultur', '和', 'Kultur'], ['geschichte', '史', 'Geschichte'], ['bahn', '鉄', 'Eisenbahn'], ['karte', '図', 'Karte'], ['archiv', '済', 'Archiv']];
export function Japan(ab: Ablauf & { teil: string }) {
  const { uebe, teil } = ab;
  return <><section className="band stapel"><h1>Japan entdecken</h1><Reiter seite="japan" teile={T_JAPAN} jetzt={teil} />{teil === 'geschichte' ? <Geschichte {...ab} /> : teil === 'bahn' ? <Eisenbahn {...ab} /> : teil === 'archiv' ? <Archiv {...ab} /> : teil === 'karte' ? <Karte /> : <><div><button className="haupt" onClick={() => uebe('Kulturwissen', mische(KULTUR.flatMap(a => a.q)).slice(0, 10).map(kulturFrage))}>Quer durch alle Themen</button></div><Themenbereich b="kultur" uebe={uebe} /></>}</section>
    <section className="band"><p className="leise">Strichdaten: <a href="https://kanjivg.tagaini.net">KanjiVG</a> von Ulrich Apel, CC BY-SA 3.0. Lesungen: kanji-data, auf Basis von KANJIDIC (EDRDG). Schriften: Klee One, Yuji Syuku, Spectral und Hanken Grotesk, SIL OFL. Karte: svg-maps, CC BY 4.0. Bahnhöfe und Strecken: station_database von Seo-4d696b75, CC BY-SA 4.0. Tonspuren: Open JTalk mit der Stimme «Mei», MMDAgent Project Team am Nagoya Institute of Technology, CC BY 3.0.</p></section></>;
}
