// Motion and juice: canvas particles, floating damage numbers, combo banners,
// screen shake and the victory confetti flourish.

const particles = [];
let canvas = null, ctx = null, rafId = null;

export function initEffects() {
  canvas = document.getElementById('fx-canvas');
  ctx = canvas.getContext('2d');
}

function loop() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.life--;
    if (p.life <= 0) { particles.splice(i, 1); continue; }
    p.x += p.vx; p.y += p.vy; p.vy += p.grav; p.vx *= 0.985;
    const a = Math.min(1, p.life / 24);
    ctx.globalAlpha = a;
    ctx.fillStyle = p.color;
    if (p.shape === 'rect') {
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot + p.life * 0.08);
      ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
      ctx.restore();
    } else {
      ctx.beginPath(); ctx.arc(p.x, p.y, p.size * a + 0.5, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
  rafId = particles.length ? requestAnimationFrame(loop) : null;
}

function kick() { if (!rafId) rafId = requestAnimationFrame(loop); }

// A burst of elemental sparks at a stage position.
export function burst(x, y, colors, count = 26, speed = 5) {
  for (let i = 0; i < count; i++) {
    const ang = Math.random() * Math.PI * 2;
    const v = (0.3 + Math.random() * 0.7) * speed;
    particles.push({
      x, y, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v - 1.6,
      grav: 0.14, life: 34 + Math.random() * 30,
      size: 2.5 + Math.random() * 4.5,
      color: colors[Math.floor(Math.random() * colors.length)],
      shape: 'dot', rot: 0,
    });
  }
  kick();
}

// Frozen sparks for screenshot states: drawn once, no animation loop needed.
export function burstFrozen(x, y, colors, count = 30, seed = 7) {
  let s = seed;
  const rnd = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  for (let i = 0; i < count; i++) {
    const ang = rnd() * Math.PI * 2, dist = 24 + rnd() * 120;
    particles.push({
      x: x + Math.cos(ang) * dist, y: y + Math.sin(ang) * dist * 0.7,
      vx: 0, vy: 0, grav: 0, life: 600,
      size: 3 + rnd() * 5, color: colors[Math.floor(rnd() * colors.length)],
      shape: 'dot', rot: 0,
    });
  }
  kick();
}

export function confettiRain(count = 130) {
  const colors = ['#ff5a2a', '#ffb03a', '#1f9be0', '#3fbf4f', '#9b4dff', '#ffd94d'];
  for (let i = 0; i < count; i++) {
    particles.push({
      x: Math.random() * 1280, y: -20 - Math.random() * 260,
      vx: (Math.random() - 0.5) * 2.2, vy: 2 + Math.random() * 3,
      grav: 0.03, life: 200 + Math.random() * 120,
      size: 8 + Math.random() * 9,
      color: colors[Math.floor(Math.random() * colors.length)],
      shape: 'rect', rot: Math.random() * Math.PI,
    });
  }
  kick();
}

export function floatText(x, y, text, cls = '', sticky = false) {
  const layer = document.getElementById('float-layer');
  const el = document.createElement('div');
  el.className = 'float-text ' + cls + (sticky ? ' float-sticky' : '');
  el.textContent = text;
  el.style.left = x + 'px';
  el.style.top = y + 'px';
  layer.appendChild(el);
  if (!sticky) setTimeout(() => el.remove(), 1250);
}

let bannerTimer = null;
export function showBanner(title, sub = '', cls = '', sticky = false) {
  const layer = document.getElementById('banner-layer');
  layer.innerHTML = '';
  const el = document.createElement('div');
  el.className = 'combo-banner ' + cls;
  el.innerHTML = `<div class="combo-banner-title"></div><div class="combo-banner-sub"></div>`;
  el.querySelector('.combo-banner-title').textContent = title;
  el.querySelector('.combo-banner-sub').textContent = sub;
  layer.appendChild(el);
  clearTimeout(bannerTimer);
  if (!sticky)
    bannerTimer = setTimeout(() => { el.classList.add('banner-out'); setTimeout(() => el.remove(), 350); }, 1150);
}

export function shakeStage(big = false) {
  const stage = document.getElementById('stage');
  stage.classList.remove('shake', 'shake-big');
  void stage.offsetWidth; // restart the animation
  stage.classList.add(big ? 'shake-big' : 'shake');
}

export function stagePointOf(el) {
  const stage = document.getElementById('stage').getBoundingClientRect();
  const r = el.getBoundingClientRect();
  const scale = stage.width / 1280;
  return {
    x: (r.left + r.width / 2 - stage.left) / scale,
    y: (r.top + r.height / 2 - stage.top) / scale,
  };
}
