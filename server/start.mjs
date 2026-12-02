import {createServer} from 'node:http';
import {createAssistantHandler} from './assistant.mjs';
const handle=createAssistantHandler();
createServer((req,res)=>{if(new URL(req.url,'http://localhost').pathname==='/api/ask')return handle(req,res);res.writeHead(404);res.end();}).listen(Number(process.env.PORT||8787),'0.0.0.0',()=>console.log('Assistant API ready'));
