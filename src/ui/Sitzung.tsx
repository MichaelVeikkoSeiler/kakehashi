import { useEffect, useRef, useState } from 'react';
import type { Aufgabe } from '../kern/aufgaben';
import { effekt, nachKlang } from '../kern/effekte';
import { klang } from '../kern/karten';
import { DECKEL_WAHL } from '../kern/lernsystem';
import { holeStand, merkeSchreiben, werte, zaehle } from '../kern/speicher';
import { HERKUNFT, UMSTRITTEN } from '../inhalt/herkunft';
import type { Karte } from '../kern/typen';
import { aussprache, roma, vergleicheUmschrift } from '../kern/umschrift';
import { Schreibfeld } from './Schreibfeld';
import { Balken, Blatt, Icon, Ja, Melodie, Ton, vorlesen, vorlesenFolge } from './teile';

export const lang = (t: string) => t.length > 3 ? 'gross lang' : 'gross';
export function Info({ a, ohneDe }: { a: Karte; ohneDe?: boolean }) {
  if (a.typ === 'kana') return <>{!ohneDe && <h2>{a.de}</h2>}<p>{a.m}</p>{HERKUNFT[a.ja] && <p className="leise">Entstanden aus <Ja>{HERKUNFT[a.ja]}</Ja>{UMSTRITTEN.includes(a.ja) ? ', die Herkunft ist umstritten' : ''}.</p>}</>;
  if (a.typ === 'wort') return <>{a.ja !== a.l && <p className="lesung"><Ja>{a.l}</Ja></p>}<p>{roma(a.l)} <span className="leise">sprich: {aussprache(a.l)}</span></p><Melodie t={klang(a)} l={a.l} />{!ohneDe && <h2>{a.de}</h2>}{a.satz && <div className="satz"><Ja>{a.satz.k.replace(/ /g, '')}</Ja><Ton t={a.satz.k} /><p className="leise">{roma(a.satz.l)}<br />{a.satz.de}</p></div>}</>;
  return <>{!ohneDe && <h2>{a.de}</h2>}<p>{a.kun && <>Kun’yomi <Ja>{a.kun}</Ja> <span className="leise">{a.kun.split('、').map(roma).join(', ')}</span><br /></>}On’yomi <Ja>{a.on}</Ja> <span className="leise">{a.on!.split('、').map(roma).join(', ')}</span></p><p>Beispiel: <ruby lang="ja">{a.bsp!.k}<rt>{a.bsp!.l}</rt></ruby> {roma(a.bsp!.l)}, {a.bsp!.de}</p></>;
}
const Loesung = ({ a, ok, zusatz }: { a?: Karte; ok: boolean; zusatz?: string }) => <div className="loesung" role="status"><b>{ok ? 'Richtig' : 'Nicht ganz'}</b>{a && <p><Ja>{a.ja}</Ja> {a.typ !== 'kana' && a.ja !== a.l && a.typ === 'wort' && <Ja>{a.l}</Ja>} {a.typ === 'kana' ? a.de : a.typ === 'kanji' ? a.de : `${roma(a.l)}, ${a.de}`}</p>}{zusatz && <p className="leise">{zusatz}</p>}{!ok && a?.m && <p className="leise">{a.m}</p>}</div>;

export function Sitzung({ titel, aufgaben, zu, anlegen = true, fertig }: { titel: string; aufgaben: Aufgabe[]; zu: () => void; anlegen?: boolean; fertig?: () => void }) {
  const [q, setQ] = useState(aufgaben), [i, setI] = useState(0), [erg, setErg] = useState<{ ok: boolean; k?: number; zusatz?: string } | null>(null), [offen, setOffen] = useState(false), [ein, setEin] = useState('');
  const zahl = useRef({ gut: 0, alle: 0, falsch: new Map<string, Karte>() }), knopf = useRef<HTMLButtonElement>(null), feld = useRef<HTMLInputElement>(null);
  const t = q[i], a = t?.a;
  useEffect(() => { if (!t) return; if (a && (t.art === 'neu' || ((t.art === 'wahl' || t.art === 'tippen') && t.frage === 'hoeren'))) vorlesen(klang(a)); if (t.art === 'tippen') feld.current?.focus(); }, [i]);
  useEffect(() => { if (erg) knopf.current?.focus(); }, [erg]);
  useEffect(() => { if (i >= q.length) { effekt('fertig'); fertig?.(); } }, [i >= q.length]);
  const weiter = () => { setErg(null); setOffen(false); setEin(''); setI(i + 1); };
  const antwort = (ok: boolean, k?: number, zusatz?: string) => {
    if (erg) return; const z = zahl.current; if (!t.zweit) { z.alle++; if (ok) z.gut++; }
    if (a && t.f && !t.zweit) werte(a.id, t.f, ok, t.art === 'wahl' ? 'wahl' : 'frei', anlegen); else zaehle();
    if (!ok) { if (a) z.falsch.set(a.id, a); if ((t.zweit ?? 0) < 2) setQ([...q, { ...t, schluessel: t.schluessel + 'x', zweit: (t.zweit ?? 0) + 1 }]); }
    effekt(ok ? 'richtig' : 'falsch'); setErg({ ok, k, zusatz }); if (t.art === 'wahl' && t.ton) { const x = t.ton; nachKlang(() => vorlesenFolge(x)); } if (a && !(t.art === 'wahl' && t.frage === 'hoeren')) nachKlang(() => vorlesen(klang(a)));
  };
  if (!t) { const z = zahl.current; return <Blatt name={titel} zu={zu} kopf={<h2>{titel}</h2>}><Ja k="lesung">よくできました</Ja><h2>{z.alle ? `${z.gut} von ${z.alle} richtig` : 'Fertig'}</h2>{z.falsch.size ? <><p>Diese kommen heute nochmals.</p><ul className="liste">{[...z.falsch.values()].map(x => <li key={x.id}><div className="w"><Ja>{x.ja}</Ja><span className="leise">{x.typ === 'kana' ? '' : roma(x.l)}</span><span>{x.de}</span></div><Ton t={klang(x)} /></li>)}</ul></> : <p>Alles auf Anhieb gewusst.</p>}<button className="haupt" autoFocus onClick={zu}>Zurück</button></Blatt>; }
  const w = <button ref={knopf} type="button" className="haupt" onClick={weiter}>Weiter</button>;
  return <Blatt name={titel} zu={zu} kopf={<Balken w={i / q.length} t="Fortschritt" />}><div className="aufgabe" key={t.schluessel}>
    {t.art === 'neu' && a && <><Ja k={lang(a.ja)}>{a.ja}</Ja><Info a={a} /><div className="reihe mitte"><Ton t={klang(a)} /><button className="haupt" autoFocus onClick={weiter}>Weiter</button></div></>}
    {t.art === 'nach' && a && <><h3>Schreibe «{a.de}»</h3><Schreibfeld z={a.ja} />{w}</>}
    {t.art === 'schau' && a && <><h3>So schreibst du «{a.de}»</h3><Schreibfeld z={a.ja} modus="zeig" fest /><p className="leise">Zum Üben vorgemerkt. Auf dem iPad oder Handy schreibst du es selbst.</p><button className="haupt" autoFocus onClick={() => { merkeSchreiben(a.id); weiter(); }}>Weiter</button></>}
    {t.art === 'aus' && a && <><h3>Schreibe auswendig: {a.typ === 'kana' ? `«${a.de}» in ${a.art === 'h' ? 'Hiragana' : 'Katakana'}` : a.de}</h3><Schreibfeld z={a.ja} modus="aus" fest fertig={p => antwort(p <= 1, undefined, p > 1 ? `${p} Fehlversuche` : undefined)} />{erg ? <><Loesung a={a} ok={erg.ok} zusatz={erg.zusatz} />{w}</> : <button onClick={() => antwort(false)}>Weiss ich nicht</button>}</>}
    {t.art === 'wahl' && <>{t.frage === 'kultur' ? <><h2>{t.text}</h2>{t.jaText && <Ja k={lang(t.jaText)}>{t.jaText}</Ja>}</> : t.frage === 'finden' ? <><p>{a!.typ === 'kana' ? 'Welches Zeichen klingt so?' : 'Wie heisst das auf Japanisch?'}</p><h2>{a!.de}</h2></> : t.frage === 'hoeren' ? <><p>Was hörst du?</p><button className="mik" onClick={() => vorlesen(klang(a!))} aria-label="Nochmals anhören"><Icon n="ton" /></button></> : <><p>{a!.typ === 'kana' ? 'Wie wird das gelesen?' : 'Was bedeutet das?'}</p><Ja k={lang(a!.ja)}>{a!.ja}</Ja></>}
      <div className="antworten">{t.opt.map((o, k) => <button key={k} disabled={!!erg} className={erg ? o.ok ? 'ok' : erg.k === k ? 'no' : '' : ''} onClick={() => antwort(o.ok, k)}>{o.ja ? <Ja>{o.t}</Ja> : o.t}</button>)}</div>{erg && <><Loesung a={a} ok={erg.ok} />{w}</>}</>}
    {t.art === 'tippen' && a && <>{t.frage === 'lesen' ? <><p>Tippe die Umschrift</p><Ja k={lang(a.ja)}>{a.ja}</Ja></> : t.frage === 'hoeren' ? <><p>Hör zu und tippe die Umschrift</p><button className="mik" onClick={() => vorlesen(klang(a))} aria-label="Nochmals anhören"><Icon n="ton" /></button></> : <><p>Wie heisst das auf Japanisch? Tippe die Umschrift</p><h2>{a.de}</h2></>}
      <form className="reihe mitte" onSubmit={e => { e.preventDefault(); if (erg) { weiter(); return; } if (!ein.trim()) return; const v = vergleicheUmschrift(ein, roma(a.l)); antwort(v !== 'nein', undefined, v === 'laenge' ? `Achte auf lange Vokale: ${roma(a.l)}` : v === 'nein' ? `Deine Antwort: ${ein}` : undefined); }}><input ref={feld} value={ein} disabled={!!erg} onChange={e => setEin(e.target.value)} autoComplete="off" autoCapitalize="off" spellCheck={false} aria-label="Umschrift" />{!erg && <button className="haupt">Prüfen</button>}</form>{erg ? <><Loesung a={a} ok={erg.ok} zusatz={erg.zusatz} />{w}</> : <button onClick={() => antwort(false)}>Weiss ich nicht</button>}</>}
    {t.art === 'karte' && a && <><p>{t.von === 'ja' ? 'Überlege, was das heisst' : 'Überlege, wie das auf Japanisch heisst'}</p>{t.von === 'ja' ? <Ja k={lang(a.ja)}>{a.ja}</Ja> : <h2>{a.de}</h2>}{!offen ? <button className="haupt" autoFocus onClick={() => { setOffen(true); effekt('umdrehen'); nachKlang(() => vorlesen(klang(a))); }}>Umdrehen</button> : <><div className="loesung">{t.von === 'de' && <Ja k="lesung">{a.ja}</Ja>}<Info a={a} /></div>{erg ? w : <div className="reihe mitte"><button onClick={() => antwort(false)}>Nicht gewusst</button><button className="haupt" onClick={() => antwort(true)}>Gewusst</button></div>}</>}</>}
    {t.f && a && !t.zweit && (holeStand().karten[a.id]?.[t.f]?.b ?? 0) >= DECKEL_WAHL && t.art === 'wahl' && erg?.ok && <p className="leise">Ab jetzt fragt dich die App dieses Wissen ohne Auswahl ab.</p>}
  </div></Blatt>;
}
