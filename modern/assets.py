"""Make aspect-preserving web derivatives. Leave original assets unchanged."""
from pathlib import Path
from PIL import Image
import json
root=Path(__file__).resolve().parents[1]
source=root/'site/assets'
out=root/'dist/assets/web'
out.mkdir(parents=True,exist_ok=True)
manifest={}
for f in sorted(source.rglob('*')):
 if f.suffix.lower() not in ('.png','.jpg','.webp'):continue
 key='/assets/'+f.relative_to(source).as_posix()
 with Image.open(f) as im:
  im.load(); w,h=im.size
  manifest[key]={'width':w,'height':h,'bytes':f.stat().st_size,'mode':im.mode,'variants':[]}
  # Original PNG sprites and brand transparency are retained. Limit source photo
  # derivatives to physical widths; never resample or slice model contact sheets.
  master=f.name=='asteria-wordmark.png'
  if not master and (w<900 or 'wordmark' in f.stem or f.name.startswith(('asteria-square','asteria-favicon'))):continue
  for width in ((400,600,800,1200) if master else (480,800,1200)):
   if w<width:continue
   dst=out/(('gui-' if '/gui/' in f.as_posix() else '')+f.stem+f'-{width}.webp')
   revised=im.convert('RGBA' if 'A' in im.getbands() else 'RGB')
   revised.thumbnail((width,10000),Image.Resampling.LANCZOS)
   revised.save(dst,'WEBP',quality=(84 if width<=600 else 90) if master else 93 if '/gui/' in f.as_posix() else 91,method=5,alpha_quality=100)
   manifest[key]['variants'].append({'path':'/assets/web/'+dst.name,'width':width,'bytes':dst.stat().st_size})
(root/'dist/asset-inventory.json').write_text(json.dumps(manifest,indent=2)+'\n')
