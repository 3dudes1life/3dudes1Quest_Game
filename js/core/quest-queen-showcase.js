/* SoCal Queen presentation only. The existing fixed-step game owns every combat rule. */
(() => {
 'use strict';
 const game=window.__questGame;if(!game)return;
 const root=document.documentElement,reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const names=['Will','Daniel','Caleb'],colors=['#55e6ff','#ff72bd','#ffca68'];
 const objective=document.getElementById('objectiveCard');
 const portrait=document.createElement('span');portrait.className='queenPortrait';portrait.setAttribute('aria-hidden','true');
 const art=document.createElement('img');art.src='assets/master-build/actors/queen-beige.webp';art.alt='';portrait.append(art);objective.append(portrait);
 let now=0,visible=false,stage='watch',victoryUntil=0,team=null,ready=false,lastReady=false,feedbackText='',feedbackUntil=0,effects=[],impacts=0,activations=0,maxEffects=0,activationUntil=0;
 const seenRain=new WeakSet();
 function active(){return game.running&&!game.court.active&&!game.finale.active&&(game.boss.active&&game.boss.alive||now<victoryUntil)}
 function add(owner,x,y,kind='impact'){effects.push({owner,x,y,kind,start:now});if(effects.length>12)effects.shift();maxEffects=Math.max(maxEffects,effects.length)}
 function feedback(type,detail){
  if(type==='state'){
   team=detail;ready=detail.ready;
   if(active()&&ready&&!lastReady){game.sound('queenReady');feedbackText='TEAM READY · T / TEAM';feedbackUntil=now+1400}
   lastReady=active()&&ready;
   if(active())renderTeam();
  }else if(type==='activation'&&active()){
   activations++;activationUntil=now+700;document.getElementById('teamPower')?.setAttribute('data-queen-burst',detail.tier+'!');feedbackText=detail.tier+'!';feedbackUntil=now+1500;
   detail.survivors.forEach((owner,i)=>add(owner,game.player.x+22+(i-(detail.survivors.length-1)/2)*36,game.player.y+24,'team'));
  }
 }
 function renderTeam(){
  if(!team)return;
  document.querySelectorAll('#characterRoster .survivor').forEach((el,i)=>{
   let badge=el.querySelector('.queenContribution');if(!badge){badge=document.createElement('small');badge.className='queenContribution';el.append(badge)}
   const text=!team.characters[i].hp?'OUT':team.contributions[i]?'HIT ✓':team.characters.every(c=>c.hp>0)?'NEED HIT':'NO HIT';if(badge.textContent!==text)badge.textContent=text;
   el.dataset.queenHit=String(team.contributions[i]);
  });
  document.getElementById('teamPower')?.style.setProperty('--queen-charge',team.charge+'%');
 }
 function update(time){
  now=time;if(activationUntil&&now>=activationUntil){activationUntil=0;document.getElementById('teamPower')?.removeAttribute('data-queen-burst')}const next=active();
  if(next&&!team&&window.QuestSurvival?.enabled()){
   const s=QuestSurvival.state,count=s.characters.filter(c=>c.hp>0).length;
   team={characters:s.characters,contributions:s.contributions,charge:s.charge,tier:count===3?'Throuple Power':count===2?'Double Trouble':'Solo Surge',ready:s.charge>=100&&(count<3||s.contributions.every(Boolean))&&!game.courtReplay&&!game.court.drain,blocked:!!game.court.drain,practice:!!game.courtReplay};ready=team.ready;
  }
  if(next!==visible){visible=next;root.classList.toggle('queen-showcase-active',next);if(next){renderTeam();if(team?.ready&&!lastReady){game.sound('queenReady');lastReady=true}}else{lastReady=false;if(victoryUntil&&!game.court.active&&!game.finale.active)game.state.objective={title:'Continue to Los Angeles',detail:'The coast is restored. Recover the remaining cards and beacons, then confront the Court.'};}}
  effects=effects.filter(e=>now-e.start>=0&&now-e.start<(e.kind==='team'?700:380));
  if(!visible)return;
  const b=game.boss;
  let nextStage=now<victoryUntil?'victory':b.warned?(b.cool>9?'warning':'windup'):now<game.bossEntranceUntil?'intro':now<(b.animUntil||0)?'attack':now<(b.animUntil||0)+180?'recovery':'watch';
  if(game.enemyShots.some(s=>s.type==='beigeRain'&&s.life>0&&s.y<480)&&['watch','recovery'].includes(nextStage))nextStage='rain';
  if(nextStage!==stage){stage=nextStage;root.dataset.queenStage=stage;}
 }
 function describe(){
  if(!visible)return null;
  const b=game.boss,attack=['FINE','SPREAD','DOUBLE FINE'][b.phase-1],dodge=b.phase===2?'JUMP BACK':'JUMP';
  const title=stage==='victory'?'COAST RESTORED! · COURT AHEAD':stage==='intro'?'QUEEN OF BEIGE · MID-BOSS':stage==='warning'?'! '+attack+' · '+dodge:stage==='windup'?'! WINDUP · '+dodge:stage==='attack'?'DODGE · '+attack:stage==='rain'?'! FALLING FINE · MOVE SIDEWAYS':stage==='recovery'?'RECOVERY · LAND A POWER':now<feedbackUntil?feedbackText:ready?'TEAM READY · T / TEAM':team?'LAND POWERS · BUILD TEAM':game.state.triangle>=100?'TRIANGLE READY · TAP Δ':'LAND POWERS · CHARGE Δ';
  return {title,detail:stage==='victory'?'The Queen midpoint is complete. Continue to Los Angeles; the Court finale and Zoey rescue are still ahead.':'Warning → windup → attack → recovery. Jump the fines; move away from the marked falling fine. '+(team?(team.blocked?'Rights Drain: your charge is safe.':team.practice?'Practice: campaign charge is protected.':team.tier+' '+team.charge+'%. '+(team.characters.every(c=>c.hp>0)?'All three HIT marks and a full meter enable the team burst.':'A full meter enables this tier. Extra contribution marks are not required.')):'Legacy: existing Triangle Power remains available when fully charged.')};
 }
 function impact(owner,before,after){
  if(!game.boss.active||!game.boss.alive||after>=before)return;
  impacts++;feedbackText=names[owner].toUpperCase()+' HIT ✓';feedbackUntil=now+750;add(owner,game.boss.x+60,game.boss.y+66);
 }
 function win(){victoryUntil=Math.max(now,game.clock.time)+3000;feedbackText='COAST RESTORED! · COURT AHEAD';feedbackUntil=victoryUntil;[0,1,2].forEach((owner,i)=>add(owner,game.boss.x+28+i*34,game.boss.y+60,'team'))}
 function reset(){activationUntil=0;document.getElementById('teamPower')?.removeAttribute('data-queen-burst');effects=[];victoryUntil=0;feedbackUntil=0;now=0;visible=false;stage='watch';team=null;ready=lastReady=false;root.classList.remove('queen-showcase-active');delete root.dataset.queenStage}
 function draw(c,time){
  if(!visible)return;
  c.save();c.imageSmoothingEnabled=false;
  // Rain is warned during its existing flight; no projectile delay or collision changes.
  for(const s of game.enemyShots){if(s.type!=='beigeRain'||s.life<=0)continue;
   if(!seenRain.has(s)){seenRain.add(s);if(!game.boss.warned)game.sound('warning')}
   const x=Math.round(s.x+s.w/2);c.fillStyle='#15142c';c.fillRect(x-19,610,38,10);c.fillStyle='#ffe47b';c.fillRect(x-16,612,32,4);c.fillRect(x-2,598,4,10);
  }
  for(const e of effects){const age=Math.max(0,time-e.start),duration=e.kind==='team'?700:380,p=Math.min(1,age/duration);if(p>=1)continue;
   const r=reduced.matches?18:Math.round(14+p*22),x=Math.round(e.x),y=Math.round(e.y);c.globalAlpha=Math.min(1,(1-p)*3);c.fillStyle='#171529';c.fillRect(x-r-2,y-r-2,4,10);c.fillRect(x+r-2,y+r-8,4,10);
   if(e.owner===0){for(let i=0;i<3;i++){c.strokeStyle=i%2?'#b46cff':'#55e6ff';c.lineWidth=3;c.beginPath();c.moveTo(x-r+i*8,y-14);c.lineTo(x-r+i*8+6,y-8);c.lineTo(x-r+i*8+6,y+8);c.lineTo(x-r+i*8,y+14);c.stroke()}}
   else if(e.owner===1){c.fillStyle='#ff72bd';c.beginPath();c.moveTo(x,y+16);for(const[a,b]of[[-17,0],[-17,-10],[-8,-16],[0,-8],[8,-16],[17,-10],[17,0]])c.lineTo(x+a,y+b);c.closePath();c.fill();c.fillStyle='#fff2f9';c.fillRect(x-10,y-10,4,4)}
   else{c.fillStyle='#dfa153';c.fillRect(x-13,y-13,26,26);c.fillStyle='#623522';for(const[a,b]of[[-7,-6],[5,-5],[-2,5]])c.fillRect(x+a,y+b,5,5);['#ff6589','#ffcb62','#68e4b0','#58cbff','#bb7aff'].forEach((color,i)=>{c.fillStyle=color;c.fillRect(x-30-i*5,y-9+i*4,8,3)})}
   c.fillStyle=colors[e.owner];for(let i=0;i<(reduced.matches?2:4);i++){const dx=i%2?-r:r,dy=i<2?-r:r;c.fillRect(x+dx,y+dy,3,3)}
  }
  c.restore();
 }
 const presenter={update,objective:describe,impact,win,reset,draw,
  pose:t=>game.boss.warned?'prepare':t<(game.boss.animUntil||0)?'attack':null,
  get active(){return visible},
  ricochet:()=>{if(visible){feedbackText='WILL HIT ✓ · RICOCHET';feedbackUntil=now+750}},
  status:()=>({active:visible,stage,impacts,activations,effects:effects.length,maxEffects,ready,team:team?{charge:team.charge,contributions:[...team.contributions],tier:team.tier}:null,reducedMotion:reduced.matches})};
 game.queenShowcase=presenter;
 window.QuestQueenShowcase=Object.freeze({feedback,status:presenter.status,get active(){return visible},activationCue:count=>visible?(count===1?'queenSolo':count===2?'queenDuo':'throuple'):'throuple'});
 window.QuestSurvival?.refresh();
})();
