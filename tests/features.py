import asyncio, datetime, sys, subprocess, json
from playwright.async_api import async_playwright
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *
S=OUT
fonts=no_fonts
res=[]; errs=[]
def chk(n,c): res.append((n,bool(c)))
async def main():
  if True:
   async with async_playwright() as p:
    b=await p.chromium.launch(); seed=open(T+'/seed.json').read()
    for name,kw in [('se',dict(p.devices['iPhone SE'])),('s',{'viewport':{'width':360,'height':740},'is_mobile':True,'has_touch':True}),('m',dict(p.devices['iPhone 13'])),('d',{'viewport':{'width':1280,'height':900}}),('md',dict(p.devices['iPhone 13'],color_scheme='dark'))]:
      ctx=await b.new_context(**kw); pg=await ctx.new_page()
      pg.on('pageerror',lambda e,n=name: errs.append(n+': '+str(e)))
      await pg.route('**/fonts.g*/**',fonts)
      await pg.clock.set_fixed_time(datetime.datetime(2026,12,3,12,0))
      await pg.goto(LOC); await pg.evaluate("localStorage.setItem('zoryanyi-shlyakh-v1',JSON.stringify("+seed+"))"); await pg.reload()
      await pg.wait_for_selector('#app:not([hidden])'); await pg.evaluate('document.fonts.ready'); await pg.wait_for_timeout(300)
      W=lambda: pg.wait_for_timeout(750)
      async def shot(t, full=False):
        o=await pg.evaluate(OVF)
        if o: errs.append(f'{name}/{t}: {o}')
        await pg.screenshot(path=f'{S}/shots/v10_{name}_{t}.png',full_page=full)
      await shot('today')
      # history
      await pg.click('.wd[data-d="2026-12-01"]'); await pg.wait_for_timeout(250)
      txt=await pg.inner_text('#sheet'); chk(name+' hist done', 'Повторити ПДР' in txt and 'виконано' in txt.lower()); chk(name+' hist open', 'не виконано' in txt.lower() and 'Розділ курсової' in txt)
      await shot('hist')
      await pg.click('#sheet [aria-label="Попередній день"]'); await pg.wait_for_timeout(150); chk(name+' hist prev', '30 листопада' in await pg.inner_text('#sheet'))
      await pg.click('#sheet [aria-label="Наступний день"]'); await pg.wait_for_timeout(150)
      await pg.click('#sheet .dh-i .sed >> nth=0'); await pg.wait_for_timeout(200); chk(name+' hist edit', await pg.locator('#te-day').count()==1)
      await pg.keyboard.press('Escape'); await pg.wait_for_timeout(150)
      # pencil on task row
      await pg.click('.s-today .sr .sed >> nth=0'); await pg.wait_for_timeout(200); chk(name+' pencil', await pg.locator('#te-day').count()==1)
      if name=='se': await shot('edit')
      await pg.keyboard.press('Escape'); await pg.wait_for_timeout(150)
      # role page with parts goal
      await pg.click('#tabs [data-tab=roles]'); await pg.wait_for_timeout(150); await shot('roles', True)
      await pg.click('.rtile:has-text("Студент")'); await pg.wait_for_timeout(200); await shot('role', True)
      await pg.click('[data-a=part-inc][data-p=p1]'); await W()
      s=await pg.evaluate(LS); g=[x for x in s['goals'] if x['id']=='g3'][0]; chk(name+' inc', g['parts'][0]['done']==5)
      await pg.click('[data-a=part-dec][data-p=p2]'); await W()
      s=await pg.evaluate(LS); g=[x for x in s['goals'] if x['id']=='g3'][0]; chk(name+' dec', g['parts'][1]['done']==0)
      if name!='s': continue
      # create parts goal
      await pg.click('[data-a=goal-new]'); await pg.wait_for_timeout(250); await shot('gs_tasks')
      await pg.fill('#gl-title','Скласти сесію 2'); await pg.click('[data-a=gl-kind][data-k=parts]')
      await pg.fill('.gp-row >> nth=0 >> .gp-name','Реферати'); await pg.fill('.gp-row >> nth=0 >> .gp-target','10')
      await pg.click('[data-a=gp-add]'); await pg.fill('.gp-row >> nth=1 >> .gp-name','Статті'); await pg.fill('.gp-row >> nth=1 >> .gp-target','5')
      await pg.click('[data-a=gp-add]'); await shot('gs_parts')
      await pg.click('form[data-f=goal] button[type=submit]'); await W()
      s=await pg.evaluate(LS); g=[x for x in s['goals'] if x['title']=='Скласти сесію 2']; chk('create parts goal', g and g[0]['kind']=='parts' and [(x['name'],x['target']) for x in g[0]['parts']]==[('Реферати',10),('Статті',5)])
      # validation: missing number
      await pg.click('[data-a=goal-new]'); await pg.fill('#gl-title','X'); await pg.click('[data-a=gl-kind][data-k=parts]'); await pg.fill('.gp-name','Без числа'); await pg.click('form[data-f=goal] button[type=submit]'); await pg.wait_for_timeout(200)
      chk('validation', await pg.locator('#gl-title').count()==1); await pg.keyboard.press('Escape')
      # simple goal (tasks)
      await pg.click('[data-a=goal-new]'); await pg.fill('#gl-title','Стати впевненим'); await pg.click('form[data-f=goal] button[type=submit]'); await W()
      s=await pg.evaluate(LS); g=[x for x in s['goals'] if x['title']=='Стати впевненим']; chk('create task goal', g and g[0]['kind']=='tasks' and not g[0].get('target'))
      # + Справа to goal
      await pg.click(f'[data-a=goal-task][data-id="{g[0]["id"]}"]'); await pg.wait_for_timeout(200); await pg.fill('#qa-text','Виступ на парі'); await pg.press('#qa-text','Enter'); await W()
      s=await pg.evaluate(LS); chk('task linked to goal', any(t['text']=='Виступ на парі' and t['goal']==g[0]['id'] for t in s['tasks']))
      # edit parts goal keeps done
      await pg.click('[data-a=goal-edit][data-id=g3]'); await pg.wait_for_timeout(200); await pg.fill('.gp-row >> nth=0 >> .gp-target','12'); await pg.click('form[data-f=goal] button[type=submit]'); await W()
      s=await pg.evaluate(LS); g=[x for x in s['goals'] if x['id']=='g3'][0]; chk('edit keeps done', g['parts'][0]=={'id':'p1','name':'Реферати','target':12,'done':5})
      await pg.click('#tabs [data-tab=today]'); await pg.wait_for_timeout(200); await shot('today2', True)
    await b.close()
asyncio.run(main())
bad=[n for n,c in res if not c]; print('features+layout: OK',len(res)-len(bad),'BAD',bad); print('\n'.join(errs) or 'no errs'); sys.exit(1 if bad or errs else 0)
