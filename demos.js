const demos = (() => {
  const MINT = [66, 255, 168], BLUE = [67, 166, 255], STONE = [54, 66, 74], DIRT = [40, 49, 56], PI = Math.PI, TAU = PI * 2;
  let g, t, S = 30, light = () => 1;
  const rgb = (c, k = 1, a = 1) => `rgb(${c.map(v => Math.min(255, v * k) | 0).join(' ')} / ${a})`;
  const blend = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
  const ease = k => k < 0 ? 0 : k > 1 ? 1 : k * k * (3 - 2 * k);
  const rough = (x, z) => { const n = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453; return n - Math.floor(n); };
  const at = (x, y, z) => [(x - z) * S * .866, (x + z) * S * .5 - y * S];
  const poly = (p, fill, a) => { g.beginPath(); p.forEach(q => g.lineTo(...q)); g.closePath(); g.fillStyle = fill; if (a !== undefined) g.globalAlpha = a; g.fill(); g.globalAlpha = 1; };
  const cube = (x, y, z, h = 1, c = STONE, a = 1) => {
    const k = light(x, z), T = y + h;
    poly([at(x, T, z), at(x + 1, T, z), at(x + 1, T, z + 1), at(x, T, z + 1)], rgb(c, 1.25 * k), a);
    poly([at(x, T, z + 1), at(x + 1, T, z + 1), at(x + 1, y, z + 1), at(x, y, z + 1)], rgb(c, .8 * k), a);
    poly([at(x + 1, T, z), at(x + 1, T, z + 1), at(x + 1, y, z + 1), at(x + 1, y, z)], rgb(c, .52 * k), a);
  };
  const world = (n, m, height = () => 0, paint) => {
    for (let s = 0; s <= n + m - 2; s++) for (let x = Math.max(0, s - m + 1); x < Math.min(n, s + 1); x++) {
      const z = s - x, h = height(x, z);
      if (h === null) continue;
      cube(x, -.6, z, .6 + h, blend(DIRT, STONE, rough(x, z)));
      if (paint) paint(x, z, h);
    }
  };
  const glow = (c, w, draw, blur = 18) => { g.save(); g.lineJoin = g.lineCap = 'round'; g.shadowColor = rgb(c); g.shadowBlur = blur; g.strokeStyle = rgb(c, 1.15); g.fillStyle = rgb(c, 1.15); g.lineWidth = w; g.beginPath(); draw(); g.restore(); };
  const edges = (x, y, z, h, c, w = 2.5) => glow(c, w, () => {
    const p = [[0, 0], [1, 0], [1, 1], [0, 1]], T = y + h;
    p.forEach(([a, b], i) => g[i ? 'lineTo' : 'moveTo'](...at(x + a, T, z + b))); g.closePath();
    for (const [a, b] of [[1, 0], [1, 1], [0, 1]]) { g.moveTo(...at(x + a, T, z + b)); g.lineTo(...at(x + a, y, z + b)); }
    g.moveTo(...at(x + 1, y, z)); g.lineTo(...at(x + 1, y, z + 1)); g.lineTo(...at(x, y, z + 1)); g.stroke();
  });
  const say = (s, x, y, size = 20, c = '#eef2f3', font = 'Onest', weight = 600) => { g.font = `${weight} ${size}px ${font}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = c; g.fillText(s, x, y); };
  const tag = (s, x, y, c = MINT) => { g.font = '650 18px Onest'; const w = g.measureText(s).width + 26; g.fillStyle = rgb(c); g.beginPath(); g.roundRect(x - w / 2, y - 17, w, 34, 9); g.fill(); say(s, x, y + 1, 18, '#04130c', 'Onest', 650); };
  const box = (x, y, w, h, r, fill) => { g.fillStyle = fill; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
  const along = (p, k) => { const n = p.length - 1, f = Math.min(n - 1e-6, Math.max(0, k * n)), i = Math.floor(f); return p[i].map((v, j) => v + (p[i + 1][j] - v) * (f - i)); };
  const track = [[1, 6], [1, 1], [3, 1], [3, 4], [6, 4], [6, 1], [7, 1], [7, 6], [1, 6]];
  const lengths = track.slice(1).map((p, i) => Math.hypot(p[0] - track[i][0], p[1] - track[i][1])), whole = lengths.reduce((a, b) => a + b);
  const lap = k => { let d = (k % 1) * whole, i = 0; while (d > lengths[i]) d -= lengths[i++]; return track[i].map((v, j) => v + (track[i + 1][j] - v) * d / lengths[i]); };
  const lane = new Set(); for (let i = 0; i < 400; i++) { const [x, z] = lap(i / 400); lane.add(Math.round(x) + ',' + Math.round(z)); }
  const put = (x, y, s = 1) => { g.translate(x, y); g.scale(s, s); };

  const all = {
    'Custom crosshair': () => {
      const n = Math.floor(t / 1.5), k = ease((t / 1.5 % 1) * 4), gap = 14 + 10 * Math.exp(-(t / 1.5 % 1) * 5), c = blend(MINT, BLUE, (n % 4) / 3);
      g.fillStyle = '#ffffff08'; for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(0, 0, 70 + i * 48, 0, TAU); g.fill(); }
      glow(c, 9, () => {
        const f = n % 4, l = 40 * k;
        if (f === 0) for (let i = 0; i < 4; i++) { const a = i * PI / 2; g.moveTo(Math.cos(a) * gap, Math.sin(a) * gap); g.lineTo(Math.cos(a) * (gap + l), Math.sin(a) * (gap + l)); }
        if (f === 1) { g.arc(0, 0, 46 * k + gap - 14, 0, TAU); g.moveTo(3, 0); g.arc(0, 0, 3, 0, TAU); }
        if (f === 2) for (let i = 0; i < 4; i++) { const a = i * PI / 2 + PI / 4; g.moveTo(Math.cos(a) * gap, Math.sin(a) * gap); g.lineTo(Math.cos(a) * (gap + l), Math.sin(a) * (gap + l)); }
        if (f === 3) for (const [x, y] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { const q = 34 + gap - 14; g.moveTo(x * q, y * (q - 24 * k)); g.lineTo(x * q, y * q); g.lineTo(x * (q - 24 * k), y * q); }
        g.stroke();
      }, 26);
    },
    'Colour blind aid': () => {
      const k = ease(Math.sin(t * 1.1) * 1.4 + .5), a = blend([176, 128, 62], [255, 142, 60], k), b = blend([150, 136, 66], [67, 166, 255], k);
      for (let i = 0; i < 150; i++) { const r = 158 * Math.sqrt((i + .5) / 150), q = i * 2.39996, x = Math.cos(q) * r, y = Math.sin(q) * r, on = Math.abs(x) < 24 && Math.abs(y) < 92 || Math.abs(y) < 24 && Math.abs(x) < 92; g.fillStyle = rgb(on ? b : a, .8 + .35 * rough(i, 3)); g.beginPath(); g.arc(x, y, 7 + 5 * rough(i, 1), 0, TAU); g.fill(); }
    },
    'Tape measure': () => {
      S = 34; put(-90, -70); const k = ease((t % 4) / 1.6), end = 7 * k;
      world(8, 3, (x, z) => z === 1 && (x === 0 || x === 7) ? 1 : 0);
      edges(0, 0, 1, 1, MINT); if (k > .98) edges(7, 0, 1, 1, MINT);
      const p = at(.5, 1.5, 1.5), q = at(.5 + end, 1.5, 1.5);
      glow(MINT, 4, () => { g.moveTo(...p); g.lineTo(...q); g.stroke(); });
      tag(`${Math.round(end) + 1} blocks`, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2 - 34);
    },
    'Nether portal': () => {
      S = 32; put(-92, 40); const P = [140, 74, 255];
      world(5, 3);
      for (let y = 0; y < 5; y++) for (let x = 0; x < 4; x++) if (y === 0 || y === 4 || x === 0 || x === 3) cube(x + .5, y, 1, 1, [48, 38, 72]);
      const a = at(1.5, 1, 1.6), b = at(3.5, 1, 1.6), c = at(3.5, 4, 1.6), d = at(1.5, 4, 1.6);
      g.save(); g.beginPath(); [a, b, c, d].forEach(q => g.lineTo(...q)); g.closePath(); g.clip(); g.fillStyle = rgb(P, .55); g.fillRect(-300, -300, 600, 600);
      const m = at(2.5, 2.5, 1.6); for (let i = 0; i < 26; i++) { const r = ((i / 26 + t * .12) % 1) * 90, q = i * 2.4 + t * .8; g.fillStyle = rgb(P, 1.3, .55); g.fillRect(m[0] + Math.cos(q) * r - 6, m[1] + Math.sin(q) * r - 6, 13, 13); } g.restore();
      put(220, -120); say('Overworld', 0, 0, 17, '#98a3a9', 'Onest', 500); say('800  -240', 0, 30, 27, '#eef2f3', 'Wide', 700); say('Nether', 0, 92, 17, '#98a3a9', 'Onest', 500); say('100  -30', 0, 122, 27, rgb([178, 130, 255]), 'Wide', 700);
    },
    'Round guide': () => {
      S = 21; put(0, -130); const c = 6, ring = []; for (let x = 0; x < 13; x++) for (let z = 0; z < 13; z++) { const d = Math.hypot(x - c, z - c); if (Math.abs(d - 5) < .5) ring.push([x, z, Math.atan2(z - c, x - c)]); }
      ring.sort((a, b) => a[2] - b[2]); const done = Math.floor(ease((t % 6) / 4.6) * ring.length), set = new Map(ring.map(([x, z], i) => [x + ',' + z, i]));
      world(13, 13, (x, z) => 0, (x, z) => { const i = set.get(x + ',' + z); if (i === undefined) return; if (i < done) cube(x, 0, z, 1, blend(MINT, BLUE, i / ring.length)); else { g.globalAlpha = .75; const p = [at(x, .02, z), at(x + 1, .02, z), at(x + 1, .02, z + 1), at(x, .02, z + 1)]; g.strokeStyle = rgb(MINT, 1, .8); g.lineWidth = 1.5; g.beginPath(); p.forEach(q => g.lineTo(...q)); g.closePath(); g.stroke(); g.globalAlpha = 1; } });
    },
    'Quick wheel': () => {
      const names = ['Zoom', 'Knife', 'Sky', 'Race', 'Map', 'HUD', 'Bright', 'Guide'], f = t * .9, on = [0, 2, 3, 6, 5, 1][Math.floor(f) % 6], k = ease((f % 1) * 5);
      for (let i = 0; i < 8; i++) { const a = i * PI / 4 - PI / 2, h = PI / 8 - .035, o = i === on ? 12 * k : 0, x = Math.cos(a) * o, y = Math.sin(a) * o; g.beginPath(); g.arc(x, y, 172, a - h, a + h); g.arc(x, y, 78, a + h * .92, a - h * .92, true); g.closePath(); g.fillStyle = i === on ? rgb(blend(MINT, BLUE, i / 7)) : '#1a2127'; g.fill(); say(names[i], x + Math.cos(a) * 126, y + Math.sin(a) * 126, 17, i === on ? '#04130c' : '#b9c3c8'); }
      const a = on * PI / 4 - PI / 2; glow(MINT, 4, () => { g.moveTo(0, 0); g.lineTo(Math.cos(a) * 52 * k, Math.sin(a) * 52 * k); g.stroke(); }); g.fillStyle = '#fff'; g.beginPath(); g.arc(0, 0, 6, 0, TAU); g.fill();
    },
    'Musical hits': () => {
      const f = t * 2.6, n = Math.floor(f);
      for (let i = 0; i < 9; i++) { const hot = n % 9 === i ? Math.exp(-(f % 1) * 2.5) : 0, h = 40 + i * 22, c = blend(MINT, BLUE, i / 8), x = -202 + i * 46; box(x, 130 - h, 36, h, 8, rgb(c, .3 + .8 * (n % 9 >= i ? .55 : 0) + hot)); if (hot > .05) glow(c, 3, () => { g.roundRect(x, 130 - h, 36, h, 8); g.stroke(); }, 30 * hot); }
      for (let i = 0; i < 5; i++) { const m = n - i; if (m < 0) continue; const age = f - m, j = m % 9, x = -184 + j * 46 + Math.sin(age * 2 + m) * 8, y = 100 - (40 + j * 22) - age * 34; g.globalAlpha = Math.max(0, 1 - age / 4); say('♪', x, y, 34, rgb(blend(MINT, BLUE, j / 8))); g.globalAlpha = 1; }
    },
    'Block outline': () => {
      S = 44; put(0, -70); const h = (x, z) => [[0, 1, 0, 0], [1, 0, 0, 1], [0, 0, 2, 0], [0, 1, 0, 0]][x][z], stops = [[0, 1], [1, 0], [2, 2], [1, 3], [3, 1]], f = t * .85, i = Math.floor(f), k = ease((f % 1) * 3.2), a = stops[i % 5], b = stops[(i + 1) % 5];
      world(4, 4, h); const y = (h(...a) - 1) + (h(...b) - h(...a)) * k, x = a[0] + (b[0] - a[0]) * k, z = a[1] + (b[1] - a[1]) * k; edges(x, y, z, 1, blend(MINT, BLUE, .5 + .5 * Math.sin(t)), 3.5);
    },
    'Motion blur': () => {
      S = 40; put(0, -60); world(5, 5); const p = q => [2 + Math.cos(q) * 1.9, .5 + .35 * Math.sin(q * 2), 2 + Math.sin(q) * 1.9];
      for (let i = 14; i >= 0; i--) { const [x, y, z] = p(t * 3.2 - i * .055); cube(x, y, z, 1, blend(MINT, BLUE, i / 14), i ? .05 + .16 * (1 - i / 14) : 1); }
    },
    'Comic book': () => {
      const f = t * .95, n = Math.floor(f), a = f % 1, k = a < .12 ? .3 + 6 * a : 1 + .06 * Math.exp(-(a - .12) * 14), w = ['BAM!', 'POW!', 'ZAP!', 'K.O.!'][n % 4], c = [[255, 214, 48], [255, 118, 64], [72, 214, 255], [255, 72, 66]][n % 4];
      g.rotate([-.12, .1, -.06, .07][n % 4]); g.scale(k, k); g.globalAlpha = Math.min(1, (1 - a) * 6);
      const star = (s, col) => { g.beginPath(); for (let i = 0; i < 28; i++) { const q = i * TAU / 28, l = (i & 1 ? .72 : 1 + .14 * Math.sin(i * 2.4)) * s; g.lineTo(Math.cos(q) * 218 * l, Math.sin(q) * 146 * l); } g.closePath(); g.fillStyle = col; g.fill(); };
      star(1.07, '#05070a'); star(1, rgb(c)); star(.84, '#fff'); g.lineJoin = 'round'; g.font = '800 80px Wide'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 16; g.strokeStyle = '#05070a'; g.strokeText(w, 0, 4); g.fillStyle = rgb(c); g.fillText(w, 0, 4);
    },
    'Ghost race': () => {
      S = 28; put(0, -105); world(9, 8, (x, z) => lane.has(x + ',' + z) ? 0 : .35 + .5 * Math.round(rough(x + 3, z)));
      const u = t * .13, me = u + .035 + .02 * Math.sin(t * .7), gh = u - .02, run = (k, c, a) => { const [x, z] = lap(k + 1); return () => { cube(x + .25, .05, z + .25, .02, c, a * .3); g.save(); cube(x + .1, .12 + .16 * Math.abs(Math.sin(t * 9)), z + .1, 1.25, c, a); g.restore(); }; };
      glow(MINT, 4, () => { for (let i = 0; i <= 26; i++) { const [x, z] = lap(me + 1 - i * .004); g[i ? 'lineTo' : 'moveTo'](...at(x + .5, .1, z + .5)); } g.stroke(); }, 12);
      const A = lap(gh + 1), B = lap(me + 1), q = [[A, run(gh, [225, 235, 240], .4)], [B, run(me, MINT, 1)]].sort((a, b) => a[0][0] + a[0][1] - b[0][0] - b[0][1]); q.forEach(v => v[1]());
      put(0, 300); tag(`${(.62 + .3 * Math.sin(t * .7)).toFixed(2)} s ahead of your ghost`, 0, 0);
    },
    'Path map': () => {
      const n = 13, s = 25, o = -n * s / 2; g.beginPath(); g.roundRect(o, o, n * s, n * s, 20); g.save(); g.clip();
      for (let x = 0; x < n; x++) for (let z = 0; z < n; z++) { const v = Math.sin(x * .62 + 1) + Math.cos(z * .55 - x * .2); g.fillStyle = rgb(v > 1.05 ? [26, 58, 88] : v > .1 ? [30, 54, 48] : [44, 52, 56], .85 + .25 * rough(x, z)); g.fillRect(o + x * s, o + z * s, s + .5, s + .5); }
      const p = [[-120, 110], [-80, 40], [-20, 60], [10, 0], [-40, -50], [20, -100], [90, -70], [80, 10], [120, 60]], k = ease((t % 6) / 5), pts = Array.from({ length: 81 }, (_, i) => along(p, k * i / 80));
      glow(MINT, 6, () => { pts.forEach((q, i) => g[i ? 'lineTo' : 'moveTo'](...q)); g.stroke(); }); g.restore();
      for (const [x, y, c] of [[-120, 110, BLUE], [20, -100, [255, 196, 72]]]) { g.fillStyle = rgb(c); g.beginPath(); g.arc(x, y, 9, 0, TAU); g.fill(); }
      const e = pts[80], b = pts[77], q = Math.atan2(e[1] - b[1], e[0] - b[0]); g.translate(...e); g.rotate(q); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(17, 0); g.lineTo(-10, 11); g.lineTo(-4, 0); g.lineTo(-10, -11); g.fill();
    },
    'Auto sprint': () => {
      S = 40; put(-20, -40); const v = t * 6, o = Math.floor(v), f = v - o;
      g.save(); g.beginPath(); g.rect(-400, -300, 800, 600); g.clip();
      for (let s = 0; s < 12; s++) for (let x = 0; x < 9; x++) { const z = s - x; if (z < 0 || z > 2) continue; const e = Math.min(1, Math.min(x + 1 - f, 8.4 - x + f) / 1.6); if (e > 0) cube(x - f, -.6, z, .6, blend(DIRT, STONE, rough(x + o, z)), e); }
      const j = .14 * Math.abs(Math.sin(t * 11)); for (let i = 0; i < 9; i++) { const q = (rough(i, 5) + t * (1.4 + rough(i, 9))) % 1, a = at(6 - q * 7, .3 + rough(i, 2) * 2.2, .4 + rough(i, 7) * 2), b = at(5 - q * 7, .3 + rough(i, 2) * 2.2, .4 + rough(i, 7) * 2); g.strokeStyle = rgb(MINT, 1, .5 * Math.sin(q * PI)); g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); }
      cube(3.7, j, 1.1, 1.2, MINT); cube(3.65, j + 1.25, 1.05, .8, blend(MINT, [255, 255, 255], .35)); g.restore();
      put(-190, 110); box(-30, -30, 60, 60, 13, rgb(MINT)); say('W', 0, 1, 25, '#04130c', 'Wide', 700);
    },
    'Full bright': () => {
      S = 36; put(0, -75); const w = 3.5 + 5.2 * Math.sin(t * .9); light = (x, z) => x - z + 1 < w - 1 ? 1.5 : .16;
      world(6, 6, (x, z) => x === 0 || z === 0 ? 2.4 + rough(x, z) : rough(x + 2, z) > .72 ? 1 : 0, (x, z, h) => { if (h === 1) cube(x, 0, z, 1, rough(x, z + 5) > .5 ? [64, 190, 214] : [212, 160, 72]); }); light = () => 1;
    },
    'Way back': () => {
      S = 32; put(0, -110); const p = [[7, 7], [7, 5], [4, 5], [4, 2], [2, 2], [2, 0]], cells = new Set(); for (let i = 0; i <= 200; i++) cells.add(along(p, i / 200).map(Math.round).join());
      light = (x, z) => cells.has(x + ',' + z) ? 1.15 : .7; world(8, 8, (x, z) => cells.has(x + ',' + z) ? 0 : .8 + .5 * rough(x, z)); light = () => 1;
      const q = Array.from({ length: 61 }, (_, i) => { const [x, z] = along(p, i / 60); return at(x + .5, .25, z + .5); }); g.save(); g.globalAlpha = .35; glow(MINT, 5, () => { q.forEach((v, i) => g[i ? 'lineTo' : 'moveTo'](...v)); g.stroke(); }); g.restore();
      g.save(); g.setLineDash([16, 22]); g.lineDashOffset = -t * 90; glow(MINT, 5, () => { q.forEach((v, i) => g[i ? 'lineTo' : 'moveTo'](...v)); g.stroke(); }, 24); g.restore();
    },
    'Zoom': () => {
      const k = ease(Math.sin(t * 1.15) * 1.3 + .5), z = 1 + 2.4 * k; g.save(); g.beginPath(); g.arc(0, 0, 176, 0, TAU); g.clip(); g.fillStyle = '#0e1418'; g.fillRect(-200, -200, 400, 400);
      S = 17; g.scale(z, z); const m = at(6.5, 3.2, 6.5); g.translate(-m[0], -m[1]); world(13, 13, (x, q) => x === 6 && q === 6 ? 2.4 : rough(x, q) > .8 ? .8 + rough(q, x) : 0, (x, q) => { if (x === 6 && q === 6) cube(6.2, 2.4, 6.2, .6, MINT); }); g.restore();
      glow(blend(MINT, BLUE, k), 3, () => { g.arc(0, 0, 176, 0, TAU); g.stroke(); }, 22); tag(`${z.toFixed(1)}x`, 0, 176);
    } };
  return { draw(canvas, name, time) {
    const r = Math.min(2, devicePixelRatio || 1), w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !all[name]) return;
    if (canvas.width !== Math.round(w * r) || canvas.height !== Math.round(h * r)) { canvas.width = Math.round(w * r); canvas.height = Math.round(h * r); }
    g = canvas.getContext('2d'); t = time; S = 30; light = () => 1; const k = Math.min(w / 640, h / 440) * r;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, canvas.width, canvas.height); g.save(); g.translate(canvas.width / 2, canvas.height / 2); g.scale(k, k); all[name](); g.restore(); } };
})();
