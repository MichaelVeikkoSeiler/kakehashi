/* Freiwilliger Server auf dem eigenen Hosting: gleicht Geräte ab und leitet Dialoge an Claude weiter. Ohne Einrichtung bleibt alles lokal. */
import { useSyncExternalStore } from 'react';
import { gleicheKontoAb, starteKonto } from './konto';
import { basis, inVorschau, klaudeAnfrage } from './plattform';
import { entpacke, holeStand, holeWerke, packe, sichereWerk, uebernimm } from './speicher';
import { lies } from './stand';

const SCHL = 'kakehashi-zugang'; let wort = ''; try { wort = localStorage.getItem(SCHL) ?? ''; } catch { /* privates Fenster */ }
export interface Lage { an: boolean; t: string; dialog: boolean } let lage: Lage = { an: !!wort, t: '', dialog: false }; const H = new Set<() => void>(); const setze = (x: Partial<Lage>) => { lage = { ...lage, ...x }; H.forEach(h => h()); };
export const useServer = () => useSyncExternalStore(h => { H.add(h); return () => { H.delete(h); }; }, () => lage);
const ruf = async (q: string, o: RequestInit = {}) => { const r = await fetch(basis('api/api.php?' + q), { ...o, cache: 'no-store', headers: { 'X-Kakehashi': wort, ...(o.body ? { 'Content-Type': 'application/json' } : {}), ...o.headers } }); if (!r.ok) throw Object.assign(new Error(String(r.status)), { status: r.status }); return r; };
const TEXT: Record<number, string> = { 401: 'Das Passwort stimmt nicht.', 429: 'Zu viele Versuche. Warte eine Viertelstunde.', 503: 'Der Server ist noch nicht eingerichtet.', 404: 'Unter dieser Adresse liegt kein Kakehashi-Server.', 413: 'Ein Werk ist zu gross für den Server.' };
let laeuft = false, nochmals = false;
export async function gleicheAb(): Promise<void> {
  if (inVorschau) { await gleicheKontoAb(); return; } if (!wort) return; if (laeuft) { nochmals = true; return; } laeuft = true; setze({ t: 'Gleicht ab …' });
  try {
    for (let i = 0; ; i++) { const r = await ruf('a=stand'), v = r.headers.get('X-Stand') ?? '', text = await r.text(), fern = text ? lies(JSON.parse(text)) : null; if (text && !fern) throw new Error('Format'); if (fern) await uebernimm(fern); const j = JSON.stringify(holeStand()); if (j === text) break;
      try { await ruf('a=stand', { method: 'PUT', body: j, headers: { 'X-Stand': v } }); break; } catch (e: any) { if (e.status !== 409 || i > 3) throw e; } }
    const da: Record<string, number> = await (await ruf('a=werke')).json(), weg = holeStand().wegWerke, hier = new Map(holeWerke().map(w => [w.id, w]));
    for (const id of Object.keys(da)) if (weg[id]) await ruf('a=werk&id=' + encodeURIComponent(id), { method: 'DELETE' }); else if (!hier.has(id) || (hier.get(id)!.t ?? 1) < da[id]) { const w = entpacke(await (await ruf('a=werk&id=' + encodeURIComponent(id))).json()); if (w) await sichereWerk(w); }
    for (const w of hier.values()) if (!weg[w.id] && (da[w.id] ?? 0) < (w.t ?? 1)) await ruf('a=werk&id=' + encodeURIComponent(w.id), { method: 'PUT', body: JSON.stringify(await packe(w)), headers: { 'X-Zeit': String(w.t ?? 1) } });
    setze({ an: true, t: 'Abgeglichen um ' + new Date().toLocaleTimeString('de-CH', { hour: '2-digit', minute: '2-digit' }) + '.' });
  } catch (e: any) { setze({ t: TEXT[e.status] ?? 'Gerade nicht erreichbar. Deine Daten sind hier gesichert.' }); if (e.status === 401) trenne(false); }
  laeuft = false; if (nochmals) { nochmals = false; gleicheAb(); }
}
export async function verbindeServer(p: string): Promise<boolean> { wort = p; try { const r = await (await ruf('a=lage')).json(); try { localStorage.setItem(SCHL, p); } catch { /* bleibt für diese Sitzung */ } setze({ an: true, dialog: !!r.dialog }); gleicheAb(); return true; } catch (e: any) { wort = ''; setze({ an: false, t: TEXT[e.status] ?? 'Der Server ist nicht erreichbar.' }); return false; } }
export function trenne(leer = true) { wort = ''; try { localStorage.removeItem(SCHL); } catch { /* egal */ } setze({ an: false, dialog: false, ...(leer ? { t: '' } : {}) }); }
/** Nach dem Start und nach Änderungen mit etwas Abstand abgleichen. */
export function starteAbgleich() {
  if (inVorschau) { klaudeAnfrage().then(s => { if (s) setze({ dialog: true }); }); starteKonto((t, an) => setze({ t, an })).catch(() => setze({ t: 'Der Abgleich konnte nicht starten. Lade die Seite neu.' })); return; } if (!wort) return; ruf('a=lage').then(r => r.json()).then(r => setze({ dialog: !!r.dialog })).catch(() => {}); gleicheAb();
  document.addEventListener('visibilitychange', () => { gleicheAb(); }); addEventListener('online', () => { gleicheAb(); }); setInterval(() => { if (!document.hidden) gleicheAb(); }, 120000);
}
export interface Antwort { ja: string; romaji: string; de: string; korrektur: string; idee: string }
export const auftrag = (rolle: string, bisher: string) => `Du spielst: ${rolle}. Dein Gegenüber lernt Japanisch auf Anfängerniveau (vor JLPT N5) und spricht Deutsch. Führe ein natürliches, höfliches Gespräch in sehr einfachem Japanisch, höchstens zwei kurze Sätze, am Schluss meist eine leichte Frage.\nBisher:\n${bisher || '(noch nichts, eröffne das Gespräch)'}\n\nAntworte nur mit JSON: {"ja":"dein japanischer Text","romaji":"Hepburn-Umschrift mit Makron","de":"deutsche Übersetzung, Schweizer Rechtschreibung ohne Eszett","korrektur":"kurzer deutscher Hinweis zum letzten Satz der lernenden Person: Fehler oder die natürlichere Form mit Umschrift. Leer, wenn alles stimmt oder nichts gesagt wurde","idee":"eine mögliche einfache Antwort: Japanisch (Umschrift) Deutsch"}`;
export async function frageClaude(rolle: string, bisher: string): Promise<Antwort> {
  const p = auftrag(rolle, bisher.slice(-4000)); let x: any; if (inVorschau) { const s = await klaudeAnfrage(); if (!s) throw new Error('nicht da'); x = await s.json(p); } else x = await (await ruf('a=dialog', { method: 'POST', body: JSON.stringify({ text: p }) })).json();
  if (typeof x?.ja !== 'string' || !x.ja) throw new Error('leer'); const s = (v: unknown) => typeof v === 'string' ? v : ''; return { ja: x.ja, romaji: s(x.romaji), de: s(x.de), korrektur: s(x.korrektur), idee: s(x.idee) };
}
