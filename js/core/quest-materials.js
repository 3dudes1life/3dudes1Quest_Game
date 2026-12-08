/* Bounded, static pixel tiles for the 1992 play-layer slice. Presentation only. */
(() => {
  'use strict';
  const palettes = {
    roof: ['#252338', '#45405b', '#5c5470', '#96839a', '#f8d898'],
    pavement: ['#242235', '#39364e', '#4d4861', '#7c7187', '#d4c4ba'],
    stone: ['#263b42', '#59696b', '#7e8b85', '#b5bd9d', '#f8d898'],
    wood: ['#382f29', '#705039', '#997047', '#bc9360', '#f8d898'],
    earth: ['#77654b', '#b29a6c', '#c5b181', '#d4be87', '#68775a'],
    porch: ['#5d3d3e', '#9d684d', '#b77f58', '#dab482', '#f8d898'],
    walk: ['#342b46', '#65516a', '#8a6b80', '#baa0a2', '#f8d898'],
    coast: ['#405c66', '#81958f', '#aeb59b', '#d4c99b', '#f8e7b3'],
    studio: ['#28253b', '#4b405c', '#70556e', '#aa8798', '#f8d898'],
    rock: ['#293d42', '#62736e', '#819088', '#b1b79d', '#f8d898'],
    timber: ['#392e29', '#785339', '#a1754b', '#c49965', '#f8d898'],
    ice: ['#24415b', '#4e8ba3', '#81bccb', '#b4e1e5', '#effbff'],
    snow: ['#3a5e76', '#698ba0', '#9abaca', '#d3e4e9', '#f0f8ff'],
    steel: ['#202c39', '#425969', '#718b98', '#a4b6b9', '#d4e8e7']
  };
  const tiles = new Map();
  // Fixed palette set, never keyed by time/position. Context patterns are weakly held.
  const patterns = new WeakMap();
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const aura = {visible:false,won:false,phase:0,maxAlpha:0};
  function tile(kind) {
    if (tiles.has(kind)) return tiles.get(kind);
    const canvas = document.createElement('canvas'); canvas.width = 64; canvas.height = 32;
    const c = canvas.getContext('2d'), p = palettes[kind];
    if (['rock','timber','ice','snow','steel','coast'].includes(kind)) {
      c.fillStyle = kind === 'snow' ? p[3] : kind === 'coast' ? p[3] : p[1]; c.fillRect(0,0,64,32);
      if (kind === 'timber' || kind === 'steel') {
        c.fillStyle=p[0]; c.fillRect(0,15,64,2); c.fillRect(0,30,64,2);
        c.fillStyle=p[2]; c.fillRect(5,5,34,2); c.fillRect(28,23,30,2);
        c.fillStyle=p[3]; c.fillRect(8,3,3,3); c.fillRect(54,19,3,3);
      } else {
        c.fillStyle=p[2]; c.fillRect(5,9,22,2); c.fillRect(31,23,27,2);
        c.fillStyle=p[3]; if(kind!=='snow'&&kind!=='coast'){c.fillRect(8,4,14,2);c.fillRect(36,18,16,2)}
        if(kind==='rock'||kind==='ice'){c.fillStyle=p[0];c.fillRect(27,10,2,6);c.fillRect(29,16,12,2)}
      }
      tiles.set(kind,canvas);return canvas;
    }
    if (kind === 'earth') {
      // Earth is sediment and embedded pebbles, not the city's regular brick bond.
      c.fillStyle = p[3]; c.fillRect(0, 0, 64, 32);
      c.fillStyle = p[2]; c.fillRect(4, 12, 24, 2); c.fillRect(34, 25, 26, 2);
      c.fillStyle = p[1]; c.fillRect(15, 13, 8, 1); c.fillRect(43, 26, 8, 1);
      c.fillStyle = p[2]; c.fillRect(44, 5, 5, 3); c.fillRect(8, 23, 4, 2);
      tiles.set(kind, canvas); return canvas;
    }
    c.fillStyle = p[1]; c.fillRect(0, 0, 64, 32);
    for (let row = 0; row < 2; row++) {
      const y = row * 16, offset = row * 16;
      for (let x = -offset; x < 64; x += 32) {
        c.fillStyle = p[0]; c.fillRect(x, y + 14, 32, 2); c.fillRect(x, y, 2, 14);
        c.fillStyle = p[2]; c.fillRect(x + 2, y, 28, 2);
        c.fillStyle = p[3]; c.fillRect(x + 4, y + 3, 6, 1);
      }
    }
    tiles.set(kind, canvas); return canvas;
  }
  function face(c, x, y, w, h, kind) {
    let cache = patterns.get(c); if (!cache) patterns.set(c, cache = new Map());
    if (!cache.has(kind)) cache.set(kind, c.createPattern(tile(kind), 'repeat'));
    c.save(); c.translate(Math.round(x), Math.round(y));
    c.fillStyle = cache.get(kind); c.fillRect(0, 0, w, h); c.restore();
  }
  function slab(c, x, y, w, h, kind = 'roof') {
    const p = palettes[kind];
    c.save();
    // All paint stays inside the existing collision rectangle, including its top.
    face(c, x, y, w, h, kind);
    c.fillStyle = p[4]; c.fillRect(x, y, w, 3);
    c.fillStyle = p[3]; c.fillRect(x, y + 3, w, 3);
    c.fillStyle = p[0]; c.fillRect(x, y + h - 3, w, 3); c.fillRect(x + w - 3, y + 6, 3, h - 9);
    c.restore();
  }
  function pavement(c, x, y, w, h) {
    c.save(); face(c, x, y, w, h, 'pavement');
    c.fillStyle = '#d4c4ba'; c.fillRect(x, y, w, 3);
    c.fillStyle = '#7c7187'; c.fillRect(x, y + 3, w, 7);
    c.fillStyle = '#242235'; c.fillRect(x, y + 10, w, 3);
    // Sparse drain slots and broken neon reflections, below the walkable rim.
    for (let wx = Math.ceil(x / 192) * 192; wx + 32 < x + w; wx += 192) {
      c.fillStyle = '#242235'; c.fillRect(wx, y + 17, 28, 8);
      c.fillStyle = '#7c7187'; for (let dx = 4; dx < 28; dx += 6) c.fillRect(wx + dx, y + 18, 2, 5);
      c.fillStyle = '#68506d'; c.fillRect(wx + 36, y + 15, 18, 2);
      c.fillStyle = '#48616b'; c.fillRect(wx + 42, y + 19, 8, 2);
    }
    c.restore();
  }
  function building(c, x, y, w, h) {
    c.save();
    c.fillStyle = '#17172d'; c.fillRect(x, y, 4, h); c.fillRect(x + w - 4, y, 4, h);
    c.fillStyle = '#71637d'; c.fillRect(x + 4, y, w - 8, 3);
    c.fillStyle = '#473b5c'; c.fillRect(x + 4, y + 3, w - 8, 5);
    c.fillStyle = '#17172d'; c.fillRect(x, y + 8, w, 3);
    // Preserve the original window placements; add a tiny sill and dark mullion.
    for (let wy = y + 28; wy < y + h - 25; wy += 38) for (let wx = x + 22; wx < x + w - 18; wx += 42) if ((wx + wy) % 3) {
      c.fillStyle = '#352943'; c.fillRect(wx + 8, wy, 2, 11);
      c.fillStyle = '#9b7e68'; c.fillRect(wx - 1, wy + 11, 20, 2);
    }
    c.restore();
  }
  function forestBank(c, camera, ground, height, start=2700, end=3400) {
    // Cull at matching100px polygon vertices; do not approximate or change terrain geometry.
    const left=Math.max(start,Math.floor(camera/100)*100-100),right=Math.min(end,Math.ceil((camera+1280)/100)*100+100);
    if(right<=left)return;
    c.save(); c.beginPath(); c.moveTo(left - camera, ground(left));
    for (let wx = left+100; wx <= right; wx += 100) c.lineTo(wx - camera, ground(wx));
    c.lineTo(right - camera, height); c.lineTo(left - camera, height); c.closePath(); c.clip();
    face(c, left - camera, 0, right-left, height, 'earth');
    for (let wx = Math.ceil(left/128)*128; wx < right; wx += 128) {
      const x = wx - camera, y = ground(wx);
      c.fillStyle = '#68775a'; c.fillRect(x + 4, y + 3, 24, 3); c.fillRect(x + 24, y + 6, 12, 2);
      c.fillStyle = '#77654b'; c.fillRect(x + 10, y + 12, 3, 16); c.fillRect(x + 13, y + 26, 18, 3);
      c.fillStyle = '#d4be87'; c.fillRect(x + 13, y + 13, 2, 12);
    }
    c.restore();
  }
  function districtKind(x){return x<1450?'porch':x<3300?'walk':x<5000?'coast':x<6600?'studio':'pavement'}
  function districtGround(c,x,y,w,h,kind){
    if(kind==='pavement')return pavement(c,x,y,w,h);
    c.save();face(c,x,y,w,h,kind);const p=palettes[kind];
    c.fillStyle=p[4];c.fillRect(x,y,w,3);c.fillStyle=p[2];c.fillRect(x,y+3,w,7);c.fillStyle=p[0];c.fillRect(x,y+10,w,3);
    for(let wx=Math.ceil(x/192)*192;wx+36<x+w;wx+=192){
      if(kind==='walk'){['#e46b85','#e4bd72','#75bfa0','#7c9ccd'].forEach((color,i)=>{c.fillStyle=color;c.fillRect(wx+i*7,y+17,6,3)})}
      else if(kind==='studio'){c.fillStyle=p[3];c.fillRect(wx+8,y+20,8,8);c.fillStyle=p[1];c.fillRect(wx+10,y+22,4,4)}
      else{c.fillStyle=p[3];c.fillRect(wx+4,y+18,26,2)}
    }c.restore();
  }
  function facade(c,x,y,w,h,kind){c.save();const p=palettes[kind];c.fillStyle=p[3];c.fillRect(x+3,y+2,w-6,3);c.fillStyle=p[0];c.fillRect(x+w-6,y+5,3,h-5);c.fillRect(x+4,y+37,w-8,3);c.restore()}
  function thinIce(c,x,y,w,h){c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.fillStyle='#4d93ad';c.fillRect(x,y,w,h);for(let dx=8;dx<w;dx+=42){c.fillStyle='#153a54';c.fillRect(x+dx,y+4,13,2);c.fillRect(x+dx+11,y+6,2,6);c.fillRect(x+dx+13,y+10,9,2);c.fillRect(x+dx+20,y+12,2,8);c.fillStyle='#acd9e3';c.fillRect(x+dx+2,y+2,10,2)}c.restore()}
  function aurora(c,time,won,visible=true){
    aura.visible=visible;if(!visible)return;
    const phase=reducedMotion.matches?0:time*.00025,colors=won?['#ff5fa2','#ffae50','#ffe66d','#54e7b2','#76d3de','#977bde']:['#54e7b2','#76d3de','#977bde'];
    c.save();aura.visible=true;aura.won=won;aura.phase=phase;aura.maxAlpha=0;
    for(let i=0;i<6;i++){const alpha=won?(i===2||i===3?.44:.28):.17;aura.maxAlpha=Math.max(aura.maxAlpha,alpha);c.globalAlpha*=alpha;c.fillStyle=colors[i%colors.length];for(let x=0;x<1280;x+=12)c.fillRect(x,62+i*21+Math.round(Math.sin(x*.006+phase+i*.35)*14),12,won?8:6);c.globalAlpha/=alpha}c.restore();
  }
  function lakeRipples(c,camera,time,restored){if(!restored||camera>3550||camera+1280<2600)return;c.save();c.fillStyle='#a9e7dd';const step=reducedMotion.matches?0:Math.floor(time/160)%4;for(let i=0;i<3;i++){const x=3020-camera+(i-1)*74,y=373+i*7;c.fillRect(x-step*2,y,38+step*4,2);c.fillRect(x+8-step,y+4,22+step*2,2)}c.restore()}
  function status(){return{cachedTiles:tiles.size,maxTiles:Object.keys(palettes).length,tilePixelBytes:tiles.size*64*32*4,reducedMotion:reducedMotion.matches,aurora:{...aura}}}
  window.QuestMaterials = Object.freeze({slab, pavement, building, forestBank,districtKind,districtGround,facade,thinIce,aurora,lakeRipples,status});
})();
