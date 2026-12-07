import asyncio, datetime
from playwright.async_api import async_playwright
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *
S=OUT
ok=[];bad=[]
def chk(name,cond):
  (ok if cond else bad).append(name)
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(); errs=[]
    pg=await b.new_page(viewport={'width':390,'height':844})
    pg.on('pageerror',lambda e: errs.append(str(e)))
    await pg.route('**/fonts.g*/**', lambda r: r.abort())
    await pg.clock.set_fixed_time(datetime.datetime(2026,12,2,12,0))
    await pg.goto(LOC); await pg.evaluate('localStorage.clear()'); await pg.reload()
    W=lambda: pg.wait_for_timeout(750)
    st=lambda: pg.evaluate(LS)
    # onboarding
    await pg.wait_for_selector('.roles-pick')
    await pg.click('[data-k="Студент"]'); await pg.fill('#onb-role-c','Водій'); await pg.press('#onb-role-c','Enter')
    await pg.click('[data-g=onb-next]'); await pg.click('[data-g=onb-next]')
    await pg.fill('#onb-t0','Конспект'); await pg.click('[data-g=onb-task-add]'); await pg.fill('#onb-t1','Тест ПДР'); await pg.select_option('#onb-r1','1')
    await pg.click('[data-g=onb-finish]'); await pg.wait_for_selector('#app:not([hidden])'); await pg.wait_for_timeout(300); await pg.keyboard.press('Escape'); await W()
    s=await st(); chk('onboarding roles/tasks', [r['name'] for r in s['roles']]==['Студент','Водій'] and len(s['tasks'])==2)
    bal0=await pg.inner_text('#balance')
    # complete task
    await pg.click('.sr:not(.done) .sck >> nth=0'); await W()
    s=await st(); chk('task done', sum(t['done'] for t in s['tasks'])==1)
    chk('balance grows', int(await pg.inner_text('#balance'))>int(bal0))
    chk('daily goal seg', await pg.locator('.dgoal .segs i.on').count()==1)
    # goal via + tile (2 roles -> role select)
    await pg.click('[data-a=goal-new-any]'); await pg.fill('#gl-title','Скласти іспит'); await pg.select_option('#gl-role',index=1); await pg.fill('#gl-reward','Навушники'); await pg.press('#gl-title','Enter'); await W()
    s=await st(); chk('goal added with role', len(s['goals'])==1 and s['goals'][0]['role']==s['roles'][1]['id'])
    chk('goal card visible', await pg.locator('.gt').count()==1)
    # FAB add task with role+goal
    await pg.click('.fab'); await pg.fill('#qa-text','Білети 1-20');
    if await pg.locator('#qa-role').count(): 
      await pg.select_option('#qa-role', s['roles'][1]['id']); await pg.wait_for_timeout(100)
      if await pg.locator('#qa-goal').count(): await pg.select_option('#qa-goal', s['goals'][0]['id'])
    await pg.press('#qa-text','Enter'); await W()
    s=await st(); t=[t for t in s['tasks'] if t['text']=='Білети 1-20']; chk('fab task', len(t)==1 and t[0]['day']=='2026-12-02'); chk('fab task goal', t and t[0].get('goal')==s['goals'][0]['id'])
    # goal card opens role
    await pg.click('.gt'); await pg.wait_for_timeout(200); chk('goal card -> role page', await pg.locator('.role5').count()==1)
    # roles: new role with emoji
    await pg.click('[data-a=role-back]'); await pg.click('[data-a=role-new]'); await pg.fill('#rl-name','Спортсмен'); await pg.click('.em-grid [data-e="🏃"]'); await pg.press('#rl-name','Enter'); await W()
    s=await st(); chk('role emoji', s['roles'][-1].get('e')=='🏃')
    await pg.click('#tabs [data-tab=roles]'); chk('role tiles', await pg.locator('.rtile').count()==3)
    await pg.click('[data-a=roles-span][data-s=all]'); chk('span all', 'весь час' in (await pg.inner_text('.sum')))
    # edit role emoji
    await pg.click('.rtile >> nth=0'); await pg.click('[data-a=role-edit]'); await pg.click('.em-grid [data-e="🎓"]'); await pg.click('form[data-f=editrole] button[type=submit]'); await W()
    s=await st(); chk('edit role emoji', s['roles'][0].get('e')=='🎓')
    # week: notebook, setday, habit, challenge, nav
    await pg.click('#tabs [data-tab=week]'); chk('no notebook', await pg.locator('#nb-text').count()==0)
    await pg.click('.fab'); await pg.fill('#qa-text','Книга'); await pg.select_option('#qa-day','2026-12-04'); await pg.press('#qa-text','Enter'); await W()
    s=await st(); chk('week fab add with day', [t['day'] for t in s['tasks'] if t['text']=='Книга']==['2026-12-04'])
    await pg.screenshot(path=S+'/shots/week_nonb.png', full_page=True)
    await pg.click('[data-a=habit-new]'); await pg.fill('#hb-text','Вода'); await pg.press('#hb-text','Enter'); await W()
    s=await st(); chk('habit add', len(s['habits'])==1)
    await pg.click('[data-a=ch-new]'); await pg.fill('#ch-name','30 днів спорту'); await pg.press('#ch-name','Enter'); await W()
    s=await st(); chk('challenge add', len(s['challenges'])==1)
    await pg.click('[data-a=group][data-g2=roles]'); chk('group roles', await pg.locator('.s-week .dh').count()>=1)
    await pg.click('[data-a=wk][data-d="7"]'); chk('next week', 'до поточного' in await pg.inner_text('.s-week'))
    await pg.click('[data-a=wk0]'); await pg.click('[data-a=go][data-tab=calendar]'); chk('calendar', await pg.locator('.cal').count()==1)
    # today: habit & challenge tiles
    await pg.click('#tabs [data-tab=today]'); await pg.click('.tile[data-a=habit]'); await pg.click('.tile[data-a=chday]'); await W()
    s=await st(); chk('habit tick', bool(s['habitLog'].get(s['habits'][0]['id'],{}).get('2026-12-02'))); chk('challenge tick', '2026-12-02' in s['challenges'][0]['checks'])
    # rewards
    await pg.click('#tabs [data-tab=rewards]'); await pg.click('[data-a=rw-add]'); await pg.fill('#rw-name','Кава'); await pg.click('.em-grid [data-e="☕"]'); await pg.fill('#rw-cost','3'); await pg.press('#rw-name','Enter'); await W()
    s=await st(); rw=[r for r in s['rewards'] if r['name']=='Кава']; chk('reward add emoji', rw and rw[0].get('e')=='☕')
    bal=int(await pg.inner_text('#balance'))
    await pg.click('.rwi.ready [data-a=buy] >> nth=0'); await pg.click('.rwi.ready [data-a=buy] >> nth=0'); await W(); await pg.keyboard.press('Escape')
    s=await st(); chk('reward bought', len(s['purchases'])==1 and int(await pg.inner_text('#balance'))<bal)
    n0=len(s['rewards'])
    await pg.click('[data-a=rw-open] >> nth=0'); 
    if await pg.locator('.rwi-more [data-a=main]').count(): await pg.click('.rwi-more [data-a=main]'); await W()
    await pg.click('.rwi-more [data-a=price-edit]'); await pg.fill('.rwi-more input[type=number]','60'); await pg.press('.rwi-more input[type=number]','Enter'); await W()
    s=await st(); chk('price edit', any(r['cost']==60 for r in s['rewards']))
    await pg.click('.rwi-more [data-a=delrw]'); await pg.click('.rwi-more [data-a=delrw]'); await W()
    s=await st(); chk('reward delete', len(s['rewards'])==n0-1)
    chk('history visible', await pg.locator('.hist-d').count()==1)
    # profile
    await pg.click('#acct'); await pg.click('[data-a=set-mode][data-m=hard]'); await W(); s=await st(); chk('mode hard', s['mode']=='hard')
    await pg.click('[data-a=set-mode][data-m=basic]'); await W()
    await pg.click('[data-a=minimal-on][data-n="3"]'); await W(); s=await st(); chk('minimal on', len(s['minimal'])==1)
    await pg.click('#tabs [data-tab=today]'); chk('minimal shown', 'Мінімальний план' in await pg.inner_text('.foot'))
    await pg.click('[data-a=minimal-off]'); await W()
    # untick task
    await pg.click('.sr.done .sck >> nth=0'); await W(); s=await st(); chk('untick', sum(t['done'] for t in s['tasks'] if t.get('day')=='2026-12-02')==0)
    print('flow: OK',len(ok),'BAD',bad,'errs',errs); sys.exit(1 if bad or errs else 0)
    await b.close()
asyncio.run(main())
