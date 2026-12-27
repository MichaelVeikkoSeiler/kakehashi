# Kakehashi 架け橋

Persönliche Lernumgebung für japanische Sprache, Schrift und Kalligrafie. Deutsch mit Schweizer Rechtschreibung, für Handy, Tablet und Desktop.

## Starten

```
npm install
npm run dev      # Entwicklung
npm test         # Tests der Kernlogik
npm run build    # baut die fertige Webapp nach dist/
```

Durchlauf im Browser: `npm run build`, dann `python3 tests/browser.py` und `python3 tests/konto.py` (brauchen Playwright und PHP).

## Aufbau

| Ordner | Inhalt |
| --- | --- |
| `src/inhalt` | Lerninhalte: Kana, Kanji, Wörter, Sätze, Kultur, Lernweg |
| `src/kern` | Logik ohne Oberfläche: Lernsystem, Speicher, Umschrift, Strichprüfung, Sprache, Druck |
| `src/atelier` | Stifteingabe, Pinsel, Schreibansicht |
| `src/ui` | Gemeinsame Bausteine, Lernsitzung, Garten |
| `src/seiten` | Eine Datei pro Bereich |
| `public/ton` | Referenz-Tonspuren und Tonhöhen (erzeugt mit `tools/ton.py`) |
| `public/api`, `server` | Freiwilliger Server, siehe `docs/SERVER.md` |
| `public/data` | Strichdaten, Pinselvorlagen, Lesungen, Karte (erzeugt mit `tools/daten.py` und `tools/lexikon.py`) |

## Auf Cyon veröffentlichen

1. Im my.cyon eine Subdomain anlegen, zum Beispiel `kakehashi.deinedomain.ch`, und HTTPS einschalten. Ohne HTTPS gehen Mikrofon, Offline-Betrieb und Installation nicht.
2. `npm run build` ausführen.
3. Den **Inhalt** von `dist/` in den Ordner der Subdomain laden, auch die versteckte Datei `.htaccess`.
4. Adresse auf dem Gerät öffnen. Android Chrome: Menü, «App installieren». iPad Safari: Teilen, «Zum Home-Bildschirm».

Bleib bei einer Adresse. Lernstand und Werke hängen an ihr und ziehen nur mit einer Sicherungsdatei um.
