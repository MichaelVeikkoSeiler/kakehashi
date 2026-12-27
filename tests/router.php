<?php /* Testserver: liefert dist/ mit denselben Kopfzeilen wie .htaccess und führt api.php aus. */
$d = dirname(__DIR__) . '/dist'; $p = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
if ($p === '/api/api.php') { require "$d/api/api.php"; return true; }
if ($p === '/claude-attrappe') { header('Content-Type: application/json'); $x = json_decode(file_get_contents('php://input'), true); echo json_encode(['content' => [['type' => 'text', 'text' => 'Gern: {"ja":"いらっしゃいませ。","romaji":"irasshaimase.","de":"Willkommen.","korrektur":"","idee":"こんにちは (konnichiwa) Guten Tag <b>x</b>"}']]]); return true; }
if ($p === '/') $p = '/index.html'; $f = realpath($d . $p); if (!$f || !str_starts_with($f, $d) || !is_file($f)) { http_response_code(404); return true; }
preg_match_all('/Header set (\S+) "([^"]+)"/', file_get_contents("$d/.htaccess"), $h, PREG_SET_ORDER); foreach ($h as $x) if ($x[1] !== 'Cache-Control') header("$x[1]: $x[2]");
$t = ['html' => 'text/html; charset=utf-8', 'js' => 'text/javascript', 'css' => 'text/css', 'json' => 'application/json', 'woff2' => 'font/woff2', 'png' => 'image/png', 'mp3' => 'audio/mpeg', 'webmanifest' => 'application/manifest+json']; header('Content-Type: ' . ($t[pathinfo($f, PATHINFO_EXTENSION)] ?? 'application/octet-stream')); readfile($f); return true;
