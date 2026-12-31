const demos = (() => {
  const MINT = [66, 255, 168], BLUE = [67, 166, 255], PI = Math.PI, TAU = PI * 2;
  let g, t, S = 30, light = () => 1;
  const rgb = (c, k = 1, a = 1) => `rgb(${c.map(v => Math.min(255, v * k) | 0).join(' ')} / ${a})`;
  const blend = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
  const ease = k => k < 0 ? 0 : k > 1 ? 1 : k * k * (3 - 2 * k);
  const rough = (x, z) => { const n = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453; return n - Math.floor(n); };
  const at = (x, y, z) => [(x - z) * S * .866, (x + z) * S * .5 - y * S];
  const weak = ([r, v, b]) => [.625 * r + .375 * v, .7 * r + .3 * v, .1 * v + .55 * b];

  const paint = (w, h, f) => {
    const c = document.createElement('canvas'), q = c.getContext('2d'); c.width = w; c.height = h;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const v = f(x, y); if (v) { q.fillStyle = rgb(v); q.fillRect(x, y, 1, 1); } }
    return c;
  };
  const some = (p, r) => p[Math.floor(r * p.length) % p.length];
  const GRASS = [[96, 160, 62], [108, 174, 70], [86, 146, 56], [120, 186, 80], [101, 166, 66]], DIRT = [[134, 96, 67], [121, 85, 58], [150, 108, 74], [108, 76, 52]], STONE = [[126, 128, 130], [116, 118, 120], [136, 138, 140], [122, 124, 126]];
  const dirt = (x, y) => some(DIRT, rough(x + 3, y + 9)), turf = (x, y) => some(GRASS, rough(x + 31, y + 5)), stone = (x, y) => some(STONE, rough((x + (y * 5) % 7) >> 2, y + 40) * .7 + rough(x, y) * .3);
  const ore = (a, b) => (x, y) => { for (const [u, v] of [[3, 3], [10, 2], [6, 7], [12, 9], [2, 11], [8, 13]]) { const d = Math.abs(x - u) + Math.abs(y - v); if (d < 2) return d ? a : b; if (d === 2 && x >= u) return [84, 86, 90]; } return stone(x, y); };
  const looks = {
    grass: turf, dirt, stone,
    grassSide: (x, y) => y < 3 + Math.floor(rough(x, 77) * 3) ? turf(x, y) : dirt(x, y),
    dimGrass: (x, y) => weak(turf(x, y)),
    dimGrassSide: (x, y) => weak(looks.grassSide(x, y)),
    path: (x, y) => some([[190, 160, 98], [176, 146, 86], [202, 172, 110], [168, 138, 80]], rough(x + 8, y + 61)),
    pathSide: (x, y) => y < 2 ? looks.path(x, y) : dirt(x, y),
    brick: (x, y) => { const r = y >> 2, u = (x + (r & 1) * 4) % 8; return y % 4 === 3 || u === 7 ? [84, 87, 91] : blend([128, 131, 134], [108, 111, 115], rough(((x + (r & 1) * 4) >> 3) + r * 3, r) * .7 + rough(x, y) * .3); },
    log: (x, y) => some([[104, 82, 50], [88, 68, 40], [118, 94, 58], [78, 60, 36]], rough(x, (y + x * 3) >> 2)),
    leaves: (x, y) => some([[62, 118, 42], [48, 96, 32], [76, 138, 52], [36, 76, 26]], rough(x + 12, y + 19)),
    obsidian: (x, y) => some([[24, 16, 38], [34, 24, 54], [18, 12, 28], [58, 40, 90]], rough(x + 5, y + 71) * .92),
    diamond: ore([78, 216, 214], [176, 250, 244]), gold: ore([246, 204, 72], [255, 242, 160]), redstone: ore([214, 34, 28], [255, 110, 96]),
    wool: (x, y) => { const v = 214 + 41 * (.55 * rough(x, y) + .45 * ((x + y * 3) % 5 < 2)); return [v, v, v]; },
    poppy: (x, y) => { const s = ['', '', '', '', '', '......rr', '.....rRRr', '.....rRkRr', '......rRr', '.......g', '.......g', '.....g.g', '......gg', '.......g.g', '.......gg', '.......g'][y][x]; return { r: [178, 24, 22], R: [230, 44, 36], k: [40, 18, 18], g: [66, 132, 44] }[s]; } };
  const blocks = { grass: ['grass', 'grassSide'], dimGrass: ['dimGrass', 'dimGrassSide'], path: ['path', 'pathSide'] };
  const pages = new Map(), shade = new Map();
  const page = n => { if (!pages.has(n)) pages.set(n, paint(16, 16, looks[n])); return pages.get(n); };
  const lit = (key, src, k, tint) => {
    const l = Math.max(1, Math.min(26, Math.round(k * 16))), id = `${key}|${tint ? tint.map(Math.round) : ''}|${l}`;
    if (shade.has(id)) return shade.get(id);
    const c = document.createElement('canvas'), q = c.getContext('2d'); c.width = src.width; c.height = src.height; q.drawImage(src, 0, 0);
    if (tint) { q.globalCompositeOperation = 'multiply'; q.fillStyle = rgb(tint); q.fillRect(0, 0, 99, 99); }
    q.globalCompositeOperation = l > 16 ? 'soft-light' : 'source-atop'; q.fillStyle = l > 16 ? `rgb(255 255 255 / ${(l - 16) / 12})` : `rgb(3 6 14 / ${1 - l / 16})`; q.fillRect(0, 0, 99, 99);
    q.globalCompositeOperation = 'destination-in'; q.drawImage(src, 0, 0);
    if (shade.size > 3000) shade.clear();
    shade.set(id, c); return c;
  };
  const quad = (p, a, b, img, cut = 1) => {
    const P = at(...p), A = at(...a), B = at(...b), w = img.width, h = img.height * cut, e = .05;
    g.save(); g.transform(A[0] / w, A[1] / w, B[0] / h, B[1] / h, P[0], P[1]); g.drawImage(img, 0, 0, w, h, -e, -e, w + 2 * e, h + 2 * e); g.restore();
  };
  const TOP = 1.08, LEFT = .8, RIGHT = .56;
  const skinOf = (b, i) => typeof b === 'string' ? [(blocks[b] || [b, b])[i], null] : ['wool', b];
  const face = (b, i, k) => { const [n, c] = skinOf(b, i); return lit(n, page(n), k, c); };
  const roof = (x, y, z, b, k) => quad([x, y, z], [1, 0, 0], [0, 0, 1], face(b, 0, TOP * k));
  const left = (x, y, z, b, k, h = 1) => quad([x, y + h, z + 1], [1, 0, 0], [0, -h, 0], face(b, 1, LEFT * k), h);
  const right = (x, y, z, b, k, h = 1) => quad([x + 1, y + h, z + 1], [0, 0, -1], [0, -h, 0], face(b, 1, RIGHT * k), h);
  const block = (x, y, z, b, h = 1) => {
    const k = light(x, z);
    for (let u = 0; u < h; u++) { const v = Math.min(1, h - u); left(x, y + u, z, b, k, v); right(x, y + u, z, b, k, v); }
    roof(x, y + h, z, b, k);
  };
  const flower = (x, y, z) => quad([x + .1, y + .9, z + .9], [.8, 0, -.8], [0, -.9, 0], lit('poppy', page('poppy'), 1));
  const world = (n, m, { height = () => 0, top = () => 'grass', under = () => 'dirt', actors = [], after } = {}) => {
    const H = (x, z) => x < n && z < m ? height(x, z) : -1, wait = actors.map(a => ({ ...a, s: Math.min(n + m - 2, Math.floor(a.x + .26) + Math.floor(a.z + .26)) }));
    for (let s = 0; s <= n + m - 2; s++) {
      for (let x = Math.max(0, s - m + 1); x < Math.min(n, s + 1); x++) {
        const z = s - x, h = H(x, z), k = light(x, z), T = top(x, z, h);
        for (let y = H(x, z + 1); y < h; y++) left(x, y, z, y === h - 1 ? T : under(x, z, y), k);
        for (let y = H(x + 1, z); y < h; y++) right(x, y, z, y === h - 1 ? T : under(x, z, y), k);
        roof(x, h, z, T, k);
        if (after) after(x, z, h);
      }
      for (const a of wait) if (a.s === s) a.draw();
    }
  };

  const VANTA = { hair: [30, 32, 42], lock: MINT, skin: [226, 174, 138], eye: [40, 214, 140], coat: [30, 35, 43], mark: MINT, tail: BLUE, legs: [52, 62, 88], shoe: [232, 238, 240] };
  const team = (c, f = v => v) => ({ hair: f([74, 50, 34]), lock: f([92, 64, 42]), skin: f([226, 174, 138]), eye: f([70, 90, 160]), coat: c, mark: blend(c, [255, 255, 255], .55), tail: blend(c, [255, 255, 255], .55), legs: blend(c, [0, 0, 0], .45), shoe: [214, 216, 218] });
  const SIDES = ['front', 'back', 'right', 'left', 'top', 'bottom'], people = new Map();
  const grain = (c, x, y, s) => c.map(v => v * (.93 + .12 * rough(x + s, y + s * 2)));
  const draw = {
    head: [8, 8, 8, (p, f, x, y) => {
      if (f === 'top') return x === 5 ? p.lock : p.hair;
      if (f === 'bottom') return p.skin;
      if (f === 'back') return y < 7 ? p.hair : p.skin;
      if (f !== 'front') return (x - 3.5) ** 2 + (y - 4.5) ** 2 < 3 ? p.lock : y < 4 || y < 6 && (f === 'right' ? x > 4 : x < 3) ? p.hair : p.skin;
      if (y < 2 || y === 2 && x !== 3 && x !== 2 || y < 5 && (x === 0 || x === 7) && y < 4) return x === 5 ? p.lock : p.hair;
      if (y === 4) return [, [244, 246, 248], p.eye, , , p.eye, [244, 246, 248]][x] || p.skin;
      return y === 6 && (x === 3 || x === 4) ? blend(p.skin, [120, 50, 40], .5) : p.skin; }],
    body: [8, 12, 4, (p, f, x, y) => {
      if (f === 'front') { const v = ['1.....2', '11...22', '.1...2.', '.11.22.', '..1.2..', '..112..', '...1...'][y - 3]; const u = v && v[x]; if (x < 7 && u === '1') return p.mark; if (x < 7 && u === '2') return p.tail; }
      if (y === 0) return blend(p.coat, [255, 255, 255], .16);
      return y === 11 ? blend(p.coat, [255, 255, 255], .1) : p.coat; }],
    arm: [4, 12, 4, (p, f, x, y) => f === 'bottom' || y > 9 && f !== 'top' ? p.skin : y === 9 ? blend(p.coat, [255, 255, 255], .14) : (f === 'right' || f === 'left') && x === 1 && f !== 'top' ? blend(p.mark, p.tail, y / 9) : p.coat],
    leg: [4, 12, 4, (p, f, x, y) => f === 'bottom' || y === 11 ? p.mark : y > 8 && f !== 'top' ? p.shoe : p.legs] };
  const cloth = (p, part) => {
    const id = part + JSON.stringify(p);
    if (!people.has(id)) { const [w, h, d, f] = draw[part]; people.set(id, SIDES.map((s, i) => ({ id: id + s, img: paint(i > 1 && i < 4 ? d : w, i > 3 ? d : h, (x, y) => grain(f(p, s, x, y), x, y, i + h)) }))); }
    return people.get(id);
  };
  const add = (...v) => [0, 1, 2].map(i => v.reduce((s, q) => s + q[i], 0)), mul = (v, k) => v.map(q => q * k);
  const solid = (o, X, Y, Z, faces, k, tint) => {
    const show = (n, a, p, e, d) => {
      const l = Math.hypot(...n), [nx, ny, nz] = mul(n, 1 / l); if (nx + ny + nz < .01) return;
      const f = faces[a]; quad(p, e, d, lit(f.id, f.img, k * (.68 + .4 * ny + .14 * nz - .1 * nx), tint));
    };
    const m = v => mul(v, -1), D = mul(Y, -2);
    show(Z, 0, add(o, Z, Y, m(X)), mul(X, 2), D); show(m(Z), 1, add(o, m(Z), Y, X), mul(X, -2), D);
    show(X, 2, add(o, X, Y, Z), mul(Z, -2), D); show(m(X), 3, add(o, m(X), Y, m(Z)), mul(Z, 2), D);
    show(Y, 4, add(o, Y, m(X), m(Z)), mul(X, 2), mul(Z, 2)); show(m(Y), 5, add(o, m(Y), m(X), Z), mul(X, 2), mul(Z, -2));
  };
  const man = (x, y, z, yaw, { pal = VANTA, walk = 0, stride = .75, hit = 0, look = 0, a = 1, k = 1, tint } = {}) => {
    const u = .058, F = [Math.cos(yaw), 0, Math.sin(yaw)], R = [Math.sin(yaw), 0, -Math.cos(yaw)], U = [0, 1, 0], o = [x, y, z], swing = Math.sin(walk) * stride, list = [];
    const limb = (part, side, high, q) => { const Y = add(mul(U, Math.cos(q)), mul(F, -Math.sin(q))), Z = add(mul(F, Math.cos(q)), mul(U, Math.sin(q))), c = add(o, mul(U, high * u), mul(R, side * u), mul(Y, -(part === 'arm' ? 4 : 6) * u)); list.push([c, mul(R, 2 * u), mul(Y, 6 * u), mul(Z, 2 * u), part]); };
    limb('leg', -2, 12, swing); limb('leg', 2, 12, -swing); limb('arm', -6, 22, -swing); limb('arm', 6, 22, hit ? hit : swing);
    list.push([add(o, mul(U, 18 * u)), mul(R, 4 * u), mul(U, 6 * u), mul(F, 2 * u), 'body']);
    const hf = [Math.cos(yaw + look), 0, Math.sin(yaw + look)], hr = [Math.sin(yaw + look), 0, -Math.cos(yaw + look)];
    list.push([add(o, mul(U, 28 * u)), mul(hr, 4 * u), mul(U, 4 * u), mul(hf, 4 * u), 'head']);
    g.save(); g.globalAlpha = a; const f = at(x, y, z); g.fillStyle = 'rgb(0 0 0 / .3)'; g.beginPath(); g.ellipse(f[0], f[1], S * .36, S * .2, 0, 0, TAU); g.fill();
    list.sort((p, q) => p[0][0] + p[0][1] + p[0][2] - q[0][0] - q[0][1] - q[0][2]).forEach(([c, X, Y, Z, part]) => solid(c, X, Y, Z, cloth(pal, part), k, tint));
    g.restore();
  };
  const badge = (x, y, s) => { const i = cloth(VANTA, 'head')[0].img; g.save(); g.imageSmoothingEnabled = false; g.drawImage(i, x - s / 2, y - s / 2, s, s); g.restore(); };

  const glow = (c, w, path, blur = 18) => { g.save(); g.lineJoin = g.lineCap = 'round'; g.shadowColor = rgb(c); g.shadowBlur = blur; g.strokeStyle = rgb(c, 1.15); g.fillStyle = rgb(c, 1.15); g.lineWidth = w; g.beginPath(); path(); g.restore(); };
  const edges = (x, y, z, h, c, w = 2.5) => glow(c, w, () => {
    const p = [[0, 0], [1, 0], [1, 1], [0, 1]], T = y + h;
    p.forEach(([a, b], i) => g[i ? 'lineTo' : 'moveTo'](...at(x + a, T, z + b))); g.closePath();
    for (const [a, b] of [[1, 0], [1, 1], [0, 1]]) { g.moveTo(...at(x + a, T, z + b)); g.lineTo(...at(x + a, y, z + b)); }
    g.moveTo(...at(x + 1, y, z)); g.lineTo(...at(x + 1, y, z + 1)); g.lineTo(...at(x, y, z + 1)); g.stroke();
  });
  const say = (s, x, y, size = 20, c = '#eef2f3', font = 'Onest', weight = 600) => { g.font = `${weight} ${size}px ${font}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = c; g.fillText(s, x, y); };
  const tag = (s, x, y, c = MINT) => { g.font = '650 18px Onest'; const w = g.measureText(s).width + 26; g.fillStyle = rgb(c); g.beginPath(); g.roundRect(x - w / 2, y - 17, w, 34, 9); g.fill(); say(s, x, y + 1, 18, '#04130c', 'Onest', 650); };
  const along = (p, k) => { const n = p.length - 1, f = Math.min(n - 1e-6, Math.max(0, k * n)), i = Math.floor(f); return p[i].map((v, j) => v + (p[i + 1][j] - v) * (f - i)); };
  const track = [[1, 6], [1, 1], [3, 1], [3, 4], [6, 4], [6, 1], [7, 1], [7, 6], [1, 6]];
  const lengths = track.slice(1).map((p, i) => Math.hypot(p[0] - track[i][0], p[1] - track[i][1])), whole = lengths.reduce((a, b) => a + b);
  const lap = k => { let d = (k % 1) * whole, i = 0; while (d > lengths[i]) d -= lengths[i++]; return track[i].map((v, j) => v + (track[i + 1][j] - v) * d / lengths[i]); };
  const lane = new Set(); for (let i = 0; i < 400; i++) { const [x, z] = lap(i / 400); lane.add(Math.round(x) + ',' + Math.round(z)); }
  const heading = (f, k, d) => { const a = f(k), b = f(k + d); return Math.atan2(b[1] - a[1], b[0] - a[0]); };
  const put = (x, y, s = 1) => { g.translate(x, y); g.scale(s, s); };

  const all = {
    'Crosshair': () => {
      S = 48; g.save(); g.translate(0, -23); world(4, 4, { actors: [{ x: 2, z: 2, draw: () => man(2, 0, 2, PI / 4, { look: .25 * Math.sin(t * .8) }) }], after: (x, z) => { if (x === 0 && z === 2 || x === 3 && z === 0) flower(x, 0, z); } }); g.restore();
      const n = Math.floor(t / 1.5), k = ease((t / 1.5 % 1) * 4), gap = 12 + 10 * Math.exp(-(t / 1.5 % 1) * 5), c = blend(MINT, BLUE, (n % 4) / 3), y = -4;
      const shape = () => {
        const f = n % 4, l = 30 * k;
        if (f === 0) for (let i = 0; i < 4; i++) { const a = i * PI / 2; g.moveTo(Math.cos(a) * gap, y + Math.sin(a) * gap); g.lineTo(Math.cos(a) * (gap + l), y + Math.sin(a) * (gap + l)); }
        if (f === 1) { g.arc(0, y, 34 * k + gap - 12, 0, TAU); g.moveTo(3, y); g.arc(0, y, 3, 0, TAU); }
        if (f === 2) for (let i = 0; i < 4; i++) { const a = i * PI / 2 + PI / 4; g.moveTo(Math.cos(a) * gap, y + Math.sin(a) * gap); g.lineTo(Math.cos(a) * (gap + l), y + Math.sin(a) * (gap + l)); }
        if (f === 3) for (const [u, v] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { const q = 28 + gap - 12; g.moveTo(u * q, y + v * (q - 18 * k)); g.lineTo(u * q, y + v * q); g.lineTo(u * (q - 18 * k), y + v * q); }
        g.stroke();
      };
      glow([4, 10, 12], 11, shape, 4); glow(c, 6, shape, 22);
    },
    'Colour blind aid': () => {
      const cut = 210 * Math.sin(t * .75 + .35), half = on => {
        const a = on ? [255, 128, 34] : [146, 126, 50], b = on ? [46, 134, 255] : [138, 128, 62], f = on ? v => v : weak;
        S = 44; g.save(); g.beginPath(); on ? g.rect(cut, -230, 700, 460) : g.rect(-700, -230, 700 + cut, 460); g.clip(); g.translate(0, -88);
        world(6, 6, { top: () => on ? 'grass' : 'dimGrass', height: () => 0, after: (x, z) => {
          if (x === 0 && z > 1) block(x, 0, z, a, z > 3 ? 1 : 2);
          if (z === 0 && x > 1) block(x, 0, z, b, x > 3 ? 1 : 2); },
          actors: [{ x: 1.9, z: 4.1, draw: () => man(1.9, 0, 4.1, PI / 4, { pal: team(a, f), look: -.4, walk: Math.sin(t * 2) * .4 }) }, { x: 4.1, z: 1.9, draw: () => man(4.1, 0, 1.9, PI / 4, { pal: team(b, f), look: .4, walk: -Math.sin(t * 2) * .4 }) }] });
        g.restore();
      };
      half(false); half(true);
      glow([238, 246, 244], 3, () => { g.moveTo(cut, -178); g.lineTo(cut, 184); g.stroke(); }, 12);
      tag('Off', cut - 42, -186, [176, 186, 190]); tag('On', cut + 40, -186);
    },
    'Tape measure': () => {
      S = 38; put(-88, -70); const k = ease((t % 4) / 1.6), end = 7 * k;
      world(8, 3, { height: (x, z) => z === 1 && (x === 0 || x === 7) ? 1 : 0, top: (x, z, h) => h ? 'brick' : 'grass', actors: [{ x: 1.6, z: 2.5, draw: () => man(1.6, 0, 2.5, -.15, { hit: 1.4 }) }], after: (x, z) => { if (x === 4 && z === 0) flower(x, 0, z); } });
      edges(0, 0, 1, 1, MINT); if (k > .98) edges(7, 0, 1, 1, MINT);
      const p = at(.5, 1.5, 1.5), q = at(.5 + end, 1.5, 1.5);
      glow(MINT, 4, () => { g.moveTo(...p); g.lineTo(...q); g.stroke(); });
      tag(`${Math.round(end) + 1} blocks`, (p[0] + q[0]) / 2 + 20, (p[1] + q[1]) / 2 - 44);
    },
    'Nether portal': () => {
      S = 35; put(-110, 8); const P = [140, 74, 255];
      world(5, 4, { after: (x, z) => {
        if (z !== 1) return;
        if (x === 0 || x === 3) block(x, 0, z, 'obsidian', 5); else if (x < 3) block(x, 0, z, 'obsidian');
        if (x !== 3) return;
        const a = at(1, 1, 1.6), b = at(3, 1, 1.6), c = at(3, 4, 1.6), d = at(1, 4, 1.6), m = at(2, 2.5, 1.6);
        g.save(); g.beginPath(); [a, b, c, d].forEach(q => g.lineTo(...q)); g.closePath(); g.clip(); g.fillStyle = rgb(P, .55); g.fillRect(-400, -400, 800, 800);
        for (let i = 0; i < 26; i++) { const r = ((i / 26 + t * .12) % 1) * 100, q = i * 2.4 + t * .8; g.fillStyle = rgb(P, 1.3, .55); g.fillRect(m[0] + Math.cos(q) * r - 7, m[1] + Math.sin(q) * r - 7, 14, 14); } g.restore();
        block(1, 4, 1, 'obsidian'); block(2, 4, 1, 'obsidian'); block(3, 0, 1, 'obsidian', 5);
      }, actors: [{ x: 2.6, z: 3.2, draw: () => man(2.6, 0, 3.2, -PI / 2 + .3, { walk: t * 5, stride: .35 }) }] });
      put(258, -110); say('Overworld', 0, 0, 17, '#98a3a9', 'Onest', 500); say('800  -240', 0, 30, 25, '#eef2f3', 'Wide', 700); say('Nether', 0, 92, 17, '#98a3a9', 'Onest', 500); say('100  -30', 0, 122, 25, rgb([178, 130, 255]), 'Wide', 700);
    },
    'Round guide': () => {
      S = 24; put(0, -150); const c = 6, ring = []; for (let x = 0; x < 13; x++) for (let z = 0; z < 13; z++) { const d = Math.hypot(x - c, z - c); if (Math.abs(d - 5) < .5) ring.push([x, z, Math.atan2(z - c, x - c)]); }
      ring.sort((a, b) => a[2] - b[2]); const done = Math.floor(ease((t % 6) / 4.6) * ring.length), set = new Map(ring.map(([x, z], i) => [x + ',' + z, i])), now = ring[Math.min(done, ring.length - 1)][2];
      world(13, 13, { after: (x, z) => { const i = set.get(x + ',' + z); if (i === undefined) return; if (i < done) block(x, 0, z, blend(MINT, BLUE, i / ring.length)); else { const p = [at(x, .02, z), at(x + 1, .02, z), at(x + 1, .02, z + 1), at(x, .02, z + 1)]; g.strokeStyle = '#eafff4'; g.fillStyle = rgb(MINT, 1, .3); g.lineWidth = 1.6; g.beginPath(); p.forEach(q => g.lineTo(...q)); g.closePath(); g.fill(); g.stroke(); } },
        actors: [{ x: 6.5 + Math.cos(now) * 3, z: 6.5 + Math.sin(now) * 3, draw: () => man(6.5 + Math.cos(now) * 3, 0, 6.5 + Math.sin(now) * 3, now, { hit: 1 + .5 * Math.sin(t * 14), walk: t * 6, stride: .4 }) }] });
    },
    'Quick wheel': () => {
      const names = ['Zoom', 'Knife', 'Sky', 'Race', 'Map', 'HUD', 'Bright', 'Guide'], f = t * .9, on = [0, 2, 3, 6, 5, 1][Math.floor(f) % 6], k = ease((f % 1) * 5);
      for (let i = 0; i < 8; i++) { const a = i * PI / 4 - PI / 2, h = PI / 8 - .035, o = i === on ? 12 * k : 0, x = Math.cos(a) * o, y = Math.sin(a) * o; g.beginPath(); g.arc(x, y, 172, a - h, a + h); g.arc(x, y, 78, a + h * .92, a - h * .92, true); g.closePath(); g.fillStyle = i === on ? rgb(blend(MINT, BLUE, i / 7)) : '#1a2127'; g.fill(); say(names[i], x + Math.cos(a) * 126, y + Math.sin(a) * 126, 17, i === on ? '#04130c' : '#b9c3c8'); }
      const a = on * PI / 4 - PI / 2; badge(0, 0, 56); glow(MINT, 5, () => { g.arc(0, 0, 58, a - .3 * k, a + .3 * k); g.stroke(); });
    },
    'Musical hits': () => {
      S = 37; put(-112, -34); const f = t * 2.6, n = Math.floor(f);
      world(8, 2, { after: (x, z) => { if (z) return; const hot = n % 8 === x ? Math.exp(-(f % 1) * 2.5) : 0, h = .6 + x * .5; light = () => (n % 8 >= x ? .95 : .5) + .6 * hot; block(x, .25 * hot, z, blend(MINT, BLUE, x / 7), h); light = () => 1; },
        actors: [{ x: n % 8 + .5, z: 1.5, draw: () => man(n % 8 + .5, 0, 1.5, -PI / 2, { hit: 2.4 * Math.exp(-(f % 1) * 3) + .1 }) }] });
      for (let i = 0; i < 5; i++) { const m = n - i; if (m < 0) continue; const age = f - m, j = m % 8, p = at(j + .5, 1 + j * .5, .5); g.globalAlpha = Math.max(0, 1 - age / 4); say('♪', p[0] + Math.sin(age * 2 + m) * 8, p[1] - 22 - age * 26, 36, rgb(blend(MINT, BLUE, j / 7))); g.globalAlpha = 1; }
    },
    'Block outline': () => {
      S = 50; put(0, -74); const h = (x, z) => [[0, 1, 0, 0], [1, 0, 0, 1], [0, 0, 2, 0], [0, 1, 0, 0]][x][z], stops = [[0, 1], [1, 0], [2, 2], [1, 3], [3, 1]], f = t * .85, i = Math.floor(f), k = ease((f % 1) * 3.2), a = stops[i % 5], b = stops[(i + 1) % 5];
      world(4, 4, { height: h, top: (x, z, q) => q === 2 ? 'diamond' : q ? ['brick', 'gold', 'log'][(x + z) % 3] : 'grass', under: () => 'stone', after: (x, z, q) => { if (x === 3 && z === 3) flower(x, 0, z); } });
      const y = (h(...a) - 1) + (h(...b) - h(...a)) * k, x = a[0] + (b[0] - a[0]) * k, z = a[1] + (b[1] - a[1]) * k; edges(x, y, z, 1, blend(MINT, BLUE, .5 + .5 * Math.sin(t)), 4);
    },
    'Motion blur': () => {
      S = 46; put(0, -78); world(5, 5, { after: (x, z) => { if (x === 2 && z === 2) flower(x, 0, z); } }); const p = q => [2.5 + Math.cos(q) * 1.75, .3 * Math.abs(Math.sin(q * 2.5)), 2.5 + Math.sin(q) * 1.75];
      for (let i = 9; i >= 0; i--) { const q = t * 2.6 - i * .075, [x, y, z] = p(q); man(x, y, z, q + PI / 2, { walk: t * 12 - i * .3, a: i ? .05 + .17 * (1 - i / 9) : 1 }); }
    },
    'Comic book': () => {
      const f = t * .95, n = Math.floor(f), a = f % 1, k = a < .12 ? .3 + 6 * a : 1 + .06 * Math.exp(-(a - .12) * 14), w = ['BAM!', 'POW!', 'ZAP!', 'K.O.!'][n % 4], c = [[255, 214, 48], [255, 118, 64], [72, 214, 255], [255, 72, 66]][n % 4], back = .5 * Math.sin(Math.min(1, a * 1.6) * PI);
      S = 47; g.save(); g.translate(-34, -20); world(5, 3, { actors: [{ x: 1.1, z: 1.5, draw: () => man(1.1, 0, 1.5, -.35, { hit: .3 + 1.7 * Math.exp(-a * 5) }) }, { x: 2.7 + back, z: 1.5, draw: () => man(2.7 + back, .35 * Math.sin(Math.min(1, a * 1.6) * PI), 1.5, 2.2, { pal: team([150, 66, 190]), tint: a < .3 ? [255, 110, 100] : undefined, walk: back * 2 }) }] }); g.restore();
      put(84, -112, .62); g.rotate([-.12, .1, -.06, .07][n % 4]); g.scale(k, k); g.globalAlpha = Math.min(1, (1 - a) * 6);
      const star = (s, col) => { g.beginPath(); for (let i = 0; i < 28; i++) { const q = i * TAU / 28, l = (i & 1 ? .72 : 1 + .14 * Math.sin(i * 2.4)) * s; g.lineTo(Math.cos(q) * 218 * l, Math.sin(q) * 146 * l); } g.closePath(); g.fillStyle = col; g.fill(); };
      star(1.07, '#05070a'); star(1, rgb(c)); star(.84, '#fff'); g.lineJoin = 'round'; g.font = '800 80px Wide'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 16; g.strokeStyle = '#05070a'; g.strokeText(w, 0, 4); g.fillStyle = rgb(c); g.fillText(w, 0, 4);
    },
    'Ghost race': () => {
      S = 34; put(0, -152); const u = t * .1, me = u + 1.05 + .02 * Math.sin(t * .7), gh = u + .97, on = (k, o) => { const [x, z] = lap(k); return { x: x + .5, z: z + .5, draw: () => man(x + .5, 0, z + .5, heading(lap, k, .004), { walk: t * 11, stride: .9, ...o }) }; };
      const trail = () => glow(MINT, 4, () => { for (let i = 0; i <= 26; i++) { const [x, z] = lap(me - i * .003); g[i ? 'lineTo' : 'moveTo'](...at(x + .5, .1, z + .5)); } g.stroke(); }, 12);
      const A = on(gh, { a: .5, tint: [170, 220, 255] }), B = on(me); trail();
      world(9, 8, { top: (x, z) => lane.has(x + ',' + z) ? 'path' : 'grass', after: (x, z) => { if (!lane.has(x + ',' + z) && rough(x + 3, z) > .8) flower(x, 0, z); }, actors: [A, B] });
      put(0, 322); tag(`${(.62 + .3 * Math.sin(t * .7)).toFixed(2)} s ahead of your ghost`, 0, 14);
    },
    'Path map': () => {
      const s = 340, h = s / 2, p = [[-150, 130], [-90, 50], [-20, 70], [20, 0], [-40, -60], [30, -120], [120, -80], [100, 20], [170, 80]], k = .08 + .92 * ease((t % 7) / 6), pts = Array.from({ length: 121 }, (_, i) => along(p, k * i / 120)), me = pts[120], was = pts[117], on = ([x, y]) => [(x - me[0]) * 1.15, (y - me[1]) * 1.15];
      g.save(); g.beginPath(); g.roundRect(-h, -h, s, s, 18); g.fillStyle = '#11171c'; g.fill(); g.clip(); g.strokeStyle = '#ffffff12'; g.lineWidth = 1.5; g.beginPath(); for (let i = 1; i < 4; i++) { const q = -h + s * i / 4; g.moveTo(q, -h); g.lineTo(q, h); g.moveTo(-h, q); g.lineTo(h, q); } g.stroke();
      glow(MINT, 6, () => { pts.forEach((q, i) => g[i ? 'lineTo' : 'moveTo'](...on(q))); g.stroke(); }, 14);
      const o = on(p[0]); g.fillStyle = '#ffc846'; g.beginPath(); g.arc(...o, 9, 0, TAU); g.fill();
      for (const [x, y, c] of [[60, -170, '#5ca8ff'], [-60, 0, '#f573bd']]) { let q = on([x, y]); const over = Math.max(...q.map(Math.abs)) / (h - 20); if (over > 1) q = q.map(v => v / over); for (const [r, f] of [[14, '#000000aa'], [10, c]]) { g.fillStyle = f; g.beginPath(); g.moveTo(q[0], q[1] - r); g.lineTo(q[0] + r, q[1]); g.lineTo(q[0], q[1] + r); g.lineTo(q[0] - r, q[1]); g.fill(); } }
      g.restore(); say('N', 0, -h + 22, 20); g.rotate(Math.atan2(me[1] - was[1], me[0] - was[0]) + PI / 2);
      for (const [r, f] of [[1.35, '#000000c8'], [1, '#fff']]) { g.fillStyle = f; g.beginPath(); g.moveTo(0, -18 * r); g.lineTo(12 * r, 13 * r); g.lineTo(0, 7 * r); g.lineTo(-12 * r, 13 * r); g.fill(); }
    },
    'Auto sprint': () => {
      S = 40; put(-24, -66); const v = t * 5.5, o = Math.floor(v), f = v - o;
      for (let s = 0; s < 12; s++) { for (let x = 0; x < 9; x++) { const z = s - x; if (z < 0 || z > 2) continue; const e = Math.max(0, Math.min(1, Math.min(x + 1 - f, 8.4 - x + f) / 1.6)); if (!e) continue; g.globalAlpha = e; const T = z === 1 ? 'path' : 'grass'; if (z === 2) left(x - f, -1, z, T, 1); if (x === 8) right(x - f, -1, z, T, 1); roof(x - f, 0, z, T, 1); if (z !== 1 && rough(x + o, z + 4) > .72) flower(x - f, 0, z); g.globalAlpha = 1; }
        if (s === 5) { for (let i = 0; i < 9; i++) { const q = (rough(i, 5) + t * (1.4 + rough(i, 9))) % 1, h = .3 + rough(i, 2) * 1.8, z = .6 + rough(i, 7) * 1.6, a = at(4 - q * 4, h, z), b = at(3.1 - q * 4, h, z); g.strokeStyle = `rgb(255 255 255 / ${.6 * Math.sin(q * PI)})`; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); } man(4.2, .12 * Math.abs(Math.sin(t * 11)), 1.5, 0, { walk: t * 11, stride: 1 }); } }
      put(-190, 118); g.fillStyle = rgb(MINT); g.beginPath(); g.roundRect(-30, -30, 60, 60, 13); g.fill(); say('W', 0, 1, 25, '#04130c', 'Wide', 700);
    },
    'Full bright': () => {
      S = 38; put(0, -52); const w = 3.5 + 5.2 * Math.sin(t * .9), rock = (x, z, y) => { const r = rough(x * 3 + y, z * 5 + y * 2); return r > .88 ? 'diamond' : r > .78 ? 'gold' : r > .68 ? 'redstone' : 'stone'; };
      light = (x, z) => x - z + 1 < w - 1 ? 1.25 : .16;
      world(6, 6, { height: (x, z) => x === 0 || z === 0 ? 3 : x === 1 && z === 4 || x === 4 && z === 1 ? 1 : 0, top: (x, z, h) => h === 3 ? 'stone' : h ? 'diamond' : 'stone', under: rock, actors: [{ x: 3.5, z: 3.5, draw: () => man(3.5, 0, 3.5, PI / 4, { look: .5 * Math.sin(t), k: light(3, 3) }) }] }); light = () => 1;
    },
    'Way back': () => {
      S = 36; put(0, -136); const p = [[7, 7], [7, 5], [4, 5], [4, 2], [2, 2], [2, 0]], cells = new Set(); for (let i = 0; i <= 200; i++) cells.add(along(p, i / 200).map(Math.round).join());
      const k = Math.min(1, (t % 7) / 6), pos = q => along(p, q), [mx, mz] = pos(k), c = q => { const [x, z] = pos(q); return at(x + .5, .12, z + .5); };
      light = (x, z) => cells.has(x + ',' + z) ? 1 : .5;
      world(8, 8, { height: (x, z) => cells.has(x + ',' + z) ? 0 : 1, top: (x, z, h) => h ? rough(x + 5, z) > .85 ? 'redstone' : 'stone' : z === 0 ? 'grass' : 'brick', under: () => 'stone', after: (x, z) => {
        if (!cells.has(x + ',' + z)) return; const q = []; for (let i = 0; i <= 120; i++) { const v = k + (1 - k) * i / 120, [a, b] = pos(v); if (a + .5 >= x && a + .5 <= x + 1 && b + .5 >= z && b + .5 <= z + 1) q.push(c(v)); }
        if (q.length > 1) glow(MINT, 5, () => { q.forEach((v, i) => g[i ? 'lineTo' : 'moveTo'](...v)); g.stroke(); }, 16); },
        actors: [{ x: mx + .5, z: mz + .5, draw: () => man(mx + .5, 0, mz + .5, k < .99 ? heading(pos, k, .01) : -PI / 2, { walk: k < 1 ? t * 9 : 0 }) }] }); light = () => 1;
    },
    'Zoom': () => {
      const k = ease(Math.sin(t * 1.15) * 1.3 + .5), z = 1 + 2.4 * k; g.save(); g.beginPath(); g.arc(0, 0, 176, 0, TAU); g.clip(); const sky = g.createLinearGradient(0, -176, 0, 60); sky.addColorStop(0, '#5f93e6'); sky.addColorStop(1, '#b4d2fa'); g.fillStyle = sky; g.fillRect(-200, -200, 400, 400);
      S = 18 * z; const m = at(7.5, 3, 7.5); g.translate(-m[0], -m[1]); world(15, 15, { height: (x, q) => x === 7 && q === 7 ? 2 : rough(x, q) > .88 ? 2 : 0, top: (x, q, h) => x === 7 && q === 7 ? 'brick' : h ? 'leaves' : 'grass', under: (x, q) => x === 7 && q === 7 ? 'brick' : 'log', after: (x, q, h) => { if (!h && rough(x + 9, q) > .9) flower(x, 0, q); }, actors: [{ x: 7.5, z: 7.5, draw: () => man(7.5, 2, 7.5, PI / 4, { look: .3 * Math.sin(t * 2), hit: 2.7 + .3 * Math.sin(t * 9) }) }] }); g.restore();
      glow(blend(MINT, BLUE, k), 4, () => { g.arc(0, 0, 176, 0, TAU); g.stroke(); }, 22); tag(`${z.toFixed(1)}x`, 0, 176);
    } };
  return { draw(canvas, name, time) {
    const r = Math.min(2, devicePixelRatio || 1), w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !all[name]) return;
    if (canvas.width !== Math.round(w * r) || canvas.height !== Math.round(h * r)) { canvas.width = Math.round(w * r); canvas.height = Math.round(h * r); }
    g = canvas.getContext('2d'); t = time; S = 30; light = () => 1; const k = Math.min(w / 640, h / 440) * r;
    g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false; g.clearRect(0, 0, canvas.width, canvas.height); g.save(); g.translate(canvas.width / 2, canvas.height / 2); g.scale(k, k); all[name](); g.restore(); } };
})();
