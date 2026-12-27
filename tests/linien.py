"""Shinkansen-Karte: ansehen, mitfahren, raten, abfragen. python3 tests/linien.py (vorher npm run build)"""
import asyncio, os, subprocess, sys, time
from playwright.async_api import async_playwright
O = os.environ.get('BILDER', '/tmp/'); F = []
def gut(b, t): print(('ok   ' if b else 'FEHLER ') + t); b or F.append(t)
SRV = subprocess.Popen([sys.executable, '-m', 'http.server', '4181', '-d', 'dist'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
async def main():
  async with async_playwright() as p:
    b = await p.chromium.launch()
    for w, h, n in [(1500, 950, 'l'), (400, 860, 'h')]:
      g = await b.new_page(viewport={'width': w, 'height': h}); g.set_default_timeout(6000); g.on('pageerror', lambda e: gut(False, 'Skriptfehler ' + str(e))); L = g.locator('.linienkurs')
      await g.goto('http://localhost:4181/#japan-bahn'); await L.locator('.gleis').first.wait_for(); await L.scroll_into_view_if_needed(); await g.evaluate("document.querySelector('.linienkurs').scrollIntoView()"); await g.wait_for_timeout(300); await g.screenshot(path=f'{O}{n}-1.png')
      bild = await L.locator('.kartenrahmen').bounding_box(); gut(await g.evaluate('document.documentElement.scrollWidth') <= w, n + ' passt in die Breite')
      # Linie auf der Karte antippen: Mitte der Tōhoku-Strecke
      await L.locator('.kartenrahmen').scroll_into_view_if_needed(); xy = await g.evaluate("(() => { const s = document.querySelector('.netzkarte'), p = new DOMPoint(342, 172).matrixTransform(s.getScreenCTM()); return [p.x, p.y]; })()"); await g.mouse.click(*xy); await g.wait_for_timeout(200); gut('Tōhoku-Shinkansen' in await L.inner_text(), n + ' Tippen auf der Karte wählt die Linie')
      await L.locator('text=Alle Linien').click()
      for name in ['Tōkaidō', 'Hokuriku', 'Nishi-Kyūshū', 'Akita']: await L.locator('.linienliste button', has_text=name).first.click(); await g.wait_for_timeout(350); await g.screenshot(path=f'{O}{n}-{name}.png'); await L.locator('text=Alle Linien').click()
      await L.locator('.linienliste button', has_text='Tōkaidō').click(); await L.locator('text=Mitfahren').click(); namen = [await L.locator('h3').inner_text()]
      while await L.locator('text=Nächster Halt').count(): await L.locator('button:has-text("Nächster Halt")').click(); namen.append(await L.locator('h3').inner_text()); (len(namen) == 9) and (await g.wait_for_timeout(900), await g.screenshot(path=f'{O}{n}-fahrt.png'))
      gut(len(set(namen)) == 17 and 'Shin-Ōsaka' in namen[-1], n + ' Fahrt mit 17 Halten bis zur Endstation'); await L.locator('text=Zurückfahren').click(); gut('Shin-Ōsaka' in await L.locator('h3').inner_text(), n + ' Rückfahrt'); await L.locator('text=Aussteigen').click()
      await L.locator('text=Halte raten').click()
      for _ in range(16): await L.locator('.wahl3 button').first.click(); await g.wait_for_timeout(15)
      gut('von 16 Halten' in await L.inner_text(), n + ' Halte raten bis zum Schluss'); await L.locator('text=Aussteigen').click(); await L.locator('text=Alle Linien').click()
      await L.locator('text=Fünf wichtige lernen').click(); arten = set()
      for _ in range(200):
        if await L.locator('text=Zur Übersicht').count(): break
        if await L.locator('.frage button:has-text("Weiter")').count(): await L.locator('.frage button:has-text("Weiter")').click(); continue
        a = 'was' if await L.locator('text=Welche Linie ist rot').count() else 'ziel' if await L.locator('.wahl3').count() else 'wo'
        if a not in arten: arten.add(a); await g.wait_for_timeout(200); await g.screenshot(path=f'{O}{n}-q-{a}.png')
        await (L.locator('.wahl3 button').first if a != 'wo' else L.locator('text=Zeig es mir')).click()
      gut(await L.locator('text=Zur Übersicht').count() == 1 and len(arten) == 3, n + ' Lernkurs bis zum Schluss'); await L.locator('text=Zur Übersicht').click()
    await b.close()
try: asyncio.run(main())
finally: SRV.terminate()
print('Fehler:', len(F)); sys.exit(bool(F))
