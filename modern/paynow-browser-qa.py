# Browser tests use a local build and explicit synthetic provider fixtures only.
import http.server, threading, pathlib
from playwright.sync_api import sync_playwright
root=pathlib.Path('dist').resolve()
class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self,*args,**kwargs):super().__init__(*args,directory=str(root),**kwargs)
    def log_message(self,*args):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),Handler)
threading.Thread(target=srv.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{srv.server_port}'
checks=0
def check(condition):
    global checks
    assert condition
    checks+=1
fixture={"id":"411486491630370816","name":"Example cosmetic","description":"Synthetic fixture – not a real offer.","currency":"usd","price_minor":199,"available":True}
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox'])
    for width in (320,390,768,1440):
        page=browser.new_page(viewport={'width':width,'height':900})
        page.route('**/api/store/catalog',lambda r:r.fulfill(json={'state':'setup','products':[]}))
        page.goto(base+'/store/')
        page.get_by_text('The collection is being prepared').wait_for()
        check(page.locator('#paynow-checkout').is_disabled())
        check(page.evaluate('document.documentElement.scrollWidth<=innerWidth'))
        if width==1440:page.screenshot(path='/tmp/asteria-store-desktop.png',full_page=True)
        if width==390:page.screenshot(path='/tmp/asteria-store-mobile.png',full_page=True)
        page.unroute('**/api/store/catalog')
        page.route('**/api/store/catalog',lambda r:r.fulfill(json={'state':'available','products':[fixture,{**fixture,'id':'411486491630370819','name':'Unavailable example','available':False}]}))
        page.reload()
        page.get_by_role('button',name='Add to cart').wait_for()
        check(page.get_by_role('button',name='Coming soon').is_disabled())
        check(page.get_by_text('$1.99').count()>=1)
        page.get_by_role('button',name='Add to cart').click()
        check(not page.locator('#paynow-checkout').is_disabled())
        check(page.locator('#cart-total').inner_text()=='Subtotal: $1.99')
        page.get_by_role('button',name='Add one Example cosmetic').click()
        check(page.locator('#cart-total').inner_text()=='Subtotal: $3.98')
        page.get_by_role('button',name='Remove one Example cosmetic').click()
        check(page.locator('#cart-total').inner_text()=='Subtotal: $1.99')
        sent=[]
        def checkout(route):
            sent.append(route.request.post_data_json)
            route.fulfill(status=503,json={'error':'Synthetic checkout unavailable'})
        page.route('**/api/store/checkout',checkout)
        page.locator('#store-player').fill('ExamplePlayer')
        page.locator('#paynow-checkout').click()
        page.get_by_text('Synthetic checkout unavailable').wait_for()
        check(sent==[{'username':'ExamplePlayer','lines':[{'id':fixture['id'],'quantity':1}]}])
        check(not page.locator('#paynow-checkout').is_disabled())
        check(page.evaluate('document.documentElement.scrollWidth<=innerWidth'))
        page.get_by_role('button',name='Remove one Example cosmetic').click()
        check(page.locator('#paynow-checkout').is_disabled())
        page.close()
    browser.close()
srv.shutdown()
print(f'{checks} responsive browser assertions passed')
