/* Local, dependency-free 3D Minecraft skin previews. No third-party network requests. */
const roles={banker:"Banker",farmer:"Farmer",fisher:"Fisher",miner:"Miner",florist:"Florist",dyer:"Dyer",baker:"Baker",blacksmith:"Blacksmith",alchemist:"Alchemist",auctioneer:"Auctioneer",broker:"Broker",courier:"Courier",guide:"Guide"};
// Entries are restricted to verified active NPC or owner-provided planned skin textures. Keep credentials, signed skin values
// and personal player identity out of this manifest.
const manifestPath=new URL("./skins.json",import.meta.url);
let manifestPromise;
function manifest(){
 return manifestPromise??=fetch(manifestPath,{credentials:"same-origin",cache:"no-cache"}).then(r=>{if(!r.ok)throw Error("skin manifest");return r.json()});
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
function loadImage(url){return new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=reject;im.src=url.href})}
function mountModel(host,role,skin,info){
 let yaw=-.56,pitch=-.10,drag=null,frame=0;
 const figure=make("figure","merchant-portrait"),area=make("div","merchant-portrait-stage"),canvas=make("canvas","merchant-portrait-canvas");
 canvas.width=256;canvas.height=300;canvas.setAttribute("role","img");canvas.setAttribute("aria-label",roles[role]+(info.status==="planned"?" planned skin, not installed in-game":info.appearance==="updated-design"?" updated skin design preview; in-game installation may differ":" in-game appearance")+", interactive 3D Minecraft character");canvas.tabIndex=0;canvas.setAttribute("aria-describedby","merchant-model-tip-"+role);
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
 host.replaceChildren(figure);render();
}
export async function mountMerchantModel(host){
 if(!host||host.dataset.merchantMounted)return;host.dataset.merchantMounted="1";const role=host.dataset.merchantModel;
 if(!Object.hasOwn(roles,role))return;
 try{const info=(await manifest())[role];if(!info||info.verified!==true||!["live","planned"].includes(info.status)||!["classic","slim"].includes(info.model))throw Error("unverified");
  // Do not interpolate any manifest-supplied URL. Use only known same-origin role filenames.
  const skin=await loadImage(new URL("./"+role+".png",import.meta.url));
  if(skin.width!==64||skin.height!==64)throw Error("unsupported skin");
  mountModel(host,role,skin,info);
 }catch{host.replaceChildren(make("p","merchant-portrait-unavailable","Appearance preview unavailable."))}
}
document.querySelectorAll("[data-merchant-model]").forEach(mountMerchantModel);
