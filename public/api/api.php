<?php
/* Kakehashi-Server: Abgleich zwischen eigenen Geräten und Weiterleitung der Dialoge an Claude.
   Einrichtung: siehe docs/SERVER.md. Ohne config.php antwortet er immer mit 503. */
declare(strict_types=1);
ini_set('display_errors', '0'); header('Cache-Control: no-store'); header('X-Content-Type-Options: nosniff');
function ende(int $c, $x = null, array $k = []) { http_response_code($c); foreach ($k as $h) header($h); if (is_string($x)) echo $x; elseif ($x !== null) { header('Content-Type: application/json'); echo json_encode($x, JSON_UNESCAPED_UNICODE); } exit; }
$pfad = getenv('KAKEHASHI_CONFIG') ?: dirname(__DIR__, 2) . '/kakehashi-privat/config.php';
if (!is_file($pfad)) ende(503); $C = require $pfad;
if (!is_array($C) || strlen((string)($C['passwort'] ?? '')) < 12) ende(503);
$D = rtrim((string)($C['daten'] ?? dirname($pfad) . '/daten'), '/'); if (!is_dir("$D/werke") && !@mkdir("$D/werke", 0700, true)) ende(500);
if (!is_file("$D/.htaccess")) file_put_contents("$D/.htaccess", "Require all denied\n");

/* Bremse gegen Durchprobieren: zehn Fehlversuche pro Adresse in 15 Minuten */
$bf = "$D/versuche.json"; $ip = hash('sha256', ($_SERVER['REMOTE_ADDR'] ?? '') . $C['passwort']);
$sperre = fopen("$D/sperre", 'c'); flock($sperre, LOCK_EX);
$V = array_filter(json_decode((string)@file_get_contents($bf), true) ?: [], fn($v) => $v[1] > time() - 900);
if (($V[$ip][0] ?? 0) >= 10) ende(429);
if (!hash_equals((string)$C['passwort'], (string)($_SERVER['HTTP_X_KAKEHASHI'] ?? ''))) { $V[$ip] = [($V[$ip][0] ?? 0) + 1, time()]; file_put_contents($bf, json_encode($V)); ende(401); }
if (isset($V[$ip])) { unset($V[$ip]); file_put_contents($bf, json_encode($V)); }

$a = $_GET['a'] ?? ''; $m = $_SERVER['REQUEST_METHOD'];
$lies = function (int $max) { $t = file_get_contents('php://input', false, null, 0, $max + 1); if (strlen($t) > $max) ende(413); json_decode($t); if (json_last_error()) ende(400); return $t; };
$schreib = function (string $f, string $t) { $n = "$f.neu"; if (file_put_contents($n, $t) !== strlen($t) || !rename($n, $f)) ende(500); };
$sf = "$D/stand.json"; $marke = fn() => is_file($sf) ? hash_file('sha256', $sf) : 'leer';

if ($a === 'lage') ende(200, ['dialog' => !empty($C['claude_schluessel'])]);
if ($a === 'stand' && $m === 'GET') ende(200, is_file($sf) ? file_get_contents($sf) : '', ['X-Stand: ' . $marke()]);
if ($a === 'stand' && $m === 'PUT') { if (($_SERVER['HTTP_X_STAND'] ?? '') !== $marke()) ende(409); $t = $lies(5000000); if (is_file($sf)) copy($sf, "$D/stand-" . date('N') . '.json'); $schreib($sf, $t); ende(204); }
if ($a === 'werke') { $o = []; foreach (glob("$D/werke/*.zeit") as $f) { $x = json_decode((string)file_get_contents($f), true); if ($x) $o[$x[0]] = $x[1]; } ende(200, (object)$o); }
if ($a === 'werk') {
  $id = (string)($_GET['id'] ?? ''); if ($id === '' || strlen($id) > 80) ende(400); $f = "$D/werke/" . hash('sha256', $id);
  if ($m === 'GET') { if (!is_file("$f.json")) ende(404); header('Content-Type: application/json'); readfile("$f.json"); exit; }
  if ($m === 'PUT') { $schreib("$f.json", $lies(40000000)); $schreib("$f.zeit", json_encode([$id, (int)($_SERVER['HTTP_X_ZEIT'] ?? 1)])); ende(204); }
  if ($m === 'DELETE') { @unlink("$f.zeit"); @unlink("$f.json"); ende(204); }
}
if ($a === 'dialog' && $m === 'POST') {
  if (empty($C['claude_schluessel'])) ende(503); $x = json_decode($lies(20000), true); if (!is_string($x['text'] ?? null)) ende(400);
  $zf = "$D/dialoge.json"; $z = json_decode((string)@file_get_contents($zf), true) ?: []; $h = date('Y-m-d'); $n = $z[$h] ?? 0; if ($n >= (int)($C['dialoge_pro_tag'] ?? 100)) ende(429); file_put_contents($zf, json_encode([$h => $n + 1])); flock($sperre, LOCK_UN);
  $c = curl_init($C['claude_adresse'] ?? 'https://api.anthropic.com/v1/messages'); curl_setopt_array($c, [CURLOPT_POST => true, CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 60, CURLOPT_HTTPHEADER => ['content-type: application/json', 'anthropic-version: 2023-06-01', 'x-api-key: ' . $C['claude_schluessel']], CURLOPT_POSTFIELDS => json_encode(['model' => $C['claude_modell'] ?? 'claude-haiku-5-5', 'max_tokens' => 1500, 'messages' => [['role' => 'user', 'content' => $x['text']]]])]);
  $r = curl_exec($c); $code = curl_getinfo($c, CURLINFO_HTTP_CODE); if ($code !== 200) { error_log("Kakehashi: Claude antwortet mit $code"); ende(502); }
  $t = ''; foreach (json_decode((string)$r, true)['content'] ?? [] as $b) if (($b['type'] ?? '') === 'text') $t .= $b['text']; $i = strpos($t, '{'); $j = strrpos($t, '}'); $o = $i === false || $j === false ? null : json_decode(substr($t, $i, $j - $i + 1), true); is_array($o) ? ende(200, $o) : ende(502);
}
ende(404);
