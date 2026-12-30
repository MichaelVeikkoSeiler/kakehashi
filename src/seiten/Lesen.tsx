/** Kleine Texte zum Selberlesen. Welche zuerst kommen, hängt von den gelernten Kana-Reihen ab. */
import { useState } from 'react';
import { LESETEXTE, type Lesetext } from '../inhalt/lesen';
import { effekt } from '../kern/effekte';
import { REIHEN, auswahl } from '../kern/karten';
import { lerne, useStand, zaehle } from '../kern/speicher';
import { laute } from '../kern/suche';
import type { Stand } from '../kern/typen';
import { Blatt, Icon, Ja, vorlesen } from '../ui/teile';

const ORDNUNG = Object.keys(REIHEN);
/** Bis zu welcher Reihe sitzt die Folge ohne Lücke? −1 heisst: noch keine. */
export const reiheBis = (s: Stand) => { const i = ORDNUNG.findIndex(r => !auswahl('h:' + r).some(k => s.karten[k.id])); return (i < 0 ? ORDNUNG.length : i) - 1; };
export const lesbar = (t: Lesetext, bis: number) => ORDNUNG.indexOf(t.r) <= bis;
export const naechsterText = (s: Stand) => { const b = reiheBis(s); return LESETEXTE.find(t => lesbar(t, b) && !s.kurse[t.id]); };
/* Als Partikel klingen drei Zeichen anders, als sie geschrieben werden. */
const LAUT: Record<string, [string, string]> = { は: ['wa', 'わ'], へ: ['e', 'え'], を: ['o', 'お'] };
const ende = (de: string) => de.endsWith('?') ? '？' : '。';

export function Lesen() {
  const s = useStand(), bis = reiheBis(s), [offen, setOffen] = useState<string | null>(null), da = LESETEXTE.filter(t => lesbar(t, bis)), rest = LESETEXTE.filter(t => !lesbar(t, bis)), gelesen = LESETEXTE.filter(t => s.kurse[t.id]).length;
  const karte = (t: Lesetext) => <button key={t.id} onClick={() => setOffen(t.id)}><Ja>{t.z}</Ja><b>{t.t}</b><span className="leise">{s.kurse[t.id] ? 'Gelesen' : lesbar(t, bis) ? `${t.s.length} Sätze` : `Bis Reihe ${REIHEN[t.r]}`}</span></button>, text = LESETEXTE.find(t => t.id === offen);
  return <div className="stapel"><p>Kleine Szenen zum Selberlesen. Tippe auf ein Wort, wenn du es nicht kennst. {gelesen} von {LESETEXTE.length} gelesen.</p>
    {da.length > 0 && <><h2>Das kannst du schon lesen</h2><div className="wege bunt">{da.map(karte)}</div></>}{rest.length > 0 && <><h2>{da.length ? 'Kommt mit den nächsten Reihen' : 'Lerne zuerst die Vokale und die Reihe K'}</h2><div className="wege bunt spaeter">{rest.map(karte)}</div></>}
    {text && <Leser key={text.id} t={text} zu={() => setOffen(null)} weiter={n => setOffen(n)} />}</div>;
}
function Leser({ t, zu, weiter }: { t: Lesetext; zu: () => void; weiter: (id: string) => void }) {
  const s = useStand(), [de, setDe] = useState(false), [w, setW] = useState<[number, number] | null>(null), n = LESETEXTE.find(x => x.id !== t.id && lesbar(x, reiheBis(s)) && !s.kurse[x.id]);
  const tippe = (i: number, j: number) => { setW([i, j]); const l = t.s[i].l[j]; vorlesen(LAUT[l]?.[1] ?? t.s[i].k[j]); };
  const fertig = () => { lerne(t.id); zaehle(); effekt('fertig'); if (n) weiter(n.id); else zu(); };
  return <Blatt name={t.t} zu={zu} kopf={<h2>{t.t}</h2>}><div className="leser">{t.s.map((z, i) => { const o = w?.[0] === i ? w[1] : -1; return <div key={i} className="lesezeile"><div className="woerter">{z.l.map((x, j) => <button type="button" key={j} aria-pressed={o === j} onClick={() => tippe(i, j)}><Ja>{x}</Ja></button>)}<Ja k="punkt">{ende(z.de)}</Ja><button type="button" className="icon" aria-label="Satz anhören" onClick={() => vorlesen(z.k.join(' '))}><Icon n="ton" /></button></div>
      {o >= 0 && <p className="wortinfo" role="status"><b>{LAUT[z.l[o]]?.[0] ?? laute(z.l[o]).join('')}</b> {z.w[o]}{z.k[o] !== z.l[o] && <> <Ja>{z.k[o]}</Ja></>}</p>}{de && <p className="leise">{z.de}</p>}</div>; })}
    <div className="reihe schauknopf"><button type="button" aria-pressed={de} onClick={() => setDe(!de)}>Übersetzung</button><button type="button" className="haupt" onClick={fertig}>{n ? 'Gelesen, weiter' : 'Gelesen'}</button></div></div></Blatt>;
}
