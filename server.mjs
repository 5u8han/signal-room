import {createServer} from 'node:http';
import {readFile,stat,mkdir} from 'node:fs/promises';
import {createReadStream} from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {localBinding} from './worker/local-db.js';
import {handleAPI} from './worker/api.js';
const root=fileURLToPath(new URL('.',import.meta.url)),dist=path.join(root,'dist');
await mkdir(path.join(root,'.local'),{recursive:true});
const DB=localBinding(path.join(root,'.local','portfolio.sqlite'),await readFile(path.join(root,'migrations','0001_initial.sql'),'utf8'));
const types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json; charset=utf-8','.jpg':'image/jpeg','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.ttf':'font/ttf','.woff2':'font/woff2','.txt':'text/plain; charset=utf-8','.mp4':'video/mp4','.mp3':'audio/mpeg','.vtt':'text/vtt; charset=utf-8','.pdf':'application/pdf'};
const fallbackCsp="default-src 'self'; img-src 'self' data: blob:; media-src 'self' blob:; style-src 'self' 'unsafe-inline'; script-src 'self' https://challenges.cloudflare.com; font-src 'self'; connect-src 'self' https://challenges.cloudflare.com; frame-src https://challenges.cloudflare.com; object-src 'none'; base-uri 'none'; frame-ancestors 'none'";
// Same policy as production: the build writes it (with the hash of the inline theme script) into dist/_headers.
const csp=await readFile(path.join(dist,'_headers'),'utf8').then(text=>/^\s*Content-Security-Policy:\s*(.+)$/m.exec(text)?.[1].trim(),()=>undefined)||fallbackCsp;
const port=Number(process.env.PORTFOLIO_STUDIO_PORT||4320);
const server=createServer(async(req,res)=>{try{
 const address='http://127.0.0.1:'+port;const url=new URL(req.url,address);
 if(url.pathname.startsWith('/api/')){
  let size=0;const chunks=[];for await(const chunk of req){size+=chunk.length;if(size>8192){res.writeHead(413);res.end();return}chunks.push(chunk)}
  const request=new Request(url,{method:req.method,headers:req.headers,...(!['GET','HEAD'].includes(req.method)?{body:Buffer.concat(chunks)}:{})});
  const result=await handleAPI(request,{DB,LOCAL_DEV:true,SITE_ORIGIN:address});res.writeHead(result.status,Object.fromEntries(result.headers));res.end(Buffer.from(await result.arrayBuffer()));return;
 }
 if(!['GET','HEAD'].includes(req.method)){res.writeHead(405);res.end();return}
 let relative=decodeURIComponent(url.pathname).replace(/^\/+/, '')||'index.html';if(!path.extname(relative))relative+='.html';
 let file=path.resolve(dist,relative);if(!file.startsWith(dist+path.sep))throw new Error('Not found');
 let status=200,info=await stat(file).catch(()=>null);
 // Same as production (assets.not_found_handling = "404-page"): anything that is not a file gets 404.html, with a 404 status.
 if(!info?.isFile()){file=path.join(dist,'404.html');status=404;info=await stat(file)}
 // A PDF is not a page: no page policy, and never indexed (the same rule is in public/_headers).
 const pdf=path.extname(file)==='.pdf';
 const headers={'Content-Type':types[path.extname(file)]||'application/octet-stream','Cache-Control':'no-cache','X-Content-Type-Options':'nosniff','Referrer-Policy':'strict-origin-when-cross-origin',...(pdf?{'X-Robots-Tag':'noindex, nofollow'}:{'Content-Security-Policy':csp}),'Accept-Ranges':'bytes','Content-Length':info.size};
 let start=0,end=info.size-1;if(req.headers.range&&status===200){const match=/^bytes=(\d*)-(\d*)$/.exec(req.headers.range);if(!match||(!match[1]&&!match[2])){res.writeHead(416);res.end();return}if(!match[1])start=Math.max(0,info.size-Number(match[2]));else{start=Number(match[1]);if(match[2])end=Math.min(end,Number(match[2]))}if(start>end||start>=info.size){res.writeHead(416,{'Content-Range':`bytes */${info.size}`});res.end();return}status=206;headers['Content-Range']=`bytes ${start}-${end}/${info.size}`;headers['Content-Length']=end-start+1}
 res.writeHead(status,headers);if(req.method==='HEAD'){res.end();return}createReadStream(file,{start,end}).on('error',()=>res.destroy()).pipe(res);
 }catch{
  if(res.headersSent){res.destroy();return}
  // A malformed address, or no 404.html (an unbuilt dist/): fall back to a plain answer.
  try{const page=await readFile(path.join(dist,'404.html'));res.writeHead(404,{'Content-Type':types['.html'],'Cache-Control':'no-cache','X-Content-Type-Options':'nosniff','Content-Security-Policy':csp});res.end(req.method==='HEAD'?undefined:page)}
  catch{res.writeHead(404,{'Content-Type':'text/plain'});res.end('This route is not available.')}
 }});
server.listen(port,'127.0.0.1',()=>console.log(`Sub portfolio studio: http://127.0.0.1:${port}\nLocal SQLite workspace; no Cloudflare resources are modified.`));
for(const signal of ['SIGINT','SIGTERM'])process.on(signal,()=>server.close(()=>{DB.close();process.exit(0)}));
