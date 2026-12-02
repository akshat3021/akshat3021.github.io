import {createServer} from 'node:http';
import {createAssistantHandler} from '../server/assistant.mjs';
const handleAssistant=createAssistantHandler();
import {createReadStream} from 'node:fs';
import {stat,realpath} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
const root=await realpath(process.argv.includes('--dist')?'dist':'.');
const args=process.argv.slice(2),i=args.indexOf('--port');
const port=Number(i>=0?args[i+1]:process.env.PORT||5173);
const mime={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.js':'text/javascript; charset=utf-8','.webp':'image/webp','.svg':'image/svg+xml','.pdf':'application/pdf','.txt':'text/plain; charset=utf-8','.xml':'application/xml'};
createServer(async(req,res)=>{try{
  const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
  if(pathname==='/api/ask')return handleAssistant(req,res);
  if(!['/','/index.html','/robots.txt','/sitemap.xml','/.nojekyll'].includes(pathname)&&!pathname.startsWith('/src/')&&!pathname.startsWith('/assets/'))throw new Error('Not found');
  const file=await realpath(resolve(root,'.'+(pathname==='/'?'/index.html':pathname)));
  if(!file.startsWith(root+sep)||!(await stat(file)).isFile())throw new Error('Not found');
  if(!['GET','HEAD'].includes(req.method)){res.writeHead(405);return res.end();}
  res.writeHead(200,{'Content-Type':mime[extname(file)]||'application/octet-stream','X-Content-Type-Options':'nosniff','Cache-Control':'no-cache'});
  if(req.method==='HEAD')return res.end();
  createReadStream(file).pipe(res);
}catch{res.writeHead(404,{'Content-Type':'text/plain'});res.end('Not found');}}).listen(port,'127.0.0.1',()=>console.log(`Portfolio: http://127.0.0.1:${port}`));
