import { WIDTH, HEIGHT, THEMES, mapLayout, formatTime, rating } from './config.js';
const INK = '#f1ead4', MUTED = '#a8b8a9', GOLD = '#e4c482';
const hash = (x, y, n = 0) => { const v = Math.sin(x * 127.1 + y * 311.7 + n * 74.7) * 43758.5453; return v - Math.floor(v); };
export function createRenderer(canvas) {
  canvas.width = WIDTH; canvas.height = HEIGHT;
  const c = canvas.getContext('2d');
  const buttons = [];
  function text(value, x, y, size = 16, color = INK, family = 'sans-serif', align = 'left') {
    c.font = `${size}px ${family}`; c.fillStyle = color; c.textAlign = align; c.textBaseline = 'alphabetic'; c.fillText(value, x, y);
  }
  function rect(x, y, w, h, fill, stroke) {
    c.fillStyle = fill; c.fillRect(x, y, w, h);
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = 1; c.strokeRect(x + .5, y + .5, w - 1, h - 1); }
  }
  function line(x, y, a, b, color, width = 1) {
    c.beginPath(); c.moveTo(x, y); c.lineTo(a, b); c.strokeStyle = color; c.lineWidth = width; c.stroke();
  }
  function circle(x, y, r, color) { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fillStyle = color; c.fill(); }
  function glow(x, y, r, color, strength = .6) {
    const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, color); g.addColorStop(1, 'transparent');
    c.save(); c.globalAlpha = strength; circle(x, y, r, g); c.restore();
  }
  function diamond(x, y, size, color) {
    c.beginPath(); c.moveTo(x, y - size); c.lineTo(x + size * .65, y); c.lineTo(x, y + size); c.lineTo(x - size * .65, y); c.closePath(); c.fillStyle = color; c.fill();
    line(x, y - size * .7, x, y + size * .4, '#fff8d2', 1);
  }
  function star(x, y, r, color = GOLD) {
    c.beginPath();
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, d = i % 2 ? r * .43 : r; c.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d); }
    c.closePath(); c.fillStyle = color; c.fill();
  }
  function ornament(x, y, size = 18) {
    c.strokeStyle = GOLD; c.lineWidth = 1;
    c.beginPath(); c.arc(x, y, size, 0, Math.PI * 2); c.stroke();
    diamond(x, y, size * .65, GOLD);
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; line(x + Math.cos(a) * (size + 4), y + Math.sin(a) * (size + 4), x + Math.cos(a) * (size + 9), y + Math.sin(a) * (size + 9), GOLD); }
  }
  function button(id, label, x, y, w, h, primary = false, active = false) {
    rect(x, y, w, h, primary ? '#dfc08b' : active ? '#344e42' : '#172b26', primary ? '#ffdfaa' : '#4c6353');
    text(label, x + w / 2, y + h / 2 + 5, 14, primary ? '#182b23' : INK, 'sans-serif', 'center');
    buttons.push({ id, x, y, w, h });
  }
  function keeper(x, y, s, facing = 1, flash = false, rim = false) {
    c.save(); c.translate(x, y); c.scale(s, s);
    c.globalAlpha = flash ? .65 : 1;
    c.save(); c.scale(1, .38); circle(0, 21, 15, '#07120cb0'); c.restore();
    line(-5, 7, -6, 15, '#161f20', 5); line(5, 7, 6, 15, '#161f20', 5);
    c.beginPath(); c.moveTo(0, -13); c.quadraticCurveTo(-12, -7, -12, 9); c.quadraticCurveTo(0, 16, 12, 9); c.quadraticCurveTo(10, -7, 0, -13); c.fillStyle = '#b6c3a4'; c.fill();
    if (rim) { c.strokeStyle = '#fff0bd'; c.lineWidth = 1.7; c.stroke(); }
    c.beginPath(); c.moveTo(-7, -2); c.lineTo(-12, 9); c.lineTo(1, 12); c.lineTo(0, -2); c.fillStyle = '#728b72'; c.fill();
    circle(0, -10, 8, '#cad0ab'); circle(facing * 2, -9, 5, '#d5b08a');
    c.beginPath(); c.arc(0, -12, 8, Math.PI, Math.PI * 2); c.lineTo(8, -8); c.lineTo(-8, -8); c.fillStyle = '#70856b'; c.fill();
    if (rim) { c.strokeStyle = '#fff0bd'; c.lineWidth = 1.5; c.stroke(); }
    if (rim) line(facing * 7, -1, facing * 16, 1, '#fff0bd', 7);
    line(facing * 7, -1, facing * 16, 1, '#b8c7a9', 5);
    const lx = facing * 18;
    glow(lx, 4, 45, '#ffcf69', .5);
    c.strokeStyle = '#e3c07e'; c.lineWidth = 1.5; c.strokeRect(lx - 4, 0, 8, 11);
    rect(lx - 2.5, 2, 5, 7, '#ffe6a0'); line(lx - 5, 0, lx + 5, 0, '#584934', 2); line(lx - 5, 11, lx + 5, 11, '#584934', 2);
    c.restore();
  }
  // Clip local light and the enlarged keeper to corridors so walls stay readable.
  // The caller saves/restores the context around this floor-only mask.
  function clipFloors(w, layout, cx, cy, radius = 3) {
    const { x: ox, y: oy, tile: t } = layout, m = w.maze;
    c.beginPath();
    for (let y = Math.max(0, Math.floor(cy) - radius); y <= Math.min(m.height - 1, Math.floor(cy) + radius); y++) {
      for (let x = Math.max(0, Math.floor(cx) - radius); x <= Math.min(m.width - 1, Math.floor(cx) + radius); x++) {
        if (m.cells[y * m.width + x]) c.rect(ox + x * t, oy + y * t, t, t);
      }
    }
    c.clip();
  }
  function beacon(w, layout, cell, color, strength) {
    const { x: ox, y: oy, tile: t } = layout;
    const x = ox + (cell.x + .5) * t, y = oy + (cell.y + .5) * t;
    c.save(); clipFloors(w, layout, cell.x + .5, cell.y + .5);
    const light = c.createLinearGradient(x, y - t * 1.5, x, y + t * .35);
    light.addColorStop(0, 'transparent'); light.addColorStop(.7, color); light.addColorStop(1, 'transparent');
    c.globalAlpha = strength;
    c.beginPath(); c.moveTo(x - t * .12, y - t * 1.5); c.lineTo(x + t * .12, y - t * 1.5);
    c.lineTo(x + t * .32, y + t * .35); c.lineTo(x - t * .32, y + t * .35); c.closePath();
    c.fillStyle = light; c.fill(); c.restore();
  }
  function tileArt(w, layout, time) {
    const { x: ox, y: oy, tile: t } = layout, m = w.maze, p = THEMES[w.garden];
    rect(ox - 9, oy - 9, m.width * t + 18, m.height * t + 18, '#0a1717', '#516353');
    for (let y = 0; y < m.height; y++) for (let x = 0; x < m.width; x++) {
      const px = ox + x * t, py = oy + y * t, n = hash(x, y, w.garden), floor = m.cells[y * m.width + x];
      if (floor) {
        rect(px, py, t + .5, t + .5, n > .5 ? p.floor : p.floor2);
        rect(px + 2, py + 2, t - 4, t - 4, 'transparent', '#ffffff09');
        line(px + t * .15, py + t * .8, px + t * .38, py + t * .82, '#0b181d55');
        for (let j = 0; j < 3; j++) {
          const a = hash(x, y, j + 20), b = hash(x, y, j + 30);
          rect(px + a * (t - 4) + 1, py + b * (t - 4) + 1, 1.5, 1, '#bac4a022');
        }
        if (w.garden && n > .43) {
          c.globalAlpha = .3; rect(px + 2, py + t * .55, t - 4, t * .33, p.water); c.globalAlpha = 1;
          line(px + 5, py + t * .65, px + t * .6, py + t * .65, p.moss, .7);
          if (n > .7) line(px + t * .45, py + t * .78, px + t - 5, py + t * .78, p.water, 1);
        }
        if (n < .18) {
          for (let j = 0; j < 3; j++) line(px + t * .15 + j * 3, py + t * .8, px + t * .1 + j * 4, py + t * .65, p.moss, 1);
        }
      } else {
        rect(px, py, t + .5, t + .5, '#10221f');
        rect(px + 1, py + 1, t - 2, t - 3, p.wall);
        rect(px + 2, py + 1, t - 4, t * .21, p.cap);
        rect(px + 2, py + t * .72, t - 4, t * .24, '#14262566');
        line(px + 1, py + t * .48, px + t - 2, py + t * .48, '#172c2a77');
        line(px + t * (n > .5 ? .35 : .65), py + t * .24, px + t * (n > .5 ? .35 : .65), py + t * .47, '#172c2a66');
        if (n > .55) {
          c.beginPath(); c.moveTo(px + t * .2, py + 2); c.bezierCurveTo(px + t * .7, py + t * .25, px + t * .1, py + t * .4, px + t * .5, py + t * .8); c.strokeStyle = '#233c2b'; c.lineWidth = 1.5; c.stroke();
          for (let j = 0; j < 4; j++) {
            const lx = px + t * (.25 + j % 2 * .16), ly = py + t * (.14 + j * .15);
            c.save(); c.translate(lx, ly); c.rotate(j % 2 ? -.5 : .5); c.fillStyle = p.moss; c.globalAlpha = .65; c.beginPath(); c.ellipse(0, 0, t * .095, t * .04, 0, 0, Math.PI * 2); c.fill(); c.restore();
          }
        }
        if (n < .1 && y > 0 && m.cells[(y - 1) * m.width + x]) {
          rect(px + t * .44, py + t * .35, t * .12, t * .25, '#3a3028');
          glow(px + t * .5, py + t * .32, t, '#ffcf70', .35);
          diamond(px + t * .5, py + t * .28, t * .12, '#ffe0a2');
        }
      }
      if (!w.explored[y * m.width + x]) rect(px, py, t + .6, t + .6, '#06131b85');
    }
    // A visible dotted route makes click-to-walk legible.
    for (const point of w.path) circle(ox + (point.x + .5) * t, oy + (point.y + .5) * t, 1.6, '#d8c79177');
    const en = w.maze.entrance;
    const ex = ox + (en.x + .5) * t, ey = oy + (en.y + .5) * t;
    c.strokeStyle = '#bfc69b'; c.lineWidth = 1; c.beginPath(); c.arc(ex, ey, t * .28, 0, Math.PI * 2); c.stroke();
    line(ex - t * .17, ey, ex + t * .17, ey, '#cbd7b0'); line(ex, ey - t * .17, ex, ey + t * .17, '#cbd7b0');
    for (const s of w.shards) if (!s.collected) {
      const sx = ox + (s.x + .5) * t, sy = oy + (s.y + .5) * t;
      beacon(w, layout, s, '#ffe5a3', .24);
      glow(sx, sy, t * 1.4, '#ffca61', .48); diamond(sx, sy, t * .27, '#ffe0a0');
      for (let j = 0; j < 5; j++) { const a = j * 2.4 + time * .5; circle(sx + Math.cos(a) * t * .36, sy + Math.sin(a) * t * .36, 1.1, '#fff1bb'); }
    }
    const gate = w.maze.exit, gx = ox + (gate.x + .5) * t, gy = oy + (gate.y + .5) * t;
    beacon(w, layout, gate, w.open ? '#ffe6a6' : '#dce4b8', w.open ? .32 : .18);
    glow(gx, gy, t * 1.65, w.open ? '#ffdd83' : '#c7d3ab', w.open ? .7 : .3);
    rect(gx - t * .32, gy - t * .35, t * .64, t * .7, '#12271f', w.open ? '#ffe4a2' : '#a4b29a');
    for (let j = -1; j <= 1; j++) line(gx + j * t * .15, gy - t * .27, gx + j * t * .15, gy + t * .28, w.open ? '#ffe7a3' : '#80907c', 2);
    diamond(gx, gy - t * .42, t * .12, w.open ? '#ffe7a3' : '#b4b99a');
    for (const spirit of w.wisps) {
      const sx = ox + spirit.x * t, sy = oy + spirit.y * t;
      glow(sx, sy, t * .9, '#f78656', .5);
      c.beginPath(); c.moveTo(sx - t * .16, sy + t * .14); c.quadraticCurveTo(sx - t * .34, sy - t * .1, sx, sy - t * .32); c.quadraticCurveTo(sx + t * .38, sy - t * .1, sx + t * .13, sy + t * .16); c.quadraticCurveTo(sx, sy + t * .05, sx - t * .16, sy + t * .14); c.fillStyle = '#f7a36e'; c.fill();
      circle(sx - t * .055, sy - t * .045, 1.2, '#59393c'); circle(sx + t * .065, sy - t * .045, 1.2, '#59393c');
      for (let j = 0; j < 3; j++) circle(sx + Math.sin(time + j) * t * .25, sy - t * (.4 + j * .12), 1, '#efbe83');
    }
    const playerX = ox + w.player.x * t, playerY = oy + w.player.y * t;
    c.save(); clipFloors(w, layout, w.player.x, w.player.y);
    const pulse = .5 + .5 * Math.sin(time * 2.6);
    glow(playerX, playerY, t * 2.5, p.glow, .22);
    glow(playerX + w.player.facing * t * .48, playerY + t * .1, t * 1.15, '#ffdc8d', .48);
    c.strokeStyle = '#ffe5a5'; c.lineWidth = 1.6;
    c.beginPath(); c.arc(playerX, playerY, t * .34, 0, Math.PI * 2); c.stroke();
    c.save(); c.globalAlpha = .22 + pulse * .16; c.lineWidth = 1.2;
    c.beginPath(); c.arc(playerX, playerY, t * (.43 + pulse * .045), 0, Math.PI * 2); c.stroke(); c.restore();
    keeper(playerX, playerY, t / 33, w.player.facing, w.invulnerable > 0 && Math.floor(time * 8) % 2 === 0, true);
    c.restore();
    // Sparse fireflies hover over the entire garden, independent of the simulation.
    for (let i = 0; i < 30; i++) {
      const fx = ox + hash(i, 99) * m.width * t, fy = oy + hash(i, 20) * m.height * t;
      const bright = .35 + .3 * Math.sin(time * .9 + i);
      c.globalAlpha = bright; glow(fx, fy, 7, '#d9eca1', .4); circle(fx, fy, 1, '#e5e7ad'); c.globalAlpha = 1;
    }
    const vignette = c.createRadialGradient(ox + m.width * t / 2, oy + m.height * t / 2, t * 3, ox + m.width * t / 2, oy + m.height * t / 2, m.width * t * .6);
    vignette.addColorStop(0, 'transparent'); vignette.addColorStop(1, '#030d1255'); rect(ox, oy, m.width * t, m.height * t, vignette);
  }
  function minimap(w, x, y, width, height) {
    const m = w.maze, t = Math.min(width / m.width, height / m.height), ox = x + (width - m.width * t) / 2, oy = y + (height - m.height * t) / 2;
    rect(x - 8, y - 8, width + 16, height + 16, '#0e211e', '#344b42');
    for (let j = 0; j < m.height; j++) for (let i = 0; i < m.width; i++) if (w.explored[j * m.width + i] && m.cells[j * m.width + i]) rect(ox + i * t, oy + j * t, Math.max(1, t - 1), Math.max(1, t - 1), '#839c84');
    for (const s of w.shards) if (!s.collected) diamond(ox + (s.x + .5) * t, oy + (s.y + .5) * t, 3, GOLD);
    rect(ox + m.exit.x * t, oy + m.exit.y * t, t, t, w.open ? '#ffe4a2' : '#9a8873');
    circle(ox + w.player.x * t, oy + w.player.y * t, 3.5, '#faf0cc');
  }
  function backdrop(w) {
    rect(0, 0, WIDTH, HEIGHT, THEMES[w.garden].sky);
    const g = c.createLinearGradient(0, 0, 1280, 720); g.addColorStop(0, '#29423455'); g.addColorStop(.6, '#12272a22'); g.addColorStop(1, '#050e18aa'); rect(0, 0, 1280, 720, g);
    // Fern silhouettes frame the canvas without obscuring the UI.
    for (let side = 0; side < 2; side++) for (let i = 0; i < 12; i++) {
      const x = side ? 1277 : 3, y = 170 + i * 47, d = side ? -1 : 1;
      line(x, y + 35, x + d * 24, y - 15, '#48634b44', 2);
      for (let j = 0; j < 4; j++) { line(x + d * j * 4, y + 25 - j * 10, x + d * (20 + j * 4), y + 24 - j * 13, '#58745044', 2); }
    }
  }
  function hud(w, time) {
    const p = THEMES[w.garden], count = w.shards.filter(s => s.collected).length;
    ornament(57, 48, 14);
    text('LANTERN OF THE', 88, 35, 10, GOLD); text('Sunken Garden', 87, 64, 27, INK, 'Georgia');
    text(p.tag, 39, 112, 12, p.accent);
    line(39, 125, 976, 125, '#59715c66');
    const stats = [[540, 'TIME', formatTime(w.time)], [698, 'STEPS', String(w.steps).padStart(3, '0')], [835, 'SUN SHARDS', `${count} / 3`]];
    for (const [x, label, value] of stats) { text(label, x, 31, 10, MUTED); text(value, x, 64, 28, label === 'SUN SHARDS' ? GOLD : INK, 'Georgia'); }
    button('pause', 'Ⅱ  PAUSE', 1004, 28, 110, 39); button('mute', w.muted ? '♪ OFF' : '♪ ON', 1124, 28, 116, 39);
    text(`GARDEN ${w.garden + 1} / 3`, 1238, 112, 12, p.accent, 'sans-serif', 'right');
    rect(26, 133, 962, 539, '#10221f88', '#4d665444');
    tileArt(w, mapLayout(w.maze), time);
    rect(1004, 133, 236, 539, '#132720', '#425c4d');
    text('THE KEEPER’S MAP', 1024, 162, 11, GOLD);
    minimap(w, 1027, 187, 190, 137);
    circle(1031, 350, 3, INK); text('You', 1042, 354, 11, MUTED); diamond(1104, 350, 4, GOLD); text('Shard', 1114, 354, 11, MUTED); rect(1171, 346, 7, 7, '#9a8873'); text('Gate', 1185, 354, 11, MUTED);
    line(1024, 374, 1220, 374, '#405a49');
    text(w.open ? 'THE GATE IS AWAKE' : 'GATHER THE SUN', 1024, 401, 12, GOLD);
    text(w.open ? 'Return the light to the gate.' : 'Find the three lost sun shards.', 1024, 425, 12, INK);
    for (let j = 0; j < 3; j++) {
      rect(1025 + j * 65, 442, 56, 46, '#0d201b', w.shards[j].collected ? '#bba46e' : '#3b5545');
      if (w.shards[j].collected) glow(1053 + j * 65, 465, 27, '#edc576', .3);
      diamond(1053 + j * 65, 465, 11, w.shards[j].collected ? '#f3d28b' : '#4c6351');
    }
    text('LANTERN KEEPER', 1024, 518, 10, MUTED); text('STAMINA', 1220, 518, 10, MUTED, 'sans-serif', 'right');
    rect(1024, 531, 196, 7, '#071713'); rect(1024, 531, 196 * w.stamina, 7, '#b8c99b');
    text('SHIFT to hurry · Rest to refill', 1024, 558, 11, MUTED);
    line(1024, 574, 1220, 574, '#405a49');
    text('WASD / ARROWS   Move', 1024, 598, 12, INK);
    text('CLICK a path       Walk there', 1024, 620, 12, INK);
    text('P / ESC   Pause     R   Restart', 1024, 645, 11, MUTED);
    if (w.noticeTime > 0) {
      rect(166, 612, 682, 39, '#15251bf2', '#b69f6c');
      text(w.notice, 507, 637, 12, GOLD, 'sans-serif', 'center');
    }
    text('✦  ' + p.name, 39, 699, 13, p.accent, 'Georgia');
    text('Ember wisps return you to the entrance · +12s', 977, 699, 12, MUTED, 'sans-serif', 'right');
    text('M  SOUND', 1238, 699, 11, MUTED, 'sans-serif', 'right');
  }
  function title(w, time) {
    // A living garden vignette on the right; the game uses this same handmade tile vocabulary.
    const preview = { ...w, explored: new Uint8Array(w.maze.cells.length).fill(1), invulnerable: 0 };
    const previewTile = Math.min(651 / w.maze.width, 403 / w.maze.height);
    c.save(); c.globalAlpha = .8; tileArt(preview, { x: 546, y: 180, tile: previewTile }, time); c.restore();
    const fog = c.createLinearGradient(330, 0, 900, 0); fog.addColorStop(0, '#10251f'); fog.addColorStop(.45, '#10251fee'); fog.addColorStop(1, '#10251f00'); rect(0, 0, 1200, 720, fog);
    const bottom = c.createLinearGradient(0, 470, 0, 720); bottom.addColorStop(0, 'transparent'); bottom.addColorStop(1, '#0b1c1c'); rect(0, 470, 1280, 250, bottom);
    text('AN EXPLORATION IN THREE GARDENS', 77, 70, 11, GOLD);
    line(77, 92, 237, 92, '#b49f6e');
    text('Lantern of the', 73, 177, 40, '#d8d9bc', 'Georgia');
    text('Sunken', 71, 257, 83, INK, 'Georgia');
    text('Garden', 71, 339, 83, INK, 'Georgia');
    text('The sun fell here, a long time ago.', 77, 391, 18, '#d1ceb2', 'Georgia');
    text('Carry your lantern through forgotten paths.', 77, 423, 15, MUTED);
    text('Gather its three shards. Let the gardens wake.', 77, 447, 15, MUTED);
    text('CHOOSE YOUR FIRST GARDEN', 77, 489, 10, GOLD);
    for (let i = 0; i < 3; i++) button(`select${i}`, ['01  DAWN', '02  CLOISTER', '03  EMBER'][i], 77 + i * 140, 505, 130, 37, false, w.selected === i);
    button('start', 'ENTER THE GARDEN    →', 77, 565, 410, 54, true);
    text('ENTER to begin', 282, 642, 11, MUTED, 'sans-serif', 'center');
    text('WASD / ARROWS   Move     ·     CLICK   Find a path     ·     SHIFT   Hurry', 77, 691, 12, MUTED);
    ornament(1035, 121, 26); line(894, 121, 988, 121, '#7c805e'); line(1082, 121, 1174, 121, '#7c805e');
    // A large foreground keeper stands on a carved stone plinth.
    c.save(); c.translate(1004, 570); c.scale(1, .3); circle(0, 0, 83, '#061914bb'); circle(0, -6, 66, '#65755c'); circle(0, -12, 61, '#94a084'); c.restore();
    glow(1026, 480, 133, '#efd18c', .13); keeper(1004, 494, 3.6);
    text('A LITTLE LIGHT GOES A LONG WAY', 986, 635, 10, GOLD, 'sans-serif', 'center');
    text(w.best ? `BEST JOURNEY  ${formatTime(w.best)}` : 'THREE GARDENS · ONE LOST SUN', 1233, 690, 11, GOLD, 'sans-serif', 'right');
  }
  function overlay(w, victory = false) {
    rect(0, 0, 1280, 720, '#051514c9');
    const paused = w.screen === 'paused';
    const x = 345, y = paused ? 172 : 104, width = 590, height = paused ? 385 : 526;
    rect(x + 8, y + 9, width, height, '#030c0b66'); rect(x, y, width, height, '#182e27', '#8a9971'); rect(x + 8, y + 8, width - 16, height - 16, 'transparent', '#4d6350');
    ornament(640, y + 61, 22);
    text(paused ? 'A MOMENT OF STILLNESS' : victory ? 'THE GARDENS ARE AWAKE' : `GARDEN ${w.garden + 1} RESTORED`, 640, y + 112, 11, GOLD, 'sans-serif', 'center');
    text(paused ? 'Rest your lantern.' : victory ? 'You brought back the sun.' : 'A little more light.', 640, y + 160, victory ? 33 : 38, INK, 'Georgia', 'center');
    if (paused) {
      text('The garden will wait for you.', 640, y + 201, 16, MUTED, 'Georgia', 'center');
      button('resume', 'CONTINUE YOUR JOURNEY   →', 427, y + 244, 426, 48, true);
      button('restart', 'RESTART GARDEN', 427, y + 307, 205, 37); button('home', 'TITLE', 648, y + 307, 205, 37);
      return;
    }
    text(victory ? 'And in the quiet, every forgotten thing began to grow.' : 'The next garden is waiting beyond the gate.', 640, y + 197, 14, MUTED, 'Georgia', 'center');
    const total = victory ? w.totals : { time: w.time, steps: w.steps, hits: w.hits };
    const stars = rating(victory ? total.time / 3 : total.time, total.hits, w.garden);
    for (let i = 0; i < 3; i++) star(590 + i * 50, y + 243, 17, i < stars ? GOLD : '#3f5545');
    text(stars === 3 ? 'SUNBEARER' : stars === 2 ? 'GARDEN GUARDIAN' : 'LANTERN KEEPER', 640, y + 281, 10, GOLD, 'sans-serif', 'center');
    line(398, y + 301, 882, y + 301, '#4b624e');
    [[470, 'TIME', formatTime(total.time)], [640, 'STEPS', total.steps], [810, 'WISPS HIT', total.hits]].forEach(([sx, label, value]) => {
      text(label, sx, y + 329, 10, MUTED, 'sans-serif', 'center'); text(String(value), sx, y + 365, 29, INK, 'Georgia', 'center');
    });
    button(victory ? 'again' : 'next', victory ? 'LIGHT THE LANTERN AGAIN    →' : 'ENTER THE NEXT GARDEN    →', 427, y + 393, 426, 48, true);
    text(victory ? `BEST JOURNEY   ${formatTime(w.best || total.time)}   ·   ENTER TO PLAY AGAIN` : `${THEMES[Math.min(2, w.garden + 1)].name}   ·   ENTER TO CONTINUE`, 640, y + 478, 11, MUTED, 'sans-serif', 'center');
  }
  function draw(w, time = 0) {
    buttons.length = 0; c.clearRect(0, 0, WIDTH, HEIGHT); c.globalAlpha = 1;
    backdrop(w);
    if (w.screen === 'title') title(w, time);
    else {
      hud(w, time);
      if (w.screen !== 'playing') { buttons.length = 0; overlay(w, w.screen === 'victory'); }
    }
  }
  return { draw, buttons, hit(x, y) { return [...buttons].reverse().find(b => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h)?.id; } };
}
