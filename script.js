// Project videos: play on hover (mouse), or on tap / Enter (phone and keyboard).
document.querySelectorAll('.stage[data-video]').forEach(stage => {
  const video = document.createElement('video');
  Object.assign(video, { src: stage.dataset.video, muted: true, loop: true, playsInline: true, preload: 'none' });
  video.setAttribute('aria-hidden', 'true');
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'play';
  btn.setAttribute('aria-label', `Play ${stage.dataset.title} video`);
  btn.innerHTML = '<span><svg viewBox="0 0 12 12" aria-hidden="true"><path d="M1 0l11 6-11 6z" fill="currentColor"/></svg>Play video</span>';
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
