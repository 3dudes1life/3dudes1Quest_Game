/* Native keyboard drivers share the established audit strategy; queries expose read-only QA observations. */
const assert=require('node:assert/strict'),fs=require('fs'),path=require('path');
module.exports=async function(browser,base,{survival=true}={}){
 const out=path.resolve(survival?'test-results/build4/campaign':'test-results/build4/legacy-campaign');fs.mkdirSync(out,{recursive:true});const c=await browser.newContext({viewport:{width:1280,height:800},serviceWorkers:'block'}),p=await c.newPage(),errors=[],results=[],entries=[];let runId;
 await c.addInitScript(()=>{
  localStorage.setItem('3dudes1quest-origin-seen','1');
  addEventListener('pagehide',()=>{
   const state=window.__questGame?.state||window.__TAHOE_DEBUG__?.state;
   if(state)sessionStorage.setItem('campaign-last-exit',JSON.stringify({dude:state.dude,score:state.score,run:window.QuestSurvival?.state}));
  });
 });p.on('pageerror',e=>errors.push(e.message));
 async function entry(world){
  await p.waitForURL(url=>url.pathname==='/'+world+'.html');
  await p.locator('#openingCard[data-campaign-arrival]').waitFor({state:'visible'});
  assert.equal(await p.locator('#beginTahoe:visible,#beginAdventure:visible,#continueAdventure:visible').count(),0);
  await p.screenshot({path:out+'/'+world+'-arrival.png'});
  await p.locator('#openingCard').waitFor({state:'hidden'});
  const pair=await p.evaluate(()=>{
   const exit=JSON.parse(sessionStorage.getItem('campaign-last-exit'));
   const arrival={dude:(window.__TAHOE_DEBUG__?.state||window.__ADVENTURE_DEBUG__.state).dude,run:QuestSurvival.state};
   const saved=QuestRuntime.readSave(window.__TAHOE_DEBUG__?'3dudes1quest-save-109':'3dudes1quest_tahoe_v250');
   return {exit,arrival,savedScore:saved?.state?.score??saved?.score};
  });
  assert.equal(pair.arrival.dude,pair.exit.dude,world+' carries selected character');
  assert.equal(pair.savedScore,pair.exit.score,world+' preserves the prior world score');
  if(survival){
   for(const key of ['id','characters','charge','contributions','completedWorlds','achievements'])assert.deepEqual(pair.arrival.run[key],pair.exit.run[key],world+' carries '+key);
   assert.equal(pair.arrival.run.id,runId);
  }else assert.equal(pair.arrival.run,null);
  entries.push({world,...pair});
 }
 const started=Date.now();try{for(const world of['socal','tahoe','alaska']){let result;const events=[],shot=label=>p.screenshot({path:out+'/'+world+'-'+label+'.png'});
 if(world==='socal'){
  const {freshRoute,fightCourt}=require(process.cwd()+'/tests/court-progression341.cjs');await p.goto(base+'/index.html');await p.waitForFunction(()=>!document.querySelector('#startBtn').disabled);await shot('title');await freshRoute(p,base,{survival,qa:true});await shot('court');await fightCourt(p,'audit-baseline',{observeDrain:true});
  const end=Date.now()+90000;let powerAt=0;while(Date.now()<end){const s=await p.evaluate(()=>{const g=__questGame;return {x:g.player.x,on:g.player.onGround,queen:g.boss.active,hp:g.boss.hp,phase:g.boss.phase,done:g.state.bossDefeated,zoey:g.state.zoeyUnlocked,finale:g.finale.active,shots:g.enemyShots.map(q=>q.x)}});if(s.done){await shot('queen-defeated');break;}if(s.x<8000){await p.keyboard.down('ArrowRight');await p.waitForTimeout(80);await p.keyboard.up('ArrowRight')}if(Date.now()>powerAt){await p.keyboard.press('Space');powerAt=Date.now()+150;}await p.waitForTimeout(75)}
  assert.equal(await p.evaluate(()=>__questGame.state.bossDefeated),true,'Queen not defeated');await p.waitForFunction(()=>!__questGame.finale.active&&__questGame.state.zoeyUnlocked,null,{timeout:40000});await shot('zoey-rescue');await p.keyboard.down('ArrowRight');await p.locator('#completeScreen.active').waitFor({timeout:15000});await p.keyboard.up('ArrowRight');await shot('victory');result=await p.evaluate(()=>({poses:QuestMasterArt.status().poses,queenMid:__questGame.encounters.queenComplete,complete:__questGame.state.adventureComplete,cards:__questGame.state.cards,beacons:__questGame.state.beacons,court:__questGame.state.courtVictoryRecorded,queen:__questGame.state.bossDefeated,zoey:__questGame.state.zoeyUnlocked,links:[...document.querySelectorAll('#portalScreen a')].map(a=>a.getAttribute('href'))}));
 }else if(world==='tahoe'){
  await entry('tahoe');for(const k of['ArrowLeft','ArrowRight','ArrowUp','Space'])await p.keyboard.up(k);await p.keyboard.press('2');let contributed=false;const end=Date.now()+180000;let powerAt=0,lastShot=-1,bloomShot=false;
  while(Date.now()<end){const s=await p.evaluate(()=>{const t=__TAHOE_TEST__,s=__TAHOE_DEBUG__.state;return {x:s.player.x,y:s.player.y,on:s.player.on,paused:s.paused,done:s.bossDefeated,boss:s.bossStarted,hp:s.boss.hp,phase:s.boss.phase,health:s.health,bloom:s.bloomActive,bloomPercent:s.encounters.bloom.contamination,targets:t.activeTargets().filter(t=>t.targetKind!=='infection').map(t=>({x:t.x,hp:t.hp,kind:t.targetKind}))}});if(s.done){await shot('victory');break;}if(s.paused&&await p.locator('#dialogueNext').isVisible())await p.locator('#dialogueNext').click();
   if(s.bloom&&s.bloomPercent>35&&!bloomShot){bloomShot=true;await shot('toxic-bloom');}
   const target=s.targets.sort((a,b)=>a.x-b.x)[0],goal=s.boss?8380:target?target.x-190:8500;
   if(survival){
    const crew=await p.evaluate(()=>QuestSurvival.state);
    contributed||=crew.contributions[2];
    const preferred=contributed?1:2;
    const hp=crew.characters.map(member=>member.hp);
    const melee=s.targets.some(enemy=>enemy.kind==='beetle'&&Math.abs(enemy.x-s.x)<145);
    const preferredIsSafe=hp[preferred]>1||hp[preferred]===1&&!melee&&!s.boss;
    const hero=preferredIsSafe?preferred:hp.indexOf(Math.max(...hp));
    if(crew.active!==hero)await p.keyboard.press(String(hero+1));
   }
   const key=Math.abs(s.x-goal)<14?'':s.x<goal?'ArrowRight':'ArrowLeft';
   for(const k of ['ArrowRight','ArrowLeft'])if(k===key)await p.keyboard.down(k);else await p.keyboard.up(k);
   if(Date.now()>powerAt){if(target&&Math.abs(s.x-goal)<40){await p.keyboard.down('ArrowRight');await p.waitForTimeout(25);await p.keyboard.up('ArrowRight')}await p.keyboard.press('Space');powerAt=Date.now()+160;}
   if(s.boss&&lastShot!==s.phase){lastShot=s.phase;events.push({phase:s.phase,x:s.x,health:s.health});await shot('queen-phase-'+s.phase)}await p.waitForTimeout(65);
  }
  assert.equal(await p.evaluate(()=>__TAHOE_DEBUG__.state.bossDefeated),true,'Tahoe route blocked');const tahoePoses=await p.evaluate(()=>QuestMasterArt.status().poses);await p.keyboard.up('ArrowLeft');await p.keyboard.down('ArrowRight');await p.locator('#continueToPortal').waitFor({timeout:20000});await p.keyboard.up('ArrowRight');await shot('victory-summary');result=await p.evaluate(poses=>{const s=QuestRuntime.readSave('3dudes1quest_tahoe_v250');return {poses,bloom:s.encounters.bloom.complete,queen:s.bossDefeated,nests:s.nests.filter(n=>!n.alive).length,memories:s.mem,checkpoint:s.checkpoint,beetles:s.beetles.length,transition:location.pathname}},tahoePoses);
 }else{
  await entry('alaska');for(const k of['ArrowLeft','ArrowRight','ArrowUp','Space'])await p.keyboard.up(k);await p.keyboard.press('1');await p.keyboard.down('Space');await p.keyboard.down('ArrowRight');const get=()=>p.evaluate(()=>{const t=__ADVENTURE_TEST__;return {x:t.player.x,on:t.player.onGround,paused:t.state.paused,relays:t.state.relays.map(r=>r.hp),deaths:t.state.deaths,pipeline:t.state.encounters.pipeline.stage,valves:t.valves.map(v=>({x:v.x,hp:v.hp}))}});let deaths=0,teamUsed=false;const pipelineShots=new Set();
  for(let relay=0;relay<3;relay++){const goal=[1150,3850,5900][relay]-110,end=Date.now()+45000;while((await get()).x<goal){assert.ok(Date.now()<end,'Alaska route timeout');const s=await get();if(survival&&!teamUsed&&await p.evaluate(()=>QuestSurvival.state.charge===100&&QuestSurvival.state.contributions.every(Boolean))){await p.keyboard.press('t');teamUsed=await p.evaluate(()=>QuestSurvival.state.charge===0)}if(s.pipeline>0&&!pipelineShots.has(s.pipeline)){pipelineShots.add(s.pipeline);await shot('pipeline-stage-'+s.pipeline);}if(s.paused){await p.keyboard.up('Space');await p.keyboard.up('ArrowRight');await p.locator('#dialogueNext').click();await p.keyboard.down('Space');await p.keyboard.down('ArrowRight')}if(s.deaths!==deaths){deaths=s.deaths;await p.keyboard.up('Space');await p.keyboard.up('ArrowRight');await p.keyboard.down('Space');await p.keyboard.down('ArrowRight')}if(s.pipeline===1&&s.valves.some(v=>v.hp>0)){const v=s.valves.find(v=>v.hp>0),goal=v.x-105;await p.keyboard.up('ArrowRight');await p.keyboard.up('ArrowLeft');if(s.x>goal+12)await p.keyboard.down('ArrowLeft');else if(s.x<goal-12)await p.keyboard.down('ArrowRight');else{await p.keyboard.down('ArrowRight');await p.waitForTimeout(15);await p.keyboard.up('ArrowRight')}await p.waitForTimeout(80);continue;}await p.keyboard.up('ArrowLeft');await p.keyboard.down('ArrowRight');if(s.on&&((s.x>2630&&s.x<3300)||(s.x>4370&&s.x<5560))){await p.keyboard.down('ArrowUp');await p.waitForTimeout(400);await p.keyboard.up('ArrowUp')}await p.waitForTimeout(80)}await p.keyboard.up('ArrowRight');const aimUntil=Date.now()+15000;
  while((await get()).relays[relay]>0){
   assert.ok(Date.now()<aimUntil,'relay remains reachable with normal movement and powers');
   const aim=await get();
   if(aim.paused){await p.keyboard.up('Space');await p.locator('#dialogueNext').click();await p.keyboard.down('Space')}
   for(const key of ['ArrowLeft','ArrowRight'])await p.keyboard.up(key);
   if(aim.x>goal+12)await p.keyboard.down('ArrowLeft');
   else if(aim.x<goal-12)await p.keyboard.down('ArrowRight');
   else {await p.keyboard.down('ArrowRight');await p.waitForTimeout(15);await p.keyboard.up('ArrowRight')}
   await p.waitForTimeout(70);
  }
  await p.keyboard.up('ArrowLeft');await p.keyboard.up('ArrowRight');await shot('relay-'+relay);await p.keyboard.down('ArrowRight')}
  const end=Date.now()+20000;while((await get()).x<6740){assert.ok(Date.now()<end);if((await get()).paused){await p.keyboard.up('Space');await p.keyboard.up('ArrowRight');await p.locator('#dialogueNext').click();await p.keyboard.down('Space');await p.keyboard.down('ArrowRight')}await p.waitForTimeout(100)}await p.keyboard.up('ArrowRight');await shot('queen');await p.waitForFunction(()=>__ADVENTURE_TEST__.state.bossDefeated,null,{timeout:30000});await shot('aurora-restored');await p.keyboard.up('Space');await p.keyboard.down('ArrowRight');await p.locator('#endingCard').waitFor({state:'visible',timeout:15000});await p.keyboard.up('ArrowRight');await shot('ending');if(survival)assert.ok(teamUsed,'actual team burst after all three genuine campaign contributions');result=await p.evaluate(()=>({poses:QuestMasterArt.status().poses,pipeline:__ADVENTURE_DEBUG__.state.encounters.pipeline.complete,completed:__ADVENTURE_DEBUG__.state.completed,deaths:__ADVENTURE_DEBUG__.state.deaths,sessionMethods:Object.keys(__QUEST_SESSION__),ending:document.querySelector('#endingCard').innerText}));
 }

 const run=await p.evaluate(()=>QuestSurvival.state);
 if(survival){
  if(!runId)runId=run.id;
  assert.equal(run.id,runId);assert.ok(run.completedWorlds.includes(world));
 }
 results.push({world,result,events,run});
 if(world==='socal')await p.locator('#portalBtn').click();
 if(world==='tahoe')await p.locator('#continueToPortal').click();
 }
 assert.deepEqual(errors,[]);
 assert.equal(entries.length,2);
 if(survival){
  assert.deepEqual(results.at(-1).run.completedWorlds,['socal','tahoe','alaska']);
  assert.ok(results.at(-1).run.characters.every(c=>c.available&&c.hp>0),'all three dudes survive through Alaska');
 }
 fs.writeFileSync(out+'/results.json',JSON.stringify({method:'One isolated campaign, native keyboard movement/combat and one click per world victory. No teleports, invulnerability, forced charge or completion flags. QA only observes state.',survival,seconds:(Date.now()-started)/1000,results,entries,errors},null,2));
 console.log('PASS continuous '+(survival?'Survival':'Legacy')+' SoCal → Tahoe → Alaska with one Continue per victory and automatic arrivals');
 }catch(e){fs.writeFileSync(out+'/failure-state.json',JSON.stringify(await p.evaluate(()=>({survival:QuestSurvival.state,tahoe:window.__TAHOE_DEBUG__?.state,location:location.href,arrivalStatus:document.querySelector('[data-arrival-status]')?.textContent,ticket:sessionStorage.getItem('3dudes1quest_journey:arrival')})),null,2));await p.screenshot({path:out+'/failure.png'});throw e}finally{await c.close()}
};
