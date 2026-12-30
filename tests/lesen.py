"""Lesetexte. python3 tests/lesen.py (vorher npm run build)"""
import asyncio, json, os, subprocess, sys, time
from playwright.async_api import async_playwright
O = os.environ.get('BILDER', '/tmp/'); F = []
def gut(b, t): print(('ok   ' if b else 'FEHLER ') + t); b or F.append(t)
S = subprocess.Popen([sys.executable, '-m', 'http.server', '4188', '-d', 'dist'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1); U = 'http://localhost:4188/'
json.dump({'karten': {'k:' + c: {'b': 2, 'd': '2026-12-30', 'ok': 3, 'no': 0, 't': 5} for c in 'あいうえおかきくけこ'}, 'tage': {}, 'eigene': {}, 'ein': {}}, open(O + 'lese.json', 'w'))
async def main():
  async with async_playwright() as p:
    b = await p.chromium.launch(); c = await b.new_context(viewport={'width': 360, 'height': 740}, has_touch=True, is_mobile=True); c.set_default_timeout(6000); g = await c.new_page(); g.on('pageerror', lambda e: gut(False, str(e)))
    await g.goto(U + '#sprache-lesen'); await g.wait_for_selector('.spaeter'); gut(await g.locator('.bunt:not(.spaeter)').count() == 0, 'Ohne Lernstand ist noch nichts freigegeben')
    await g.goto(U + '#einstellungen'); await g.wait_for_timeout(300); await g.set_input_files('input[type=file]', O + 'lese.json'); await g.wait_for_timeout(700); await g.goto(U + '#sprache-lesen'); await g.wait_for_timeout(300); gut(await g.locator('.bunt:not(.spaeter) > *').count() == 2, 'Mit Vokalen und K sind zwei Texte lesbar')
    await g.click('.bunt button >> nth=0'); gut(await g.locator('.lesezeile').count() == 3, 'Text offen'); await g.click('.lesezeile button >> nth=0'); gut('ookii' in await g.inner_text('.wortinfo') and 'gross' in await g.inner_text('.wortinfo'), 'Wort zeigt Umschrift und Bedeutung'); gut(await g.locator('text=Ein grosser Teich').count() == 0, 'Übersetzung zuerst verborgen'); await g.click('dialog >> text=Übersetzung'); gut(await g.locator('text=Ein grosser Teich').count() == 1, 'Übersetzung eingeblendet')
    await g.click('text=Gelesen, weiter'); await g.wait_for_timeout(200); gut('Herbst' in await g.inner_text('dialog h2'), 'Weiter zum nächsten Text'); await g.click('dialog .haupt'); await g.wait_for_timeout(700); gut(await g.locator('dialog').count() == 0 and '2 von 20' in await g.inner_text('main'), 'Gelesenes wird gemerkt'); await b.close()
try: asyncio.run(main())
finally: S.terminate()
print('Fehler:', len(F)); sys.exit(bool(F))
