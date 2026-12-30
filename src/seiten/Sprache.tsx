import { Lesen } from './Lesen';
import { useEffect, useRef, useState } from 'react';
import { ETAPPEN } from '../inhalt/etappen';
import { Grammatik } from './Grammatik';
import { Verben } from './Verben';
import { Reisen } from './Reisen';
import { MUSTER } from '../inhalt/saetze';
import { THEMEN, alle, auswahl, klang } from '../kern/karten';
import { lektion } from '../kern/aufgaben';
import { schwaechstes } from '../kern/lernsystem';
import { useZeichnen } from '../kern/geraet';
import { loescheWort, setzeWort, stelle, useStand, zaehle } from '../kern/speicher';
import { FEHLER, hoer, kannHoeren, pruefeSprache, type Ergebnis } from '../kern/sprache';
import { kannAufnehmen, nimmAuf, sag, spieleBlob } from '../kern/plattform';
import { aussprache, roma } from '../kern/umschrift';
import { Balken, Blatt, Icon, Ja, Melodie, Reiter, Ton, melde, vorlesen } from '../ui/teile';
import type { Ablauf } from '../App';

export type Satz = { l: string; k: string; de: string };
export function Nachsprechen({ z, zu }: { z: Satz; zu: () => void }) {
  const { ein } = useStand(), [an, setAn] = useState(false), [h, setH] = useState('Tippe auf das Mikrofon und sprich.'), [r, setR] = useState<Ergebnis | null>(null), stopp = useRef<(() => void) | null>(null);
  useEffect(() => () => stopp.current?.(), []);
  const los = () => { if (stopp.current) { stopp.current(); return; } setR(null); setH('Ich höre zu …'); setAn(true); const aus = () => { stopp.current = null; setAn(false); };
    try { stopp.current = hoer({ zwischen: setH, fehler: f => { aus(); setH(FEHLER[f] ?? 'Das hat nicht geklappt. Versuche es nochmals.'); }, fertig: a => { aus(); const e = pruefeSprache(z, a); setR(e); zaehle(); setH(e.w > .92 ? 'Klar verstanden.' : e.w > .65 ? 'Fast. Die markierten Silben kamen nicht an.' : 'Noch nicht verstanden. Hör es dir langsam an.'); } }); } catch { aus(); setH('Das Mikrofon liess sich nicht starten.'); } };
  return <Blatt name="Nachsprechen" zu={zu} kopf={<h2>Nachsprechen</h2>}><Ja k="gross lang">{z.k.replace(/ /g, '')}</Ja><p className="lesung"><Ja>{z.l}</Ja></p><p>{roma(z.l)}<br /><span className="leise">sprich: {aussprache(z.l)}</span></p><div className="rollt"><Melodie t={z.k} l={z.l} /></div><p><b>{z.de}</b></p><div className="reihe mitte"><button onClick={() => vorlesen(z.k)}>Referenz hören</button><button onClick={() => vorlesen(z.k, true)}>Langsam</button></div>{kannAufnehmen && <Vergleich z={z} />}<h3>Versteht man dich?</h3>
    {!kannHoeren ? <p>Dieser Browser hat keine Spracherkennung. In Chrome oder Safari funktioniert sie.</p> : !ein.spracheErlaubt ? <div className="loesung"><p>Für die Kontrolle schickt dein Browser die Aufnahme meist an seinen Hersteller, bei Chrome an Google. Kakehashi speichert keinen Ton.</p><button className="haupt" onClick={() => stelle({ spracheErlaubt: true })}>Spracherkennung einschalten</button></div>
      : <><button className={'mik' + (an ? ' an' : '')} onClick={los} aria-label={an ? 'Aufnahme beenden' : 'Aufnahme starten'}><Icon n="mikro" /></button><p className="hinweis" role="status">{h}</p>{r && <div className="loesung"><p className="diff" lang="ja">{[...r.l].map((c, i) => r.ok[i] ? <b key={i}>{c}</b> : <s key={i}>{c}</s>)}</p><p>Gehört: <Ja>{r.text}</Ja></p><p className="leise">{Math.round(r.w * 100)} % Übereinstimmung. Die Tonhöhe wird nicht beurteilt.</p></div>}</>}</Blatt>;
}
/** Eigene Aufnahme direkt neben der Referenz hören. */
function Vergleich({ z }: { z: Satz }) {
  const { ein } = useStand(), [an, setAn] = useState(false), [b, setB] = useState<Blob | null>(null), ende = useRef<(() => Promise<Blob>) | null>(null);
  useEffect(() => () => { ende.current?.(); }, []);
  const auf = async () => { if (ende.current) { const f = ende.current; ende.current = null; setAn(false); setB(await f()); return; } try { ende.current = await nimmAuf(); setAn(true); setB(null); } catch { melde('Das Mikrofon ist nicht freigegeben.'); } };
  return <div className="reihe mitte"><button aria-pressed={an} onClick={auf}><Icon n="mikro" />{an ? 'Fertig' : 'Mich aufnehmen'}</button>{b && <><button onClick={() => spieleBlob(b)}>Meine Aufnahme</button><button onClick={async () => { await sag(z.k, ein.tempo, ein.stimme); await new Promise(x => setTimeout(x, 350)); await spieleBlob(b); }}>Beide nacheinander</button></>}</div>;
}
export const T_SPRACHE = [['etappen', '百', '100 Wörter'], ['woerter', '語', 'Wörter'], ['verben', '動', 'Verben'], ['lesen', '読', 'Lesen'], ['saetze', '文', 'Sätze'], ['grammatik', '法', 'Grammatik'], ['reisen', '旅', 'Reisen']];
function Etappen({ uebe, sprich, drucke }: Ablauf) {
  const zn = useZeichnen(), s = useStand(), i = ETAPPEN.findIndex(e => e.w.some(w => !s.karten[w.id]));
  return <div className="stapel"><p>Deine ersten 100 Wörter in zehn Etappen, jedes mit Beispielsatz. Pro Lektion kommen fünf neue dazu.</p><div>{ETAPPEN.map((e, n) => { const k = auswahl('e:' + e.n), d = k.filter(w => s.karten[w.id]).length; return <details key={e.n} open={n === (i < 0 ? 0 : i)}><summary><b className="nr">{e.n}</b><h3>{e.titel}</h3><span className="leise">{d}/10</span></summary><div className="stapel"><Balken w={d / 10} t={e.titel} /><div className="reihe"><button className="haupt" onClick={() => uebe(e.titel, lektion(k, s, zn))}>{d < 10 ? 'Fünf neue lernen' : 'Etappe üben'}</button><button onClick={() => drucke({ art: 'karten', inhalt: 'e:' + e.n })}>Lernkarten</button></div><ul className="liste">{e.w.map(w => <li key={w.id}><div className="w ein"><span><Ja k="wort">{w.k}</Ja> {w.k !== w.l && <Ja>{w.l}</Ja>} <span className="leise">{roma(w.l)}</span></span><b>{w.de}</b><span className="bsp"><Ja>{w.satz.k.replace(/ /g, '')}</Ja><button className="mini" onClick={() => vorlesen(w.satz.k)} aria-label="Beispielsatz anhören"><Icon n="ton" /></button><br /><span className="leise">{w.satz.de}</span></span></div><Ton t={w.k} /><button className="icon" onClick={() => sprich({ l: w.satz.l, k: w.satz.k, de: w.satz.de })} aria-label="Beispielsatz nachsprechen"><Icon n="mikro" /></button></li>)}</ul></div></details>; })}</div></div>;
}
export function Sprache(ab: Ablauf & { teil: string }) {
  const { uebe, drucke, teil: reiter, sprich } = ab, teil = reiter === 'woerter' ? 'w' : 's', setZ = sprich;
  const zn = useZeichnen(), s = useStand(), [thema, setThema] = useState('Alltag'), [suche, setSuche] = useState(''), [neu, setNeu] = useState({ l: '', k: '', de: '' });
  const ws = auswahl('w:' + thema), q = suche.toLowerCase().trim(), glatt = (x: string) => x.toLowerCase().normalize('NFD').replace(/[\u0304]/g, ''), d = ws.filter(w => s.karten[w.id]).length;
  const liste = q ? alle().filter(a => a.typ === 'wort' && [a.ja, a.l, a.de, roma(a.l)].some(x => glatt(x).includes(glatt(q)))) : ws;
  return <><section className="band stapel"><h1>Sprache</h1><Reiter seite="sprache" teile={T_SPRACHE} jetzt={reiter} />
    {reiter === 'etappen' ? <Etappen {...ab} /> : reiter === 'verben' ? <Verben {...ab} /> : reiter === 'grammatik' ? <Grammatik {...ab} /> : reiter === 'lesen' ? <Lesen /> : reiter === 'reisen' ? <Reisen {...ab} /> : teil === 'w' ? <><div className="reihe themen">{[...THEMEN, 'Eigene'].map(t => <button key={t} aria-pressed={thema === t && !q} onClick={() => { setThema(t); setSuche(''); }}>{t}</button>)}</div>
      <div className="reihe"><button className="haupt" disabled={!ws.length} onClick={() => uebe(thema, lektion(ws, s, zn))}>{d < ws.length || !ws.length ? 'Fünf neue lernen' : 'Dieses Thema üben'}</button><button disabled={!ws.length} onClick={() => drucke({ art: 'karten', inhalt: 'w:' + thema })}>Lernkarten drucken</button><span className="leise">{d} von {ws.length} gelernt</span></div>
      <label>Suchen<input type="search" value={suche} onChange={e => setSuche(e.target.value)} placeholder="Deutsch, Kana oder Umschrift" /></label>
      <ul className="liste">{liste.map(a => <li key={a.id}><div className="w"><Ja>{a.ja}</Ja><span>{a.ja !== a.l && <Ja>{a.l}</Ja>} {s.ein.umschrift && <span className="leise">{roma(a.l)}</span>}</span><span>{a.de}{s.karten[a.id] && <i className="stufe" title={`Schwächstes Können: Fach ${schwaechstes(s.karten[a.id])} von 7`} style={{ '--b': schwaechstes(s.karten[a.id]) } as React.CSSProperties} />}</span></div><Ton t={klang(a)} /><button className="icon" onClick={() => setZ({ l: a.l, k: a.ja, de: a.de })} aria-label={a.de + ' nachsprechen'}><Icon n="mikro" /></button>{a.t === 'Eigene' && <button className="icon" onClick={() => loescheWort(a.id)} aria-label={a.de + ' löschen'}><Icon n="zu" /></button>}</li>)}{!liste.length && <li>{q ? 'Kein Treffer. Du kannst das Wort unten erfassen.' : 'Noch keine eigenen Wörter. Erfasse unten dein erstes.'}</li>}</ul></>
      : <div>{MUSTER.map((m, i) => <details key={i} open={!i}><summary><h3>{m.t}</h3><Ja>{m.m}</Ja></summary><div className="stapel"><p>{m.e}</p><ul className="liste">{m.s.map(x => <li key={x[0]}><div className="w ein"><Ja>{x[1].replace(/ /g, '')}</Ja>{s.ein.umschrift && <span className="leise">{roma(x[0])}</span>}<span>{x[2]}</span></div><Ton t={x[1]} /><button className="icon" onClick={() => setZ({ l: x[0], k: x[1], de: x[2] })} aria-label="Nachsprechen"><Icon n="mikro" /></button></li>)}</ul></div></details>)}</div>}</section>
    {teil === 'w' && <section className="band ton"><h2>Eigenes Wort erfassen</h2><form className="raster" onSubmit={e => { e.preventDefault(); const l = neu.l.trim(), k = neu.k.trim(), de = neu.de.trim(); if (!/^[\u3040-\u30ff]+$/.test(l)) { melde('Bitte das erste Feld nur mit Hiragana oder Katakana füllen.'); return; } if (!de) return; if (!setzeWort(l, k, de)) { melde('Dieses Wort gibt es schon.'); return; } setNeu({ l: '', k: '', de: '' }); setThema('Eigene'); setSuche(''); melde('Gespeichert unter «Eigene».'); }}><label>In Kana<input required lang="ja" placeholder="ねこ" value={neu.l} onChange={e => setNeu({ ...neu, l: e.target.value })} /></label><label>In Kanji, falls vorhanden<input lang="ja" placeholder="猫" value={neu.k} onChange={e => setNeu({ ...neu, k: e.target.value })} /></label><label>Deutsch<input required placeholder="Katze" value={neu.de} onChange={e => setNeu({ ...neu, de: e.target.value })} /></label><button className="haupt">Speichern</button></form></section>}</>;
}
