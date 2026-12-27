"""Local real Chromium tests; all API and external requests intercepted.
No real player account, payment, redemption, or storage changes."""
import http.server, threading, pathlib, os, json
from playwright.sync_api import sync_playwright, expect
root=pathlib.Path('dist').resolve()
out=root.parent/'qa-output'/'features';out.mkdir(parents=True,exist_ok=True)
class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self,*args,**kwargs):super().__init__(*args,directory=str(root),**kwargs)
    def log_message(self,*args):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),Handler)
threading.Thread(target=srv.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{srv.server_port}'
catalog=json.loads((root/'earned-crates.json').read_text())
checks=0
def check(condition,message):
    global checks
    assert condition,message
    checks+=1
try:
 with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH','/usr/bin/chromium'),headless=True,args=['--no-sandbox'])
    for width in (320,390,768,1440):
        page=browser.new_page(viewport={'width':width,'height':900},reduced_motion='reduce')
        calls=[];writes=[];errors=[];state={'invalid':False}
        page.on('pageerror',lambda e:errors.append(str(e)))
        def route(r):
            url=r.request.url
            if r.request.method!='GET':writes.append(url);r.abort()
            elif url==base+'/earned-crates.json':
                calls.append(url)
                r.fulfill(json={**catalog,'paid_keys_enabled':True} if state['invalid'] else catalog)
            elif url.startswith(base+'/api/'):r.fulfill(status=503,json={'status':'unavailable'})
            elif url.startswith(base+'/'):r.continue_()
            else:r.abort()
        page.route('**/*',route);page.goto(base+'/crates/')
        expect(page.locator('#earned-planner')).to_be_visible()
        check(page.locator('.earned-tier').count()==5,'five exact tier cards')
        check(page.locator('.earned-rewards li').count()==20,'twenty reward rows')
        check(page.locator('.earned-tier-header img').count()==5,'five authentic key sprites')
        check(page.evaluate('Array.from(document.querySelectorAll(".earned-tier-header img")).every(i=>i.complete&&i.naturalWidth>0)'),'sprites decoded')
        check(page.evaluate('document.documentElement.scrollWidth<=innerWidth'),'no horizontal page overflow')
        expect(page.locator('#earned-results li').nth(0)).to_contain_text('Common · 1 key')
        check(page.locator('#earned-results li').count()==5,'initial 250 shows 5 estimates')
        for value,check_text in [
            ('0',('Common · 0 keys','Not enough for one key')),
            ('675',('Common · 3 keys','1 bundle + 0 individual · 675 Astralite')),
            ('1600',('Starlight · 3 keys','1 bundle + 0 individual · 1,600 Astralite')),
            ('3300',('Celestial · 3 keys','1 bundle + 0 individual · 3,300 Astralite')),
            ('4550',('Celestial · 4 keys','1 bundle + 1 individual · 4,550 Astralite')),
            ('100000',('Astral · 2 keys','Seasonal · 1 key'))]:
            page.locator('#earned-balance').fill(value)
            for text in check_text:check(text in page.locator('#earned-results').inner_text(),value+' '+text)
        for invalid in ('-1','1.5','1e3','2147483648',''):
            page.locator('#earned-balance').fill(invalid)
            check('valid whole non-negative balance' in page.locator('#earned-results').inner_text(),'invalid '+invalid)
        page.locator('#earned-balance').fill('4550')
        check(len(calls)==1 and not writes,'no subsequent network read/write when estimating')
        if width==390:
            page.locator('#earned-planner').scroll_into_view_if_needed()
            page.screenshot(path=str(out/'earned-crate-calculator-390.png'))
        state['invalid']=True
        with page.expect_response(lambda r:r.url==base+'/earned-crates.json'):
            page.reload()
        check(len(calls)==2,'invalid response actually received')
        check(not page.locator('#earned-planner').is_visible(),'invalid paid-keys flag keeps interactive calculator hidden')
        check(page.locator('.earned-tier').count()==5,'static honest cost information remains')
        check(not errors and not writes,'no JS errors or writes')
        page.close()
    browser.close()
finally:srv.shutdown()
print(f'{checks} real Chromium calculator/preview checks passed')
