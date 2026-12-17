/* Opt-in survival owns health and saves; legacy world contracts remain unchanged. */
(() => {
 'use strict';
 const KEY='3dudes1quest-survival-v1', TEST_KEY=KEY+'-test';
 const LOCAL=['localhost','127.0.0.1','[::1]'].includes(location.hostname);
 const testing=LOCAL&&new URLSearchParams(location.search).get('tester')==='1';
 const key=testing?TEST_KEY:KEY;
 const names=['Will','Daniel','Caleb'], worlds=['socal','tahoe','alaska'];
 const worldKeys=['3dudes1quest-save-109','3dudes1quest_tahoe_v250','3dudes1quest_alaska_v340'];
 const BALANCE=Object.freeze({maxHealth:4,hitCharge:5,objectiveCharge:15,bossRecovery:2,objectiveRecovery:1,shieldMs:1200,maxTargets:12,maxLedger:2048});
 const copy=v=>JSON.parse(JSON.stringify(v));
 function valid(v){return v?.schema===1&&typeof v.enabled==='boolean'&&Array.isArray(v.characters)&&v.characters.length===3&&v.characters.every(c=>Number.isInteger(c.hp)&&c.hp>=0&&c.hp<=4&&c.available===(c.hp>0))&&Number.isInteger(v.active)&&v.active>=0&&v.active<3&&Number.isFinite(v.charge)&&v.charge>=0&&v.charge<=100&&Array.isArray(v.contributions)&&v.contributions.length===3&&v.contributions.every(c=>typeof c==='boolean')&&['playing','ended'].includes(v.status)&&v.worlds&&typeof v.worlds==='object'&&v.ledger&&typeof v.ledger==='object'&&Array.isArray(v.completedWorlds)&&Array.isArray(v.achievements)&&v.achievements.every(a=>a&&typeof a.world==='string'&&typeof a.badge==='string')&&Array.isArray(v.history)&&Number.isInteger(v.sequence)&&v.sequence>=0&&(v.status==='ended'?v.characters.every(c=>!c.hp):v.characters[v.active].hp>0)}
 function read(){for(const k of [key,key+':backup'])try{const v=JSON.parse(localStorage.getItem(k)||'null');if(valid(v))return v}catch(_){}return null}
 const revision=r=>r?r.id+':'+r.sequence:null;
 let record=read(),seenRevision=revision(record),conflict=false,adapter,shieldUntil=0,chargeBlockedUntil=0,lastRender='',saving=false,storageBlocked=false,teamDamage=false,hasEntered=false;
 const enabled=()=>Boolean(record?.enabled),live=()=>enabled()&&record.status==='playing';
 function store(){
  if(!record)return true;
  try{
   const previous=read();
   if(revision(previous)!==seenRevision){storageBlocked=true;conflict=true;return false;}
   const raw=JSON.stringify(record);
   // A backup is a whole committed envelope, never a mix of world and campaign generations.
   if(previous)try{localStorage.setItem(key+':backup',JSON.stringify(previous))}catch(_){}
   localStorage.setItem(key,raw);seenRevision=revision(record);
   // Mirror the latest committed generation so backup recovery retains knockouts.
   try{localStorage.setItem(key+':backup',raw)}catch(_){}
   storageBlocked=false;return true;
  }catch(_){storageBlocked=true;return false}
 }
 function commit(){
  if(!enabled()||saving||adapter?.replaying())return true;
  saving=true;record.sequence++;
  if(adapter?.snapshot)record.worlds[worldKeys[worlds.indexOf(adapter.world)]]=copy(adapter.snapshot());
  const ok=store();saving=false;render();
  if(!ok){adapter?.freeze();announce(conflict?'ANOTHER TAB SAVED THIS RUN · reload this tab to continue safely.':'SAVE UNAVAILABLE · keep this tab open and retry Save. Travel is blocked.');}
  return ok;
 }
 function begin(world='socal',startingDude=0){
  const old=record;
  record={schema:1,enabled:true,id:Date.now().toString(36),sequence:0,characters:names.map(()=>({hp:4,available:true})),active:[0,1,2].includes(startingDude)?startingDude:0,charge:0,contributions:[false,false,false],currentWorld:world,completedWorlds:[],achievements:[],status:'playing',worlds:{},ledger:{},history:old?[...(old.history||[]),{id:old.id,status:old.status,characters:old.characters,completedWorlds:old.completedWorlds,achievements:old.achievements}]:[]};
  if(!store()){record=old;announce('Survival could not start: storage unavailable. Existing saves are safe.');return false}
  shieldUntil=chargeBlockedUntil=0;render();window.QuestJourney?.render();return true;
 }
 function setEnabled(value){
  if(!record)return false;
  const previous={enabled:record.enabled,sequence:record.sequence};
  record.enabled=value;record.sequence++;
  if(!store()){
   Object.assign(record,previous);adapter?.freeze();
   announce(conflict?'Another tab changed this run. Reload before continuing.':'Could not save the mode change. Keep this tab open and retry.');return false;
  }
  render();return true;
 }
 function leave(){if(!record)return true;return setEnabled(false)}
 function routeKey(k){return worldKeys.some(w=>k===w||k.startsWith(w+'-'))||k==='3dudes1quest_journey'}
 const storage={
  read(k,validate){if(!enabled()||!routeKey(k))return undefined;const v=record.worlds[k];return v&&validate(v)?copy(v):null},
  write(k,v){if(!enabled()||!routeKey(k))return undefined;record.worlds[k]=copy(v);record.sequence++;return store()},
  clear(k){if(!enabled()||!routeKey(k))return false;delete record.worlds[k];store();return true}
 };
 function bindState(s){
  if(s.__survivalBound)return;
  let health=s.health,dude=s.dude;
  Object.defineProperties(s,{
   __survivalBound:{value:true},
   health:{enumerable:true,configurable:true,get:()=>enabled()?record.characters[record.active].hp:health,set:v=>{if(!enabled())health=v}},
   dude:{enumerable:true,configurable:true,get:()=>enabled()?record.active:dude,set:v=>{if(!enabled())dude=v}}
  });
 }
 let roster, rosterSignature;
 function attach(a){adapter=a;bindState(a.state());mount();render()}
 function placeRoster(inActionRail=document.documentElement.classList.contains('quest-direct-rail')){
  if(!roster)return;
  const hud=document.getElementById('survivalHud');
  const destination=inActionRail?document.querySelector('#touchControls .right'):enabled()?hud:hud.parentElement;
  if(destination && roster.parentElement!==destination)destination.prepend(roster);
 }
 function refreshRoster(){
  if(!roster)return;
  const active=adapter.state().dude;
  const members=enabled()?record.characters.map(c=>c.hp):null;
  const signature=JSON.stringify([active,members,enabled()?record.contributions:null]);
  if(signature===rosterSignature)return;
  rosterSignature=signature;
  [...roster.children].forEach((button,i)=>{
   const hp=members?.[i],out=hp===0,contributed=Boolean(members&&record.contributions[i]);
   button.dataset.active=String(active===i);
   button.dataset.out=String(out);
   button.dataset.health=hp??'';
   button.dataset.contributed=String(contributed);
   button.setAttribute('aria-pressed',String(active===i));
   button.setAttribute('aria-disabled',String(out));
   button.setAttribute('aria-label',names[i]+(members?' · '+(out?'OUT':hp+' of 4 hearts'):'')+(contributed?' · contributed':''));
   button.dataset.shortLabel=members?(out?'OUT':hp+'/4'+(contributed?' ✓':'')):'';
   button.querySelector('.rosterHealth').textContent=button.dataset.shortLabel;
  });
 }
 function enter(){hasEntered=true;if(!enabled())return;record.currentWorld=adapter.world;if(record.status==='ended')adapter?.freeze();else commit();render()}
 function select(n,cycle=false){
  if(!enabled())return true;if(!live()||storageBlocked)return false;
  n=((Math.floor(n)%3)+3)%3;
  if(cycle){for(let i=0;i<3&&!record.characters[n].hp;i++)n=(n+1)%3}
  if(!record.characters[n].hp){announce(names[n]+' is knocked out for this run.');return false}
  if(record.active===n)return true;
  // Manual switching keeps held movement/jump/attack. Knockouts and interruptions
  // still explicitly release input through their existing safety paths.
  record.active=n;commit();announce(names[n]+' selected · '+(window.QuestCore?.CAST[n].power||'ready'));return true;
 }
 function damage(){
  if(!enabled())return false;
  if(!live()||testing||adapter.replaying()||adapter.now()<shieldUntil)return true;
  const c=record.characters[record.active];c.hp--;c.available=c.hp>0;
  adapter.protect();
  if(!c.hp){
   const lost=record.active,next=record.characters.findIndex(c=>c.hp>0);
   adapter.release();adapter.respawn();
   if(next<0){record.status='ended';adapter.freeze();announce('QUEST ENDED · all three dudes are knocked out. Your run history is saved.');}
   else{record.active=next;announce(names[lost]+' is out · '+names[next]+' continues from safe ground.');}
  }else announce(names[record.active]+' · '+c.hp+'/4 hearts');
  window.QuestAudio?.effect('damage');commit();return true;
 }
 function once(id){if(Object.hasOwn(record.ledger,id)||Object.keys(record.ledger).length>=BALANCE.maxLedger)return false;record.ledger[id]=true;return true}
 function recover(id,amount=BALANCE.objectiveRecovery){if(!live()||adapter?.replaying()||!once(adapter.world+':heal:'+id))return false;const c=record.characters[record.active];c.hp=Math.min(4,c.hp+amount);return true}
 function objective(id,major=false){if(!live()||adapter?.replaying()||!once(adapter.world+':objective:'+id))return;record.charge=Math.min(100,record.charge+BALANCE.objectiveCharge);recover(id,major?BALANCE.bossRecovery:BALANCE.objectiveRecovery);commit()}
 function hit(id,before,after,owner){
  if(!live()||teamDamage||adapter.now()<chargeBlockedUntil||adapter?.replaying()||!Number.isInteger(owner)||!record.characters[owner]?.hp||after>=before)return;
  // Reward at most each actual HP threshold once, even after resetting an encounter.
  const token=adapter.world+':hit:'+id+':'+Math.max(0,Math.ceil(after));
  if(!once(token))return;
  record.charge=Math.min(100,record.charge+BALANCE.hitCharge);record.contributions[owner]=true;commit();
 }
 function complete(world){
  if(!live()||testing||adapter?.replaying()||record.completedWorlds.includes(world)||!worlds.includes(world))return;
  record.completedWorlds.push(world);const count=record.characters.filter(c=>c.hp).length;
  record.achievements.push({world,badge:count===3?'THREE DUDES STANDING':count===2?'DOUBLE TROUBLE':'LAST DUDE STANDING'});objective('world:'+world,true);commit();
 }
 function tier(){const count=record?.characters.filter(c=>c.hp).length||0;return ['QUEST ENDED','SOLO SURGE','DOUBLE TROUBLE','THROUPLE POWER'][count]}
 function activate(){
  if(!live()||!adapter?.playing())return false;
  if(adapter.replaying()){render();announce('Practice fight · team charge stays with your campaign.');return false}
  if(adapter.blocked()){render();announce('Rights Drain · powers return shortly. Your charge is safe.');return false}
  const survivors=record.characters.map((c,i)=>c.hp?i:-1).filter(i=>i>=0);
  const missing=survivors.filter(i=>!record.contributions[i]);
  if(record.charge<100){announce('THROUPLE POWER · '+record.charge+'% · land powers and complete objectives.');return false}
  if(survivors.length===3&&missing.length){announce('FULL CHARGE · land '+missing.map(i=>names[i]+"’s power").join(' + '));return false}
  const previous=record.charge,contributions=record.contributions.slice();record.charge=0;record.contributions=[false,false,false];
  if(!commit()){record.charge=previous;record.contributions=contributions;return false}
  shieldUntil=adapter.now()+BALANCE.shieldMs;chargeBlockedUntil=adapter.now()+2500;
  // Existing projectiles, collision rules and phase gates own all damage. Maximum six shots.
  survivors.forEach(i=>{adapter.emit(i,-12);adapter.emit(i,12)});
  adapter.interrupt();window.QuestAudio?.effect(window.QuestQueenShowcase?.activationCue(survivors.length)||'throuple');window.QuestQueenShowcase?.feedback('activation',{survivors,tier:tier()});announce(tier()+'! · short shield active');render();return true;
 }
 function announce(text){if(typeof document==='undefined')return;for(const id of ['survivalStatus','survivalMenuStatus','survivalPauseStatus','survivalEndStatus']){const el=document.getElementById(id);if(el)el.textContent=text}}
 function mount(){
  if(typeof document==='undefined')return;
  if(document.getElementById('survivalHud'))return;
  const panel=document.querySelector('#titleScreen .titleMenuCard,#titleScreen .card,#openingCard');
  const menu=document.createElement('section');menu.className='survivalMenu';menu.innerHTML='<strong>Choose your adventure mode</strong><p>Survival: four hearts per dude; knockouts last for the run. Starts in SoCal and carries your team through all three worlds. Legacy keeps its own saves.</p><button id="startSurvival">New Survival · begin in SoCal</button><button id="resumeSurvival">Continue Survival</button><button id="legacySurvival">Play Legacy · separate saves</button><p id="survivalMenuStatus" role="status" aria-live="polite"></p>';
  const start=panel?.querySelector('#startBtn');if(start)panel.insertBefore(menu,start);else panel?.append(menu);
  menu.querySelector('#startSurvival').onclick=()=>{const native=document.getElementById('startBtn');if(native?.disabled)return;if(begin('socal',Number(document.getElementById('titleScreen')?.dataset.hero)||0)){if(native)native.click();else location.href='index.html'+(testing?'?tester=1':'')}};
  menu.querySelector('#resumeSurvival').onclick=()=>{if(!setEnabled(true))return;location.href=({socal:'index',tahoe:'tahoe',alaska:'alaska'}[record.currentWorld]||'index')+'.html'+(testing?'?tester=1':'')};
  menu.querySelector('#legacySurvival').onclick=()=>{if(leave())location.reload()};
  const runInfo=document.createElement('section');runInfo.id='survivalRunInfo';runInfo.className='survivalMenu';runInfo.innerHTML='<h3>Survival campaign</h3><p id="survivalRunSummary"></p><p id="survivalPauseStatus" role="status" aria-live="polite"></p><button id="survivalNewRun">Archive this run and start a fresh Survival run</button><button id="survivalLegacy">Return to legacy adventure</button>';document.querySelector('#journal,#pauseMenu')?.append(runInfo);
  runInfo.querySelector('#survivalNewRun').onclick=()=>{if(begin())location.href='index.html'+(testing?'?tester=1':'')};
  runInfo.querySelector('#survivalLegacy').onclick=()=>{if(leave())location.href='index.html'};
  const hud=document.createElement('section');
  hud.id='survivalHud';
  hud.setAttribute('aria-label','Survival team');
  hud.innerHTML='<button id="teamPower" aria-keyshortcuts="T">THROUPLE POWER</button><output id="survivalStatus" role="status" aria-live="polite"></output>';
  (document.querySelector('#gameScreen,#tahoeApp,#app')||document.body).append(hud);
  roster=document.createElement('div');
  roster.id='characterRoster';
  roster.setAttribute('role','group');
  roster.setAttribute('aria-label','Select character');
  names.forEach((name,i)=>{
   const button=document.createElement('button');
   button.type='button';
   button.className='survivor';
   button.dataset.survivor=String(i);
   button.setAttribute('aria-keyshortcuts',String(i+1));
   button.innerHTML='<kbd aria-hidden="true">'+(i+1)+'</kbd><img data-cast-portrait="'+name.toLowerCase()+'" alt=""><span class="rosterName">'+name+'</span><span class="rosterHealth"></span>';
   roster.append(button);
   window.QuestRuntime.bindPressButton(button,{active:()=>adapter.canSelect(),press:()=>adapter.selectCharacter(i)});
  });
  placeRoster();
  const ended=document.createElement('section');ended.id='survivalEnded';ended.hidden=true;ended.className='survivalEndPanel';ended.setAttribute('role','dialog');ended.setAttribute('aria-modal','true');ended.setAttribute('aria-labelledby','survivalEndedTitle');
  ended.innerHTML='<h2 id="survivalEndedTitle" tabindex="-1">Your Survival run has ended</h2><p>All three dudes are knocked out. Your progress and run history are saved. A new Survival run archives this attempt; Legacy saves stay separate.</p><p id="survivalEndStatus" role="status" aria-live="polite"></p><button id="survivalTryAgain">Archive run · start fresh in SoCal</button><button id="survivalEndLegacy">Play Legacy instead</button>';
  document.body.append(ended);
  ended.querySelector('#survivalTryAgain').onclick=()=>{if(begin())location.href='index.html'+(testing?'?tester=1':'')};
  ended.querySelector('#survivalEndLegacy').onclick=()=>{if(leave())location.href='index.html'};
  window.QuestCast?.ready.then(()=>{
   [...roster.children].forEach((button,i)=>window.QuestCast.setPortrait(button.querySelector('img'),names[i].toLowerCase()));
   lastRender='';render();
  });
  window.QuestRuntime.bindPressButton(hud.querySelector('#teamPower'),{active:()=>Boolean(adapter?.playing())&&!storageBlocked,press:activate});
  document.addEventListener('click',e=>{const link=e.target.closest?.('a[href]');if(enabled()&&link&&/^(index|tahoe|alaska)\.html/.test(link.getAttribute('href'))){if(!commit())e.preventDefault();else if(testing)link.href=link.pathname+'?tester=1';}},true);
  addEventListener('keydown',e=>{if(e.code==='KeyT'&&!e.repeat&&!/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)){if(enabled()){e.preventDefault();activate()}}});
  if(testing){const tools=document.createElement('div');tools.className='survivalTest';tools.innerHTML='<b>LOCAL TEST MODE · damage protection · isolated saves</b><button>Reset test hearts</button>';tools.querySelector('button').onclick=()=>{if(!enabled())return;record.characters.forEach(c=>{c.hp=4;c.available=true});record.status='playing';commit()};document.querySelector('#journal,#pauseMenu')?.append(tools)}
 }
 function render(){
  if(typeof document==='undefined')return;const hud=document.getElementById('survivalHud');if(!hud)return;
  const changed=document.documentElement.classList.contains('survival')!==enabled();document.documentElement.classList.toggle('survival',enabled());if(changed)dispatchEvent(new Event('resize'));
  document.querySelectorAll('#queenReplayBtn,#courtReplayBtn,#bloomReplayBtn,#pipelineReplayBtn').forEach(el=>{el.dataset.replayLabel??=el.textContent;el.textContent=el.dataset.replayLabel+(enabled()?' (practice)':'')});
  hud.hidden=!enabled();document.getElementById('survivalEnded').hidden=!(enabled()&&record.status==='ended');document.getElementById('survivalRunInfo').hidden=!record;document.getElementById('survivalRunSummary').textContent=record?(testing?'LOCAL TEST MODE · ':'')+(record.status==='ended'?'Quest ended. Start a fresh run to try again.':'Knockouts last for this run. Charge carries between worlds. Check marks mean that dude has landed a power; all three are needed for the full team burst.')+' '+record.characters.map((c,i)=>names[i]+' '+(c.hp?c.hp+'/4':'OUT')).join(' · ')+' · '+tier()+' '+record.charge+'% · '+record.achievements.map(a=>a.world+': '+a.badge).join(' · ')+' · Archived runs: '+(record.history?.length||0):'';document.getElementById('resumeSurvival').hidden=!record;document.getElementById('resumeSurvival').textContent=record?.status==='ended'?'Review ended Survival run':'Continue Survival';document.getElementById('legacySurvival').hidden=!enabled();
  const titleStart=document.getElementById('startBtn');if(titleStart)titleStart.textContent=enabled()?'Restart SoCal · keep Survival team':'Start Legacy as '+(document.getElementById('selectedDudeName')?.textContent||'Will');
  const labels={continueBtn:enabled()?'Continue SoCal Survival':'Continue Legacy adventure',beginTahoe:enabled()?'Enter Tahoe · Survival team':'Enter Tahoe · Legacy',beginAdventure:enabled()?'Restart Alaska · keep Survival team':'New Alaska · Legacy',continueAdventure:enabled()?'Continue Alaska Survival':'Continue Alaska · Legacy'};
  for(const [id,text] of Object.entries(labels)){const el=document.getElementById(id);if(el)el.textContent=text}
  document.getElementById('startSurvival').textContent=record?'Archive run · new Survival in SoCal':'New Survival · begin in SoCal';
  placeRoster();refreshRoster();
  if(!enabled())return;
  const blocked=Boolean(adapter?.blocked()),practice=Boolean(adapter?.replaying());
  const signature=JSON.stringify([record.characters,record.active,record.charge,record.contributions,record.status,testing,blocked,practice]);if(signature===lastRender)return;lastRender=signature;

  const button=hud.querySelector('#teamPower'),missing=record.characters.flatMap((c,i)=>c.hp&&!record.contributions[i]?[names[i]]:[]),needsTeam=record.characters.every(c=>c.hp)&&missing.length;
  const ready=live()&&!blocked&&!practice&&record.charge===100&&!needsTeam;
  button.dataset.ready=String(ready);button.textContent=(testing?'TEST · ':'')+tier()+' '+record.charge+'% · '+(practice?'PRACTICE':blocked?'DRAIN · WAIT':ready?'READY · T':record.charge===100?'NEED '+missing.join(' + '):'T');
  button.setAttribute('aria-label',tier()+' '+record.charge+' percent. '+(practice?'Practice fight; campaign charge is protected.':blocked?'Rights Drain; wait for powers to return.':ready?'Ready. Press T or tap to activate.':needsTeam?'Land '+missing.join(', ')+' powers; fill charge through hits and objectives.':'Fill charge through hits and objectives.'));
  window.QuestQueenShowcase?.feedback('state',{characters:record.characters.map(c=>({hp:c.hp})),active:record.active,charge:record.charge,contributions:record.contributions.slice(),ready,blocked,practice,tier:tier()});
  button.title=practice?'Practice fight — campaign charge is protected.':blocked?'Rights Drain — wait for powers to return.':ready?'Ready — press T or tap.':record.charge===100?'Land '+missing.join(' + ')+' powers to complete the team.':'Land powers and complete objectives to charge. Check marks show contributions.';
 }
 if(typeof addEventListener==='function')addEventListener('storage',e=>{
  if(e.key!==key)return;
  const incoming=read();if(revision(incoming)===seenRevision)return;
  // An untouched landing page has no local gameplay to reconcile. Adopt only a
  // whole validated commit; a page that has ever played must retain the guard.
  const title=typeof document!=='undefined'&&document.querySelector('#titleScreen.active,#openingCard:not(.hidden)');
  if(!hasEntered&&title&&incoming){
   record=incoming;seenRevision=revision(incoming);storageBlocked=conflict=false;lastRender='';render();window.QuestJourney?.render();announce('Saved run updated · your team is ready to continue.');return;
  }
  if(enabled()){storageBlocked=true;conflict=true;adapter?.release();adapter?.freeze();announce('ANOTHER TAB SAVED THIS RUN · reload this tab to continue safely.')}
 });
 if(testing&&!record)begin();
 window.QuestSurvival=Object.freeze({BALANCE,enabled,live,ownsSave:()=>!storageBlocked&&revision(read())===seenRevision,storage,bindState,attach,placeRoster,refreshRoster,enter,select,damage,recover,objective,hit,complete,activate,begin,leave,commit,refresh:render,valid,get state(){return record?copy(record):null},get testing(){return testing},get storageBlocked(){return storageBlocked}});
})();
