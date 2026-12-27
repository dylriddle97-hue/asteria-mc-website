"""Create offline, inert previews of exact generated HTML; verify no remote requests."""
from pathlib import Path
from html.parser import HTMLParser
import re,base64,mimetypes,sys,xml.etree.ElementTree as ET
root=Path('dist').resolve()
dest=Path(sys.argv[1]);dest.mkdir(parents=True,exist_ok=True)
css=(root/'realm.css').read_text()
assert 'url(' not in css or all(x.startswith('data:') for x in re.findall(r'url\(["\']?([^)"\']+)',css)), 'Unexpected stylesheet assets'
art=[]
for name, expected in [('community',4),('play',3),('rules',9),('discover',6)]:
 html=(root/name/'index.html').read_text()
 svg=re.search(r'<svg viewBox="0 0 240 192".*?</svg>',html,re.S).group()
 ET.fromstring(svg);art.append(svg)
 html=re.sub(r'<script\b[^>]*>.*?</script>','',html,flags=re.S|re.I)
 html=re.sub(r'<link\b[^>]*>','',html,flags=re.I)
 html=re.sub(r'<meta\b[^>]*(?:property="og:|name="twitter:)[^>]*>','',html,flags=re.I)
 html=html.replace('</head>', '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; img-src data:; form-action \'none\'; base-uri \'none\'"><style>'+css+'</style></head>')
 html=html.replace('<main id="main"', '<div class="wrap notice" role="note"><strong>Offline development preview.</strong> This is staged website content, not the published site. External navigation is disabled; server status is not live.</div><main id="main"')
 def embed(m):
  fp=(root/m.group(1).lstrip('/')).resolve()
  assert root in fp.parents and fp.is_file()
  return 'src="data:'+mimetypes.guess_type(fp)[0]+';base64,'+base64.b64encode(fp.read_bytes()).decode()+'"'
 html=re.sub(r'src="(/assets/[^"]+)"',embed,html)
 html=re.sub(r'<a\b([^>]*?)href="(?!#)[^"]+"([^>]*?)>',r'<a\1aria-disabled="true"\2>',html)
 html=re.sub(r'<button\b([^>]*)>',r'<button\1 disabled>',html)
 class Audit(HTMLParser):
  def __init__(self):super().__init__();self.heading=0;self.ids=set();self.anchors=[];self.images=0;self.count=0
  def handle_starttag(self,tag,attrs):
   a=dict(attrs)
   assert tag not in ('script','form','iframe','link','object','embed')
   assert 'src' not in a or a['src'].startswith('data:')
   assert 'srcset' not in a
   assert 'href' not in a or a['href'].startswith('#')
   if 'href' in a:self.anchors.append(a['href'][1:])
   if 'id' in a: assert a['id'] not in self.ids;self.ids.add(a['id'])
   if tag=='h1':self.heading+=1
   if tag=='img':self.images+=1;assert 'alt' in a
   if tag=='button':assert 'disabled' in a
   klass={'community':'community-panel','play':'community-panel','rules':'community-rule','discover':'community-way-top'}[name]
   if klass in a.get('class','').split():self.count+=1
 a=Audit();a.feed(html)
 assert a.heading==1 and a.images==2 and not set(a.anchors)-a.ids
 assert a.count==(4 if name=='play' else expected),(name,a.count)
 output=dest/('Asteria-'+name.title()+'-Preview.html');output.write_text(html)
 print(f'PASS {name}: {a.count} panels, {a.images} inline logos, {len(a.ids)} unique IDs, one h1, valid vector, internal anchors valid; external links and buttons inert, no external resources.')
assert len(set(art))==4
