"""Run after node modern/build.mjs --production, with installed Chromium.
All API data is synthetic and local. No outbound browser requests."""
import os, threading, time
from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
from urllib.parse import urlparse,parse_qs
from playwright.sync_api import sync_playwright, expect
today=int(time.time()//86400)
keys=('play_ticks','player_kills','mob_kills','blocks_mined','blocks_placed','deaths')
def point(offset,val,players):
 return dict(day=today+offset,players=players,**dict.fromkeys(keys,val))
points=[point(-29,4,1),point(-13,10,2),point(-8,11,2),point(-6,12,2),point(-2,22,3),point(-1,23,3),point(0,20,2)]
def fixture(history,rows=None):
 return dict(status='available',totals=dict(players=2,updated=today*86400,**dict.fromkeys(keys,20)),rows=rows or [],history=history,hasMore=False)
srv=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory='dist'))
threading.Thread(target=srv.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{srv.server_port}'
checks=0
def check(v):
 global checks
 assert v
 checks+=1
try:
 with sync_playwright() as p:
  browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH','/usr/bin/chromium'),headless=True,args=['--no-sandbox'])
  for width in (320,390,768,1440):
   page=browser.new_page(viewport={'width':width,'height':900},reduced_motion='reduce')
   errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
   state={'history':points,'offline':False,'rows':[]};calls=[]
   def route(r):
    url=r.request.url
    if url.startswith(base+'/api/v1/stats?'):
     calls.append(url)
     if state['offline']:r.fulfill(status=503,json={'status':'unavailable'})
     else:
      q=parse_qs(urlparse(url).query).get('q',[''])[0].lower()
      selected=[row for row in state['rows'] if q in row['username'].lower()]
      r.fulfill(json=fixture(state['history'],selected))
    elif url==base+'/api/v1/status':r.fulfill(json={'status':'available','online':False})
    elif url.startswith(base+'/'):r.continue_()
    else:r.abort()
   page.route('**/*',route);page.goto(base+'/stats/')
   expect(page.locator('#stats-history-range')).to_contain_text('7 of 30')
   check(page.locator('#stats-chart circle').count()==7)
   check(page.locator('#stats-chart polyline').count()==1)
   check(page.locator('#stats-chart svg').get_attribute('viewBox')==('0 0 330 225' if width<=520 else '0 0 760 225'))
   n_before=len(calls);page.set_viewport_size({'width':1440 if width<=520 else 390,'height':900})
   expect(page.locator('#stats-chart svg')).to_have_attribute('viewBox','0 0 760 225' if width<=520 else '0 0 330 225')
   check(page.locator('#stats-chart circle').count()==7 and len(calls)==n_before)
   page.set_viewport_size({'width':width,'height':900})
   expect(page.locator('#stats-chart svg')).to_have_attribute('viewBox','0 0 330 225' if width<=520 else '0 0 760 225')
   check(page.locator('#stats-chart circle').count()==7 and len(calls)==n_before)
   n=len(calls);page.get_by_role('button',name='7 days').click()
   check(len(calls)==n);check(page.get_by_role('button',name='7 days').get_attribute('aria-pressed')=='true')
   check(page.locator('#stats-chart circle').count()==4)
   page.locator('#stats-chart-metric').select_option('blocks_mined')
   check('+8' in page.locator('#stats-history-summary').inner_text())
   page.get_by_role('button',name='14 days').click();check(page.locator('#stats-chart circle').count()==6)
   check(page.evaluate('document.documentElement.scrollWidth<=innerWidth'))
   state['history']=[point(0,0,0)];page.locator('#stats-refresh').click();page.get_by_text('Only one snapshot',exact=False).wait_for()
   check(page.locator('#stats-chart svg').count()==0)
   state['history']=[];page.locator('#stats-refresh').click();page.get_by_text('No daily snapshots recorded',exact=False).wait_for()
   check(not page.locator('#stats-history-summary').is_visible())
   state['offline']=True;page.locator('#stats-refresh').click();page.get_by_text('Statistics feed offline',exact=True).wait_for()
   check(page.locator('#stats-history-table tbody tr').count()==0)
   state['offline']=False;state['history']=points;page.locator('#stats-refresh').click();expect(page.locator('#stats-history-range')).to_contain_text('6 of 14')
   check(page.locator('#stats-chart circle').count()==6);check(not errors)
   # Actual public-record dialog; all names and stats are synthetic.
   state['rows']=[dict(username='FixtureAlpha',rank=1,**dict.fromkeys(keys,24)),dict(username='FixtureBeta',rank=2,**dict.fromkeys(keys,15))]
   page.locator('#stats-refresh').click();expect(page.locator('#stats-table tbody tr')).to_have_count(2)
   check(page.locator('#stats-podium button').count()==2)
   page.locator('#stats-podium button').first.click();expect(page.locator('#stats-player')).to_be_visible()
   check(page.locator('#stats-player-name').inner_text()=='FixtureAlpha')
   check('player=FixtureAlpha' in page.url)
   page.keyboard.press('Escape');expect(page.locator('#stats-player')).not_to_be_visible()
   page.wait_for_function("!new URLSearchParams(location.search).has('player')");check('player=' not in page.url)
   page.locator('#stats-search').fill('FixtureBeta');page.locator('#stats-filter button[type=submit]').click()
   expect(page.locator('#stats-table tbody tr')).to_have_count(1)
   check('FixtureBeta' in page.locator('#stats-table').inner_text())
   check(not page.locator('#stats-podium').is_visible())
   page.goto(base+'/stats/?player=FixtureAlpha');expect(page.locator('#stats-player')).to_be_visible()
   check(page.locator('#stats-player-name').inner_text()=='FixtureAlpha')
   # Simulate the public feed no longer returning an opted-out account.
   state['rows']=state['rows'][1:]
   page.evaluate("document.dispatchEvent(new Event('visibilitychange'))")
   expect(page.locator('#stats-player')).not_to_be_visible()
   check(page.locator('#stats-player-record').inner_text()=='')
   check(page.locator('#stats-player-name').inner_text()=='Player record')
   page.wait_for_function("!new URLSearchParams(location.search).has('player')");check('player=' not in page.url)
   check(page.locator('#stats-table tbody tr').count()==0)
   page.locator('#stats-clear').click();expect(page.locator('#stats-table tbody tr')).to_have_count(1)
   check('FixtureAlpha' not in page.locator('#stats-table').inner_text())
   if width in (390,1440):
    out=Path('qa-output/features');out.mkdir(parents=True,exist_ok=True)
    page.locator('section[aria-labelledby=trends-title]').screenshot(path=str(out/f'stats-synthetic-trends-{width}.png'))
   check(not errors)
   page.close()
  browser.close()
finally:srv.shutdown()
print(f'{checks} responsive synthetic browser assertions passed')
