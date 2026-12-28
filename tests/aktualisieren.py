"""Aktualisierung vom Webspace aus, mit einem nachgestellten GitHub. python3 tests/aktualisieren.py (vorher npm run build && python3 tools/stand.py)"""
import asyncio, json, os, pathlib, shutil, subprocess, sys, tempfile, time, hashlib
from playwright.async_api import async_playwright
F = []; O = os.environ.get('BILDER', '/tmp/')
def gut(b, t): print(('ok   ' if b else 'FEHLER ') + t); b or F.append(t)
T = pathlib.Path(tempfile.mkdtemp()); G = T / 'github'; W = T / 'web/kakehashi'; P = T / 'web/kakehashi-privat'; D = pathlib.Path('.').resolve()
shutil.copytree('app', W); P.mkdir(); (P / 'config.php').write_text("<?php return ['passwort' => 'abcd-efgh-jkmn-pqrs'];"); G.mkdir(); shutil.copytree('app', G / 'app'); shutil.copy('stand.json', G)
E = {**os.environ, 'KAKEHASHI_WURZEL': str(W), 'KAKEHASHI_QUELLE': 'http://localhost:4184/', 'KAKEHASHI_PAUSE': '1', 'KAKEHASHI_CONFIG': str(P / 'config.php'), 'KAKEHASHI_PRIVAT': str(P), 'PHP_CLI_SERVER_WORKERS': '4'}
S = [subprocess.Popen([sys.executable, '-m', 'http.server', '4184', '-d', str(G)], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL), subprocess.Popen(['php', '-S', 'localhost:4183', str(D / 'tests/router.php')], env=E, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)]; time.sleep(1.2)
def neue(name, kaputt=False):
  i = G / 'app/index.html'; i.write_text(i.read_text().replace('</title>', ' ' + name + '</title>', 1)); alt = next((G / 'app/assets').glob('index-*.js')); n = alt.with_name('index-NEU' + name.replace('.', '') + '.js'); alt.rename(n); i.write_text(i.read_text().replace(alt.name, n.name)); w = G / 'app/sw.js'; w.write_text(w.read_text().replace(alt.name, n.name).replace("kakehashi-", "kakehashi-n" + name, 1))
  j = json.loads((G / 'stand.json').read_text()); a = G / 'app'; j['dateien'] = {p.relative_to(a).as_posix(): hashlib.sha256(p.read_bytes()).hexdigest() for p in a.rglob('*') if p.is_file()}; j['version'] += 1; j['name'] = name
  if kaputt: j['dateien']['index.html'] = '0' * 64
  (G / 'stand.json').write_text(json.dumps(j)); return alt.name, n.name
async def main():
  async with async_playwright() as p:
    b = await p.chromium.launch(); c = await b.new_context(viewport={'width': 412, 'height': 900}); await c.grant_permissions(['clipboard-read', 'clipboard-write'], origin='http://localhost:4183'); g = await c.new_page(); g.on('pageerror', lambda e: gut(False, str(e))); await g.goto('http://localhost:4183/'); await g.wait_for_selector('text=noch nicht verbunden'); await g.screenshot(path=O + 'e-start.png')
    await g.click('text=Code eingeben'); await g.fill('[aria-label="Dein Code"]', ' abcd-efgh-jkmn-pqrs '); await g.click('text=Verbinden'); await g.wait_for_selector('text=Abgeglichen um'); gut((P / 'daten/stand.json').exists(), 'Code verbindet das Gerät'); await g.screenshot(path=O + 'e-ein.png')
    await g.evaluate('navigator.serviceWorker.ready.then(() => 1)'); await g.reload(); await g.wait_for_timeout(800)
    await g.click('text=Nach neuer Version suchen'); await g.wait_for_selector('text=Du hast die neuste Version.'); gut(True, 'Ohne neue Version bleibt alles')
    await asyncio.sleep(1.1); alt, neu = neue('9.0.1'); await g.click('text=Nach neuer Version suchen'); await g.wait_for_selector('.update', timeout=20000); gut((W / 'assets' / neu).exists() and not (W / 'assets' / alt).exists(), 'Webspace holt die neue Version und räumt auf'); await g.screenshot(path=O + 'e-neu.png'); await g.click('.update button'); await g.wait_for_timeout(1500); gut('9.0.1' in await g.title(), 'Gerät zeigt nach «Neu laden» die neue Version'); gut((P / 'daten/stand.json').exists() and (P / 'config.php').exists(), 'Lernstand und Code bleiben')
    await asyncio.sleep(1.1); neue('9.0.2', True); r = await g.evaluate("fetch('api/aktualisieren.php', { method: 'POST' }).then(r => r.json())"); gut('fehler' in r and '9.0.2' not in (W / 'index.html').read_text(), 'Halb angekommene Version wird nicht übernommen')
    await g.goto('http://localhost:4183/#schrift'); await g.wait_for_selector('h1'); await g.click('.kopf [aria-label="Korrektur melden"]'); await g.fill('#korrektur-text', 'Der Pinsel ist zu dick'); await g.screenshot(path=O + 'e-korr.png'); await g.click('text=Für Claude kopieren'); await g.wait_for_timeout(200); x = await g.evaluate('navigator.clipboard.readText()'); gut('Der Pinsel ist zu dick' in x and '#schrift' in x and 'Version' in x, 'Korrektur wird mit Seite und Gerät kopiert'); await b.close()
try: asyncio.run(main())
finally: [s.terminate() for s in S]
print('Fehler:', len(F)); sys.exit(bool(F))
