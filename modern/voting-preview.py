"""Create and audit standalone offline rendering of the actual guide page."""
from pathlib import Path
from html.parser import HTMLParser
import re,base64,mimetypes,sys
root=Path('dist').resolve()
html=(root/'vote/index.html').read_text()
css=(root/'realm.css').read_text()
assert 'name="robots" content="noindex, follow"' in html
assert 'https://asteriamc.com/vote/' not in (root/'sitemap.xml').read_text()
assert 'href="/vote/"' in (root/'community/index.html').read_text()
html=re.sub(r'<script\b[^>]*>.*?</script>','',html,flags=re.S|re.I)
html=re.sub(r'<link\b[^>]*>','',html,flags=re.I)
html=re.sub(r'<meta\b[^>]*(?:property="og:|name="twitter:)[^>]*>','',html,flags=re.I)
html=html.replace('</head>', '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; img-src data:; form-action \'none\'; base-uri \'none\'"><style>'+css+'</style></head>')
html=html.replace('<main id="main"', '<div class="wrap notice" role="note"><strong>Offline development preview.</strong> Listings and voting rewards remain disabled. This is not the live website.</div><main id="main"')
def embed(m):
 fp=(root/m.group(1).lstrip('/')).resolve()
 assert root in fp.parents and fp.is_file()
 return 'src="data:'+mimetypes.guess_type(fp)[0]+';base64,'+base64.b64encode(fp.read_bytes()).decode()+'"'
html=re.sub(r'src="(/assets/[^"]+)"',embed,html)
# Keep local jump links, but make every non-local navigation inert in this local file.
html=re.sub(r'<a\b([^>]*?)href="(?!#)[^"]+"([^>]*?)>',r'<a\1aria-disabled="true"\2>',html)
class Audit(HTMLParser):
 def __init__(self):super().__init__();self.cards=0;self.disabled=0;self.images=0;self.ids=set()
 def handle_starttag(self,tag,attrs):
  a=dict(attrs)
  assert tag not in ('script','form','iframe','link','object','embed')
  assert 'src' not in a or a['src'].startswith('data:')
  assert 'href' not in a or a['href'].startswith('#')
  if 'id' in a:assert a['id'] not in self.ids;self.ids.add(a['id'])
  if a.get('class')=='voting-provider':self.cards+=1
  if a.get('class')=='voting-disabled':self.disabled+=1
  if tag=='img':self.images+=1;assert 'alt' in a
a=Audit();a.feed(html)
assert a.cards==2 and a.disabled==2 and a.images==2
Path(sys.argv[1]).write_text(html)
print(f'PASS actual built page: {a.cards} unpublished cards, {a.disabled} disabled states, {a.images} inline logos, no active external navigation, scripts, forms or remote resources; noindex and excluded from sitemap.')
