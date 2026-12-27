import { useZeichnen } from '../kern/geraet';
import { SHODO } from '../inhalt/shodo';
import { useStand } from '../kern/speicher';
import { Artikelkarte } from '../ui/Artikel';
import { Balken, Ja } from '../ui/teile';
import type { Ablauf } from '../App';
export function Shodo({ uebe, schreibe, drucke }: Ablauf) {
  const zn = useZeichnen(), s = useStand(), n = SHODO.filter(a => s.kurse[a.id]).length;
  return <div className="stapel weit"><p>書道, der Weg des Schreibens, in acht Lektionen. Jede endet mit einer Übung. {zn ? 'Schreibe sie zuerst hier und dann mit echter Tusche.' : 'Lies hier in Ruhe. Zum Üben nimmst du das iPad oder echte Tusche.'}</p><div><p>{n} von {SHODO.length} gelernt</p><Balken w={n / SHODO.length} t="Shodō-Kurs" /></div><div className="kultur">{SHODO.map(a => <Artikelkarte key={a.id} a={a} uebe={uebe} extra={<>{zn && a.ueb.map(z => <button key={z} onClick={() => schreibe(z)}>Übe <Ja>{z}</Ja></button>)}<button onClick={() => drucke({ art: 'kalli', inhalt: 'kalli' })}>Vorlagen drucken</button></>} />)}</div></div>;
}
