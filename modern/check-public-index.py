"""Verify generated content and search policy; no remote indexing requests."""
from pathlib import Path
from html.parser import HTMLParser
import xml.etree.ElementTree as ET
from urllib.parse import urlsplit
import json,sys
ROOT=Path(sys.argv[1]) if len(sys.argv)>1 else Path('dist')
PROD=(ROOT/'robots.txt').read_text().startswith('User-agent: *\nAllow: /')
ORIGIN='https://asteriamc.com'
class Page(HTMLParser):
 def __init__(self):super().__init__();self.meta={};self.canon=[];self.links=[]
 def handle_starttag(self,tag,attrs):
  a=dict(attrs)
  if tag=='meta' and a.get('name'): self.meta[a['name']]=a.get('content','')
  if tag=='meta' and a.get('property'): self.meta[a['property']]=a.get('content','')
  if tag=='link' and a.get('rel')=='canonical':self.canon.append(a.get('href'))
  if tag=='a' and a.get('href'):self.links.append(a['href'])
def parse(f):
 p=Page();p.feed(f.read_text());assert len(p.canon)==1,f;return p
def file(url):
 p=urlsplit(url)
 return ROOT/p.path.lstrip('/')/('index.html') if p.path.endswith('/') else ROOT/p.path.lstrip('/')
ns={'s':'http://www.sitemaps.org/schemas/sitemap/0.9'}
urls=[e.text for e in ET.parse(ROOT/'sitemap.xml').findall('s:url/s:loc',ns)]
assert len(urls)==len(set(urls))
inventory=json.loads((ROOT/'data/page-inventory.json').read_text())
assert len(inventory)==494
expected={ORIGIN+x['url'] for x in inventory if x['indexable']}
assert set(urls)==expected
expected_live={'/','/discover/','/archive/','/play/','/community/','/account-help/','/stats/','/marketplace/','/store/','/updates/','/rules/','/privacy/'}
assert len(expected)==(12 if PROD else 0)
assert {urlsplit(u).path for u in expected}==(expected_live if PROD else set())
all_pages=sorted(ROOT.rglob('*.html'))
for f in all_pages:
 p=parse(f);robots=p.meta.get('robots','')
 path='/'+str(f.relative_to(ROOT)).removesuffix('index.html') if f.name=='index.html' else '/'+str(f.relative_to(ROOT))
 on_sitemap=ORIGIN+path in expected
 assert ('noindex' in robots)!=on_sitemap,(f,robots,on_sitemap)
 if on_sitemap:
  assert p.canon==[ORIGIN+path],(f,p.canon)
  assert p.meta['description']
  assert p.meta['og:url']==ORIGIN+path
 if path.startswith('/codex/') or path=='/interfaces/':
  assert 'Archived RPG reference' in p.meta['description'],f
 if p.meta.get('og:image'):
  assert p.meta['og:image']==ORIGIN+'/assets/asteria-square.png'
  assert p.meta['og:image:width']==p.meta['og:image:height']=='1024'
  assert p.meta['twitter:card']=='summary'
  assert p.meta['twitter:title']==p.meta['og:title']
  assert p.meta['twitter:description']==p.meta['og:description']
 # Any legacy/static alias fallback must have its canonical target as an accessible link.
 if path in ['/world/','/rankings/','/leaderboards/','/treasury/','/account/','/players/','/players/profile/','/systems/','/armory/']:
  assert 'noindex' in robots
  assert urlsplit(p.canon[0]).path in [urlsplit(x).path for x in p.links]
assert (ROOT/'account-help/index.html').is_file()
help=parse(ROOT/'account-help/index.html')
assert 'https://atlas.asteriamc.com/?view=account' in help.links
assert '/account-help/' in parse(ROOT/'community/index.html').links
assert '/account-help/' in parse(ROOT/'privacy/index.html').links
assert 'crate keys, their prices and the chance of every reward' in parse(ROOT/'store/index.html').meta['description']
assert 'whitelisted' in parse(ROOT/'index.html').meta['description']
assert 'Sitemap:' in (ROOT/'robots.txt').read_text() if PROD else 'Disallow: /' in (ROOT/'robots.txt').read_text()
print(f'PUBLIC_INDEX_PASS {len(all_pages)} HTML documents; {len(inventory)} accessible content routes; {len(urls)} sitemap URLs; production={PROD}')
