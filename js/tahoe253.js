(() => {
"use strict";
const $=id=>document.getElementById(id), canvas=$("tahoeCanvas"), renderer=QuestRetro.createRenderer(canvas), ctx=renderer.ctx;
const W=canvas.width,H=canvas.height,WORLD=9800,FLOOR=570,SAVE="3dudes1quest_tahoe_v250",RELEASE=window.QuestRelease.version;
const platforms=[
{x:1320,y:438,w:190,h:18,kind:"log"},{x:1580,y:385,w:170,h:18,kind:"rock"},{x:1840,y:330,w:190,h:18,kind:"rock"},
{x:2800,y:410,w:180,h:18,kind:"log"},{x:3060,y:350,w:170,h:18,kind:"rock"},{x:3320,y:292,w:210,h:18,kind:"rock"},
{x:4100,y:420,w:220,h:18,kind:"bridge"},{x:4350,y:420,w:220,h:18,kind:"bridge"},{x:4600,y:420,w:220,h:18,kind:"bridge"},
{x:5480,y:385,w:180,h:18,kind:"rock"},{x:5740,y:325,w:170,h:18,kind:"rock"},{x:6000,y:265,w:210,h:18,kind:"rock"},
{x:7050,y:400,w:190,h:18,kind:"log"},{x:7330,y:335,w:180,h:18,kind:"rock"},{x:7610,y:270,w:210,h:18,kind:"lookout"}
];
const nests=[
{targetKind:"nest",x:2250,y:0,w:88,h:116,hp:3,maxHp:3,alive:true,spawned:0,timer:900},
{targetKind:"nest",x:4720,y:0,w:88,h:116,hp:4,maxHp:4,alive:true,spawned:0,timer:700},
{targetKind:"nest",x:6380,y:0,w:88,h:116,hp:4,maxHp:4,alive:true,spawned:0,timer:620},
{targetKind:"nest",x:8020,y:0,w:88,h:116,hp:5,maxHp:5,alive:true,spawned:0,timer:520}
];
const zoneMilestones=[{x:1050,t:"Whispering Pines",m:"Climb above Emerald Shore."},{x:2600,t:"Eagle Creek",m:"Cross the waterfall ledges."},{x:4050,t:"Fallen Timber Crossing",m:"Fight across the broken log bridge."},{x:5300,t:"Crystal Cave",m:"Take the high path through the hidden cave."},{x:6850,t:"Granite Crown",m:"Climb to Tahoe's highest overlook."},{x:8200,t:"Infested Summit",m:"Clear the final beetle colony."}];
const ui={opening:$("openingCard"),begin:$("beginTahoe"),mission:$("missionCard"),tip:$("playTip"),input:$("inputStatus"),pause:$("pauseMenu"),pauseBtn:$("pauseBtn"),resume:$("resumeTahoe"),restart:$("restartTahoe"),replay:$("replayTahoe"),switch:$("switchBtn"),power:$("powerBtn"),trail:$("trailProgressFill"),health:$("hudHealth"),beetles:$("hudBeetles"),memories:$("hudMemories"),altitude:$("hudAltitude"),dude:$("hudDude"),portrait:$("hudPortrait"),objectiveTitle:$("objectiveTitle"),objectiveText:$("objectiveText"),memory:$("memoryCard"),memoryTitle:$("memoryCardTitle"),memoryText:$("memoryCardText"),checkpoint:$("checkpointCard"),finale:$("finaleBanner"),trailhead:$("trailheadCard"),continuePortal:$("continueToPortal"),cinematic:$("cinematicCaption"),dialogue:$("dialogue"),combo:$("comboHud"),score:$("hudScore"),powerFill:$("powerChargeFill"),powerLabel:$("powerChargeLabel"),nests:$("hudNests"),bossWrap:$("bossHud"),bossFill:$("bossHealthFill"),bossPhase:$("bossPhase"),weather:$("hudWeather")};
const dudes=window.QuestCore?.CAST;
if(!dudes)throw new Error("QuestCore must load before Adventure 2");
const imgs=window.QuestCore.loadCastImages();
let bloomReplay=null;
let castReady=false;
let castLoadReport=null;
const makeBeetle=(x,type="walker",min=x-120,max=x+120)=>({targetKind:"beetle",x,y:0,w:type==="armored"?58:48,h:type==="flyer"?34:30,v:type==="charger"?1.2:1.45,min,max,alive:true,type,hp:type==="armored"?2:1,flash:0,stun:0,alert:0,phase:Math.random()*6.28});
const state={started:false,paused:false,complete:false,finale:false,portal:false,forestRestored:false,weather:"sun",weatherTimer:0,barkCooldown:0,nestsDestroyed:0,bossStarted:false,bossDefeated:false,boss:{targetKind:"boss",x:9000,y:260,w:190,h:150,hp:18,maxHp:18,phase:1,alive:true,flash:0,inv:0,vx:-1.4,vy:0,attackTimer:1200,spawnTimer:1900,windup:0,chargeDir:0},keys:{left:false,right:false,jump:false,power:false},player:{x:250,y:FLOOR-72,w:44,h:72,vx:0,vy:0,on:true,face:1,frame:0,anim:"idle",animUntil:0},rigsby:{x:140,y:FLOOR-40,w:56,h:40,frame:0},zoey:{x:70,y:FLOOR-38,w:54,h:38},camera:0,dude:0,health:4,maxHealth:4,defeated:0,totalBeetles:18,mem:[false,false,false,false,false,false],checkpoint:250,lastZone:-1,inv:0,heroShots:[],cookieBombs:[],positiveFields:[],particles:[],floaters:[],drops:[],trail:[],crystals:[{x:1700,y:290,got:false},{x:3180,y:310,got:false},{x:4490,y:365,got:false},{x:5940,y:220,got:false},{x:7480,y:290,got:false}],time:0,coyote:0,jumpBuffer:0,powerHeld:false,combo:0,comboTimer:0,score:0,shake:0,flash:0,hitStop:0,danielCast:0,beetles:[
makeBeetle(1180),makeBeetle(1480,"charger"),makeBeetle(1780,"flyer"),makeBeetle(2180,"walker"),
makeBeetle(2670,"armored"),makeBeetle(3020,"charger"),makeBeetle(3420,"flyer"),makeBeetle(3820,"walker"),
makeBeetle(4250,"charger"),makeBeetle(4680,"armored"),makeBeetle(5120,"flyer"),makeBeetle(5560,"walker"),
makeBeetle(6120,"armored"),makeBeetle(6580,"charger"),makeBeetle(7110,"flyer"),makeBeetle(7620,"walker"),
makeBeetle(8240,"charger"),makeBeetle(8660,"armored")],discoveries:[
{x:900,t:"SUNRISE AT THE LAKE",d:"The water like glass before the world wakes."},
{x:2450,t:"RIGSBY'S TAHOE DAYS",d:"Cold paws, brave swimming, pure beagle joy."},
{x:3900,t:"THE FALLEN TIMBER",d:"Every storm leaves a new path forward."},
{x:5350,t:"CRYSTAL CAVE",d:"Tahoe keeps entire worlds hidden beneath the granite."},
{x:6900,t:"TAHOE IN WINTER",d:"Snow on every branch and frozen mountain air."},
{x:8050,t:"THE OVERLOOK",d:"Sixteen years here and still something new."}]};
// Toxic Bloom uses the existing power targeting contract; its three cores are explicit saved objectives.
state.encounters=QuestEncounters.read('tahoe');state.bloomActive=false;state.bloomTimer=0;state.bloomMinions=[];
function startBloomReplay(){if(bloomReplay||!save())return;const snapshot=QuestRuntime.readSave(SAVE);if(!snapshot||!QuestRuntime.writeSave(SAVE+'-bloom-replay',{campaign:snapshot}))return;
 bloomReplay={snapshot,player:{...state.player},health:state.health};reset(false);state.encounters=QuestEncounters.read('tahoe');state.bloomCores=bloomCores();state.bloomActive=false;state.bossStarted=false;state.bossDefeated=false;state.portal=false;state.checkpoint=2680;state.player.x=2680;state.player.y=ground(2680)-72;state.health=4;release();setPaused(false);
}
function returnBloomReplay(won=false){if(QuestSurvival.enabled())won=false;if(!bloomReplay)return;const replay=bloomReplay;if(won){const data=JSON.parse(JSON.stringify(replay.snapshot));data.encounters=QuestEncounters.read('tahoe',data);data.encounters.bloom={complete:true,cores:[0,0,0],contamination:100};if(!QuestRuntime.writeSave(SAVE,data)){setPaused(true);objective('Replay won · save unavailable','Keep this tab open and retry Return to adventure.');return;}}
 bloomReplay=null;QuestRuntime.clearSave(SAVE+'-bloom-replay');reset(false);Object.assign(state.player,replay.player,{vx:0,vy:0});state.health=replay.health;release();objective(won?'Toxic Bloom complete · adventure restored':'Adventure restored','Your collectibles, checkpoint, score and Queen progress are preserved.');
}
function bloomCores(){return [2860,3090,3320].map((x,i)=>({targetKind:'bloomCore',index:i,x,y:ground(x)-100,w:66,h:100,hp:state.encounters.bloom.cores[i],alive:state.encounters.bloom.cores[i]>0,inv:0}))}
state.bloomCores=bloomCores();
function hitBloom(core,amount){if(!state.bloomActive||!core.alive||core.inv>0)return false;core.hp=Math.max(0,core.hp-amount);core.inv=180;core.alive=core.hp>0;state.encounters.bloom.cores[core.index]=core.hp;QuestAudio.effect('bossHit');addParticles(core.x,core.y,16,'rainbow');
 if(state.bloomCores.every(c=>!c.alive)){QuestMasterArt.defeat('toxic-bloom',3160,ground(3160),state.time,205);state.encounters.bloom.complete=true;state.bloomActive=false;state.bloomMinions=[];state.drops=state.drops.filter(d=>!d.bloom);state.health=4;QuestSurvival.objective('toxic-bloom',true);state.score+=1500;QuestAudio.effect('bossDefeat');floater('LAKE BLUE AGAIN!',state.player.x,state.player.y-75,'combo');objective('Lake restored · continue up the trail','Clear the nests and protect the forest from the Pine Beetle Queen.');}
 if(state.encounters.bloom.complete&&bloomReplay){returnBloomReplay(true);return true;}save();syncHud();return !core.alive;
}
function updateBloom(dt){const e=state.encounters.bloom,p=state.player;
 if(e.complete)return;
 if(p.x>2660&&p.x<3500&&!state.bloomActive&&(!state.encounters.pastMid||bloomReplay)){state.bloomActive=true;state.checkpoint=Math.max(state.checkpoint,2680);state.bloomTimer=1200;QuestAudio.effect('bossAppear');save();}
 if(!state.bloomActive)return;
 p.x=Math.min(p.x,3480);e.contamination=Math.min(100,e.contamination+dt/40);state.bloomCores.forEach(c=>c.inv=Math.max(0,c.inv-dt));
 objective('TOXIC BLOOM · '+state.bloomCores.filter(c=>c.alive).length+' cores remain','Hit all three glowing algae cores with any power. Jump the toxic bubbles.');
 state.bloomTimer-=dt;if(state.bloomTimer<=0){state.bloomTimer=1700;QuestAudio.effect('warning');floater('TOXIC BUBBLES!',p.x+120,ground(p.x)-160,'warning');
  if(state.drops.filter(d=>d.bloom).length<6)state.drops.push({x:p.x+240,y:ground(p.x)-180,vx:-1.5,vy:-1,type:'hazard',life:2400,bloom:true});
  if(state.bloomMinions.filter(m=>m.alive).length<2){const m=makeBeetle(Math.min(3360,p.x+300),'algae',2760,3400);m.y=ground(m.x)-m.h;state.bloomMinions=state.bloomMinions.filter(m=>m.alive);state.bloomMinions.push(m);}
 }
 for(const m of state.bloomMinions){updateBeetle(m,dt);if(m.alive&&overlap(p,targetRect(m)))hurt(m.x)}
}
// Presentation reads existing combat state. No warning timer, spawn or target geometry is changed.
function bloomSignal(){
 const cores=state.bloomCores,remaining=cores.filter(c=>c.alive).length;
 return {active:state.bloomActive,remaining,hp:cores.reduce((n,c)=>n+c.hp,0),stage:state.bloomTimer<=350?'warning':state.bloomTimer>1400?'launch':'open',
  origin:{x:state.player.x+240,y:ground(state.player.x)-180},cores:cores.map(c=>({hp:c.hp,status:!c.alive?'clear':c.inv>0?'wait':'hit'}))};
}
function syncBloomPresentation(){
 document.documentElement.classList.toggle('bloom-active',state.bloomActive);
 if(!state.bloomActive)return;const s=bloomSignal();
 const title='BLOOM · '+s.remaining+'/3 CORES · '+s.cores.map((c,i)=>(i+1)+':'+c.status.toUpperCase()).join(' ');
 if(ui.objectiveTitle.textContent!==title)objective(title,'Hit the numbered cores. WAIT means brief hit recovery. Jump the marked bubbles.');
 ui.bossWrap.classList.remove('hidden');ui.bossWrap.querySelector('small').textContent='CORES';ui.bossFill.style.width=s.hp/6*100+'%';
 const warning=s.stage==='warning'?'! BUBBLE SOON':s.stage==='launch'?'! JUMP BUBBLE':'HIT CORES';
 if(ui.bossPhase.textContent!==warning)ui.bossPhase.textContent=warning;
 ui.bossWrap.dataset.bloomStage=s.stage;
}
function drawBloomBubble(d){
 const x=Math.round(d.x-state.camera),y=Math.round(d.y);ctx.save();ctx.fillStyle='#102733';
 ctx.beginPath();for(const [a,b]of[[-10,-16],[10,-16],[16,-10],[16,10],[10,16],[-10,16],[-16,10],[-16,-10]])ctx.lineTo(x+a,y+b);ctx.closePath();ctx.fill();
 ctx.fillStyle='#cbff8b';ctx.fillRect(x-9,y-12,18,24);ctx.fillRect(x-12,y-9,24,18);ctx.fillStyle='#18382c';ctx.fillRect(x-2,y-8,4,10);ctx.fillRect(x-2,y+5,4,4);ctx.fillStyle='#fffde5';ctx.fillRect(x-9,y-9,4,4);ctx.restore();
}
function drawBloom(){if(!state.bloomActive)return;const signal=bloomSignal();
 QuestMasterArt.draw(ctx,'toxic-bloom',3160-state.camera,ground(3160),state.time,205,{moving:false,pose:state.bloomCores.some(c=>c.inv>0)?'hurt':signal.stage==='warning'?'prepare':signal.stage==='launch'?'attack':null});
 ctx.save();ctx.imageSmoothingEnabled=false;ctx.textAlign='center';ctx.textBaseline='alphabetic';
 if(signal.stage==='warning'){
  const x=Math.round(signal.origin.x-state.camera),y=Math.round(signal.origin.y);ctx.strokeStyle='#142532';ctx.lineWidth=7;ctx.strokeRect(x-24,y-24,48,48);ctx.strokeStyle='#fff2a6';ctx.lineWidth=3;ctx.strokeRect(x-24,y-24,48,48);
  QuestMasterArt.warning(ctx,x,y-15);ctx.fillStyle='#142532';ctx.fillRect(x-48,y+29,92,23);ctx.fillStyle='#fff2a6';ctx.font='bold 16px monospace';ctx.fillText('BUBBLE !',x-2,y+46);
 }
 for(const c of state.bloomCores){const x=Math.round(c.x-state.camera),y=Math.round(c.y),status=!c.alive?'CLEAR':c.inv>0?'WAIT':'HIT';
  if(!c.alive){ctx.fillStyle='#193638';ctx.fillRect(x+5,y+38,56,37);ctx.strokeStyle='#dbffe3';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(x+22,y+49);ctx.lineTo(x+30,y+57);ctx.lineTo(x+44,y+42);ctx.stroke();ctx.font='bold 12px monospace';ctx.fillStyle='#dbffe3';ctx.fillText('CLEAR',x+33,y+70);continue;}
  ctx.fillStyle='#102733';ctx.fillRect(x-3,y-3,c.w+6,c.h+6);ctx.fillStyle=c.inv>0?'#f7e8bb':c.hp===1?'#edc35e':'#b4ff70';ctx.fillRect(x+3,y+3,c.w-6,c.h-6);
  ctx.fillStyle='#18382c';ctx.fillRect(x+8,y+8,c.w-16,c.h-16);ctx.font='bold 15px monospace';ctx.fillStyle='#f8ffdd';ctx.fillText('CORE '+(c.index+1),x+33,y+26);
  // Number, shape, text and two health pips remain meaningful without color or flashing.
  ctx.strokeStyle='#f8ffdd';ctx.lineWidth=3;ctx.beginPath();if(c.index===0)ctx.rect(x+25,y+33,16,16);else if(c.index===1){ctx.moveTo(x+33,y+30);ctx.lineTo(x+44,y+41);ctx.lineTo(x+33,y+52);ctx.lineTo(x+22,y+41);ctx.closePath()}else{ctx.moveTo(x+33,y+31);ctx.lineTo(x+45,y+51);ctx.lineTo(x+21,y+51);ctx.closePath()}ctx.stroke();
  ctx.font='bold 16px monospace';ctx.fillText(status,x+33,y+71);for(let i=0;i<2;i++){ctx.strokeStyle='#f8ffdd';ctx.lineWidth=2;ctx.strokeRect(x+17+i*19,y+80,13,10);if(i<c.hp){ctx.fillStyle='#f8ffdd';ctx.fillRect(x+20+i*19,y+83,7,4)}}
  if(state.time<(c.hitUntil||0)){ctx.fillStyle=['#55e6ff','#ff72bd','#ffca68'][c.hitOwner];ctx.fillRect(x-5,y-5,c.w+10,4);ctx.fillRect(x-5,y+c.h+1,c.w+10,4);}
 }
 ctx.restore();for(const m of state.bloomMinions)if(m.alive)QuestMasterArt.draw(ctx,'algae-slime',m.x-state.camera,m.y+m.h,state.time,60,{flash:m.flash>0});
}
const sceneryTrees=[...Array.from({length:6},(_,i)=>180+i*96),...Array.from({length:118},(_,i)=>760+i*72)].map((x,i)=>({x,rank:((i*37+11)%100)/100,height:160+(i%4)*13}));
function infestationAt(x){return x<1300?.10:x<3000?.28:x<6000?.58:x<8200?.88:.96}
function visualTreeStyle(x,rank,force=false){
 const infected=force||rank<infestationAt(x);if(!infected)return 0;
 if(!state.bossDefeated)return 1;
 if(state.forestWaveStart==null)return 0;
 const age=state.time-state.forestWaveStart-500-Math.abs(x-state.forestWaveOrigin)*.8;
 return age<0?1:age<900?2:0;
}
function newForest(){return [8600,8900,9200].map(x=>({targetKind:'infection',x:x-24,y:ground(x)-80,w:48,h:72,hp:2,status:'green',timer:0,alive:false}))}
state.forest=newForest();state.forestTimer=1800;state.forestBoost=0;state.scatter=[];state.forestWaveStart=null;state.forestWaveOrigin=9000;
function updateForest(dt){
 if(state.bossDefeated){for(const t of state.forest)if(t.status!=='green'){t.timer=Math.max(0,t.timer-dt);if(!t.timer){t.status='green';t.alive=false}}return}
 if(!state.bossStarted)return;
 for(const t of state.forest){if(t.status==='infecting'){t.timer=Math.max(0,t.timer-dt);if(!t.timer){t.status='yellow';t.alive=false;state.forestBoost=Math.min(.3,state.forestBoost+.1);floater('TREE LOST · QUEEN STRONGER',t.x,t.y-40,'warning');save()}}}
 state.forestTimer-=dt;
 if(state.forestTimer<=0&&!state.forest.some(t=>t.alive)){
  const t=state.forest.filter(t=>t.status==='green').sort((a,b)=>Math.abs(a.x-state.player.x)-Math.abs(b.x-state.player.x))[0];
  if(t){t.status='infecting';t.alive=true;t.hp=2;t.timer=5000;QuestAudio.effect('warning');floater('FOREST DRAIN · HIT THE YELLOW ROOT!',t.x,t.y-45,'warning')}
  state.forestTimer=6500-state.boss.phase*500;
 }
}
function saveTree(t,amount){if(!t.alive)return false;t.hp-=amount;QuestAudio.effect('hit');if(t.hp<=0){t.alive=false;t.status='green';t.visualSaved=true;t.timer=0;QuestSurvival.objective('tree:'+state.forest.indexOf(t));state.forestTimer=Math.max(state.forestTimer,3000);state.score+=300;addParticles(t.x,t.y,18);floater('TREE SAVED!',t.x,t.y-30,'combo');save();return true}return false}
function drawForest(){for(const t of state.forest){const x=t.x+24-state.camera,y=ground(t.x+24);if(!window.QuestTahoeArt?.loaded()&&!QuestMasterArt.prop(ctx,state.bossDefeated?visualTreeStyle(t.x+24,0,true):t.status==='infecting'?(Math.floor(state.time/250)%2?1:0):t.status==='yellow'||!t.visualSaved?1:0,x,y,250)){ctx.fillStyle='#49332c';ctx.fillRect(x-7,y-175,14,175);for(let tier=0;tier<4;tier++){ctx.fillStyle=t.status==='yellow'?'#d6b749':t.status==='restoring'?'#80a850':t.status==='infecting'?['#8fad57','#b1b45b','#d6b749'][Math.floor(state.time/200)%3]:['#27533f','#397956','#50a169'][tier%3];ctx.beginPath();ctx.moveTo(x,y-235+tier*40);ctx.lineTo(x-44-tier*6,y-150+tier*40);ctx.lineTo(x+44+tier*6,y-150+tier*40);ctx.fill()}}
 if(t.alive){ctx.fillStyle=Math.floor(state.time/160)%2?'#ffe66d':'#ff8d43';ctx.fillRect(x-24,y-80,48,72);ctx.fillStyle='#51364b';ctx.fillRect(x-18,y-74,36,60);ctx.fillStyle='#fff3ad';ctx.font='bold 15px monospace';ctx.textAlign='center';ctx.fillText('HIT '+t.hp+'/2',x,y-90)}
 if(t.status==='yellow')for(let n=0;n<6;n++){ctx.fillStyle='#e4c457';ctx.fillRect(x-36+n*14,y-200+(state.time/18+n*27)%200,4,5)}
}}
function ground(x){
if(x<1000)return FLOOR;
if(x<2400)return 560-Math.min(75,(x-1000)*.045)+Math.sin(x/170)*8;
if(x<3900)return 500-Math.sin((x-2400)/190)*24;
if(x<5000)return 525+Math.sin((x-3900)/155)*18;
if(x<6500)return 505-Math.min(95,(x-5000)*.05)+Math.sin(x/160)*10;
if(x<8100)return 440-Math.sin((x-6500)/175)*22;
return 430-Math.min(55,(x-8100)*.045)+Math.sin(x/130)*7
}
function overlap(a,b){return a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y}
function objective(a,b){ui.objectiveTitle.textContent=a;ui.objectiveText.textContent=b}
function inputLabel(t){if(!ui.input)return;ui.input.querySelector("b").textContent=t;ui.input.classList.add("active");clearTimeout(inputLabel.t);inputLabel.t=setTimeout(()=>{ui.input.classList.remove("active");ui.input.querySelector("b").textContent="READY"},600)}
function setDude(n,restoring=false,cycle=false){
const previous=state.dude;
if(!restoring&&!QuestSurvival.select(n,cycle))return;
if(!QuestSurvival.enabled())state.dude=Number.isFinite(n)?((Math.floor(n)%3)+3)%3:0;
if(!restoring&&state.dude===previous)return;
if(!restoring&&state.started)QuestAudio.effect('switch');
QuestSurvival.refreshRoster();
const d=dudes[state.dude];ui.dude.textContent=d.name;QuestCast.setPortrait(ui.portrait,d.key);
const icon=$("powerIcon"),label=$("powerButtonLabel");if(icon)icon.textContent=d.powerIcon;if(label)label.textContent="POWER";
if(ui.power)ui.power.setAttribute("aria-label",`Use ${d.power}`);ui.powerFill.style.width="100%";ui.powerLabel.textContent=d.power.toUpperCase();
inputLabel(`${d.name.toUpperCase()} READY • ${d.power.toUpperCase()}`)
}
function addParticles(x,y,count,kind="rainbow",power=1){for(let i=0;i<count;i++)state.particles.push({x,y,vx:(Math.random()-.5)*7*power,vy:(Math.random()-.8)*7*power,life:28+Math.random()*38,size:2+Math.random()*5,kind,rot:Math.random()*6.28})}
function floater(text,x,y,kind="score"){state.floaters.push({text,x,y,life:70,kind})}
function setShake(n){state.shake=Math.max(state.shake,n)}
function snapshot(){return {schema:3,encounters:state.encounters,savedAt:new Date().toISOString(),checkpoint:state.checkpoint,beetles:state.beetles,mem:state.mem,crystals:state.crystals.map(c=>c.got),dude:state.dude,score:state.score,nests:nests.map(n=>({alive:n.alive,hp:n.hp,spawned:n.spawned})),boss:state.boss,bossDefeated:state.bossDefeated,portalReached:state.complete,forestRestored:state.forestRestored,forest:state.forest.map(t=>t.status==='yellow'?'yellow':'green')}}
function save(){
if(!state.started)return true;
if(bloomReplay)return QuestRuntime.writeSave(SAVE+'-bloom-replay',{campaign:bloomReplay.snapshot,encounters:state.encounters});
const ok=QuestRuntime.writeSave(SAVE,snapshot());
if(!ok)inputLabel("SAVE UNAVAILABLE — KEEP THIS TAB OPEN");else QuestJourney.arrivalSaved();
return ok;
}
function load(){
const d=QuestRuntime.readSave(SAVE,v=>v&&typeof v==='object'&&!Array.isArray(v)&&Number.isFinite(Number(v.checkpoint)));
if(!d)return;
const number=(v,f,min,max)=>Number.isFinite(Number(v))?Math.max(min,Math.min(max,Number(v))):f;
state.encounters=QuestEncounters.read('tahoe',d);state.bloomCores=bloomCores();state.bloomActive=false;state.bloomMinions=[];
state.checkpoint=number(d.checkpoint,250,250,9360);
if(Array.isArray(d.beetles)&&d.beetles.length>=18){
 state.beetles=d.beetles.slice(0,240).map((b,i)=>{
  b=b&&typeof b==='object'?b:{};
  const x=number(b.x,1180,0,WORLD),type=['walker','flyer','charger','armored','larva'].includes(b.type)?b.type:'walker';
  const enemy=makeBeetle(x,type,number(b.min,x-120,0,WORLD),number(b.max,x+120,0,WORLD));
  enemy.alive=b.alive!==false;enemy.hp=number(b.hp,enemy.hp,0,2);enemy.y=ground(x)-enemy.h;
  return enemy;
 });
}else{
 if(Array.isArray(d.alive))state.beetles.forEach((b,i)=>b.alive=d.alive[i]!==false);
 if(Array.isArray(d.hp))state.beetles.forEach((b,i)=>b.hp=number(d.hp[i],b.hp,0,2));
}
state.totalBeetles=state.beetles.length;state.defeated=state.beetles.filter(b=>!b.alive).length;
state.mem=state.mem.map((_,i)=>Boolean(d.mem?.[i]));
state.crystals.forEach((c,i)=>c.got=Boolean(d.crystals?.[i]));
state.score=number(d.score,0,0,1e9);state.health=state.maxHealth=4;
if(Array.isArray(d.nests))nests.forEach((n,i)=>{const v=d.nests[i];if(v&&typeof v==='object'){n.alive=v.alive!==false;n.hp=number(v.hp,n.maxHp,0,n.maxHp);n.spawned=number(v.spawned,0,0,3)}});
state.nestsDestroyed=nests.filter(n=>!n.alive).length;
if(d.boss&&typeof d.boss==='object'){
 state.boss.hp=number(d.boss.hp,18,0,18);
 state.boss.phase=Math.floor(number(d.boss.phase,1,1,3));
}
state.bossDefeated=Boolean(d.bossDefeated);state.boss.alive=!state.bossDefeated;
if(state.bossDefeated)state.boss.hp=0;
else state.boss.hp=Math.max(1,state.boss.hp);
state.forest=newForest();state.forest.forEach((t,i)=>t.status=!state.bossDefeated&&d.forest?.[i]==='yellow'?'yellow':'green');state.forestBoost=state.forest.filter(t=>t.status==='yellow').length*.1;
state.forestRestored=state.portal=state.bossDefeated;state.complete=!bloomReplay&&Boolean(d.portalReached)&&state.bossDefeated;state.forestWaveStart=null;
setDude(QuestSurvival.enabled()?QuestSurvival.state.active:Math.floor(number(d.dude,0,0,2)),true);
state.player.x=state.checkpoint;state.player.y=ground(state.player.x)-state.player.h;
state.player.on=state.player.onGround=true;state.player.vx=state.player.vy=0;
state.camera=Math.max(0,Math.min(WORLD-W,state.player.x-W*.36));syncHud();
}
function syncHud(){if(!state.bloomActive){ui.bossWrap.querySelector('small').textContent='PINE BEETLE QUEEN';delete ui.bossWrap.dataset.bloomStage;}syncBloomPresentation();document.getElementById('bloomReplayBtn')?.toggleAttribute('hidden',Boolean(bloomReplay));document.getElementById('bloomReturnBtn')?.toggleAttribute('hidden',!bloomReplay);ui.health.textContent=`${state.health}/${state.maxHealth}`;ui.beetles.textContent=state.defeated;ui.memories.textContent=state.mem.filter(Boolean).length;ui.score.textContent=state.score.toLocaleString();ui.combo.textContent=state.combo>1?`${state.combo}x COMBO`:"";ui.combo.classList.toggle("show",state.combo>1);if(ui.nests)ui.nests.textContent=state.nestsDestroyed;if(ui.bossWrap&&!state.bloomActive){ui.bossWrap.classList.toggle("hidden",!state.bossStarted||state.bossDefeated);ui.bossFill.style.width=`${Math.max(0,state.boss.hp/state.boss.maxHp*100)}%`;ui.bossPhase.textContent=`PHASE ${state.boss.phase}`;}if(ui.weather)ui.weather.textContent=state.weather.toUpperCase()}
function reset(clear=false,arrivalDude=null){
if(!castReady){objective("Loading the locked Adventure 1 cast","Will, Daniel, Caleb, and Rigsby must finish loading before Tahoe begins.");return;}
release();motion={};clock.reset();QuestMasterArt.clearDeaths();state.encounters=QuestEncounters.read('tahoe');state.bloomActive=false;state.bloomTimer=0;state.bloomMinions=[];state.bloomCores=bloomCores();
if(clear)QuestRuntime.clearSave(SAVE);
Object.assign(state.player,{x:250,y:FLOOR-72,vx:0,vy:0,on:true,onGround:true,face:1,facing:1,frame:0,anim:"idle",animUntil:0});
Object.assign(state,{camera:0,time:0,inv:0,started:true,paused:false,complete:false,finale:false,portal:false,health:state.maxHealth,defeated:0,mem:[false,false,false,false,false,false],checkpoint:250,lastZone:-1,heroShots:[],cookieBombs:[],positiveFields:[],particles:[],floaters:[],drops:[],trail:[],crystals:[{x:1700,y:290,got:false},{x:3180,y:310,got:false},{x:4490,y:365,got:false},{x:5940,y:220,got:false},{x:7480,y:290,got:false}],combo:0,comboTimer:0,score:0,powerHeld:false,shake:0,flash:0,hitStop:0,danielCast:0,forestRestored:false,weather:"sun",weatherTimer:0,barkCooldown:0,nestsDestroyed:0,bossStarted:false,bossDefeated:false});
state.forest=newForest();state.forestTimer=1800;state.forestBoost=0;state.scatter=[];state.forestWaveStart=null;state.forestWaveOrigin=9000;
nests.forEach(n=>{n.alive=true;n.hp=n.maxHp;n.spawned=0;n.timer=700});
Object.assign(state.boss,{targetKind:"boss",x:9000,y:260,hp:18,maxHp:18,phase:1,alive:true,flash:0,inv:0,vx:-1.4,vy:0,attackTimer:1200,spawnTimer:1900,windup:0,chargeDir:0});
state.beetles=[makeBeetle(1180),makeBeetle(1480,"charger"),makeBeetle(1780,"flyer"),makeBeetle(2180),makeBeetle(2670,"armored"),makeBeetle(3020,"charger"),makeBeetle(3420,"flyer"),makeBeetle(3820),makeBeetle(4250,"charger"),makeBeetle(4680,"armored"),makeBeetle(5120,"flyer"),makeBeetle(5560),makeBeetle(6120,"armored"),makeBeetle(6580,"charger"),makeBeetle(7110,"flyer"),makeBeetle(7620),makeBeetle(8240,"charger"),makeBeetle(8660,"armored")];state.totalBeetles=18;
setDude(QuestSurvival.enabled()?QuestSurvival.state.active:0,true);if(!clear)load();if(arrivalDude!==null)setDude(arrivalDude,true);ui.opening.classList.add("hidden");ui.pause.classList.add("hidden");ui.trailhead.classList.add("hidden");ui.finale.classList.add("hidden");ui.dialogue.classList.add("hidden");ui.cinematic.classList.add("hidden");if(arrivalDude===null&&!state.complete){ui.mission.classList.remove("hidden");setTimeout(()=>ui.mission.classList.add("hidden"),2400);ui.tip.classList.remove("hidden");setTimeout(()=>ui.tip.classList.add("hidden"),6000);}objective(state.bossDefeated?"Enter the Alaska portal":"Save the Tahoe forest",state.bossDefeated?"The Queen is defeated. Return to the summit portal.":"Destroy the four nests and clear the trail to the Queen.");syncHud();canvas.focus({preventScroll:true});QuestSurvival.enter();if(state.complete)showVictory()
}
function firePower(){
if(!state.started||state.paused||state.complete)return;
const payload=window.QuestCore.makePowerProjectile(state.dude,state.player);QuestAudio.effect(payload.sound);
if(payload.kind==="heroShot")state.heroShots.push(payload.entity);else state.cookieBombs.push(payload.entity);
state.player.anim="attack";state.player.animStarted=state.time;state.player.animUntil=state.time+430;
if(state.dude===1){state.danielCast=12;state.inv=Math.max(state.inv,700)}
addParticles(state.player.x+22,state.player.y+34,state.dude===0?18:10,state.dude===1?"heart":state.dude===2?"cookie":"rainbow",.85);setShake(state.dude===0?5:2);inputLabel(payload.feedback.toUpperCase());
ui.power.classList.add("powerReadyPulse");setTimeout(()=>ui.power.classList.remove("powerReadyPulse"),180)
}
function comboHit(x,y,base=100){state.combo=state.comboTimer>0?state.combo+1:1;state.comboTimer=1800;const points=base*state.combo;state.score+=points;floater(state.combo>1?`${state.combo}x +${points}`:`+${points}`,x,y,"combo");syncHud()}
function damageBeetle(b,mode,power=1){if(!b.alive||b.stun>0)return false;QuestAudio.effect('hit');b.hp-=power;b.flash=160;b.stun=140;if(b.hp>0){floater("CRACK!",b.x,b.y-28,"warning");setShake(5);return false}defeat(b,mode);return true}
function trailObjective(){
if(state.bloomActive)return;
if(state.bossDefeated){objective("Enter the Alaska portal","The Queen is defeated. Walk right to the summit portal.");return}
if(state.bossStarted){objective(`Defeat the Queen — Phase ${state.boss.phase}`,"Watch for the charge warning. Jump clear, then use your power.");return}
const bugs=state.beetles.slice(0,18).filter(b=>b.alive).length,nestCount=nests.filter(n=>n.alive).length;
objective(`${nestCount} nests · ${bugs} trail beetles left`,"Head right up the trail. Use powers to defeat enemies; contact hurts. Look for bright platform edges.");
}
function defeat(b,mode){if(!b.alive)return;QuestMasterArt.defeat(b.type==='algae'?'algae-slime':b.type==='flyer'?'flying-beetle':b.type==='larva'?'larva':'pine-beetle',b.x,b.y+b.h,state.time,68);QuestAudio.effect('defeat');b.alive=false;state.defeated++;comboHit(b.x,b.y-20,100);addParticles(b.x,b.y,28,"leaves",1.1);addParticles(b.x,b.y,18,mode==="heart"?"heart":mode==="cookie"?"cookie":"rainbow",.9);setShake(6);state.hitStop=40;if(Math.random()<.28)state.drops.push({x:b.x,y:b.y-20,vx:(Math.random()-.5)*2,vy:-5,type:Math.random()<.42?"heart":"crystal",life:900});trailObjective();syncHud();save()}
function hurt(sourceX){if(state.inv>0||state.complete)return;if(QuestSurvival.damage())return;state.health--;QuestAudio.effect('damage');state.inv=1100;state.player.anim="hurt";state.player.animUntil=state.time+430;state.combo=0;state.comboTimer=0;state.player.vy=-8.5;state.player.vx=state.player.x<sourceX?-8:8;state.flash=.16;setShake(10);addParticles(state.player.x+36,state.player.y+48,18,"damage",1);if(state.health<=0){QuestAudio.effect('gameOver');state.health=state.maxHealth;state.player.x=state.checkpoint;state.player.y=ground(state.player.x)-state.player.h;state.player.vx=state.player.vy=0;state.player.on=state.player.onGround=true;motion={};state.camera=Math.max(0,Math.min(WORLD-W,state.player.x-W*.36));release();state.drops=state.drops.filter(d=>d.type!=="hazard"&&d.type!=="larva");save();objective("Back at the checkpoint","Keep fighting. Your progress is safe.")}syncHud()}
function reachCheckpoint(x,name){
state.checkpoint=x;const saved=save();QuestAudio.effect('checkpoint');ui.checkpoint.querySelector('strong').textContent=name;ui.checkpoint.querySelector('p').textContent=saved?'Progress saved.':'Checkpoint reached. Saving is unavailable.';ui.checkpoint.classList.remove('hidden');clearTimeout(reachCheckpoint.timer);reachCheckpoint.timer=setTimeout(()=>ui.checkpoint.classList.add('hidden'),1900);
}
function collect(i){if(state.mem[i])return;QuestAudio.effect('memory');state.mem[i]=true;state.score+=500;ui.memoryTitle.textContent=state.discoveries[i].t;ui.memoryText.textContent=state.discoveries[i].d;ui.memory.classList.remove("hidden");setTimeout(()=>ui.memory.classList.add("hidden"),2600);addParticles(state.discoveries[i].x,ground(state.discoveries[i].x)-60,38,"rainbow",1);floater("MEMORY +500",state.discoveries[i].x,ground(state.discoveries[i].x)-90,"combo");syncHud();save()}
function damageNest(n,power=1){if(!n.alive)return false;QuestAudio.effect('hit');n.hp-=power;addParticles(n.x,n.y-45,18,"leaves",1);setShake(5);floater(n.hp>0?`NEST ${n.hp}/${n.maxHp}`:"NEST DESTROYED!",n.x,n.y-90,n.hp>0?"warning":"combo");if(n.hp<=0){n.alive=false;QuestAudio.effect('nest');state.nestsDestroyed++;QuestSurvival.objective('nest:'+nests.indexOf(n));state.score+=1000;addParticles(n.x,n.y-45,50,"rainbow",1.3);state.flash=.12;trailObjective();syncHud();save()}return !n.alive}
function updateNests(dt){for(const n of nests){n.y=ground(n.x);if(!n.alive)continue;n.timer-=dt;if(n.timer<=0&&n.spawned<3&&Math.abs(state.player.x-n.x)<720){const t=n.spawned===2?"armored":n.spawned===1?"flyer":"charger";const b=makeBeetle(n.x+(Math.random()-.5)*160,t,n.x-220,n.x+220);state.beetles.push(b);state.totalBeetles++;n.spawned++;n.timer=1700;floater("THE NEST HATCHES!",n.x,n.y-110,"warning");syncHud()}}}
function hitBoss(power=1,mode="blast"){const b=state.boss;if(!b.alive||b.inv>0)return false;QuestAudio.effect('bossHit');b.hp-=power;b.flash=180;b.inv=120;setShake(7+power*2);addParticles(b.x,b.y+70,20,"rainbow",1);floater(mode==="heart"?"HEARTFIELD HIT!":mode==="cookie"?"COOKIE BLAST!":"SOUNDWAVE HIT!",b.x,b.y-35,"combo");if(b.hp<=12&&b.phase<2){b.phase=2;b.transformUntil=state.time+600;b.attackTimer=500;floater("PHASE 2 — THE QUEEN TAKES FLIGHT",b.x,b.y-70,"warning")}if(b.hp<=6&&b.phase<3){b.phase=3;b.transformUntil=state.time+600;b.attackTimer=300;state.weather="storm";floater("PHASE 3 — FULL CORRUPTION",b.x,b.y-70,"warning")}if(b.hp<=0){QuestMasterArt.defeat('pine-queen',b.x,b.y+b.h,state.time,218);b.alive=false;QuestAudio.effect('bossDefeat');state.bossDefeated=true;QuestSurvival.objective('pine-queen',true);state.forestRestored=true;state.forestWaveStart=state.time;state.forestWaveOrigin=b.x;state.forest.forEach((t,i)=>{t.alive=false;if(t.status!=='green'){t.status='restoring';t.timer=1200+i*1000}});state.forestBoost=0;state.drops=state.drops.filter(d=>d.type!=='larva'&&d.type!=='hazard');state.scatter=state.beetles.filter(e=>e.alive&&Math.abs(e.x-state.player.x)<1000).slice(0,24).map((e,i)=>({...e,alive:true,vx:i%2?5:-5,vy:-2-i%3,life:60}));state.beetles.forEach(e=>e.alive=false);state.weather="rainbow";state.score+=5000;state.flash=.24;setShake(18);addParticles(b.x,b.y+70,120,"rainbow",1.8);floater("TAHOE IS ALIVE AGAIN!",b.x,b.y-90,"combo");floater("FOREST RESTORED!",b.x,b.y-60,"combo");objective("Tahoe restored — head right to Alaska portal","Walk to the restored summit and enter the Alaska portal.");state.portal=true;syncHud();save()}return !b.alive}
function updateBoss(dt){const b=state.boss;if(!state.bossStarted||!b.alive)return;b.inv=Math.max(0,b.inv-dt);b.flash=Math.max(0,b.flash-dt);b.attackTimer-=dt;b.spawnTimer-=dt;const p=state.player;if(b.windup>0){b.windup=Math.max(0,b.windup-dt);if(b.windup===0)b.vx=b.chargeDir*5.5}if(b.phase===1){b.y=ground(b.x)-b.h;b.x+=b.vx;if(b.x<8520||b.x>9360)b.vx*=-1}else{b.y=255+Math.sin(state.time*.006)*(b.phase===3?95:65);b.x+=Math.sign(p.x-b.x)*(b.phase===3?2.2:1.25)}if(b.attackTimer<=0){b.animUntil=state.time+400;if(b.phase===1){b.chargeDir=Math.sign(p.x-b.x)||-1;b.windup=350;b.vx=0;QuestAudio.effect('warning');floater("JUMP! QUEEN CHARGING",b.x,b.y-20,"warning");b.attackTimer=1600}else{state.drops.push({x:b.x,y:b.y+90,vx:(Math.random()-.5)*3,vy:2.5,type:"larva",life:2600});floater(b.phase===3?"CORRUPTION BOMB!":"LARVA DROP!",b.x,b.y-25,"warning");b.attackTimer=(b.phase===3?850:1200)*(1-state.forestBoost)}}if(b.spawnTimer<=0&&state.beetles.filter(b=>b.alive).length<24){state.beetles=[...state.beetles.slice(0,18),...state.beetles.slice(18).filter(e=>e.alive)];const minion=makeBeetle(b.x+(Math.random()-.5)*120,"flyer",b.x-260,b.x+260);state.beetles.push(minion);state.totalBeetles++;b.spawnTimer=b.phase===3?1500:2400;syncHud()}const box={x:b.x-b.w/2,y:b.y,w:b.w,h:b.h};if(overlap(p,box))hurt(b.x)}
function targetAlive(target){return !!target&&target.alive!==false}
function targetRect(target){if(target.targetKind==="beetle")return{x:target.x-target.w/2,y:target.y,w:target.w,h:target.h};if(target.targetKind==="nest")return{x:target.x-target.w/2,y:target.y-target.h+8,w:target.w,h:target.h};if(target.targetKind==="boss")return{x:target.x-target.w/2,y:target.y,w:target.w,h:target.h};return target}
function targetCenter(target){const r=targetRect(target);return{x:r.x+r.w/2,y:r.y+r.h/2}}
function activeTargets(){const list=[...state.bloomCores.filter(c=>state.bloomActive&&c.alive),...state.bloomMinions.filter(m=>m.alive),...state.beetles.filter(b=>b.alive),...nests.filter(n=>n.alive),...state.forest.filter(t=>t.alive)];if(state.bossStarted&&state.boss.alive)list.push(state.boss);return list}
function damageTarget(target,amount,source){const before=target.hp;const result=damageTargetRaw(target,amount,source);if(target.targetKind==='bloomCore'&&target.hp<before){target.hitOwner=source==='heart'?1:source==='cookie'?2:0;target.hitUntil=state.time+450;}QuestSurvival.hit(target.survivalId??(target.survivalId=target.targetKind+':'+(target.index??target.min??target.x)),before,Math.max(0,target.hp),source==='heart'?1:source==='cookie'?2:0);return result}
function damageTargetRaw(target,amount,source){if(target.targetKind==='bloomCore')return hitBloom(target,amount);if(target.targetKind==="infection")return saveTree(target,amount);if(target.targetKind==="beetle")return damageBeetle(target,source,amount);if(target.targetKind==="nest")return damageNest(target,amount);if(target.targetKind==="boss")return hitBoss(amount,source);return false}
function findRicochetTarget(shot,from){let best=null,bestDistance=window.QuestCore.POWER_CONTRACT.rainbow.maxTargetRange**2;const origin=targetCenter(from);for(const target of activeTargets()){if(shot.hitTargets.includes(target))continue;const center=targetCenter(target),dx=center.x-origin.x,dy=center.y-origin.y,distance=dx*dx+dy*dy;if(distance<bestDistance){bestDistance=distance;best=target}}return best}
function redirectRicochet(shot,from){if(shot.bounces<=0)return false;const target=findRicochetTarget(shot,from);if(!target)return false;const origin=targetCenter(from),center=targetCenter(target),dx=center.x-origin.x,dy=center.y-origin.y,len=Math.max(1,Math.hypot(dx,dy));shot.x=origin.x-shot.w/2;shot.y=origin.y-shot.h/2;shot.vx=dx/len*13.4;shot.vy=dy/len*13.4;shot.bounces--;shot.life=Math.max(shot.life,48);addParticles(shot.x+shot.w/2,shot.y+shot.h/2,20,"rainbow",.8);return true}
function spawnPositiveField(target){if(state.positiveFields.some(field=>field.target===target&&!field.detonated))return;const center=targetCenter(target);state.positiveFields.push({x:center.x,y:center.y,target,life:62,maxLife:62,age:0,radius:20,detonated:false});if(target.targetKind==="beetle")target.stun=Math.max(target.stun||0,62);addParticles(center.x,center.y,38,"heart",1);setShake(6);inputLabel(target.targetKind==="boss"?"QUEEN TRAPPED IN A HEARTFIELD!":"HEARTFIELD LOCKED!")}
function updateHeroShots(dt){const step=dt/QuestRuntime.STEP;for(const shot of state.heroShots){shot.age=(shot.age||0)+step;shot.trail.push({x:shot.x,y:shot.y});if(shot.trail.length>(shot.type==="heart"?15:13))shot.trail.shift();if(shot.type==="heart"){let target=null,best=Infinity;for(const candidate of activeTargets()){const center=targetCenter(candidate);if(!((shot.vx>0&&center.x>shot.x-35)||(shot.vx<0&&center.x<shot.x+35)))continue;if(Math.abs(center.x-shot.x)>620)continue;const dx=center.x-(shot.x+shot.w/2),dy=center.y-(shot.y+shot.h/2),distance=dx*dx+dy*dy;if(distance<best){best=distance;target=candidate}}if(target){const center=targetCenter(target),targetY=center.y-shot.h/2;shot.vy+=(targetY-shot.y)*.018*step;shot.vy=Math.max(-4.2,Math.min(4.2,shot.vy));shot.vx+=Math.sign(center.x-(shot.x+shot.w/2))*.08*step;shot.vx=Math.max(-12.5,Math.min(12.5,shot.vx))}}
shot.x+=shot.vx*step;shot.y+=(shot.vy||0)*step;shot.life-=step;for(const target of activeTargets()){if(shot.hitTargets?.includes(target)||!overlap(shot,targetRect(target)))continue;if(shot.type==="heart"){shot.life=0;spawnPositiveField(target)}else{shot.hitTargets.push(target);damageTarget(target,1,"rainbow");if(!redirectRicochet(shot,target))shot.life=0}break}}
state.heroShots=state.heroShots.filter(shot=>shot.life>0&&shot.x>-100&&shot.x<WORLD+100&&shot.y>-120&&shot.y<H+120)}
function updatePositiveFields(dt){const step=dt/QuestRuntime.STEP;for(const field of state.positiveFields){field.age+=step;field.life-=step;if(targetAlive(field.target)){const center=targetCenter(field.target);field.x=center.x;field.y=center.y;if(field.target.targetKind==="beetle")field.target.stun=Math.max(field.target.stun||0,120)}field.radius=20+Math.sin(Math.min(1,field.age/30)*Math.PI/2)*78;if(!field.detonated&&field.age>=30){field.detonated=true;setShake(13);addParticles(field.x,field.y,82,"heart",1.2);if(targetAlive(field.target)){if(field.target.targetKind==="beetle")field.target.stun=0;damageTarget(field.target,field.target.targetKind==="nest"?2:1,"heart");}for(const candidate of activeTargets()){if(candidate===field.target)continue;const center=targetCenter(candidate);if(Math.hypot(center.x-field.x,center.y-field.y)<135)damageTarget(candidate,1,"heart")}inputLabel("HEARTFIELD BURST!")}}
state.positiveFields=state.positiveFields.filter(field=>field.life>0)}
function updateCookieBombs(dt){const step=dt/QuestRuntime.STEP;for(const bomb of state.cookieBombs){if(bomb.stuck){bomb.fuse-=step;bomb.life-=step;if(targetAlive(bomb.target)){const center=targetCenter(bomb.target);bomb.x=center.x-bomb.w/2;bomb.y=center.y-bomb.h/2}else bomb.target=null;if(bomb.fuse<=0){bomb.life=0;explodeCookie(bomb.x+bomb.w/2,bomb.y+bomb.h/2)}continue}bomb.trail.push({x:bomb.x+bomb.w/2,y:bomb.y+bomb.h/2});if(bomb.trail.length>12)bomb.trail.shift();bomb.x+=bomb.vx*step;bomb.y+=bomb.vy*step;bomb.vy+=(bomb.gravity??.28)*step;bomb.life-=step;let target=null;for(const candidate of activeTargets()){if(overlap(bomb,targetRect(candidate))){target=candidate;break}}if(target){bomb.stuck=true;bomb.target=target;bomb.vx=bomb.vy=0;bomb.fuse=34;if(target.targetKind==="beetle")target.stun=Math.max(target.stun||0,34);inputLabel("COOKIE STUCK!");addParticles(bomb.x,bomb.y,18,"cookie",.8);continue}const floor=ground(bomb.x);if(bomb.y+bomb.h>=floor){bomb.y=floor-bomb.h;bomb.vx=bomb.vy=0;bomb.stuck=true;bomb.fuse=30;inputLabel("COOKIE ARMED!")}if(bomb.life<=0){bomb.life=0;explodeCookie(bomb.x+bomb.w/2,bomb.y+bomb.h/2)}}state.cookieBombs=state.cookieBombs.filter(bomb=>bomb.life>0)}
function explodeCookie(x,y){for(const target of activeTargets())if(target.targetKind==="beetle")target.stun=0;setShake(15);addParticles(x,y,82,"cookie",1.25);for(const target of activeTargets()){const center=targetCenter(target),radius=target.targetKind==="boss"?280:220;if(Math.hypot(center.x-x,center.y-y)<radius)damageTarget(target,2,"cookie")}inputLabel("COOKIE EXPLOSION!")}
function updateWeather(dt){state.weatherTimer+=dt;const x=state.player.x;if(state.forestRestored)state.weather="rainbow";else if(state.bossStarted)state.weather=state.boss.phase===3?"storm":"rain";else if(x>7600)state.weather="storm";else if(x>5200)state.weather="rain";else if(x>2600)state.weather="clouds";else state.weather="sun";if(ui.weather)ui.weather.textContent=state.weather.toUpperCase()}
function rigsbySense(dt){state.barkCooldown=Math.max(0,state.barkCooldown-dt);if(state.barkCooldown>0)return;const p=state.player;const secret=state.crystals.find(c=>!c.got&&Math.abs(c.x-p.x)<260);const nest=nests.find(n=>n.alive&&Math.abs(n.x-p.x)<300);if(secret||nest){floater(secret?"RIGSBY: BARK! SECRET NEARBY":"RIGSBY: GRRR... NEST NEARBY",state.rigsby.x,state.rigsby.y-25,"warning");state.barkCooldown=4200}}
function showVictory(){
  release();
  $("tahoeVictoryScore").textContent=`Score: ${state.score.toLocaleString()} · Memories: ${state.mem.filter(Boolean).length}/6`;
  ui.trailhead.classList.remove("hidden");
}
function finish(){if(state.finale)return;state.finale=true;state.portal=true;ui.finale.classList.remove("hidden");objective("Enter the Alaska Portal","Walk into the glowing portal at the summit.");setTimeout(()=>ui.finale.classList.add("hidden"),3200)}
function updateBeetle(b,dt){if(!b.alive)return;b.flash=Math.max(0,b.flash-dt);b.stun=Math.max(0,b.stun-dt);if(b.stun>0)return;const p=state.player,dist=p.x-b.x;b.alert=Math.abs(dist)<330?Math.min(1,b.alert+dt*.004):Math.max(0,b.alert-dt*.0015);if(b.type==="flyer"){b.x+=b.v*(1+b.alert*.5);if(b.x<b.min||b.x>b.max)b.v*=-1;b.y=ground(b.x)-125+Math.sin(state.time*.006+b.phase)*42}else{const chase=b.alert>0.55?Math.sign(dist):Math.sign(b.v);let speed=Math.abs(b.v);if(b.type==="charger"&&b.alert>.72){b.chargeWindup=(b.chargeWindup||0)+dt;if(b.chargeWindup===dt)QuestAudio.effect("warning");speed=b.chargeWindup<250?0:4.4}else b.chargeWindup=0;b.x+=chase*speed;if(b.x<b.min||b.x>b.max){b.x=Math.max(b.min,Math.min(b.max,b.x));b.v*=-1}b.y=ground(b.x)-b.h}}
function update(dt){
if(QuestSurvival.enabled()&&(!QuestSurvival.live()||QuestSurvival.storageBlocked))return;if(!state.started||state.paused||state.complete)return;if(state.hitStop>0){state.hitStop-=dt;return}
state.time+=dt;updateForest(dt);const p=state.player,d=dudes[state.dude];state.comboTimer=Math.max(0,state.comboTimer-dt);if(state.comboTimer===0&&state.combo){state.combo=0;syncHud()}ui.powerFill.style.width="100%";ui.powerLabel.textContent=d.power.toUpperCase();ui.power.disabled=false;
const movement=QuestRuntime.movePlayer(p,input,d,{ground,platforms,world:WORLD,jumpPressed:input.consume('jump'),motion});
if(movement.jumped){QuestAudio.effect('jump');addParticles(p.x+22,p.y+p.h,8,"dust",.55);inputLabel("JUMP")}
if(movement.landed&&movement.impact>7){QuestAudio.effect('land');addParticles(p.x+22,p.y+p.h,10,"dust",.7);setShake(Math.min(4,movement.impact*.25))}
if(input.consume('power'))firePower();
QuestRuntime.capEffects(state.particles);QuestRuntime.capEffects(state.floaters,40);
updateBloom(dt);p.frame+=Math.abs(p.vx)*.065;if(p.animUntil<=state.time)p.anim=!p.on?"jump":Math.abs(p.vx)>.35?"walk":"idle";state.danielCast=Math.max(0,state.danielCast-dt/QuestRuntime.STEP);
for(const beetle of state.beetles){updateBeetle(beetle,dt);if(!beetle.alive)continue;if(overlap(p,targetRect(beetle)))hurt(beetle.x)}state.inv=Math.max(0,state.inv-dt);updateNests(dt);updateWeather(dt);rigsbySense(dt);
if(p.x>8420&&!state.bossStarted){if((state.encounters.bloom.complete||state.encounters.pastMid||state.encounters.legacyAccess)&&state.nestsDestroyed===nests.length&&state.beetles.slice(0,18).every(b=>!b.alive)){state.bossStarted=true;QuestAudio.effect('bossAppear');objective("Defeat the Pine Beetle Queen","Shoot with DJ Soundwave, Heartfield Burst, or Long-Range Cookie Toss. Jumping on enemies does not damage them.");floater("THE PINE BEETLE QUEEN",8800,180,"warning");setShake(14)}else if(p.x>8380){p.x=8330;objective("The Queen's lair is sealed",`Destroy ${nests.length-state.nestsDestroyed} nest${nests.length-state.nestsDestroyed===1?"":"s"} and clear the original beetles.`)}}updateBoss(dt);
updateHeroShots(dt);updatePositiveFields(dt);updateCookieBombs(dt);
state.discoveries.forEach((memory,index)=>{if(!state.mem[index]&&Math.abs(p.x-memory.x)<45)collect(index)});
for(const crystal of state.crystals){if(!crystal.got&&Math.abs((p.x+p.w/2)-crystal.x)<48&&Math.abs((p.y+p.h/2)-crystal.y)<70){crystal.got=true;QuestAudio.effect('secret');state.score+=750;addParticles(crystal.x,crystal.y,42,"rainbow",1.2);floater("SECRET CRYSTAL +750",crystal.x,crystal.y-35,"combo");setShake(6);syncHud();save()}}
for(const drop of state.drops){drop.vy+=.22;drop.x+=drop.vx;drop.y+=drop.vy;const dropGround=ground(drop.x)-18;if(drop.y>dropGround){drop.y=dropGround;drop.vy*=-.35;if(drop.type==='larva'){if(state.beetles.filter(b=>b.alive).length<24){state.beetles=[...state.beetles.slice(0,18),...state.beetles.slice(18).filter(e=>e.alive)];const larva=makeBeetle(drop.x,'larva',Math.max(8420,drop.x-180),Math.min(9360,drop.x+180));state.beetles.push(larva);state.totalBeetles++}drop.life=0}}drop.life-=dt;if(overlap(p,{x:drop.x-15,y:drop.y-15,w:30,h:30})){if((drop.type==="hazard"||drop.type==="larva")){hurt(drop.x);drop.life=0}else{if(drop.type==="heart"){if(QuestSurvival.enabled()){if(QuestSurvival.recover("trail-heart:"+Math.floor(drop.x/1000)))QuestSurvival.commit()}else state.health=Math.min(state.maxHealth,state.health+1);}else state.score+=250;floater(drop.type==="heart"?"+1 HEART":"RAINBOW ENERGY +250",drop.x,drop.y-20,"combo");drop.life=0;syncHud()}}}state.drops=state.drops.filter(drop=>drop.life>0);
if(p.x>3400&&state.checkpoint<3300)reachCheckpoint(3360,"Eagle Creek");if(p.x>6900&&state.checkpoint<6800)reachCheckpoint(6820,"Granite Overlook");
for(let index=0;index<zoneMilestones.length;index++){const zone=zoneMilestones[index];if(p.x>=zone.x&&state.lastZone<index){state.lastZone=index;objective(zone.t,zone.m);floater(zone.t.toUpperCase(),p.x,p.y-55,"combo")}}
if(p.x>9480&&!state.portal){if(state.bossDefeated)finish();else{p.x=9400;objective("The Alaska portal is sealed","Defeat the Pine Beetle Queen.")}}if(state.portal&&p.x>9680){
  state.complete=true;
  showVictory();
  QuestAudio.effect('portal');
  if(!save()||!QuestJourney.complete('tahoe'))$('travelStatus').textContent='Progress could not be saved. Continue will retry saving before travel.';
}
state.trail.push({x:p.x,y:p.y});if(state.trail.length>70)state.trail.shift();const rigsbyTarget=state.trail[Math.max(0,state.trail.length-20)]||{x:p.x-100,y:p.y},zoeyTarget=state.trail[Math.max(0,state.trail.length-42)]||{x:p.x-175,y:p.y};state.rigsby.x+=(rigsbyTarget.x-state.rigsby.x)*.12;state.rigsby.y+=(ground(state.rigsby.x)-state.rigsby.h-state.rigsby.y)*.22;state.rigsby.frame+=Math.abs(state.rigsby.x-rigsbyTarget.x)*.03;state.zoey.x+=(zoeyTarget.x-state.zoey.x)*.09;state.zoey.y+=(ground(state.zoey.x)-state.zoey.h-state.zoey.y)*.2;
state.camera=QuestRuntime.followCamera(state.camera,p,W,WORLD);state.shake=Math.max(0,state.shake-dt*.028);state.flash=Math.max(0,state.flash-dt*.0025);ui.trail.style.width=Math.min(100,p.x/(WORLD-250)*100)+"%";ui.altitude.textContent=p.x<1050?"Emerald Shore":p.x<2600?"Whispering Pines":p.x<4050?"Eagle Creek":p.x<5300?"Fallen Timber":p.x<6850?"Crystal Cave":p.x<8200?"Granite Crown":"Infested Summit";
for(const e of state.scatter){e.x+=e.vx;e.y+=e.vy;e.life--}state.scatter=state.scatter.filter(e=>e.life>0);
for(const particle of state.particles){particle.x+=particle.vx;particle.y+=particle.vy;particle.vy+=.13;particle.life--}state.particles=state.particles.filter(particle=>particle.life>0);for(const floating of state.floaters){floating.y-=.55;floating.life--}state.floaters=state.floaters.filter(floating=>floating.life>0);syncBloomPresentation();
}
function drawPets(){const facing=state.player.face||1;const target=state.player.x-128*facing,moving=Math.abs(state.rigsby.x-target)>8,flip=target<state.rigsby.x;const dogImage=imgs[`rigsby_${moving?"walk":"idle"}`];if(!window.QuestCore.safeSprite(ctx,dogImage,state.rigsby.x-state.camera-10,state.rigsby.y-28,Math.floor(state.time/(moving?90:150)),128,96,78,58,flip))window.QuestCore.drawBeagle(ctx,state.rigsby.x-state.camera,state.rigsby.y,state.time,"rigsby",flip);window.QuestCore.drawBeagle(ctx,state.zoey.x-state.camera,state.zoey.y,state.time,"zoey",state.zoey.x>state.player.x)}
function drawPlayer(){if(!castReady)return {drawn:"waiting",animation:"idle"};return window.QuestCore.drawDude(ctx,{images:imgs,dudeIndex:state.dude,player:{...state.player,inv:state.inv},time:state.time,cameraX:state.camera,groundY:ground(state.player.x)})}
function drawEmergencyPlayer(){return false}
function drawPineBeetleQueen(){drawBloom();if(!state.bossStarted||!state.boss.alive)return;if(QuestMasterArt.draw(ctx,'pine-queen',state.boss.x-state.camera,state.boss.y+state.boss.h,state.time,218,{grounded:state.boss.phase===1,flash:state.boss.flash>0,flip:state.player.x<state.boss.x,pose:state.boss.flash>0?'hurt':state.time<(state.boss.transformUntil||0)?'transform':state.boss.windup>0?'prepare':state.time<(state.boss.animUntil||0)?'attack':null})){if(state.boss.windup>0)QuestMasterArt.warning(ctx,state.boss.x-state.camera,state.boss.y-32);return;}const b=state.boss,x=b.x-state.camera,y=b.y,phase=b.phase,aura=phase===3?"#b653ff":phase===2?"#ff4fb8":"#ff486f";ctx.save();ctx.translate(x,y);if(b.windup>0){ctx.fillStyle="#f8e858";ctx.fillRect(-4,-48,8,20);ctx.fillRect(-4,-20,8,4)}if(b.flash>0&&Math.floor(b.flash/40)%2===0)ctx.globalAlpha=.38;ctx.fillStyle="rgba(0,0,0,.3)";ctx.beginPath();ctx.ellipse(0,b.h+15,125,20,0,0,Math.PI*2);ctx.fill();ctx.shadowColor=aura;ctx.shadowBlur=0;
if(phase>=2){const flap=Math.sin(state.time*.025)*.14;ctx.fillStyle="rgba(216,244,255,.72)";ctx.strokeStyle="rgba(255,255,255,.82)";ctx.lineWidth=4;for(const side of [-1,1]){ctx.save();ctx.rotate(side*flap);ctx.beginPath();ctx.ellipse(side*82,50,76,30,side*.45,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.restore()}}
ctx.strokeStyle="#211018";ctx.lineWidth=11;ctx.lineCap="round";for(const side of [-1,1])for(let leg=0;leg<3;leg++){const y0=65+leg*22,reach=105+leg*12;ctx.beginPath();ctx.moveTo(side*45,y0);ctx.lineTo(side*reach,y0+24);ctx.lineTo(side*(reach+32),y0+5);ctx.stroke();ctx.strokeStyle=leg===1?aura:"#211018";ctx.lineWidth=4;ctx.stroke();ctx.strokeStyle="#211018";ctx.lineWidth=11}
const abdomen=ctx.createLinearGradient(-90,20,95,130);abdomen.addColorStop(0,"#2a111a");abdomen.addColorStop(.45,phase===3?"#692c80":"#8d2c43");abdomen.addColorStop(1,"#32131d");ctx.fillStyle=abdomen;ctx.beginPath();ctx.ellipse(15,78,92,70,0,0,Math.PI*2);ctx.fill();ctx.strokeStyle=phase===3?"#ba75d2":"#e5707f";ctx.lineWidth=5;for(let segment=-2;segment<=2;segment++){ctx.beginPath();ctx.moveTo(segment*22+8,20);ctx.quadraticCurveTo(segment*18+12,76,segment*22+8,132);ctx.stroke()}
ctx.fillStyle="#32131d";ctx.beginPath();ctx.ellipse(-77,53,44,39,-.1,0,Math.PI*2);ctx.fill();ctx.fillStyle="#211018";ctx.beginPath();ctx.moveTo(-109,61);ctx.lineTo(-137,76);ctx.lineTo(-112,48);ctx.closePath();ctx.fill();ctx.beginPath();ctx.moveTo(-100,70);ctx.lineTo(-128,91);ctx.lineTo(-105,56);ctx.closePath();ctx.fill();ctx.strokeStyle="#2a1117";ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(-103,35);ctx.quadraticCurveTo(-145,0,-163,15);ctx.moveTo(-92,20);ctx.quadraticCurveTo(-115,-21,-141,-22);ctx.stroke();ctx.fillStyle="#ff5a79";ctx.shadowColor="#ff5a79";ctx.shadowBlur=0;ctx.beginPath();ctx.arc(-92,44,9,0,Math.PI*2);ctx.arc(-65,44,9,0,Math.PI*2);ctx.fill();ctx.fillStyle="#fff4a8";ctx.beginPath();ctx.arc(-92,42,3,0,Math.PI*2);ctx.arc(-65,42,3,0,Math.PI*2);ctx.fill();
ctx.fillStyle="#ffe05f";ctx.shadowColor="#ffe05f";ctx.shadowBlur=0;ctx.beginPath();ctx.moveTo(-45,2);ctx.lineTo(-25,-45);ctx.lineTo(0,-10);ctx.lineTo(23,-55);ctx.lineTo(43,-6);ctx.lineTo(68,-38);ctx.lineTo(78,8);ctx.closePath();ctx.fill();ctx.strokeStyle="#b36a17";ctx.lineWidth=4;ctx.stroke();ctx.shadowBlur=0;ctx.fillStyle="#fff";ctx.font="1000 15px system-ui";ctx.textAlign="center";ctx.strokeStyle="rgba(20,8,20,.85)";ctx.lineWidth=5;ctx.strokeText(`PINE BEETLE QUEEN • PHASE ${phase}`,0,-78);ctx.fillText(`PINE BEETLE QUEEN • PHASE ${phase}`,0,-78);ctx.restore()}
function drawBeetle(b){if(!b.alive||b.x<state.camera-150||b.x>state.camera+W+150)return;if(QuestMasterArt.draw(ctx,b.type==='larva'?'larva':b.type==='flyer'?'flying-beetle':'pine-beetle',b.x-state.camera,b.y+b.h,state.time,68,{grounded:b.type!=='flyer',flash:b.flash>0,flip:b.v<0,pose:b.flash>0?'hurt':b.chargeWindup>0&&b.chargeWindup<250?'prepare':b.alert>.55?'attack':null})){if(b.chargeWindup>0&&b.chargeWindup<250)QuestMasterArt.warning(ctx,b.x-state.camera,b.y-48);return;}const x=b.x-state.camera,y=b.y;if(b.type==='larva'){ctx.save();if(b.flash>0)ctx.globalAlpha=.5;for(let i=0;i<5;i++){ctx.fillStyle=i%2?'#cde69b':'#a0ba72';ctx.fillRect(x-25+i*10,y+Math.round(Math.sin(state.time*.015+i)*3),12,22)}ctx.fillStyle='#51364b';ctx.fillRect(x+17,y+4,4,4);ctx.fillRect(x+22,y+4,4,4);ctx.restore();return}ctx.save();ctx.translate(x,y);if(b.chargeWindup>0&&b.chargeWindup<250){ctx.fillStyle="#f8e858";ctx.fillRect(-4,-48,8,20);ctx.fillRect(-4,-20,8,4)}if(b.flash>0&&Math.floor(b.flash/45)%2===0)ctx.globalAlpha=.35;const armored=b.type==="armored",fly=b.type==="flyer";if(fly){ctx.fillStyle="rgba(230,248,255,.68)";ctx.beginPath();ctx.ellipse(-18,-2,16,9,-.45,0,Math.PI*2);ctx.ellipse(18,-2,16,9,.45,0,Math.PI*2);ctx.fill()}ctx.strokeStyle="#26120e";ctx.lineWidth=4;for(const side of [-1,1])for(let i=-1;i<=1;i++){ctx.beginPath();ctx.moveTo(side*10,8+i*7);ctx.lineTo(side*(24+i*2),i*12+4);ctx.stroke()}ctx.strokeStyle="#3b1b14";ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(-9,-6);ctx.quadraticCurveTo(-20,-20,-28,-18);ctx.moveTo(9,-6);ctx.quadraticCurveTo(20,-20,28,-18);ctx.stroke();ctx.fillStyle=armored?"#263f4a":"#3f140f";ctx.beginPath();ctx.ellipse(0,10,armored?29:24,armored?18:16,0,0,Math.PI*2);ctx.fill();ctx.fillStyle=armored?"#527283":"#9b3f22";ctx.beginPath();ctx.ellipse(3,9,armored?22:18,armored?14:12,0,0,Math.PI*2);ctx.fill();ctx.strokeStyle=armored?"#9fc4cf":"#5f2116";ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(2,-3);ctx.lineTo(2,22);ctx.stroke();ctx.fillStyle="#29100d";ctx.beginPath();ctx.arc(-21,7,9,0,Math.PI*2);ctx.fill();ctx.fillStyle="#ffcf5a";ctx.beginPath();ctx.arc(-24,5,2.4,0,Math.PI*2);ctx.fill();ctx.restore()}
function draw(){ctx.clearRect(0,0,W,H);const sx=(Math.random()-.5)*state.shake,sy=(Math.random()-.5)*state.shake;ctx.save();ctx.translate(sx,sy);if(!QuestMasterArt.status().loaded){ctx.fillStyle="#48a8d8";ctx.fillRect(-10,-10,W+20,H+20);if(state.weather==="clouds"){ctx.fillStyle="rgba(80,105,125,.18)";ctx.fillRect(-10,-10,W+20,H+20)}else if(state.weather==="rain"){ctx.fillStyle="rgba(35,55,80,.30)";ctx.fillRect(-10,-10,W+20,H+20)}else if(state.weather==="storm"){ctx.fillStyle="rgba(18,25,48,.48)";ctx.fillRect(-10,-10,W+20,H+20)}else if(state.weather==="rainbow"){const rg=ctx.createLinearGradient(0,0,W,0);["#ff5b7f","#ffbd59","#fff06a","#6df59d","#65d8ff","#b486ff"].forEach((c,i)=>rg.addColorStop(i/5,c));ctx.globalAlpha=.12;ctx.fillStyle=rg;ctx.fillRect(0,0,W,H);ctx.globalAlpha=1}ctx.fillStyle="#fff3ad";ctx.beginPath();ctx.arc(1070,105,48,0,Math.PI*2);ctx.fill();if(state.weather==="rain"||state.weather==="storm"){ctx.strokeStyle=state.weather==="storm"?"rgba(210,235,255,.55)":"rgba(210,235,255,.35)";ctx.lineWidth=2;for(let i=0;i<65;i++){const rx=(i*97+state.time*.35)%W,ry=(i*53+state.time*.7)%H;ctx.beginPath();ctx.moveTo(rx,ry);ctx.lineTo(rx-8,ry+18);ctx.stroke()}}ctx.fillStyle="rgba(255,255,255,.5)";for(let i=0;i<7;i++){const x=(i*240-state.camera*.07+state.time*.018)%(W+300)-100;ctx.beginPath();ctx.ellipse(x,90+(i%3)*34,78,18,0,0,Math.PI*2);ctx.fill()}ctx.fillStyle="#4b7180";for(let i=0;i<10;i++){const x=i*230-state.camera*.12;ctx.beginPath();ctx.moveTo(x,390);ctx.lineTo(x+120,180+(i%3)*55);ctx.lineTo(x+260,390);ctx.fill()}ctx.fillStyle="#2eaccb";ctx.fillRect(0,365,W,205);for(let i=0;i<14;i++){const y=380+i*12,x=(i*117-state.camera*.28+state.time*.035)%(W+180)-90;ctx.strokeStyle="rgba(235,255,255,.28)";ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+45,y-4,x+95,y);ctx.stroke()}}if(state.bloomActive){QuestMasterArt.background(ctx,0,state.camera,W,H);ctx.save();ctx.globalAlpha=state.encounters.bloom.contamination/100;QuestMasterArt.background(ctx,1,state.camera,W,H);ctx.restore();}else QuestMasterArt.background(ctx,state.bossDefeated?(state.forestWaveStart==null||state.time-state.forestWaveStart>=1800?5:3):state.player.x<2600||state.player.x<3550&&state.encounters.bloom.complete?0:state.player.x<5300?2:3,state.camera,W,H);if(QuestMasterArt.status().loaded){if(state.weather==='clouds'||state.weather==='rain'||state.weather==='storm'){ctx.fillStyle=state.weather==='storm'?'rgba(18,25,48,.35)':'rgba(35,55,80,.18)';ctx.fillRect(0,0,W,H)}if(state.weather==='rain'||state.weather==='storm'){ctx.strokeStyle='rgba(210,235,255,.55)';ctx.lineWidth=2;for(let i=0;i<65;i++){const rx=(i*97+state.time*.35)%W,ry=(i*53+state.time*.7)%H;ctx.beginPath();ctx.moveTo(rx,ry);ctx.lineTo(rx-8,ry+18);ctx.stroke()}}}window.QuestTahoeArt?.scene(ctx,state,ground,visualTreeStyle,infestationAt);if(!window.QuestTahoeArt?.loaded())QuestMaterials.lakeRipples(ctx,state.camera,state.time,state.encounters.bloom.complete);QuestMaterials.atmosphere(ctx,'tahoe',state.camera,state.time,state.encounters.bloom.complete);if(!window.QuestTahoeArt?.ground(ctx,state,ground,infestationAt)){ctx.fillStyle="#d4be87";ctx.beginPath();ctx.moveTo(-state.camera,FLOOR);for(let x=0;x<=WORLD;x+=100)ctx.lineTo(x-state.camera,ground(x));ctx.lineTo(WORLD-state.camera,H);ctx.lineTo(-state.camera,H);ctx.fill();QuestMaterials.forestBank(ctx,state.camera,ground,H,0,WORLD);}
ctx.fillStyle="#3f704b";for(let i=0;i<sceneryTrees.length;i++){const tree=sceneryTrees[i],wx=tree.x,x=wx-state.camera,y=ground(wx),style=visualTreeStyle(wx,tree.rank),dead=style===1;if(x < -100 || x > W+100)continue;if(window.QuestTahoeArt?.sceneryTree(ctx,state,tree,i,style,ground))continue;if(QuestMasterArt.canopy(ctx,style,x,y,tree.height+(i%3)*9,state.time,i))continue;ctx.fillStyle=dead?"#75523c":"#254e3b";ctx.fillRect(x-5,y-120,10,120);for(let tier=0;tier<3;tier++){const top=y-145-(i%4)*13+tier*33;ctx.fillStyle=dead?"#75523c":["#37694d","#41805a","#50946a"][tier];ctx.beginPath();ctx.moveTo(x,top);ctx.lineTo(x-28-tier*7,top+66);ctx.lineTo(x+28+tier*7,top+66);ctx.fill();if(!dead){ctx.fillStyle="#72ad78";ctx.fillRect(x-2,top+12,4,8)}}}
if(!window.QuestTahoeArt?.loaded()){
for(let wx=Math.floor(state.camera/48)*48;wx<state.camera+W;wx+=48){const yy=ground(wx),xx=wx-state.camera;ctx.fillStyle='#a6a276';ctx.fillRect(xx,yy+9,20,3);ctx.fillStyle='#c5b68b';ctx.fillRect(xx+27,yy+24,9,4);ctx.fillStyle='#68775a';ctx.fillRect(xx+9,yy,8,3);}
// Waterfall, cave, bridge and overlook landmarks
const fallX=3420-state.camera;ctx.fillStyle="rgba(190,245,255,.72)";ctx.fillRect(fallX,205,72,ground(3420)-205);ctx.fillStyle="rgba(255,255,255,.6)";for(let j=0;j<5;j++)ctx.fillRect(fallX+8+j*13,215,5,ground(3420)-225);
const caveX=6220-state.camera,caveY=ground(6220);QuestMasterArt.prop(ctx,7,caveX-140,caveY,90);QuestMasterArt.prop(ctx,7,caveX+125,caveY,75);ctx.fillStyle="#273a43";ctx.beginPath();ctx.arc(caveX,caveY,130,Math.PI,0);ctx.fill();ctx.fillRect(caveX-130,caveY-10,260,30);ctx.fillStyle="#08151d";ctx.beginPath();ctx.arc(caveX,caveY,82,Math.PI,0);ctx.fill();
}
for(const plat of platforms){const x=plat.x-state.camera;if(x+plat.w < -100 || x > W+100)continue;
if(state.bloomActive&&plat.x>=2800&&plat.x<=3320){ctx.fillStyle='#112834';ctx.fillRect(x-3,plat.y-3,plat.w+6,plat.h+6);ctx.fillStyle='#f4ffe0';ctx.fillRect(x,plat.y-3,plat.w,3);}
if(window.QuestTahoeArt?.platform(ctx,state,plat,ground))continue;
QuestMaterials.slab(ctx,x,plat.y,plat.w,plat.h,plat.kind==='log'||plat.kind==='bridge'?'timber':'rock');
if(plat.kind==='bridge'){ctx.fillStyle='#382f29';for(let lx=16;lx<plat.w;lx+=32)ctx.fillRect(x+lx,plat.y+6,2,plat.h-9)}
}
for(const c of state.crystals){if(c.got)continue;const x=c.x-state.camera;ctx.save();ctx.translate(x,c.y+Math.round(Math.sin(state.time*.004)*2)*4);ctx.fillStyle="#79f2ff";ctx.shadowColor="#ff5ac8";ctx.shadowBlur=0;ctx.beginPath();ctx.moveTo(0,-18);ctx.lineTo(13,0);ctx.lineTo(0,20);ctx.lineTo(-13,0);ctx.closePath();ctx.fill();ctx.restore();ctx.shadowBlur=0;}
for(const m of state.discoveries){const i=state.discoveries.indexOf(m);if(state.mem[i])continue;const x=m.x-state.camera,y=ground(m.x)-62;ctx.fillStyle="#ffe783";ctx.shadowColor="#ffe783";ctx.shadowBlur=0;ctx.beginPath();ctx.arc(x,y,18+Math.sin(state.time*.006+i)*3,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;ctx.font="20px serif";ctx.textAlign="center";ctx.fillText("📸",x,y+7)}for(const n of nests){if(!n.alive)continue;const x=n.x-state.camera,y=n.y;ctx.save();ctx.translate(x,y);ctx.fillStyle="#44251d";ctx.beginPath();ctx.ellipse(0,-42,44,58,0,0,Math.PI*2);ctx.fill();ctx.fillStyle="#8e4a2f";for(let i=0;i<7;i++){ctx.beginPath();ctx.arc(Math.sin(i*2.1)*24,-70+(i%4)*18,7,0,Math.PI*2);ctx.fill()}ctx.fillStyle="#ffe56f";ctx.font="900 13px system-ui";ctx.textAlign="center";ctx.fillText(`NEST ${n.hp}/${n.maxHp}`,0,-112);ctx.restore()}for(const b of state.beetles)drawBeetle(b);for(const b of state.scatter)drawBeetle(b);
drawForest();QuestMasterArt.drawDefeats(ctx,state.time,state.camera);drawPineBeetleQueen();window.QuestCore.drawDanielCast(ctx,state.player,state.danielCast,state.camera);window.QuestCore.drawPositiveFields(ctx,state.positiveFields,state.time,state.camera);window.QuestCore.drawHeroShots(ctx,state.heroShots,state.time,state.camera);window.QuestCore.drawCookieBombs(ctx,state.cookieBombs,state.time,state.camera);for(const d of state.drops){if(d.bloom){drawBloomBubble(d);continue;}const x=d.x-state.camera;if(d.type==='larva'&&QuestMasterArt.draw(ctx,'larva',x,d.y+16,state.time,60,{pose:'attack',grounded:false}))continue;if(d.type==='larva'){for(let i=0;i<5;i++){ctx.fillStyle=i%2?'#cde69b':'#a0ba72';ctx.fillRect(x-25+i*10,d.y+Math.round(Math.sin(state.time*.015+i)*4),12,22)}continue}ctx.font="26px serif";ctx.textAlign="center";ctx.fillText(d.type==="heart"?"❤️":d.type==="hazard"?"🟣":"🌈",x,d.y+Math.sin(state.time*.01)*4)}for(const q of state.particles){ctx.globalAlpha=Math.max(0,q.life/55);ctx.fillStyle=q.kind==="dust"?"#dcc99d":q.kind==="leaves"?["#5b8f49","#d5a64e","#9b5c38"][Math.floor(q.rot*10)%3]:q.kind==="damage"?"#ff6a77":["#ff5ab7","#ffd95a","#55e0ff","#75ed9b","#a778ff"][Math.floor(q.rot*10)%5];ctx.save();ctx.translate(q.x-state.camera,q.y);ctx.rotate(q.rot);ctx.fillRect(-q.size/2,-q.size/2,q.size,q.size);ctx.restore()}ctx.globalAlpha=1;for(const f of state.floaters){ctx.globalAlpha=Math.max(0,f.life/35);ctx.fillStyle=f.kind==="warning"?"#ffe56f":"#fff";ctx.font="1000 20px system-ui";ctx.textAlign="center";ctx.strokeStyle="rgba(8,20,35,.8)";ctx.lineWidth=5;ctx.strokeText(f.text,f.x-state.camera,f.y);ctx.fillText(f.text,f.x-state.camera,f.y)}ctx.globalAlpha=1;
drawPets();drawPlayer();if(state.portal){const x=9690-state.camera,y=335,p=1+Math.sin(state.time*.008)*.08;ctx.save();ctx.translate(x,y);ctx.scale(p,p);ctx.strokeStyle="#ff58ba";ctx.lineWidth=16;ctx.beginPath();ctx.ellipse(0,0,58,82,0,0,Math.PI*2);ctx.stroke();ctx.strokeStyle="#5de4df";ctx.lineWidth=9;ctx.beginPath();ctx.ellipse(0,0,40,62,0,0,Math.PI*2);ctx.stroke();ctx.restore();ctx.fillStyle="#fff";ctx.font="900 16px system-ui";ctx.textAlign="center";ctx.fillText("ALASKA",x,y-105)}ctx.restore();if(state.flash>0){ctx.fillStyle=`rgba(255,255,255,${state.flash})`;ctx.fillRect(0,0,W,H)}if(!state.started){ctx.fillStyle="rgba(2,15,28,.25)";ctx.fillRect(0,0,W,H)}renderer.present()}
function setPaused(paused){
if(!state.started||state.complete)return;
state.paused=paused;ui.pause.classList.toggle("hidden",!paused);release();clock.reset();
if(paused)save();else canvas.focus({preventScroll:true});
}
const input=QuestRuntime.createInput({active:()=>state.started&&!state.paused&&!state.complete,
 screenActive:()=>state.started,canvas,buttons:[...document.querySelectorAll('[data-action]')],
 switchDude:setDude,pause:()=>setPaused(!state.paused)});
state.keys=input;
let motion={};
function release(){input.releaseAll()}
for(const event of ['blur','pagehide'])addEventListener(event,()=>setPaused(true));
document.addEventListener('visibilitychange',()=>{if(document.hidden)setPaused(true)});
setInterval(()=>{if(state.started&&!state.paused&&!state.complete)save()},20000);
function prepareCast(){
ui.begin.disabled=true;ui.begin.textContent="Loading characters…";
return Promise.all([window.QuestCore.preloadCastImages(imgs,15000),QuestMasterArt.ready,QuestTahoeArt.ready]).then(([report])=>{
castLoadReport=report;
const rendererReport=report.ready?window.QuestCore.verifyCastRenderer(imgs):{ready:false,results:[],failed:[]};
castReady=report.ready&&rendererReport.ready;
window.__TAHOE_CAST_LOAD__=report;
window.__TAHOE_CAST_RENDER_TEST__=rendererReport;
if(castReady){ui.begin.disabled=false;ui.begin.textContent=QuestRuntime.readSave(SAVE)?"Continue Tahoe":"Start Tahoe";objective("Enter Tahoe","Destroy four nests, clear the trail, and defeat the Queen.");}
else if(!report.ready){ui.begin.disabled=false;ui.begin.textContent="Retry loading characters";objective("Adventure 1 cast could not load","Check your connection, then tap Retry loading characters.");console.error("Locked cast preload failed",report);}
else{ui.begin.disabled=false;ui.begin.textContent="Retry loading characters";objective("Adventure 1 cast renderer failed",`Failed live render checks: ${rendererReport.failed.map(item=>`${item.dude} ${item.animation}`).join(", ")}.`);console.error("Locked cast renderer self-test failed",rendererReport);}
}).catch(error=>{castReady=false;ui.begin.disabled=true;ui.begin.textContent="Artwork unavailable";objective("Adventure artwork could not load","Reconnect and reload to finish downloading the artwork.");console.error(error.message)});
}
const castPreparation=prepareCast();
const bloomReplayButton=document.createElement('button');bloomReplayButton.id='bloomReplayBtn';bloomReplayButton.textContent='Replay Toxic Bloom';bloomReplayButton.onclick=startBloomReplay;ui.pause.appendChild(bloomReplayButton);
const bloomReturnButton=document.createElement('button');bloomReturnButton.id='bloomReturnBtn';bloomReturnButton.textContent='Return to saved adventure';bloomReturnButton.onclick=()=>returnBloomReplay(state.encounters.bloom.complete);ui.pause.appendChild(bloomReturnButton);
ui.begin.addEventListener("click",()=>{if(castReady)reset(false);else{Object.assign(imgs,QuestCore.loadCastImages());prepareCast()}});
QuestRuntime.bindPressButton(ui.switch,{active:()=>input.isPlaying(),press:()=>setDude(state.dude+1,false,true)});
QuestRuntime.bindPressButton(ui.pauseBtn,{active:()=>input.isPlaying(),press:()=>setPaused(true)});
ui.resume.addEventListener("click",()=>setPaused(false));
ui.restart.addEventListener("click",()=>reset(true));ui.replay.addEventListener("click",()=>reset(true));
QuestJourney.connect('tahoe',ui.continuePortal,{save:()=>state.complete&&save(),selected:()=>state.dude,status:$('travelStatus')});
QuestJourney.arrive('tahoe',{panel:ui.opening,ready:castPreparation.then(()=>castReady),start:dude=>reset(false,dude),save,pause:message=>{setPaused(true);$('tahoeSaveStatus').textContent=message}});
const clock=QuestRuntime.createLoop({active:()=>state.started&&!state.paused&&!state.complete,
 update,draw,onError:error=>{setPaused(true);window.__TAHOE_LAST_ERROR__={message:String(error),stack:error.stack};console.error(error);objective("Adventure paused","Reload to recover your last checkpoint.")}});
clock.start();
window.__QUEST_SESSION__={isActive:()=>state.started,save,pause:()=>setPaused(true),suspendViewport:()=>{
const paused=state.paused;state.paused=true;release();clock.reset();save();
return ()=>{release();clock.reset();state.paused=paused};
}};
QuestAudio.bind(()=>({track:state.bossDefeated?'victory':state.started?(state.bossStarted||state.bloomActive?'boss':'tahoe'):'title',paused:state.started&&state.paused}));
$('saveTahoe').onclick=()=>{const ok=save();$('tahoeSaveStatus').textContent=ok?'Checkpoint saved.':'Could not save — storage unavailable.';if(ok)QuestAudio.effect('save')};
window.__TAHOE_DEBUG__=Object.freeze({get state(){return state},get cast(){return dudes},firePower,setDude});
if(new URLSearchParams(location.search).has('qa'))window.__TAHOE_TEST__={update,draw,save,load,reset,hurt,hitBoss,damageNest,defeat,nests,clock,activeTargets,damageTarget,updateForest,saveTree,hitBloom,updateBloom,bloomSignal,syncBloomPresentation,startBloomReplay,returnBloomReplay,ground,sceneryTrees,infestationAt,visualTreeStyle};
window.__TAHOE_RELEASE__={version:RELEASE,name:"Visual Clarity & Alaska",coreVersion:window.QuestCore.VERSION,castLocked:window.QuestCore.validateCast(dudes),features:["exact Adventure 1 sprite asset preload","no fake character fallback","Adventure 1 animation timing","one locked cast across every adventure","Adventure 1 movement stats","Adventure 1 sprite sheets","Adventure 1 controls","Space fires power","DJ Soundwave parity","Heartfield Burst parity","Cookie Toss parity","Rigsby parity","Zoey parity","shoot-only combat","Pine Beetle Queen quality pass"]};
QuestSurvival.attach({world:'tahoe',state:()=>state,snapshot,now:()=>state.time,selectCharacter:setDude,canSelect:()=>input.isPlaying(),playing:()=>state.started&&!state.paused&&!state.complete,replaying:()=>Boolean(bloomReplay),blocked:()=>false,
 release:()=>{release();state.powerHeld=false;state.player.anim='idle';state.player.animUntil=0;},protect:()=>{state.inv=1100;state.player.anim='hurt';state.player.animUntil=state.time+430;},
 respawn:()=>{state.player.x=state.checkpoint;state.player.y=ground(state.checkpoint)-state.player.h;state.player.vx=state.player.vy=0;state.player.on=state.player.onGround=true;motion={};state.heroShots=[];state.cookieBombs=[];state.positiveFields=[];state.drops=[];},freeze:()=>setPaused(true),
 emit:(d,y)=>{const p=QuestCore.makePowerProjectile(d,{...state.player,y:state.player.y+y});if(p.kind==='cookieBomb')state.cookieBombs.push(p.entity);else state.heroShots.push(p.entity);},
 interrupt:()=>{const b=state.boss;if(b.windup>0&&(!b.transformUntil||b.transformUntil<state.time)){b.windup=0;b.attackTimer=Math.max(b.attackTimer,600);b.vx=0;}}
});

})();
