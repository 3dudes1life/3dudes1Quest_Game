/* Owner-approved World1 master artwork. Presentation only; no simulation/save ownership. */
(() => {
 'use strict';
 const data=window.QuestWorld1ArtData,reduced=matchMedia('(prefers-reduced-motion: reduce)'),images={};let loaded=false;
 const stats={frameDraws:0,peakDraws:0,totalDraws:0,frames:0,failed:[],lastDistrict:'home'};
 const ready=Promise.all([['color','atlas.webp'],['drained','atlas-drained.webp']].map(([id,file])=>new Promise((resolve,reject)=>{
  const im=new Image(),timer=setTimeout(()=>im.onerror(),20000);im.onload=()=>{clearTimeout(timer);images[id]=im;resolve()};im.onerror=()=>{clearTimeout(timer);stats.failed.push(file);reject(Error('World1 artwork unavailable: '+file))};im.src='assets/world1-r3/'+file;
 }))).then(()=>{if(!data)throw Error('World1 artwork map unavailable');loaded=true});ready.catch(()=>{});
 const clamp=n=>Math.max(0,Math.min(1,n));
 const visible=(x,w,camera)=>x+w>=camera-64&&x<=camera+1344;
 function region(c,id,sx,sy,w,h,x,y,scale,color){
  const r=data.sprites[id];if(!r)return;const a=clamp(color);
  if(a<.999)c.drawImage(images.drained,r.x+sx,r.y+sy,w,h,Math.round(x),Math.round(y),w*scale,h*scale);
  if(a>0){const alpha=c.globalAlpha;c.globalAlpha=alpha*a;c.drawImage(images.color,r.x+sx,r.y+sy,w,h,Math.round(x),Math.round(y),w*scale,h*scale);c.globalAlpha=alpha}
  stats.frameDraws++;stats.totalDraws++;stats.peakDraws=Math.max(stats.peakDraws,stats.frameDraws);
 }
 function sprite(c,id,x,foot,color=1,scale=2){const r=data.sprites[id];if(!r)return;region(c,id,0,0,r.w,r.h,x-r.pivot[0]*scale,foot-r.pivot[1]*scale,scale,color)}
 const pose=(id,t,speed=180)=>reduced.matches?id+'-f0':id+'-f'+(Math.floor(t/speed)%4);
 const colorFor=g=>clamp(.42+g.restorationLevel()*.58);
 function repeat(c,id,left,right,y,color=1,height=100){if(right<=left)return;const r=data.sprites[id],width=r.w*2;const start=Math.floor(left/width)*width;c.save();c.beginPath();c.rect(left,y,right-left,height);c.clip();for(let x=start;x<right;x+=width)region(c,id,0,0,r.w,r.h,x,y,2,color);c.restore()}
 function beam(c,id,x,y,width,color=1){const r=data.sprites[id],edge=Math.min(8,Math.floor(r.w/3)),ew=edge*2;c.save();c.beginPath();c.rect(x,y,width,r.h*2);c.clip();region(c,id,0,0,edge,r.h,x,y,2,color);region(c,id,r.w-edge,0,edge,r.h,x+width-ew,y,2,color);const sourceW=r.w-edge*2;for(let dx=ew;dx<width-ew;){const sw=Math.min(sourceW,(width-ew-dx)/2);region(c,id,edge,0,sw,r.h,x+dx,y,2,color);dx+=sw*2}c.restore()}
 function placed(c,g,id,x,foot,color,scale=2){const r=data.sprites[id];if(r&&visible(x-r.w*scale/2,r.w*scale,g.camera))sprite(c,id,x,foot,color,scale)}
 function ground(c,g,z){if(!loaded)return false;const left=Math.max(z.start,g.camera-80),right=Math.min(z.end,g.camera+1360);if(right<=left)return true;const col=colorFor(g),id=z.id==='pch'?'ground-coast':'ground-sidewalk';c.save();c.imageSmoothingEnabled=false;repeat(c,id,left,right,620,col);
  if(z.id==='pch'){repeat(c,'ground-sand',Math.max(left,3360),Math.min(right,4240),620,col);const al=Math.max(left,4240),ar=Math.min(right,5000);if(ar>al)repeat(c,'ground-marble',al,ar,620,g.encounters.queenComplete?1:clamp(1-g.boss.hp/g.boss.maxHp));}
  if(z.id==='la'){const l=Math.max(left,7980),r=Math.min(right,8850);if(r>l)repeat(c,'ground-marble',l,r,620,g.encounters.finalComplete?1:col*.7)}
  if(z.id==='hillcrest')placed(c,g,'sidewalk-drain',2190,653,col);
  if(z.id==='la')placed(c,g,'urban-crosswalk',6840,620,col);
  c.restore();return true;
 }
 function groundJoins(c,g){if(!loaded)return;const col=colorFor(g);c.save();c.imageSmoothingEnabled=false;
  for(const[x,left,right]of[[3300,'ground-sidewalk','ground-sand'],[4240,'ground-sand','ground-marble'],[5000,'ground-marble','ground-sidewalk'],[7980,'ground-sidewalk','ground-marble'],[8850,'ground-marble','ground-sidewalk']]){if(!visible(x-32,64,g.camera))continue;c.save();c.beginPath();c.rect(x-32,620,64,100);c.clip();repeat(c,left,x-32,x+32,620,col);for(let i=0;i<8;i++){c.save();c.beginPath();c.rect(x-32+i*8,620,8,100);c.clip();c.globalAlpha=(i+.5)/8;repeat(c,right,x-32,x+32,620,col);c.restore()}c.restore()}c.restore();
 }
 function platform(c,g,p,t){if(!loaded)return false;const zone=p.x<3300?'hillcrest':p.x<5000?'pch':p.x<6600?'hollywood':'la',col=colorFor(g),cap=zone==='hillcrest'?'wood-cap':zone==='pch'&&p.x<4240?'coast-cap':zone==='pch'?'arena-cap':zone==='la'?'urban-ledge':'stone-cap';
  c.save();c.imageSmoothingEnabled=false;
  // A recognizable exact horizontal top belongs to the original one-way span.
  // Lower brackets, rock and posts are explicitly decorative and stay behind actors.
  if(zone==='hillcrest'){const id=p.x===1800?'bracket-a':p.x===2160?'bracket-b':'bracket-c';sprite(c,id,p.x+24,p.y+72,col,1.2);sprite(c,id,p.x+p.w-24,p.y+72,col,1.2)}
  else if(zone==='pch'&&p.x<4240){c.save();c.beginPath();c.rect(p.x,p.y+24,p.w,100);c.clip();sprite(c,'cliff-body',p.x+p.w/2,p.y+96,col);c.restore()}
  else{sprite(c,'arena-support',p.x+p.w/2,p.y+72,col,1.5)}
  beam(c,cap,p.x,p.y,p.w,col);c.restore();return true;
 }
 function hillcrest(c,g,t,col){
  for(const x of [1740,2480,3220])placed(c,g,pose('palm',t+x,240),x,620,col);
  placed(c,g,'shop-books',1510,620,col);placed(c,g,'HC-01',1880,620,col,3);placed(c,g,'HC-02',2390,620,col,3);placed(c,g,'HC-03',2900,620,col,3);placed(c,g,'shop-bar',3220,620,col);
  placed(c,g,'roof-utilities',3220,399,col);placed(c,g,'tree-planter',3210,620,col,1.65);placed(c,g,'patio',2415,620,col,1.45);
  placed(c,g,'pride-mural',2465,620,col,1.2);placed(c,g,'bicycle',2870,620,col,1.5);placed(c,g,'bench',1515,620,col,1.5);placed(c,g,'mailbox',1660,620,col,1.5);placed(c,g,'trash',2890,620,col,1.5);
  for(const x of [1690,2500,3260])placed(c,g,pose('streetlamp',t+x,220),x,620,col);
  placed(c,g,pose('string-lights',t,200),1920,476,col,1.2);placed(c,g,pose('pride-flag',t,160),1690,438,Math.max(.65,col),1.5);placed(c,g,pose('pride-flag',t+160,160),3260,435,Math.max(.65,col),1.5);
  placed(c,g,'hillcrest-sign',3140,352,col);placed(c,g,'planter-long',2920,620,col,1.5);
 }
 function coast(c,g,t,col){
  c.save();c.globalAlpha*=.72;placed(c,g,'lifeguard',3560,650,col,1.5);c.restore();placed(c,g,'surfboards',3745,620,col,1.5);placed(c,g,'boardwalk',4030,665,col,1.5);placed(c,g,'beach-umbrella',3840,620,col);placed(c,g,'beach-chairs',3900,620,col,1.5);
  placed(c,g,'tide-pool',3410,620,col,1.5);placed(c,g,'driftwood',4110,620,col,1.5);placed(c,g,'coast-sign',4110,620,col);placed(c,g,'beach-palm',4200,620,col);placed(c,g,'shore-rocks',3350,620,col);
  // Foam only appears with the coastal backdrop, never as an opaque neighbor-zone block.
  if(g.player.x>=3300&&g.player.x<5000){const wave=['wave-a','wave-b','wave-c','wave-b'][reduced.matches?0:Math.floor(t/220)%4];c.save();c.globalAlpha=.62;for(const x of [3460,3810,4070])placed(c,g,wave,x,604,col);c.globalAlpha=.28;repeat(c,pose('reflection',t,240),Math.max(3320,g.camera),Math.min(4240,g.camera+1280),548,col,72);c.restore()}
  const restoration=g.encounters.queenComplete?1:clamp(1-g.boss.hp/g.boss.maxHp);
  placed(c,g,'queen-palace',4540,620,restoration,2.5);placed(c,g,'queen-banner',4210,414,restoration);placed(c,g,'curtain-gold',4290,479,restoration,1.5);placed(c,g,'curtain-gold',4800,479,restoration,1.5);
  placed(c,g,'column-gold',4230,620,restoration);placed(c,g,'column-gold',4840,620,restoration);placed(c,g,pose('fountain',t,210),4880,620,restoration,1.4);placed(c,g,'arena-flowers',4760,620,restoration,1.3);
 }
 function hollywood(c,g,t,col){
  placed(c,g,'la-cafe',5160,620,col);placed(c,g,'la-theater',5550,620,col);placed(c,g,'la-brick',5950,620,col);placed(c,g,'la-glass',6370,620,col);
  placed(c,g,'urban-roof',5930,307,col,1.4);placed(c,g,'bus-shelter',5310,620,col,1.3);placed(c,g,'neon-film',5560,365,col,1.2);placed(c,g,'neon-cocktail',6360,395,col,1.4);
  for(const x of [5050,5760,6530])placed(c,g,pose('streetlamp',t+x,220),x,620,col);placed(c,g,'urban-planter',5780,620,col,1.4);placed(c,g,'urban-bench',6120,620,col,1.4);
 }
 function downtown(c,g,t,col){
  placed(c,g,'la-brick',6780,620,col);placed(c,g,'la-florist',7180,620,col);placed(c,g,'la-glass',7700,620,col);placed(c,g,'water-tank',6780,328,col,1.3);placed(c,g,'urban-roof',7170,352,col,1.3);
  placed(c,g,'billboard',7575,452,col,2.5);placed(c,g,'neon-city',7110,370,col,1.4);placed(c,g,'neon-rainbow',7250,443,col);placed(c,g,'bus-shelter',6900,620,col,1.3);
  placed(c,g,'urban-bench',7420,620,col,1.4);placed(c,g,'urban-planter',7320,620,col,1.5);placed(c,g,'flower-tree',7860,620,col,1.6);
  for(const x of [6680,7300,7840,8930])placed(c,g,pose('streetlamp',t+x,220),x,620,col);
  const restore=g.encounters.finalComplete?1:col*(g.court.drain>0?.3:.75);
  placed(c,g,'court-house',8350,620,restore);placed(c,g,'court-banner',8080,414,restore);placed(c,g,'curtain-purple',8130,495,restore,1.5);placed(c,g,'curtain-purple',8580,495,restore,1.5);
  placed(c,g,'lion-statue',8060,620,restore,1.5);placed(c,g,'justice-statue',8725,620,restore,1.65);placed(c,g,'arena-balustrade',8350,620,restore,1.5);
  placed(c,g,g.encounters.finalComplete?'rainbow-arch':'door-arch',7902,620,restore);placed(c,g,'arena-flowers',8870,620,restore,1.5);placed(c,g,'la-cafe',9050,620,col);
 }
 function zone(c,g,z,t){if(!loaded)return false;stats.lastDistrict=z.id;const col=colorFor(g);c.save();c.imageSmoothingEnabled=false;c.beginPath();c.rect(z.start,0,z.end-z.start,720);c.clip();
  if(z.id==='hillcrest')hillcrest(c,g,t,col);else if(z.id==='pch')coast(c,g,t,col);else if(z.id==='hollywood')hollywood(c,g,t,col);else if(z.id==='la')downtown(c,g,t,col);else{placed(c,g,'planter-long',800,620,col);placed(c,g,'bench',1100,620,col);placed(c,g,pose('streetlamp',t,220),1230,620,col)}
  c.restore();return true;
 }
 function backdrop(c,g,panel){if(!loaded)return false;const transitions=[[1450,0,1],[3300,1,2],[5000,2,3],[5600,3,4],[6600,4,5]],near=transitions.find(([x])=>Math.abs(g.player.x-x)<90);
  const draw=p=>{QuestMasterArt.background(c,p,g.camera,1280,720);if(p===2&&!g.encounters.queenComplete){c.fillStyle='rgba(145,127,102,.38)';c.fillRect(0,0,1280,720)}};
  c.save();if(near){const[x,lo,hi]=near;draw(lo);const alpha=c.globalAlpha;c.globalAlpha=alpha*clamp((g.player.x-x+90)/180);draw(hi)}else draw(panel);c.restore();return true;
 }
 function begin(){stats.frameDraws=0;stats.frames++}
 window.QuestSoCalArt=Object.freeze({ready,zone,ground,groundJoins,platform,backdrop,begin,status:()=>({loaded,reducedMotion:reduced.matches,sprites:Object.keys(data?.sprites||{}).length,textures:2,decodedBytes:data?data.width*data.height*8:0,...stats,failed:[...stats.failed]}),scope:'World1 owner-art presentation; existing geometry,combat,saves and transitions unchanged'});
})();
