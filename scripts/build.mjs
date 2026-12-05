import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';

const root=new URL('../',import.meta.url);
const html=await readFile(new URL('index.html',root),'utf8');
const files=['manifest.webmanifest','brand/prisma-v2-180.png','brand/prisma-v2-192.png','brand/prisma-v2-512.png','brand/pulse-emblem.png'];
const assets=await Promise.all(files.map(async name=>[name,await readFile(new URL(name,root))]));
const marker='__SH_PULSE_RELEASE__';
if(html.split(marker).length!==2)throw new Error('Expected exactly one SH Pulse release marker');
const hash=createHash('sha256').update(html);
for(const [name,bytes] of assets)hash.update(name).update(bytes);
const release=hash.digest('hex');
const out=new URL('dist/',root);
await mkdir(new URL('brand/',out),{recursive:true});
await Promise.all([
  writeFile(new URL('index.html',out),html.replace(marker,release)),
  writeFile(new URL('app-version.json',out),JSON.stringify({release})+'\n'),
  ...assets.map(([name,bytes])=>writeFile(new URL(name,out),bytes)),
]);
console.log('SH Pulse release '+release);
