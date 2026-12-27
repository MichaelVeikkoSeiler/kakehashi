# Entscheide

**Lernstand nach Können getrennt.** Jede Karte hat eigene Fächer für Lesen, Verstehen und Schreiben. Eine Auswahlantwort hebt höchstens bis Fach 3. Danach fragt die App ohne Auswahl. «Sitzt fest» heisst: alle drei ab Fach 5.

**Daten bleiben auf dem Gerät.** IndexedDB `kakehashi`, Lager `stand` und `werke`. Neue Versionen ergänzen Lager und Felder, sie löschen keine. `lies()` in `stand.ts` prüft jede geladene Datei. Beim Speichern und Einspielen wird zusammengeführt, der jüngere Eintrag gewinnt.

**Werke behalten ihre Striche.** Gespeichert werden Bild und Stiftdaten. So lassen sie sich später in höherer Auflösung ausgeben und analysieren.

**Ein Eingang für Stift, Finger und Maus** (`atelier/eingabe.ts`): `touch-action: none`, aktive Touch-Listener, Pointer Capture. Nach dem ersten Stiftkontakt gilt «Nur Stift».

**Spracherkennung nur nach Zustimmung.** Der Browser schickt den Ton meist an seinen Hersteller.

**Kein Claude-Dialog in der eigenen App.** Er bräuchte einen API-Schlüssel, und der gehört nie ins Frontend. Dafür braucht es später eine kleine Serverfunktion. Bis dahin gibt es die Dialoge in Niwa.

**Eigener Service Worker statt Zusatzpaket.** Rund 15 Zeilen in `tools/sw.js`. Neue Versionen übernehmen erst nach «Neu laden».

**Internationalisierung noch nicht vorbereitet.** Texte stehen in den Komponenten. Auslagern, wenn eine zweite Sprache wirklich kommt.
