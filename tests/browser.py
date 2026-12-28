"""Durchlauf im Browser: python3 tests/browser.py (vorher: npm run build, der Testserver startet selbst und braucht PHP)"""
import asyncio, json, os, shutil, subprocess, sys, tempfile, time, urllib.request, zipfile
from playwright.async_api import async_playwright
O = os.environ.get('BILDER', '/tmp/') ; U = 'http://localhost:4173/'
T = tempfile.mkdtemp(); open(T + '/config.php', 'w').write("<?php return ['passwort' => 'geheim-geheim-1', 'daten' => '%s/daten', 'claude_schluessel' => 'x', 'claude_adresse' => 'http://localhost:4173/claude-attrappe'];" % T)
SRV = subprocess.Popen(['php', '-d', 'post_max_size=50M', '-S', 'localhost:4173', 'tests/router.php'], env={**os.environ, 'KAKEHASHI_CONFIG': T + '/config.php', 'PHP_CLI_SERVER_WORKERS': '6'}, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
PEN = """async ([pts, typ, druck, id]) => { const c = document.querySelector('.s-blatt canvas'), r = c.getBoundingClientRect(); const f = (n, p, i) => c.dispatchEvent(new PointerEvent(n, {bubbles:true, cancelable:true, pointerId:id, pointerType:typ, pressure:n==='pointerup'?0:druck?p[2]:.5, clientX:r.left+p[0]*r.width, clientY:r.top+p[1]*r.width, buttons:1, width:typ==='touch'?20:1, height:20}));
 f('pointerdown', pts[0]); for (const p of pts.slice(1)) { await new Promise(x => setTimeout(x, 8)); f('pointermove', p); } f('pointerup', pts.at(-1)); }"""
def gut(b, t): print(('ok   ' if b else 'FEHLER ') + t); globals().__setitem__('F', globals().get('F', 0) + (not b))
async def main():
  async with async_playwright() as p:
    b = await p.chromium.launch()
    c = await b.new_context(viewport={'width': 412, 'height': 915}, has_touch=True, is_mobile=True, device_scale_factor=2); c.set_default_timeout(6000); g = await c.new_page(); g.on('pageerror', lambda e: gut(False, 'Skriptfehler ' + str(e))); g.on('console', lambda m: m.type == 'error' and gut(False, m.text))
    await g.goto(U); await g.wait_for_selector('h1'); await g.wait_for_timeout(500)
    for h in ['start', 'start-fortschritt', 'schrift', 'schrift-k', 'schrift-j', 'schrift-lexikon', 'sprache', 'sprache-woerter', 'sprache-saetze', 'sprache-grammatik', 'sprache-reisen', 'atelier', 'atelier-scan', 'atelier-werke', 'atelier-shodo', 'japan', 'japan-geschichte', 'japan-bahn', 'japan-karte', 'drucken', 'einstellungen']:
      await g.goto(U + '#' + h); await g.wait_for_timeout(350); gut(await g.evaluate('document.documentElement.scrollWidth') <= 412, h + ' passt in die Breite'); await g.screenshot(path=O + h + '.png')
    # Lektion
    await g.goto(U + '#start'); await g.click('.start .haupt'); STR = dict(json.load(open('public/data/striche.json')))
    n = 0
    for i in range(60):
      if not await g.query_selector('dialog'): break
      if await g.query_selector('dialog .antworten button:not([disabled])'):
        if n == 0: gut(len(await g.query_selector_all('.antworten button')) == 3, 'drei Antworten'); await g.screenshot(path=O + 'frage.png')
        n += 1; await g.click('.antworten button')
      elif await g.query_selector('dialog .feld'):
        z = (await (await g.query_selector('.feld')).get_attribute('aria-label'))[-1]; r = await (await g.query_selector('.feld')).bounding_box()
        for s in STR[z]:
          pt = [(s[0], s[1])]; x, y = s[0], s[1]
          for k in range(2, len(s), 6):
            a = s[k:k+6]
            for t in (.25, .5, .75, 1): u = 1 - t; pt.append(tuple(u**3*q + 3*u*u*t*a[d] + 3*u*t*t*a[d+2] + t**3*a[d+4] for d, q in ((0, x), (1, y))))
            x, y = a[4], a[5]
          q = [(r['x'] + a/109*r['width'], r['y'] + b2/109*r['height']) for a, b2 in pt]
          await g.mouse.move(*q[0]); await g.mouse.down(); [await g.mouse.move(*k) for k in q[1:]]; await g.mouse.up()
        await g.wait_for_timeout(60); t = await g.inner_text('.hinweis'); 
        if i < 3: gut('Sauber' in t, 'Schreibfeld erkennt ' + z); await g.screenshot(path=O + 'feld.png')
      elif await g.query_selector('dialog input:not([disabled])'): await g.fill('dialog input', 'a'); await g.press('dialog input', 'Enter')
      k = await g.query_selector('dialog .aufgabe > .haupt, dialog .reihe .haupt, dialog .d-body > .haupt'); 
      if k: await k.click()
      await g.wait_for_timeout(40)
    gut(not await g.query_selector('dialog'), 'Lektion läuft bis zum Schluss'); await g.wait_for_timeout(100); gut('5' in await g.inner_text('.zahlen'), 'fünf Zeichen gelernt')
    await g.wait_for_timeout(500); await g.reload(); await g.wait_for_selector('.zahlen'); gut('5' in await g.inner_text('.zahlen'), 'Lernstand übersteht Neuladen')
    # Atelier: Finger darf nicht scrollen
    await g.goto(U + '#atelier'); await g.wait_for_timeout(300); await g.click('.vorlagen button'); await g.wait_for_selector('.s-blatt canvas'); await g.wait_for_timeout(600)
    cdp = await c.new_cdp_session(g); r = await (await g.query_selector('.s-blatt canvas')).bounding_box(); X, Y = r['x'] + 60, r['y'] + 50; vor = await g.evaluate('scrollY')
    await cdp.send('Input.dispatchTouchEvent', {'type': 'touchStart', 'touchPoints': [{'x': X, 'y': Y}]})
    for i in range(20): await cdp.send('Input.dispatchTouchEvent', {'type': 'touchMove', 'touchPoints': [{'x': X + i*4, 'y': Y + i*12}]})
    await cdp.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []}); await g.wait_for_timeout(100)
    tinte = "() => { const c = document.querySelector('.s-blatt canvas'), d = c.getContext('2d').getImageData(0,0,c.width,c.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 60) n++; return n }"
    t1 = await g.evaluate(tinte); gut(t1 > 500 and await g.evaluate('scrollY') == vor, 'Finger zeichnet ganzen Strich ohne Scrollen'); await g.click('[aria-label="Rückgängig"]'); gut(await g.evaluate(tinte) == 0, 'Rückgängig leert'); await g.click('[aria-label="Wiederholen"]'); gut(await g.evaluate(tinte) == t1, 'Wiederholen zeichnet identisch'); await g.click('[aria-label="Neues Blatt"]')
    # Stift mit Druck: 永
    z = STR['永']; 
    for s in z:
      pt = []; x, y = s[0], s[1]; N = (len(s) - 2) // 6
      for k in range(2, len(s), 6):
        a = s[k:k+6]
        for j in range(14): 
          t = (j + 1) / 14; u = 1 - t; ff = ((k - 2) / 6 + t) / N; q = [u**3*o + 3*u*u*t*a[d] + 3*u*t*t*a[d+2] + t**3*a[d+4] for d, o in ((0, x), (1, y))]; pt.append([.07 + .86*q[0]/109, .07 + .86*q[1]/109, .45 + .3*abs(.5 - ff) - (.42 * max(0, ff - .75) / .25 if s is not z[1] else 0)])
        x, y = a[4], a[5]
      await g.evaluate(PEN, [pt, 'pen', True, 7])
    gut(await g.evaluate("document.querySelector('.melde').textContent.includes('Stift erkannt')"), 'Stift erkannt'); t2 = await g.evaluate(tinte); await g.evaluate(PEN, [[[.2, .2, .5], [.8, .8, .5]], 'touch', False, 9]); gut(await g.evaluate(tinte) == t2, 'Handballen wird ignoriert'); await g.wait_for_timeout(200)
    await g.click('text=Prüfen'); await g.wait_for_timeout(100); print('     ', (await g.inner_text('.s-urteil')).replace('\n', ' ')); await g.screenshot(path=O + 'atelier-an.png')
    await g.click('.s-fuss .haupt'); await g.wait_for_timeout(700); await g.set_viewport_size({'width': 915, 'height': 412}); await g.wait_for_timeout(300); gut(abs(await g.evaluate(tinte)) > 500, 'Drehen behält die Tinte'); await g.screenshot(path=O + 'quer.png'); await g.set_viewport_size({'width': 412, 'height': 915}); await g.click('[aria-label="Schliessen"]'); await g.goto(U + '#atelier-werke'); await g.wait_for_timeout(300); gut(len(await g.query_selector_all('.galerie button')) == 1, 'Werk gesichert'); await g.reload(); await g.wait_for_timeout(500); gut(len(await g.query_selector_all('.galerie button')) == 1, 'Werk übersteht Neuladen')
    # Sicherung in frischen Browser
    await g.goto(U + '#einstellungen'); await g.wait_for_timeout(200)
    async with g.expect_download() as d: await g.click('text=Sicherung speichern')
    await (await d.value).save_as(O + 'sicherung.json')
    c2 = await b.new_context(viewport={'width': 1194, 'height': 834}, color_scheme='dark', device_scale_factor=1); c2.set_default_timeout(6000); await c2.add_init_script("localStorage.setItem('kakehashi-zeichnen', 'ja')"); h = await c2.new_page(); h.on('pageerror', lambda e: gut(False, 'Skriptfehler ' + str(e))); await h.goto(U + '#einstellungen'); await h.wait_for_selector('input[type=file]', state='attached')
    await h.set_input_files('input[type=file]', O + 'sicherung.json'); await h.wait_for_timeout(700); await h.goto(U + '#atelier-werke'); await h.wait_for_timeout(300); gut(len(await h.query_selector_all('.galerie button')) == 1, 'Sicherung bringt Werk auf neues Gerät'); await h.goto(U + '#start'); await h.wait_for_timeout(300); gut('5' in await h.inner_text('.zahlen'), 'Sicherung bringt Lernstand'); await h.screenshot(path=O + 'd-start.png')
    await h.goto(U + '#atelier'); await h.click('.vorlagen button:nth-child(7)'); await h.wait_for_timeout(500); await h.evaluate(PEN, [[[.2 + i*.02, .5 + .1*((i % 7)/7), .2 + i*.02] for i in range(30)], 'pen', True, 3]); await h.click('.werkzeug:last-child'); await h.wait_for_timeout(200); await h.screenshot(path=O + 'd-atelier.png')
    # PDF und offline
    await h.goto(U + '#drucken'); await h.reload(); await h.wait_for_selector('.a4')
    async with h.expect_download() as d: await h.click('text=PDF speichern')
    await (await d.value).save_as(O + 'blatt.pdf'); gut(os.path.getsize(O + 'blatt.pdf') > 5000, 'PDF erstellt'); await h.screenshot(path=O + 'd-drucken.png')
    await h.evaluate('navigator.serviceWorker.ready'); await h.wait_for_timeout(1500); await h.reload(); await h.wait_for_timeout(300); await c2.set_offline(True); await h.goto(U + '#start'); await h.reload(); await h.wait_for_timeout(500); gut(await h.query_selector('.zahlen') is not None, 'startet offline'); await h.goto(U + '#drucken'); await h.wait_for_timeout(500); gut(await h.query_selector('.a4') is not None, 'Blätter gehen offline')
    await h.goto(U + '#sprache'); await h.wait_for_timeout(400); gut(await h.evaluate("fetch('ton/woerter.mp3').then(r => r.ok)"), 'Tonspuren gehen offline')
    # Ton
    await g.goto(U + '#sprache'); await g.reload(); await g.wait_for_timeout(500); await g.evaluate("window.L = []; const p = Audio.prototype.play; Audio.prototype.play = function () { L.push(this.src.slice(0, 5)); return p.call(this); }; 1"); await g.click('details[open] .liste .icon'); await g.wait_for_timeout(700); gut('blob:' in await g.evaluate('L'), 'Referenzspur wird abgespielt')
    await g.click('details[open] .liste li:nth-child(6) .icon:last-child'); await g.wait_for_timeout(400); gut(await g.query_selector('.melodie') is not None, 'Tonhöhe sichtbar'); await g.screenshot(path=O + 'sprich.png'); await g.click('[aria-label="Schliessen"]')
    # Reiseszene
    await g.goto(U + '#sprache-reisen'); await g.wait_for_timeout(300); await g.click('.szenen button:nth-child(4)'); 
    for i in range(3):
      for k in range(3):
        if await g.query_selector('dialog .reihe .haupt'): break
        b2 = await g.query_selector_all('dialog .antworten button'); await b2[k].click(); await g.wait_for_timeout(80)
        if i == 1 and k == 0: await g.screenshot(path=O + 'szene.png')
      await g.click('dialog .reihe .haupt'); await g.wait_for_timeout(80)
    gut('auf Anhieb' in await g.inner_text('dialog'), 'Reiseszene läuft durch'); await g.click('dialog .d-body > .haupt')
    # Scan: schiefes Blatt auf dunklem Tisch
    f = await c.new_page(); await f.set_viewport_size({'width': 900, 'height': 1200}); await f.set_content('<style>body{margin:0;background:#33291f;height:100vh}div{position:absolute;left:150px;top:130px;width:600px;height:850px;background:linear-gradient(120deg,#f1ece0,#b9b2a2);transform:perspective(1500px) rotateX(16deg) rotateZ(-7deg);font:520px Klee One,Noto Serif CJK JP;color:#1a1714;display:grid;place-items:center}</style><div>永</div>'); await f.wait_for_timeout(300); await f.screenshot(path=O + 'foto.jpg', type='jpeg', quality=90); await f.close()
    await g.goto(U + '#atelier-scan'); await g.wait_for_timeout(200); await g.set_input_files('input[data-bild]', O + 'foto.jpg'); await g.wait_for_selector('.griff'); gut('ist erkannt' in await g.inner_text('.scan'), 'Papierrand erkannt'); await g.wait_for_timeout(200); await g.screenshot(path=O + 'scan1.png')
    r = await (await g.query_selector('.griff')).bounding_box(); await g.mouse.move(r['x'] + 26, r['y'] + 26); await g.mouse.down(); await g.mouse.move(r['x'] + 46, r['y'] + 46); await g.wait_for_timeout(100); gut(await g.query_selector('.lupe') is not None, 'Ecke ziehen mit Lupe'); await g.mouse.move(r['x'] + 26, r['y'] + 26); await g.mouse.up()
    await g.click('text=Gerade richten'); await g.wait_for_timeout(700); await g.screenshot(path=O + 'scan2.png'); await g.click('text=Weiter'); await g.fill('.scan input >> nth=0', '永'); await g.fill('.scan input >> nth=2', 'Probe'); await g.click('text=Werk sichern'); await g.wait_for_selector('.galerie', timeout=9000); await g.wait_for_timeout(300); gut(len(await g.query_selector_all('.galerie button')) == 2, 'Scan liegt im Portfolio'); await g.screenshot(path=O + 'werke.png')
    await g.click('.galerie button:has-text("Papier")'); await g.click('text=Untersuchen'); await g.wait_for_selector('.ueber', timeout=9000); await g.wait_for_timeout(300); print('     ', (await g.inner_text('.loesung')).replace('\n', ' ')); await g.screenshot(path=O + 'pruefen.png'); await g.click('text=Original'); await g.click('[aria-label="Favorit"]'); await g.click('[aria-label="Schliessen"]')
    await g.click('text=Vergleichen'); [await x.click() for x in await g.query_selector_all('.galerie button')]; await g.click('text=Nebeneinander sehen'); await g.click('text=Übereinander'); await g.wait_for_timeout(200); gut(await g.query_selector('.schieber') is not None, 'Vergleich alt und neu'); await g.click('[aria-label="Schliessen"]')
    async with g.expect_download() as d: await g.click('text=Auswahl als ZIP')
    await (await d.value).save_as(O + 'werke.zip'); zz = zipfile.ZipFile(O + 'werke.zip'); gut(zz.testzip() is None and len(zz.namelist()) == 3, 'ZIP mit Werken und Original: ' + ', '.join(zz.namelist()))
    # Lexikon
    await g.goto(U + '#schrift-lexikon'); await g.fill('input[type=search]', 'niwa'); await g.wait_for_timeout(300); gut('庭' in await g.inner_text('.kanji'), 'Lexikon findet 庭 über «niwa»'); await g.click('.kanji button'); await g.wait_for_timeout(300); await g.screenshot(path=O + 'lex.png'); await g.click('[aria-label="Schliessen"]')
    # Server: Abgleich zwischen zwei Geräten
    def api(q, w='geheim-geheim-1', m='GET', b=None, k={}):
      try: x = urllib.request.urlopen(urllib.request.Request(U + 'api/api.php?' + q, data=b, method=m, headers={'X-Kakehashi': w, **k})); return x.status, x.read()
      except urllib.error.HTTPError as e: return e.code, b''
    gut(api('a=stand', 'falsch')[0] == 401 and api('a=lage')[0] == 200, 'Server prüft das Passwort'); gut(api('a=stand', m='PUT', b=b'{}', k={'X-Stand': 'alt'})[0] == 409, 'Server verhindert Überschreiben')
    await g.goto(U + '#einstellungen'); await g.fill('[aria-label="Dein Code"]', 'geheim-geheim-1'); await g.click('text=Verbinden'); await g.wait_for_selector('text=Abgeglichen', timeout=9000)
    c4 = await b.new_context(viewport={'width': 1194, 'height': 834}, has_touch=True, device_scale_factor=1); c4.set_default_timeout(6000); i = await c4.new_page(); i.on('pageerror', lambda e: gut(False, 'Skriptfehler ' + str(e))); i.on('console', lambda m: m.type == 'error' and gut(False, m.text)); await i.goto(U + '#einstellungen'); await i.fill('[aria-label="Dein Code"]', 'geheim-geheim-1'); await i.click('text=Verbinden'); await i.wait_for_selector('text=Abgeglichen', timeout=9000); await i.goto(U + '#atelier-werke'); await i.wait_for_timeout(500); gut(len(await i.query_selector_all('.galerie button')) == 2, 'Zweites Gerät hat beide Werke'); await i.screenshot(path=O + 'i-werke.png')
    await i.click('.galerie button:has-text("Digital")'); await i.click('dialog >> text=Löschen'); await i.click('dialog .haupt:has-text("Löschen")'); await i.goto(U + '#einstellungen'); await i.wait_for_timeout(500); await i.click('text=Jetzt abgleichen'); await i.wait_for_timeout(1200); await g.click('text=Jetzt abgleichen'); await g.wait_for_timeout(1200); await g.goto(U + '#atelier-werke'); await g.wait_for_timeout(300); gut(len(await g.query_selector_all('.galerie button')) == 1, 'Löschen wirkt auf beiden Geräten')
    await i.goto(U + '#sprache-reisen'); await i.click('button:has-text("Im Hotel") >> nth=1'); await i.wait_for_selector('.chat .er >> text=Willkommen'); gut('<b>x</b>' in await i.inner_text('.chat'), 'Dialog über den Server, Antwort als reiner Text')
    # iPad: Bilder und Üben
    for h2 in ['start', 'start-fortschritt', 'schrift', 'sprache', 'japan-geschichte', 'japan-bahn', 'atelier-scan', 'atelier-shodo', 'sprache-reisen']: await i.goto(U + '#' + h2); await i.wait_for_timeout(400); gut(await i.evaluate('document.documentElement.scrollWidth') <= 1194, 'iPad ' + h2); await i.screenshot(path=O + 'i-' + h2 + '.png')
    await i.goto(U + '#schrift'); await i.click('.kana button:nth-child(3)'); await i.wait_for_timeout(700); r = await (await i.query_selector('.feld')).bounding_box(); gut(r['width'] > 440, f"Übungsfeld auf dem iPad {r['width']:.0f} Punkte"); await i.screenshot(path=O + 'i-ueben.png'); await i.set_viewport_size({'width': 834, 'height': 1194}); await i.wait_for_timeout(300); gut((await (await i.query_selector('.feld')).bounding_box())['width'] > 440, 'auch im Hochformat'); await i.screenshot(path=O + 'i-hoch.png')
    for _ in range(11): x = api('a=stand', 'falsch')[0]
    gut(x == 429, 'Server bremst Durchprobieren')
    # Niwa-Übernahme
    json.dump({'karten': {'k:あ': {'b': 4, 'd': '2026-12-30', 'ok': 3, 'no': 0, 't': 5}}, 'tage': {}, 'eigene': {}, 'ein': {}}, open(O + 'niwa.json', 'w')); c3 = await b.new_context(); h = await c3.new_page(); await h.goto(U + '#einstellungen'); await h.wait_for_selector('input[type=file]', state='attached'); await h.set_input_files('input[type=file]', O + 'niwa.json'); await h.wait_for_timeout(400); gut('1 Karte' in await h.inner_text('.melde'), 'Niwa-Lernstand übernommen')
    await b.close()
try: asyncio.run(main())
finally: SRV.terminate(); shutil.rmtree(T, ignore_errors=True)
print('Fehler:', globals().get('F', 0)); sys.exit(1 if globals().get('F') else 0)
