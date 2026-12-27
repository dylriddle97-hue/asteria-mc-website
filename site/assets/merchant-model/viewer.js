/* Local, dependency-free 3D Minecraft skin previews. No third-party network requests. */
const roles={banker:"Banker",farmer:"Farmer",fisher:"Fisher",miner:"Miner",florist:"Florist",dyer:"Dyer",baker:"Baker",blacksmith:"Blacksmith",alchemist:"Alchemist",auctioneer:"Auctioneer",broker:"Broker",courier:"Courier",guide:"Guide"};
// Entries are restricted to verified active NPC or owner-provided planned skin textures. Keep credentials, signed skin values
// and personal player identity out of this manifest.
const manifestPath=new URL("./skins.json?v=r11",import.meta.url);
const updatedRoles=new Set(["banker","farmer","fisher","miner"]);
let manifestPromise;
function manifest(){
 return manifestPromise??=fetch(manifestPath,{credentials:"omit",cache:"no-cache",signal:AbortSignal.timeout(7000)}).then(r=>{if(!r.ok)throw Error("skin manifest");return r.json()}).catch(e=>{manifestPromise=null;throw e});
}
function make(tag,cls,text=""){let el=document.createElement(tag);el.className=cls;if(text)el.textContent=text;return el}
function shape(x,y,z,w,h,d,u,v,U,V){
 const x1=x+w,y1=y+h,z1=z+d;
 // Standard Java skin cuboid UV layouts: top / bottom; right / front / left / back.
 const face=(p,dx,dy,fw,fh,shade)=>({p,uv:[u+dx,v+dy,fw,fh],outer:[U+dx,V+dy,fw,fh],shade});
 return [
  face([[x,y,z1],[x1,y,z1],[x1,y1,z1],[x,y1,z1]],d,d,w,h,0),
  face([[x1,y,z],[x,y,z],[x,y1,z],[x1,y1,z]],d+w+d,d,w,h,.12),
  face([[x,y,z],[x,y,z1],[x,y1,z1],[x,y1,z]],0,d,d,h,.10),
  face([[x1,y,z1],[x1,y,z],[x1,y1,z],[x1,y1,z1]],d+w,d,d,h,.17),
  face([[x,y,z],[x1,y,z],[x1,y,z1],[x,y,z1]],d,0,w,d,0),
  face([[x,y1,z1],[x1,y1,z1],[x1,y1,z],[x,y1,z]],d+w,0,w,d,.24)
 ];
}
function meshes(slim){
 const a=slim?3:4;
 return [
  ...shape(-4,0,-4,8,8,8,0,0,32,0),
  ...shape(-4,8,-2,8,12,4,16,16,16,32),
  ...shape(-4-a,8,-2,a,12,4,40,16,40,32),
  ...shape(4,8,-2,a,12,4,32,48,48,48),
  ...shape(-4,20,-2,4,12,4,0,16,0,32),
  ...shape(0,20,-2,4,12,4,16,48,0,48)
 ];
}
async function loadImage(url,expected){
 // Fetch only the fixed public role file without cookies. Worker allowlist is
 // authoritative; verify actual bytes against the manifest again in-browser.
 const res=await fetch(url,{credentials:"omit",signal:AbortSignal.timeout(7000)});
 if(!res.ok||!res.headers.get("content-type")?.startsWith("image/png")||!(/^[a-f0-9]{64}$/).test(expected))throw Error("skin response");
 const reader=res.body?.getReader();if(!reader)throw Error("skin response");
 const chunks=[];let length=0;
 try{while(true){const {value,done}=await reader.read();if(done)break;length+=value.byteLength;if(length>8192){await reader.cancel();throw Error("skin size");}chunks.push(value);}}finally{reader.releaseLock();}
 const bytes=new Uint8Array(length);let at=0;for(const chunk of chunks){bytes.set(chunk,at);at+=chunk.length;}
 const hash=Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",bytes)),x=>x.toString(16).padStart(2,"0")).join("");
 if(hash!==expected)throw Error("skin digest");
 const blob=new Blob([bytes],{type:"image/png"});
 if(typeof createImageBitmap==="function"){try{return await createImageBitmap(blob);}catch{/* use standard image decode */}}
 // data: fallback is compatible with the existing img-src CSP (no blob URL).
 const data=await new Promise((resolve,reject)=>{const fr=new FileReader();fr.onload=()=>resolve(fr.result);fr.onerror=reject;fr.readAsDataURL(blob);});
 return new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=reject;im.src=data;});
}
function mountModel(host,role,skin,info){
 let yaw=-.56,pitch=-.10,drag=null,frame=0;
 const figure=make("figure","merchant-portrait"),area=make("div","merchant-portrait-stage"),canvas=make("canvas","merchant-portrait-canvas");
 canvas.width=256;canvas.height=300;canvas.setAttribute("role","img");canvas.setAttribute("aria-label",roles[role]+(info.status==="planned"?" planned skin, not installed in-game":" in-game appearance")+", interactive 3D Minecraft character");canvas.tabIndex=0;canvas.setAttribute("aria-describedby","merchant-model-tip-"+role);
 const help=make("p","merchant-portrait-tip","Drag or use arrow keys to rotate.");help.id="merchant-model-tip-"+role;
 const controls=make("div","merchant-portrait-controls");
 const left=make("button","merchant-portrait-button","↶"),reset=make("button","merchant-portrait-button","Reset"),right=make("button","merchant-portrait-button","↷");
 for(const [button,label] of [[left,"Rotate "+roles[role]+" left"],[reset,"Reset "+roles[role]+" view"],[right,"Rotate "+roles[role]+" right"]]){button.type="button";button.setAttribute("aria-label",label)}
 controls.append(left,reset,right);area.append(canvas);figure.append(area,controls,help);
 const ctx=canvas.getContext("2d",{alpha:true});if(!ctx)throw Error("canvas unsupported");
 const faces=meshes(info.model==="slim");
 function render(){
  frame=0;ctx.clearRect(0,0,canvas.width,canvas.height);const cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch),scale=7.8;
  const project=([x,y,z])=>{y-=16;const rx=x*cy+z*sy,rz=z*cy-x*sy,ry=y*cp-rz*sp,depth=rz*cp+y*sp;return [128+rx*scale,150+ry*scale,depth]};
  const projected=[];
  for(const face of faces){const p=face.p.map(project),[a,b,c]=p;const cross=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);if(cross<=0)continue;projected.push({face,p,z:p.reduce((v,q)=>v+q[2],0)/4})}
  projected.sort((a,b)=>a.z-b.z);
  for(const {face,p} of projected){const [a,b,,d]=p,[x,y,w,h]=face.uv;
   ctx.save();ctx.imageSmoothingEnabled=false;ctx.transform((b[0]-a[0])/w,(b[1]-a[1])/w,(d[0]-a[0])/h,(d[1]-a[1])/h,a[0],a[1]);
   ctx.drawImage(skin,x,y,w,h,0,0,w,h);
   if(skin.height===64){const [ox,oy,ow,oh]=face.outer;ctx.drawImage(skin,ox,oy,ow,oh,0,0,w,h)}
   if(face.shade){ctx.fillStyle="rgba(7,16,29,"+face.shade+")";ctx.fillRect(0,0,w,h)}
   ctx.restore();
  }
 }
 function update(){if(!frame)frame=requestAnimationFrame(render)}
 function rotate(dx,dy=0){yaw+=dx;pitch=Math.max(-.7,Math.min(.7,pitch+dy));update()}
 left.addEventListener("click",()=>rotate(-Math.PI/8));right.addEventListener("click",()=>rotate(Math.PI/8));reset.addEventListener("click",()=>{yaw=-.56;pitch=-.10;update()});
 canvas.addEventListener("keydown",e=>{const k={ArrowLeft:[-.2,0],ArrowRight:[.2,0],ArrowUp:[0,-.1],ArrowDown:[0,.1]}[e.key];if(k){e.preventDefault();rotate(...k)}else if(e.key==="Home"){e.preventDefault();reset.click()}});
 canvas.addEventListener("pointerdown",e=>{if(e.button!==0)return;drag={id:e.pointerId,x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId);canvas.classList.add("dragging")});
 canvas.addEventListener("pointermove",e=>{if(!drag||e.pointerId!==drag.id)return;rotate((e.clientX-drag.x)*.014,(e.clientY-drag.y)*.008);drag.x=e.clientX;drag.y=e.clientY});
 function end(e){if(drag?.id===e.pointerId){drag=null;canvas.classList.remove("dragging")}}
 canvas.addEventListener("pointerup",end);canvas.addEventListener("pointercancel",end);canvas.addEventListener("lostpointercapture",end);
 const restoreFocus=host.contains(document.activeElement);
 host.replaceChildren(figure);render();
 if(restoreFocus)canvas.focus({preventScroll:true});
}
function placeholder(host,role,state="pending"){
 const figure=make("figure","merchant-portrait merchant-portrait-placeholder"),area=make("div","merchant-portrait-stage"),
 shape=make("div","merchant-portrait-pending");
 const msg=make("p",state==="failed"?"merchant-portrait-unavailable":"merchant-portrait-pending-message",
 state==="failed"?"Appearance preview unavailable.":state==="loading"?"Loading appearance…":"Appearance preview");
 shape.append(msg);area.append(shape);
 const controls=make("div","merchant-portrait-controls");
 const button=make("button","merchant-portrait-button",state==="failed"?"Retry preview":"Load preview");button.type="button";button.setAttribute("aria-label",(state==="failed"?"Retry ":"Load ")+roles[role]+" appearance");
 // Keep the same element/focus while an explicit load is in progress; on
 // completion mountModel moves its focus to the canvas if still in this card.
 button.addEventListener("click",()=>mountMerchantModel(host));
 controls.append(button);figure.append(area,controls,make("p","merchant-portrait-tip","Preview loads when nearby."));host.replaceChildren(figure);
 return button;
}
export async function mountMerchantModel(host){
 if(!host)return;const role=host.dataset.merchantModel;
 if(!Object.hasOwn(roles,role)||["loading","ready"].includes(host.dataset.merchantMounted))return;
 if(host.dataset.merchantMounted==="failed")manifestPromise=null; // explicit retry refreshes a stale manifest
 host.dataset.merchantMounted="loading";host.setAttribute("aria-busy","true");
 let button=host.querySelector(".merchant-portrait-button");
 if(!button)button=placeholder(host,role,"loading");
 button.setAttribute("aria-disabled","true");button.textContent="Loading…";
 const msg=host.querySelector(".merchant-portrait-pending-message");if(msg)msg.textContent="Loading appearance…";
 try{const info=(await manifest())[role];if(!info||info.verified!==true||!["live","planned"].includes(info.status)||!["classic","slim"].includes(info.model))throw Error("unverified");
  const skin=await loadImage(new URL("./"+role+".png"+(updatedRoles.has(role)?"?v=r11":""),import.meta.url),info.sha256);
  if(skin.width!==64||skin.height!==64){skin.close?.();throw Error("unsupported skin");}
  mountModel(host,role,skin,info);host.dataset.merchantMounted="ready";
 }catch{
  const restoreFocus=host.contains(document.activeElement);
  host.dataset.merchantMounted="failed";const retry=placeholder(host,role,"failed");if(restoreFocus)retry.focus({preventScroll:true});
 }finally{host.removeAttribute("aria-busy");}
}
export function startMerchantModels(root=document){
 const hosts=[...root.querySelectorAll("[data-merchant-model]")].filter(host=>Object.hasOwn(roles,host.dataset.merchantModel));
 // Reserve each portrait's final geometry before lazy loading, preventing
 // later sections from jumping when users scroll or follow a jump link.
 for(const host of hosts){if(!host.dataset.merchantMounted){host.dataset.merchantMounted="pending";placeholder(host,host.dataset.merchantModel);}}
 if(typeof IntersectionObserver!=="function"){hosts.forEach(mountMerchantModel);return;}
 const observer=new IntersectionObserver(entries=>{for(const entry of entries){if(entry.isIntersecting){observer.unobserve(entry.target);mountMerchantModel(entry.target);}}},{rootMargin:"320px 0px",threshold:0});
 hosts.forEach(host=>{if(host.dataset.merchantMounted==="pending")observer.observe(host);});
}
startMerchantModels();
