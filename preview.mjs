import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), 'site');
const types = {'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.svg':'image/svg+xml','.json':'application/json','.mp4':'video/mp4','.jpg':'image/jpeg','.png':'image/png','.txt':'text/plain; charset=utf-8'};
function version(dir=root){return fs.readdirSync(dir,{withFileTypes:true}).map(e=>e.isDirectory()?version(path.join(dir,e.name)):String(fs.statSync(path.join(dir,e.name)).mtimeMs)).join('|');}
const server=http.createServer((req,res)=>{
  if(req.url==='/__version'){res.writeHead(200,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify({version:version()}));return;}
  let pathname;try{pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);}catch{res.writeHead(400);res.end();return;}
  // Keep /en/ bookmarkable without maintaining a second copy of the English page.
  if (pathname==='/en' || pathname==='/zh') {
    const url=new URL(req.url,'http://localhost');
    res.writeHead(302,{Location:pathname+'/'+url.search});res.end();return;
  }
  if (pathname==='/en/' || pathname==='/en/index.html') {
    const html=fs.readFileSync(path.join(root,'index.html'),'utf8')
      .replace(/\b(href|src|poster)="(?=assets\/|zh\/|results\.json")/g,'$1="../');
    res.writeHead(200,{'Content-Type':types['.html'],'Content-Length':Buffer.byteLength(html),'Cache-Control':'no-cache'});
    res.end(req.method==='HEAD' ? undefined : html);return;
  }
  const target=path.resolve(root,'.'+pathname+(pathname.endsWith('/')?'index.html':''));
  if(!target.startsWith(root+path.sep)){res.writeHead(403);res.end();return;}
  try{
    const stat=fs.statSync(target);if(!stat.isFile())throw new Error('not-file');
    const headers={'Content-Type':types[path.extname(target)]||'application/octet-stream','Cache-Control':'no-cache','Accept-Ranges':'bytes'};
    if(req.headers.range){
      const match=/^bytes=(\d*)-(\d*)$/.exec(req.headers.range);let start=match?.[1]?Number(match[1]):0,end=match?.[2]?Number(match[2]):stat.size-1;
      if(match && !match[1] && match[2]){start=Math.max(0,stat.size-Number(match[2]));end=stat.size-1;}
      if(!match||start>=stat.size||start>end){res.writeHead(416,{'Content-Range':`bytes */${stat.size}`});res.end();return;}
      end=Math.min(end,stat.size-1);res.writeHead(206,{...headers,'Content-Range':`bytes ${start}-${end}/${stat.size}`,'Content-Length':end-start+1});if(req.method==='HEAD'){res.end();return;}fs.createReadStream(target,{start,end}).pipe(res);
    }else{res.writeHead(200,{...headers,'Content-Length':stat.size});if(req.method==='HEAD'){res.end();return;}fs.createReadStream(target).pipe(res);}
  }catch{res.writeHead(404,{'Content-Type':'text/plain'});res.end('Not found');}
});
const port=Number(process.env.PORT||4173);
server.listen(port,'127.0.0.1',()=>console.log(`WFAN0 preview: http://127.0.0.1:${port}\nRefresh the page after edits in site/. Ctrl+C stops the server.`));
