/* Eigene Adresse: Der Webspace holt neue Versionen bei GitHub ab, danach fragt der Browser nach dem neuen Service Worker. */
import { basis, inVorschau } from './plattform';
declare const __VERSION__: string; export const VERSION = __VERSION__;
let zuletzt = 0;
export async function sucheVersion(vonHand = false): Promise<string> {
  if (inVorschau || !import.meta.env.PROD) return ''; if (!vonHand && Date.now() - zuletzt < 300000) return ''; zuletzt = Date.now();
  let t = ''; try { const j = await (await fetch(basis('api/aktualisieren.php'), { method: 'POST', cache: 'no-store' })).json(); t = j.fehler ? 'Update nicht möglich: ' + j.fehler + '.' : j.name && j.name !== VERSION ? `Version ${j.name} ist da und wird geladen. Gleich erscheint «Neu laden».` : 'Du hast die neuste Version.'; } catch { t = 'Keine Verbindung.'; }
  await navigator.serviceWorker?.getRegistration().then(r => r?.update()).catch(() => {}); return t;
}
