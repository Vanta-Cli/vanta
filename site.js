{
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, slim = matchMedia('(max-width: 820px)');
  const host = location.hostname.match(/^([\w-]+)\.github\.io$/i);
  if (host) for (const a of document.querySelectorAll('[data-get]'))
    a.href = `https://github.com/${host[1]}/${location.pathname.split('/')[1] || location.hostname}/releases/latest/download/Vanta-Setup.exe`;

  const clips = [
    ['galaxy', 'Galaxy', 'A spiral that slowly turns over your base.', '22%', '#e9d9ff', '#7a3fe0'],
    ['knife', 'Butterfly knife', '5 tricks, 10 finishes, and a karambit too.', '62%', '#cfe4ff', '#1f5fe0'],
    ['aurora', 'Aurora', 'Curtains of light that move all night.', '18%', '#c6f4e2', '#077a5b'],
    ['kill', 'Kill effect', 'Lightning falls and the mob bursts into its own colours.', '62%', '#d3ebff', '#1465b8'],
    ['blackhole', 'Black hole', 'It bends the light of the stars behind it.', '26%', '#ffdcc4', '#b8430a'],
    ['cards', 'Magic cards', 'Click to throw one. It sticks where you aimed.', '70%', '#cbf5d6', '#0b7a3c'],
    ['wings', 'Wings and a pet dragon', 'It follows you, and breathes fire when you hit.', '92%', '#c5f0f7', '#0a7288'],
    ['meteors', 'Meteors', 'They light up the whole valley when they land.', '48%', '#ffd9cf', '#c23a1c'],
    ['moon', 'Giant moon', 'Close enough to count the craters.', '22%', '#dde5f3', '#3c5a94']];
  const reel = document.getElementById('reel'), root = document.documentElement;
  let at = -1, seen = true, chosen = false;
  const play = i => {
    const v = reel.children[i].querySelector('video');
    if (calm || !seen) return;
    if (!v.src) v.src = `media/${clips[i][0]}.mp4`;
    v.play().then(() => v.classList.add('live')).catch(() => {});
  };
  const open = i => {
    if (i === at) return;
    if (at >= 0) { const o = reel.children[at]; o.classList.remove('on'); o.setAttribute('aria-pressed', false); o.querySelector('video').pause(); }
    at = i;
    const b = reel.children[i];
    b.classList.add('on'); b.setAttribute('aria-pressed', true);
    root.style.setProperty('--tint', clips[i][4]); root.style.setProperty('--deep', clips[i][5]);
    play(i);
  };
  clips.forEach(([file, name, line, place], i) => {
    const b = document.createElement('button');
    b.type = 'button'; b.setAttribute('aria-pressed', false);
    b.innerHTML = `<img src="media/${file}.jpg" alt="" style="object-position:50% ${place}"><video muted playsinline preload="none" style="object-position:50% ${place}"></video><span><b>${name}</b>${line}</span>`;
    const v = b.querySelector('video');
    v.muted = true;
    v.onended = () => { if (chosen || slim.matches) { v.currentTime = 0; v.play().catch(() => {}); } else open((i + 1) % clips.length); };
    b.onclick = () => { chosen = true; open(i); };
    b.onpointerenter = e => { if (e.pointerType === 'mouse' && !slim.matches) { chosen = true; open(i); } };
    b.onfocus = () => { if (b.matches(':focus-visible')) { chosen = true; open(i); } };
    reel.append(b);
  });
  let turn = 0;
  reel.addEventListener('scroll', () => {
    if (!slim.matches) return;
    cancelAnimationFrame(turn);
    turn = requestAnimationFrame(() => {
      const mid = reel.getBoundingClientRect().left + reel.clientWidth / 2;
      const gap = [...reel.children].map(b => { const r = b.getBoundingClientRect(); return Math.abs(r.left + r.width / 2 - mid); });
      open(gap.indexOf(Math.min(...gap)));
    });
  }, { passive: true });
  const watch = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (at < 0) return; seen ? play(at) : reel.children[at].querySelector('video').pause(); });
  watch.observe(reel);
  open(0);
}
