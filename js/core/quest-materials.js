/* Bounded, static pixel tiles for the 1992 play-layer slice. Presentation only. */
(() => {
  'use strict';
  const palettes = {
    roof: ['#252338', '#45405b', '#5c5470', '#96839a', '#f8d898'],
    pavement: ['#242235', '#39364e', '#4d4861', '#7c7187', '#d4c4ba'],
    stone: ['#263b42', '#59696b', '#7e8b85', '#b5bd9d', '#f8d898'],
    wood: ['#382f29', '#705039', '#997047', '#bc9360', '#f8d898'],
    earth: ['#77654b', '#b29a6c', '#c5b181', '#d4be87', '#68775a']
  };
  const tiles = new Map();
  // Each context owns its CanvasPatterns; at most five 64x32 tiles per context.
  const patterns = new WeakMap();
  function tile(kind) {
    if (tiles.has(kind)) return tiles.get(kind);
    const canvas = document.createElement('canvas'); canvas.width = 64; canvas.height = 32;
    const c = canvas.getContext('2d'), p = palettes[kind];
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
  function forestBank(c, camera, ground, height) {
    // One reviewed arena slice only. Match the existing ground polygon's 100px vertices.
    if (camera + 1280 < 2700 || camera > 3400) return;
    c.save(); c.beginPath(); c.moveTo(2700 - camera, ground(2700));
    for (let wx = 2800; wx <= 3400; wx += 100) c.lineTo(wx - camera, ground(wx));
    c.lineTo(3400 - camera, height); c.lineTo(2700 - camera, height); c.closePath(); c.clip();
    face(c, 2700 - camera, 0, 700, height, 'earth');
    for (let wx = 2700; wx < 3400; wx += 64) {
      const x = wx - camera, y = ground(wx);
      c.fillStyle = '#68775a'; c.fillRect(x + 4, y + 3, 24, 3); c.fillRect(x + 24, y + 6, 12, 2);
      c.fillStyle = '#77654b'; c.fillRect(x + 10, y + 12, 3, 16); c.fillRect(x + 13, y + 26, 18, 3);
      c.fillStyle = '#d4be87'; c.fillRect(x + 13, y + 13, 2, 12);
    }
    c.restore();
  }
  window.QuestMaterials = Object.freeze({slab, pavement, building, forestBank});
})();
