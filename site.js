{
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, $ = id => document.getElementById(id);
  const host = location.hostname.match(/^([\w-]+)\.github\.io$/i);
  if (host) for (const a of document.querySelectorAll('[data-get]'))
    a.href = `https://github.com/${host[1]}/${location.pathname.split('/')[1] || location.hostname}/releases/latest/download/Vanta-Setup.exe`;

  const mix = t => `color-mix(in oklab, #42ffa8, #43a6ff ${Math.round(t * 100)}%)`;

  const clips = [
    ['blackhole', 'Black hole', 'Sky', '#b8541a'],
    ['galaxy', 'Galaxy', 'Sky', '#8a2f9c'],
    ['moon', 'Giant moon', 'Sky', '#41618f'],
    ['aurora', 'Aurora', 'Sky', '#14866a'],
    ['meteors', 'Meteors', '', '#a34a22'],
    ['knife', 'Butterfly knife', '', '#4a78a8'],
    ['cards', 'Magic cards', '', '#167a55'],
    ['wings', 'Wings and dragon', '', '#147d8c'],
    ['kill', 'Kill effect', '', '#4c86ad']];
  const says = {
    '': 'This is Bedrock without it.', blackhole: 'Put a black hole over your base.', galaxy: 'Put a galaxy over your base.', moon: 'Put the moon over your base.', aurora: 'Put an aurora over your base.', meteors: 'Rain meteors over your base.',
    knife: 'Flip a knife between fights.', cards: 'Throw cards, not snowballs.', wings: 'Take a dragon on every walk.', kill: 'End every fight with lightning.' };
  const title = document.querySelector('h1'), scene = $('scene'), rows = $('rows'), films = {};
  let now = '', chosen = false, seen = true;
  const film = name => {
    if (films[name]) return films[name];
    const v = document.createElement(calm ? 'img' : 'video');
    if (calm) v.src = `media/${name}.jpg`;
    else {
      Object.assign(v, { muted: true, playsInline: true, poster: `media/${name}.jpg`, src: `media/${name}.mp4` });
      let laps = 0;
      v.onended = () => {
        if (!chosen && ++laps > 1) { laps = 0; show(clips[(clips.findIndex(c => c[0] === name) + 1) % clips.length][0]); }
        else { v.currentTime = 0; v.play().catch(() => {}); }
      };
    }
    scene.append(v);
    v.offsetWidth;
    return films[name] = v;
  };
  const play = v => { if (!calm && seen) v.play().catch(() => {}); };

  const extras = { keys: true, rate: true };
  const lines = [...clips.map(([id, name, kind]) => [id, kind || name, kind ? name : '']), ['list', 'Module list', ''], ['keys', 'Keystrokes', ''], ['rate', 'FPS', '']]
    .map(([id, name, more]) => {
      const li = document.createElement('li'), s = document.createElement('span');
      s.textContent = name;
      if (more) { const e = document.createElement('em'); e.textContent = ' ' + more; s.append(e); }
      li.append(s);
      return { id, li, long: (name + more).length };
    }).sort((a, b) => b.long - a.long);
  $('active').append(...lines.map(l => l.li));
  const tell = () => {
    const on = lines.filter(l => l.li.classList.toggle('on', l.id === now || l.id === 'list' || !!extras[l.id]));
    on.forEach((l, i) => l.li.style.setProperty('--i', i));
  };

  const show = name => {
    if (name === now) return;
    const old = films[now || 'plain'];
    if (title.textContent !== says[name]) { title.textContent = says[name]; title.classList.add('swap'); title.offsetWidth; title.classList.remove('swap'); }
    now = name;
    const v = film(name || 'plain');
    if (!calm) v.currentTime = 0;
    v.classList.add('on');
    play(v);
    if (old && old !== v) { old.classList.remove('on'); if (!calm) setTimeout(() => old.classList.contains('on') || old.pause(), 700); }
    document.documentElement.style.setProperty('--glow', (clips.find(c => c[0] === name) || [, , , '#5b87a8'])[3]);
    for (const b of rows.querySelectorAll('[data-clip]')) b.setAttribute('aria-pressed', b.dataset.clip === name);
    tell();
  };
  const row = (label, on, click) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'row'; b.textContent = label;
    b.setAttribute('aria-pressed', on); b.append(document.createElement('i')); b.onclick = () => click(b);
    rows.append(b);
    return b;
  };
  for (const [id, name] of clips) row(name, false, () => { chosen = true; show(now === id ? '' : id); }).dataset.clip = id;
  const split = document.createElement('div'); split.className = 'split'; rows.append(split);
  for (const [id, name, what] of [['keys', 'Keystrokes', '.keys'], ['rate', 'FPS', '.count']])
    row(name, true, b => { extras[id] = !extras[id]; b.setAttribute('aria-pressed', extras[id]); document.querySelector(what).classList.toggle('off', !extras[id]); tell(); }).classList.add('hudrow');
  show('blackhole');

  new IntersectionObserver(([e]) => { seen = e.isIntersecting; const v = films[now || 'plain']; if (!calm) seen ? play(v) : v.pause(); }).observe($('top'));

  const panel = $('panel'), grip = $('grip');
  let x = 0, y = 0, from = null;
  grip.onpointerdown = e => { const r = panel.getBoundingClientRect(), h = $('top').getBoundingClientRect(); from = { x: e.clientX - x, y: e.clientY - y, l: h.left - r.left + x + 8, r: h.right - r.right + x - 8, t: h.top - r.top + y + 8, b: h.bottom - r.bottom + y - 8 }; grip.setPointerCapture(e.pointerId); };
  grip.onpointermove = e => {
    if (!from) return;
    x = Math.min(from.r, Math.max(from.l, e.clientX - from.x)); y = Math.min(from.b, Math.max(from.t, e.clientY - from.y));
    panel.style.setProperty('--x', x + 'px'); panel.style.setProperty('--y', y + 'px');
  };
  grip.onpointerup = grip.onpointercancel = () => { from = null; };

  const key = (code, down) => document.querySelector(`[data-k="${code}"]`)?.classList.toggle('down', down);
  addEventListener('keydown', e => { key(e.code, true); if (e.code === 'ShiftRight' && !e.repeat) panel.classList.toggle('shut'); });
  addEventListener('keyup', e => key(e.code, false));
  addEventListener('blur', () => document.querySelectorAll('.keys .down').forEach(k => k.classList.remove('down')));

  let frames = 0, since = performance.now();
  const beat = t => { frames++; if (t - since > 500) { if (seen) $('rate').textContent = Math.round(frames * 1000 / (t - since)); frames = 0; since = t; } requestAnimationFrame(beat); };
  requestAnimationFrame(beat);

  const mods = [
    ['Colour blind aid', 'Shifts colours that are hard to tell apart.'],
    ['Custom crosshair', 'Choose its shape, size and colour.'],
    ['Musical hits', 'Every hit you land plays a note, and your combo climbs the scale.'],
    ['Tape measure', 'Aim at two blocks and read the size between them.'],
    ['Quick wheel', 'Hold the key, push the mouse towards a module, let go. You keep walking meanwhile.'],
    ['Nether portal', 'Where to build the other portal so that they link.'],
    ['Block outline', 'The block you look at is wrapped in light. The outline glides from one block to the next.'],
    ['Round guide', 'Shows the blocks to place for a circle, a dome or a sphere.'],
    ['Motion blur', 'Blends previous frames for a fluid look.'],
    ['Comic book', 'BAM! POW! Every hit bursts in big letters.'],
    ['Ghost race', 'Run a course once, then race your own best time.'],
    ['Path map', 'The path you have walked seen from above, with your saved places.'],
    ['Auto sprint', 'Just walk forward to run.'],
    ['Way back', 'A line of light leads you out of the cave.'],
    ['Full bright', 'Brightens caves and night.'],
    ['Zoom', 'Hold a key to look far away.']];
  const list = $('list'), about = $('about'), demo = $('demo'), wide = document.createElement('canvas').getContext('2d');
  let mod = '', began = 0, picked = false, near = false;
  const pick = b => {
    if (b.textContent === mod) return;
    list.querySelector('.on')?.classList.remove('on');
    b.classList.add('on'); mod = b.textContent; began = performance.now();
    demo.style.setProperty('--c', mix(b.dataset.i / (mods.length - 1)));
    about.firstElementChild.textContent = mod; about.lastElementChild.textContent = mods[b.dataset.i][1];
    if (calm) demos.draw(demo, mod, 1.7);
  };
  const build = () => {
    wide.font = '700 50px Wide';
    mods.sort((a, b) => wide.measureText(b[0]).width - wide.measureText(a[0]).width);
    list.replaceChildren(...mods.map(([name], i) => {
      const li = document.createElement('li'), b = document.createElement('button');
      b.type = 'button'; b.textContent = name; b.dataset.i = i; b.style.setProperty('--i', i);
      b.onpointerenter = b.onfocus = b.onclick = () => { picked = true; pick(b); };
      li.append(b);
      return li;
    }));
    pick([...list.querySelectorAll('button')].find(b => b.textContent === 'Round guide'));
  };
  const turn = () => {
    if (!near || !mod) return;
    const now = performance.now();
    if (!picked && now - began > 5200) { const all = [...list.querySelectorAll('button')]; pick(all[(all.findIndex(b => b.textContent === mod) + 1) % all.length]); }
    demos.draw(demo, mod, (performance.now() - began) / 1000);
    requestAnimationFrame(turn);
  };
  new IntersectionObserver(([e]) => { const was = near; near = e.isIntersecting; if (near && !was) { if (calm) demos.draw(demo, mod, 1.7); else { began = performance.now(); turn(); } } }).observe($('modules'));
  document.fonts.load('700 50px Wide').then(build, build);

  if (!calm) {
    const grow = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.remove('wait'); grow.unobserve(e.target); } }), { threshold: .5 });
    document.querySelectorAll('.test').forEach(t => { t.classList.add('wait'); grow.observe(t); });
  }
}
