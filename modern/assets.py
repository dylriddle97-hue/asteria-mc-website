"""Make aspect-preserving web derivatives. Leave original assets unchanged."""
from pathlib import Path
from PIL import Image
import json
root=Path(__file__).resolve().parents[1]
source=root/'site/assets'
out=root/'dist/assets/web'
out.mkdir(parents=True,exist_ok=True)
manifest={}
# Artwork of the old RPG stays in the repository and is not published.
archived=set(json.loads((root/'modern/archived-assets.json').read_text()))
for f in sorted(source.rglob('*')):
 if f.suffix.lower() not in ('.png','.jpg','.webp'):continue
 if f.relative_to(source).parts[0] in archived:continue
 key='/assets/'+f.relative_to(source).as_posix()
 with Image.open(f) as im:
  im.load(); w,h=im.size
  manifest[key]={'width':w,'height':h,'bytes':f.stat().st_size,'mode':im.mode,'variants':[]}
  # In-body responsive derivatives of the exact current branding masters.
  # Do not alter originals or the social-card image path. Encode losslessly
  # after normal aspect-preserving resampling; keep each original as the
  # highest-density and src fallback. No separate artwork is introduced.
  brand={
   'asteria-nav-monogram.webp':('asteria-nav-monogram',(64,128)),
   'asteria-nav-lettering.webp':('asteria-nav-lettering',(144,288)),
   'asteria-square.png':('asteria-store-emblem',(256,512,768))
  }.get(f.name)
  if brand:
   stem,widths=brand
   for width in widths:
    if w<=width:continue
    dst=out/(stem+f'-{width}.webp')
    revised=im.convert('RGBA')
    revised.thumbnail((width,10000),Image.Resampling.LANCZOS)
    revised.save(dst,'WEBP',lossless=True,method=6,exact=True)
    manifest[key]['variants'].append({'path':'/assets/web/'+dst.name,'width':width,'bytes':dst.stat().st_size})
   continue
  # Original PNG sprites and brand transparency are retained. Limit source photo
  # derivatives to physical widths; never resample or slice model contact sheets.
  master=f.name=='asteria-wordmark.png'
  if not master and (w<900 or 'wordmark' in f.stem or f.name.startswith(('asteria-square','asteria-favicon'))):continue
  for width in ((400,600,800,1200) if master else (480,800,1200)):
   if w<width:continue
   dst=out/(f.stem+f'-{width}.webp')
   revised=im.convert('RGBA' if 'A' in im.getbands() else 'RGB')
   revised.thumbnail((width,10000),Image.Resampling.LANCZOS)
   revised.save(dst,'WEBP',quality=(84 if width<=600 else 90) if master else 91,method=5,alpha_quality=100)
   manifest[key]['variants'].append({'path':'/assets/web/'+dst.name,'width':width,'bytes':dst.stat().st_size})
(root/'dist/asset-inventory.json').write_text(json.dumps(manifest,indent=2)+'\n')
