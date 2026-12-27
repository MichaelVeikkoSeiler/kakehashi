"""Durchlauf im Browser: python3 tests/browser.py (vorher: npm run build && npx vite preview --port 4173)"""
import asyncio, json, os, sys
from playwright.async_api import async_playwright
O = os.environ.get('BILDER', '/tmp/') ; U = 'http://localhost:4173/'
PEN = """async ([pts, typ, druck, id]) => { const c = document.querySelector('.s-blatt canvas'), r = c.getBoundingClientRect(); const f = (n, p, i) => c.dispatchEvent(new PointerEvent(n, {bubbles:true, cancelable:true, pointerId:id, pointerType:typ, pressure:n==='pointerup'?0:druck?p[2]:.5, clientX:r.left+p[0]*r.width, clientY:r.top+p[1]*r.width, buttons:1, width:typ==='touch'?20:1, height:20}));
 f('pointerdown', pts[0]); for (const p of pts.slice(1)) { await new Promise(x => setTimeout(x, 8)); f('pointermove', p); } f('pointerup', pts.at(-1)); }"""
def gut(b, t): print(('ok   ' if b else 'FEHLER ') + t); globals().__setitem__('F', globals().get('F', 0) + (not b))
async def main():
  async with async_playwright() as p:
    b = await p.chromium.launch()
    c = await b.new_context(viewport={'width': 412, 'height': 915}, has_touch=True, is_mobile=True, device_scale_factor=2); g = await c.new_page(); g.on('pageerror', lambda e: gut(False, 'Skriptfehler ' + str(e))); g.on('console', lambda m: m.type == 'error' and gut(False, m.text))
    await g.goto(U); await g.wait_for_selector('h1'); await g.wait_for_timeout(500)
    for h in ['start', 'schrift', 'sprache', 'atelier', 'japan', 'drucken', 'einstellungen']:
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
    gut(not await g.query_selector('dialog'), 'Lektion läuft bis zum Schluss'); gut('5' in await g.inner_text('.zahlen'), 'fünf Zeichen gelernt')
    await g.wait_for_timeout(500); await g.reload(); await g.wait_for_selector('.zahlen'); gut('5' in await g.inner_text('.zahlen'), 'Lernstand übersteht Neuladen')
    # Atelier: Finger darf nicht scrollen
    await g.goto(U + '#atelier'); await g.wait_for_timeout(200); await g.click('.vorlagen button'); await g.wait_for_selector('.s-blatt canvas'); await g.wait_for_timeout(600)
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
    await g.click('.s-fuss .haupt'); await g.wait_for_timeout(700); await g.set_viewport_size({'width': 915, 'height': 412}); await g.wait_for_timeout(300); gut(abs(await g.evaluate(tinte)) > 500, 'Drehen behält die Tinte'); await g.screenshot(path=O + 'quer.png'); await g.set_viewport_size({'width': 412, 'height': 915}); await g.click('[aria-label="Schliessen"]'); await g.wait_for_timeout(200); gut(len(await g.query_selector_all('.galerie button')) == 1, 'Werk gesichert'); await g.reload(); await g.wait_for_timeout(500); gut(len(await g.query_selector_all('.galerie button')) == 1, 'Werk übersteht Neuladen')
    # Sicherung in frischen Browser
    await g.goto(U + '#einstellungen'); await g.wait_for_timeout(200)
    async with g.expect_download() as d: await g.click('text=Sicherung speichern')
    await (await d.value).save_as(O + 'sicherung.json')
    c2 = await b.new_context(viewport={'width': 1194, 'height': 834}, color_scheme='dark', device_scale_factor=1); h = await c2.new_page(); h.on('pageerror', lambda e: gut(False, 'Skriptfehler ' + str(e))); await h.goto(U + '#einstellungen'); await h.wait_for_selector('input[type=file]', state='attached')
    await h.set_input_files('input[type=file]', O + 'sicherung.json'); await h.wait_for_timeout(700); await h.goto(U + '#atelier'); await h.wait_for_timeout(300); gut(len(await h.query_selector_all('.galerie button')) == 1, 'Sicherung bringt Werk auf neues Gerät'); await h.goto(U + '#start'); await h.wait_for_timeout(300); gut('5' in await h.inner_text('.zahlen'), 'Sicherung bringt Lernstand'); await h.screenshot(path=O + 'd-start.png')
    await h.goto(U + '#atelier'); await h.click('.vorlagen button:nth-child(7)'); await h.wait_for_timeout(500); await h.evaluate(PEN, [[[.2 + i*.02, .5 + .1*((i % 7)/7), .2 + i*.02] for i in range(30)], 'pen', True, 3]); await h.click('.werkzeug:last-child'); await h.wait_for_timeout(200); await h.screenshot(path=O + 'd-atelier.png')
    # PDF und offline
    await h.goto(U + '#drucken'); await h.reload(); await h.wait_for_selector('.a4')
    async with h.expect_download() as d: await h.click('text=PDF speichern')
    await (await d.value).save_as(O + 'blatt.pdf'); gut(os.path.getsize(O + 'blatt.pdf') > 5000, 'PDF erstellt'); await h.screenshot(path=O + 'd-drucken.png')
    await h.evaluate('navigator.serviceWorker.ready'); await h.wait_for_timeout(1500); await h.reload(); await h.wait_for_timeout(300); await c2.set_offline(True); await h.goto(U + '#start'); await h.reload(); await h.wait_for_timeout(500); gut(await h.query_selector('.zahlen') is not None, 'startet offline'); await h.goto(U + '#drucken'); await h.wait_for_timeout(500); gut(await h.query_selector('.a4') is not None, 'Blätter gehen offline')
    # Niwa-Übernahme
    json.dump({'karten': {'k:あ': {'b': 4, 'd': '2026-12-30', 'ok': 3, 'no': 0, 't': 5}}, 'tage': {}, 'eigene': {}, 'ein': {}}, open(O + 'niwa.json', 'w')); c3 = await b.new_context(); h = await c3.new_page(); await h.goto(U + '#einstellungen'); await h.wait_for_selector('input[type=file]', state='attached'); await h.set_input_files('input[type=file]', O + 'niwa.json'); await h.wait_for_timeout(400); gut('1 Karte' in await h.inner_text('.melde'), 'Niwa-Lernstand übernommen')
    await b.close(); sys.exit(1 if globals().get('F') else 0)
asyncio.run(main())
