"use strict";

(function boot(){
  document.addEventListener('DOMContentLoaded',async()=>{
    const boot=document.getElementById('bootSequence'),enter=document.getElementById('enterQuest');
    const start=document.getElementById('startBtn'),resume=document.getElementById('continueBtn');
    const status=boot.querySelector('.bootStatus'),fill=boot.querySelector('.bootProgressFill');
    async function prepare(){
      start.disabled=resume.disabled=enter.disabled=true;status.textContent='LOADING YOUR ADVENTURE…';fill.style.width='35%';
      const report=await QuestCore.preloadCastImages(window.__questGame.images);
      try{await QuestMasterArt.ready;await QuestSoCalArt.ready;await Promise.all([...document.querySelectorAll('.questGameTitle img,.bootLogo img')].map(im=>im.decode()))}catch(error){report.ready=false;console.warn(error.message)}
      if(report.ready){
        fill.style.width='100%';status.textContent='ADVENTURE READY';start.disabled=resume.disabled=false;document.getElementById('ourStoryBtn').disabled=false;
        boot.classList.add('isHidden');boot.style.pointerEvents='none';setTimeout(()=>boot.style.display='none',550);
      }else{
        status.textContent='Some game artwork could not load. Check your connection and retry.';
        enter.disabled=false;enter.textContent='RETRY LOADING';enter.classList.add('isReady');enter.style.display='block';
      }
    }
    enter.onclick=()=>{window.__questGame.loadAssets();prepare()};
    await prepare();
  });
})();

window.addEventListener('error',e=>{
  console.error('3Dudes1Quest 1.0.9:',e.error||e.message);
  document.getElementById('bootSequence')?.classList.add('isHidden');
});

const W=1280,H=720,FLOOR=620,WORLD=9200;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const overlap=(a,b)=>a.x+a.w>b.x&&a.x<b.x+b.w&&a.y+a.h>b.y&&a.y<b.y+b.h;
const DUDES=window.QuestCore?.CAST;
if(!DUDES)throw new Error('QuestCore must load before Adventure 1');
const ZONES=[
  {id:'home',name:'HOME BASE',start:0,end:1450,color:'#ff9d78',objective:'Find Zoey',detail:'Follow Rigsby and recover the first Gay Card. Zoey has been taken by the Queen of Beige.'},
  {id:'hillcrest',name:'HILLCREST',start:1450,end:3300,color:'#ff4fb8',objective:'Restore Hillcrest',detail:'Collect two Gay Cards and activate the neighborhood Prism Beacon.'},
  {id:'pch',name:'PCH',start:3300,end:5000,color:'#3ce7d2',objective:'Race the PCH',detail:'Cross the coast, avoid Beige Bots, and restore the ocean beacon.'},
  {id:'hollywood',name:'HOLLYWOOD',start:5000,end:6600,color:'#ffe66d',objective:'Take Back Hollywood',detail:'Cross the studio district toward Los Angeles. The final Gay Card is on the downtown approach.'},
  {id:'la',name:'LOS ANGELES',start:6600,end:9200,color:'#8d5cff',objective:'Rescue Zoey',detail:'Restore the final beacon, defeat the Court of Supremes, and free Zoey from the HOA cage.'}
];


function createLivingTitleWorld(){
  const canvas=qs('titleWorldCanvas');
  if(!canvas)return {setHero(){}};
  const titleRenderer=QuestRetro.createRenderer(canvas),c=titleRenderer.ctx;
  const titleCast=QuestCore.loadCastImages();
  const heroImages=['will','daniel','caleb'].map(name=>titleCast[name+'_idle']);
  const rigsby=titleCast.rigsby_walk;
  const queen=new Image();queen.src='assets/sprites_hd/hoa_queen_idle.png';
  let selected=0,targetFocus=0,focus=0,last=performance.now(),running=true;
  const heroX=[300,485,670];
  const heroColors=['#ff4fb8','#8d5cff','#ff9a3c'];
  const particles=Array.from({length:34},(_,i)=>({x:(i*173)%1280,y:(i*97)%650,s:2+(i%4),v:.12+(i%5)*.025,h:i%6}));

  function sprite(im,x,y,frame,fw,fh,w,h,flip=false){
    if(!im.complete||!im.naturalWidth)return false;
    const frames=Math.max(1,Math.floor(im.naturalWidth/fw));
    frame%=frames;
    c.save();c.translate(x+(flip?w:0),y);c.scale(flip?-1:1,1);
    c.drawImage(im,frame*fw,0,fw,Math.min(fh,im.naturalHeight),0,0,w,h);c.restore();return true;
  }
  function palm(x,y,scale,sway){
    c.save();c.translate(x,y);c.scale(scale,scale);c.rotate(sway);
    c.strokeStyle='#6c4337';c.lineWidth=14;c.beginPath();c.moveTo(0,120);c.quadraticCurveTo(-12,30,0,-75);c.stroke();
    c.fillStyle='#1b7754';for(let i=0;i<8;i++){c.save();c.translate(0,-75);c.rotate(i*Math.PI/4+sway*2);c.beginPath();c.ellipse(0,-48,11,60,0,0,Math.PI*2);c.fill();c.restore()}c.restore();
  }
  function draw(t){
    if(!running)return;
    if(!qs('titleScreen').classList.contains('active')||window.QuestStory?.active){last=t;requestAnimationFrame(draw);return;}
    const dt=Math.min(32,t-last);last=t;focus+=(targetFocus-focus)*.045;
    const accent=heroColors[selected];
    c.clearRect(0,0,1280,720);
    const sky=c.createLinearGradient(0,0,0,720);sky.addColorStop(0,'#17113d');sky.addColorStop(.42,'#8d3f8f');sky.addColorStop(.73,'#ff8e79');sky.addColorStop(1,'#ffc178');c.fillStyle=sky;c.fillRect(0,0,1280,720);
    // Sun and moving clouds
    c.fillStyle='rgba(255,235,176,.85)';c.shadowColor='#ffe6a0';c.shadowBlur=0;c.beginPath();c.arc(1035,150,63,0,Math.PI*2);c.fill();c.shadowBlur=0;
    for(let i=0;i<5;i++){let x=((i*330+t*.012)%1750)-220;c.fillStyle='rgba(255,255,255,.24)';c.beginPath();c.ellipse(x,105+i*43,108,25,0,0,Math.PI*2);c.fill()}
    // Distant hills parallax
    c.fillStyle='#59345f';c.beginPath();c.moveTo(0,470);for(let x=0;x<=1280;x+=80)c.lineTo(x,390+Math.sin(x*.012+t*.00015)*38);c.lineTo(1280,720);c.lineTo(0,720);c.fill();
    // Skyline
    const skyline=[70,120,88,160,105,195,84,138,170,100,145,95,185,125];
    c.fillStyle='#241d45';skyline.forEach((h,i)=>{const x=i*100-(t*.008%100);c.fillRect(x,510-h,78,h+130);c.fillStyle='rgba(255,225,136,.38)';for(let yy=525-h;yy<500;yy+=28)c.fillRect(x+16,yy,12,7);c.fillStyle='#241d45'});
    // Ocean shimmer
    const ocean=c.createLinearGradient(0,510,0,720);ocean.addColorStop(0,'#147da1');ocean.addColorStop(1,'#16416f');c.fillStyle=ocean;c.fillRect(0,510,1280,210);
    c.strokeStyle='rgba(255,255,255,.42)';c.lineWidth=3;for(let i=0;i<8;i++){c.beginPath();for(let x=0;x<=1280;x+=30)c.lineTo(x,545+i*22+Math.sin(x*.018+t*.002+i)*5);c.stroke()}
    // Highway and moving traffic
    c.fillStyle='#28273d';c.fillRect(0,585,1280,135);c.strokeStyle='rgba(255,255,255,.5)';c.lineWidth=4;c.setLineDash([55,35]);c.beginPath();c.moveTo(0,655);c.lineTo(1280,655);c.stroke();c.setLineDash([]);
    const cars=['#ff4fb8','#3ce7d2','#ffe66d','#8d5cff','#f2f2f2'];for(let i=0;i<7;i++){const x=((i*260+t*(.06+i*.008))%1650)-160;c.fillStyle=cars[i%cars.length];c.beginPath();c.roundRect(x,615+(i%2)*53,92,27,9);c.fill()}
    // Foreground palms
    palm(85,500,1.06,Math.sin(t*.0013)*.015);palm(1180,515,.92,Math.sin(t*.0011+2)*.018);palm(1040,540,.58,Math.sin(t*.0015+1)*.022);
    // Birds
    c.strokeStyle='rgba(35,25,58,.7)';c.lineWidth=3;for(let i=0;i<4;i++){const x=((t*.035+i*280)%1500)-120,y=180+i*38;c.beginPath();c.arc(x,y,12,3.4,6);c.arc(x+24,y,12,3.3,5.9);c.stroke()}
    // Hero platform and selected spotlight
    const spotX=heroX[0]+(heroX[2]-heroX[0])*(focus/2);
    const glow=c.createRadialGradient(spotX,470,10,spotX,470,210);glow.addColorStop(0,accent+'77');glow.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=glow;c.fillRect(spotX-230,250,460,390);
    c.fillStyle='rgba(13,10,35,.72)';c.beginPath();c.roundRect(190,565,610,76,32);c.fill();
    // Three heroes, always equal in scene
    heroImages.forEach((im,i)=>{const is=i===selected,bob=Math.sin(t*.003+i)*3;const frame=Math.floor(t/170+i)%6;c.save();c.globalAlpha=is?1:.76;c.shadowColor=is?heroColors[i]:'transparent';c.shadowBlur=0;const scale=is?1.12:1;sprite(im,heroX[i]-81,405+bob-(is?15:0),frame,192,192,162*scale,162*scale,false);c.restore();c.fillStyle=is?'#fff':'rgba(255,255,255,.65)';c.font=`900 ${is?19:15}px system-ui`;c.textAlign='center';c.fillText(['WILL','DANIEL','CALEB'][i],heroX[i],600)});
    // Rigsby wanders between heroes
    const dogX=275+((Math.sin(t*.0007)+1)/2)*430;sprite(rigsby,dogX,525,Math.floor(t/105),128,96,82,61,Math.cos(t*.0007)<0);
    // Queen spying from rooftop
    c.fillStyle='#1b1833';c.fillRect(860,315,145,205);c.fillStyle='#2e274a';c.fillRect(840,300,185,28);sprite(queen,900,235,Math.floor(t/240),160,220,88,121,false);c.fillStyle='rgba(255,255,255,.82)';c.font='800 11px system-ui';c.textAlign='center';c.fillText('SUSPICIOUS HOA ACTIVITY',932,292);
    // Rainbow particles
    const rainbow=['#ff4b7d','#ff9a3c','#ffe66d','#49d17d','#3ce7d2','#8d5cff'];particles.forEach(p=>{p.y-=p.v*dt;if(p.y<-20){p.y=730;p.x=Math.random()*1280}p.x+=Math.sin(t*.001+p.y)*.08*dt;c.globalAlpha=.28+.25*Math.sin(t*.002+p.x);c.fillStyle=rainbow[p.h];c.beginPath();c.arc(p.x,p.y,p.s,0,Math.PI*2);c.fill()});c.globalAlpha=1;
    titleRenderer.present();
    requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);
  return {setHero(i){selected=Number(i)||0;targetFocus=selected},stop(){running=false}};
}

function createUI(){
  const screens={title:qs('titleScreen'),help:qs('helpScreen'),game:qs('gameScreen'),complete:qs('completeScreen'),portal:qs('portalScreen')};
  const refs={dude:qs('hudDude'),health:qs('hudHealth'),cards:qs('hudCards'),beacons:qs('hudBeacons'),triangle:qs('hudTriangle'),score:qs('hudScore'),routeFill:qs('routeProgressFill'),routeLabel:qs('routeLabel'),objectiveTitle:qs('objectiveTitle'),objectiveDetail:qs('objectiveDetail'),message:qs('message'),completeStats:qs('completeStats'),bossPhase:qs('bossPhase')};
  function show(name){Object.values(screens).forEach(s=>s.classList.remove('active'));screens[name].classList.add('active')}
  function flash(text,{protectFor=0,routine=false,channel="game"}={}){if(routine&&window.__questGame?.queenShowcase?.active)channel="queen";const now=performance.now();if(routine&&now<(flash.protectedUntil||0))return;if(protectFor)flash.protectedUntil=now+protectFor;refs.message.dataset.channel=channel;refs.message.textContent=text;refs.message.classList.add('show');clearTimeout(flash.t);flash.t=setTimeout(()=>refs.message.classList.remove('show'),Math.max(1800,protectFor))}
  function hud(game){for(const id of ['courtReplayBtn','courtReplayNote'])qs(id).hidden=Boolean(game.courtReplay)||!(game.encounters.pastMid||game.encounters.finalComplete||game.encounters.legacyAccess);qs('courtReturnBtn').hidden=!game.courtReplay;qs('queenReplayBtn').hidden=Boolean(game.courtReplay);const s=game.state,d=DUDES[s.dude],z=game.zone();refs.dude.textContent=d.name;QuestCast.setPortrait(qs("hudPortrait"),d.key);refs.health.textContent=s.health;refs.cards.textContent=s.cards;refs.beacons.textContent=s.beacons;refs.triangle.textContent=Math.floor(s.triangle);if(refs.score)refs.score.textContent=(s.score||0).toLocaleString();refs.routeFill.style.width=(game.player.x/(WORLD-100)*100)+'%';refs.routeLabel.textContent=z.name;refs.objectiveTitle.textContent=s.objective.title;refs.objectiveDetail.textContent=s.objective.detail;refs.bossPhase.classList.toggle('hidden',!game.boss.active&&!game.court?.active);if(game.court?.active){refs.bossPhase.textContent=`COURT OF SUPREMES · PHASE ${game.court.phase} · ${game.court.drain?'RIGHTS DRAIN':game.court.warning?'DRAIN WARNING':'POWERS READY'}`;refs.bossPhase.style.setProperty('--boss-health',`${game.enemies.filter(e=>e.type==='judge'&&e.alive).length/[1,3,9][game.court.phase-1]*100}%`);}if(game.boss.active){const hp=Math.max(0,game.boss.hp);refs.bossPhase.textContent=`QUEEN OF BEIGE  ${hp}/${game.boss.maxHp}`;refs.bossPhase.style.setProperty('--boss-health',`${hp/game.boss.maxHp*100}%`);refs.bossPhase.dataset.phase=String(game.boss.phase)}}
  return {show,flash,hud,refs,screens};
}
function qs(id){return document.getElementById(id)}
function createInput(switcher){
  const current=()=>window.__questGame;
  const screenActive=()=>qs('gameScreen')?.classList.contains('active');
  return QuestRuntime.createInput({
    active:()=>screenActive()&&current()?.running&&current()?.inputMode==='PLAYING'&&!current()?.state.paused,
    screenActive, canvas:qs('gameCanvas'), buttons:[...document.querySelectorAll('[data-action]')],
    switchDude:switcher, pause:()=>current()?.togglePause()
  });
}
class Adventure{
  constructor(canvas,ui,input,onComplete){
    this.canvas=canvas;this.renderer=QuestRetro.createRenderer(canvas);this.ctx=this.renderer.ctx;this.ui=ui;this.input=input;this.onComplete=onComplete;this.ctx.imageSmoothingEnabled=false;this.images={};
    this.clock=QuestRuntime.createLoop({
      active:()=>this.running&&!this.state.paused,
      update:(dt,time)=>this.update(1,time), draw:time=>{if(this.running)this.draw(time)},
      onError:error=>{console.error('Quest runtime error',error);this.pauseGameplay();this.ui.flash('Game paused after an error. Reload to recover your last save.');}
    });this.loadAssets();this.reset();window.__questGame=this;
  }
  load(key,src){const im=new Image();im.src=src;this.images[key]=im}
  loadAssets(){this.load('home','assets/environments/home_base_remastered.svg');Object.assign(this.images,QuestCore.loadCastImages())}
  reset(startingDude=0){
    this.queenShowcase?.reset();
    QuestMasterArt.clearDeaths();this.encounters=QuestEncounters.read('socal');
    this.state={health:4,cards:0,beacons:0,score:0,dude:clamp(startingDude,0,2),triangle:0,paused:false,bossDefeated:false,zoeyUnlocked:false,adventureComplete:false,objective:{title:ZONES[0].objective,detail:ZONES[0].detail}};
    QuestSurvival.bindState(this.state);
    this.player={x:150,y:FLOOR-72,w:44,h:72,vx:0,vy:0,onGround:true,facing:1,inv:0,anim:'idle',animUntil:0};this.camera=0;this.running=false;this.last=0;this.finished=false;this.zoneId='home';this.zoneIntro=this.clock.time+1300;this.jumpHeld=false;this.powerHeld=false;this.rigsby={x:265,y:FLOOR-42,w:56,h:40};
    this.cards=[650,1720,2600,3730,4630,7580].map((x,i)=>({x,y:FLOOR-100-(i%2)*95,w:38,h:52,taken:false}));
    this.beacons=[{x:3020,y:FLOOR-105,w:54,h:92,on:false},{x:4870,y:FLOOR-105,w:54,h:92,on:false},{x:6980,y:FLOOR-105,w:54,h:92,on:false}];
    this.platforms=[
      {x:1800,y:500,w:220,h:24},{x:2160,y:435,w:210,h:24},{x:2560,y:520,w:240,h:24},
      {x:3480,y:520,w:200,h:24},{x:3860,y:450,w:230,h:24},{x:4300,y:510,w:260,h:24},
      {x:5180,y:520,w:190,h:24},{x:5480,y:445,w:220,h:24},{x:5800,y:375,w:240,h:24},{x:6200,y:500,w:260,h:24},
      {x:7050,y:500,w:220,h:24},{x:7450,y:435,w:230,h:24}
    ];
    const hoaPositions=[1450,1750,2240,2580,2840,3310,3580,3890,4200,4740,5120,5400,5900,6220];
    this.enemies=hoaPositions.map((x,i)=>({
      x,y:FLOOR-54,w:52,h:54,vx:i%2?1.25:-1.25,min:x-110,max:x+110,
      alive:true,type:'hoa',hp:1,maxHp:1,cool:60+Math.random()*80
    }));
    const protestWave=[
      {x:6500,sign:['QUEER','IS A SIN'],shirt:'#66535f'},
      {x:6840,sign:['NO PRIDE','ALLOWED'],shirt:'#7a5e4f'},
      {x:7130,sign:['LOVE NEEDS','A PERMIT'],shirt:'#5e5a73'},
      {x:7420,sign:['KEEP CITY','HALL BEIGE'],shirt:'#6b6254'},
      {x:7660,sign:['FUN IS','ILLEGAL'],shirt:'#68536b'}
    ];
    protestWave.forEach((entry,i)=>this.enemies.push({
      ...entry,y:FLOOR-84,w:62,h:84,vx:i%2?.72:-.72,min:entry.x-90,max:entry.x+90,
      alive:true,type:'protester',hp:1,maxHp:1,signHp:1,signUp:true,cool:55+i*14
    }));
    this.enemies.push({
      x:7860,y:FLOOR-102,w:78,h:102,vx:-.62,min:7780,max:7920,alive:true,
      type:'leadProtester',hp:3,maxHp:3,signHp:2,signUp:true,cool:45,
      sign:['HATE SIGN','CAPTAIN'],shirt:'#8a405a'
    });
    // Keep legacy enemy indices intact so old saves retain their defeated enemies.
    [1900,3700,5700,7350].forEach((x,i)=>this.enemies.push({x,y:FLOOR-62,w:42,h:62,vx:i%2?1:-1,min:x-90,max:x+90,alive:true,type:'flamingLaw',hp:1,maxHp:1,cool:180+i*30,vy:0,jumpTimer:120+i*25}));
    this.enemies.filter(e=>e.type==='flamingLaw').forEach(e=>{const platform=this.platforms.find(p=>e.x>=p.x&&e.x+e.w<=p.x+p.w);e.floor=platform?.y||FLOOR;e.y=e.floor-e.h;if(platform){e.min=platform.x;e.max=platform.x+platform.w-e.w}});
    this.court={active:false,phase:1,drain:0,warning:0,timer:360};this.state.courtDefeated=false;this.state.courtVictoryRecorded=false;this.courtReplay=null;
    this.enemies.forEach((enemy,index)=>{enemy.id=`enemy-${index}`;enemy.hitFlash=0;enemy.stun=0;enemy.knock=0;enemy.status='';});
    this.boss={x:4500,y:FLOOR-150,w:120,h:150,hp:10,maxHp:10,active:false,alive:true,cool:0,dir:-1};
    this.portal={x:8840,y:FLOOR-170,w:150,h:165,open:false};this.particles=[];
    this.heroShots=[];this.enemyShots=[];this.cookieBombs=[];this.positiveFields=[];this.heartCombo=0;this.shake=0;
    this.defeatEchoes=[];this.hitNumbers=[];this.switchCombo={heroes:[this.state.dude],expires:0};
    this.comboPulse=0;this.danielCast=0;
    this.bossIntroShown=false;this.boss.phase=1;this.boss.summoned=false;
    this.zoneBanner={text:'HOME BASE',until:this.clock.time+1500};
    this.bossEntranceUntil=0;
    this.cameraTarget=0;
    this.cameraZoom=1;
    this.cameraZoomTarget=1;
    this.coyoteFrames=8;
    this.jumpBufferFrames=0;
    this.wasGrounded=true;
    this.landImpact=0;
    this.motionTrail=[];
    this.powerFlash=0;
    this.tauntCooldown=0;
    this.lastBossPhase=1;this.bossHitFlash=0;this.arenaPulse=0;this.protestWaveAnnounced=false;this.protestersDefeated=0;this.combatFlash=0;
    this.heroTheme=DUDES[this.state.dude].color;
    this.worldPulse=0;
    this.weatherMode=['sunny','softClouds','golden'][Math.floor(Math.random()*3)];
    this.ambientSparkles=[];
    this.lastRestorationLevel=0;
    this.finale={active:false,stage:0,timer:0,complete:false,portalReady:false};
    this.cityHallDamage=0;
    this.cityHallBreakBurst=0;
    this.cityHallDebris=[];
    this.cityHallDamageStage=0;
    this.cityHallRepair=0;
    this.cityHallDust=[];
    this.ultimateHeld=false;
    this.ultimateFlash=0;
    this.celebrationNPCs=[];
    this.zoey={x:8665,y:FLOOR-40,w:54,h:38,active:false,cooldown:0,heart:0};
    this.petDuoTimer=420+Math.random()*300;
    this.secretSites=[
      {x:1180,y:FLOOR-46,found:false,label:'Home Base Paw Print'},
      {x:2940,y:FLOOR-46,found:false,label:'Hillcrest Back Alley'},
      {x:4560,y:FLOOR-46,found:false,label:'PCH Lookout'},
      {x:6360,y:FLOOR-46,found:false,label:'Studio Backlot'},
      {x:7860,y:FLOOR-46,found:false,label:'City Hall Side Door'}
    ];
    this.secretsFound=0;
    this.switchBurst=0;
    this.switchFrom=0;
    this.photoMode=false;
    this.cinematicActiveUntil=0;
    this.bossDialogueStage=0;
    this.zoneSeen=new Set(['home']);
    this.inputMode='PLAYING';
    this.ui.hud(this);
    this.updatePowerButton();
    qs('triangleUltimateBtn')?.classList.add('hidden');
  }
  start(save,startingDude=0){
    this.clock.stop();
    this.input.releaseAll();
    this.motion={};
    this.reset(startingDude);
    if(save)this.applySave(save);
    this.running=true;
    this.last=this.clock.time;
    const dude=DUDES[this.state.dude];
    this.updatePowerButton();

    if(save){
      const resumedZone=this.zone();
      this.zoneId=resumedZone.id;
      this.zoneSeen=new Set(ZONES.filter(zone=>this.player.x>=zone.start).map(zone=>zone.id));
      this.zoneSeen.add('home');
      this.zoneBanner={text:`${resumedZone.name} — RESUMED`,until:this.clock.time+1250};
      this.ui.flash(`${dude.name} restored • ${resumedZone.name}`);
      if(resumedZone.id!=='la'){
        this.state.objective={title:resumedZone.objective,detail:resumedZone.detail};
      }else{
        this.updateObjective();
      }
    }else{
      this.ui.flash(`${dude.name} ready • ${dude.power}`);
      setTimeout(()=>this.showCinematicZone(ZONES[0],'THE QUEST BEGINS'),180);
    }

    QuestSurvival.enter();this.clock.start();
  }
  stop(){this.running=false;this.clock.stop();this.input.releaseAll();}
  zone(){return ZONES.find(z=>this.player.x>=z.start&&this.player.x<z.end)||ZONES.at(-1)}
  setZone(z){
    if(z.id===this.zoneId)return;
    this.zoneId=z.id;
    persistQuest('checkpoint');this.sound('checkpoint');
    this.zoneIntro=0;
    this.zoneBanner={text:z.name,until:this.clock.time+1500};
    this.state.objective={title:z.objective,detail:z.detail};
    this.ui.flash(`${z.name} • CHECKPOINT`);
    if(!this.zoneSeen.has(z.id)){
      this.zoneSeen.add(z.id);
      const subtitles={
        hillcrest:'RESTORE THE NEIGHBORHOOD',
        pch:'CHASE COLOR DOWN THE COAST',
        hollywood:'LIGHTS. CAMERA. RAINBOW.',
        la:'CITY HALL SHOWDOWN'
      };
      this.showCinematicZone(z,subtitles[z.id]||'THE QUEST CONTINUES');
    }
  }
  update(dt,t){
    if(QuestSurvival.enabled()&&(!QuestSurvival.live()||QuestSurvival.storageBlocked))return;
    if(this.finale.active){
      this.updateFinale(dt,t);
      this.updateParticles(dt);
    for(const d of this.cityHallDebris){d.x+=d.vx*dt;d.y+=d.vy*dt;d.vy+=.16*dt;d.r+=d.spin*dt;d.life-=dt}
    this.cityHallDebris=this.cityHallDebris.filter(d=>d.life>0);
    if(this.cityHallBreakBurst>0)this.cityHallBreakBurst-=dt;
      if(this.worldPulse>0)this.worldPulse-=dt;
      if(this.ultimateFlash>0)this.ultimateFlash-=dt;
      this.ui.hud(this);
      return;
    }
    if(!this.switchHintShown&&this.player.x>=220&&this.player.x<620){
      this.switchHintShown=true;
      const touch=document.documentElement.classList.contains('quest-touch');
      const key='3dudes1quest-switch-hint-'+(touch?'touch':'keyboard');
      let seen=false;
      try{seen=localStorage.getItem(key)==='1';if(!seen)localStorage.setItem(key,'1')}catch(_){}
      if(!seen)this.ui.flash(touch?'Tap a dude to switch.':'Press 1, 2 or 3 to switch.');
    }
    const d=DUDES[this.state.dude];
    const movement=QuestRuntime.movePlayer(this.player,this.input,d,{
      ground:()=>FLOOR,platforms:this.platforms,world:WORLD,
      jumpPressed:this.input.consume('jump'),motion:this.motion||(this.motion={})
    });
    if(movement.jumped){this.sound('jump');this.burst(this.player.x+22,this.player.y+this.player.h,'#ffe66d',16);}
    if(movement.landed&&movement.impact>5.5){
      this.sound('land');
      this.landImpact=clamp(movement.impact/14,0,1);
      this.shake=Math.max(this.shake,4+this.landImpact*7);
      this.burst(this.player.x+22,this.player.y+this.player.h,'#e9d7c1',18);
    }
    if(this.input.consume('power')){this.power(t);this.powerFlash=this.state.dude===1?0:12;}
    if(this.input.consume('ultimate'))this.useTriangleUltimate();
    QuestRuntime.capEffects(this.particles);

    if(Math.abs(this.player.vx)>3.5&&this.player.onGround&&Math.random()<.28*dt){
      this.particles.push({x:this.player.x+22-this.player.facing*16,y:this.player.y+this.player.h-5,vx:-this.player.vx*.25+(Math.random()-.5)*2,vy:-1-Math.random()*2,life:22+Math.random()*18,color:'rgba(255,255,255,.55)',s:2+Math.random()*3});
    }

    if(this.player.y>760){
      this.player.x=Math.max(100,this.zone().start+100);
      this.player.y=FLOOR-this.player.h;
      this.player.vx=this.player.vy=0;
    }

    const speedRatio=Math.abs(this.player.vx)/Math.max(1,d.speed);
    const lookAhead=this.player.facing*(56+speedRatio*38);
    this.cameraTarget=this.player.x-350+lookAhead;
    this.camera=QuestRuntime.followCamera(this.camera,this.player,W,WORLD);
    this.camera=clamp(this.camera,0,WORLD-W);
    this.cameraZoomTarget=1;
    this.cameraZoom+=(1-this.cameraZoom)*.18;

    const z=this.zone();
    this.setZone(z);
    this.updatePets(dt,t);

    this.collect();
    this.updateEnemies(dt);
    this.updateHeroShots(dt);
    this.updatePositiveFields(dt);
    this.updateEnemyShots(dt);
    this.updateCookieBombs(dt);
    this.updateBoss(dt,t);
    this.updateCityHallDamage();
    if(this.boss.active&&this.boss.alive){
      if(this.bossDialogueStage===0)this.showBossTaunt(1);
      else if(this.boss.hp<=7&&this.bossDialogueStage<2)this.showBossTaunt(2);
      else if(this.boss.hp<=3&&this.bossDialogueStage<3)this.showBossTaunt(3);
    }
    this.updateParticles(dt);

    if(this.player.inv>0)this.player.inv-=dt;
    if(this.shake>0)this.shake-=dt;
    if(this.landImpact>0)this.landImpact-=.055*dt;
    if(this.powerFlash>0)this.powerFlash-=dt;
    if(this.tauntCooldown>0)this.tauntCooldown-=dt;
    if(this.worldPulse>0)this.worldPulse-=dt;
    if(this.switchBurst>0)this.switchBurst-=dt;if(this.danielCast>0)this.danielCast-=dt;if(this.bossHitFlash>0)this.bossHitFlash-=dt;if(this.arenaPulse>0)this.arenaPulse-=dt;if(this.combatFlash>0)this.combatFlash-=dt;if(this.ultimateFlash>0)this.ultimateFlash-=dt;if(this.comboPulse>0)this.comboPulse-=dt;
    if(this.switchCombo.expires&&t>this.switchCombo.expires)this.switchCombo={heroes:[this.state.dude],expires:0};
    for(const echo of this.defeatEchoes){echo.life-=dt;echo.y+=echo.vy*dt;echo.vy+=.05*dt;echo.x+=echo.vx*dt;echo.spin+=echo.spinV*dt}
    this.defeatEchoes=this.defeatEchoes.filter(e=>e.life>0);
    for(const hit of this.hitNumbers){hit.life-=dt;hit.y-=.7*dt}
    this.hitNumbers=this.hitNumbers.filter(h=>h.life>0);

    const restoration=this.restorationLevel();
    if(restoration>.15&&Math.random()<restoration*.025*dt){
      this.ambientSparkles.push({
        x:this.camera+Math.random()*W,
        y:260+Math.random()*310,
        vy:-.15-Math.random()*.35,
        drift:(Math.random()-.5)*.4,
        life:70+Math.random()*80,
        s:1.5+Math.random()*2.8,
        color:['#ffe66d','#ff4fb8','#3ce7d2','#ffffff'][Math.floor(Math.random()*4)]
      });
    }
    for(const sparkle of this.ambientSparkles){
      sparkle.x+=sparkle.drift*dt;
      sparkle.y+=sparkle.vy*dt;
      sparkle.life-=dt;
    }
    this.ambientSparkles=this.ambientSparkles.filter(s=>s.life>0);

    this.queenShowcase?.update(t);
    this.updateObjective();
    this.state.triangle=clamp(this.state.triangle+.01*dt,0,100);
    qs('triangleUltimateBtn')?.classList.toggle('hidden',this.state.triangle<100||!this.boss.active||!this.boss.alive);
    this.ui.hud(this);
  }
  setInputMode(mode){
    this.inputMode=mode;
    if(mode!=='PLAYING')this.input.releaseAll?.();
  }

  pauseGameplay(){
    if(this.inputMode!=='PLAYING')return;
    this.state.paused=true;
    this.clock.reset();
    persistQuest('pause');
    this.setInputMode('PAUSED');this.ui.hud(this);
    qs('journal')?.classList.remove('hidden');
    this.input.releaseAll?.();
  }

  resumeGameplay(){
    qs('journal')?.classList.add('hidden');
    qs('dialogueBox')?.classList.add('hidden');
    if(this.photoMode||document.querySelector('.featureOverlay:not(.hidden)'))return;
    this.state.paused=false;
    this.clock.reset();
    this.setInputMode('PLAYING');
    this.input.releaseAll?.();
    this.input.focusCanvas?.();
  }

  showCinematicZone(zone,subtitle='THE QUEST CONTINUES'){
    const card=qs('cinematicZoneCard');
    if(!card)return;
    qs('cinematicZoneTitle').textContent=zone.name;
    qs('cinematicZoneSubtitle').textContent=subtitle;
    card.classList.remove('hidden');
    card.classList.remove('play');
    void card.offsetWidth;
    card.classList.add('play');
    this.cinematicActiveUntil=this.clock.time+2600;
    clearTimeout(this.zoneCardTimer);
    this.zoneCardTimer=setTimeout(()=>card.classList.add('hidden'),2550);
  }

  showPetMoment(title,text,icon='🐾'){
    const panel=qs('petMoment');
    if(!panel)return;
    qs('petMomentIcon').textContent=icon;
    qs('petMomentTitle').textContent=title;
    qs('petMomentText').textContent=text;
    panel.classList.remove('hidden');
    panel.classList.remove('show');
    void panel.offsetWidth;
    panel.classList.add('show');
    clearTimeout(this.petMomentTimer);
    this.petMomentTimer=setTimeout(()=>panel.classList.add('hidden'),2600);
  }

  findNearbySecret(){
    const site=this.secretSites.find(s=>!s.found&&Math.abs(this.rigsby.x-s.x)<105);
    if(!site)return;
    site.found=true;
    this.secretsFound++;this.sound('secret');persistQuest('secret');
    this.state.triangle=clamp(this.state.triangle+8,0,100);this.state.score+=100;
    this.burst(site.x,site.y-18,'#ffe66d',46);
    this.burst(site.x,site.y-18,'#3ce7d2',28);
    this.showPetMoment('Rigsby found a secret!',site.label,'🐶');
    showAchievement(`Secret ${this.secretsFound}/5 discovered`,'🐾');
    this.haptic([22,25,36]);
  }

  updatePets(dt,t){
    // During the rescue cinematic, updateFinale owns both dogs so they cannot duplicate or snap.
    if(this.finale.active)return;

    const facing=this.player.facing||1;
    const rigsbyTarget=this.state.zoeyUnlocked
      ? this.player.x-128*facing
      : this.player.x+118*facing;
    const zoeyTarget=this.player.x-72*facing;

    this.rigsby.x+=(clamp(rigsbyTarget,120,WORLD-90)-this.rigsby.x)*.09*dt;
    this.rigsby.y=FLOOR-43;
    this.findNearbySecret();

    if(!this.state.zoeyUnlocked){
      this.zoey.active=false;
      this.zoey.x=8665;
      this.zoey.y=FLOOR-40;
      return;
    }

    if(this.zoey.cooldown>0)this.zoey.cooldown-=dt;
    if(this.zoey.heart>0)this.zoey.heart-=dt;

    // Zoey's Guardian Heart is earned only after she is rescued.
    if(this.state.health<=1&&this.zoey.cooldown<=0){
      this.zoey.active=true;
      this.zoey.x=this.player.x-120*facing;
      this.zoey.cooldown=1200;
      this.zoey.heart=150;
      this.state.health=clamp(this.state.health+1,0,4);
      this.state.triangle=clamp(this.state.triangle+18,0,100);
      this.player.inv=Math.max(this.player.inv,140);
      this.burst(this.player.x+22,this.player.y+24,'#ff8db8',52);
      this.showPetMoment('Zoey to the rescue!','Guardian Heart restored one health and protected the trio.','❤️');
      showAchievement('Zoey’s Guardian Heart','🐶');
      this.haptic([35,30,65]);
    }

    this.zoey.active=true;
    this.zoey.x+=(clamp(zoeyTarget,120,WORLD-90)-this.zoey.x)*.12*dt;
    this.zoey.y=FLOOR-40;

    // Rare post-rescue moment where both dogs scout together.
    this.petDuoTimer-=dt;
    if(this.petDuoTimer<=0){
      this.petDuoTimer=520+Math.random()*420;
      this.zoey.heart=105;
      this.showPetMoment('The beagles are on the move!','Rigsby and Zoey are scouting ahead together.','🐾');
    }
  }

  showBossTaunt(stage){
    if(stage<=this.bossDialogueStage)return;
    this.bossDialogueStage=stage;
    const lines={
      1:['QUEEN OF BEIGE','Your little dog is staying in my HOA-approved cage.'],
      2:['QUEEN OF BEIGE','Why must everything be so colorful?'],
      3:['QUEEN OF BEIGE','You cannot defeat the HOA—or free that beagle!']
    };
    const data=lines[stage];
    if(!data)return;
    const panel=qs('bossTaunt');
    qs('bossTauntName').textContent=data[0];
    qs('bossTauntText').textContent=data[1];
    panel.classList.remove('hidden','show');
    void panel.offsetWidth;
    panel.classList.add('show');
    clearTimeout(this.bossTauntTimer);
    this.bossTauntTimer=setTimeout(()=>panel.classList.add('hidden'),2300);
    this.shake=Math.max(this.shake,stage===3?11:6);
    // Intentionally never pauses, changes focus, or changes input mode.
  }

  showBossDialogue(stage){
    // Backward-safe alias. Boss dialogue is now always non-blocking.
    this.showBossTaunt(stage);
  }

  togglePhotoMode(force=null){
    this.photoMode=force===null?!this.photoMode:Boolean(force);
    qs('photoMode')?.classList.toggle('hidden',!this.photoMode);
    document.body.classList.toggle('photoModeActive',this.photoMode);
    this.state.paused=this.photoMode;
    this.setInputMode(this.photoMode?'PHOTO_MODE':'PLAYING');
    if(!this.photoMode)this.input.focusCanvas?.();
  }

  restorationLevel(){
    const beaconProgress=this.state.beacons/3;
    const cardProgress=this.state.cards/6;
    const bossBonus=this.state.bossDefeated?0.25:0;
    return clamp(beaconProgress*.68+cardProgress*.17+bossBonus,0,1);
  }

  haptic(pattern){
    try{
      if(navigator.vibrate)navigator.vibrate(pattern);
    }catch(_){}
  }

  restorationBurst(x,y){
    this.worldPulse=30;
    this.shake=Math.max(this.shake,7);
    this.burst(x,y,'#3ce7d2',72);
    this.burst(x,y,'#ffe66d',48);
    this.burst(x,y,'#ff4fb8',36);
    this.haptic([28,35,42]);
  }

  enemyDefeated(e,color='#ff4fb8'){
    this.shake=Math.max(this.shake,8);
    this.burst(e.x+26,e.y+25,color,48);
    this.burst(e.x+26,e.y+25,'#ffe66d',22);
    for(let i=0;i<7;i++){
      this.particles.push({
        x:e.x+26+(Math.random()-.5)*18,
        y:e.y+24+(Math.random()-.5)*14,
        vx:(Math.random()-.5)*7,
        vy:-3-Math.random()*6,
        life:38+Math.random()*28,
        color:i%2?'#f3eadc':'#ff4fb8',
        s:3+Math.random()*5,
        paper:i%2===0
      });
    }
    this.haptic(18);
  }

  collect(){
    for(const c of this.cards){
      if(!c.taken&&overlap(this.player,c)){
        c.taken=true;this.sound('card');
        this.state.cards++;QuestSurvival.objective('card:'+this.cards.indexOf(c));this.state.score+=500;
        this.state.triangle=clamp(this.state.triangle+12,0,100);
        this.worldPulse=14;
        this.shake=Math.max(this.shake,4);
        this.burst(c.x,c.y,'#ffe66d',44);
        this.burst(c.x,c.y,'#ff4fb8',24);
        this.haptic([18,18,28]);
        showCollect(`🌈 Gay Card ${this.state.cards}/6`);persistQuest('card');
      }
    }
    for(const b of this.beacons){
      if(!b.on&&overlap(this.player,b)){
        b.on=true;this.sound('beacon');
        this.state.beacons++;QuestSurvival.objective('beacon:'+this.beacons.indexOf(b));this.state.score+=1000;
        this.state.triangle=clamp(this.state.triangle+18,0,100);
        this.restorationBurst(b.x+27,b.y+46);
        showAchievement(`Color restored ${this.state.beacons}/3`,'🔺');persistQuest('beacon');
        this.zoneBanner={text:['HILLCREST BLOOMS','THE COAST SHINES','LOS ANGELES RESTORED'][this.state.beacons-1]||'COLOR RESTORED',until:this.clock.time+1900};
      }
    }
  }
  updateEnemies(dt){
    for(const e of this.enemies){
      if(!e.alive)continue;
      if(e.hitFlash>0)e.hitFlash-=dt;
      if(e.stun>0)e.stun-=dt;
      if(e.heartHeld>0){e.heartHeld-=dt;e.vx*=Math.pow(.82,dt);e.status='HEARTFIELD'}
      else if(e.status==='HEARTFIELD')e.status='';
      if(Math.abs(e.knock||0)>.08){e.x+=e.knock*dt;e.knock*=Math.pow(.72,dt)}
      if(e.stun<=0)e.x+=e.vx*dt;
      if(e.x<e.min||e.x>e.max)e.vx*=-1;

      if(e.type==='flamingLaw'||e.type==='judge'){
        e.cool-=dt;const near=Math.abs(this.player.x-e.x)<550;
        if(near&&e.cool<=30&&e.cool>0&&!e.warned){e.warned=true;this.sound('warning')}
        if(near&&e.cool<=0){e.animUntil=this.clock.time+250;e.warned=false;e.cool=e.type==='judge'?180+(e.pattern||0)*35:240;const direction=this.player.x<e.x?-1:1;this.enemyShots.push({x:e.x,y:e.y+28,w:24,h:20,vx:direction*(e.type==='judge'?4:3),vy:0,life:150,type:'flamingScroll'})}
        if(e.type==='flamingLaw'){if(--e.jumpTimer<=0){e.vy=-5;e.jumpTimer=170}e.vy+=.28*dt;e.y=Math.min(e.floor-e.h,e.y+e.vy*dt);if(e.y>=e.floor-e.h)e.vy=0}
      }
      if((e.type==='protester' ||e.type==='leadProtester')&&e.stun<=0){
        e.cool=(e.cool??70)-dt;
        const distance=Math.abs(this.player.x-e.x);
        if(distance<520&&e.cool<=20&&e.cool>0&&!e.warned){e.warned=true;this.sound('warning')}
        if(distance<520&&e.cool<=0){
          e.animUntil=this.clock.time+300;e.warned=false;
          e.cool=e.type==='leadProtester'?48:90+Math.random()*45;
          const direction=this.player.x<e.x?-1:1;
          this.enemyShots.push({
            x:e.x+(direction<0?-10:e.w),y:e.y+26,w:44,h:26,
            vx:direction*(e.type==='leadProtester'?7.1:5.6),
            vy:-1.2+Math.random()*2.4,life:150,type:'pamphlet',
            label:e.sign?.[0]||'NO PRIDE'
          });
        }
      }

      if(overlap(this.player,e)&&this.player.inv<=0)this.hurt(e.x);
    }

    if(this.player.x>6250&&!this.protestWaveAnnounced){
      this.protestWaveAnnounced=true;
      this.zoneBanner={text:'HATE-SIGN BLOCKADE',until:this.clock.time+1900};
      this.showCombatStatus('PROTEST WAVE','Break their signs, then clear the path.','🪧');
    }
  }
  showCombatStatus(title,text,icon='⚡'){
    const panel=qs('combatStatus');
    if(!panel)return;
    panel.innerHTML=`<span>${icon}</span><div><b>${title}</b><small>${text}</small></div>`;
    panel.classList.remove('hidden','show');
    void panel.offsetWidth;
    panel.classList.add('show');
    clearTimeout(this.combatStatusTimer);
    this.combatStatusTimer=setTimeout(()=>panel.classList.add('hidden'),2500);
  }

  damageEnemy(e,amount=1,source='rainbow'){
    if(!e||!e.alive)return false;
    const survivalHP=(e.hp??1)+(e.signUp?(e.signHp??1):0);
    this.sound('hit');let remaining=amount;
    e.hitFlash=12;e.stun=Math.max(e.stun||0,source==='heart'?20:8);
    const sourceColor=source==='cookie'?'#ff9a3c':source==='heart'?'#3ce7d2':'#ff4fb8';

    if(e.signUp){
      e.signHp=(e.signHp??1)-remaining;
      if(e.signHp<=0){
        remaining=Math.max(0,-e.signHp);
        e.signUp=false;e.knock=(this.player.x<e.x?1:-1)*2.8;
        this.shake=Math.max(this.shake,7);this.combatFlash=15;
        this.burst(e.x+e.w/2,e.y-15,'#ffe66d',42);
        for(let i=0;i<12;i++)this.particles.push({
          x:e.x+e.w/2+(Math.random()-.5)*40,y:e.y-12+(Math.random()-.5)*25,
          vx:(Math.random()-.5)*8,vy:-2-Math.random()*6,life:45+Math.random()*35,
          color:i%2?'#d8c3a6':'#ff4fb8',s:3+Math.random()*5,paper:true
        });
        this.ui.flash(e.type==='leadProtester'?'Captain’s hate sign shattered!':'Hate sign shattered!');
      }else{
        remaining=0;this.burst(e.x+e.w/2,e.y-20,'#d8c3a6',24);
      }
    }

    if(remaining>0){
      e.hp=(e.hp??1)-remaining;
      e.knock=(this.player.x<e.x?1:-1)*(source==='cookie'?5.2:source==='heart'?2.2:3.5);
      this.hitNumbers.push({x:e.x+e.w/2,y:e.y-12,text:source==='heart'?'♥':source==='cookie'?'BOOM':'✦',color:sourceColor,life:32});
    }

    QuestSurvival.hit(e.id??(e.type+':'+e.min),survivalHP,Math.max(0,e.hp)+(e.signUp?Math.max(0,e.signHp):0),source==='heart'?1:source==='cookie'?2:0);
    if(e.hp<=0){
      QuestMasterArt.defeat(e.type==='judge'?'court-judge':e.type==='flamingLaw'?'flaming-law':e.type==='hoa'&&Math.round(e.min||0)%3===0?'hoa-drone':'beige-bot',e.x+e.w/2,e.y+e.h,this.clock.time,e.type==='judge'?106:e.h+26);
      e.alive=false;
      this.defeatEchoes.push({x:e.x+e.w/2,y:e.y+e.h/2,vx:e.knock*.45,vy:-2.4,spin:0,spinV:(Math.random()-.5)*.12,life:42,type:e.type||'hoa',source,color:sourceColor,w:e.w,h:e.h});
      if(e.type==='protester'||e.type==='leadProtester'){
        this.protestersDefeated++;
        this.enemyDefeated(e,sourceColor);
        this.ui.flash(e.type==='leadProtester'?'Blockade captain fled!':'Hate-sign protester fled!');
        if(e.type==='leadProtester'){
          this.showCombatStatus('BLOCKADE CLEARED','City Hall is open. The Court is next.','🌈');
          showAchievement('Hate-Sign Blockade Cleared','🪧');
        }
      }else if(e.type==='flamingLaw'||e.type==='judge'){
        this.enemyDefeated(e,sourceColor);for(const color of ['#ff4fb8','#ffe66d','#3ce7d2','#8d5cff'])this.burst(e.x,e.y,color,6);this.particles.slice(-24).forEach(p=>p.paper=true);this.ui.flash('Rainbow paper wins!');
      }else{
        this.enemyDefeated(e,sourceColor);
        this.ui.flash(source==='heart'?'HOA Bot loved into oblivion!':source==='cookie'?'HOA Bot cookie-crunched!':'HOA Bot rainbowed!');
      }
      this.sound('defeat');
      return true;
    }

    this.burst(e.x+e.w/2,e.y+e.h/2,sourceColor,18);
    return false;
  }

  hurt(source){if(this.player.inv>0||this.finished)return;if(QuestSurvival.damage())return;this.state.health--;this.sound('damage');this.player.anim='hurt';this.player.animUntil=this.clock.time+400;this.player.inv=100;this.player.vx=source<this.player.x?7:-7;this.player.vy=-7;this.burst(this.player.x,this.player.y,'#ff6b8a',18);if(this.state.health<=0){this.sound('gameOver');this.court.drain=this.court.warning=0;this.court.timer=360;this.ui.flash('Back at the checkpoint — progress kept');this.state.health=4;const z=this.zone();this.player.x=this.court.active?8008:this.boss.active?4280:z.start+100;this.player.y=FLOOR-this.player.h;this.player.vx=this.player.vy=0;this.player.onGround=true;this.motion={};this.input.releaseAll();this.enemyShots=[];persistQuest("respawn");this.camera=clamp(this.player.x-250,0,WORLD-W)}}
  sound(kind='hit'){QuestAudio.effect(kind)}

  power(t){
    if(this.court.drain>0){this.ui.flash("RIGHTS DRAIN — powers return in "+Math.ceil(this.court.drain/60)+"s. Keep moving!");return;}
    this.player.anim='attack';
    this.player.animStarted=t;this.player.animUntil=t+430;
    const payload=window.QuestCore.makePowerProjectile(this.state.dude,this.player);
    if(payload.kind==='heroShot')this.heroShots.push(payload.entity);
    else this.cookieBombs.push(payload.entity);

    if(this.state.dude===0){
      this.shake=Math.max(this.shake,5);
      this.burst(this.player.x+22,this.player.y+32,this.queenShowcase?.active?'#55e6ff':'#ffe66d',20);
      this.burst(this.player.x+22,this.player.y+32,this.queenShowcase?.active?'#b46cff':'#ff4fb8',16);
      this.sound(payload.sound);this.haptic(10);this.ui.flash(payload.feedback,{routine:true});return;
    }
    if(this.state.dude===1){
      this.danielCast=12;
      this.player.inv=Math.max(this.player.inv,42);
      this.shake=Math.max(this.shake,2);
      this.sound(payload.sound);this.haptic([12,20,18]);this.ui.flash(payload.feedback,{routine:true});return;
    }
    this.shake=Math.max(this.shake,2);
    this.sound(payload.sound);this.haptic(18);this.ui.flash(payload.feedback,{routine:true});
  }

  findRicochetTarget(shot,from){
    const candidates=this.enemies.filter(e=>e.alive&&!shot.hitTargets.includes(e));
    if(this.boss.active&&this.boss.alive&&!shot.hitTargets.includes(this.boss))candidates.push(this.boss);
    let best=null,bestDistance=430*430;
    for(const target of candidates){
      const dx=(target.x+target.w/2)-(from.x+from.w/2),dy=(target.y+target.h/2)-(from.y+from.h/2),distance=dx*dx+dy*dy;
      if(distance<bestDistance){bestDistance=distance;best=target}
    }
    return best;
  }

  redirectRicochet(shot,from){
    if(shot.bounces<=0)return false;
    const target=this.findRicochetTarget(shot,from);if(!target)return false;
    const dx=(target.x+target.w/2)-(from.x+from.w/2),dy=(target.y+target.h/2)-(from.y+from.h/2),len=Math.max(1,Math.hypot(dx,dy));
    shot.x=from.x+from.w/2-shot.w/2;shot.y=from.y+from.h/2-shot.h/2;
    shot.vx=dx/len*13.4;shot.vy=dy/len*13.4;shot.bounces--;shot.life=Math.max(shot.life,48);
    this.burst(shot.x+shot.w/2,shot.y+shot.h/2,'#ffe66d',this.queenShowcase?.active?6:28);this.sound('ricochet');if(from===this.boss)this.queenShowcase?.ricochet();
    return true;
  }

  updateHeroShots(dt){
    for(const s of this.heroShots){
      s.age=(s.age||0)+dt;s.trail.push({x:s.x,y:s.y});if(s.trail.length>(s.type==='heart'?15:13))s.trail.shift();

      if(s.type==='heart'){
        const candidates=this.enemies.filter(e=>e.alive&&((s.vx>0&&e.x>s.x-35)||(s.vx<0&&e.x<s.x+35))&&Math.abs(e.x-s.x)<520);
        if(this.boss.active&&this.boss.alive&&((s.vx>0&&this.boss.x>s.x-50)||(s.vx<0&&this.boss.x<s.x+50))&&Math.abs(this.boss.x-s.x)<620)candidates.push(this.boss);
        let target=null,best=Infinity;
        for(const e of candidates){const dx=(e.x+e.w/2)-(s.x+s.w/2),dy=(e.y+e.h/2)-(s.y+s.h/2),d=dx*dx+dy*dy;if(d<best){best=d;target=e}}
        if(target){const targetY=target.y+target.h*.45-s.h/2;s.vy+=(targetY-s.y)*.018*dt;s.vy=clamp(s.vy,-4.2,4.2);s.vx+=Math.sign((target.x+target.w/2)-(s.x+s.w/2))*.08*dt;s.vx=clamp(s.vx,-12.5,12.5)}
      }

      s.x+=s.vx*dt;s.y+=(s.vy||0)*dt;s.life-=dt;
      let handled=false;
      for(const e of this.enemies){
        if(!e.alive||s.hitTargets?.includes(e)||!overlap(s,e))continue;
        handled=true;
        if(s.type==='heart'){s.life=0;this.spawnPositiveField(e.x+e.w/2,e.y+e.h/2,e,false)}
        else{
          s.hitTargets.push(e);this.damageEnemy(e,1,'rainbow');
          if(!this.redirectRicochet(s,e))s.life=0;
        }
        break;
      }
      if(!handled&&this.boss.active&&this.boss.alive&&!s.hitTargets?.includes(this.boss)&&overlap(s,this.boss)){
        if(s.type==='heart'){s.life=0;this.spawnPositiveField(this.boss.x+this.boss.w/2,this.boss.y+this.boss.h/2,this.boss,true)}
        else{s.hitTargets.push(this.boss);this.damageBoss(1,'Soundwave hit!');if(!this.redirectRicochet(s,this.boss))s.life=0}
      }
    }
    this.heroShots=this.heroShots.filter(s=>s.life>0&&s.x>-100&&s.x<WORLD+100&&s.y>-120&&s.y<H+120);
  }

  spawnPositiveField(x,y,target,isBoss=false){
    if(target&&this.positiveFields.some(f=>f.target===target&&!f.detonated))return;
    this.positiveFields.push({x,y,target,isBoss,life:62,maxLife:62,age:0,radius:20,detonated:false,absorbed:0});
    if(target&&!isBoss){target.heartHeld=62;target.status='HEARTFIELD';target.stun=Math.max(target.stun||0,32);}
    this.burst(x,y,'#ff79bd',isBoss&&this.queenShowcase?.active?8:38);
    this.burst(x,y,'#3ce7d2',isBoss&&this.queenShowcase?.active?4:28);
    this.shake=Math.max(this.shake,6);
    this.ui.flash(isBoss?'Queen trapped in a Heartfield!':'HOA ghost trapped in a Heartfield!',{routine:!!this.queenShowcase?.active,channel:this.queenShowcase?.active?'queen':'game'});
  }

  updatePositiveFields(dt){
    for(const f of this.positiveFields){
      f.age+=dt;f.life-=dt;
      if(f.target&&((f.isBoss&&this.boss.alive)||(!f.isBoss&&f.target.alive))){
        f.x=f.target.x+f.target.w/2;f.y=f.target.y+f.target.h/2;
        if(!f.isBoss){f.target.heartHeld=Math.max(f.target.heartHeld||0,f.life);f.target.vx*=Math.pow(.78,dt)}
      }
      f.radius=20+Math.sin(clamp(f.age/30,0,1)*Math.PI/2)*78;

      for(const shot of this.enemyShots){
        if(shot.life<=0)continue;
        const dx=shot.x+shot.w/2-f.x,dy=shot.y+shot.h/2-f.y;
        if(dx*dx+dy*dy<f.radius*f.radius){
          shot.life=0;f.absorbed++;
          this.burst(shot.x,shot.y,'#3ce7d2',14);
        }
      }

      if(!f.detonated&&f.age>=30){
        f.detonated=true;
        this.shake=Math.max(this.shake,13);
        this.combatFlash=Math.max(this.combatFlash,22);
        this.burst(f.x,f.y,'#ff4fb8',f.isBoss&&this.queenShowcase?.active?8:82);
        this.burst(f.x,f.y,'#3ce7d2',f.isBoss&&this.queenShowcase?.active?4:58);
        this.burst(f.x,f.y,'#ffe66d',f.isBoss&&this.queenShowcase?.active?3:35);

        let defeated=false;
        if(f.isBoss){
          if(this.boss.alive)this.damageBoss(1,'Heartfield explosion!');
        }else if(f.target&&f.target.alive){
          const amount=f.target.type==='hoa'?2:1;
          defeated=this.damageEnemy(f.target,amount,'heart');
        }
        const triangleGain=(defeated?8:3)+Math.min(6,f.absorbed*2);
        this.state.triangle=clamp(this.state.triangle+triangleGain,0,100);

        for(const e of this.enemies){
          if(!e.alive||e===f.target)continue;
          const dx=e.x+e.w/2-f.x,dy=e.y+e.h/2-f.y;
          if(dx*dx+dy*dy<135*135)this.damageEnemy(e,1,'heart');
        }
        this.heartCombo++;
        this.ui.flash(f.absorbed?`Heartfield burst • +${Math.min(6,f.absorbed*2)} Triangle!`:'Heartfield burst • Triangle charged!',{routine:!!this.queenShowcase?.active,channel:this.queenShowcase?.active?'queen':'game'});this.sound('heartPop');
      }
    }
    this.positiveFields=this.positiveFields.filter(f=>f.life>0);
  }

  updateCookieBombs(dt){
    for(const b of this.cookieBombs){
      if(b.stuck){
        b.fuse-=dt;b.life-=dt;
        if(b.target&&b.target.alive){b.x=b.target.x+b.target.w/2-b.w/2;b.y=b.target.y-8}
        else b.target=null;
        if(b.fuse<=0){b.life=0;this.explodeCookie(b.x+b.w/2,b.y+b.h/2)}
        continue;
      }

      b.trail=b.trail||[];b.trail.push({x:b.x+b.w/2,y:b.y+b.h/2});if(b.trail.length>12)b.trail.shift();b.x+=b.vx*dt;b.y+=b.vy*dt;b.vy+=(b.gravity??.28)*dt;b.life-=dt;
      let target=null;
      for(const e of this.enemies){if(e.alive&&overlap(b,e)){target=e;break}}
      if(!target&&this.boss.active&&this.boss.alive&&overlap(b,this.boss))target=this.boss;
      if(target){
        b.stuck=true;b.target=target;b.vx=b.vy=0;b.fuse=34;
        if(target!==this.boss){target.status='COOKIE';target.stun=Math.max(target.stun||0,8)}
        this.ui.flash('Cookie stuck!',{routine:!!this.queenShowcase?.active,channel:this.queenShowcase?.active?'queen':'game'});this.burst(b.x,b.y,'#ffe66d',18);continue;
      }
      if(b.y+b.h>=FLOOR){b.y=FLOOR-b.h;b.vx=b.vy=0;b.stuck=true;b.fuse=30;this.ui.flash('Cookie armed!',{routine:!!this.queenShowcase?.active,channel:this.queenShowcase?.active?'queen':'game'})}
      if(b.life<=0){b.life=0;this.explodeCookie(b.x+b.w/2,b.y+b.h/2)}
    }
    this.cookieBombs=this.cookieBombs.filter(b=>b.life>0);
  }

  explodeCookie(x,y){
    this.shake=15;this.combatFlash=Math.max(this.combatFlash,20);this.burst(x,y,'#ff9a3c',this.queenShowcase?.active?10:82);this.burst(x,y,'#ffe66d',this.queenShowcase?.active?6:48);this.sound('cookie');this.haptic([25,20,55]);
    for(const e of this.enemies)if(e.alive&&Math.hypot(e.x-x,e.y-y)<220){e.status='';this.damageEnemy(e,2,'cookie')}
    if(this.boss.active&&this.boss.alive&&Math.hypot(this.boss.x-x,this.boss.y-y)<280)this.damageBoss(2,'Cookie explosion!');
  }

  updateEnemyShots(dt){
    for(const s of this.enemyShots){
      if(s.life<=0)continue;
      s.x+=s.vx*dt;s.y+=s.vy*dt;s.life-=dt;
      if(overlap(this.player,s)){
        if(this.state.dude===1&&this.player.inv>0){s.vx*=-1.4;s.vy*=.4;s.reflected=true;this.burst(s.x,s.y,'#3ce7d2',18)}
        else if(this.player.inv<=0){this.hurt(s.x);s.life=0}
      }
      if(s.reflected&&this.boss.active&&this.boss.alive&&overlap(s,this.boss)){s.life=0;this.damageBoss(1,'Heartfield reflection!')}
    }
    this.enemyShots=this.enemyShots.filter(s=>s.life>0&&s.x>-200&&s.x<WORLD+200);
  }

  useTriangleUltimate(){
    if(this.state.triangle<100||!this.boss.active||!this.boss.alive||this.finale.active)return;
    this.state.triangle=0;
    this.ultimateFlash=95;
    this.worldPulse=70;
    this.shake=30;
    this.cameraZoom=.94;
    this.cameraZoomTarget=1.08;
    this.input.releaseAll?.();
    this.burst(this.player.x+22,this.player.y+30,'#ff4fb8',75);
    this.burst(this.player.x+22,this.player.y+30,'#3ce7d2',75);
    this.burst(this.boss.x+60,this.boss.y+60,'#ffe66d',120);
    this.sound('triangle');this.showCombatStatus('TRIANGLE POWER!','Will, Daniel, and Caleb combine into one giant prism blast.','△');
    this.haptic([55,35,85,35,120]);
    this.damageBoss(4,'TRIANGLE POWER!');
    qs('triangleUltimateBtn')?.classList.add('hidden');
  }

  damageBoss(amount,message){
    if(!this.boss.active||!this.boss.alive)return;
    const owner=message.startsWith('Heartfield')?1:message.startsWith('Cookie')?2:0,before=this.boss.hp;
    this.sound(this.queenShowcase?['queenWave','queenHeart','queenCookie'][owner]:'bossHit');this.bossHitFlash=12;this.boss.hp-=amount;this.shake=14;this.burst(this.boss.x+60,this.boss.y+65,this.queenShowcase?['#55e6ff','#ff72bd','#ffca68'][owner]:'#ff4fb8',this.queenShowcase?8:52);this.ui.flash(message,{routine:true,channel:'queen'});
    QuestSurvival.hit('queen-beige',this.boss.hp+amount,Math.max(0,this.boss.hp),owner);
    this.queenShowcase?.impact(owner,before,Math.max(0,this.boss.hp));
    if(this.boss.hp<=7)this.boss.phase=Math.max(this.boss.phase,2);
    if(this.boss.hp<=4)this.boss.phase=Math.max(this.boss.phase,3);
    if(this.boss.hp<=0)this.defeatBoss();
  }

  updateObjective(){
    const queenObjective=this.queenShowcase?.objective();if(queenObjective){this.state.objective=queenObjective;return;}
    if(this.boss.active){this.state.objective={title:this.boss.x>7000?'Finish your saved Queen encounter':'Queen of Beige · PCH midpoint',detail:'Defeat the Queen to restore the coast, then continue toward Los Angeles.'};return;}if(this.zone().id!=='la')return;
    if(this.court.active){this.state.objective={title:`Court of Supremes — Phase ${this.court.phase}`,detail:this.court.drain?'Rights Drain ends in '+Math.ceil(this.court.drain/60)+' seconds. Keep moving and dodge scrolls.':'Defeat every judge with your power. Watch the yellow warning before Rights Drain.'};return;}
    const cards=6-this.state.cards,beacons=3-this.state.beacons;
    if(cards>0)this.state.objective={title:'Recover the Final Gay Card',detail:'The final card is glowing on the downtown LA approach.'};
    else if(beacons>0)this.state.objective={title:'Restore the Final Prism Beacon',detail:`${beacons} beacon remains before City Hall will open.`};
    else if(this.enemies.some(e=>e.type==='leadProtester'&&e.alive))this.state.objective={title:'Clear the Hate-Sign Blockade',detail:'Break the protest captain’s sign and clear the City Hall entrance.'};
    else if(!this.encounters.finalComplete&&!this.court.active)this.state.objective={title:'Confront the Court of Supremes',detail:'One judge becomes three, then nine. Defeat the Court to rescue Zoey.'};
    else if(this.boss.alive&&!this.boss.active)this.state.objective={title:'Enter Beige City Hall',detail:'The blockade is gone. Cross the rainbow security gate and confront the Queen.'};
    else if(this.boss.active&&this.boss.alive)this.state.objective={title:`Defeat the Queen — Phase ${this.boss.phase}`,detail:'Will ricochets through groups. Daniel traps enemies. Caleb sticks timed cookie bombs.'};
    else if(this.finale.active)this.state.objective={title:'Zoey Rescue',detail:'Stay with the beagles while the city celebrates.'};
    else this.state.objective={title:'Enter the Lake Tahoe Portal',detail:'Southern California is restored. Adventure 2 awaits.'};
  }

  startCourtReplay(kind='court'){
    if(this.courtReplay||kind==='court'&&!(this.encounters.pastMid||this.encounters.finalComplete||this.encounters.legacyAccess))return;
    if(!persistQuest('before-court-replay')){this.ui.flash('Could not save. Court replay will wait until your progress can be saved.');return;}
    const snapshot=JSON.parse(JSON.stringify(this.save()));
    if(!QuestRuntime.writeSave(SAVE+'-encounter-replay',{campaign:snapshot,kind})){this.ui.flash('Replay unavailable: your campaign could not be protected.');return;}
    this.courtReplay={kind,snapshot,running:this.running,finished:this.finished,screen:this.ui.screens.complete.classList.contains('active')?'complete':'game'};
    this.running=true;this.finished=false;this.state.health=4;this.state.paused=false;
    this.finale.active=false;this.portal.open=false;this.boss.active=false;
    this.player.x=8008;this.player.y=FLOOR-this.player.h;this.player.vx=this.player.vy=0;this.player.inv=0;this.player.onGround=true;this.player.facing=1;
    this.motion={};this.input.releaseAll();this.heroShots=[];this.enemyShots=[];this.cookieBombs=[];this.positiveFields=[];
    // Isolate the optional replay; the saved campaign enemies are restored afterward.
    this.enemies=[];
    this.court={active:true,phase:1,drain:0,warning:0,timer:360};
    this.zoneId='la';this.zoneSeen.add('la');this.camera=clamp(this.player.x-350,0,WORLD-W);
    if(kind==='queen'){this.encounters={...this.encounters,queenComplete:false,pastMid:false,legacyAccess:false,finalComplete:false};this.state.bossDefeated=false;this.player.x=4280;this.boss={x:4500,y:FLOOR-150,w:120,h:150,hp:10,maxHp:10,active:false,alive:true,cool:90,phase:1,dir:-1};this.court.active=false;this.zoneId='pch';}
    this.ui.show('game');this.resumeGameplay();if(kind==='court')this.spawnCourt();this.clock.start();
  }
  returnFromCourtReplay(won=false){
    if(QuestSurvival.enabled())won=false;
    const replay=this.courtReplay;if(!replay)return;
    const snapshot=replay.snapshot;
    if(won){snapshot.encounters=QuestEncounters.read('socal',snapshot);if(replay.kind==='queen')snapshot.encounters.queenComplete=true;else{snapshot.state.courtVictoryRecorded=true;snapshot.encounters.finalComplete=true;}}
    if(!QuestRuntime.writeSave(SAVE,snapshot)){this.ui.flash('Unable to restore saved adventure. Keep this tab open and retry Return.');return;}QuestRuntime.clearSave(SAVE+'-encounter-replay');
    this.reset(snapshot.state.dude);this.applySave(snapshot);
    this.running=replay.running;this.finished=replay.finished;
    this.input.releaseAll();this.ui.show(replay.screen);this.resumeGameplay();
    if(this.running)this.clock.start();else this.clock.stop();
    persistQuest(won?'court-replay-complete':'court-replay-return');
    this.ui.flash(won?'OVERRULED! Your adventure progress is restored.':'Returned to your saved adventure.');
  }
  spawnCourt(){
    this.enemies=this.enemies.filter(e=>e.type!=='judge');
    const counts=[1,3,9],hp=[3,2,1],count=counts[this.court.phase-1];
    for(let i=0;i<count;i++){const x=8110+i*64;this.enemies.push({spawnedAt:this.clock.time,id:`court-${this.court.phase}-${i}`,type:'judge',x,y:FLOOR-100,w:46,h:100,vx:i%2?.45:-.45,min:x-25,max:x+25,hp:hp[this.court.phase-1],maxHp:hp[this.court.phase-1],alive:true,cool:120+i*35,pattern:i,stun:0,knock:0,hitFlash:0})}
    this.ui.flash(['ONE JUDGE','MAJORITY OPINION','FULL COURT'][this.court.phase-1]);this.sound('bossAppear');
  }
  updateCourt(dt){
    const c=this.court;if(!c.active)return;const wasDrained=c.drain>0;
    this.player.x=Math.min(this.player.x,8670);
    c.drain=Math.max(0,c.drain-dt);
    if(c.warning>0){c.warning=Math.max(0,c.warning-dt);if(c.warning===0){c.drain=120;this.ui.flash('RIGHTS DRAIN — keep moving! Powers return in 2 seconds.')}}
    else if(c.drain===0&&(c.timer-=dt)<=0){c.warning=60;c.timer=420;this.sound('warning');this.ui.flash('RIGHTS DRAIN INCOMING — temporary power restriction!')}
    if(!this.enemies.some(e=>e.type==='judge'&&e.alive)){
      if(c.phase<3){c.phase++;this.spawnCourt()}else{c.active=false;c.drain=c.warning=0;c.victoryUntil=this.clock.time+3000;this.state.courtDefeated=true;this.state.courtVictoryRecorded=true;this.enemyShots=this.enemyShots.filter(q=>q.type!=='flamingScroll');this.encounters.finalComplete=true;if(!this.courtReplay)this.state.score+=2000;this.zoneBanner={text:'OVERRULED!',until:this.clock.time+3000};this.ui.flash(this.courtReplay?'OVERRULED! Returning to your saved adventure.':'OVERRULED! Zoey is free!',{protectFor:3000});for(const color of ['#ff4fb8','#ffe66d','#3ce7d2','#8d5cff'])this.burst(8320,FLOOR-100,color,20);this.particles.slice(-80).forEach(p=>p.paper=true);this.sound('bossDefeat');if(!this.courtReplay)this.beginCourtRescue();persistQuest('court-complete')}
    }
    if(wasDrained!==(c.drain>0))QuestSurvival.refresh();
  }
  updateBoss(dt,t){
    this.updateCourt(dt);
    if(this.court.active||this.clock.time<(this.court.victoryUntil||0))return;

    if(this.courtReplay){this.returnFromCourtReplay(true);return;}
    if(this.finale.active||this.state.bossDefeated)return;
    const midAllowed=this.encounters.queenComplete||this.encounters.pastMid;
    if(this.player.x>4270&&!this.encounters.queenComplete&&!this.encounters.pastMid){
      this.player.x=Math.min(this.player.x,4820);
      if(!this.boss.active){this.boss.active=true;this.boss.cool=90;this.bossEntranceUntil=t+1000;this.ui.flash('QUEEN OF BEIGE · restore the coast!',{channel:'queen'});this.sound(this.queenShowcase?'queenIntro':'bossAppear');}
    }
    const prereq=this.state.cards===6&&this.state.beacons===3&&midAllowed,arenaX=7980;
    if(this.player.x>arenaX&&!prereq){
      this.player.x=arenaX-55;this.player.vx=-2;
      const cards=6-this.state.cards,beacons=3-this.state.beacons;
      this.ui.flash(`City Hall locked: ${cards} card${cards===1?'':'s'}, ${beacons} beacon${beacons===1?'':'s'} remaining.`);return;
    }
    const protestCaptain=this.enemies.find(e=>e.type==='leadProtester'&&e.alive);
    if(this.player.x>arenaX-8&&prereq&&protestCaptain){
      this.player.x=arenaX-70;this.player.vx=-3;
      this.ui.flash('Clear the hate-sign blockade before entering City Hall.');return;
    }
    if(this.player.x>arenaX&&prereq&&!this.boss.active&&!this.state.courtDefeated){this.court.active=true;this.spawnCourt();return;}
    if(!this.boss.active||!this.boss.alive)return;
    const origin=this.boss.x>7000?8080:4390;
    const phase=this.boss.phase,speed=phase===1?1.05:phase===2?1.65:2.15;
    if(phase!==this.lastBossPhase){
      this.lastBossPhase=phase;this.boss.transformUntil=t+650;
      const phaseLines={
        2:'Your happiness exceeds city code.',
        3:'I am writing ALL THREE of you up!'
      };
      this.ui.flash(phaseLines[phase]||'Absolutely not.',{routine:true,channel:'queen'});
      this.shake=18;
      this.tauntCooldown=130;
    }
    if(this.tauntCooldown<=0&&Math.random()<.0022*dt){
      const taunts=[
        'Sir...that outfit requires approval.',
        'Excessive joy is a violation.',
        'Your lawn is too fabulous.',
        'Absolutely not.',
        'This neighborhood was beige for a reason.'
      ];
      this.ui.flash(taunts[Math.floor(Math.random()*taunts.length)],{routine:true,channel:'queen'});
      this.tauntCooldown=150;
    }
    if(phase===3&&Math.random()<.006*dt){
      const oldX=this.boss.x;this.boss.x=origin+45+Math.random()*300;this.burst(oldX+60,this.boss.y+70,'#c8b99b',34);this.burst(this.boss.x+60,this.boss.y+70,'#ff4fb8',42);this.shake=11;
    }else{this.boss.x+=this.boss.dir*speed*dt;if(this.boss.x<origin||this.boss.x>origin+360)this.boss.dir*=-1;}
    this.boss.cool-=dt;
    if(this.boss.cool<=18&&this.boss.cool>0&&!this.boss.warned){this.boss.warned=true;this.sound('warning');this.ui.flash('Queen attack incoming — jump clear!',{channel:'queen'})}
    if(this.boss.cool<=0){
      this.boss.animUntil=t+300;this.boss.warned=false;
      this.boss.cool=phase===1?85:phase===2?58:42;
      if(phase===1)this.enemyShots.push({x:this.boss.x,y:this.boss.y+55,w:42,h:24,vx:-6.5,vy:0,life:190,type:'fine',label:['TOO GAY','JOY FINE','NO COLOR','$900'][Math.floor(Math.random()*4)]});
      else if(phase===2)for(const vy of [-2.4,0,2.4])this.enemyShots.push({x:this.boss.x,y:this.boss.y+55,w:34,h:20,vx:-7.2,vy,life:190,type:'beige'});
      else{
        this.enemyShots.push({x:this.boss.x,y:this.boss.y+45,w:52,h:22,vx:-8,vy:-1.3,life:200,type:'fine',label:'TOO FAB'});
        this.enemyShots.push({x:this.boss.x,y:this.boss.y+90,w:44,h:22,vx:-8,vy:1.3,life:200,type:'fine',label:'HAPPINESS'});
        if(!this.boss.summoned){
          this.boss.summoned=true;
          this.enemies.push({x:4300,y:FLOOR-54,w:52,h:54,vx:1.4,min:4260,max:4460,alive:true},{x:4780,y:FLOOR-54,w:52,h:54,vx:-1.4,min:4700,max:4830,alive:true});
          this.ui.flash('Phase 3: HOA reinforcements!',{routine:true,channel:'queen'});
        }
      }
    }
    if(phase>=2&&Math.random()<.0035*dt){const rainX=4300+Math.random()*500;this.enemyShots.push({x:rainX,y:180,w:28,h:34,vx:0,vy:5.3,life:110,type:'beigeRain'});}
    if(overlap(this.player,this.boss)&&this.player.inv<=0)this.hurt(this.boss.x);
  }

  updateCityHallDamage(){
    if(!this.boss.active||!this.boss.alive||this.boss.x<7000)return;
    const damage=clamp(1-this.boss.hp/this.boss.maxHp,0,1);
    this.cityHallDamage=damage;
    const stage=damage>=.75?3:damage>=.45?2:damage>=.18?1:0;
    if(stage>this.cityHallDamageStage){
      this.cityHallDamageStage=stage;
      this.cityHallBreakBurst=32;
      this.shake=Math.max(this.shake,stage===3?24:14);
      const burstX=7520+stage*170;
      this.burst(burstX,360,'#e9d7c1',55+stage*25);
      for(let i=0;i<10+stage*7;i++){
        this.cityHallDebris.push({
          x:burstX+(Math.random()-.5)*180,
          y:300+Math.random()*170,
          vx:(Math.random()-.5)*(3+stage),
          vy:-1-Math.random()*4,
          spin:(Math.random()-.5)*.15,
          r:Math.random()*6,
          life:85+Math.random()*85,
          size:3+Math.random()*7,
          color:i%3===0?'#8d5cff':i%3===1?'#d8c3a6':'#f3eadf'
        });
      }
      this.showCombatStatus(
        stage===3?'CITY HALL IS COLLAPSING':stage===2?'CITY HALL IS BREAKING':'CITY HALL IS CRACKING',
        stage===3?'Finish the Queen before the whole façade comes down.':stage===2?'The beige spell cannot hold the building together.':'Every hit is breaking the Queen’s grip.',
        '🏛️'
      );
    }
  }

  defeatBoss(){
    if(this.encounters.queenComplete)return;
    QuestMasterArt.defeat('queen-beige',this.boss.x+60,this.boss.y+150,this.clock.time,176);this.encounters.queenComplete=true;if(this.courtReplay?.kind==='queen'){this.returnFromCourtReplay(true);return;}this.boss.hp=0;this.boss.alive=false;this.boss.active=false;this.enemyShots=[];this.state.health=4;QuestSurvival.objective('queen-beige',true);
    this.queenShowcase?.win();this.zoneBanner={text:'COAST COLOR RESTORED!',until:this.clock.time+3000};this.sound(this.queenShowcase?'queenVictory':'bossDefeat');this.ui.flash('Queen defeated! The coast is free. Continue to Los Angeles and the Court.',{protectFor:3000,channel:'queen'});
    this.state.objective={title:'Continue toward Los Angeles',detail:'Restore the final beacon and confront the Court of Supremes.'};if(this.encounters.finalComplete&&!this.encounters.legacyAccess)this.beginCourtRescue();persistQuest('queen-midpoint');
  }
  beginCourtRescue(){
    if(this.finale.active||this.state.bossDefeated)return;
    this.boss.alive=false;
    this.boss.active=false;
    this.state.bossDefeated=true;this.sound('bossDefeat');
    this.portal.open=false;
    this.finale={active:true,stage:0,timer:0,complete:false,portalReady:false};
    this.player.vx=0;this.player.vy=0;this.player.x=8420;this.player.y=FLOOR-this.player.h;
    this.setInputMode('OVERLAY');
    this.input.releaseAll?.();
    this.worldPulse=90;this.shake=34;this.cameraZoom=.92;
    this.cityHallDamage=1;this.cityHallDamageStage=3;this.cityHallBreakBurst=60;
    for(let i=0;i<34;i++)this.cityHallDebris.push({x:7700+Math.random()*520,y:270+Math.random()*220,vx:(Math.random()-.5)*8,vy:-2-Math.random()*6,spin:(Math.random()-.5)*.22,r:0,life:110+Math.random()*120,size:3+Math.random()*8,color:i%3===0?'#ff4fb8':i%3===1?'#d8c3a6':'#ffe66d'});
    this.state.objective={title:'Zoey Rescue',detail:'The Court is overruled. Stay with the beagles for this moment.'};
    this.burst(this.boss.x+60,this.boss.y+70,'#ffe66d',150);
    this.burst(this.boss.x+60,this.boss.y+70,'#ff4fb8',110);
    this.showFinaleCard('OVERRULED!','The Court has fallen. Zoey is free.','ADVENTURE 1 FINALE');
    this.haptic([45,35,80,45,120]);
    persistQuest('boss-defeated');
  }

  showFinaleCard(title,text,eyebrow='ADVENTURE 1 FINALE'){
    const card=qs('finaleCard');if(!card)return;
    qs('finaleEyebrow').textContent=eyebrow;qs('finaleTitle').textContent=title;qs('finaleText').textContent=text;
    card.classList.remove('hidden','show');void card.offsetWidth;card.classList.add('show');
    clearTimeout(this.finaleCardTimer);this.finaleCardTimer=setTimeout(()=>card.classList.add('hidden'),2350);
  }

  updateFinale(dt,t){
    const f=this.finale,previousStage=f.stage;f.timer+=dt;
    this.player.vx=0;this.player.vy=0;
    this.cameraTarget=8260;this.camera+=(this.cameraTarget-this.camera)*.055;
    this.cameraZoom+=(1.035-this.cameraZoom)*.035;
    if(Math.random()<.22*dt)this.ambientSparkles.push({x:8100+Math.random()*720,y:250+Math.random()*340,vy:-.35-Math.random()*.5,drift:(Math.random()-.5)*.5,life:70+Math.random()*80,s:2+Math.random()*3,color:['#ffe66d','#ff4fb8','#3ce7d2','#fff'][Math.floor(Math.random()*4)]});
    for(const s of this.ambientSparkles){s.x+=s.drift*dt;s.y+=s.vy*dt;s.life-=dt}this.ambientSparkles=this.ambientSparkles.filter(s=>s.life>0);

    if(f.stage===0&&f.timer>78){
      f.stage=1;f.timer=0;this.shake=8;
      this.showFinaleCard('WAIT...','The cage is moving.','CITY HALL FALLS SILENT');
      this.burst(8792,FLOOR-90,'#e9d7c1',42);
    }else if(f.stage===1&&f.timer>92){
      f.stage=2;f.timer=0;
      this.state.zoeyUnlocked=true;this.zoey.active=true;this.zoey.x=8764;this.zoey.y=FLOOR-40;this.zoey.heart=300;
      this.rigsby.x=8460;
      this.showFinaleCard('ZOEY!','Rigsby sees her.','THE CAGE OPENS');
      this.burst(8792,FLOOR-70,'#ff8db8',110);this.haptic([30,30,55]);
    }else if(f.stage===2){
      this.rigsby.x+=(8550-this.rigsby.x)*.065*dt;this.zoey.x+=(8588-this.zoey.x)*.055*dt;
      if(f.timer>125){f.stage=3;f.timer=0;this.showFinaleCard('WE GOT HER.','Rigsby and Zoey are together again.','THE BEAGLES REUNITE');this.burst(8570,FLOOR-55,'#ff4fb8',90);this.burst(8570,FLOOR-55,'#ffe66d',65);showAchievement('Zoey Rescued!','🐶');}
    }else if(f.stage===3&&f.timer>115){
      f.stage=4;f.timer=0;
      this.celebrationNPCs=Array.from({length:12},(_,i)=>({x:8070+i*62,y:FLOOR-42,bob:Math.random()*6,color:['#ff4fb8','#3ce7d2','#ffe66d','#8d5cff','#ff9a3c'][i%5]}));
      this.showFinaleCard('COLOR RESTORED','Southern California celebrates.','THE CITY COMES BACK TO LIFE');
      this.worldPulse=130;this.shake=10;
    }else if(f.stage===4&&f.timer>120){
      f.stage=5;f.timer=0;this.portal.open=true;this.sound('portal');f.portalReady=true;
      this.showFinaleCard('ADVENTURE 2 AWAITS','Take Rigsby and Zoey into Lake Tahoe.','PORTAL OPEN');
      this.burst(this.portal.x+75,this.portal.y+82,'#3ce7d2',120);this.burst(this.portal.x+75,this.portal.y+82,'#ff4fb8',100);this.haptic([40,30,70,30,100]);
    }else if(f.stage===5&&f.timer>110){
      f.stage=6;f.timer=0;f.active=false;f.complete=true;f.completedAt=this.clock.time;
      this.rigsby.x=this.player.x-128*(this.player.facing||1);
      this.zoey.x=this.player.x-72*(this.player.facing||1);
      this.state.objective={title:'Enter the Lake Tahoe Portal',detail:'Zoey is safe. Rigsby and Zoey are ready for Adventure 2.'};
      this.setInputMode('PLAYING');this.input.focusCanvas?.();
      this.showPetMoment('Both beagles are ready!','Take one last look at restored City Hall, then enter the portal.','🐾');
    }
    if(f.stage!==previousStage)persistQuest('finale-stage');
    this.ui.hud(this);
  }

  checkPortal(){
    const ready=this.portal.open&&this.state.bossDefeated&&this.state.zoeyUnlocked&&!this.finale.active;
    if(!this.state.paused&&ready&&overlap(this.player,this.portal)&&!this.finished){
      this.finished=true;
      this.state.adventureComplete=true;QuestJourney.complete('socal');
      this.running=false;
      persistQuest('adventure-complete');
      setTimeout(()=>this.onComplete(this.state),500);
    }
  }
  draw(t){
    this.queenShowcase?.update(t);
    const c=this.ctx;
    c.clearRect(0,0,W,H);
    c.save();

    if(this.shake>0){const shake=this.queenShowcase?.active?(matchMedia("(prefers-reduced-motion: reduce)").matches?0:Math.min(3,this.shake)):this.shake;c.translate((Math.random()-.5)*shake,(Math.random()-.5)*shake);}

    const z=this.cameraZoom||1;
    c.translate(W/2,H/2);
    c.scale(z,z);
    c.translate(-W/2,-H/2);

    this.drawSky(t);
    c.save();
    c.translate(-this.camera,0);
    this.drawWorld(t);
    this.drawLivingWorld(t);
    this.drawCinematicLife(t);
    this.drawCollectibles(t);
    this.drawPositiveFields(t);
    this.drawEnemies(t);
    this.drawHeroShots(t);
    this.drawCookieBombs(t);
    this.drawEnemyShots(t);
    this.drawBossArenaFX(t);
    this.drawBoss(t);
    this.drawPortal(t);
    this.drawFinale(t);
    this.drawRigsby(t);
    this.drawPlayer(t);
    this.drawCombatReactions(t);
    this.drawParticles();
    this.queenShowcase?.draw(c,t);
    c.restore();

    // Retro presentation keeps the scene evenly lit.
    c.restore();

    this.drawZoneBanner(t);

    if(this.state.paused&&this.inputMode==='PAUSED'){
      c.fillStyle='rgba(5,4,18,.78)';
      c.fillRect(0,0,W,H);
      this.text('PAUSED',W/2,H/2,62,'#fff','center');
    }
    this.renderer.present();
    this.checkPortal();
  }
  drawCombatReactions(t){
    const c=this.ctx;
    for(const echo of this.defeatEchoes){
      const alpha=clamp(echo.life/42,0,1),scale=1+(1-alpha)*.45;
      c.save();c.translate(echo.x,echo.y);c.rotate(echo.spin);c.scale(scale,scale);c.globalAlpha=alpha;
      if(echo.source==='heart'){
        c.shadowColor='#ff79bd';c.shadowBlur=0;this.text('♥',0,0,28,'#ff79bd','center');
      }else if(echo.source==='cookie'){
        c.fillStyle='#b76a35';c.beginPath();c.arc(0,0,15,0,Math.PI*2);c.fill();this.text('BOOM',0,-24,10,'#ffe66d','center');
      }else{
        c.strokeStyle=echo.color;c.lineWidth=5;c.beginPath();c.arc(0,0,16+(1-alpha)*28,0,Math.PI*2);c.stroke();
      }
      c.restore();
    }
    for(const hit of this.hitNumbers){c.save();c.globalAlpha=clamp(hit.life/18,0,1);this.text(hit.text,hit.x,hit.y,16,hit.color,'center');c.restore()}
    if(this.comboPulse>0){
      const p=clamp(this.comboPulse/75,0,1);c.save();c.globalCompositeOperation='screen';c.globalAlpha=p*.55;
      const g=c.createRadialGradient(this.player.x+22,this.player.y+35,10,this.player.x+22,this.player.y+35,150*(1-p)+55);g.addColorStop(0,'rgba(255,255,255,.8)');g.addColorStop(.35,'rgba(255,79,184,.5)');g.addColorStop(.7,'rgba(60,231,210,.32)');g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(this.player.x-150,this.player.y-150,344,344);c.restore();
    }
  }

  drawFinale(t){
    const f=this.finale;if(!f.active&&!f.complete)return;
    const holdTableau=f.active||((this.clock.time-(f.completedAt||this.clock.time))<2400);
    if(!holdTableau)return;
    const c=this.ctx;
    c.save();
    if(f.active&&f.stage<=1){
      const shake=f.stage===1?Math.sin(t*.045)*5:0;
      c.strokeStyle='rgba(255,230,109,.65)';c.lineWidth=4;c.shadowColor='#ffe66d';c.shadowBlur=0;
      c.strokeRect(8628+shake,FLOOR-137,106,102);c.shadowBlur=0;
    }
    if((f.active&&f.stage>=2)||f.complete){
      const reunion=f.active&&f.stage===2;
      this.drawBeagle(this.rigsby.x,this.rigsby.y,t,'rigsby',false);
      this.drawBeagle(this.zoey.x,this.zoey.y,t,'zoey',true);
      if(reunion||f.stage===3){
        for(let i=0;i<7;i++){const a=t*.003+i*Math.PI*2/7,r=35+Math.sin(t*.006+i)*8;this.text('♥',8570+Math.cos(a)*r,FLOOR-92+Math.sin(a)*18,18,i%2?'#ff4fb8':'#ffe66d','center')}
      }
    }
    for(const n of this.celebrationNPCs){
      const bob=Math.sin(t*.007+n.x)*5;c.fillStyle=n.color;c.beginPath();c.arc(n.x,n.y-30+bob,10,0,Math.PI*2);c.fill();c.fillRect(n.x-8,n.y-20+bob,16,24);c.strokeStyle='#fff';c.lineWidth=3;c.beginPath();c.moveTo(n.x-8,n.y-13+bob);c.lineTo(n.x-20,n.y-34+bob);c.moveTo(n.x+8,n.y-13+bob);c.lineTo(n.x+20,n.y-34+bob);c.stroke();
    }
    if(f.stage>=4||f.complete){
      for(let i=0;i<16;i++){const x=8020+i*55,y=260+((i*47+t*.04)%280);c.fillStyle=['#ff4fb8','#3ce7d2','#ffe66d','#8d5cff'][i%4];c.save();c.translate(x,y);c.rotate(t*.004+i);c.fillRect(-4,-8,8,16);c.restore()}
    }
    c.restore();
  }

  drawDynamicLighting(t){
    const c=this.ctx;
    if(this.powerFlash<=0&&!this.portal.open&&this.ultimateFlash<=0&&!this.finale.active)return;
    c.save();
    c.globalCompositeOperation='screen';
    if(this.powerFlash>0){
      const hero=DUDES[this.state.dude];
      const px=(this.player.x-this.camera)+this.player.w/2;
      const py=this.player.y+this.player.h/2;
      const radius=90+this.powerFlash*4;
      const glow=c.createRadialGradient(px,py,8,px,py,radius);
      glow.addColorStop(0,this.hexAlpha(hero.color,.22));
      glow.addColorStop(1,'rgba(0,0,0,0)');
      c.fillStyle=glow;c.fillRect(px-radius,py-radius,radius*2,radius*2);
    }
    if(this.ultimateFlash>0){const glow=c.createRadialGradient(W/2,H/2,20,W/2,H/2,620);glow.addColorStop(0,`rgba(255,255,255,${clamp(this.ultimateFlash/220,0,.38)})`);glow.addColorStop(.35,`rgba(255,79,184,${clamp(this.ultimateFlash/340,0,.24)})`);glow.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=glow;c.fillRect(0,0,W,H);}
    if(this.portal.open){
      const px=this.portal.x-this.camera+75,py=this.portal.y+82;
      const glow=c.createRadialGradient(px,py,8,px,py,120);
      glow.addColorStop(0,'rgba(255,79,184,.18)');
      glow.addColorStop(1,'rgba(0,0,0,0)');
      c.fillStyle=glow;c.fillRect(px-125,py-125,250,250);
    }
    c.restore();
  }

  drawForeground(t){}

  hexAlpha(hex,alpha){
    if(!hex||hex[0]!=='#')return hex;
    const clean=hex.slice(1);
    const full=clean.length===3?clean.split('').map(x=>x+x).join(''):clean;
    const n=parseInt(full,16);
    return `rgba(${(n>>16)&255},${(n>>8)&255},${n&255},${alpha})`;
  }

  drawSky(t){
    const artPanel=this.player.x<1450?0:this.player.x<3300?1:this.player.x<5000?2:this.player.x<5600?3:this.player.x<6600?4:5;
    if(window.QuestSoCalArt?.backdrop(this.ctx,this,artPanel))return;
    if(QuestMasterArt.background(this.ctx,artPanel,this.camera,W,H)){if(artPanel===2&&!this.encounters.queenComplete){this.ctx.fillStyle='rgba(145,127,102,.38)';this.ctx.fillRect(0,0,W,H)}return;}
    const c=this.ctx,z=this.zone(),restoration=this.restorationLevel();
    const palettes={
      home:['#5b398d','#ff6e9f','#ffc476'],
      hillcrest:['#321761','#d93e92','#ffad69'],
      pch:['#086b9b','#4acbd3','#ffd08b'],
      hollywood:['#21143e','#7f3f9d','#ffb45e'],
      la:['#160f31','#4a205c','#e75f78']
    };
    const p=palettes[z.id];
    p.forEach((color,i)=>{c.fillStyle=color;c.fillRect(0,i*240,W,240)});

    if(restoration>0){
      const joy=c.createLinearGradient(0,0,W,H);
      joy.addColorStop(0,`rgba(60,231,210,${restoration*.08})`);
      joy.addColorStop(.5,`rgba(255,79,184,${restoration*.07})`);
      joy.addColorStop(1,`rgba(255,230,109,${restoration*.09})`);
      c.fillStyle=joy;c.fillRect(0,0,W,H);
    }

    const sunAlpha=.62+restoration*.28;
    c.fillStyle=`rgba(255,244,190,${sunAlpha})`;
    c.shadowColor='rgba(255,230,109,.45)';
    c.shadowBlur=0;
    c.beginPath();c.arc(1080,135,58+restoration*5,0,Math.PI*2);c.fill();
    c.shadowBlur=0;

    const cloudAlpha=this.weatherMode==='softClouds'?.44:.30;
    for(let i=0;i<4;i++){
      const x=((i*390+t*.012)-this.camera*.05)%1600-150;
      c.fillStyle=`rgba(255,255,255,${cloudAlpha})`;
      c.beginPath();c.ellipse(x,170+i*35,90,24,0,0,Math.PI*2);c.fill();
    }

    if(restoration>.48){
      c.strokeStyle=`rgba(255,255,255,${.16+restoration*.18})`;
      c.lineWidth=3;
      c.beginPath();
      c.arc(860,390,210,Math.PI*1.13,Math.PI*1.87);
      c.stroke();
    }
  }
  drawWorld(t){
    window.QuestSoCalArt?.begin();
    for(const z of ZONES)if(z.end>=this.camera-200&&z.start<=this.camera+W+200)this.drawZone(z,t);
    if(this.player.x>=5000&&this.player.x<5600){this.ctx.fillStyle='#27233e';this.ctx.fillRect(5060,340,235,35);this.ctx.fillStyle='#ffe5ae';this.ctx.font='bold 20px monospace';this.ctx.fillText('WEST HOLLYWOOD',5070,365)}
    this.drawGround();
    QuestMaterials.atmosphere(this.ctx,'socal',this.camera,t,this.state.beacons>0||this.encounters.queenComplete);
    for(const p of this.platforms){if(p.x+p.w<this.camera-160||p.x>this.camera+W+160)continue;if(window.QuestSoCalArt?.platform(this.ctx,this,p,t))continue;QuestMaterials.slab(this.ctx,p.x,p.y,p.w,p.h,p.x>=6600?'roof':QuestMaterials.districtKind(p.x));}
  }
  drawGround(){
    for(const z of ZONES){if(window.QuestSoCalArt?.ground(this.ctx,this,z))continue;const left=Math.max(z.start,Math.floor((this.camera-160)/64)*64),right=Math.min(z.end,Math.ceil((this.camera+W+160)/64)*64);if(right>left)QuestMaterials.districtGround(this.ctx,left,FLOOR,right-left,H-FLOOR,QuestMaterials.districtKind(z.start));}
    window.QuestSoCalArt?.groundJoins(this.ctx,this);
  }
  drawZone(z,t){const c=this.ctx;if(window.QuestSoCalArt?.zone(c,this,z,t)){if(z.id==='hillcrest'){this.rainbowCrosswalk(2050);this.drawHillcrestSign()}else if(z.id==='hollywood')this.text('HOLLYWOOD',5580,290,42,'rgba(255,255,255,.8)','center');else if(z.id==='la')this.drawLosAngelesLandmarks();return}if(z.id==='home'){const im=this.images.home;if(!QuestMasterArt.status().loaded){if(im?.complete&&im.naturalWidth)c.drawImage(im,0,0,1450,720);else this.house(150)}}else if(z.id==='hillcrest'){for(let x=z.start+80;x<z.end;x+=280)this.storefront(x,430,(x/280)%2?'#ff4fb8':'#3ce7d2');this.rainbowCrosswalk(2050);this.drawHillcrestSign()}else if(z.id==='pch'){if(!QuestMasterArt.status().loaded){c.fillStyle='#1aa8c7';c.fillRect(z.start,405,z.end-z.start,215);}for(let x=z.start;x<z.end;x+=170){c.strokeStyle='rgba(255,255,255,.55)';c.lineWidth=5;c.beginPath();c.arc(x,470+Math.sin(t*.002+x)*18,90,3.5,5.9);c.stroke()}for(let x=z.start+180;x<z.end;x+=430)this.palm(x,520)}else if(z.id==='hollywood'){for(let x=z.start+100;x<z.end;x+=260)this.storefront(x,340,x<5600?'#c16caa':'#b99462',x<5600?'WEHO':'STUDIO');this.text('HOLLYWOOD',5580,290,42,'rgba(255,255,255,.8)','center')}else{this.drawLosAngeles(t,z)}}
  drawLosAngelesLandmarks(){
    const c=this.ctx;
    const rainbow=['#ff4b4b','#ff9f43','#ffe66d','#49d17d','#45a3ff','#a55cff'];
    // Original geographic gateway; scenery only, with no collision or progression changes.
    c.save();c.fillStyle='#111327';c.fillRect(6780,354,360,108);rainbow.forEach((co,i)=>{c.fillStyle=co;c.fillRect(6786,360+i*7,348,7)});
    c.fillStyle='#111327';c.fillRect(6786,404,348,52);c.font='bold 29px monospace';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#fff5cf';c.fillText('CITY OF ANGELS',6960,430);
    c.fillStyle='#14162b';c.fillRect(7380,298,400,160);c.fillRect(7394,458,12,60);c.fillRect(7754,458,12,60);
    c.strokeStyle='#56e5ea';c.lineWidth=4;c.strokeRect(7386,304,388,148);c.strokeStyle='#ff69bd';c.lineWidth=3;c.strokeRect(7394,312,372,132);
    c.font='bold 48px monospace';c.fillStyle='#e4ffff';c.fillText('DOWNTOWN LA',7580,347);c.font='bold 34px monospace';c.fillStyle='#ff8dcc';c.fillText('PRIDE LIVES HERE',7580,389);
    c.font='bold 14px monospace';c.fillStyle='#fff5cf';c.fillText('3Dudes1Life  > CITY HALL',7580,425);c.restore();
    this.text(this.state.cards===6&&this.state.beacons===3?'CITY HALL OPEN':'RESTORE COLOR',7902,600,12,'#fff','center');
    c.save();c.fillStyle='rgba(30,23,37,.86)';c.fillRect(8200,311,300,27);this.text('LOS ANGELES CITY HALL',8350,331,18,'#fff5cf','center');c.restore();
  }
  drawLosAngeles(t,z){
    const c=this.ctx;
    const skyline=[[6660,265,165,355],[6840,330,120,290],[6990,205,175,415],[7185,300,130,320],[7340,155,190,465],[7550,285,145,335],[7720,225,150,395],[8720,280,180,340],[8910,190,180,430]];
    for(const [x,y,w,h] of skyline){
      const g=c.createLinearGradient(x,y,x,y+h);g.addColorStop(0,'#30244e');g.addColorStop(1,'#15152e');c.fillStyle=g;c.fillRect(x,y,w,h);
      c.fillStyle='rgba(255,218,111,.60)';for(let wy=y+28;wy<y+h-25;wy+=38)for(let wx=x+22;wx<x+w-18;wx+=42)if((wx+wy)%3)c.fillRect(wx,wy,18,11);
      if(x+w>=this.camera-160&&x<=this.camera+W+160)QuestMaterials.building(c,x,y,w,h);
    }
    c.fillStyle='#231c3e';c.fillRect(7340,112,190,55);c.beginPath();c.moveTo(7365,112);c.lineTo(7435,72);c.lineTo(7505,112);c.fill();
    c.fillStyle='#d9d4ca';c.fillRect(7970,285,185,335);c.fillStyle='#eee8dc';c.beginPath();c.moveTo(7995,285);c.lineTo(8062,205);c.lineTo(8130,285);c.fill();c.fillStyle='#887a70';c.fillRect(8022,330,82,290);
    c.fillStyle='#26243c';c.fillRect(6600,565,2600,55);c.fillStyle='#494765';c.fillRect(6600,590,2600,30);c.strokeStyle='rgba(255,255,255,.48)';c.lineWidth=5;c.setLineDash([55,35]);c.beginPath();c.moveTo(6600,604);c.lineTo(9200,604);c.stroke();c.setLineDash([]);
    const cars=['#ff4f72','#3ce7d2','#ffe66d','#8d5cff','#f7f7f7'];for(let i=0;i<9;i++){const x=6600+((i*390+t*(.12+i*.018))%2550),y=572+(i%2)*25;c.fillStyle=cars[i%cars.length];c.beginPath();c.roundRect(x,y,78,24,8);c.fill();c.fillStyle='rgba(255,255,255,.75)';c.fillRect(x+55,y+6,15,6)}
    for(let x=6720;x<7900;x+=310)this.palm(x,520);
    const rainbow=['#ff4b4b','#ff9f43','#ffe66d','#49d17d','#45a3ff','#a55cff'];
    // Original geographic gateway; scenery only, with no collision or progression changes.
    c.save();c.fillStyle='#111327';c.fillRect(6780,354,360,108);rainbow.forEach((co,i)=>{c.fillStyle=co;c.fillRect(6786,360+i*7,348,7)});
    c.fillStyle='#111327';c.fillRect(6786,404,348,52);c.font='bold 29px monospace';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#fff5cf';c.fillText('CITY OF ANGELS',6960,430);
    c.fillStyle='#14162b';c.fillRect(7380,298,400,160);c.fillRect(7394,458,12,60);c.fillRect(7754,458,12,60);
    c.strokeStyle='#56e5ea';c.lineWidth=4;c.strokeRect(7386,304,388,148);c.strokeStyle='#ff69bd';c.lineWidth=3;c.strokeRect(7394,312,372,132);
    c.font='bold 48px monospace';c.fillStyle='#e4ffff';c.fillText('DOWNTOWN LA',7580,347);c.font='bold 34px monospace';c.fillStyle='#ff8dcc';c.fillText('PRIDE LIVES HERE',7580,389);
    c.font='bold 14px monospace';c.fillStyle='#fff5cf';c.fillText('3Dudes1Life  > CITY HALL',7580,425);c.restore();
    c.fillStyle='rgba(18,13,35,.90)';c.beginPath();c.roundRect(7830,410,145,210,18);c.fill();rainbow.forEach((co,i)=>{c.fillStyle=co;c.fillRect(7850+i*18,438,14,142)});this.text(this.state.cards===6&&this.state.beacons===3?'CITY HALL OPEN':'RESTORE COLOR',7902,600,12,'#fff','center');
    // Remastered City Hall: layered stone, depth, windows, stairs and architectural trim.
    c.save();
    const hallX=8000,hallY=300,hallW=700,hallH=320;
    const shadow=c.createLinearGradient(hallX,hallY,hallX,hallY+hallH);
    shadow.addColorStop(0,'#f2eadf');shadow.addColorStop(.55,'#d9ccbc');shadow.addColorStop(1,'#aa9a89');
    c.shadowColor='rgba(9,6,24,.42)';c.shadowBlur=0;c.shadowOffsetY=16;
    c.fillStyle=shadow;c.beginPath();c.roundRect(hallX,hallY,hallW,hallH,22);c.fill();
    c.shadowBlur=0;c.shadowOffsetY=0;

    // Pediment and layered roof.
    const roof=c.createLinearGradient(8000,165,8700,300);
    roof.addColorStop(0,'#fff7ec');roof.addColorStop(.55,'#eadfce');roof.addColorStop(1,'#cfc0ad');
    c.fillStyle=roof;c.beginPath();c.moveTo(7988,302);c.lineTo(8350,154);c.lineTo(8712,302);c.closePath();c.fill();
    c.strokeStyle='rgba(95,76,67,.28)';c.lineWidth=3;c.stroke();
    c.fillStyle='#d4c6b5';c.fillRect(8172,245,356,68);
    c.fillStyle='rgba(255,255,255,.58)';c.fillRect(8184,252,332,8);
    this.text('LOS ANGELES CITY HALL',8350,279,29,'#514644','center');

    // Recessed façade bays and windows.
    for(let bay=0;bay<5;bay++){
      const bx=8052+bay*122;
      const recess=c.createLinearGradient(bx,326,bx+78,326);
      recess.addColorStop(0,'#b9aa99');recess.addColorStop(.5,'#e7ded2');recess.addColorStop(1,'#b5a594');
      c.fillStyle=recess;c.fillRect(bx,328,80,248);
      c.fillStyle='rgba(40,31,58,.34)';c.fillRect(bx+18,370,44,104);
      c.fillStyle='rgba(255,230,109,.18)';c.fillRect(bx+22,374,36,96);
    }

    // Columns with caps, bases and soft side shading.
    for(let x=8060;x<=8620;x+=112){
      const col=c.createLinearGradient(x,0,x+44,0);
      col.addColorStop(0,'#cfc2b4');col.addColorStop(.28,'#fffaf2');col.addColorStop(.72,'#f0e7dc');col.addColorStop(1,'#b7a796');
      c.fillStyle=col;c.fillRect(x,330,44,250);
      c.fillStyle='#c4b4a2';c.fillRect(x-10,318,64,18);c.fillRect(x-8,575,60,19);
      c.fillStyle='rgba(255,255,255,.55)';c.fillRect(x+7,337,6,232);
    }

    // Steps and plaza shadows.
    for(let i=0;i<4;i++){
      c.fillStyle=`rgba(${182-i*8},${169-i*7},${153-i*6},1)`;
      c.fillRect(7978-i*7,588+i*8,744+i*14,12);
    }
    c.fillStyle='rgba(35,26,52,.18)';c.fillRect(8012,600,676,20);
    c.restore();
  }

  drawLivingWorld(t){
    const c=this.ctx;
    const level=this.restorationLevel();
    if(level<=.01)return;

    c.save();

    c.globalCompositeOperation='screen';
    const wash=c.createLinearGradient(this.camera,180,this.camera,FLOOR);
    wash.addColorStop(0,`rgba(255,230,109,${.025+.055*level})`);
    wash.addColorStop(.55,`rgba(60,231,210,${.018+.045*level})`);
    wash.addColorStop(1,`rgba(255,79,184,${.012+.03*level})`);
    c.fillStyle=wash;
    c.fillRect(this.camera,0,W,H);
    c.globalCompositeOperation='source-over';

    // Flowers bloom progressively along the route.
    const flowerCount=Math.floor(14+level*42);
    const flowerColors=['#ff4fb8','#ffe66d','#3ce7d2','#8d5cff','#ff8f5c'];
    for(let i=0;i<flowerCount;i++){
      const x=260+i*173+(i%3)*31;
      if(x<this.camera-40||x>this.camera+W+40)continue;
      if(x/WORLD>level+.16)continue;
      const sway=Math.sin(t*.0028+i)*2.5;
      const y=FLOOR-4;
      c.strokeStyle='rgba(53,139,91,.92)';
      c.lineWidth=2;
      c.beginPath();
      c.moveTo(x,y);
      c.quadraticCurveTo(x+sway,y-13,x+sway*.6,y-25);
      c.stroke();
      c.fillStyle=flowerColors[i%flowerColors.length];
      for(let p=0;p<5;p++){
        const a=p*Math.PI*2/5+t*.00025;
        c.beginPath();
        c.arc(x+sway*.6+Math.cos(a)*5,y-25+Math.sin(a)*5,3.7,0,Math.PI*2);
        c.fill();
      }
      c.fillStyle='#fff5b8';
      c.beginPath();c.arc(x+sway*.6,y-25,3,0,Math.PI*2);c.fill();
    }

    // Pride flags appear only after restoration reaches each area.
    const flags=[
      {x:1220,min:.12},{x:2280,min:.24},{x:3260,min:.40},
      {x:4720,min:.52},{x:6100,min:.67},{x:7480,min:.82}
    ];
    const rainbow=['#ff4b4b','#ff9f43','#ffe66d','#49d17d','#45a3ff','#a55cff'];
    for(const flag of flags){
      if(level<flag.min||flag.x<this.camera-100||flag.x>this.camera+W+100)continue;
      c.strokeStyle='rgba(245,245,255,.88)';
      c.lineWidth=5;
      c.beginPath();c.moveTo(flag.x,FLOOR);c.lineTo(flag.x,FLOOR-112);c.stroke();
      const wave=Math.sin(t*.004+flag.x)*4;
      rainbow.forEach((color,i)=>{
        c.fillStyle=color;
        c.beginPath();
        c.moveTo(flag.x+3,FLOOR-108+i*7);
        c.quadraticCurveTo(flag.x+39+wave,FLOOR-113+i*7,flag.x+76,FLOOR-105+i*7);
        c.lineTo(flag.x+76,FLOOR-98+i*7);
        c.quadraticCurveTo(flag.x+39+wave,FLOOR-106+i*7,flag.x+3,FLOOR-101+i*7);
        c.closePath();
        c.fill();
      });
    }

    // Simple cheering neighbors.
    const neighbors=[
      {x:1460,min:.18,shirt:'#ff4fb8'},
      {x:3150,min:.38,shirt:'#3ce7d2'},
      {x:5050,min:.58,shirt:'#ffe66d'},
      {x:6760,min:.76,shirt:'#8d5cff'},
      {x:7750,min:.90,shirt:'#ff8f5c'}
    ];
    for(const n of neighbors){
      if(level<n.min||n.x<this.camera-80||n.x>this.camera+W+80)continue;
      const bounce=Math.sin(t*.006+n.x)*3;
      c.fillStyle='rgba(0,0,0,.14)';
      c.beginPath();c.ellipse(n.x,FLOOR-2,18,5,0,0,Math.PI*2);c.fill();
      c.fillStyle='#c88f6b';
      c.beginPath();c.arc(n.x,FLOOR-57+bounce,10,0,Math.PI*2);c.fill();
      c.fillStyle=n.shirt;
      c.beginPath();c.roundRect(n.x-12,FLOOR-47+bounce,24,31,7);c.fill();
      c.strokeStyle='#c88f6b';c.lineWidth=5;
      c.beginPath();
      c.moveTo(n.x-8,FLOOR-40+bounce);c.lineTo(n.x-18,FLOOR-58+bounce-Math.sin(t*.01)*5);
      c.moveTo(n.x+8,FLOOR-40+bounce);c.lineTo(n.x+18,FLOOR-58+bounce+Math.sin(t*.01)*5);
      c.stroke();
      c.strokeStyle='#30233d';c.lineWidth=5;
      c.beginPath();
      c.moveTo(n.x-6,FLOOR-17+bounce);c.lineTo(n.x-8,FLOOR);
      c.moveTo(n.x+6,FLOOR-17+bounce);c.lineTo(n.x+8,FLOOR);
      c.stroke();
    }

    for(const s of this.ambientSparkles){
      const alpha=clamp(s.life/80,0,.8);
      c.globalAlpha=alpha;
      c.fillStyle=s.color;
      c.shadowColor=s.color;
      c.shadowBlur=0;
      c.beginPath();
      c.arc(s.x,s.y,s.s,0,Math.PI*2);
      c.fill();
    }
    c.globalAlpha=1;c.shadowBlur=0;

    if(this.worldPulse>0){
      const alpha=clamp(this.worldPulse/30,0,.22);
      c.globalCompositeOperation='screen';
      c.fillStyle=`rgba(255,255,255,${alpha})`;
      c.fillRect(this.camera,0,W,H);
    }

    c.restore();
  }

  drawBeagle(x,y,t,variant='rigsby',flip=false){
    window.QuestCore.drawBeagle(this.ctx,x,y,t,variant,flip);
  }

  drawCinematicLife(t){
    const c=this.ctx;
    const z=this.zone();

    // Road traffic, bikes and distant life stay behind gameplay.
    c.save();
    c.globalAlpha=.72;
    const traffic=[
      {base:1650,speed:.020,color:'#ff4fb8'},
      {base:3400,speed:.027,color:'#3ce7d2'},
      {base:5200,speed:.018,color:'#ffe66d'},
      {base:6840,speed:.024,color:'#8d5cff'}
    ];
    for(const car of traffic){
      const zoneStart=ZONES.find(q=>car.base>=q.start&&car.base<q.end)?.start||0;
      const zoneEnd=ZONES.find(q=>car.base>=q.start&&car.base<q.end)?.end||WORLD;
      const span=Math.max(300,zoneEnd-zoneStart);
      const x=zoneStart+((car.base-zoneStart+t*car.speed)%span);
      if(x<this.camera-100||x>this.camera+W+100)continue;
      c.fillStyle=car.color;
      c.beginPath();c.roundRect(x,FLOOR-31,78,22,8);c.fill();
      c.fillStyle='rgba(255,255,255,.55)';
      c.fillRect(x+18,FLOOR-27,20,7);
      c.fillStyle='#171326';
      c.beginPath();c.arc(x+18,FLOOR-7,7,0,Math.PI*2);c.arc(x+61,FLOOR-7,7,0,Math.PI*2);c.fill();
    }
    c.restore();

    // Ocean foam and shimmer become more cinematic on the PCH.
    if(z.id==='pch'){
      c.save();
      c.globalCompositeOperation='screen';
      for(let i=0;i<7;i++){
        const y=448+i*23;
        c.strokeStyle=`rgba(255,255,255,${.13+i*.018})`;
        c.lineWidth=2+i*.25;
        c.beginPath();
        for(let x=Math.floor(this.camera/35)*35-70;x<this.camera+W+70;x+=35){
          c.lineTo(x,y+Math.sin(x*.018+t*.003+i)*7);
        }
        c.stroke();
      }
      c.fillStyle='rgba(255,244,184,.13)';
      for(let i=0;i<9;i++){
        const x=this.camera+((i*177+t*.036)%W);
        c.beginPath();c.ellipse(x,470+(i%3)*35,35,4,0,0,Math.PI*2);c.fill();
      }
      c.restore();
    }

    // Rigsby is rendered once by drawRigsby(). Zoey appears only after rescue.
    if(this.state.zoeyUnlocked&&!this.finale.active&&!this.finale.complete){
      this.drawBeagle(this.zoey.x,this.zoey.y,t,'zoey',this.zoey.x>this.player.x);
      if(this.zoey.heart>0){
        c.save();
        c.globalAlpha=clamp(this.zoey.heart/55,0,1);
        this.text('♥',this.zoey.x+27,this.zoey.y-15,26,'#ff6b9d','center');
        c.restore();
      }
    }

    // Paw-print markers make Rigsby's secret path legible.
    for(const site of this.secretSites){
      if(site.found||Math.abs(site.x-this.rigsby.x)>240)continue;
      c.save();
      c.globalAlpha=.28+.25*Math.sin(t*.006);
      this.text('🐾',site.x,site.y-18,25,'#ffe66d','center');
      c.restore();
    }

    // Character-specific switch cue. Daniel intentionally has no body-centered effect.
    if(this.switchBurst>0&&this.state.dude!==1){
      const progress=clamp(this.switchBurst/18,0,1),radius=(1-progress)*48+12;
      c.save();c.globalCompositeOperation='screen';c.globalAlpha=progress;
      if(this.state.dude===0){
        c.strokeStyle='#ffe66d';c.lineWidth=3;c.beginPath();c.arc(this.player.x+22,this.player.y+38,radius,0,Math.PI*2);c.stroke();
      }else{
        c.strokeStyle='#ff9a3c';c.lineWidth=3;c.setLineDash([5,7]);c.beginPath();c.arc(this.player.x+22,this.player.y+55,radius*.78,0,Math.PI*2);c.stroke();c.setLineDash([]);
      }
      c.restore();
    }
  }

  drawHeroShots(t){
    QuestCore.drawDanielCast(this.ctx,this.player,this.danielCast);
    QuestCore.drawHeroShots(this.ctx,this.heroShots,t);
  }
  drawPositiveFields(t){QuestCore.drawPositiveFields(this.ctx,this.positiveFields,t)}
  drawCookieBombs(t){QuestCore.drawCookieBombs(this.ctx,this.cookieBombs,t)}

  drawEnemyShots(t){
    const c=this.ctx;
    for(const s of this.enemyShots){
      c.save();
      c.shadowColor=s.reflected?'#3ce7d2':s.type==='pamphlet'?'#ff4fb8':'#c7b7a2';
      c.shadowBlur=0;
      if(s.type==='flamingScroll'){c.fillStyle=s.reflected?'#3ce7d2':'#ff783e';c.fillRect(s.x-3,s.y-4,s.w+6,s.h+8);c.fillStyle='#ffe66d';c.fillRect(s.x+2,s.y-7,s.w-4,10);c.fillStyle='#ffe2ae';c.fillRect(s.x,s.y,s.w,s.h);c.fillStyle='#8c5c52';c.fillRect(s.x+4,s.y+6,s.w-8,2);c.fillRect(s.x+4,s.y+12,s.w-8,2);
      }else if(s.type==='pamphlet'){
        c.translate(s.x+s.w/2,s.y+s.h/2);
        c.rotate(Math.sin(t*.014+s.x)*.18);
        c.fillStyle=s.reflected?'#3ce7d2':'#eee1cd';
        c.beginPath();c.roundRect(-s.w/2,-s.h/2,s.w,s.h,4);c.fill();
        c.strokeStyle='#8b4a61';c.lineWidth=2;c.stroke();
        this.text((s.label||'NO PRIDE').slice(0,10),0,0,7,'#624450','center');
      }else{
        c.fillStyle=s.reflected?'#3ce7d2':'#d5c6b1';
        c.beginPath();c.roundRect(s.x,s.y,s.w,s.h,7);c.fill();
        if(s.type==='fine')this.text(s.label||'FINE',s.x+s.w/2,s.y+s.h/2,9,'#554843','center');
      }
      c.restore();
    }
  }
  house(x){const c=this.ctx;c.fillStyle='#fff1dc';c.fillRect(x+90,330,560,290);c.fillStyle='#37263f';c.beginPath();c.moveTo(x,340);c.lineTo(x+370,120);c.lineTo(x+740,340);c.fill();c.fillStyle='#573344';c.fillRect(x+170,420,140,200);c.fillStyle='#54cbe0';c.fillRect(x+400,420,180,110)}
  storefront(x,y,color,label=null){const c=this.ctx;c.fillStyle='#302443';c.fillRect(x-3,y-3,226,FLOOR-y+3);c.fillStyle='#4a354e';c.fillRect(x,y,220,FLOOR-y);for(let yy=y+30;yy<FLOOR;yy+=15){c.fillStyle=yy%30?'#51394f':'#5b4058';c.fillRect(x+3,yy,214,2);for(let xx=x+8+(yy%30?0:18);xx<x+215;xx+=36)c.fillRect(xx,yy,2,15)}
    c.fillStyle=color;c.fillRect(x,y,220,24);for(let xx=0;xx<220;xx+=22){c.fillStyle=xx%44?'#e9c8b0':color;c.fillRect(x+xx,y+20,22,13)}c.fillStyle='#211c35';c.fillRect(x,y+33,220,6);
    for(const wx of [x+22,x+121]){c.fillStyle='#d9c5ad';c.fillRect(wx-3,y+52,76,87);c.fillStyle='#33687c';c.fillRect(wx,y+55,70,80);c.fillStyle='#70b8c5';c.fillRect(wx+4,y+59,62,24);c.fillStyle='#9fd1d2';c.fillRect(wx+8,y+61,4,53);c.fillRect(wx+14,y+61,3,32);c.fillStyle='#363450';c.fillRect(wx+34,y+55,4,80);c.fillRect(wx,y+92,70,4);}
    c.fillStyle='#cfa87f';c.fillRect(x+84,FLOOR-95,54,95);c.fillStyle='#241e36';c.fillRect(x+89,FLOOR-91,44,91);c.fillStyle='#92bac5';c.fillRect(x+94,FLOOR-85,34,47);c.fillStyle='#ffe1a4';c.fillRect(x+125,FLOOR-33,4,4);c.fillStyle='#d6b597';c.fillRect(x+78,FLOOR-6,66,6);
    c.fillStyle='#fff0da';c.font='bold 15px monospace';c.textAlign='center';c.fillText(label||(x%560?'CAFÉ':'PRIDE'),x+110,y+170);c.fillStyle='#29243d';c.fillRect(x+8,FLOOR-28,27,28);c.fillStyle='#427b63';for(let i=0;i<4;i++)c.fillRect(x+5+i*7,FLOOR-38-i%2*7,10,15);
    QuestMaterials.facade(c,x,y,220,FLOOR-y,x<3300?'walk':'studio');
    c.fillStyle='#e5d2be';c.fillRect(x+203,y+43,3,68);['#ec5a77','#eda655','#eddb78','#6ac18a','#69a7ce','#aa7bc7'].forEach((co,i)=>{c.fillStyle=co;c.fillRect(x+168,y+45+i*5,35,5)});
  }
  // Original pixel interpretation of the suspended University/Fifth gateway sign.
  drawHillcrestSign(){const c=this.ctx,x=1940,y=242,w=430;this.hillcrestSignBounds={x,y,w,h:94,label:'HILLCREST'};
    c.fillStyle='#212539';c.fillRect(x-45,y+8,10,370);c.fillRect(x+w+35,y+8,10,370);c.fillRect(x-40,y+8,w+80,5);
    const letters={H:['101','101','101','111','101','101','101'],I:['111','010','010','010','010','010','111'],L:['100','100','100','100','100','100','111'],C:['111','100','100','100','100','100','111'],R:['110','101','101','110','101','101','101'],E:['111','100','100','110','100','100','111'],S:['111','100','100','111','001','001','111'],T:['111','010','010','010','010','010','010']};
    [...'HILLCREST'].forEach((letter,i)=>{const px=x+13+i*45,py=y+Math.round(Math.abs(i-4)*6);c.fillStyle='#101421';c.fillRect(px-8,py-8,44,72);c.fillStyle='#cb326c';c.fillRect(px-5,py-5,38,65);c.fillStyle='#21152c';c.fillRect(px-2,py-2,32,59);letters[letter].forEach((row,yy)=>[...row].forEach((v,xx)=>{if(v==='1'){c.fillStyle='#ff79bd';c.fillRect(px+xx*8,py+yy*7,7,6);c.fillStyle='#ffeaf4';c.fillRect(px+xx*8+2,py+yy*7,3,5)}}));});
    for(const px of [x-35,x+w+35]){c.fillStyle='#172235';c.fillRect(px,y+118,5,130);['#ee496c','#ffad54','#ffe887','#65d49a','#68bce6','#b279dd'].forEach((co,i)=>{c.fillStyle=co;c.fillRect(px+5,y+122+i*7,58,7)});}
  }
  rainbowCrosswalk(x){const colors=['#ff4b4b','#ff9f43','#ffe66d','#49d17d','#45a3ff','#a55cff'];colors.forEach((co,i)=>{this.ctx.fillStyle=co;this.ctx.fillRect(x+i*45,FLOOR-18,38,18)})}
  palm(x,y){if(QuestMasterArt.canopy(this.ctx,Math.floor(x/100)%2?4:5,x,y+100,250+Math.floor(x/100)%3*12,this.clock.time,Math.floor(x/100)))return;const c=this.ctx;c.strokeStyle='#70513f';c.lineWidth=13;c.beginPath();c.moveTo(x,y+100);c.quadraticCurveTo(x-10,y+20,x,y-70);c.stroke();c.fillStyle='#20734f';for(let i=0;i<7;i++){c.save();c.translate(x,y-70);c.rotate(i*Math.PI/3.5);c.beginPath();c.ellipse(0,-48,12,58,0,0,Math.PI*2);c.fill();c.restore()}}
  drawCollectibles(t){for(const c of this.cards){if(c.taken)continue;const y=c.y+Math.round(Math.sin(t*.004+c.x)*2)*4;this.ctx.save();this.ctx.shadowColor='#ffe66d';this.ctx.shadowBlur=0;this.ctx.fillStyle='#171128';this.ctx.beginPath();this.ctx.roundRect(c.x,y,c.w,c.h,7);this.ctx.fill();['#ff4b4b','#ff9f43','#ffe66d','#49d17d','#45a3ff','#a55cff'].forEach((co,i)=>{this.ctx.fillStyle=co;this.ctx.fillRect(c.x+7,y+8+i*5,c.w-14,5)});this.ctx.restore()}for(const b of this.beacons){const pulse=.8+.18*Math.sin(t*.006+b.x);this.ctx.save();this.ctx.translate(b.x+27,b.y+46);this.ctx.shadowColor=b.on?'#3ce7d2':'#7d708a';this.ctx.shadowBlur=0;this.ctx.fillStyle=b.on?'#3ce7d2':'#665a78';this.ctx.beginPath();this.ctx.moveTo(0,-45);this.ctx.lineTo(25,0);this.ctx.lineTo(0,45);this.ctx.lineTo(-25,0);this.ctx.closePath();this.ctx.fill();if(b.on){this.ctx.globalAlpha=.25;this.ctx.scale(1.5*pulse,1.5*pulse);this.ctx.fill()}this.ctx.restore()}}
  drawEnemies(t){
    const c=this.ctx;QuestMasterArt.drawDefeats(c,t);
    for(const e of this.enemies){
      if(!e.alive)continue;
      const artId=e.type==='judge'?'court-judge':e.type==='flamingLaw'?'flaming-law':e.type==='protester'||e.type==='leadProtester'?'beige-bot':Math.round(e.min||0)%3===0?'hoa-drone':'beige-bot';
      if(QuestMasterArt.draw(c,artId,e.x+e.w/2,e.y+e.h,t,e.type==='judge'?106:e.h+26,{grounded:artId!=='hoa-drone'&&(e.type!=='flamingLaw'||e.y+e.h>=e.floor-1),moving:Math.abs(e.vx)>0,flip:e.warned||t<(e.animUntil||0)?this.player.x<e.x:e.vx<0,flash:e.hitFlash>0,pose:e.hitFlash>0?'hurt':e.type==='judge'&&t<(e.spawnedAt||0)+600?'transform':e.warned?'prepare':t<(e.animUntil||0)?'attack':null})){if(e.warned)QuestMasterArt.warning(c,e.x+e.w/2,e.y-30);if(e.signUp){c.fillStyle='#2b233e';c.fillRect(e.x-8,e.y-30,e.w+16,20);c.fillStyle='#fff';c.font='bold 12px monospace';c.textAlign='center';c.fillText('SHIELD '+e.signHp,e.x+e.w/2,e.y-15)}continue;}
      if(e.warned){c.fillStyle='#f8e858';c.fillRect(e.x+e.w/2-4,e.y-32,8,16);c.fillRect(e.x+e.w/2-4,e.y-12,8,4)}
      const reactionY=e.heartHeld>0?Math.sin(t*.02+e.x)*5:0;
      c.save();c.translate(0,-reactionY);if(e.hitFlash>0)c.globalAlpha=Math.floor(e.hitFlash/3)%2?.45:1;
      if(e.type==='flamingLaw'||e.type==='judge'){
        const x=Math.round(e.x),y=Math.round(e.y);c.fillStyle='#21172d';c.fillRect(x-2,y-2,e.w+4,e.h+4);
        if(e.type==='judge'){c.fillStyle='#3f304e';c.fillRect(x,y+26,e.w,e.h-26);c.fillStyle='#e6bd98';c.fillRect(x+8,y+6,30,28);c.fillStyle='#f0e4d1';c.fillRect(x+8,y,30,10);c.fillStyle='#fff';c.fillRect(x+18,y+37,10,16);c.fillStyle='#392239';c.fillRect(x+12,y+15,5,5);c.fillRect(x+28,y+15,5,5);c.fillStyle='#d6a654';c.fillRect(x+37,y+50,18,7)}
        else{c.fillStyle='#ffe2ae';c.fillRect(x,y+10,e.w,e.h-18);c.fillStyle='#d79248';for(let i=0;i<3;i++)c.fillRect(x+8,y+34+i*5,26,2);c.fillStyle='#301d30';c.fillRect(x+8,y+22,6,6);c.fillRect(x+28,y+22,6,6);c.fillRect(x+10,y+e.h-7,7,10);c.fillRect(x+28,y+e.h-7,7,10);for(let i=0;i<5;i++){c.fillStyle=i%2?'#ffe66d':'#ff7638';c.fillRect(x+i*8,y-6+(Math.floor(t/110+i)%3)*4,6,16)}}
        c.restore();continue;
      }
      if(e.type==='protester'||e.type==='leadProtester'){
        const lead=e.type==='leadProtester';
        const bob=Math.sin(t*.006+e.x)*2;
        c.save();
        c.fillStyle='rgba(0,0,0,.22)';
        c.beginPath();c.ellipse(e.x+e.w/2,FLOOR-2,e.w*.48,8,0,0,Math.PI*2);c.fill();

        // Legs and body.
        c.strokeStyle='#382d3d';c.lineWidth=lead?8:7;
        c.beginPath();
        c.moveTo(e.x+e.w*.38,e.y+e.h*.72+bob);c.lineTo(e.x+e.w*.31,FLOOR);
        c.moveTo(e.x+e.w*.62,e.y+e.h*.72+bob);c.lineTo(e.x+e.w*.69,FLOOR);
        c.stroke();
        c.fillStyle=e.shirt||'#66535f';
        c.beginPath();c.roundRect(e.x+10,e.y+32+bob,e.w-20,e.h*.52,lead?12:9);c.fill();

        // Generic cartoon face.
        c.fillStyle='#b97857';
        c.beginPath();c.arc(e.x+e.w/2,e.y+22+bob,lead?17:14,0,Math.PI*2);c.fill();
        c.fillStyle='#2a2030';
        c.beginPath();c.arc(e.x+e.w*.43,e.y+20+bob,2.2,0,Math.PI*2);c.arc(e.x+e.w*.57,e.y+20+bob,2.2,0,Math.PI*2);c.fill();
        c.strokeStyle='#67384a';c.lineWidth=2;
        c.beginPath();c.arc(e.x+e.w/2,e.y+29+bob,6,3.35,6.05);c.stroke();

        if(lead){
          c.fillStyle='#ffe66d';
          c.beginPath();c.moveTo(e.x+18,e.y+7+bob);c.lineTo(e.x+27,e.y-10+bob);c.lineTo(e.x+38,e.y+7+bob);c.lineTo(e.x+49,e.y-10+bob);c.lineTo(e.x+60,e.y+7+bob);c.closePath();c.fill();
        }

        // The sign is a combat shield and visibly cracks before breaking.
        if(e.signUp){
          const sx=e.x-12,sy=e.y-62+bob,sw=e.w+24,sh=63;
          c.strokeStyle='#76533d';c.lineWidth=7;
          c.beginPath();c.moveTo(e.x+e.w/2,e.y+5+bob);c.lineTo(e.x+e.w/2,sy+sh);c.stroke();
          const signGradient=c.createLinearGradient(sx,sy,sx+sw,sy+sh);
          signGradient.addColorStop(0,lead?'#6d334e':'#e8dbc6');
          signGradient.addColorStop(1,lead?'#331c37':'#cbbba5');
          c.fillStyle=signGradient;
          c.beginPath();c.roundRect(sx,sy,sw,sh,7);c.fill();
          c.strokeStyle=lead?'#ffe66d':'#7b6257';c.lineWidth=3;c.stroke();

          const lines=e.sign||['NO PRIDE','ALLOWED'];
          this.text(lines[0],sx+sw/2,sy+22,lead?11:10,lead?'#fff':'#65404c','center');
          this.text(lines[1],sx+sw/2,sy+42,lead?11:10,lead?'#ffe66d':'#65404c','center');

          const maxSign=lead?2:1;
          if((e.signHp??maxSign)<maxSign){
            c.strokeStyle='#ff4fb8';c.lineWidth=3;
            c.beginPath();
            c.moveTo(sx+sw*.3,sy+4);c.lineTo(sx+sw*.48,sy+25);c.lineTo(sx+sw*.38,sy+43);c.lineTo(sx+sw*.58,sy+sh-3);
            c.stroke();
          }
        }else{
          c.strokeStyle='#76533d';c.lineWidth=5;
          c.beginPath();c.moveTo(e.x+e.w/2,e.y+8+bob);c.lineTo(e.x+e.w*.33,e.y+44+bob);c.stroke();
        }

        if(lead){
          const health=clamp(e.hp/e.maxHp,0,1);
          c.fillStyle='rgba(15,10,35,.75)';c.beginPath();c.roundRect(e.x-5,e.y-86,e.w+10,8,4);c.fill();
          c.fillStyle='#ff4fb8';c.beginPath();c.roundRect(e.x-5,e.y-86,(e.w+10)*health,8,4);c.fill();
        }
        c.restore();
        if(e.status)this.text(e.status==='COOKIE'?'🍪':'♥',e.x+e.w/2,e.y-100,16,e.status==='COOKIE'?'#ffe66d':'#ff79bd','center');
        c.restore();
        continue;
      }

      c.fillStyle='rgba(0,0,0,.2)';
      c.beginPath();c.ellipse(e.x+26,FLOOR-2,30,8,0,0,Math.PI*2);c.fill();
      const botGradient=c.createLinearGradient(e.x,e.y,e.x+e.w,e.y+e.h);
      botGradient.addColorStop(0,'#d5c7b5');botGradient.addColorStop(1,'#897b6e');
      c.fillStyle=botGradient;c.beginPath();c.roundRect(e.x,e.y,e.w,e.h,10);c.fill();
      this.text('HOA',e.x+26,e.y+38,11,'#554a45','center');
      c.fillStyle='#fff';c.fillRect(e.x+8,e.y+14,10,8);c.fillRect(e.x+34,e.y+14,10,8);
      c.fillStyle=e.hitFlash>0?'#fff':'#ff4fb8';c.fillRect(e.x+11,e.y+16,4,4);c.fillRect(e.x+37,e.y+16,4,4);
      if(e.status)this.text(e.status==='COOKIE'?'🍪':'♥',e.x+e.w/2,e.y-15,16,e.status==='COOKIE'?'#ffe66d':'#ff79bd','center');
      c.restore();
    }
  }
  drawCaptiveZoey(t){
    if(this.state.zoeyUnlocked)return;
    const c=this.ctx;
    const x=8752,y=FLOOR-112;
    c.save();

    // Warning glow and story label.
    c.fillStyle='rgba(255,79,184,.12)';
    c.beginPath();c.ellipse(x+38,y+98,75,17,0,0,Math.PI*2);c.fill();
    this.text('RESCUE ZOEY',x+38,y-20,12,'#ffe66d','center');

    // Zoey inside the cage, visibly distinct from Rigsby.
    this.drawBeagle(x+12,y+55,t,'zoey',false);

    c.strokeStyle='#6e625c';
    c.lineWidth=7;
    c.fillStyle='rgba(202,190,173,.12)';
    c.beginPath();c.roundRect(x,y,82,106,8);c.fill();c.stroke();
    c.lineWidth=5;
    for(let bar=14;bar<82;bar+=17){
      c.beginPath();c.moveTo(x+bar,y+5);c.lineTo(x+bar,y+101);c.stroke();
    }
    c.beginPath();c.moveTo(x+4,y+31);c.lineTo(x+78,y+31);c.stroke();

    c.fillStyle='#d6c8b5';
    c.beginPath();c.roundRect(x+60,y+44,18,24,4);c.fill();
    c.fillStyle='#342a29';
    c.beginPath();c.arc(x+69,y+55,3,0,Math.PI*2);c.fill();

    const pulse=.55+.35*Math.sin(t*.006);
    c.globalAlpha=pulse;
    this.text('♥',x+42,y+49,22,'#ff6b9d','center');
    c.restore();
  }

  drawBossArenaFX(t){
    if(this.zone().id!=='la')return;
    if(this.court.active){this.state.objective={title:`Court of Supremes — Phase ${this.court.phase}`,detail:this.court.drain?'Rights Drain ends in '+Math.ceil(this.court.drain/60)+' seconds. Keep moving and dodge scrolls.':'Defeat every judge with your power. Watch the yellow warning before Rights Drain.'};return;}
    const c=this.ctx;
    c.save();

    // Moving city-light reflections.
    c.globalCompositeOperation='screen';
    for(let i=0;i<12;i++){
      const x=6740+i*205;
      const pulse=.12+.09*Math.sin(t*.002+i);
      c.fillStyle=`rgba(${i%3===0?'255,79,184':i%3===1?'60,231,210':'255,230,109'},${pulse})`;
      c.fillRect(x,FLOOR-8,118,5);
    }

    const bossDamage=this.boss.alive?clamp(1-this.boss.hp/this.boss.maxHp,0,1):1;

    // City Hall regains color in real time as the Queen loses health.
    if(bossDamage>0){
      const columnColors=['#ff4fb8','#ffe66d','#3ce7d2','#8d5cff','#ff9a3c'];
      c.globalCompositeOperation='screen';
      for(let i=0;i<5;i++){
        const x=7440+i*132;
        const beam=c.createLinearGradient(x,FLOOR,x,280);
        beam.addColorStop(0,`${columnColors[i]}${Math.round(80+bossDamage*110).toString(16).padStart(2,'0')}`);
        beam.addColorStop(1,'rgba(0,0,0,0)');
        c.fillStyle=beam;
        c.fillRect(x,290,82,330);
      }
      for(let i=0;i<18;i++){
        const x=6710+i*137;
        c.fillStyle=columnColors[i%columnColors.length];
        c.globalAlpha=.08+bossDamage*.18;
        c.fillRect(x,420+(i%3)*39,38,13);
      }
      c.globalAlpha=1;
    }

    // Finale UX Remaster: fine branching fractures, impact craters, dust and exposed rainbow energy.
    if(this.cityHallDamage>0&&this.boss.alive){
      const damage=this.cityHallDamage;
      c.globalCompositeOperation='source-over';
      c.save();
      const impactPoints=[
        {x:8175,y:352,seed:1,stage:1},
        {x:8420,y:325,seed:2,stage:1},
        {x:8575,y:405,seed:3,stage:2},
        {x:8285,y:475,seed:4,stage:2},
        {x:8495,y:520,seed:5,stage:3}
      ];
      const branch=(x,y,angle,len,depth,seed)=>{
        if(depth<=0||len<5)return;
        const wobble=Math.sin(seed*12.9898+depth*3.17)*.19;
        const x2=x+Math.cos(angle+wobble)*len;
        const y2=y+Math.sin(angle+wobble)*len;
        c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.stroke();
        branch(x2,y2,angle-.48+Math.sin(seed)*.16,len*.62,depth-1,seed+1.7);
        if(depth>1)branch(x2,y2,angle+.55+Math.cos(seed)*.12,len*.47,depth-1,seed+3.1);
      };
      const visible=impactPoints.filter(p=>this.cityHallDamageStage>=p.stage);
      for(const p of visible){
        const glow=c.createRadialGradient(p.x,p.y,2,p.x,p.y,36+damage*28);
        glow.addColorStop(0,`rgba(255,230,109,${.22+damage*.24})`);
        glow.addColorStop(.45,`rgba(255,79,184,${.08+damage*.12})`);
        glow.addColorStop(1,'rgba(0,0,0,0)');
        c.fillStyle=glow;c.beginPath();c.arc(p.x,p.y,66,0,Math.PI*2);c.fill();
        c.strokeStyle=`rgba(58,45,62,${.42+damage*.35})`;
        c.lineWidth=1.15+damage*.85;c.lineCap='round';
        for(let r=0;r<5;r++)branch(p.x,p.y,-2.5+r*1.18,28+damage*24,3,p.seed+r*.73);
        c.fillStyle=`rgba(48,36,52,${.22+damage*.23})`;
        c.beginPath();c.arc(p.x,p.y,3.5+damage*4,0,Math.PI*2);c.fill();
      }

      // Architectural trim separates and falls instead of giant black holes.
      if(this.cityHallDamageStage>=2){
        c.fillStyle='rgba(91,73,72,.35)';
        c.save();c.translate(8528,302);c.rotate(.035+damage*.035);c.fillRect(-74,-5,148,10);c.restore();
        c.fillStyle='rgba(255,248,236,.28)';c.fillRect(8178,247,188,5);
      }
      if(this.cityHallDamageStage>=3){
        c.fillStyle='rgba(31,23,42,.23)';
        c.beginPath();c.moveTo(8622,321);c.lineTo(8685,312);c.lineTo(8672,366);c.lineTo(8631,352);c.closePath();c.fill();
        c.fillStyle='rgba(255,230,109,.16)';c.fillRect(8632,326,38,28);
      }

      // Dust hugs the façade and never reads like marker strokes.
      for(let i=0;i<12;i++){
        const px=8080+((i*137+t*.018)%540),py=520-(i%4)*42;
        const a=(.025+damage*.045)*(1+.35*Math.sin(t*.002+i));
        c.fillStyle=`rgba(224,211,194,${a})`;
        c.beginPath();c.ellipse(px,py,36+damage*28,11+damage*8,0,0,Math.PI*2);c.fill();
      }
      for(const d of this.cityHallDebris){
        c.save();c.translate(d.x,d.y);c.rotate(d.r);c.globalAlpha=clamp(d.life/90,0,1);
        c.fillStyle=d.color;c.beginPath();c.roundRect(-d.size/2,-d.size/3,d.size,d.size*.66,1.5);c.fill();c.restore();
      }
      c.restore();c.globalAlpha=1;
    }

    // After Zoey is rescued, rainbow energy repairs the building instead of leaving it ruined.
    if(!this.boss.alive){
      const repair=clamp(this.finale.stage>=3||this.finale.complete?1:(this.finale.timer||0)/260,0,1);
      c.save();c.globalCompositeOperation='screen';
      const repairGlow=c.createLinearGradient(8000,580,8700,180);
      repairGlow.addColorStop(0,`rgba(60,231,210,${repair*.10})`);
      repairGlow.addColorStop(.5,`rgba(255,79,184,${repair*.13})`);
      repairGlow.addColorStop(1,`rgba(255,230,109,${repair*.10})`);
      c.fillStyle=repairGlow;c.fillRect(7990,160,730,460);
      for(let i=0;i<28;i++){
        const x=8020+(i*97)%660,y=560-((i*53+t*.035)%340);
        c.fillStyle=['#ff4fb8','#3ce7d2','#ffe66d','#8d5cff'][i%4];
        c.globalAlpha=.16+.28*repair;c.beginPath();c.arc(x,y,2+(i%3),0,Math.PI*2);c.fill();
      }
      c.restore();c.globalAlpha=1;
    }

    // Queen arena spotlight.
    if(this.boss.active&&this.boss.alive){
      const glow=c.createRadialGradient(this.boss.x+60,this.boss.y+65,15,this.boss.x+60,this.boss.y+65,310);
      glow.addColorStop(0,`rgba(210,191,166,${.18+.08*Math.sin(t*.004)})`);
      glow.addColorStop(.55,'rgba(141,92,255,.06)');
      glow.addColorStop(1,'rgba(0,0,0,0)');
      c.fillStyle=glow;c.fillRect(this.boss.x-270,this.boss.y-230,660,600);

      // Rotating HOA warning rings.
      c.strokeStyle='rgba(210,191,166,.22)';
      c.lineWidth=3;
      c.setLineDash([18,12]);
      c.beginPath();c.arc(this.boss.x+60,this.boss.y+75,175+Math.sin(t*.003)*7,t*.0004,t*.0004+Math.PI*1.7);c.stroke();
      c.setLineDash([]);
    }

    // Distant protest crowd silhouettes make the approach feel populated.
    if(this.player.x>6200&&!this.state.bossDefeated){
      c.globalCompositeOperation='source-over';
      for(let i=0;i<13;i++){
        const x=6360+i*128;
        if(x<this.camera-80||x>this.camera+W+80)continue;
        const sway=Math.sin(t*.004+i)*3;
        c.fillStyle='rgba(20,14,35,.38)';
        c.beginPath();c.arc(x,FLOOR-104+sway,10,0,Math.PI*2);c.fill();
        c.fillRect(x-8,FLOOR-94+sway,16,34);
        c.strokeStyle='rgba(20,14,35,.45)';c.lineWidth=4;
        c.beginPath();c.moveTo(x,FLOOR-92+sway);c.lineTo(x+(i%2?18:-18),FLOOR-125+sway);c.stroke();
        c.fillStyle='rgba(224,208,184,.28)';
        c.fillRect(x+(i%2?5:-45),FLOOR-151+sway,43,25);
      }
    }

    if(this.arenaPulse>0&&!(this.queenShowcase?.active&&matchMedia("(prefers-reduced-motion: reduce)").matches)){
      c.fillStyle=`rgba(255,79,184,${clamp(this.arenaPulse/90,0,.18)})`;
      c.fillRect(this.camera,0,W,H);
    }
    if(this.combatFlash>0&&!(this.queenShowcase?.active&&matchMedia("(prefers-reduced-motion: reduce)").matches)){
      c.globalCompositeOperation='screen';
      c.fillStyle=`rgba(255,230,109,${clamp(this.combatFlash/80,0,.15)})`;
      c.fillRect(this.camera,0,W,H);
    }
    c.restore();
  }

  drawBoss(t){
    this.drawCaptiveZoey(t);
    if(!this.boss.alive)return;
    const c=this.ctx,b=this.boss,phase=this.boss.phase;
    if(QuestMasterArt.draw(c,'queen-beige',b.x+b.w/2,b.y+b.h,t,176,{moving:b.active,flip:b.warned||t<(b.animUntil||0)?true:b.dir<0,flash:this.queenShowcase?.active?this.bossHitFlash>10:this.bossHitFlash>0,pose:this.queenShowcase?.pose(t)||(this.bossHitFlash>0?'hurt':t<(b.transformUntil||0)?'transform':b.warned?'prepare':t<(b.animUntil||0)?'attack':null)})){if(b.warned)QuestMasterArt.warning(c,b.x+56,b.y-40);return;}
    const entrance=this.bossEntranceUntil>t;
    const entranceProgress=entrance?clamp(1-(this.bossEntranceUntil-t)/1900,0,1):1;
    const strut=Math.sin(t*.012)*3;
    const drawY=b.y+(1-entranceProgress)*95;

    c.save();
    c.translate(b.x,drawY);
    if(b.warned){c.fillStyle='#f8e858';c.fillRect(52,-40,8,20);c.fillRect(52,-12,8,4)}
    c.globalAlpha=entrance?clamp(entranceProgress*1.8,0,1):1;
    if(this.bossHitFlash>0&&Math.floor(this.bossHitFlash/3)%2)c.globalAlpha*=.4;

    const aura=phase===1?'#d8c3a6':phase===2?'#ff4fb8':'#ffe66d';
    c.shadowColor=this.boss.active?aura:'transparent';
    c.shadowBlur=0;

    // Dramatic violation-notice cape.
    c.fillStyle=phase===1?'#9d8b79':phase===2?'#8d5cff':'#ff4fb8';
    c.beginPath();
    c.moveTo(27,62);
    c.quadraticCurveTo(-28,105,-12,153);
    c.lineTo(132,153);
    c.quadraticCurveTo(148,105,94,62);
    c.closePath();
    c.fill();

    // Paper notices pinned to the cape.
    c.fillStyle='rgba(248,238,218,.86)';
    for(const [x,y,r] of [[5,93,-.12],[27,122,.06],[92,96,.11],[106,129,-.05]]){
      c.save();c.translate(x,y);c.rotate(r);c.fillRect(-11,-8,22,16);c.restore();
    }

    // Stiletto legs and shoes.
    c.strokeStyle='#c8b49e';
    c.lineWidth=11;
    c.beginPath();
    c.moveTo(44,126);c.lineTo(38+strut,164);
    c.moveTo(78,126);c.lineTo(84-strut,164);
    c.stroke();

    c.fillStyle=phase===3?'#ff284f':'#6b4b55';
    c.beginPath();c.roundRect(17+strut,157,34,11,5);c.fill();
    c.beginPath();c.roundRect(73-strut,157,34,11,5);c.fill();
    c.fillRect(45+strut,162,5,15);
    c.fillRect(101-strut,162,5,15);

    // Beige power suit with shoulder pads.
    const suit=c.createLinearGradient(18,46,104,133);
    suit.addColorStop(0,'#efe1cc');
    suit.addColorStop(.52,'#cbb79e');
    suit.addColorStop(1,'#9f8d79');
    c.fillStyle=suit;
    c.beginPath();
    c.moveTo(22,54);
    c.lineTo(5,69);
    c.lineTo(23,85);
    c.lineTo(30,132);
    c.lineTo(94,132);
    c.lineTo(101,85);
    c.lineTo(119,69);
    c.lineTo(101,54);
    c.lineTo(82,48);
    c.lineTo(42,48);
    c.closePath();
    c.fill();

    // Oversized shoulder pads.
    c.fillStyle='#eadac4';
    c.beginPath();c.ellipse(17,64,28,18,-.25,0,Math.PI*2);c.fill();
    c.beginPath();c.ellipse(107,64,28,18,.25,0,Math.PI*2);c.fill();

    // Suit lapels and belt.
    c.fillStyle='#7c6861';
    c.beginPath();c.moveTo(43,50);c.lineTo(61,82);c.lineTo(33,72);c.fill();
    c.beginPath();c.moveTo(81,50);c.lineTo(63,82);c.lineTo(91,72);c.fill();
    c.fillRect(29,105,67,10);

    // Rhinestone HOA badge.
    c.shadowColor='#ffe66d';c.shadowBlur=0;
    c.fillStyle='#ffe66d';
    c.beginPath();c.arc(83,76,13,0,Math.PI*2);c.fill();
    c.shadowBlur=0;
    c.fillStyle='#4a3d42';
    c.font='900 7px system-ui';
    c.textAlign='center';c.textBaseline='middle';
    c.fillText('HOA',83,76);

    // Neck and face.
    c.fillStyle='#b97959';c.fillRect(52,32,20,22);
    c.fillStyle='#c98767';
    c.beginPath();c.ellipse(62,28,29,31,0,0,Math.PI*2);c.fill();

    // Huge platinum drag wig.
    c.fillStyle='#f7efe6';
    const wigBumps=[[-25,-1,19],[-18,-19,21],[-2,-31,22],[18,-26,22],[28,-8,21],[20,7,18],[-18,9,18]];
    for(const [x,y,r] of wigBumps){c.beginPath();c.arc(62+x,22+y,r,0,Math.PI*2);c.fill();}
    c.fillStyle='#d7c8bd';
    c.beginPath();c.ellipse(62,4,29,12,0,0,Math.PI*2);c.fill();

    // Cat-eye sunglasses.
    c.fillStyle='#1d1730';
    c.beginPath();
    c.moveTo(35,20);c.lineTo(56,17);c.lineTo(53,31);c.lineTo(37,30);c.closePath();c.fill();
    c.beginPath();
    c.moveTo(68,17);c.lineTo(90,20);c.lineTo(87,30);c.lineTo(71,31);c.closePath();c.fill();
    c.fillRect(54,21,17,4);
    c.fillStyle=phase===3?'#ff284f':'#3ce7d2';
    c.fillRect(40,22,10,3);c.fillRect(75,22,10,3);

    // Lip and beauty mark.
    c.fillStyle='#b71958';
    c.beginPath();c.ellipse(62,40,11,4,0,0,Math.PI*2);c.fill();
    c.fillStyle='#4f3333';
    c.beginPath();c.arc(82,39,2,0,Math.PI*2);c.fill();

    // Clipboard of violations.
    c.save();
    c.translate(110,88);
    c.rotate(-.13);
    c.fillStyle='#6a4e42';c.beginPath();c.roundRect(-6,-18,39,55,5);c.fill();
    c.fillStyle='#f4eadb';c.fillRect(-2,-12,31,44);
    c.fillStyle='#ff4fb8';c.fillRect(5,-17,17,8);
    c.fillStyle='#766a64';
    for(let y=-4;y<26;y+=8)c.fillRect(3,y,22,2);
    c.restore();

    // Boss label.
    c.shadowColor='transparent';
    c.fillStyle='rgba(20,12,32,.76)';
    c.beginPath();c.roundRect(20,181,84,36,12);c.fill();
    this.text('QUEEN OF BEIGE',62,194,11,'#fff','center');
    this.text(`PHASE ${phase}`,62,208,9,aura,'center');

    c.restore();
  }
  drawPortal(t){const p=this.portal,c=this.ctx;c.save();c.translate(p.x+75,p.y+82);const pulse=1+Math.sin(t*.004)*.04;c.scale(pulse,pulse);c.strokeStyle=p.open?'#ff4fb8':'#625b6d';c.lineWidth=16;c.shadowColor=p.open?'#3ce7d2':'transparent';c.shadowBlur=0;c.beginPath();c.arc(0,0,68,0,Math.PI*2);c.stroke();c.strokeStyle=p.open?'#3ce7d2':'#48424f';c.lineWidth=9;c.beginPath();c.arc(0,0,45,0,Math.PI*2);c.stroke();c.fillStyle=p.open?'rgba(142,92,255,.34)':'rgba(30,28,35,.7)';c.beginPath();c.arc(0,0,37,0,Math.PI*2);c.fill();c.restore();this.text(p.open?'LAKE TAHOE':'LOCKED',p.x+75,p.y-14,18,p.open?'#fff':'#aaa','center')}
  drawRigsby(t){
    // drawFinale owns both dogs while the reunion/tableau is visible.
    if(this.finale.active||this.finale.complete)return;
    const target=this.state.zoeyUnlocked
      ? this.player.x-128*(this.player.facing||1)
      : this.player.x+118*(this.player.facing||1);
    const moving=Math.abs(this.rigsby.x-target)>8;
    const flip=target<this.rigsby.x;
    const im=this.images[`rigsby_${moving?'walk':'idle'}`];
    if(!this.sprite(im,this.rigsby.x-10,this.rigsby.y-28,Math.floor(t/(moving?90:150)),128,96,78,58,flip)){
      this.drawBeagle(this.rigsby.x,this.rigsby.y,t,'rigsby',flip);
    }
  }
  drawPlayer(t){return QuestCore.drawDude(this.ctx,{images:this.images,dudeIndex:this.state.dude,player:this.player,time:t,groundY:FLOOR})}
  sprite(im,x,y,frame,fw,fh,w,h,flip){if(!im||!im.complete||!im.naturalWidth)return false;const count=Math.max(1,Math.floor(im.naturalWidth/fw));frame%=count;this.ctx.save();this.ctx.translate(x+(flip?w:0),y);this.ctx.scale(flip?-1:1,1);this.ctx.drawImage(im,frame*fw,0,fw,Math.min(fh,im.naturalHeight),0,0,w,h);this.ctx.restore();return true}
  fallbackHero(){const c=this.ctx,p=this.player,d=DUDES[this.state.dude];c.fillStyle='#b87855';c.beginPath();c.arc(p.x+22,p.y+15,15,0,Math.PI*2);c.fill();c.fillStyle=d.color;c.beginPath();c.roundRect(p.x+5,p.y+28,34,38,9);c.fill();c.fillStyle=d.accent;c.fillRect(p.x+18,p.y+31,7,30);c.fillStyle='#211a34';c.fillRect(p.x+8,p.y+63,11,17);c.fillRect(p.x+26,p.y+63,11,17)}
  burst(x,y,color,n){if(this.queenShowcase?.active)n=Math.min(n,8);for(let i=0;i<n;i++)this.particles.push({x,y,vx:(Math.random()-.5)*8,vy:(Math.random()-.8)*8,life:40+Math.random()*55,color,s:2+Math.random()*5})}
  updateParticles(dt){for(const p of this.particles){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=.18*dt;p.life-=dt}this.particles=this.particles.filter(p=>p.life>0)}
  drawParticles(){
    const c=this.ctx;
    for(const p of this.particles){
      c.globalAlpha=clamp(p.life/50,0,1);
      c.fillStyle=p.color;
      if(p.paper){
        c.save();
        c.translate(p.x,p.y);
        c.rotate((p.x+p.y)*.02);
        c.fillRect(-p.s,-p.s*.65,p.s*2,p.s*1.3);
        c.restore();
      }else{
        c.beginPath();c.arc(p.x,p.y,p.s,0,Math.PI*2);c.fill();
      }
    }
    c.globalAlpha=1;
  }
  drawVignette(){const g=this.ctx.createRadialGradient(W/2,H*.45,260,W/2,H*.5,820);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(5,3,18,.25)');this.ctx.fillStyle=g;this.ctx.fillRect(0,0,W,H)}
  drawZoneBanner(t){
    if(!this.zoneBanner||t>this.zoneBanner.until)return;
    const c=this.ctx;
    const remaining=this.zoneBanner.until-t;
    const total=1500;
    const elapsed=total-remaining;
    let alpha=1;
    if(elapsed<230)alpha=elapsed/230;
    if(remaining<320)alpha=remaining/320;

    const slide=elapsed<260 ? -70+(elapsed/260)*70 : 0;
    c.save();
    c.globalAlpha=clamp(alpha,0,1);
    c.translate(slide,0);

    const width=Math.min(560,180+this.zoneBanner.text.length*17);
    const x=42,y=274;

    const g=c.createLinearGradient(x,y,x+width,y);
    g.addColorStop(0,'rgba(15,10,35,.93)');
    g.addColorStop(.72,'rgba(35,20,58,.83)');
    g.addColorStop(1,'rgba(35,20,58,0)');
    c.fillStyle=g;
    c.beginPath();
    c.roundRect(x,y,width,72,16);
    c.fill();

    c.fillStyle='#3ce7d2';
    c.fillRect(x+14,y+14,4,44);

    c.fillStyle='rgba(255,255,255,.62)';
    c.font='800 11px system-ui,-apple-system,sans-serif';
    c.textAlign='left';
    c.textBaseline='middle';
    c.fillText(this.zoneBanner.text.includes('FINAL BOSS')?'ADVENTURE 1 FINALE':'NOW ENTERING',x+34,y+23);

    c.fillStyle='#fff';
    c.font=`950 ${this.zoneBanner.text.includes('FINAL BOSS')?25:29}px system-ui,-apple-system,sans-serif`;
    c.fillText(this.zoneBanner.text,x+34,y+49);

    c.restore();
  }

  drawZoneTitle(t){const remain=this.zoneIntro-t,a=clamp(remain/380,0,1);this.ctx.save();this.ctx.globalAlpha=a;this.ctx.fillStyle='rgba(8,5,22,.76)';this.ctx.beginPath();this.ctx.roundRect(390,38,500,112,22);this.ctx.fill();this.text('ADVENTURE 1',640,78,15,'#3ce7d2','center');this.text(this.zone().name,640,121,39,'#fff','center');this.ctx.restore()}
  text(s,x,y,size,color,align='left'){this.ctx.font=`900 ${size}px system-ui,-apple-system,sans-serif`;this.ctx.textAlign=align;this.ctx.textBaseline='middle';this.ctx.fillStyle=color;this.ctx.fillText(s,x,y)}
  togglePause(){if(this.inputMode==='PAUSED')this.resumeGameplay();else if(this.inputMode==='PLAYING')this.pauseGameplay()}
  updatePowerButton(){
    QuestSurvival.refreshRoster();
    const dude=DUDES[this.state.dude];
    const button=qs('powerBtn'),icon=qs('powerIcon'),label=qs('powerLabel');
    // Keep the mobile control universal: character emoji + POWER.
    if(icon)icon.textContent=dude.powerIcon||'⚡';
    if(label)label.textContent='POWER';
    if(button){button.dataset.hero=dude.name.toLowerCase();button.setAttribute('aria-label',`Use ${dude.power}`)}
  }
  switchDude(i=null){
    const previous=this.state.dude;
    if(!QuestSurvival.select(i===null?this.state.dude+1:i,i===null))return;
    if(!QuestSurvival.enabled())this.state.dude=i===null?(previous+1)%3:i;
    if(this.state.dude===previous)return;
    const now=this.clock.time;
    this.switchFrom=previous;
    this.switchBurst=this.state.dude===1?0:18;
    this.shake=Math.max(this.shake,1);
    this.haptic(10);this.sound('switch');
    this.heroTheme=DUDES[this.state.dude].color;

    if(!this.switchCombo.expires||now>this.switchCombo.expires)this.switchCombo={heroes:[this.switchFrom],expires:now+3000};
    if(!this.switchCombo.heroes.includes(this.state.dude))this.switchCombo.heroes.push(this.state.dude);
    this.switchCombo.expires=now+3000;
    if(this.switchCombo.heroes.length>=3){
      this.state.triangle=clamp(this.state.triangle+20,0,100);this.comboPulse=75;this.worldPulse=45;this.shake=12;
      this.showCombatStatus('TRIPLE SWITCH COMBO','All three dudes connected • +20 Triangle Power','△');
      // Screen pulse only: no character-centered glitter burst.
      this.combatFlash=Math.max(this.combatFlash,34);
      this.sound('combo');this.haptic([20,20,35,20,60]);this.switchCombo={heroes:[this.state.dude],expires:0};
    }

    const lines=[
      ['Will: Let’s make it fabulous.','Will: Ricochet ready.'],
      ['Daniel: Sending love!','Daniel: Heartfield ready.'],
      ['Caleb: I brought snacks.','Caleb: Sticky cookie ready.']
    ];
    const line=lines[this.state.dude][Math.floor(Math.random()*lines[this.state.dude].length)];this.ui.flash(line,{routine:!!this.queenShowcase?.active});this.powerFlash=this.state.dude===1?0:6;
    // Character-specific arrival effects. Daniel has no body-centered visual effect.
    if(this.state.dude===0)this.burst(this.player.x+22,this.player.y+34,'#ffe66d',12);
    else if(this.state.dude===2)this.burst(this.player.x+22,this.player.y+48,'#ff9a3c',10);
    document.documentElement.style.setProperty('--active-hero',DUDES[this.state.dude].color);
    document.documentElement.style.setProperty('--active-accent',DUDES[this.state.dude].accent);
    this.updatePowerButton();
  }

  save(){
    // Replay autosaves keep the original campaign checkpoint, including during rotation/update.
    if(this.courtReplay)return this.courtReplay.snapshot;
    return {
      schema:2,
      encounters:{...this.encounters,court:{active:this.court.active,phase:this.court.phase,hp:this.enemies.filter(e=>e.type==='judge').map(e=>e.alive?e.hp:0)}},
      version:window.QuestRelease.version,
      player:{
        x:this.player.x,
        y:this.player.y,
        facing:this.player.facing
      },
      state:{
        ...this.state,
        paused:false,
        objective:{...this.state.objective}
      },
      cards:this.cards.map(card=>Boolean(card.taken)),
      beacons:this.beacons.map(beacon=>Boolean(beacon.on)),
      enemies:this.enemies.map(enemy=>({
        alive:Boolean(enemy.alive),
        hp:enemy.hp,
        signHp:enemy.signHp,
        signUp:enemy.signUp
      })),
      secrets:this.secretSites.map(site=>Boolean(site.found)),
      boss:{
        x:this.boss.x,hp:this.boss.hp,
        alive:Boolean(this.boss.alive),
        active:Boolean(this.boss.active),
        phase:this.boss.phase,
        summoned:Boolean(this.boss.summoned)
      },
      finale:{
        active:Boolean(this.finale.active),
        stage:this.finale.stage,
        timer:this.finale.timer,
        complete:Boolean(this.finale.complete),
        portalReady:Boolean(this.finale.portalReady)
      },
      portal:{open:Boolean(this.portal.open)},
      cityHallDamage:this.cityHallDamage,
      savedAt:new Date().toISOString()
    };
  }

  applySave(s){
    if(!s||typeof s!=='object')return;

    const finite=(value,fallback)=>{
      const number=Number(value);
      return Number.isFinite(number)?number:fallback;
    };

    this.encounters=QuestEncounters.read('socal',s);
    const savedState=s.state&&typeof s.state==='object'?s.state:{};
    Object.assign(this.state,savedState,{paused:false});

    this.state.health=clamp(Math.round(finite(this.state.health,4)),1,4);
    this.state.dude=clamp(Math.round(finite(this.state.dude,0)),0,2);
    this.state.triangle=clamp(finite(this.state.triangle,0),0,100);
    this.state.adventureComplete=Boolean(this.state.adventureComplete);
    this.state.score=clamp(finite(this.state.score,0),0,1e9);
    if(!this.state.objective||typeof this.state.objective!=='object')this.state.objective={title:'Continue your adventure',detail:'Follow Rigsby.'};

    this.player.x=clamp(finite(s.player?.x,150),0,WORLD-this.player.w);
    this.player.y=clamp(finite(s.player?.y,FLOOR-this.player.h),0,FLOOR-this.player.h);
    this.player.facing=finite(s.player?.facing,1)<0?-1:1;
    this.player.vx=0;
    this.player.vy=0;
    this.player.inv=0;

    if(Array.isArray(s.cards)){
      s.cards.forEach((value,index)=>{
        if(this.cards[index])this.cards[index].taken=Boolean(value);
      });
    }
    if(Array.isArray(s.beacons)){
      s.beacons.forEach((value,index)=>{
        if(this.beacons[index])this.beacons[index].on=Boolean(value);
      });
    }

    this.state.cards=this.cards.filter(card=>card.taken).length;
    this.state.beacons=this.beacons.filter(beacon=>beacon.on).length;

    if(Array.isArray(s.enemies)){
      s.enemies.forEach((value,index)=>{
        const enemy=this.enemies[index];
        if(!enemy)return;
        if(typeof value==='boolean'){
          enemy.alive=value;
          return;
        }
        if(!value||typeof value!=='object')return;
        enemy.alive=value.alive??enemy.alive;
        enemy.hp=finite(value.hp,enemy.hp);
        if('signHp' in value)enemy.signHp=finite(value.signHp,enemy.signHp??1);
        if('signUp' in value)enemy.signUp=Boolean(value.signUp);
      });
    }

    if(Array.isArray(s.secrets)){
      s.secrets.forEach((value,index)=>{
        if(this.secretSites[index])this.secretSites[index].found=Boolean(value);
      });
    }
    this.secretsFound=this.secretSites.filter(site=>site.found).length;

    const savedBoss=s.boss&&typeof s.boss==='object'?s.boss:{};
    this.boss.hp=clamp(finite(savedBoss.hp,this.boss.maxHp),0,this.boss.maxHp);
    this.boss.alive=savedBoss.alive!==false&&this.boss.hp>0;if(!this.encounters.queenComplete&&!this.boss.alive){this.boss.hp=1;this.boss.alive=true;}
    const healthPhase=this.boss.hp<=4?3:this.boss.hp<=7?2:1;
    this.boss.phase=clamp(Math.max(healthPhase,Math.round(finite(savedBoss.phase,1))),1,3);
    this.boss.active=Boolean(savedBoss.active&&this.boss.alive);this.boss.x=clamp(finite(savedBoss.x,this.encounters.pastMid&&this.boss.active&&this.player.x>7000?8150:4500),4300,8500);
    // Legacy Queen progress is preserved; it is not evidence of a Court victory.
    this.state.courtVictoryRecorded=Boolean(savedState.courtVictoryRecorded);
    this.state.courtDefeated=this.encounters.finalComplete||this.encounters.legacyAccess;
    if(this.encounters.queenComplete){this.boss.alive=false;this.boss.active=false;this.boss.hp=0;}
    this.boss.summoned=Boolean(savedBoss.summoned);
    this.bossIntroShown=this.boss.active;
    this.lastBossPhase=this.boss.phase;

    const defeated=this.encounters.finalComplete&&this.encounters.queenComplete||this.encounters.legacyAccess;
    this.state.bossDefeated=defeated;
    this.finished=false;

    if(defeated){
      this.boss.alive=false;
      this.boss.active=false;
      this.boss.hp=0;

      const savedFinale=s.finale&&typeof s.finale==='object'?s.finale:{};
      const savedStage=clamp(Math.round(finite(savedFinale.stage,6)),0,6);
      const interrupted=Boolean(savedFinale.active)&&savedStage<6;

      if(interrupted){
        this.finale={
          active:true,
          stage:savedStage,
          timer:0,
          complete:false,
          portalReady:savedStage>=5
        };
        this.setInputMode('OVERLAY');
        this.player.x=8420;
        this.player.y=FLOOR-this.player.h;
        this.portal.open=savedStage>=5;

        this.state.zoeyUnlocked=savedStage>=2||Boolean(savedState.zoeyUnlocked);
        this.zoey.active=this.state.zoeyUnlocked;
        this.rigsby.x=savedStage>=2?8460:8425;
        this.zoey.x=savedStage>=2?8660:8665;
        this.zoey.y=FLOOR-40;

        if(savedStage>=4){
          this.celebrationNPCs=Array.from({length:12},(_,index)=>({
            x:8070+index*62,
            y:FLOOR-42,
            bob:0,
            color:['#ff4fb8','#3ce7d2','#ffe66d','#8d5cff','#ff9a3c'][index%5]
          }));
        }
      }else{
        this.finale={
          active:false,
          stage:6,
          timer:0,
          complete:true,
          portalReady:true,
          completedAt:this.clock.time-3000
        };
        this.setInputMode('PLAYING');
        this.state.zoeyUnlocked=true;
        this.zoey.active=true;
        this.portal.open=true;
        this.rigsby.x=this.player.x-128*this.player.facing;
        this.zoey.x=this.player.x-72*this.player.facing;
        this.zoey.y=FLOOR-40;
      }

      this.cityHallDamage=1;
      this.cityHallDamageStage=3;
    }else{
      this.state.bossDefeated=false;
      this.state.zoeyUnlocked=false;
      this.zoey.active=false;
      this.portal.open=false;
      this.finale={active:false,stage:0,timer:0,complete:false,portalReady:false};
      this.cityHallDamage=clamp(
        finite(s.cityHallDamage,1-this.boss.hp/this.boss.maxHp),
        0,
        1
      );
      this.cityHallDamageStage=this.cityHallDamage>=.75?3:this.cityHallDamage>=.45?2:this.cityHallDamage>=.18?1:0;
      this.setInputMode('PLAYING');
    }

    if(this.encounters.court.active&&!defeated){this.court={active:true,phase:this.encounters.court.phase,drain:0,warning:0,timer:360};this.spawnCourt();this.enemies.filter(e=>e.type==='judge').forEach((e,i)=>{const hp=this.encounters.court.hp[i];if(hp>=0){e.hp=hp;e.alive=hp>0}});}
    this.zoneId=this.zone().id;
    this.zoneSeen=new Set(ZONES.filter(zone=>this.player.x>=zone.start).map(zone=>zone.id));
    this.zoneSeen.add('home');
    this.camera=clamp(this.player.x-350,0,WORLD-W);
    this.cameraTarget=this.camera;
    this.updatePowerButton();

    if(this.zone().id!=='la'){
      const currentZone=this.zone();
      this.state.objective={title:currentZone.objective,detail:currentZone.detail};
    }else{
      this.updateObjective();
    }
  }
}

function showBossIntro(){
  const game=window.__questGame;
  if(game)game.zoneBanner={text:'FINAL BOSS — QUEEN OF BEIGE',until:game.clock.time+1900};
}
function showScene(title){
  const game=window.__questGame;
  if(game)game.zoneBanner={text:title,until:game.clock.time+1500};
}
function showAchievement(title,icon='🏆'){const stack=qs('achievementStack');const card=document.createElement('div');card.className='achievementCard';card.innerHTML=`<div class="achievementIcon">${icon}</div><div><div class="achievementLabel">ACHIEVEMENT UNLOCKED</div><div class="achievementTitle">${title}</div></div>`;stack.appendChild(card);setTimeout(()=>card.remove(),4700)}
function showCollect(text){const t=qs('collectibleToast');t.textContent=text;t.classList.add('isVisible');clearTimeout(showCollect.t);showCollect.t=setTimeout(()=>t.classList.remove('isVisible'),1450)}
window.showAchievement=showAchievement;window.showCollectible=showCollect;

const canvas=qs('gameCanvas');canvas.width=W;canvas.height=H;const ui=createUI();let game;const input=createInput(i=>game?.switchDude(i));game=new Adventure(canvas,ui,input,state=>{ui.refs.completeStats.textContent=`All ${state.cards}/6 Gay Cards recovered, ${state.beacons}/3 Prism Beacons restored, and the Queen of Beige and Court of Supremes defeated.`;ui.show('complete')});window.__questGame=game;window.__QUEST_RELEASE__={version:window.QuestRelease.version,coreVersion:window.QuestCore.VERSION,dudeCount:DUDES.length,powers:DUDES.map(dude=>({name:dude.name,power:dude.power,icon:dude.powerIcon})),castLocked:window.QuestCore.validateCast(DUDES)};
const SAVE='3dudes1quest-save-109';
const LEGACY_SAVES=[
  '3dudes1quest-save-108x','3dudes1quest-save-108w','3dudes1quest-save-108v',
  '3dudes1quest-save-108u','3dudes1quest-save-108t','3dudes1quest-save-108s',
  '3dudes1quest-save-108r','3dudes1quest-save-108q','3dudes1quest-save-108p',
  '3dudes1quest-save-108o','3dudes1quest-save-108n','3dudes1quest-save-108m',
  '3dudes1quest-save-108l','3dudes1quest-save-108k','3dudes1quest-save-108j',
  '3dudes1quest-save-108i','3dudes1quest-save-108h','3dudes1quest-save-108g'
];

function parseStoredSave(key){
  return QuestRuntime.readSave(key,value=>value&&typeof value==='object'&&!Array.isArray(value)&&value.state&&typeof value.state==='object');
}

function migrateSave(save){
  if(!save||typeof save!=='object')return null;
  return {
    ...save,
    schema:2,
    version:window.QuestRelease.version,
    savedAt:save.savedAt||new Date().toISOString()
  };
}

function readSave(){
  const current=parseStoredSave(SAVE);
  if(current)return current;
  if(QuestSurvival.enabled())return null;

  for(const key of LEGACY_SAVES){
    const legacy=parseStoredSave(key);
    if(!legacy)continue;
    const migrated=migrateSave(legacy);
    try{localStorage.setItem(SAVE,JSON.stringify(migrated))}catch(error){
      console.warn('Unable to migrate quest save:',error);
    }
    return migrated;
  }
  return null;
}

function clearAllQuestSaves(){
  if(QuestSurvival.enabled()){QuestRuntime.clearSave(SAVE);return;}
  for(const key of [SAVE,...LEGACY_SAVES]){
    QuestRuntime.clearSave(key);
  }
}

function persistQuest(reason='auto'){
  if(QuestJourney.departing())return true;
  if(!game)return false;
  if(!game.running&&!game.state?.bossDefeated)return false;
  try{
    if(!QuestRuntime.writeSave(game.courtReplay?SAVE+'-encounter-replay':SAVE,game.courtReplay?{campaign:game.save(),kind:game.courtReplay.kind}:game.save()))return false;
    document.documentElement.dataset.lastQuestSave=reason;
    if(reason==='manual')QuestAudio.effect('save');
    return true;
  }catch(error){
    console.warn('Unable to save quest:',error);
    return false;
  }
}

function refresh(){
  const save=readSave();
  qs('continueBtn').classList.toggle('hidden',!save);
  if(!save){
    qs('saveStatus').textContent='No saved quest yet.';
    return;
  }
  const timestamp=Date.parse(save.savedAt||'');
  const label=Number.isFinite(timestamp)?new Date(timestamp).toLocaleString():'Recently';
  qs('saveStatus').textContent=`Adventure saved • ${label}`;
}
const livingTitleWorld=createLivingTitleWorld();
let selectedStartingDude=0;

function updateStartingDudeSelection(index){
  selectedStartingDude=clamp(Number(index)||0,0,2);
  const dude=DUDES[selectedStartingDude];
  livingTitleWorld.setHero(selectedStartingDude);
  qs('titleScreen')?.setAttribute('data-hero',String(selectedStartingDude));

  document.querySelectorAll('.dudeSelectCard').forEach((card,cardIndex)=>{
    const selected=cardIndex===selectedStartingDude;
    card.classList.toggle('selected',selected);
    card.setAttribute('aria-pressed',String(selected));
  });

  const selectedName=qs('selectedDudeName');
  const selectedPower=qs('selectedDudePower');
  const startBtn=qs('startBtn');

  if(selectedName)selectedName.textContent=dude.name;
  if(selectedPower)selectedPower.textContent=dude.power;
  if(startBtn)startBtn.textContent=QuestSurvival.enabled()?'Restart SoCal · keep Survival team':`Start Legacy as ${dude.name}`;
}

document.querySelectorAll('.dudeSelectCard').forEach((card,index)=>{
  card.addEventListener('click',()=>updateStartingDudeSelection(index));
  card.addEventListener('keydown',event=>{
    if(event.key==='Enter'||event.key===' '){
      event.preventDefault();
      updateStartingDudeSelection(index);
    }
  });
});

function begin(s=null,startingDude=selectedStartingDude){
  game.stop();
  ui.show('game');
  game.start(s,startingDude);
  requestAnimationFrame(()=>game.input.focusCanvas?.());
}

updateStartingDudeSelection(0);

qs('startBtn').onclick=()=>{
  const dude=selectedStartingDude;
  const start=()=>{clearAllQuestSaves();refresh();begin(null,dude)};
  if(QuestStory.shouldIntroduce())QuestStory.play({dude,onFinish:start});else start();
};
qs('ourStoryBtn').onclick=()=>QuestStory.play({dude:selectedStartingDude,onFinish:()=>qs('ourStoryBtn').focus()});
qs('continueBtn').onclick=()=>begin(readSave());
qs('helpBtn').onclick=()=>ui.show('help');
qs('backBtn').onclick=()=>ui.show('title');
qs('triangleUltimateBtn').onclick=()=>game.input.trigger('ultimate');
QuestRuntime.bindPressButton(qs('pauseBtn'),{active:()=>game.input.isPlaying(),press:()=>game.pauseGameplay()});
qs('journalBtn').onclick=()=>{if(game.inputMode==='PAUSED')game.resumeGameplay();else game.pauseGameplay()};
qs('journalClose').onclick=()=>game.resumeGameplay();
QuestRuntime.bindPressButton(qs('switchBtn'),{active:()=>game.input.isPlaying(),press:()=>game.switchDude()});
qs('restartBtn').onclick=()=>{clearAllQuestSaves();refresh();begin(null,selectedStartingDude)};
QuestJourney.connect('socal',qs('portalBtn'),{save:()=>persistQuest('travel'),selected:()=>game.state.dude,status:qs('travelStatus')});
qs('titleBtn').onclick=()=>ui.show('title');
qs('saveBtn').onclick=()=>{qs('saveToast').textContent=persistQuest('manual')?'Quest saved ✓':'Could not save — storage unavailable';qs('saveToast').classList.add('show');setTimeout(()=>qs('saveToast').classList.remove('show'),1200);refresh()};
qs('cutsceneNext').onclick=()=>{qs('cutscene').classList.add('hidden');game.resumeGameplay()};

function buildWorldMap(){
  const route=qs('worldMapRoute');
  const game=window.__questGame;
  if(!route||!game)return;
  const current=game.zone().id;
  route.innerHTML=ZONES.map((zone,index)=>{
    const reached=game.player.x>=zone.start;
    const active=zone.id===current;
    return `<div class="mapStop ${reached?'reached':''} ${active?'active':''}">
      <span>${['🏡','🏳️‍🌈','🌊','🎬','🏙️'][index]}</span>
      <b>${zone.name}</b><small>${reached?'DISCOVERED':'LOCKED'}</small>
    </div>${index<ZONES.length-1?'<i></i>':''}`;
  }).join('');
  qs('mapProgressCopy').textContent=`${Math.round(game.player.x/(WORLD-game.player.w)*100)}% traveled • ${game.state.cards}/6 Gay Cards • ${game.state.beacons}/3 Beacons • ${game.secretsFound}/5 Secrets`;
}

function buildPassport(){
  const game=window.__questGame;
  if(!game)return;
  const complete=game.state.bossDefeated;
  const stamp=qs('passportStampM');
  stamp.classList.toggle('complete',complete);
  stamp.querySelector('span').textContent=complete?'RESTORED':'IN PROGRESS';
  qs('passportStatsM').innerHTML=`
    <div><b>${game.state.cards}/6</b><span>Gay Cards</span></div>
    <div><b>${game.state.beacons}/3</b><span>Prism Beacons</span></div>
    <div><b>${game.secretsFound}/5</b><span>Secrets</span></div>
    <div><b>${complete?'✓':'—'}</b><span>Queen Defeated</span></div>`;
}

function openFeatureOverlay(id){
  window.__questGame.state.paused=true;window.__questGame.setInputMode('OVERLAY');
  window.__questGame.input.releaseAll?.();
  qs(id)?.classList.remove('hidden');
}

function closeFeatureOverlay(id){
  qs(id)?.classList.add('hidden');
  const otherOpen=document.querySelector('.featureOverlay:not(.hidden)');
  if(!otherOpen&&!window.__questGame.photoMode&&qs('journal')?.classList.contains('hidden')){
    window.__questGame.resumeGameplay();
  }
}

qs('resumeBtn').onclick=()=>game.resumeGameplay();
qs('queenReplayBtn').onclick=()=>game.startCourtReplay('queen');
qs('courtReplayBtn').onclick=qs('courtReplayCompleteBtn').onclick=()=>game.startCourtReplay();
qs('courtReturnBtn').onclick=()=>game.returnFromCourtReplay();
qs('mapBtn').onclick=()=>{buildWorldMap();openFeatureOverlay('worldMapOverlay')};
qs('passportBtn').onclick=()=>{buildPassport();openFeatureOverlay('passportOverlay')};
qs('photoBtn').onclick=()=>game.togglePhotoMode();
qs('photoHubBtn').onclick=()=>{qs('journal').classList.add('hidden');game.togglePhotoMode(true)};
qs('photoExit').onclick=()=>game.togglePhotoMode(false);
qs('worldMapClose').onclick=()=>closeFeatureOverlay('worldMapOverlay');
qs('passportClose').onclick=()=>closeFeatureOverlay('passportOverlay');

qs('photoCapture').onclick=()=>{
  try{
    const link=document.createElement('a');
    link.download=`3Dudes1Life-The-Quest-SoCal-${Date.now()}.png`;
    link.href=canvas.toDataURL('image/png');
    link.click();
    game.showPetMoment('Photo saved!','Your SoCal adventure moment is ready.','📸');
  }catch(error){
    console.warn('Photo capture unavailable:',error);
    game.ui.flash('Screenshot capture is unavailable in this browser.');
  }
};

addEventListener('pagehide',()=>persistQuest('pagehide'),{passive:true});
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){persistQuest('hidden');game.pauseGameplay();}
});
refresh();
setInterval(()=>{
  if(game.running&&!game.state.paused)persistQuest('interval');
},20000);

addEventListener('blur',()=>game.pauseGameplay());

window.__QUEST_SESSION__={isActive:()=>game.running,save:()=>persistQuest('update'),pause:()=>game.pauseGameplay(),suspendViewport:()=>{
  const paused=game.state.paused;game.state.paused=true;game.clock.reset();game.input.releaseAll();persistQuest('rotation');
  return ()=>{game.input.releaseAll();game.clock.reset();game.state.paused=paused;};
}};

QuestAudio.bind(()=>QuestStory.active?QuestStory.audioScene():({track:qs('titleScreen').classList.contains('active')?'title':game.court.active?'boss':game.state.bossDefeated?'victory':game.running?((game.boss.active&&game.boss.alive)||game.court.active?'boss':'socal'):'title',paused:game.running&&game.state.paused}));

QuestSurvival.attach({world:'socal',state:()=>game.state,snapshot:()=>game.save(),now:()=>game.clock.time,
 selectCharacter:i=>game.switchDude(i),canSelect:()=>game.input.isPlaying(),
 playing:()=>game.running&&!game.state.paused&&!game.finished&&game.inputMode==='PLAYING',replaying:()=>Boolean(game.courtReplay),blocked:()=>game.court.drain>0,
 release:()=>{game.input.releaseAll();game.jumpHeld=game.powerHeld=false;game.player.anim='idle';game.player.animUntil=0;},
 protect:()=>{game.player.inv=100;game.player.anim='hurt';game.player.animUntil=game.clock.time+400;},
 respawn:()=>{game.court.drain=game.court.warning=0;game.court.timer=360;game.player.x=game.court.active?8008:game.boss.active?4280:game.zone().start+100;game.player.y=FLOOR-game.player.h;game.player.vx=game.player.vy=0;game.player.onGround=true;game.motion={};game.heroShots=[];game.cookieBombs=[];game.positiveFields=[];game.enemyShots=[];game.player.inv=120;},
 freeze:()=>game.pauseGameplay(),
 emit:(d,y)=>{const p=QuestCore.makePowerProjectile(d,{...game.player,y:game.player.y+y});if(p.kind==='cookieBomb')game.cookieBombs.push(p.entity);else game.heroShots.push(p.entity);},
 interrupt:()=>{if(game.boss.active&&game.boss.warned&&game.boss.cool>0){game.boss.warned=false;game.boss.cool=Math.max(game.boss.cool,60);}}
});
