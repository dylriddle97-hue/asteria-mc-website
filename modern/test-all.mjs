// Production release gate: execute each top-level modern test, never pass an empty glob.
import { readdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
const dir=fileURLToPath(new URL('.',import.meta.url));
const names=readdirSync(dir,{withFileTypes:true})
  .filter(e=>e.isFile()&&e.name.endsWith('.test.mjs')).map(e=>e.name).sort();
if(names.length<14){console.error('Release gate: missing expected modern test files');process.exit(1);}
console.log(`Release gate: ${names.length} modern test files`);
const result=spawnSync(process.execPath,['--test',...names.map(n=>join(dir,n))],{stdio:'inherit'});
if(result.error)console.error('Release gate: unable to run tests',result.error);
process.exit(result.status===0?0:1);
