<?php
/* Diese Datei als config.php in den Ordner «kakehashi-privat» legen, NEBEN den Ordner der Webapp, nie hinein. */
return [
  'passwort' => '',            // mindestens 12 Zeichen, denkst du dir selbst aus und gibst es auf jedem Gerät ein
  'claude_schluessel' => '',   // freiwillig, für Dialoge: API-Schlüssel aus der Claude Console. Kostet pro Nutzung
  'claude_modell' => 'claude-haiku-5-5',
  'dialoge_pro_tag' => 100,    // Kostenbremse
];
