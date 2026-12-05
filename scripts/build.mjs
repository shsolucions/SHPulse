import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';

const root=new URL('../',import.meta.url);
const html=await readFile(new URL('index.html',root),'utf8');
// Exact deploy content identifies a release, including a logo embedded in the HTML.
const marker='__SH_PULSE_RELEASE__';
if(html.split(marker).length!==2)throw new Error('Expected exactly one SH Pulse release marker');
const release=createHash('sha256').update(html).digest('hex');
const out=new URL('dist/',root);
await mkdir(out,{recursive:true});
await Promise.all([
  writeFile(new URL('index.html',out),html.replace(marker,release)),
  writeFile(new URL('app-version.json',out),JSON.stringify({release})+'\n'),
]);
console.log('SH Pulse release '+release);
