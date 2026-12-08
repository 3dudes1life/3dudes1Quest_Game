/* External-only local test/capture host. No install, build, deployment or persistent server. */
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),cp=require('node:child_process'),pw=require('playwright');
const root=path.resolve(__dirname,'..');
function guard(...paths){if(process.platform==='darwin')cp.execFileSync('python3',['-B','/Volumes/OutAt Mac Mini/Development & Production/ChatGPT Projects/External Development Support/storage-guard/v1/physical-storage-guard.py','check',...paths]);}
async function open(source=root,engine='chromium'){
 if(process.platform==='darwin'&&!process.env.TMPDIR)throw Error('Set TMPDIR to a guarded external path before browser operations');
 guard(source,path.join(root,'test-results'),process.env.TMPDIR||path.join(root,'.artifacts/tmp'));
 const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.webmanifest':'application/manifest+json'};
 const server=http.createServer((req,res)=>{const name=decodeURIComponent(new URL(req.url,'http://localhost').pathname),file=path.resolve(source,'.'+(name==='/'?'/index.html':name));if(!file.startsWith(source+path.sep)){res.writeHead(403);return res.end()}fs.readFile(file,(e,b)=>{res.writeHead(e?404:200,{'Content-Type':types[path.extname(file)]||'application/octet-stream','Cache-Control':'no-store'});res.end(e?'404':b)})});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 let browser;try{if(engine)browser=await pw[engine].launch({headless:true,...(engine==='chromium'&&process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{})})}catch(e){server.close();throw e}
 return{browser,base:'http://127.0.0.1:'+server.address().port,async close(){try{await browser?.close()}finally{await new Promise(r=>server.close(r))}}};
}
module.exports={root,guard,open};
if(require.main===module)(async()=>{for(const engine of(process.env.P2_ENGINES||'chromium').split(',')){const host=await open(path.resolve(process.env.P2_SOURCE||root),engine);try{const original=host.browser.newContext.bind(host.browser);host.browser.newContext=async options=>{const context=await original(options);await context.addInitScript(()=>localStorage.setItem('3dudes1quest-origin-seen','1'));return context};for(const test of(process.env.P2_TESTS||'phase2-presentation,visual-evolution').split(','))await require('../tests/'+test+'.cjs')(host.browser,host.base)}finally{await host.close()}}})().catch(e=>{console.error(e);process.exitCode=1});
