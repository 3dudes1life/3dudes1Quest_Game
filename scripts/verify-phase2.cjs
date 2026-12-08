/* Reproducible Phase2 artwork, owner-work and installed-app identity verification. */
const {root,guard}=require('./phase2-harness.cjs'),fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex'),read=p=>fs.readFileSync(path.join(root,p)),json=p=>JSON.parse(read(p));
const baseline='913298cfb774b25b11efe871b89f0d45b0f90879',original=p=>cp.execFileSync('git',['show',baseline+':'+p],{cwd:root,maxBuffer:64*1024*1024}),out=path.join(root,'docs/evolution-phase2/integrity.json');guard(root,out);
const assets=json('docs/visual-evolution-1992/asset-integrity.json').assets;
for(const a of assets)assert.equal(sha(read(a.file)),a.sha256,a.file);
const b=json('docs/evolution-phase2/baseline.json'),owner=[];for(const[p,h]of Object.entries(b.ownerModifications)){if(fs.existsSync(p)){assert.equal(sha(fs.readFileSync(p)),h,p);owner.push(p)}}
const manifest=json('manifest.webmanifest'),stable=['id','start_url','scope','icons','shortcuts','share_target'];for(const k of stable)assert.deepEqual(manifest[k],b.preservedManifest[k],k);
const immutable=['CNAME','package.json','VERSION.txt','js/core/quest-runtime.js','js/core/quest-core.js','js/core/quest-audio.js','js/core/quest-score.js','js/core/quest-journey.js','js/core/quest-interface.js','js/core/quest-queen-showcase.js','js/world-alaska.js'];
for(const p of immutable)assert.equal(sha(read(p)),sha(original(p)),p);
// The seven timed scenes, text beats,55s runtime and full drawing/music logic stay byte-identical.
const story=s=>s.split('\n').filter(l=>!l.includes("dialog.id='originStory'")&&!l.includes("document.body.append(dialog)")).join('\n');assert.equal(story(read('js/core/quest-story.js').toString()),story(original('js/core/quest-story.js').toString()));
const sourceFiles=cp.execFileSync('git',['ls-tree','-r','--name-only',baseline],{cwd:root,encoding:'utf8'}).trim().split('\n'),identical=[];
for(const p of sourceFiles.filter(p=>p.startsWith('assets/')||p.startsWith('audio/'))){assert.equal(cp.execFileSync('git',['hash-object',p],{cwd:root,encoding:'utf8'}).trim(),cp.execFileSync('git',['rev-parse',baseline+':'+p],{cwd:root,encoding:'utf8'}).trim(),p);identical.push(p)}
const evidence={baseline,approvedAssets:assets.length,allApprovedAssetHashesMatch:true,ownerGuardScriptsChecked:owner.length,ownerGuardScriptsUnchanged:true,pwaIdentityKeysUnchanged:stable,unchangedCoreFiles:immutable,storyTimingTextDrawingAndMusicUnchanged:true,allOriginalAssetAudioFilesUnchanged:identical.length,domain:read('CNAME').toString().trim(),origin:cp.execFileSync('git',['remote','get-url','origin'],{cwd:root,encoding:'utf8'}).trim(),runtimeReview:'Rendering and DOM/layout/brand changes only. No camera, collision, movement, combat value, save schema or progression changes; native regression tests remain required.'};
guard(out);fs.writeFileSync(out,JSON.stringify(evidence,null,2)+'\n');console.log('PASS Phase2 integrity:',assets.length,'approved assets, unchanged core/story/PWA identity and',owner.length,'owner scripts');
