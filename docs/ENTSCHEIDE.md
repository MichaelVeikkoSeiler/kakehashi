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

## 0.4.0

- **Zeichnen je Gerät:** `src/kern/geraet.ts` erkennt Maus oder Trackpad als Hauptzeiger und blendet Strichübungen, Atelier-Schreiben und Kamera aus. iPads zählen immer als Schreibgerät. Die Wahl von Hand gilt nur lokal. Am Laptop gelernte Zeichen werden zum Schreiben vorgemerkt.
- **Strichprüfung:** Vergleicht geglättete Linien mit Dynamic Time Warping statt Punkt für Punkt. `npx vite-node tools/hand.ts` misst mit simulierter Handschrift.
- **Stimmen:** Referenzspur (Open JTalk), Claude-Stimme (nur im Artifact, online), Gerätestimme. `tools/ton_elevenlabs.py` kann die Referenzspuren ersetzen, der Schlüssel bleibt in der Umgebung.
- **Neue Themen:** Claude schreibt sie nur mit Websuche, ohne Quellen werden sie verworfen. Abschluss = `kurse[id]`, das Archiv leitet sich daraus ab. Gelöschte Themen bleiben als `weg` erhalten, damit der Abgleich sie nicht zurückbringt.
- **Karte:** Städte aus Koordinaten per Mercator eingepasst: x = 19.7143 · Länge − 2437.62, y = −19.5994 · M(Breite) + 1004.99, M in Grad. Restfehler meist unter 0,3 Einheiten, rund 1,4 km. Jede Stadt liegt nachweislich in ihrer Präfektur.
- **Klänge:** Alle in `src/kern/effekte.ts` erzeugt, keine Dateien und Lizenzen.
- **Lexikon:** Deutsche Bedeutungen in `tools/kanji-deutsch.txt`, von Claude aus den englischen KANJIDIC-Angaben übertragen. Korrekturen dort eintragen, dann `python3 tools/lexikon.py`.

## 0.4.1

- **Drucken:** `drucke()` legt alle Seiten als SVG bereit und ruft den Druckdialog auf. Im Artifact ist `window.print` gesperrt, erkannt am ausbleibenden `beforeprint`. Dann wird ein PDF mit Druckaufforderung gespeichert und der Weg fürs Gerät erklärt.

## 0.5.0

- **Shinkansen-Linien:** `tools/linien.py` liest Bahnhöfe und Verlauf aus station_database und passt sie mit derselben Projektion ein wie die Städte. Geteilte Abschnitte (Tokio bis Ōmiya, Tokio bis Takasaki) gehören zur Tōhoku- und Jōetsu-Linie und sind bei den anderen gepunktet. Fragen nach einem Bahnhof nehmen nur solche, an denen genau eine Linie hält.
- **Wiederholung:** Eine falsch beantwortete Kartenfrage kommt höchstens zweimal wieder.
- `src/ui/Kartenrahmen.tsx` trägt Zoom und Verschieben für beide Karten.

## 0.6.0

- **Verben:** 34 Einträge in `src/inhalt/verben.ts`, je ein kurzer Satz. Japanische Formen entstehen aus Stamm und Endung, Ausnahmen stehen in `ANDERS`. Die deutsche Beugung steht pro Verb in der Tabelle. たい und ほしい gibt es nur für «ich» und «wir».
- **Ton:** Person («私は») und Aussage sind getrennte Spuren, `sagFolge` setzt sie zusammen. So reichen 144 statt über 1000 Aufnahmen.
- **Lernkarten** haben die Kennung `v:`. Nach neuen Verben `tools/ton.py` und `tools/daten.py` laufen lassen (`pinsel.json` danach zurücksetzen).

## 0.6.2

- **Trockener Pinsel:** Jede der 72 Borsten zieht eine eigene, weich gerandete Spur in Strichrichtung, mit eigenem Tuschevorrat und versetztem Wechsel. Vorher wechselten alle gleichzeitig, das gab Querrisse. Züge laufen als Bogen durch die Messpunkte. Der Regler beginnt bei 0,25.

## 0.6.3

- **Icon:** «Brücke vor der Sonne» (Variante A, gewählt am 28.12.2026). Quelle ist `tools/icon.py`, es erzeugt SVG, PNG, Maske und `src/ui/Marke.tsx`.

## 0.7.0: Eigene Adresse
- kakehashi.taktland.ch bei Cyon, Quelle und Auslieferung über das öffentliche Repository `kakehashi`, gleiches Muster wie Steinkiste.
- Lernstand und Code liegen in `kakehashi-privat` neben dem Webordner und nie bei GitHub.
- Korrekturen: Die App stellt den Text mit Seite, Gerät und Version zusammen, der Benutzer fügt ihn im Chat ein.

## 0.7.1: Seitenzahlen und Heftrand
- Mehrseitige Drucke tragen unten in der Mitte klein «2 / 5». Einzelblätter und Registerblätter bleiben ohne Zahl, denn Registerblätter haben schon ihre Nummer.
- Heftrand für den Ordner: 20 mm, vorne links und auf der Rückseite rechts. «Beidseitig drucken» ist die Vorgabe und lässt sich ausschalten. Lernkarten bleiben mittig, sonst passen Vorder- und Rückseite nicht aufeinander. Registerblätter bekommen leere Rückseiten.

## 0.7.2: Kopfzeile und Grautöne
- Kein Feld «Name», das Datum nur auf der ersten Seite einer Serie.
- Graue Linie bis 97 % Helligkeit. «Vorlagen werden immer heller» ist die Vorgabe: von der gewählten Helligkeit bis 96 %.
- Heftrand neu 22 statt 20 mm.

## 0.7.3: Beginn auf einer Rückseite
- Schalter «Beginnt auf einer Rückseite»: Seite 1 hat den Heftrand rechts. Er gilt nur für den Moment und wird nicht gespeichert.

## 0.7.4: Zwei Reihen pro Blatt
- Der Schalter aus 0.7.3 ist wieder weg. Stattdessen druckt man zwei Kana-Reihen auf ein Blatt, vorne die eine, hinten die andere. Jede Reihe beginnt auf einer neuen Seite. Einzelne Reihen bleiben wählbar.
- Die Registerblätter für Kana führen dieselben Paare.

## 0.7.5: Mehr Luft
- 2 mm mehr Abstand zwischen den Zeichen, äusserer Rand 12 statt 8 mm. Die Kästchen passen sich leicht an (18 wird 17,6 mm), damit zehn pro Zeile bleiben und fünf Zeichen auf eine Seite gehen.

## 0.7.6: Quiz mit Reihenauswahl
- Hiragana und Katakana lassen sich im Quiz nach Reihen an- und abwählen. Die Wahl bleibt gespeichert und gilt auf allen Geräten. Falsche Antworten kommen aus denselben Reihen. Kleine Auswahlen laufen mehrmals durch.

## 0.7.7: Kompakte Auswahl auf dem Handy
- Android zeigt Auswahlfelder als bildschirmfüllende Liste, das lässt sich nicht gestalten. `Waehler` öffnet dort ein eigenes Blatt von unten mit kleinen Knöpfen. Laptop und iPad behalten das Systemmenü.
- Quiz: «Jedes einmal» stellt so viele Fragen, wie Zeichen gewählt sind. «Zuerst ansehen» zeigt alle gewählten Zeichen mit Umschrift und Ton.

## 0.7.8: Wörter erlesen
- Unter jeder Silbe steht ihr Laut, Abweichungen sind karminrot und werden in einem Satz erklärt (は als wa, langes う, kleines っ, ー, verschmolzene Silben).

## 0.7.9: Quiz ohne Hörfragen
- Schalter «Mit Hörfragen» bei der Aufgabe «Gemischt», bleibt gespeichert.
- Der Tageswechsel bleibt bei Mitternacht (mit Veikko besprochen).

## 0.8.0: Wörter suchen
- Suchspiel nach Veikkos Übungsheft: Die Umschrift steht oben, die Zeichen sucht man in einem Feld. Zu finden im Quiz unter «Aufgabe», nur für Hiragana und nur mit den gewählten Reihen.
- Eigene Wortliste `src/inhalt/suche.ts` ohne kleine Zeichen, damit eine Silbe genau ein Feld ist. Ton im Paket `suche` (`python3 tools/ton.py suche`).

## 0.8.1: Drei Schriften sichtbar
- Das erste Grammatikkapitel färbt die Schriften im Beispielsatz, zeigt echte Furigana und listet auf, was in welcher Schrift steht. Farbe ist nie der einzige Hinweis.

## 0.8.3: Lerntempo
- Alle Tonspuren neu im Lerntempo (vorher rund 8, jetzt rund 5 bis 6 Silben pro Sekunde), Stille am Anfang gekürzt. Der Regler «Sprechtempo» reicht bis zum Alltagstempo.

## 0.9.0: Auftaktbild
- Veikkos eigenes Bild (Brücke, Fuji, Kirschblüte) steht oben auf der Startseite. Der wachsende Garten ist zu «Fortschritt» umgezogen, die Meilensteine bleiben.

## 0.10.0: Lesetexte und freundlichere Gestaltung
- Neuer Bereich «Sprache → Lesen»: 20 kurze Texte, nach Kana-Reihen gestaffelt. Ein Test stellt sicher, dass kein Text ein Zeichen aus einer späteren Reihe enthält. Bewusst selbst geschrieben und einfach gehalten.
- Handy: niedrigere Reiter, kleinere Knöpfe und Titel. Startseite mit farbigen Kacheln, Schriftweg zweispaltig, Garten in Farbe.
- Farben aus dem Auftaktbild (Wasser, Pfirsich, Blüte, Wiese) nur als Akzente. Karminrot bleibt die Farbe für «hier weiter».

## 0.11.0: App teilen
- «App teilen» auf der Startseite und in den Einstellungen: QR-Code, Teilen-Menü, Link. Es geht nur die Adresse mit. Wer keinen Code eingibt, hat seinen Lernstand nur auf dem eigenen Gerät.
- Der Code gehört Veikko allein. Eigene Codes für weitere Personen gibt es noch nicht.
