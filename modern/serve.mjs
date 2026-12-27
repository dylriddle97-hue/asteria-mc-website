import {createServer} from 'node:http';
import {readFile,stat} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
import worker from './preview-worker.mjs';
const base=resolve('dist');const mime={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.xml':'application/xml','.svg':'image/svg+xml','.txt':'text/plain'};
const headerFile=await readFile(base+'/_headers','utf8');
const csp=headerFile.match(/Content-Security-Policy: (.+)/)?.[1]??'';
const config=await readFile(base+'/404.html');
async function assets(request){
 const u=new URL(request.url);let target;
 try{target=resolve(base,'.'+decodeURIComponent(u.pathname));}catch{return new Response('Bad path',{status:400});}
 if(target!==base&&!target.startsWith(base+sep))return new Response('Not found',{status:404});
 try{
  const s=await stat(target);
  if(s.isDirectory()) {
   if(!u.pathname.endsWith('/'))return Response.redirect(new URL(u.pathname+'/'+u.search,u),308);
   target=resolve(target,'index.html');
  }
  const bytes=await readFile(target);
  return new Response(request.method==='HEAD'?null:bytes,{headers:{'Content-Type':mime[extname(target)]??'application/octet-stream','Content-Security-Policy':csp,'X-Content-Type-Options':'nosniff'}});
 }catch{return new Response(request.method==='HEAD'?null:config,{status:404,headers:{'Content-Type':mime['.html']}});}
}
createServer(async(req,res)=>{
 try{const request=new Request('http://127.0.0.1:'+process.env.PORT+(req.url??'/'),{method:req.method});
 const response=await worker.fetch(request,{ASSETS:{fetch:assets}});
 res.writeHead(response.status,Object.fromEntries(response.headers));res.end(Buffer.from(await response.arrayBuffer()));
 }catch{res.writeHead(500);res.end();}
}).listen(Number(process.env.PORT??8457),'127.0.0.1',()=>console.log('Asteria staging simulator is ready.'));
