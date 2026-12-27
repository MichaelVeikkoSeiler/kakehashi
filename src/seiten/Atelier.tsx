import { useState } from 'react';
import { KALLI } from '../inhalt/vorlagen';
import { ART } from '../kern/karten';
import { loescheWerk, sichereWerk, useWerke } from '../kern/speicher';
import { speichereDatei } from '../kern/plattform';
import type { Werk } from '../kern/typen';
import { alsPNG } from '../atelier/pinsel';
import { Blatt, Ja, melde } from '../ui/teile';
import { Bild } from './Start';
import type { Ablauf } from '../App';

export function Atelier({ schreibe, drucke }: Ablauf) {
  const werke = useWerke(), [id, setId] = useState<string | null>(null), [weg, setWeg] = useState(false), [nurZ, setNurZ] = useState(''), w = werke.find(x => x.id === id), zz = [...new Set(werke.map(x => x.zeichen).filter(Boolean))];
  const auf = (x: Werk) => { setWeg(false); setId(x.id); }, zeige = nurZ ? werke.filter(x => x.zeichen === nurZ) : werke;
  return <><section className="band stapel"><h1>Schreibatelier</h1><p>Schreibe mit Stift, Finger oder Maus. Mit Druck wird der Pinsel breiter, schnell gezogen wird er trocken.</p><div className="reihe"><button className="haupt" onClick={() => schreibe('')}>Leeres Blatt</button><button onClick={() => drucke({ art: 'kalli', inhalt: 'kalli' })}>Vorlagen auf Papier</button></div>
    <h2>Mit Vorlage schreiben</h2><div className="vorlagen">{KALLI.map(z => <button key={z} onClick={() => schreibe(z)}><Ja>{z}</Ja>{ART['j:' + z]?.de.split(',')[0]}</button>)}</div><p className="leise">Jedes andere Zeichen gibst du im Blatt unter «Mehr» ein: alle Kana und die 2136 Jōyō-Kanji.</p></section>
    <section className="band ton stapel"><h2>Deine Werke</h2>{werke.length ? <>{zz.length > 1 && <div className="reihe"><button aria-pressed={!nurZ} onClick={() => setNurZ('')}>Alle</button>{zz.map(z => <button key={z} aria-pressed={nurZ === z} onClick={() => setNurZ(z)}><Ja>{z}</Ja></button>)}</div>}<div className="galerie">{zeige.map(x => <button key={x.id} onClick={() => auf(x)}><Bild b={x.bild} t={x.zeichen} /><span>{x.zeichen && <Ja>{x.zeichen}</Ja>} {new Date(x.datum).toLocaleDateString('de-CH')}</span></button>)}</div></> : <p>Hier sammelst du deine Blätter. Tippe beim Schreiben auf «Sichern». Sie bleiben auf diesem Gerät.</p>}</section>
    {w && <Blatt name="Werk" zu={() => setId(null)} kopf={<h2>{w.zeichen && <Ja>{w.zeichen}</Ja>} {ART['j:' + w.zeichen]?.de ?? 'Freies Blatt'}</h2>}><div className="werk"><Bild b={w.bild} t={w.zeichen} /></div><p className="leise">{new Date(w.datum).toLocaleString('de-CH', { dateStyle: 'long', timeStyle: 'short' })}</p><label className="breit">Notiz<textarea key={w.id} rows={3} defaultValue={w.notiz} onBlur={e => { if (e.target.value !== w.notiz) sichereWerk({ ...w, notiz: e.target.value }).catch(() => melde('Die Notiz wurde nicht gespeichert.')); }} placeholder="Material, Stimmung, was gelungen ist" /></label>
      {weg ? <div className="reihe mitte"><span>Endgültig löschen?</span><button className="haupt" onClick={() => { loescheWerk(w.id); setId(null); }}>Löschen</button><button onClick={() => setWeg(false)}>Behalten</button></div> : <div className="reihe mitte"><button onClick={async () => melde(await speichereDatei(await alsPNG(w.striche, w.format, 2400), `Kakehashi Werk ${new Date(w.datum).toISOString().slice(0, 10)}.png`) ? 'PNG gespeichert.' : 'Speichern ging nicht.')}>PNG speichern</button>{w.zeichen && <button onClick={() => { setId(null); schreibe(w.zeichen); }}>Nochmals schreiben</button>}<button onClick={() => setWeg(true)}>Löschen</button></div>}</Blatt>}</>;
}
