// Shared policy for generated Worker responses and static assets. Preserve
// existing more specific asset/API headers, including cache policy and MIME.
export const contentSecurityPolicy="default-src 'self'; base-uri 'none'; object-src 'none'; frame-ancestors 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'self'; form-action 'self';";
export const publicOrigin='https://asteriamc.com';
export const isPreview=(request,env={})=>new URL(request.url).origin!==publicOrigin||env.ASTERIA_ENV==='preview';

export function secureResponse(request,result,{preview=false}={}){
 const headers=new Headers(result.headers);
 if(!headers.has('X-Content-Type-Options'))headers.set('X-Content-Type-Options','nosniff');
 if(!headers.has('Permissions-Policy'))headers.set('Permissions-Policy','camera=(), microphone=(), geolocation=()');
 if(!headers.has('Content-Security-Policy'))headers.set('Content-Security-Policy',contentSecurityPolicy);
 if(!headers.has('X-Frame-Options'))headers.set('X-Frame-Options','DENY');
 if(result.status>=300&&result.status<400&&headers.has('Location'))headers.set('Referrer-Policy','no-referrer');
 else if(!headers.has('Referrer-Policy'))headers.set('Referrer-Policy','strict-origin-when-cross-origin');
 if(preview)headers.set('X-Robots-Tag','noindex, nofollow');
 // HEAD remains bodyless even for early error and setup responses. Do not
 // buffer assets or await cancellation (which may depend on another reader).
 const head=request.method==='HEAD';
 if(head&&result.body)result.body.cancel().catch(()=>{});
 return new Response(head?null:result.body,{status:result.status,statusText:result.statusText,headers});
}
