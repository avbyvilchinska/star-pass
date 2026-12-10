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
      await pg.screenshot(path=f'{OUT}/shots/gt_{name}_today.png')
      await pg.click('.s-today [data-a=goals-table]'); await pg.wait_for_timeout(250)
      rows = await pg.locator('.gtbl tbody tr').count(); res.append((name+' rows', rows >= 3))
      txt = await pg.inner_text('#sheet'); res.append((name+' cols', await pg.locator('.gtbl tbody tr >> nth=0 >> td').count() == 4))
      o = await pg.evaluate(OVF)
      if o: errs.append(f'{name}: {o}')
      await pg.screenshot(path=f'{OUT}/shots/gt_{name}_table.png')
      await pg.click('.gtbl tbody tr >> nth=0'); await pg.wait_for_timeout(250)
      res.append((name+' row opens role', await pg.locator('#sheet').is_hidden() and await pg.locator('.s-roles, .s-role, [data-a=goal-new]').count() > 0))
      await pg.click('#tabs [data-tab=roles]'); await pg.wait_for_timeout(150)
      res.append((name+' roles btn', await pg.locator('.s-roles [data-a=goals-table]').count() == 1))
      await pg.screenshot(path=f'{OUT}/shots/gt_{name}_roles.png')
    await b.close()
asyncio.run(main())
bad = [n for n, c in res if not c]; print('goals_table: OK', len(res)-len(bad), 'BAD', bad, 'errs', errs); sys.exit(1 if bad or errs else 0)
