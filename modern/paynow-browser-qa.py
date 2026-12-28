# Browser QA uses a local generated build; every provider call is synthetic and any non-local request is blocked.
import http.server, threading, pathlib, os, time
from playwright.sync_api import sync_playwright
root=pathlib.Path('dist').resolve()
out=pathlib.Path(os.environ.get('QA_OUT','/tmp/asteria-cosmetic-qa'));out.mkdir(parents=True,exist_ok=True)
class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self,*args,**kwargs):super().__init__(*args,directory=str(root),**kwargs)
    def log_message(self,*args):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),Handler)
threading.Thread(target=srv.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{srv.server_port}'
checks=0
# The cart lives in a window behind the header button.
def open_cart(page):
    page.locator('#cart-button').click();check(page.locator('#store-cart').is_visible())
def close_cart(page):
    page.locator('#cart-close').click();check(not page.locator('#store-cart').is_visible())
def check(condition):
    global checks
    assert condition
    checks+=1
def fixture(id,name,price,effects,available=True):
    return {'id':id,'name':name,'description':'Synthetic fixture only.','currency':'usd','price_minor':price,'available':available,'maxQuantity':1 if available else 0,'cosmetic_effects':effects}
star=fixture('411486491630370816','Starlight Steps',299,['STARLIGHT'])
celestial=fixture('411486491630370819','Celestial Orbit',399,['CELESTIAL'])
bundle=fixture('411486491630370821','Constellation Collection',899,['STARLIGHT','CELESTIAL','AURORA'])
with sync_playwright() as p:
    for width in map(int,os.environ.get('QA_WIDTHS','320,390,768,1440').split(',')):
        browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH','/usr/bin/chromium'),headless=True,args=['--no-sandbox','--single-process','--no-zygote'])
        page=browser.new_page(viewport={'width':width,'height':900},reduced_motion='reduce')
        sent=[];errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
        state={'state':'setup','products':[]}
        behavior={'conflict':False,'delay':0}
        def route(r):
            url=r.request.url
            if url==base+'/api/store/catalog':
                if behavior['delay']:time.sleep(behavior['delay'])
                r.fulfill(json=state)
            elif url==base+'/api/store/checkout':
                sent.append(r.request.post_data_json)
                if behavior['conflict']:
                    behavior['conflict']=False
                    state.update(state='available',products=[{**bundle,'price_minor':999}])
                    r.fulfill(status=409,json={'code':'catalog_changed','error':'Synthetic quote changed'})
                else:r.fulfill(status=503,json={'error':'Synthetic checkout unavailable'})
            elif url.startswith(base+'/'):r.continue_()
            else:r.abort()
        page.route('**/*',route)
        page.goto(base+'/store/')
        page.locator('.key-card').first.wait_for()
        check(page.locator('.key-card').count()==5)
        check(page.locator('.key-card button').count()==20)
        check(page.locator('.key-card button:not(:disabled)').count()==0)
        check(page.locator('#store-state').is_visible())
        check(page.locator('.key-art img').first.bounding_box()['y']<450)
        check(page.locator('#store-offers').is_hidden());check(not page.locator('#cart-button').is_visible())
        check(page.locator('#paynow-checkout').is_disabled())
        check(page.locator('#store-player').is_disabled())
        check(page.evaluate('document.documentElement.scrollWidth<=innerWidth'))
        if width in (390,1440):page.screenshot(path=str(out/f'store-{width}.png'),full_page=True)
        # Inconsistent response states or duplicate/malformed rows must not activate a UI cart.
        for closed_state in ('review','setup','unavailable'):
            state.update(state=closed_state,products=[star]);page.reload()
            page.locator('#store-products h3').get_by_text('Starlight Steps',exact=True).wait_for(state='attached')
            check(page.locator('#store-offers').is_hidden())
            check(page.locator('#store-products button').is_disabled())
            check(page.locator('#paynow-checkout').is_disabled());check(not sent)
        for malformed in ([star,{**celestial,'id':star['id']}],[star,{**star,'id':'411486491630370822'}],[star,{'id':'invalid'}],[{**star,'price_minor':-1}]):
            state.update(state='available',products=malformed);page.reload()
            page.get_by_text('The store is temporarily unavailable.',exact=False).wait_for(state='attached')
            check(page.locator('#store-offers').is_hidden())
            check(page.locator('#store-products').get_by_role('button',name='Add to cart').count()==0)
            check(page.locator('#paynow-checkout').is_disabled());check(not sent)
        state.update(state='available',products=[{**star,'cosmetic_effects':['CELESTIAL']},{**celestial,'currency':'eur'}])
        page.reload();page.locator('#store-products h3').get_by_text('Starlight Steps',exact=True).wait_for(state='attached')
        check(page.locator('#store-products button:disabled').count()==2)
        check(page.locator('#paynow-checkout').is_disabled());check(not sent)
        # All fifteen key packs for sale: choose packs, fill the cart and send the order.
        tiers=['common','starlight','celestial','astral','seasonal']
        keys=[{'id':str(639572006399909888+n),'name':f'{t} {c}','description':'','currency':'usd','price_minor':100*(n+1),'available':True,'maxQuantity':1,'key':{'tier':t,'count':c},'cosmetic_effects':[]} for n,(t,c) in enumerate((t,c) for t in tiers for c in (1,5,10))]
        state.update(state='available',products=keys);page.reload()
        page.locator('#key-buy-common:not(:disabled)').wait_for()
        check(page.locator('.key-card button:disabled').count()==0);check(page.locator('#store-state').is_hidden());check(page.locator('#store-extras').is_hidden())
        page.locator('.key-pack[data-tier=astral][data-count="10"]').click()
        check(page.locator('#key-price-astral').inner_text()=='$12.00' and page.locator('#key-each-astral').inner_text()=='for 10 keys')
        check(page.locator('#cart-button').is_visible() and page.locator('#cart-button-total').inner_text()=='$0.00' and not page.locator('#cart-button-count').is_visible())
        open_cart(page);check(not page.locator('#store-checkout').is_visible());page.keyboard.press('Escape')
        page.locator('#key-buy-astral').click();check(not page.locator('#store-cart').is_visible());check(page.locator('#cart-button-total').inner_text()=='$12.00')
        page.locator('#key-buy-astral').click();check(page.locator('#store-cart').is_visible());check('already in your cart' in page.locator('#checkout-status').inner_text());close_cart(page)
        page.locator('#key-buy-common').click()
        check(page.locator('#cart-button-total').inner_text()=='$13.00' and page.locator('#cart-button-count').inner_text()=='2')
        check(page.locator('#cart-button').get_attribute('aria-label')=='Open cart: 2 items, $13.00')
        # The button stays in view at the top while the page scrolls.
        page.evaluate('scrollTo(0,document.body.scrollHeight)');box=page.locator('#cart-button').bounding_box();check(box['y']>=0 and box['y']+box['height']<=130 and box['x']+box['width']<=width);check(box['height']>=44 or width>580)
        page.evaluate('scrollTo(0,0)');header=page.locator('.navwrap').bounding_box();check(header['height']<90)
        if width in (390,1440):page.screenshot(path=str(out/f'store-header-{width}.png'))
        open_cart(page)
        check(page.locator('#cart-total').inner_text()=='Subtotal: $13.00')
        if width in (390,1440):page.screenshot(path=str(out/f'store-cart-{width}.png'))
        close_cart(page)
        # Reward preview: every key opens its own window with all 13 rewards and their chances.
        for tier in ('common','starlight','celestial','astral','seasonal'):
            box=page.locator('#crate-preview-'+tier);check(not box.is_visible())
            page.locator('#key-'+tier+' .crate-strip').click();check(box.is_visible());check(box.locator('.crate-slot').count()==13);check(box.locator('.crate-item:visible').count()==1)
            check(all(n>0 for n in box.locator('img').evaluate_all('async a=>{for(const i of a){i.loading="eager";await i.decode()}return a.map(i=>i.naturalWidth)}')))
            slot=box.locator('.crate-slot').nth(6);slot.click();check(box.locator('.crate-item').nth(6).is_visible() and slot.get_attribute('aria-pressed')=='true')
            check(box.evaluate('e=>e.scrollWidth<=e.clientWidth'));check(all(h>=44 for h in box.locator('.crate-slot').evaluate_all('a=>a.map(e=>e.getBoundingClientRect().height)')))
            page.keyboard.press('Escape');check(not box.is_visible())
        page.locator('#key-common .key-art').click();check(page.locator('#crate-preview-common').is_visible());page.locator('#crate-preview-common .crate-close').click();check(not page.locator('#crate-preview-common').is_visible())
        open_cart(page);page.locator('#store-player').fill('ExamplePlayer')
        check(page.evaluate('document.documentElement.scrollWidth<=innerWidth'))
        if width in (390,1440):page.screenshot(path=str(out/f'store-open-{width}.png'),full_page=True)
        page.locator('#paynow-checkout').click();page.get_by_text('Synthetic checkout unavailable').wait_for()
        order=sent.pop();check(order=={'username':'ExamplePlayer','lines':[{'id':keys[11]['id'],'quantity':1,'price_minor':1200,'currency':'usd'},{'id':keys[0]['id'],'quantity':1,'price_minor':100,'currency':'usd'}]})
        state.update(state='available',products=[star,celestial,bundle])
        page.reload()
        button=page.locator('#store-products').get_by_role('button',name='Add to cart')
        button.first.wait_for()
        check(button.count()==3)
        check(page.locator('#store-products-title').inner_text()=='Official offers')
        button.nth(0).click();button.nth(0).click()
        check(page.locator('#store-cart').is_visible())
        check(page.locator('#cart-total').inner_text()=='Subtotal: $2.99')
        check('already in your cart' in page.locator('#checkout-status').inner_text())
        close_cart(page);button.nth(2).click()
        check('overlaps' in page.locator('#checkout-status').inner_text())
        check(page.locator('#cart-total').inner_text()=='Subtotal: $2.99')
        close_cart(page);button.nth(1).click();open_cart(page)
        check(page.locator('#cart-total').inner_text()=='Subtotal: $6.98')
        check(page.locator('#cart-lines').get_by_role('button',name='Remove Starlight Steps').is_visible())
        check(page.locator('#cart-lines').get_by_role('button',name='Add one Starlight Steps').count()==0)
        page.locator('#cart-lines').get_by_role('button',name='Remove Starlight Steps').click()
        page.locator('#cart-lines').get_by_role('button',name='Remove Celestial Orbit').click()
        check(page.locator('#paynow-checkout').is_disabled())
        close_cart(page);button.nth(2).click();open_cart(page)
        check(page.locator('#cart-total').inner_text()=='Subtotal: $8.99')
        check(not page.locator('#store-player').is_disabled())
        page.locator('#store-player').fill('ExamplePlayer')
        page.locator('#paynow-checkout').click()
        page.get_by_text('Synthetic checkout unavailable').wait_for()
        check(sent==[{'username':'ExamplePlayer','lines':[{'id':bundle['id'],'quantity':1,'price_minor':899,'currency':'usd'}]}])
        check(not page.locator('#paynow-checkout').is_disabled())
        behavior['conflict']=True
        page.locator('#paynow-checkout').click()
        page.get_by_text('Review the refreshed catalogue and select your items again.',exact=False).wait_for()
        check(len(sent)==2 and sent[1]['lines'][0]['price_minor']==899)
        check(page.locator('#paynow-checkout').is_disabled())
        check(page.locator('#cart-lines').inner_text()=='Your cart is empty.')
        check(page.locator('#cart-total').inner_text()=='')
        check(page.locator('#store-products').get_by_role('button',name='Add to cart').count()==1)
        close_cart(page);page.locator('#store-products').get_by_role('button',name='Add to cart').click();open_cart(page)
        check(page.locator('#cart-total').inner_text()=='Subtotal: $9.99')
        check(len(sent)==2)
        page.locator('#paynow-checkout').click()
        page.get_by_text('Synthetic checkout unavailable').wait_for()
        check(len(sent)==3 and sent[2]['lines'][0]['price_minor']==999)
        if width==390:
            # Simulate a legitimate 8-second upstream catalog, longer than the
            # previous client's 7-second deadline but under Worker 12 seconds.
            behavior['delay']=8.2
            page.reload()
            page.locator('#store-products').get_by_role('button',name='Add to cart').wait_for(timeout=15000)
            check(page.locator('#store-products-title').inner_text()=='Official offers')
            check(len(sent)==3)
            behavior['delay']=0
        check(page.evaluate('document.documentElement.scrollWidth<=innerWidth'))
        check(not errors)
        page.close()
        browser.close()
srv.shutdown()
print(f'{checks} responsive and synthetic fixture browser assertions passed')
