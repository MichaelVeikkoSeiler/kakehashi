<?php
/* Holt neue Versionen von Kakehashi bei GitHub ab. Feste Quelle, jede Datei wird per SHA-256 geprüft. Lernstand, Werke und Zugang in «kakehashi-privat» bleiben unberührt.
   Die App ruft das beim Öffnen auf; von Hand geht es auch, indem man diese Adresse im Browser öffnet. Vorlage: Steinkiste. */
declare(strict_types=1);
ini_set('display_errors', '0');
define('QUELLE', getenv('KAKEHASHI_QUELLE') ?: 'https://raw.githubusercontent.com/MichaelVeikkoSeiler/kakehashi/main/');
define('PAUSE', (int) (getenv('KAKEHASHI_PAUSE') ?: 30)); // Sekunden zwischen zwei Nachfragen bei GitHub
header('Content-Type: application/json; charset=utf-8'); header('Cache-Control: no-store'); header('X-Content-Type-Options: nosniff');
function ende(int $code, array $a): never { http_response_code($code); echo json_encode($a, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES); exit; }
function hole(string $pfad): ?string {
    $c = curl_init(QUELLE . implode('/', array_map('rawurlencode', explode('/', $pfad))));
    curl_setopt_array($c, [CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 60, CURLOPT_CONNECTTIMEOUT => 8, CURLOPT_FOLLOWLOCATION => false, CURLOPT_USERAGENT => 'Kakehashi', CURLOPT_ENCODING => '', CURLOPT_FAILONERROR => true]);
    $b = curl_exec($c); return is_string($b) ? $b : null;
}
if (!function_exists('curl_init')) ende(501, ['fehler' => 'curl fehlt']);
$hier = dirname(__DIR__); $privat = getenv('KAKEHASHI_PRIVAT') ?: dirname($hier) . '/kakehashi-privat';
if (!is_dir($privat)) ende(503, ['fehler' => 'Der Ordner kakehashi-privat fehlt']);
$lager = $privat . '/neu'; $h = @fopen($privat . '/aktualisieren.lock', 'c+');
if (!$h) ende(500, ['fehler' => 'kakehashi-privat ist nicht beschreibbar']);
if (!flock($h, LOCK_EX | LOCK_NB)) ende(200, ['stand' => 'läuft schon']);
$alt = json_decode((string) stream_get_contents($h), true) ?: [];
$merke = function (array $a) use ($h): void { ftruncate($h, 0); rewind($h); fwrite($h, json_encode($a)); fflush($h); };
if (time() - (int) ($alt['zeit'] ?? 0) < PAUSE) ende(200, ['stand' => 'eben geprüft', 'name' => $alt['name'] ?? null]);
$merke(['zeit' => time()] + $alt); @set_time_limit(240); ignore_user_abort(true);

$roh = hole('stand.json'); if ($roh === null) ende(502, ['fehler' => 'GitHub ist nicht erreichbar']);
$s = json_decode($roh, true);
if (!is_array($s) || !is_int($s['version'] ?? null) || !is_string($s['name'] ?? null) || !is_array($s['dateien'] ?? null) || count($s['dateien']) < 20) ende(502, ['fehler' => 'Liste ungültig']);
$summe = hash('sha256', $roh); if (($alt['summe'] ?? '') === $summe) ende(200, ['stand' => 'aktuell', 'name' => $s['name']]);
if ($s['version'] < (int) ($alt['version'] ?? 0)) ende(200, ['stand' => 'aktuell', 'name' => $alt['name'] ?? '']); // GitHub liefert kurz noch die alte Liste

$los = [];
foreach ($s['dateien'] as $n => $x) {
    if (!is_string($n) || !is_string($x) || !preg_match('/^[0-9a-f]{64}$/D', $x) || !preg_match('~^(?:[A-Za-z0-9_-][A-Za-z0-9._-]*/)*(?:\.htaccess|[A-Za-z0-9_-][A-Za-z0-9._-]*)$~D', $n)) ende(502, ['fehler' => 'Name ungültig']);
    if (!is_file("$hier/$n") || hash_file('sha256', "$hier/$n") !== $x) $los[$n] = $x;
}
/* Zuerst alles holen und prüfen, erst danach austauschen */
if ($los && !is_dir($lager) && !@mkdir($lager, 0700)) ende(500, ['fehler' => 'Lager nicht beschreibbar']);
foreach ($los as $n => $x) {
    if (is_file("$lager/$x") && hash_file('sha256', "$lager/$x") === $x) continue;
    $b = hole('app/' . $n); if ($b === null || hash('sha256', $b) !== $x) ende(502, ['fehler' => 'Noch nicht vollständig bei GitHub, später nochmals', 'datei' => $n]);
    if (file_put_contents("$lager/$x", $b) !== strlen($b)) ende(500, ['fehler' => 'Kein Platz']);
}
$letzte = ['index.html' => 1, 'sw.js' => 2]; // sw.js zuletzt: erst dann melden die Geräte die neue Version
uksort($los, fn($a, $b) => [$letzte[$a] ?? 0, $a] <=> [$letzte[$b] ?? 0, $b]);
foreach ($los as $n => $x) {
    $o = dirname("$hier/$n"); if (!is_dir($o)) mkdir($o, 0755, true);
    if (!copy("$lager/$x", "$hier/$n.neu~") || !rename("$hier/$n.neu~", "$hier/$n")) ende(500, ['fehler' => 'Konnte nicht schreiben', 'datei' => $n]);
    if (function_exists('opcache_invalidate')) @opcache_invalidate("$hier/$n", true);
}
foreach (glob("$lager/*") ?: [] as $f) @unlink($f); @rmdir($lager);
/* Alte Programmteile tragen einen Fingerabdruck im Namen und werden nicht mehr gebraucht */
foreach (glob("$hier/assets/*") ?: [] as $f) if (!isset($s['dateien']['assets/' . basename($f)])) @unlink($f);
$merke(['zeit' => time(), 'summe' => $summe, 'version' => $s['version'], 'name' => $s['name']]);
ende(200, ['stand' => $los ? 'aktualisiert' : 'aktuell', 'name' => $s['name'], 'dateien' => count($los)]);
