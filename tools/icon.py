"""App-Icon «Brücke vor der Sonne»: erzeugt src/ui/Marke.tsx und alle Dateien in public/. Aufruf: python3 tools/icon.py (braucht shapely und playwright)"""
import asyncio, math
from shapely.geometry import Point
from shapely import affinity
from shapely.ops import unary_union
from playwright.async_api import async_playwright
P = [(18.5, 71), (33, 44), (67, 44), (81.5, 71)]; T = []
for i in range(401):
    q = i / 400; u = 1 - q; x, y = (u**3 * P[0][k] + 3*u*u*q * P[1][k] + 3*u*q*q * P[2][k] + q**3 * P[3][k] for k in (0, 1)); w = 9.8 - 3 * math.sin(q * math.pi) + 1.2 * q
    T.append(affinity.translate(affinity.rotate(affinity.scale(Point(0, 0).buffer(1, 48), w / 2, w * .4), -34.4, origin=(0, 0)), x, y))
R = unary_union(T).simplify(.03).exterior.coords; B = 'M' + 'L'.join(f'{x:.2f} {y:.2f}' for x, y in R[:-1]) + 'Z'
svg = lambda f=1: f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path fill="#f6f2e8" d="M0 0h100v100H0z"/><g transform="translate(50 50) scale({f}) translate(-50 -50)"><circle cx="50" cy="44" r="21.5" fill="#a3142d"/><path fill="#171514" d="{B}"/></g></svg>'
open('public/icon.svg', 'w').write(svg())
open('src/ui/Marke.tsx', 'w').write(f"/* Erzeugt von tools/icon.py */\n/** Zeichen der App, Brücke vor der Sonne. Der Bogen nimmt die Schriftfarbe an. */\nexport const Marke = () => <svg className=\"marke\" viewBox=\"12 20 76 58\" aria-hidden=\"true\"><circle cx=\"50\" cy=\"44\" r=\"21.5\" fill=\"var(--rot)\" /><path fill=\"var(--ink)\" d=\"{B}\" /></svg>;\n")
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for n, g, f in [('icon-192', 192, 1.08), ('icon-512', 512, 1.08), ('icon-maske', 512, .88), ('icon-apple', 180, 1.02)]:
            s = await b.new_page(viewport={'width': g, 'height': g}); await s.set_content(f'<style>body{{margin:0}}svg{{display:block;width:{g}px}}</style>' + svg(f)); await s.screenshot(path=f'public/{n}.png')
        await b.close()
asyncio.run(main()); print(len(B), 'Zeichen Pfad')
