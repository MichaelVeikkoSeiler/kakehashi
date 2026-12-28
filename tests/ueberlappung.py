"""Sucht in allen Ansichten und Breiten nach Text und Knöpfen, die sich überdecken. python3 tests/ueberlappung.py (vorher npm run build)"""
import asyncio, subprocess, time, sys
from playwright.async_api import async_playwright
S=subprocess.Popen([sys.executable,'-m','http.server','4179','-d','dist'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); time.sleep(1); U='http://localhost:4179/#'
JS="""() => { const o=[], sicht=e=>{if(!e.checkVisibility({contentVisibilityAuto:true,opacityProperty:true}))return false;const r=e.getBoundingClientRect(),c=getComputedStyle(e);return r.width>2&&r.height>2&&c.visibility!='hidden'&&!e.closest('.leiste,.kopf,.quellen,.gwrap,svg.a4,.karte,.druckbogen')};
 const T=[]; const w=document.createTreeWalker(document.body,4); while(w.nextNode()){const n=w.currentNode,p=n.parentElement; if(!n.data.trim()||!sicht(p)||p.closest('option,script,style'))continue; const g=document.createRange(); g.selectNodeContents(n); for(const r of g.getClientRects()) T.push([p,r,n.data.trim().slice(0,30)]);}
 const B=[...document.querySelectorAll('button,a,input,select,textarea,.feld')].filter(sicht).map(e=>[e,e.getBoundingClientRect(),(e.textContent||e.ariaLabel||e.tagName).trim().slice(0,30)]);
 const k=(a,b)=>Math.min(a.right,b.right)-Math.max(a.left,b.left)>3&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>4;
 for(const [e,r,t] of T) for(const [f,q,u] of B) if(!f.contains(e)&&!e.contains(f)&&k(r,q)) o.push('Text «'+t+'» über Knopf «'+u+'»');
 for(let i=0;i<B.length;i++)for(let j=i+1;j<B.length;j++){const a=B[i],b=B[j];if(!a[0].contains(b[0])&&!b[0].contains(a[0])&&k(a[1],b[1]))o.push('Knopf «'+a[2]+'» / «'+b[2]+'»')}
 for(let i=0;i<T.length;i++)for(let j=i+1;j<T.length&&j<i+40;j++){const a=T[i][1],b=T[j][1]; if(T[i][0]!==T[j][0]&&Math.min(a.right,b.right)-Math.max(a.left,b.left)>3&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>Math.min(a.height,b.height)*.45&&!T[i][0].closest('ruby'))o.push('Text «'+T[i][2]+'» / «'+T[j][2]+'»')}
 for(const [e,r,u] of B){ if(e.scrollWidth>e.clientWidth+3&&e.tagName=='BUTTON')o.push('Überlauf «'+u+'»'); if(r.right>innerWidth+2)o.push('ausserhalb «'+u+'»')}
 return [...new Set(o)].slice(0,12)}"""
P='start start-fortschritt schrift schrift-k schrift-j schrift-lexikon sprache sprache-woerter sprache-verben sprache-saetze sprache-grammatik sprache-reisen atelier atelier-scan atelier-werke atelier-shodo japan japan-geschichte japan-bahn japan-karte japan-archiv drucken einstellungen'.split()
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch()
    for (w,h) in [(360,780),(412,915),(600,900),(768,1024),(900,700),(834,1194),(1024,768),(1366,944),(2056,1207)]:
      c=await b.new_context(viewport={'width':w,'height':h},has_touch=w<1400); g=await c.new_page()
      for s in P:
        await g.goto(U+s); await g.wait_for_timeout(300)
        r=await g.evaluate(JS)
        if r: print(w,s,*r,sep='\n   ',flush=True)
        n=await g.locator('main button[aria-pressed]').count()
        for k in range(min(n,14)):
          try: await g.locator('main button[aria-pressed]').nth(k).click(timeout=1000)
          except Exception: continue
          await g.wait_for_timeout(120); r2=await g.evaluate(JS)
          if set(r2)-set(r): print(w,s,'Knopf',k,*(set(r2)-set(r)),sep='\n   ',flush=True)
          if s=='japan-karte' and k==2 and w in (412,1366,2056): await g.screenshot(path=f'/tmp/b/kk{w}.png')
      await c.close()
try: asyncio.run(main())
finally: S.terminate()
