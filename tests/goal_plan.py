import sys, os, asyncio, datetime
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *
from playwright.async_api import async_playwright
T = os.path.dirname(os.path.abspath(__file__))
res, errs = [], []
async def main():
  async with async_playwright() as p:
    b = await p.chromium.launch(); seed = open(T+'/seed.json').read()
    for name, kw in [('m', dict(p.devices['iPhone 13'])), ('se', dict(p.devices['iPhone SE'])), ('d', {'viewport': {'width': 1280, 'height': 900}}), ('dark', dict(p.devices['iPhone 13'], color_scheme='dark'))]:
      ctx = await b.new_context(**kw); pg = await ctx.new_page(); pg.on('pageerror', lambda e, n=name: errs.append(n+': '+str(e)))
      await pg.route('**/fonts.g*/**', no_fonts); await pg.clock.set_fixed_time(datetime.datetime(2026,12,3,12,0))
      await pg.goto(LOC); await pg.evaluate("localStorage.setItem('zoryanyi-shlyakh-v1',JSON.stringify("+seed+"))"); await pg.reload()
      await pg.wait_for_selector('#app:not([hidden])'); await pg.wait_for_timeout(300)
      await pg.click('.gcar [data-a=goal-open] >> nth=0'); await pg.wait_for_timeout(250)
      card = pg.locator('.goal-card').filter(has=pg.locator('.gplan-new')).first
      res.append((name+' new btn', await card.count() == 1))
      gid = await card.locator('.gplan-new').get_attribute('data-id')
      await card.locator('.gplan-new').click(); await pg.wait_for_timeout(150)
      inp = pg.locator(f'#pl-{gid}')
      res.append((name+' input focused', await pg.evaluate(f"document.activeElement && document.activeElement.id==='pl-{gid}'")))
      for s in ['Розписати ідеї', 'Зняти перше відео', 'Опублікувати Reels і подивитись, як зайде у студентів']:
        await inp.fill(s); await inp.press('Enter'); await pg.wait_for_timeout(120)
      c = pg.locator(f'.goal-card:has([data-a=plan-step][data-id="{gid}"])')
      res.append((name+' 3 steps', await c.locator('.gplan-l li').count() == 3))
      await c.locator('.pl-c >> nth=0').click(); await pg.wait_for_timeout(120)
      res.append((name+' struck', await c.locator('.gplan-l li.done').count() == 1 and '1 з 3' in await c.locator('.gplan-h').inner_text()))
      o = await pg.evaluate(OVF)
      if o: errs.append(f'{name}: {o}')
      await c.screenshot(path=f'{OUT}/shots/plan_{name}.png')
      await c.locator('.pl-x >> nth=1').click(); await pg.wait_for_timeout(120)
      res.append((name+' deleted', await c.locator('.gplan-l li').count() == 2))
      await c.locator('.gplan-h').click(); await pg.wait_for_timeout(120)
      res.append((name+' collapsed', await c.locator('.gplan-l').count() == 0))
      await pg.wait_for_timeout(800); await pg.reload(); await pg.wait_for_selector('#app:not([hidden])')
      st = await pg.evaluate(f"JSON.parse(localStorage.getItem('zoryanyi-shlyakh-v1')).goals.find(g=>g.id==='{gid}').plan")
      res.append((name+' saved', len(st) == 2 and st[0]['done'] and not st[1]['done']))
      await ctx.close()
    await b.close()
asyncio.run(main())
bad = [n for n, c in res if not c]; print('goal_plan: OK', len(res)-len(bad), 'BAD', bad, 'errs', errs); sys.exit(1 if bad or errs else 0)
