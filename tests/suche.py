"""Suchspiel. python3 tests/suche.py (vorher npm run build)"""
import asyncio, os, subprocess, sys, time
from playwright.async_api import async_playwright
O = os.environ.get('BILDER', '/tmp/'); F = []
def gut(b, t): print(('ok   ' if b else 'FEHLER ') + t); b or F.append(t)
S = subprocess.Popen([sys.executable, '-m', 'http.server', '4187', '-d', 'dist'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
async def main():
  async with async_playwright() as p:
    b = await p.chromium.launch()
    for n, breite in (('h', 360), ('l', 1280)):
      c = await b.new_context(viewport={'width': breite, 'height': 740}, has_touch=n == 'h', is_mobile=n == 'h', device_scale_factor=2 if n == 'h' else 1); c.set_default_timeout(6000); g = await c.new_page(); g.on('pageerror', lambda e: gut(False, str(e)))
      await g.goto('http://localhost:4187/'); await g.click('button:text-is("Quiz")')
      if n == 'h': await g.click('.kurzwahl >> nth=1'); await g.click('.auswahl button:text-is("Wörter suchen")')
      else: await g.locator('dialog select').nth(1).select_option('suche')
      await g.click('text=Keine'); await g.click('[aria-label="Reihe Y"]'); gut(await g.locator('dialog .haupt').is_disabled(), 'Zu wenige Wörter sperren den Start'); await g.click('[aria-label="Reihe Y"]')
      for r in ('Vokale', 'Reihe K', 'Reihe S', 'Reihe T'): await g.click(f'[aria-label="{r}"]')
      await g.click('.anzahl button:text-is("10")'); await g.locator('.anzahl').scroll_into_view_if_needed(); await g.screenshot(path=O + n + 'such0.png'); await g.click('dialog .haupt'); await g.wait_for_selector('.suchfeld'); gut(await g.locator('.suchfeld button').count() == 42, 'Feld mit 42 Zeichen')
      k = 0
      for schritt in range(200):
        if await g.locator('.ueberblick').count(): break
        if await g.locator('.suche .haupt').count(): await g.screenshot(path=O + n + 'such2.png'); await g.click('.suche .haupt'); continue
        if k == 3: await g.locator('.suchfeld button').evaluate_all("(a) => a.find(x => !x.className).click()"); await g.wait_for_timeout(50); await g.screenshot(path=O + n + 'such1.png')
        k += 1; await g.click('text=In Silben zerlegen'); await g.click('text=Zeig es mir'); t = g.locator('.suchfeld .tipp')
        while await t.count(): await t.first.click()
      gut(await g.locator('.ueberblick li').count() == 10, 'Zehn Wörter am Schluss'); await g.screenshot(path=O + n + 'such3.png'); gut(await g.evaluate('document.documentElement.scrollWidth <= innerWidth'), 'Nichts ragt hinaus'); await g.click('button:text-is("Nochmal")'); gut(await g.locator('.suchfeld').count() == 1, 'Nochmal startet neu'); await c.close()
    await b.close()
try: asyncio.run(main())
finally: S.terminate()
print('Fehler:', len(F)); sys.exit(bool(F))
