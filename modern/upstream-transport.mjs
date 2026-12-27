// Bounds both header arrival and body consumption, including service bindings
// and streams that do not themselves observe AbortSignal. Never await cleanup.
export class TransportFailure extends Error {
 constructor(code){super('Upstream transport failed');this.code=code;}
}
const fail=code=>new TransportFailure(code);
const consume=fn=>{try{Promise.resolve(fn()).catch(()=>{});}catch{}};
export function discardBody(response){if(response?.body)consume(()=>response.body.cancel());}
export function deadline(ms){
 const controller=new AbortController(),signal=controller.signal;
 const timer=setTimeout(()=>controller.abort(fail('timeout')),ms);
 async function run(operation,onLate){
  if(signal.aborted)throw fail('timeout');
  return new Promise((resolve,reject)=>{
   const abort=()=>reject(fail('timeout'));
   signal.addEventListener('abort',abort,{once:true});
   Promise.resolve().then(()=>{if(signal.aborted)throw fail('timeout');return operation();}).then(value=>{
    signal.removeEventListener('abort',abort);
    if(signal.aborted){if(onLate)consume(()=>onLate(value));reject(fail('timeout'));}else resolve(value);
   },error=>{signal.removeEventListener('abort',abort);reject(signal.aborted?fail('timeout'):error);});
  });
 }
 return {signal,run,fetch:operation=>run(operation,discardBody),close:()=>clearTimeout(timer)};
}
export const jsonType=value=>/^application\/(?:[a-z0-9!#$&^_.+-]+\+)?json(?:\s*;|$)/i.test(value||'');
export async function readBytes(response,budget,maxBytes,acceptType){
 let reader,complete=false;
 try{
  if(!acceptType(response.headers.get('content-type')))throw fail('non_type');
  const declared=response.headers.get('content-length');
  if(declared!==null&&(!/^\d+$/.test(declared)||Number(declared)>maxBytes))throw fail('too_large');
  if(!response.body)throw fail('invalid_body');
  reader=response.body.getReader();
  let buffer=new Uint8Array(0),length=0,reads=0;
  while(true){
   let next;
   try{next=await budget.run(()=>reader.read());}catch(error){if(error instanceof TransportFailure)throw error;throw fail('body_read_failed');}
   if(next.done){complete=true;break;}
   if(!(next.value instanceof Uint8Array))throw fail('invalid_body');
   const end=length+next.value.byteLength;
   // Cap fragmented/empty chunks too; grow one owned buffer rather than
   // retaining upstream views or an unbounded collection of tiny allocations.
   if(end>maxBytes||++reads>8192)throw fail('too_large');
   if(end>buffer.byteLength){
    const nextBuffer=new Uint8Array(Math.min(maxBytes,Math.max(end,1024,buffer.byteLength*2)));
    nextBuffer.set(buffer);buffer=nextBuffer;
   }
   buffer.set(next.value,length);length=end;
  }
  return buffer.subarray(0,length);
 }finally{
  if(reader){
   if(!complete)consume(()=>reader.cancel());
   try{reader.releaseLock();}catch{}
  }else if(!complete)discardBody(response);
 }
}
export async function readJson(response,budget,maxBytes){
 const bytes=await readBytes(response,budget,maxBytes,jsonType);
 try{return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));}catch{throw fail('invalid_json');}
}
