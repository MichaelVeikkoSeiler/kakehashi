# Entscheide

**Lernstand nach Können getrennt.** Jede Karte hat eigene Fächer für Lesen, Verstehen und Schreiben. Eine Auswahlantwort hebt höchstens bis Fach 3. Danach fragt die App ohne Auswahl. «Sitzt fest» heisst: alle drei ab Fach 5.

**Daten bleiben auf dem Gerät.** IndexedDB `kakehashi`, Lager `stand` und `werke`. Neue Versionen ergänzen Lager und Felder, sie löschen keine. `lies()` in `stand.ts` prüft jede geladene Datei. Beim Speichern und Einspielen wird zusammengeführt, der jüngere Eintrag gewinnt.

**Werke behalten ihre Striche.** Gespeichert werden Bild und Stiftdaten. So lassen sie sich später in höherer Auflösung ausgeben und analysieren.

**Ein Eingang für Stift, Finger und Maus** (`atelier/eingabe.ts`): `touch-action: none`, aktive Touch-Listener, Pointer Capture. Nach dem ersten Stiftkontakt gilt «Nur Stift».

**Spracherkennung nur nach Zustimmung.** Der Browser schickt den Ton meist an seinen Hersteller.

**Dialoge und Abgleich über eine einzige PHP-Datei.** Cyon führt PHP aus, darum braucht es keinen weiteren Dienst. Der API-Schlüssel bleibt auf dem Server. Ohne Einrichtung bleibt alles lokal, und die gespielten Reiseszenen gehen auch offline.

**Referenz-Tonspuren statt Gerätestimme.** Je nach Gerät fehlt eine japanische Stimme oder sie betont falsch. Die Spuren stammen von Open JTalk und folgen dessen Akzentwörterbuch. Es ist eine künstliche Stimme. Aufnahmen von Muttersprachlern können sie später ersetzen: gleiche Schlüssel in `ton.json`, neue MP3-Pakete.

**Scan ohne OpenCV.** Rand finden, entzerren und aufhellen sind rund 100 Zeilen in `kern/bild.ts`. OpenCV.js wäre mehrere Megabyte gross.

**Fotos sagen nichts über die Strichfolge.** Die Untersuchung vergleicht nur Silhouette, Lage, Schwerpunkt und Weissraum und heisst überall «Einschätzung».

**Reiter als Noren.** Jeder Hauptbereich hat höchstens fünf Stoffbahnen mit Kanji und Beschriftung. Jeder Reiter hat eine eigene Adresse, zum Beispiel `#atelier-scan`.

**Eigener Service Worker statt Zusatzpaket.** Rund 15 Zeilen in `tools/sw.js`. Neue Versionen übernehmen erst nach «Neu laden».

**Internationalisierung noch nicht vorbereitet.** Texte stehen in den Komponenten. Auslagern, wenn eine zweite Sprache wirklich kommt.

**Claude ist der Hauptort, Cyon bleibt möglich.** Die App läuft unter einer festen Claude-Adresse. `kern/konto.ts` gleicht Lernstand und Werke über das Claude-Konto ab. Acht Teildokumente halten jedes unter der Grenze von 256 KB, Bilder liegen als eigene Dateien. Auf eigenem Hosting greift stattdessen `kern/server.ts`.

**Korrekturen kommen aus der App.** Jede Meldung liegt in der Sammlung `korrekturen` mit Ort, Gerät und Zusammenhang. Status: `offen`, `frage`, `erledigt`. Nach dem Umsetzen `status` und `antwort` eintragen.
