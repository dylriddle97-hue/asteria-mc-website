"""Create a no-network local display of the built Store concept. Not a live catalogue."""
import base64,mimetypes,pathlib,re,sys
from html.parser import HTMLParser
root=pathlib.Path('dist').resolve()
html=(root/'store/index.html').read_text()
css=(root/'realm.css').read_text()
html=re.sub(r'<script\b[^>]*>.*?</script>', '', html, flags=re.S|re.I)
html=re.sub(r'<link\b[^>]*>', '', html, flags=re.I)
html=re.sub(r'<meta\b[^>]*(?:property="og:|name="twitter:)[^>]*>', '', html, flags=re.I)
html=html.replace('</head>', '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; img-src data:; form-action \'none\'; base-uri \'none\'"><style>'+css+'</style></head>')
html=html.replace('<main id="main"', '<div class="wrap notice" role="note"><strong>Offline development preview.</strong> The live inventory was not queried. Checkout is permanently disabled in this file.</div><main id="main"')
html=html.replace('Checking the official catalogue…','Offline preview · No verified live products loaded. Checkout is closed.')
html=html.replace('id="store-empty" hidden','id="store-empty"')
html=html.replace('<div class="store-products" id="store-products"></div>', '<div class="store-products" id="store-products"><article class="store-product crate-product"><div class="crate-key-image"><img src="/assets/asteria-common-crate-key.png" width="32" height="32" alt="Authentic Common Crate Key"></div><div class="crate-product-body"><div class="status">Earned gameplay · Not for sale</div><h3>Common Crate Key</h3><p>Crate keys are planned earned rewards, separate from this cosmetic collection.</p><a class="button secondary" href="https://asteriamc.com/crates/">Earned crate guide (staged route)</a></div></article></div>')
def embed(m):
    relative=m.group(1)
    fp=(root/relative.lstrip('/')).resolve()
    assert root in fp.parents and fp.is_file(), relative
    mime=mimetypes.guess_type(fp)[0] or 'application/octet-stream'
    return 'src="data:'+mime+';base64,'+base64.b64encode(fp.read_bytes()).decode()+'"'
html=re.sub(r'src="(/assets/[^"]+)"',embed,html)
html=re.sub(r'href="(/[^"]*)"',lambda m:'href="https://asteriamc.com'+m.group(1)+'"',html)
# Preserve no-site-activity defaults: no auto external requests, no forms, no active script.
html=html.replace('<form id="store-checkout">','<div id="store-checkout" role="group" aria-label="Inactive checkout preview">').replace('</form>','</div>')
class Audit(HTMLParser):
    def __init__(self):super().__init__();self.cards=0;self.images=0;self.blocked=False;self.ids=set()
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        assert tag not in ('script','form','iframe','link','object','embed'),tag
        assert 'src' not in a or a['src'].startswith('data:'),tag
        if tag=='img':self.images+=1;assert 'alt' in a
        if a.get('class')=='cosmetic-offer':self.cards+=1
        if 'id' in a:assert a['id'] not in self.ids;self.ids.add(a['id'])
        if a.get('id')=='paynow-checkout':assert 'disabled' in a;self.blocked=True
audit=Audit();audit.feed(html)
assert audit.cards==4 and audit.images>=4 and audit.blocked
out=pathlib.Path(sys.argv[1]);out.write_text(html)
print(f'PASS offline preview: {audit.cards} concept cards, {audit.images} inline images, no script/forms/network-loaded resources, checkout disabled')
