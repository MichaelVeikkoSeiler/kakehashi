import { Teilen } from '../ui/Teilen';
import { useMemo } from 'react';
import { ART, WEG, wegKarten } from '../kern/karten';
import { faellig, inTagen, serie, sitztFest, tag } from '../kern/lernsystem';
import { inVorschau } from '../kern/plattform';
import { useServer } from '../kern/server';
import { faelligeLinien } from '../kern/linien';
import { faelligeOrte } from '../kern/orte';
import { useZeichnen } from '../kern/geraet';
import { useStand, useWerke } from '../kern/speicher';
import { brauchtStift, lektion, pruefe } from '../kern/aufgaben';
import { gartenSVG, STUFEN } from '../ui/garten';
import { Fortschritt } from './Fortschritt';
import { naechsterText } from './Lesen';
import { ETAPPEN } from '../inhalt/etappen';
import { GRAMMATIK } from '../inhalt/grammatik';
import { auswahl } from '../kern/karten';
import { Balken, Ja, Reiter } from '../ui/teile';
import type { Ablauf } from '../App';

export const T_START = [['heute', '今', 'Heute'], ['fortschritt', '歩', 'Fortschritt']];
export function Start({ uebe, schreibe, quizze, teil }: Ablauf & { teil: string }) {
  const zn = useZeichnen(), s = useStand(), v = useServer(), werke = useWerke(), ids = Object.keys(s.karten).filter(i => ART[i]), n = ids.length, alleF = faellig(s, i => !!ART[i]), f = alleF.filter(x => zn || !brauchtStift(ART[x.id], x.f)), wartet = alleF.length - f.length;
  const i = WEG.findIndex(w => wegKarten(w).some(a => !s.karten[a.id])), jetzt = WEG[i], st = STUFEN.find(x => n < x[0]), heute = s.tage[tag()] ?? 0;
  const woche = Array.from({ length: 7 }, (_, k) => { const d = new Date(); d.setDate(d.getDate() - 6 + k); return [d.toLocaleDateString('de-CH', { weekday: 'short' }), s.tage[inTagen(-6 + k)] ?? 0] as const; });
  const bild = useMemo(() => ({ __html: gartenSVG(n) }), [n]), tg = serie(s.tage);
  const alt = n > 10 && Date.now() - s.ein.sicherung > 14 * 864e5;
  const et = ETAPPEN.find(e => e.w.some(w => !s.karten[w.id])), gr = GRAMMATIK.find(g => !s.kurse['gr-' + g.id]);
  const le = naechsterText(s);
  const naechstes = st ? `Noch ${st[0] - n} ${st[0] - n === 1 ? 'Karte' : 'Karten'}, dann ${/Koi|Kraniche/.test(st[2]) ? 'kommen' : 'kommt'} ${st[2]} in deinen Garten.` : 'Dein Garten ist vollständig. Jetzt zählt die Pflege.';
  if (teil === 'fortschritt') return <section className="band stapel"><h1>Dein Weg</h1><Reiter seite="start" teile={T_START} jetzt={teil} /><section><h2>Dein Garten</h2><p>{naechstes} Er wächst mit jeder gelernten Karte.</p><div className="gwrap" dangerouslySetInnerHTML={bild} /></section><Fortschritt /></section>;
  return <><img className="auftakt" src="bild/auftakt.webp" srcSet="bild/auftakt-klein.webp 960w, bild/auftakt.webp 1536w" sizes="100vw" width={1536} height={1024} fetchPriority="high" alt="Rote Bogenbrücke über einem Teich, davor blühende Kirschzweige, dahinter der Fuji" />
    <div className="band knapp"><Reiter seite="start" teile={T_START} jetzt={teil} /></div><section className="band start"><div className="stapel"><h1>{n ? 'Schön, dass du übst' : 'Der erste Strich'}</h1><p><a className="still" href="#start-fortschritt">{naechstes}</a></p>
      <div className="taten">{f.length > 0 && <button className="haupt" onClick={() => uebe('Wiederholen', f.slice(0, 20).map(x => pruefe(ART[x.id], x.f, s.karten[x.id][x.f]!.b)))}><Ja>復</Ja><b>Wiederholen</b><small>{f.length > 20 ? `20 von ${f.length} fällig` : `${f.length} fällig`}</small></button>}{jetzt && <button className={f.length ? '' : 'haupt'} onClick={() => uebe(jetzt[0], lektion(wegKarten(jetzt), s, zn))}><Ja>{wegKarten(jetzt)[0].ja}</Ja><b>Neue Lektion</b><small>{jetzt[0]}</small></button>}<button data-t="quiz" onClick={quizze}><Ja>問</Ja><b>Quiz</b><small>Nach Wahl</small></button>{le && <a href="#sprache-lesen"><Ja>読</Ja><b>Lesen</b><small>{le.t}</small></a>}{zn && <button onClick={() => schreibe('永')}><Ja>書</Ja><b>Schreiben</b><small>Pinsel und Stift</small></button>}</div>
      {faelligeOrte(s).length > 0 && <p><a href="#japan-karte">{faelligeOrte(s).length} {faelligeOrte(s).length === 1 ? 'Ort' : 'Orte'} auf der Karte auffrischen</a></p>}{faelligeLinien(s).length > 0 && <p><a href="#japan-bahn">{faelligeLinien(s).length} {faelligeLinien(s).length === 1 ? 'Shinkansen-Linie' : 'Shinkansen-Linien'} auffrischen</a></p>}{wartet > 0 && <p className="leise">{wartet} {wartet === 1 ? 'Schreibübung wartet' : 'Schreibübungen warten'} auf dein iPad oder Handy.</p>}{!inVorschau && !v.an && !n && <p className="leise">Lernst du schon auf einem anderen Gerät? <a href="#einstellungen">Code eingeben</a></p>}{alt && !inVorschau && !v.an && <p className="hinweisband">{s.ein.sicherung ? 'Deine letzte Sicherung ist über zwei Wochen alt.' : 'Du hast noch keine Sicherung.'} <a href="#einstellungen">Jetzt sichern</a></p>}</div>
      <div className="stapel tafel"><dl className="zahlen"><div><dt>Wörter</dt><dd>{ids.filter(x => ART[x].typ === 'wort').length}</dd></div><div><dt>Schriftzeichen</dt><dd>{ids.filter(x => ART[x].typ !== 'wort').length}</dd></div><div><dt>Sitzen fest</dt><dd>{ids.filter(x => sitztFest(s.karten[x])).length}</dd></div></dl>
        <div><p>Heute {heute} von {s.ein.ziel} Aufgaben{tg > 1 ? `, ${tg} Tage in Folge` : ''}</p><Balken w={Math.min(1, heute / s.ein.ziel)} t="Tagesziel" /></div><div className="woche">{woche.map(([t, k]) => <div key={t}><i style={{ height: Math.max(3, Math.min(1, k / s.ein.ziel) * 44) }} className={k ? 'an' : ''} title={`${k} Aufgaben`} />{t}</div>)}</div>{v.t && <p className="klein" role="status">{v.t}</p>}</div></section>
    <section className="band ton stapel"><h2>Weiter geht’s</h2><div className="wege bunt">{et && <button onClick={() => uebe(et.titel, lektion(auswahl('e:' + et.n), s, zn))}><Ja>語</Ja><b>Etappe {et.n}: {et.titel}</b><span className="leise">Fünf neue Wörter</span></button>}{gr && <a href="#sprache-grammatik"><Ja>{gr.j}</Ja><b>{gr.t}</b><span className="leise">Grammatik</span></a>}<a href="#sprache-reisen"><Ja>旅</Ja><b>Eine Szene spielen</b><span className="leise">Reisetraining</span></a><a href="#atelier"><Ja>書</Ja><b>Ins Kreativatelier</b><span className="leise">{zn ? 'Schreiben, scannen, sammeln' : 'Werke ansehen, vergleichen, ordnen'}</span></a><a href="#japan-bahn"><Ja>鉄</Ja><b>Eisenbahnwelt</b><span className="leise">Shinkansen, Durchsagen, Fans</span></a></div></section>
    <section className="band"><h2>Schriftweg</h2><ol className="weg">{WEG.map((w, k) => { const a = wegKarten(w), d = a.filter(x => s.karten[x.id]).length; return <li key={k}><button onClick={() => uebe(w[0], lektion(a, s, zn))} className={k === i ? 'jetzt' : d === a.length ? 'voll' : ''}><Ja>{a[0].ja}</Ja><div>{w[0]}<Balken w={d / a.length} t={w[0]} /></div><span className="leise" aria-label={`${d} von ${a.length}`}>{d === a.length ? '✓' : `${d}/${a.length}`}</span></button></li>; })}</ol></section>
    <section className="band teilband"><div><h2>Mit anderen lernen</h2><p>Gib Kakehashi weiter. Jede Person hat ihren eigenen Lernstatus.</p></div><Teilen /></section>
    {werke.length > 0 && <section className="band ton"><div className="kopfzeile"><h2>Zuletzt geschrieben</h2><a href="#atelier-werke">Alle Werke</a></div><div className="galerie klein">{werke.slice(0, 4).map(w => <a key={w.id} href="#atelier-werke" aria-label={'Werk ' + w.zeichen}><Bild b={w.bild} t={w.zeichen} /></a>)}</div></section>}</>;
}
export function Bild({ b, t }: { b: Blob; t: string }) { const u = useMemo(() => adresse(b), [b]); return <img src={u} alt={t ? 'Kalligrafie ' + t : 'Freies Blatt'} loading="lazy" />; }
const adressen = new WeakMap<Blob, string>(); const adresse = (b: Blob) => { let u = adressen.get(b); if (!u) adressen.set(b, u = URL.createObjectURL(b)); return u; };
