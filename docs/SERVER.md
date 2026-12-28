# Server auf Cyon (freiwillig)

Damit bleiben Handy, iPad und Computer auf demselben Stand, und die freien Gespräche mit Claude funktionieren. Ohne Einrichtung läuft die App normal weiter.

1. Lege neben den Ordner deiner Webapp einen Ordner `kakehashi-privat`. **Neben, nicht hinein.** Liegt die App unter `~/public_html/kakehashi`, dann wäre `~/public_html/kakehashi-privat` richtig.
2. Kopiere aus `server/` zwei Dateien hinein: `.htaccess` und `config.beispiel.php`. Benenne die zweite um in `config.php`.
3. Öffne `config.php` und trage bei `passwort` ein eigenes Passwort mit mindestens 12 Zeichen ein.
4. Für Dialoge: Erstelle in der Claude Console einen API-Schlüssel, setze dort ein Ausgabenlimit und trage den Schlüssel bei `claude_schluessel` ein. Das kostet pro Nutzung, unabhängig von deinem Claude-Abo.
5. App öffnen, Einstellungen, «Geräte abgleichen», Passwort eingeben. Auf jedem Gerät wiederholen.

Prüfe danach, dass `https://deine-adresse/../kakehashi-privat/daten/stand.json` im Browser **nicht** erreichbar ist (Fehler 403 oder 404).

## Wie es funktioniert

- `api/api.php` nimmt nur Anfragen mit deinem Passwort an. Nach zehn Fehlversuchen ist die Adresse 15 Minuten gesperrt.
- Der Lernstand wird zusammengeführt. Hat ein anderes Gerät inzwischen gespeichert, holt die App zuerst dessen Stand.
- Vom Lernstand bleiben sieben Tagesstände liegen (`stand-1.json` bis `stand-7.json`).
- Der API-Schlüssel bleibt auf dem Server und erscheint nie im Browser. `dialoge_pro_tag` begrenzt die Nutzung.
- Grosse Scans brauchen in PHP `post_max_size` von mindestens 40 MB.

## Aktualisierung über GitHub (ab 0.7.0)

Die Adresse holt neue Versionen selbst ab: `npm run build && python3 tools/stand.py`, committen, nach `main` pushen. `app/` ist die fertige Webapp, `stand.json` die Liste mit Prüfsummen. `api/aktualisieren.php` läuft beim Öffnen der App, tauscht nur geänderte Dateien und fasst `kakehashi-privat` nicht an. Test: `python3 tests/aktualisieren.py`.
