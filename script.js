// Project videos: play on hover (mouse), or on tap / Enter (phone and keyboard).
document.querySelectorAll('.stage[data-video]').forEach(stage => {
  const video = document.createElement('video');
  Object.assign(video, { src: stage.dataset.video, muted: true, loop: true, playsInline: true, preload: 'none' });
  video.setAttribute('aria-hidden', 'true');
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'play';
  btn.setAttribute('aria-label', `Play ${stage.dataset.title} video`);
  btn.innerHTML = '<span><svg viewBox="0 0 12 12" aria-hidden="true"><path d="M1 0l11 6-11 6z" fill="currentColor"/></svg>' + (matchMedia('(hover:hover)').matches ? 'Hover to play' : 'Tap to play') + '</span>';
  const bar = document.createElement('i');
  stage.append(video, btn, bar);

  let wanted = false;
  const start = () => {
    wanted = true;
    video.play().then(() => { if (wanted) stage.classList.add('playing'); else video.pause(); }).catch(() => {});
  };
  const stop = () => {
    wanted = false;
    stage.classList.remove('playing');
    video.pause();
    if (video.readyState) video.currentTime = 0;
    bar.style.transform = 'scaleX(0)';
  };
  let viaTouch = false;
  stage.addEventListener('pointerenter', e => { viaTouch = e.pointerType !== 'mouse'; if (!viaTouch) start(); });
  stage.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') stop(); });
  btn.addEventListener('click', e => { if (viaTouch || e.detail === 0) (wanted ? stop : start)(); });
  btn.addEventListener('blur', stop);
  video.addEventListener('timeupdate', () => { if (wanted && video.duration) bar.style.transform = `scaleX(${video.currentTime / video.duration})`; });
  video.addEventListener('error', () => { video.remove(); btn.remove(); bar.remove(); });
  if ('IntersectionObserver' in window) new IntersectionObserver(es => es.forEach(x => { if (!x.isIntersecting && wanted) stop(); })).observe(stage);
});

document.getElementById('yr').textContent = new Date().getFullYear();
const copy = document.getElementById('copy');
copy.addEventListener('click', async () => {
  try { await navigator.clipboard.writeText('rafiulislamrafi7651@gmail.com'); copy.textContent = 'Copied'; }
  catch { copy.textContent = 'Copy failed, select it above'; }
  setTimeout(() => copy.textContent = 'Copy email', 1800);
});

// Hero dots: they form a code symbol, then a neural network, and move away from the mouse.
(() => {
  const name = document.querySelector('.hero h1'), cv = document.getElementById('dots'), c = cv.getContext('2d');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let W, H, dots = [], shapes = [], cur = 0, mouse = { x: -999, y: -999 }, on = true, raf = 0;
  const sample = draw => {
    const o = document.createElement('canvas'), S = 300; o.width = S * 2; o.height = S;
    const x = o.getContext('2d', { willReadFrequently: true }); x.fillStyle = x.strokeStyle = '#fff'; x.lineCap = x.lineJoin = 'round'; draw(x, S);
    const d = x.getImageData(0, 0, S * 2, S).data, p = [];
    for (let j = 0; j < S; j += 3) for (let i = 0; i < S * 2; i += 3) if (d[(j * S * 2 + i) * 4 + 3] > 120) p.push([i / S - 1, j / S - .5]);
    return p;
  };
  const code = (x, S) => {
    x.lineWidth = 26;
    x.beginPath(); x.moveTo(190, 50); x.lineTo(80, 150); x.lineTo(190, 250); x.moveTo(410, 50); x.lineTo(520, 150); x.lineTo(410, 250); x.moveTo(340, 30); x.lineTo(260, 270); x.stroke();
  };
  const net = x => {
    const L = [[90, [60, 150, 240]], [230, [30, 110, 190, 270]], [370, [30, 110, 190, 270]], [510, [100, 200]]];
    x.lineWidth = 2.5;
    for (let a = 0; a < 3; a++) for (const y of L[a][1]) for (const z of L[a + 1][1]) { x.beginPath(); x.moveTo(L[a][0], y); x.lineTo(L[a + 1][0], z); x.stroke(); }
    for (const [i, ys] of L) for (const y of ys) { x.beginPath(); x.arc(i, y, 17, 0, 7); x.fill(); }
  };
  const target = (d, k) => {
    const top = name.offsetTop, size = Math.min(W * .42, top * .8), p = shapes[cur], q = p[(k * 7919) % p.length];
    d.tx = W / 2 + q[0] * size; d.ty = top * .52 + q[1] * size;
  };
  const size = () => {
    const r = Math.min(devicePixelRatio || 1, 2); W = cv.clientWidth; H = cv.clientHeight;
    cv.width = W * r; cv.height = H * r; c.setTransform(r, 0, 0, r, 0, 0);
    const n = W < 700 ? 900 : 1900;
    dots = Array.from({ length: n }, (_, k) => dots[k] || { x: Math.random() * W, y: Math.random() * H, r: .7 + Math.random() * 1.1, s: .03 + Math.random() * .05, t: Math.random() < .3 });
    dots.forEach(target);
    if (still) { dots.forEach(d => { d.x = d.tx; d.y = d.ty; }); paint(); }
  };
  const paint = () => {
    c.clearRect(0, 0, W, H);
    for (const d of dots) { c.fillStyle = d.t ? '#eef6f3' : '#3fd9c3'; c.fillRect(d.x, d.y, d.r * 1.5, d.r * 1.5); }
  };
  const step = () => {
    for (const d of dots) {
      d.x += (d.tx - d.x) * d.s; d.y += (d.ty - d.y) * d.s;
      const a = d.x - mouse.x, b = d.y - mouse.y, m = a * a + b * b;
      if (m < 6400) { const f = (1 - m / 6400) * 9 / (Math.sqrt(m) + .1); d.x += a * f; d.y += b * f; }
    }
    paint(); raf = on ? requestAnimationFrame(step) : 0;
  };
  shapes = [sample(code), sample(net)];
  size(); addEventListener('resize', size); document.fonts?.ready.then(size);
  if (still) return;
  cv.parentElement.addEventListener('pointermove', e => { const r = cv.getBoundingClientRect(); mouse = { x: e.clientX - r.left, y: e.clientY - r.top }; });
  cv.parentElement.addEventListener('pointerleave', () => { mouse = { x: -999, y: -999 }; });
  setInterval(() => { if (on) { cur = 1 - cur; dots.forEach(target); } }, 6000);
  new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on && !raf) raf = requestAnimationFrame(step); }).observe(cv);
  raf = requestAnimationFrame(step);
})();
