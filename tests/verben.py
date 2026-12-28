"""Verbenliste: Person, Zeitform, Abfrage, Lernkarten. python3 tests/verben.py (vorher npm run build)"""
import asyncio, os, subprocess, sys, time
from playwright.async_api import async_playwright
O = os.environ.get('BILDER', '/tmp/'); F = []
def gut(b, t): print(('ok   ' if b else 'FEHLER ') + t); b or F.append(t)
SRV = subprocess.Popen([sys.executable, '-m', 'http.server', '4182', '-d', 'dist'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
async def main():
  async with async_playwright() as p:
    b = await p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
    for w, h, n in [(1400, 950, 'l'), (384, 860, 'h')]:
      g = await b.new_page(viewport={'width': w, 'height': h}); g.set_default_timeout(6000); g.on('pageerror', lambda e: gut(False, 'Skriptfehler ' + str(e))); await g.add_init_script("window.__t = []; const pl = Audio.prototype.play; HTMLMediaElement.prototype.play = function () { window.__t.push(this); return pl.call(this); };")
      await g.goto('http://localhost:4182/#sprache-verben'); await g.wait_for_selector('.verben li'); await g.wait_for_timeout(300); await g.screenshot(path=f'{O}{n}v-1.png'); gut(await g.evaluate('document.documentElement.scrollWidth') <= w, n + ' passt in die Breite')
      await g.click('.vwahl button:has-text("彼女")'); await g.click('.vwahl button:has-text("Vergangen verneint")'); li = g.locator('.verben > li', has_text='trinken').first; t = await li.inner_text(); gut('Sie hat keinen Tee getrunken.' in t and '彼女はお茶を飲みませんでした' in t, n + ' Person und Zeitform wirken')
      await li.locator('.vtat button').first.click(); await g.wait_for_timeout(700); d = await g.evaluate("__t.length && __t.at(-1).duration"); gut(d and d > 2, f'{n} Satz wird aus zwei Tonspuren gelesen ({d})')
      await li.locator('summary').click(); gut(await li.locator('.vtafel').first.locator('li').count() == 8, n + ' Tafel mit acht Personen'); await li.scroll_into_view_if_needed(); await g.screenshot(path=f'{O}{n}v-2.png')
      await g.locator('text=Person weglassen').click(); gut('彼女は' not in await li.locator('.vja').inner_text(), n + ' Person lässt sich weglassen')
      await g.click('text=Alles gemischt'); await g.wait_for_selector('dialog .antworten'); await g.screenshot(path=f'{O}{n}v-3.png')
      for _ in range(60):
        if not await g.locator("dialog .antworten").count(): break
        await g.locator("dialog .antworten button").first.click(); await g.wait_for_timeout(20); await g.click("dialog .aufgabe > .haupt")
      gut(await g.locator('dialog .antworten').count() == 0, n + ' Abfrage bis zum Schluss'); await g.keyboard.press('Escape'); await g.wait_for_timeout(200)
      await g.locator('text=Lernkarten drucken').click(); await g.wait_for_selector('.seiten svg'); gut('Verben' in await g.inner_text('main'), n + ' Lernkarten druckbar'); await g.screenshot(path=f'{O}{n}v-4.png')
    await b.close()
try: asyncio.run(main())
finally: SRV.terminate()
print('Fehler:', len(F)); sys.exit(bool(F))
