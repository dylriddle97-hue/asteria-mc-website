from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit, unquote
import json
root=Path('dist')
class Checker(HTMLParser):
 def __init__(self,p):super().__init__();self.file=p;self.ids=set();self.refs=[];self.canonical=[]
 def handle_starttag(self,tag,attrs):
  a=dict(attrs)
  if 'id' in a:
   assert a['id'] not in self.ids,(self.file,a['id'])
   self.ids.add(a['id'])
  if tag=='img':assert 'alt' in a and 'width' in a and 'height' in a,(self.file,a)
  if tag=='link' and a.get('rel')=='canonical':self.canonical.append(a.get('href'))
  for key in ('href','src','action'):
   if a.get(key,'').startswith('/'):self.refs.append(a[key])
  if a.get('srcset'):
   self.refs.extend(x.strip().split()[0] for x in a['srcset'].split(','))
can=set();n=0;links=0
for f in root.rglob('*.html'):
 c=Checker(f);c.feed(f.read_text())
 assert len(c.canonical)==1,(f,c.canonical)
 for ref in set(c.refs):
  p=urlsplit(ref).path
  t=root/unquote(p).lstrip('/')
  assert t.exists(),(f,ref)
  if t.is_dir():assert (t/'index.html').is_file(),(f,ref)
  links+=1
 n+=1
for e in json.loads((root/'data/page-inventory.json').read_text()):
 assert e['url'] not in can,e;can.add(e['url'])
print(f'{n} generated HTML documents; {links} local href, form and image references resolved; {len(can)} unique canonical content URLs.')
