# Hinweise für Claude Code

- Texte auf Deutsch, Schweizer Rechtschreibung, kein Eszett.
- Zuerst `docs/ENTSCHEIDE.md` und `docs/ROADMAP.md` lesen. Neue Grundsatzentscheide dort ergänzen und vorher mit Veikko abstimmen.
- Bestehende Kennungen (`k:あ`, `j:山`, `w:みず/水`) nie ändern: An ihnen hängen Lernstände.
- Keine Strichfolgen, Lesungen oder Etymologien erfinden. Quelle in `docs/LIZENZEN.md` eintragen.
- Keine funktionslosen Platzhalter.
- Vor jedem Commit `npm test` und `npm run build`.

Weitere Tests: `python3 tests/laptop.py` (Laptop ohne Stift, Kartenkurs, Themen, Archiv, Klänge).
