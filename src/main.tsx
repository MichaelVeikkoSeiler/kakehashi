import { createRoot } from 'react-dom/client';
import App from './App';
import { inVorschau } from './kern/plattform';
import { starteAbgleich } from './kern/server';
import { ladeTonliste } from './kern/plattform';
import { sucheVersion } from './kern/version';
import { start } from './kern/speicher';
import { grundStriche } from './kern/striche';
import './schriften.css';
import './app.css';

Promise.all([start(), Promise.race([ladeTonliste(), new Promise(r => setTimeout(r, 1200))])]).finally(() => { createRoot(document.getElementById('app')!).render(<App />); starteAbgleich(); });
grundStriche().catch(() => {});
/* Offline-Betrieb. Eine neue Version übernimmt erst, wenn du «Neu laden» antippst. */
if (import.meta.env.PROD && 'serviceWorker' in navigator && !inVorschau) {
  let neu = false; const hatte = !!navigator.serviceWorker.controller; navigator.serviceWorker.addEventListener('controllerchange', () => { if (hatte && !neu) { neu = true; location.reload(); } });
  navigator.serviceWorker.register('./sw.js').then(r => { const m = (w: ServiceWorker | null) => { if (w && navigator.serviceWorker.controller) dispatchEvent(new CustomEvent('neueversion', { detail: w })); }; m(r.waiting); r.addEventListener('updatefound', () => { const w = r.installing; w?.addEventListener('statechange', () => { if (w.state === 'installed') m(w); }); }); }).catch(() => {});
  setTimeout(() => sucheVersion(), 2500); document.addEventListener('visibilitychange', () => { if (!document.hidden) sucheVersion(); });
}
