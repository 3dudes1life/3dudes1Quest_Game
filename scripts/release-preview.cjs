/* Temporary authenticated HTTPS preview relay. No production deployment or account credentials.
   Ships only approved browser resources, including the worker's existing public version metadata. */
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),crypto=require('node:crypto'),cp=require('node:child_process');
const APPROVED='871dfcd91d52793ff29fd08246201921aaa51a2a',root=path.resolve(__dirname,'..');
function guard(...paths){if(process.platform==='darwin')cp.execFileSync('python3',['-B','/Volumes/OutAt Mac Mini/Development & Production/ChatGPT Projects/External Development Support/storage-guard/v1/physical-storage-guard.py','check',...paths],{stdio:'pipe'})}
function publicPaths(source=root){
 const tracked=new Set(cp.execFileSync('git',['ls-tree','-r','--name-only',APPROVED],{cwd:source,encoding:'utf8'}).trim().split('\n')),names=new Set(['index.html','tahoe.html','alaska.html','service-worker.js','manifest.webmanifest','favicon.ico']);
 for(const file of ['index.html','tahoe.html','alaska.html'])for(const m of fs.readFileSync(path.join(source,file),'utf8').matchAll(/(?:src|href)=["']([^"'#]+)["']/g)){const p=m[1].split('?')[0].replace(/^\.\//,'');if(tracked.has(p))names.add(p)}
 for(const m of fs.readFileSync(path.join(source,'service-worker.js'),'utf8').matchAll(/["']\.\/([^"']*)["']/g)){const p=m[1]||'index.html';if(tracked.has(p))names.add(p)}
 for(const p of tracked)if(/^(assets|icons)\//.test(p)&&/\.(png|webp|jpe?g|svg|wav|mp3|ogg|m4a|woff2?|ttf)$/i.test(p))names.add(p);
 return new Set([...names].filter(p=>tracked.has(p)&&!p.startsWith('docs/')));
}
function createPreview(source,{password,expiresAt=Date.now()+4*3600000}={}){
 if(!password||password.length<20)throw Error('A unique strong preview password is required');
 const allow=publicPaths(source),fingerprints=new Map([...allow].map(p=>[p,crypto.createHash('sha256').update(fs.readFileSync(path.join(source,p))).digest('hex')])),session=crypto.randomBytes(32).toString('base64url'),attempts=new Map(),hash=s=>crypto.createHash('sha256').update(s).digest(),equal=(a,b)=>crypto.timingSafeEqual(hash(a),hash(b));
 let publicOrigin=null;
 const server=http.createServer(async(req,res)=>{
  res.setHeader('Cache-Control','no-store');res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Referrer-Policy','same-origin');res.setHeader('X-Frame-Options','DENY');res.setHeader('Content-Security-Policy',"frame-ancestors 'none'; base-uri 'self'; object-src 'none'");res.setHeader('Permissions-Policy','camera=(), microphone=(), geolocation=()');
  const end=(code,text)=>{res.statusCode=code;res.end(text)};if(Date.now()>expiresAt)return end(410,'This temporary preview has expired.');
  let url;try{url=new URL(req.url,'http://preview.local')}catch{return end(400,'Invalid URL')}
  if([...url.searchParams.keys()].some(k=>!['source','v'].includes(k)))return end(403,'Debug and unapproved query parameters are unavailable on this preview.');
  let name;try{name=decodeURIComponent(url.pathname).slice(1)||'index.html'}catch{return end(400,'Invalid path')}
  const loggedIn=(req.headers.cookie||'').split(';').some(c=>{const [k,...v]=c.trim().split('=');return k==='__Host-quest-preview'&&equal(v.join('='),session)});
  if(name==='__preview/login'&&req.method==='POST'){
   const origin=req.headers.origin,host=req.headers.host;if(publicOrigin?origin!==publicOrigin:origin&&origin!=='http://'+host&&origin!=='https://'+host)return end(403,'Origin mismatch');
   const key=req.headers['cf-connecting-ip']||req.socket.remoteAddress,now=Date.now(),old=attempts.get(key);const count=old&&now-old.at<300000?old:{at:now,count:0};if(++count.count>20)return end(429,'Please wait before retrying.');attempts.set(key,count);if(attempts.size>256)attempts.delete(attempts.keys().next().value);
   let body='';try{for await(const chunk of req){body+=chunk;if(Buffer.byteLength(body)>256)return end(413,'Request too large')}}catch{return end(400,'Invalid request')}
   if(!equal(new URLSearchParams(body).get('password')||'',password))return end(401,'Preview password incorrect.');
   res.setHeader('Set-Cookie',`__Host-quest-preview=${session}; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age=${Math.max(1,Math.floor((expiresAt-Date.now())/1000))}`);res.writeHead(303,{Location:'/'});return res.end();
  }
  if(req.method!=='GET'&&req.method!=='HEAD')return end(405,'Method unavailable');
  if(!allow.has(name))return end(404,'Not found');
  if(!loggedIn){res.setHeader('Content-Type','text/html; charset=utf-8');res.statusCode=401;return res.end('<!doctype html><html lang="en"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Private game preview</title><style>body{max-width:440px;margin:10vh auto;padding:24px;background:#11182a;color:#eff7ff;font:18px/1.5 system-ui}input,button{font:inherit;padding:12px;max-width:100%;box-sizing:border-box}button{margin-top:14px}</style><h1>3Dudes1Life: The Quest</h1><p>Temporary owner acceptance preview. Saves here are separate from production.</p><form method="post" action="/__preview/login"><label>Preview password <input name="password" type="password" required autocomplete="off" autofocus></label><button>Open private preview</button></form></html>')}
  const file=path.resolve(source,name);if(!file.startsWith(source+path.sep))return end(404,'Not found');
  try{if(!fs.realpathSync(file).startsWith(fs.realpathSync(source)+path.sep))return end(404,'Not found');const b=await fs.promises.readFile(file);if(crypto.createHash('sha256').update(b).digest('hex')!==fingerprints.get(name))return end(503,'Preview payload changed; restart from the qualified candidate.');res.setHeader('Content-Type',({'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.webmanifest':'application/manifest+json','.json':'application/json','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg','.jpeg':'image/jpeg','.ico':'image/x-icon','.mp3':'audio/mpeg','.wav':'audio/wav'})[path.extname(file)]||'application/octet-stream');if(name==='service-worker.js')res.setHeader('Service-Worker-Allowed','/');res.statusCode=200;res.end(req.method==='HEAD'?undefined:b)}catch{end(404,'Not found')}
 });return{server,allow,expiresAt,setPublicOrigin(value){const u=new URL(value);if(u.protocol!=='https:'||!/^[-a-z0-9]+\.trycloudflare\.com$/.test(u.hostname)||u.username||u.password||u.port)throw Error('Unexpected temporary HTTPS origin');publicOrigin=u.origin;}};
}
module.exports={createPreview,publicPaths};
if(require.main===module)(async()=>{
 guard(root);const allow=publicPaths();cp.execFileSync('git',['diff','--exit-code',APPROVED,'--',...allow],{cwd:root,stdio:'pipe'});
 const created=new Date(),out=path.join(root,'.artifacts','private-preview-'+created.toISOString().replace(/[:.]/g,'-'));guard(out);fs.mkdirSync(out,{recursive:false,mode:0o700});const password=crypto.randomBytes(24).toString('base64url'),preview=createPreview(root,{password});await new Promise(r=>preview.server.listen(0,'127.0.0.1',r));
 const port=preview.server.address().port,child=cp.spawn('/opt/homebrew/bin/cloudflared',['tunnel','--config','/dev/null','--no-autoupdate','--loglevel','info','--metrics','127.0.0.1:0','--url','http://127.0.0.1:'+port],{env:{PATH:process.env.PATH,TMPDIR:process.env.TMPDIR,NO_AUTOUPDATE:'true',TUNNEL_LOGLEVEL:'info',TUNNEL_TRANSPORT_PROTOCOL:'http2'},stdio:['ignore','ignore','pipe']});
 const access={candidate:cp.execFileSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8'}).trim(),approvedPayload:APPROVED,createdUTC:created.toISOString(),expiresUTC:new Date(preview.expiresAt).toISOString(),url:null,password,port,serverPid:process.pid,tunnelPid:child.pid,publicResources:allow.size};const record=path.join(out,'access.json');const write=()=>{guard(record);fs.writeFileSync(record,JSON.stringify(access,null,2)+'\n',{mode:0o600})};write();console.log('Private preview access record:',record);
 let pending='';child.stderr.on('data',b=>{const text=b.toString();guard(path.join(out,'tunnel.log'));fs.appendFileSync(path.join(out,'tunnel.log'),text,{mode:0o600});pending=(pending+text).slice(-8192);const url=pending.match(/https:\/\/[a-z0-9-]+\.trycloudflare\.com/);if(url&&!access.url){access.url=url[0];preview.setPublicOrigin(access.url);write();console.log('HTTPS preview ready:',access.url,'Expires:',access.expiresUTC)}});
 let stopped=false;const stop=()=>{if(stopped)return;stopped=true;child.kill('SIGTERM');preview.server.closeAllConnections?.();preview.server.close();setTimeout(()=>process.exit(0),250).unref()};child.on('error',e=>{console.error('Tunnel unavailable:',e.message);stop()});child.on('exit',()=>stop());process.on('SIGINT',stop);process.on('SIGTERM',stop);setTimeout(stop,Math.max(1,preview.expiresAt-Date.now()));
})().catch(e=>{console.error(e.message);process.exitCode=1});
