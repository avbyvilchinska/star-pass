import asyncio, subprocess, sys
from playwright.async_api import async_playwright
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *
S=OUT
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(); errs=[]
    for vw,tag in [((390,844),'m'),((1280,900),'d')]:
      pc=await b.new_page(viewport={'width':vw[0],'height':vw[1]}); pc.on('pageerror',lambda e: errs.append(str(e)))
      await pc.route('**/fonts.g*/**', lambda r: r.abort())
      await mock_firebase(pc)
      await pc.goto(CLOUD); await pc.wait_for_selector('.land')
      await pc.screenshot(path=S+f'/shots/guest_land_{tag}.png')
      if tag=='d': continue
      await pc.click('.hero [data-g=guest]'); await pc.wait_for_selector('.roles-pick')
      print('transfer link shown:', await pc.locator('[data-g=onb-local]').count())
      await pc.click('[data-k="Студент"]'); await pc.click('[data-g=onb-next]'); await pc.click('[data-g=onb-next]')
      await pc.fill('#onb-t0','Пробіжка'); await pc.click('[data-g=onb-finish]'); await pc.wait_for_selector('#app:not([hidden])'); await pc.wait_for_timeout(300); await pc.keyboard.press('Escape')
      await pc.wait_for_timeout(900); st=await pc.evaluate(LS); print('saved local tasks', [t['text'] for t in st['tasks']], 'save label', await pc.inner_text('#save') if await pc.locator('#save').count() else '-')
      await pc.reload(); await pc.wait_for_selector('#app:not([hidden])', timeout=5000); print('reload stays in app: OK')
      await pc.click('#acct'); await pc.wait_for_timeout(200); await pc.screenshot(path=S+'/shots/guest_profile.png',full_page=True)
      await pc.click('[data-a=guest-signup]'); await pc.wait_for_selector('#g-btn'); print('signup opens auth: OK, flag', await pc.evaluate("localStorage.getItem('zoryanyi-shlyakh-v1:guest')"))
      await pc.screenshot(path=S+'/shots/guest_auth.png',full_page=True)
      await pc.click('[data-g=guest]'); await pc.wait_for_selector('#app:not([hidden])'); print('back to guest via auth link: OK')
      await pc.click('#acct'); await pc.click('[data-a=guest-exit]'); await pc.wait_for_selector('.land'); await pc.reload(); await pc.wait_for_selector('.land'); print('exit -> landing persists: OK')
    print('guest: errs',errs); await b.close()
    if errs: sys.exit(1)
asyncio.run(main())
