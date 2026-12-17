const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');

const edges=[
 {source:'index',destination:'tahoe',start:'#startBtn',next:'#portalBtn',save:'3dudes1quest-save-109'},
 {source:'tahoe',destination:'alaska',start:'#beginTahoe',next:'#continueToPortal',save:'3dudes1quest_tahoe_v250'}
];
const arrival='#openingCard[data-campaign-arrival]';
const travelKey='3dudes1quest_journey:arrival';

async function reachVictory(page,base,edge,survival){
 await page.goto(base+'/'+edge.source+'.html?qa');
 await page.waitForFunction(selector=>!document.querySelector(selector).disabled,edge.start);
 if(survival&&edge.source==='tahoe')assert.ok(await page.evaluate(()=>QuestSurvival.begin('tahoe')));
 await page.locator(survival&&edge.source==='index'?'#startSurvival':edge.start).click();
 await page.waitForFunction(()=>QuestInterface.status().menu===null);
 await page.keyboard.press('3');
 await page.evaluate(source=>{
  // Move only the fixture to the legitimate completion boundary. The normal campaign
  // suite reaches the same screens and advances using native inputs throughout.
  if(source==='index'){
   const g=__questGame;
   g.clock.stop();
   Object.assign(g.state,{score:4321,bossDefeated:true,zoeyUnlocked:true});
   g.finale.active=false;g.portal.open=true;
   Object.assign(g.player,{x:g.portal.x,y:g.portal.y});
   g.checkPortal();
  }else{
   const s=__TAHOE_DEBUG__.state,t=__TAHOE_TEST__;
   t.clock.stop();
   Object.assign(s,{score:4321,bossStarted:true,bossDefeated:true,portal:true,forestRestored:true});
   s.boss.alive=false;
   s.player.x=9695;
   t.update(QuestRuntime.STEP);
  }
 },edge.source);
 await page.locator(edge.next).waitFor();
}

async function transition(page,edge){
 await page.locator(edge.next).click();
 await page.waitForURL(url=>url.pathname==='/'+edge.destination+'.html');
 await page.locator(arrival).waitFor();
 assert.equal(await page.locator('#beginTahoe:visible,#beginAdventure:visible,#continueAdventure:visible,#startSurvival:visible').count(),0);
}

module.exports=async function(browser,base,{offline=true}={}){
 const out=path.resolve('test-results/owner-transitions',browser.browserType().name());
 fs.mkdirSync(out,{recursive:true});
 for(const survival of [false,true])for(const edge of edges){
  const mobile=survival;
  const c=await browser.newContext({viewport:mobile?{width:844,height:390}:{width:1280,height:800},hasTouch:mobile,...(browser.browserType().name()==='firefox'?{}:{isMobile:mobile}),reducedMotion:'reduce'});
  await c.addInitScript(()=>localStorage.setItem('3dudes1quest-origin-seen','1'));
  const p=await c.newPage();
  const errors=[];p.on('pageerror',error=>errors.push(error.message));
  try{
   await reachVictory(p,base,edge,survival);
   const team=await p.evaluate(()=>QuestSurvival.state);
   if(!survival&&edge.source==='index'){
    // A real quota refusal must leave the player at the victory screen.
    await p.evaluate(()=>{
     const original=Storage.prototype.setItem;
     window.__restoreStorage=()=>Storage.prototype.setItem=original;
     Storage.prototype.setItem=function(key,value){
      if(key==='3dudes1quest-save-109')throw new DOMException('Quota full','QuotaExceededError');
      return original.call(this,key,value);
     };
    });
    await p.locator(edge.next).click();
    assert.match(await p.locator('#travelStatus').innerText(),/Travel paused/);
    assert.equal(await p.evaluate(key=>sessionStorage.getItem(key),travelKey),null);
    await p.evaluate(()=>__restoreStorage());
   }
   if(offline&&!survival&&edge.source==='tahoe'){
    // The installed worker supplies the destination and its assets without a network.
    await p.waitForFunction(()=>navigator.serviceWorker.controller!==null,null,{timeout:20000});
    await c.setOffline(true);
   }
   await transition(p,edge);
   await p.screenshot({path:path.join(out,edge.destination+'-'+(survival?'survival':'legacy')+'-arrival.png')});
   if(mobile){
    await p.setViewportSize({width:390,height:844});
    await p.reload();
    await p.locator(arrival).waitFor();
    await p.evaluate(()=>dispatchEvent(new Event('blur')));
    await p.waitForTimeout(3100);
    assert.equal(await p.evaluate(()=>Boolean((window.__TAHOE_DEBUG__?.state||window.__ADVENTURE_DEBUG__.state).started)),false);
    await p.setViewportSize({width:844,height:390});
    await p.evaluate(()=>dispatchEvent(new Event('focus')));
    await p.locator('#skipArrival').click();
   }
   await p.locator('#openingCard').waitFor({state:'hidden'});
   assert.equal(await p.locator('#characterRoster [data-active="true"]').getAttribute('data-survivor'),'2');
   const result=await p.evaluate(({key,save})=>{
    const source=QuestRuntime.readSave(save);
    const state=window.__TAHOE_DEBUG__?.state||window.__ADVENTURE_DEBUG__.state;
    return {started:state.started,paused:state.paused,ticket:sessionStorage.getItem(key),score:source?.state?.score??source?.score,run:QuestSurvival.state};
   },{key:travelKey,save:edge.save});
   assert.ok(result.started&&!result.paused);
   assert.equal(result.ticket,null);
   assert.equal(result.score,4321);
   if(survival)for(const key of ['id','active','characters','charge','contributions','completedWorlds','achievements','ledger'])assert.deepEqual(result.run[key],team[key],key);
   assert.deepEqual(errors,[]);
   await p.reload();
   assert.equal(await p.locator(arrival).count(),0,'regular standalone entry remains available after travel');
  }finally{await c.close()}
 }
 const c=await browser.newContext({serviceWorkers:'block'});
 try{
  await c.addInitScript(()=>localStorage.setItem('3dudes1quest-origin-seen','1'));
  const p=await c.newPage(),edge=edges[0];
  await reachVictory(p,base,edge,true);
  const anotherTab=await c.newPage();
  await anotherTab.goto(base+'/index.html');
  await anotherTab.evaluate(()=>{
   const key='3dudes1quest-survival-v1',run=JSON.parse(localStorage.getItem(key));
   run.sequence++;
   localStorage.setItem(key,JSON.stringify(run));
  });
  await p.bringToFront();
  await p.locator(edge.next).click();
  assert.match(await p.locator('#travelStatus').innerText(),/another tab saved/);
  assert.equal(new URL(p.url()).pathname,'/index.html');
  assert.equal(await p.evaluate(key=>sessionStorage.getItem(key),travelKey),null);
 }finally{await c.close()}
 const inFlight=await browser.newContext({serviceWorkers:'block'});
 try{
  await inFlight.addInitScript(()=>localStorage.setItem('3dudes1quest-origin-seen','1'));
  const p=await inFlight.newPage();
  await reachVictory(p,base,edges[0],true);
  await p.addInitScript(()=>{
   if(location.hash!=='#campaign-arrival')return;
   const key='3dudes1quest-survival-v1',run=JSON.parse(localStorage.getItem(key));
   // Emulate a competing save after departure but before the destination has loaded.
   run.sequence++;
   localStorage.setItem(key,JSON.stringify(run));
  });
  await transition(p,edges[0]);
  await p.getByText('This campaign changed in another session.',{exact:false}).waitFor();
  assert.equal(await p.evaluate(()=>__TAHOE_DEBUG__.state.started),false);
  await p.getByRole('button',{name:'Open standalone world'}).click();
  await p.locator('#beginTahoe').waitFor();
 }finally{await inFlight.close()}
 console.log('PASS one-action world travel in Legacy and Survival, '+(offline?'offline arrival, ':'')+'reload/rotation, standalone access and blocked unsafe saves');
};
