/* Owner-authorized 4.0.0 metadata release: reject every unapproved gameplay/artwork change. */
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),cp=require('node:child_process'),vm=require('node:vm'),assert=require('node:assert/strict');
const {root,guard}=require('./phase2-harness.cjs'),BASE='8af6ba1625f0dd0c6687c34c173f2f610ab9eda6',VERSION='4.0.0',REVISION='production-400-1';
const show=file=>cp.execFileSync('git',['show',BASE+':'+file],{cwd:root,maxBuffer:16*1024*1024});
const metadata=new Set(['VERSION.txt','package.json','js/core/quest-release.js','index.html','tahoe.html','alaska.html']);
function expected(file,old){
 let s=old.toString();
 if(metadata.has(file)){s=s.replaceAll('3.4.1',VERSION);if(file==='js/core/quest-release.js')s=s.replace('visual-evolution-phase2-1',REVISION);return Buffer.from(s)}
 if(file==='tests/release-version.cjs')return Buffer.from(s.replace("await ip.evaluate(()=>caches.has('3dudes1quest-3.4.1-import-update-test-old'))","await ip.evaluate(version=>caches.has('3dudes1quest-'+version+'-import-update-test-old'),expected)"));
 if(file==='tests/production-upgrade.cjs')return Buffer.from(s.replaceAll("'visual-evolution-phase2-1'","'production-400-1'").replace("await ready(p);assert.ok((await p.title()).startsWith('3Dudes1Life: The Quest'));","await ready(p);assert.equal(await p.evaluate(()=>QuestRelease.version),'4.0.0');assert.ok((await p.title()).startsWith('3Dudes1Life: The Quest'));").replace("assert.equal(await p.evaluate(()=>QuestRelease.cacheRevision),'production-400-1');","assert.equal(await p.evaluate(()=>QuestRelease.cacheRevision),'production-400-1');assert.equal(await p.evaluate(()=>QuestRelease.version),'4.0.0');"));
 if(file==='.github/workflows/game-checks.yml')return Buffer.from(s.replace('871dfcd91d52793ff29fd08246201921aaa51a2a\n','871dfcd91d52793ff29fd08246201921aaa51a2a 8af6ba1625f0dd0c6687c34c173f2f610ab9eda6\n').replace('      - run: npm test\n','      - run: node scripts/verify-release400.cjs\n      - run: npm test\n'));
 return old;
}
const rows=[],changed=[];for(const row of cp.execFileSync('git',['ls-tree','-rz',BASE],{cwd:root}).toString().split('\0').filter(Boolean)){
 const [info,file]=row.split('\t'),[mode,type,sha]=info.split(' ');assert.equal(type,'blob');const full=path.join(root,file),data=mode==='120000'?Buffer.from(fs.readlinkSync(full)):fs.readFileSync(full),blob=crypto.createHash('sha1').update('blob '+data.length+'\0').update(data).digest('hex');
 if(blob!==sha){assert.deepEqual(data,expected(file,show(file)),file+' must match the exact authorized metadata/test transformation');changed.push(file)}
 if(mode!=='120000')assert.equal(Boolean(fs.statSync(full).mode&0o111),mode==='100755',file+' permissions');rows.push({file,sha256:crypto.createHash('sha256').update(data).digest('hex')});
}
assert.deepEqual([...changed].sort(),[...metadata,'.github/workflows/game-checks.yml','tests/release-version.cjs','tests/production-upgrade.cjs'].sort());
const context={self:{}};vm.runInNewContext(fs.readFileSync(path.join(root,'js/core/quest-release.js'),'utf8'),context);assert.equal(context.self.QuestRelease.version,VERSION);assert.equal(context.self.QuestRelease.cacheRevision,REVISION);
assert.equal(JSON.parse(fs.readFileSync(path.join(root,'package.json'))).version,VERSION);assert.equal(fs.readFileSync(path.join(root,'VERSION.txt'),'utf8').trim(),VERSION);
assert.deepEqual(fs.readFileSync(path.join(root,'manifest.webmanifest')),show('manifest.webmanifest'),'PWA identity and icons byte-identical');assert.deepEqual(fs.readFileSync(path.join(root,'service-worker.js')),show('service-worker.js'),'worker behavior unchanged; imported metadata gives new cache');
for(const file of ['index.html','tahoe.html','alaska.html']){const html=fs.readFileSync(path.join(root,file),'utf8');assert.ok(html.includes('<span data-release-version>v4.0.0</span>'));assert.ok(!html.includes('3.4.1'));assert.ok(html.includes('3Dudes1Life: The Quest'))}
const assets=JSON.parse(fs.readFileSync(path.join(root,'docs/visual-evolution-1992/asset-integrity.json'))).assets;assert.equal(assets.length,176);for(const a of assets)assert.equal(crypto.createHash('sha256').update(fs.readFileSync(path.join(root,a.file))).digest('hex'),a.sha256,a.file);
const out=path.join(root,'test-results/release400');guard(out);fs.mkdirSync(out,{recursive:true});fs.writeFileSync(path.join(out,'source-integrity.json'),JSON.stringify({qualifiedSource:BASE,version:VERSION,cacheRevision:REVISION,originalFiles:rows.length,byteIdenticalFiles:rows.length-changed.length,exactAuthorizedChanges:changed,approvedAssets:assets.length,manifestIdentityUnchanged:true,workerBehaviorUnchanged:true,files:rows},null,2)+'\n');
console.log('PASS 4.0.0 release:',rows.length-changed.length,'original files byte-identical; six metadata files and three test/CI changes exact;',assets.length,'artwork assets unchanged; PWA identity preserved.');
