/* Kimi's climb: a little platform game on a hand-drawn console. Each big platform is one chapter
   of Lionny's story, told in a dialog box at the bottom of the screen.
   All the words live in content.js (SITE.journey). You shouldn't need to edit this file,
   but the numbers in FEEL change how the game plays. */
(function () {
  const S = window.SITE, J = S && S.journey;
  const sec = document.getElementById('journey');
  if (!J || !sec) return;

  const FEEL = {
    gravity: 2400,   // how fast Kimi falls
    jump: 1000,      // how high Kimi jumps
    speed: 340,      // how fast Kimi runs
    gap: 132,        // height between platforms
    width: 640,      // width of the play area
    view: 420,       // how much of that width the screen shows at once (smaller = more zoomed in)
    typing: 55       // letters per second in the story box
  };

  const $ = (q, el = sec) => el.querySelector(q);
  const $$ = (q, el = sec) => [...el.querySelectorAll(q)];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const touch = matchMedia('(hover: none), (pointer: coarse)').matches;

  // Colours come from the top of style.css
  const C = { paper: '#EAF5F6', ink: '#1B2B3A', cobalt: '#2C6E8E', sand: '#F6E7C1', mango: '#F2C46B', sage: '#CDE6E4', kimi: '#8FB39A', white: '#FFFDF8' };
  const root = getComputedStyle(document.documentElement);
  Object.entries({ paper: '--paper', ink: '--ink', cobalt: '--cobalt', sand: '--pink', mango: '--mango', sage: '--sage', kimi: '--kimi', white: '--white' })
    .forEach(([k, v]) => { const x = root.getPropertyValue(v).trim(); if (x) C[k] = x; });
  const fills = [C.sand, C.kimi, C.mango, C.sage, C.white];

  const stage = $('.jr-stage'), cv = $('.jr-canvas'), ctx = cv.getContext('2d');
  const talkBox = $('.jr-talk'), menuEl = $('.jr-menu'), optsEl = $('.jr-opts'), readP = $('.jr-read');
  const bar = $('.jr-bar i'), count = $('.jr-count');
  const steps = J.steps || [], skills = J.skills || [], end = J.end || {};
  $('.con-help').textContent = J.keys || '';

  // The "read my story" page: oldest at the top, and each chapter unfolds as you scroll down
  $('.jr-list').innerHTML = steps.map((st, i) => `
    <li style="--c:${fills[i % fills.length]}"><span class="jr-year">${esc(st.year)}</span>
      <h4>${esc(st.title)}</h4><p><b>${esc(st.org)}</b></p><p>${esc(st.text)}</p>${st.stat ? `<p class="jr-stat">${esc(st.stat)}</p>` : ''}</li>`).join('') +
    `<li style="--c:${C.mango}"><span class="jr-year">next</span><h4>${esc(end.title)}</h4><p>${esc(end.text)}</p></li>`;

  /* ---------- Build the tower ---------- */
  const W = FEEL.width;
  let seed = 11;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const ground = { x: W / 2, y: 0, w: W * 4, h: 0, ground: true };
  const plats = [ground], stars = [], clouds = [];
  let y = 0, x = W / 2, side = 1;
  const starBy = p => ({ x: p.x, y: p.y - 85, name: skills[stars.length], got: false });   // floats just above a small platform, right where Kimi jumps
  const addStep = () => {
    y -= FEEL.gap;
    const sx = clamp(x + side * (50 + rnd() * 80), 80, W - 80);
    const n = plats.length;
    const p = { x: sx, y, w: 124, h: 20, fill: C.white, base: sx, moving: n > 8 && n % 3 === 0, amp: 60, ph: rnd() * 6, dx: 0 };
    plats.push(p);
    return p;
  };
  steps.forEach((st, i) => {
    if (i === 0) return;           // chapter 0 is the beach Kimi starts on
    const p = addStep();
    if (i % 2 === 0 && stars.length < skills.length) stars.push(starBy(p));
    y -= FEEL.gap;
    x = clamp(p.x + side * (50 + rnd() * 90), 110, W - 110);
    plats.push({ x, y, w: 200, h: 28, fill: fills[i % fills.length], step: i, tag: st.tag, year: st.year });
    if (rnd() > .55) side = -side; else side = x > W / 2 ? -1 : 1;
  });
  while (stars.length < skills.length) { const p = addStep(); stars.push(starBy(p)); }
  stars.forEach(st => { st.x0 = st.x; st.y0 = st.y; });
  addStep();
  y -= FEEL.gap;
  const top = { x: W / 2, y, w: 300, h: 32, fill: C.mango, final: true, tag: end.tag || '' };
  plats.push(top);
  const topY = top.y;
  for (let cy = -300; cy > topY - 600; cy -= 430) clouds.push({ x: rnd() * W * 1.2 - W * .1, y: cy, s: .6 + rnd() * .6 });

  /* ---------- Kimi ---------- */
  const img = new Image();
  let imgOk = false;
  let sprite = img;
  img.onload = () => {
    try {                                   // turn a plain white background see-through, so only Kimi shows
      const c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight;
      const g = c.getContext('2d'); g.drawImage(img, 0, 0);
      const d = g.getImageData(0, 0, c.width, c.height), p = d.data;
      for (let i = 0; i < p.length; i += 4) if (p[i] > 242 && p[i + 1] > 242 && p[i + 2] > 242) p[i + 3] = 0;
      g.putImageData(d, 0, 0); sprite = c;
    } catch (e) { sprite = img; }           // opened straight from a file: use the picture as it is
    imgOk = true; draw();
  };
  img.src = (S.kimi && S.kimi.image) || 'images/kimi.png';
  const HW = 22;                       // half of Kimi's width, for landing
  const ki = { x: W / 2, y: 0, vx: 0, vy: 0, on: ground, face: 1, squash: 0, coyote: 0, buffer: 0 };
  let check = ground, seen = new Set(), got = 0, started = false, ended = false, paused = true, time = 0;
  let say = null, pops = [], confetti = [];
  const keys = { left: false, right: false, jump: false };

  /* ---------- Sound (off until switched on) ---------- */
  let sound = localStorage.getItem('jr-sound') === '1', ac = null;
  const blip = kind => {
    if (!sound) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      const f = { jump: [380, 620, .1], chapter: [523, 1046, .28], star: [990, 1480, .12], end: [392, 1568, .6], oops: [400, 160, .25] }[kind];
      const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain();
      o.type = 'triangle';
      o.frequency.setValueAtTime(f[0], t); o.frequency.exponentialRampToValueAtTime(f[1], t + f[2]);
      g.gain.setValueAtTime(.1, t); g.gain.exponentialRampToValueAtTime(.001, t + f[2] + .08);
      o.connect(g).connect(ac.destination); o.start(t); o.stop(t + f[2] + .1);
    } catch (e) { /* no sound, no problem */ }
  };
  const toggleSound = () => { sound = !sound; localStorage.setItem('jr-sound', sound ? '1' : '0'); blip('star'); talk(sound ? 'sound on!' : 'sound off', 1.4); };

  /* ---------- The story box (types itself out, like a visual novel) ---------- */
  let typing = null, shrinkAt = 0;
  const grow = big => talkBox.classList.toggle("small", !big);
  talkBox.addEventListener("click", () => { grow(talkBox.classList.contains("small")); shrinkAt = 0; });
  const showCard = i => {
    const st = steps[i]; if (!st) return;
    talkBox.hidden = false; grow(true);
    $('.jr-plate').textContent = st.year;
    $('.jr-ttl').textContent = st.title;
    $('.jr-org').textContent = st.org;
    $('.jr-stat').textContent = '';
    typing = { text: st.text || '', n: reduce ? 1e9 : 0, stat: st.stat || '' };
    $('.jr-say').textContent = '';
    typeOn(0);
  };
  function typeOn(dt) {
    if (!typing) return;
    const before = Math.floor(typing.n);
    typing.n += dt * FEEL.typing;
    const now = Math.min(typing.text.length, Math.floor(typing.n));
    if (now !== before || now >= typing.text.length) $('.jr-say').textContent = typing.text.slice(0, now);
    if (now >= typing.text.length) { $('.jr-stat').textContent = typing.stat; typing = null; shrinkAt = time + 5; }
  }
  const showCount = () => { count.textContent = skills.length && started ? `★ ${got}/${skills.length}` : ''; };

  /* ---------- Menus on the screen ---------- */
  let opts = [], sel = 0;
  const menu = (title, text, items) => {
    paused = true; keys.left = keys.right = keys.jump = false;
    $('.jr-mtitle').textContent = title;
    $('.jr-mtext').textContent = text || '';
    opts = items;
    optsEl.innerHTML = items.map((o, i) => `<li>${o.href
      ? `<a href="${esc(o.href)}"${o.blank ? ' target="_blank" rel="noopener"' : ''} data-i="${i}">${esc(o.label)}</a>`
      : `<button type="button" data-i="${i}">${esc(o.label)}</button>`}</li>`).join('');
    menuEl.hidden = false;
    pick(0, document.body.dataset.view === 'journey');
  };
  const pick = (i, focus = true) => {
    const els = $$('[data-i]', optsEl); if (!els.length) return;
    sel = (i + els.length) % els.length;
    els.forEach((el, k) => el.classList.toggle('sel', k === sel));
    if (focus) els[sel].focus({ preventScroll: true });
  };
  const choose = () => { const el = $$('[data-i]', optsEl)[sel]; if (el) el.click(); };
  optsEl.addEventListener('click', e => {
    const el = e.target.closest('[data-i]'); if (!el) return;
    const o = opts[+el.dataset.i]; if (o && o.act) { e.preventDefault(); o.act(); }
  });
  optsEl.addEventListener('pointerover', e => { const el = e.target.closest('[data-i]'); if (el) pick(+el.dataset.i, false); });
  const closeMenu = () => { menuEl.hidden = true; paused = false; stage.focus({ preventScroll: true }); };
  const openRead = () => { readP.hidden = false; readP.scrollTop = 0; walk(); $('.jr-read-top h3').focus({ preventScroll: true }); };
  const reveal = 'IntersectionObserver' in window && !reduce
    ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) e.target.classList.add('in'); }), { root: readP, threshold: .2 }) : null;
  $$('.jr-list li').forEach(li => reveal ? reveal.observe(li) : li.classList.add('in'));
  const walker = $('.jr-walker'), path = $('.jr-path');
  function walk() {                          // little Kimi walks down the path as you scroll
    const p = clamp((readP.scrollTop + readP.clientHeight * .45 - path.offsetTop) / path.offsetHeight, 0, 1);
    walker.style.transform = `translate(-50%, ${Math.round(p * Math.max(0, path.offsetHeight - 70))}px) rotate(${Math.sin(readP.scrollTop / 40) * 6}deg)`;
  }
  readP.addEventListener('scroll', walk, { passive: true });
  const startMenu = () => menu(J.title || '', (J.intro || '') + (touch ? ' ' + (J.touch || '') : innerWidth <= 900 ? ' ' + (J.keys || '') : ''), [
    { label: 'Start climbing', act: play },
    { label: 'Read my story', act: openRead },
    { label: 'Back to the room', href: '#top' }
  ]);
  const pauseMenu = () => menu('Paused', '', [
    { label: 'Keep climbing', act: closeMenu },
    { label: 'Read my story', act: openRead },
    { label: 'Start again', act: () => { reset(); closeMenu(); } },
    { label: 'Back to the room', href: '#top' }
  ]);
  const endMenu = () => menu(end.title || '', (end.text || '') + (skills.length ? ` Kimi found ${got} of ${skills.length} skills on the way up.` : ''), [
    { label: 'Download my resume', href: S.resume, blank: true },
    { label: 'Say hello', href: '#contact' },
    { label: 'Climb again', act: () => { reset(); closeMenu(); } }
  ]);

  /* ---------- Screen size ---------- */
  let cw = 0, ch = 0, dpr = 1, s = 1, viewW = 470, viewH = 800, cam = 0, camX = 0;
  let beside = false;   // wide screens: the story box sits beside the console instead of on the screen
  const camAt = () => ki.y - viewH * (beside ? .6 : .44);
  const camXAt = () => clamp(ki.x - viewW / 2, 0, W - viewW);
  const resize = () => {
    const r = stage.getBoundingClientRect();
    if (!r.width || !r.height) return;
    cw = r.width; ch = r.height; dpr = Math.min(2, devicePixelRatio || 1);
    cv.width = Math.round(cw * dpr); cv.height = Math.round(ch * dpr);
    viewW = Math.min(W, FEEL.view); s = cw / viewW; viewH = ch / s;
    if (!started) { cam = -viewH * .72; camX = camXAt(); }
    draw();
  };
  new ResizeObserver(resize).observe(stage);
  const wide = matchMedia('(min-width: 900px)');
  const place = () => { beside = wide.matches; (beside ? $('.con-side') : stage).append(talkBox); };
  place(); wide.addEventListener('change', place);

  /* ---------- Game rules ---------- */
  const over = p => Math.abs(ki.x - p.x) < p.w / 2 + HW * .6;
  const talk = (text, t = 2) => { say = { text, t }; };
  const land = p => {
    ki.y = p.y; ki.vy = 0; ki.on = p; ki.squash = .28;
    if (p.step && !seen.has(p.step)) {
      seen.add(p.step); showCard(p.step); blip('chapter');
      for (let i = 0; i < 10 && !reduce; i++) pops.push({ x: p.x + (rnd() - .5) * p.w, y: p.y, vx: (rnd() - .5) * 200, vy: -200 - rnd() * 250, t: .9, dot: fills[i % fills.length] });
    }
    if (p.step && p.y < check.y) check = p;
    if (p.final && !ended) finish();
  };
  const respawn = () => {
    ki.x = check.x; ki.y = check.y - 160; ki.vx = 0; ki.vy = 0; ki.on = null;
    cam = camAt(); camX = camXAt();
    talk(['oops!', 'whoa', 'again!', 'nearly...'][Math.floor(rnd() * 4)]); blip('oops');
  };
  const finish = () => {
    ended = true; blip('end'); talk('we made it!', 3);
    if (!reduce) for (let i = 0; i < 90; i++) confetti.push({ x: rnd() * W, y: cam - rnd() * 300, vy: 80 + rnd() * 160, vx: (rnd() - .5) * 80, r: rnd() * 6, c: fills[i % fills.length] });
    setTimeout(endMenu, 1200);
  };
  const reset = () => {
    Object.assign(ki, { x: W / 2, y: 0, vx: 0, vy: 0, on: ground, squash: 0, coyote: 0, buffer: 0 });
    check = ground; seen = new Set(); got = 0; ended = false; confetti = []; pops = [];
    stars.forEach(st => { st.got = false; st.x = st.x0; st.y = st.y0; });
    cam = camAt(); camX = camXAt(); showCount(); showCard(0); talk("let's climb!", 2.2);
  };
  function play() { if (!started || ended) { started = true; reset(); } closeMenu(); wake(); }

  const update = dt => {
    const dir = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
    if (dir) { ki.vx += dir * (ki.on ? 3000 : 2000) * dt; ki.face = dir; }
    else { const f = (ki.on ? 3200 : 700) * dt; ki.vx = Math.abs(ki.vx) <= f ? 0 : ki.vx - Math.sign(ki.vx) * f; }
    ki.vx = clamp(ki.vx, -FEEL.speed, FEEL.speed);

    plats.forEach(p => { if (p.moving) { const nx = p.base + Math.sin(time * 1.3 + p.ph) * p.amp; p.dx = nx - p.x; p.x = nx; } });
    if (ki.on && ki.on.moving) ki.x += ki.on.dx;

    ki.coyote = ki.on ? .1 : ki.coyote - dt;
    ki.buffer -= dt;
    if (ki.buffer > 0 && ki.coyote > 0 && !ended) {
      ki.vy = -FEEL.jump; ki.on = null; ki.coyote = 0; ki.buffer = 0; ki.squash = -.22; blip('jump');
    }
    ki.vy += FEEL.gravity * dt * (!keys.jump && ki.vy < 0 ? 2.2 : 1);   // let go early for a small hop
    ki.vy = Math.min(ki.vy, 1500);
    const prev = ki.y;
    ki.x = clamp(ki.x + ki.vx * dt, HW, W - HW);
    if (ki.on) {
      if (over(ki.on)) { ki.y = ki.on.y; ki.vy = 0; } else ki.on = null;
    }
    if (!ki.on) {
      ki.y += ki.vy * dt;
      if (ki.vy >= 0) for (const p of plats) if (prev <= p.y + 2 && ki.y >= p.y && over(p)) { land(p); break; }
    }
    ki.squash *= Math.pow(.0005, dt);

    stars.forEach(st => {
      if (st.got) return;
      const dx = ki.x - st.x, dy = ki.y - 40 - st.y, d = Math.hypot(dx, dy);
      if (d < 150) { const pull = Math.min(1, dt * 7); st.x += dx * pull; st.y += dy * pull; }   // stars float towards Kimi when close
      if (d > 46) return;
      st.got = true; got++; showCount(); blip('star');
      pops.push({ x: st.x, y: st.y, text: '+ ' + st.name, t: 1.6, vy: -60 });
    });

    const target = camAt();
    if (target < cam) cam += (target - cam) * Math.min(1, dt * (reduce ? 20 : 5));
    camX += (camXAt() - camX) * Math.min(1, dt * (reduce ? 20 : 6));
    if (ki.y - 90 > cam + viewH && !ended) respawn();

    bar.style.transform = `scaleY(${clamp(ki.y / topY, 0, 1)})`;
  };

  /* ---------- Drawing ---------- */
  const dot = document.createElement('canvas');
  dot.width = dot.height = 40;
  { const d = dot.getContext('2d'); d.fillStyle = 'rgba(255,255,255,.75)'; d.beginPath(); d.arc(20, 20, 4, 0, 7); d.fill(); }
  const dots = ctx.createPattern(dot, 'repeat');
  const mix = (a, b, t) => {
    const h = c => c.replace('#', '').match(/../g).map(v => parseInt(v, 16));
    const A = h(a), B = h(b);
    return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(',')})`;
  };
  const rr = (x, y, w, h, r) => { ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y, w, h, r) : ctx.rect(x, y, w, h); };
  const font = px => `700 ${px}px Gaegu, "Comic Sans MS", cursive`;

  const drawPlat = p => {
    ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.lineJoin = 'round';
    if (p.year) {                                   // the little flag with the date
      const fx = p.x - p.w / 2 + 20, fy = p.y - 58;
      ctx.font = font(20);
      const fw = ctx.measureText(p.year).width + 18;
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(fx, p.y); ctx.lineTo(fx, fy); ctx.stroke();
      rr(fx, fy, fw, 28, 6); ctx.fillStyle = seen.has(p.step) ? C.mango : C.white; ctx.fill(); ctx.stroke();
      ctx.fillStyle = C.ink; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(p.year, fx + 9, fy + 15);
      ctx.lineWidth = 5;
    }
    if (p.final) {                                  // a big flag on the top platform
      ctx.beginPath(); ctx.moveTo(p.x + 110, p.y); ctx.lineTo(p.x + 110, p.y - 120); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(p.x + 110, p.y - 120); ctx.lineTo(p.x + 180, p.y - 100); ctx.lineTo(p.x + 110, p.y - 80); ctx.closePath();
      ctx.fillStyle = C.sand; ctx.fill(); ctx.stroke();
    }
    rr(p.x - p.w / 2, p.y, p.w, p.h, p.h / 2);
    ctx.fillStyle = p.fill; ctx.fill(); ctx.stroke();
    if (p.tag) {
      ctx.fillStyle = C.ink; ctx.font = font(p.final ? 26 : 23); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(p.tag, p.x, p.y + p.h / 2 + 2);
    }
  };

  const drawStar = st => {
    const b = Math.sin(time * 3 + st.x) * 5;
    ctx.save(); ctx.translate(st.x, st.y + b); ctx.rotate(Math.sin(time * 2 + st.y) * .15);
    ctx.beginPath();
    for (let i = 0; i < 10; i++) { const r = i % 2 ? 8 : 19, a = -Math.PI / 2 + i * Math.PI / 5; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
    ctx.closePath(); ctx.fillStyle = C.mango; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.restore();
  };

  const drawCloud = c => {
    const cy = c.y + cam * .35;
    ctx.save(); ctx.translate(c.x, cy); ctx.scale(c.s, c.s); ctx.globalAlpha = .45;
    const puffs = [[0, 0, 34], [38, -14, 40], [80, 0, 32], [40, 14, 30]];
    ctx.fillStyle = C.ink; puffs.forEach(([a, b, r]) => { ctx.beginPath(); ctx.arc(a, b, r + 4, 0, 7); ctx.fill(); });
    ctx.fillStyle = '#fff'; puffs.forEach(([a, b, r]) => { ctx.beginPath(); ctx.arc(a, b, r, 0, 7); ctx.fill(); });
    ctx.restore();
  };

  const drawBeach = () => {
    const L = -10, R = W + 10;
    ctx.fillStyle = C.cobalt; ctx.fillRect(L, 40, R - L, viewH);
    ctx.beginPath(); ctx.moveTo(L, 46);
    for (let xx = L; xx <= R; xx += 40) ctx.quadraticCurveTo(xx + 10, 36 + Math.sin(time * 2 + xx * .05) * 6, xx + 20, 46);
    ctx.lineTo(R, 46); ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 4; ctx.stroke();
    // the beach Kimi starts on
    ctx.beginPath(); ctx.moveTo(W / 2 - 260, 44); ctx.quadraticCurveTo(W / 2 - 230, -4, W / 2 - 140, 0); ctx.lineTo(W / 2 + 140, 0);
    ctx.quadraticCurveTo(W / 2 + 230, -4, W / 2 + 260, 44); ctx.closePath();
    ctx.fillStyle = C.sand; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke();
    // a palm tree, for Indonesia
    ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(W / 2 - 170, 6); ctx.quadraticCurveTo(W / 2 - 160, -60, W / 2 - 185, -120); ctx.stroke();
    ctx.fillStyle = C.kimi; ctx.lineWidth = 4;
    [[-1, -.2], [1, -.3], [-.6, .5], [.7, .45]].forEach(([dx, dy]) => {
      ctx.beginPath(); ctx.moveTo(W / 2 - 185, -120);
      ctx.quadraticCurveTo(W / 2 - 185 + dx * 40, -150 + dy * 30, W / 2 - 185 + dx * 75, -112 + dy * 40);
      ctx.quadraticCurveTo(W / 2 - 185 + dx * 40, -122 + dy * 20, W / 2 - 185, -120); ctx.fill(); ctx.stroke();
    });
  };

  const drawKimi = () => {
    const kw = 84, kh = 96;
    const air = ki.on ? 0 : clamp(-ki.vy / 4000, -.08, .12);
    const sq = ki.squash + (ki.on ? Math.sin(time * 4) * .015 : -air);
    ctx.save(); ctx.translate(ki.x, ki.y);
    if (ki.on) { ctx.fillStyle = 'rgba(27,43,58,.12)'; ctx.beginPath(); ctx.ellipse(0, 2, 28, 6, 0, 0, 7); ctx.fill(); }
    ctx.scale(-ki.face * (1 + sq), 1 - sq);         // her drawing faces left, so flip it to face the way Kimi runs
    if (imgOk) ctx.drawImage(sprite, -kw / 2, -kh, kw, kh);
    else { ctx.fillStyle = C.kimi; ctx.strokeStyle = C.ink; ctx.lineWidth = 5; rr(-kw / 2 + 6, -kh, kw - 12, kh, 26); ctx.fill(); ctx.stroke(); }
    ctx.restore();
    if (say && say.t > 0) {
      ctx.font = font(26); const tw = ctx.measureText(say.text).width + 28, bx = clamp(ki.x - tw / 2, 4, W - tw - 4), by = ki.y - kh - 52;
      rr(bx, by, tw, 40, 16); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = C.ink; ctx.stroke();
      ctx.fillStyle = C.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(say.text, bx + tw / 2, by + 21);
    }
  };

  function draw() {
    if (!cw) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const high = clamp(cam / (topY - viewH * .5), 0, 1);
    ctx.fillStyle = mix(C.paper, '#FCEBC9', high * high); ctx.fillRect(0, 0, cw, ch);
    ctx.save(); ctx.translate(0, ((-cam * s * .5) % 40 + 40) % 40 - 40); ctx.fillStyle = dots; ctx.fillRect(0, 0, cw, ch + 80); ctx.restore();

    ctx.setTransform(dpr * s, 0, 0, dpr * s, -dpr * camX * s, -dpr * cam * s);
    const vis = o => o.y > cam - 200 && o.y < cam + viewH + 200;
    clouds.forEach(c => { const cy = c.y + cam * .35; if (cy > cam - 150 && cy < cam + viewH + 150) drawCloud(c); });
    if (cam + viewH > -10) drawBeach();
    plats.forEach(p => { if (!p.ground && vis(p)) drawPlat(p); });
    stars.forEach(st => { if (!st.got && vis(st)) drawStar(st); });
    drawKimi();
    pops.forEach(p => {
      if (p.text) {
        ctx.globalAlpha = clamp(p.t, 0, 1); ctx.font = font(28); ctx.textAlign = 'center'; ctx.lineWidth = 6; ctx.strokeStyle = '#fff';
        const px = clamp(p.x, 130, W - 130);
        ctx.strokeText(p.text, px, p.y); ctx.fillStyle = C.ink; ctx.fillText(p.text, px, p.y); ctx.globalAlpha = 1;
      } else { ctx.fillStyle = p.dot; ctx.strokeStyle = C.ink; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(p.x, p.y, 7, 0, 7); ctx.fill(); ctx.stroke(); }
    });
    confetti.forEach(c => { ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(c.r); ctx.fillStyle = c.c; ctx.fillRect(-6, -4, 12, 8); ctx.restore(); });
  }

  const tick = dt => {
    time += dt;
    if (say) say.t -= dt;
    typeOn(dt);
    if (shrinkAt && time > shrinkAt && started && !paused && !beside) { shrinkAt = 0; grow(false); }
    pops = pops.filter(p => (p.t -= dt) > 0);
    pops.forEach(p => { if (p.text) p.y += p.vy * dt; else { p.vy += 900 * dt; p.x += p.vx * dt; p.y += p.vy * dt; } });
    confetti = confetti.filter(c => c.y < cam + viewH + 40);
    confetti.forEach(c => { c.y += c.vy * dt; c.x += c.vx * dt; c.r += dt * 4; });
  };

  /* ---------- Loop: only runs while the game is on screen ---------- */
  let raf = 0, last = 0;
  const active = () => document.body.dataset.view === 'journey' && !document.hidden;
  const frame = t => {
    raf = 0;
    if (!active()) return;
    const dt = Math.min(1 / 30, (t - last) / 1000 || 0); last = t;
    if (started && !paused && readP.hidden) update(dt);
    tick(dt); draw();
    raf = requestAnimationFrame(frame);
  };
  function wake() { if (!raf && active()) { resize(); last = performance.now(); raf = requestAnimationFrame(frame); } }
  let wasOn = document.body.dataset.view === 'journey';
  new MutationObserver(() => {
    const on = document.body.dataset.view === 'journey';
    if (on && !wasOn) { if (!started) startMenu(); else if (!ended) pauseMenu(); }
    wasOn = on; wake();
  }).observe(document.body, { attributes: true, attributeFilter: ['data-view'] });
  document.addEventListener('visibilitychange', wake);
  if (document.fonts) document.fonts.load(font(20)).then(draw, () => {});

  /* ---------- Controls: the keyboard and the console's own buttons ---------- */
  const press = (k, down) => {
    if (!menuEl.hidden) {                         // in a menu: the cross moves, A chooses, B goes back
      if (!down) return;
      if (k === 'up') pick(sel - 1); else if (k === 'down') pick(sel + 1);
      else if (k === 'a') choose();
      else if ((k === 'b' || k === 'start') && started && !ended) closeMenu();
      else if (k === 'select') toggleSound();
      return;
    }
    if (k === 'start' || k === 'b') { if (down) pauseMenu(); return; }
    if (k === 'select') { if (down) toggleSound(); return; }
    if (k === 'down') return;
    const key = k === 'up' || k === 'a' ? 'jump' : k;
    if (key === 'jump' && down && !keys.jump) ki.buffer = .14;
    keys[key] = down;
  };
  const map = { ArrowLeft: 'left', a: 'left', A: 'left', ArrowRight: 'right', d: 'right', D: 'right', ArrowUp: 'up', w: 'up', W: 'up',
    ArrowDown: 'down', s: 'down', S: 'down', ' ': 'a', m: 'start', M: 'start', p: 'start', P: 'start' };
  addEventListener('keydown', e => {
    const k = map[e.key];
    if (!k || !active() || !readP.hidden) return;
    if (!menuEl.hidden && e.key === ' ') return;   // in a menu, Space and Enter press the highlighted button
    e.preventDefault(); if (!e.repeat) press(k, true);
  });
  addEventListener('keyup', e => { const k = map[e.key]; if (k && active()) press(k, false); });
  addEventListener('blur', () => { keys.left = keys.right = keys.jump = false; });
  $$('.jr-key').forEach(b => {
    const k = b.dataset.key;
    const up = () => { if (b.classList.contains('on')) { b.classList.remove('on'); press(k, false); } };
    b.addEventListener('pointerdown', e => { e.preventDefault(); b.setPointerCapture(e.pointerId); b.classList.add('on'); press(k, true); });
    b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); b.addEventListener('lostpointercapture', up);
    b.addEventListener('contextmenu', e => e.preventDefault());
  });
  $$('.jr-toplay').forEach(b => b.addEventListener('click', () => { readP.hidden = true; if (started && !ended) pauseMenu(); else startMenu(); }));

  startMenu();
  wake();
  if (/[?&]debug/.test(location.search)) window.__climb = { ki, plats, stars, keys, press, get cam() { return cam; }, step: dt => { update(dt); tick(dt); draw(); } };   // for testing only
})();
