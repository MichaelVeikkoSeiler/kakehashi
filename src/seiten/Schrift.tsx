import { useZeichnen } from '../kern/geraet';
import { useState } from 'react';
import { KOMBI } from '../inhalt/kombi';
import { Lexikon } from './Lexikon';
import { ART, klang, GRUNDREIHEN, KANJIGRUPPEN, alle } from '../kern/karten';
import { schwaechstes } from '../kern/lernsystem';
import { useStand, zaehle } from '../kern/speicher';
import { STR } from '../kern/striche';
import type { Karte } from '../kern/typen';
import { KOENNEN } from '../kern/typen';
import { roma } from '../kern/umschrift';
import { NAMEN } from '../kern/karten';
import { Info } from '../ui/Sitzung';
import { Schreibfeld } from '../ui/Schreibfeld';
import { Blatt, Ja, Reiter, Ton, vorlesen } from '../ui/teile';
import type { Ablauf } from '../App';

const TEXT = { h: 'Die runde Silbenschrift für japanische Wörter und Endungen. Hier beginnst du.', k: 'Die eckige Silbenschrift für Fremdwörter, etwa スイス (Schweiz) oder コーヒー (Kaffee).', j: 'Bedeutungszeichen aus China. Die meisten haben eine japanische Lesung (Kun’yomi) und eine sinojapanische (On’yomi).' };
export const T_SCHRIFT = [['h', 'あ', 'Hiragana'], ['k', 'ア', 'Katakana'], ['j', '字', 'Kanji'], ['lexikon', '典', 'Lexikon']];
export function Schrift(ab: Ablauf & { teil: string }) {
  const zn = useZeichnen(), { schreibe, quizze, drucke, teil } = ab, art = (teil === 'lexikon' ? 'j' : teil) as 'h' | 'k' | 'j';
  const s = useStand(), [id, setId] = useState<string | null>(null);
  const kn = (a: Karte) => <button key={a.id} onClick={() => setId(a.id)} style={{ '--b': schwaechstes(s.karten[a.id]) } as React.CSSProperties} className={s.karten[a.id] ? 'da' : ''}><Ja>{a.ja}</Ja>{a.typ === 'kana' ? a.de : a.de.split(',')[0]}</button>;
  const reihen = (rs: string[]) => <div className="kana">{rs.flatMap(r => { const a = alle().filter(k => k.typ === 'kana' && k.art === art && k.r === r).map(kn), l = (x: number) => <i key={r + x} />; return r === 'ya' ? [a[0], l(1), a[1], l(2), a[2]] : r === 'wa' ? [a[0], l(1), a[2], l(2), a[1]] : a; })}</div>;
  const reihe = id ? alle().filter(k => k.typ === ART[id].typ && k.art === ART[id].art).map(k => k.id) : [], p = id ? reihe.indexOf(id) : 0, a = id ? ART[id] : null, k = id ? s.karten[id] : undefined;
  return <><section className="band stapel"><h1>Schrift</h1><Reiter seite="schrift" teile={T_SCHRIFT} jetzt={teil} />{teil === 'lexikon' ? <Lexikon {...ab} /> : <><p>{TEXT[art]} Der Strich unter einem Zeichen zeigt, wie gut Lesen, Verstehen und Schreiben zusammen sitzen.</p><div><button onClick={quizze}>Quiz</button></div>
    {art === 'j' ? KANJIGRUPPEN.map(g => <div key={g} className="stapel"><h2>{g}</h2><div className="kanji">{alle().filter(x => x.g === g).map(kn)}</div></div>) : <><h2>Grundzeichen</h2>{reihen(GRUNDREIHEN)}<h2>Dakuten und Handakuten</h2><p className="leise">Zwei Strichlein machen den Laut stimmhaft, ein Kringel macht aus h ein p.</p>{reihen(['ga', 'za', 'da', 'ba', 'pa'])}<h2>Lautkombinationen</h2><p className="leise">Ein kleines ゃ, ゅ oder ょ verschmilzt mit dem Zeichen davor. Ein kleines っ verdoppelt den folgenden Konsonanten, etwa きって (kitte, Briefmarke).</p><div className="kana kombi">{KOMBI[art].split(' ').map(x => <button key={x} onClick={() => vorlesen(x)}><Ja>{x}</Ja>{roma(x)}</button>)}</div></>}</>}</section>
    {a && <Blatt name={'Zeichen ' + a.ja} zu={() => setId(null)} kopf={<h2><Ja>{a.ja}</Ja> {a.de}</h2>}><Schreibfeld key={a.id} z={a.ja} modus="zeig" fertig={zaehle} /><Info a={a} ohneDe />
      {k && <dl className="koennen">{KOENNEN.map(f => <div key={f}><dt>{NAMEN[f]}</dt><dd><i style={{ width: (k[f]?.b ?? 0) / 7 * 100 + '%' }} /></dd></div>)}</dl>}{a.typ === 'kanji' && STR[a.ja] && <p className="leise">{STR[a.ja].length} Striche</p>}
      <div className="reihe mitte"><button disabled={p <= 0} onClick={() => setId(reihe[p - 1])}>Zurück</button><Ton t={klang(a)} />{zn && <button onClick={() => { setId(null); schreibe(a.ja); }}>Im Atelier</button>}<button onClick={() => { setId(null); drucke({ art: 'zeichen', inhalt: 'text', text: a.ja }); }}>A4-Blatt</button><button disabled={p >= reihe.length - 1} onClick={() => setId(reihe[p + 1])}>Nächstes</button></div></Blatt>}</>;
}
