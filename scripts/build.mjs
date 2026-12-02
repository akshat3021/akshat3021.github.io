import {cp,mkdir,rm} from 'node:fs/promises';
import {resolve} from 'node:path';
const out=resolve('dist');
await rm(out,{recursive:true,force:true});
await mkdir(out,{recursive:true});
for(const entry of ['index.html','src','assets','robots.txt','sitemap.xml','.nojekyll'])await cp(entry,resolve(out,entry),{recursive:true});
console.log('Static production build created in dist/');
