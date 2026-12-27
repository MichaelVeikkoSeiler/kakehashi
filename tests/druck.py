"""Drucken: direkt und im gesperrten Rahmen wie in Claude. python3 tests/druck.py (vorher npm run build, braucht pypdf oder pdfinfo)"""
import asyncio, os, subprocess, sys, time
from playwright.async_api import async_playwright
O = os.environ.get('BILDER', '/tmp/'); F = []
def gut(b, t): print(('ok   ' if b else 'FEHLER ') + t); b or F.append(t)
SRV = subprocess.Popen([sys.executable, '-m', 'http.server', '4178', '-d', 'dist'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1); U = 'http://localhost:4178/'
async def main():
  async with async_playwright() as p:
    b = await p.chromium.launch(); g = await b.new_page(viewport={'width': 1280, 'height': 900}); g.on('pageerror', lambda e: gut(False, str(e))); await g.add_init_script("window.__p = 0; window.print = () => { window.__p++; dispatchEvent(new Event('beforeprint')); };")
    await g.goto(U + '#drucken'); await g.wait_for_selector('.seiten svg'); n = await g.locator('.seiten svg').count(); await g.click('button:has-text("drucken")'); await g.wait_for_timeout(500); gut(await g.evaluate('__p') == 1 and await g.locator('.druckhilfe').count() == 0, 'Druckdialog öffnet sich direkt')
    await g.pdf(path=O + 'druck.pdf', prefer_css_page_size=True); i = subprocess.run(['pdfinfo', O + 'druck.pdf'], capture_output=True, text=True).stdout; print(i[-260:]); gut(f'Pages:           {n}\n' in i and 'A4' in i, f'{n} Seiten A4, nichts von der Oberfläche'); subprocess.run(['pdftoppm', '-r', '60', '-png', O + 'druck.pdf', O + 'druck'])
    await g.goto(U + '#japan'); await g.wait_for_timeout(300); gut(await g.locator('.druckbogen').count() == 0, 'Andere Seiten bleiben unberührt')
    # Rahmen ohne Erlaubnis für Dialoge, mit Speichern wie in Claude
    h = await b.new_page(viewport={'width': 1280, 'height': 900}); await h.add_init_script("if (self !== top) { window.__s = []; window.claude = { use: async k => k === 'downloads' ? { save: async x => { window.__s.push([x.filename, await x.data.text()]); } } : null }; }")
    await h.route('**/rahmen', lambda r: r.fulfill(content_type='text/html', body=f'<iframe sandbox="allow-scripts allow-same-origin" src="{U}index.html#drucken" style="width:1240px;height:860px"></iframe>')); await h.goto(U + 'rahmen'); f = h.frame_locator('iframe'); await f.locator('.seiten svg').first.wait_for(); await f.locator('button:has-text("drucken")').click(); await f.locator('.druckhilfe').wait_for(); s = await h.frames[1].evaluate('__s'); gut(len(s) == 1 and s[0][0].endswith('.pdf') and '/Print' in s[0][1], 'Gesperrter Rahmen: PDF mit Druckaufforderung und Anleitung'); await h.screenshot(path=O + 'druckhilfe.png'); await b.close()
try: asyncio.run(main())
finally: SRV.terminate()
print('Fehler:', len(F)); sys.exit(bool(F))
