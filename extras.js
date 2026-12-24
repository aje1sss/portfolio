/* Extra touches in Kimi's room (added Dec 2026). Words live in content.js (kimi.point, kimi.clock).
   1. Kimi turns to look at whatever you point at, hops, and says something about it
   2. The wall clock shows the time in Singapore
   3. The little lamp on the shelf switches the room to night
   4. On phones, the designs swipe one at a time, with dots underneath
   5. The window shows the real sky and weather in Singapore
   6. Pet Kimi (hearts), click her lots (dizzy), leave her alone (she naps), type "kimi" (she dances)
   7. The hidden star hunt
   8. Copying the email posts a little letter into a postbox
   To remove one: delete its block below (each starts with a ---------- line). */
(function () {
  const S = window.SITE || {}, K = S.kimi || {}, P = K.point || {}, G = window.gsap;
  const $ = (q, el = document) => el.querySelector(q);
  const $$ = (q, el = document) => [...el.querySelectorAll(q)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(pointer: fine)').matches;
  const scene = $('.scene'); if (!scene) return;
  const kimi = $('.kimi'), clock = $('.clock'), lamp = $('.lamp'), win = $('.window');
  const pick = a => Array.isArray(a) ? a[Math.floor(Math.random() * a.length)] : a;
  const sfx = n => window.sfx && window.sfx(n);
  const say = t => { if (t && window.kimiSay) window.kimiSay(t); };
  let night = false;

  /* ---------- 2. Clock: the time in Singapore ---------- */
  const sgTime = () => {
    const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Singapore', hour: 'numeric', minute: 'numeric', hour12: false }).formatToParts(new Date());
    const get = type => +(parts.find(p => p.type === type) || {}).value || 0;
    return { h: get('hour') % 24, m: get('minute') };
  };
  const setClock = () => {
    if (!clock) return;
    const { h, m } = sgTime();
    $('.clock-h', clock).setAttribute('transform', `rotate(${(h % 12) * 30 + m / 2} 1040 150)`);
    $('.clock-m', clock).setAttribute('transform', `rotate(${m * 6} 1040 150)`);
  };
  const timeLine = () => {
    const { h, m } = sgTime();
    const t = `${h % 12 || 12}:${String(m).padStart(2, '0')}${h < 12 ? 'am' : 'pm'}`;
    return (h < 6 ? (K.clockLate || "{time} here... angel's asleep") : (K.clock || "it's {time} in singapore")).replace('{time}', t);
  };
  setClock(); setInterval(setClock, 20000);

  /* ---------- 1. Kimi turns to look at what you point at ---------- */
  const art = () => kimi.classList.contains('has-img') ? $('.kimi-img', kimi) : $('.kimi-doodle', kimi);
  // Kimi's picture sits inside two extra layers, so each kind of movement has its own layer and they never drift:
  // flip layer = turning left/right, spin layer = spinning and dancing, the picture itself = hops, squashes and naps.
  const NS = 'http://www.w3.org/2000/svg';
  const layer = (el, cls) => { const g = document.createElementNS(NS, 'g'); g.setAttribute('class', cls); el.parentNode.insertBefore(g, el); g.appendChild(el); return g; };
  if (kimi) [$('.kimi-img', kimi), $('.kimi-doodle', kimi)].filter(Boolean).forEach(el => layer(layer(el, 'k-spin'), 'k-flip'));
  const flipL = () => art().closest('.k-flip'), spinL = () => art().closest('.k-spin');
  if (G) { $$('.k-flip', kimi).forEach(g => G.set(g, { transformOrigin: '50% 100%' })); $$('.k-spin', kimi).forEach(g => G.set(g, { transformOrigin: '50% 62%' })); }
  let facing = 1, backTimer;                              // 1 = facing left (as drawn), -1 = facing right
  const face = dir => {
    if (dir === facing) return; facing = dir;
    if (G && !reduce) G.to(flipL(), { scaleX: dir, duration: .25, ease: 'power2.out' });
    else if (G) G.set(flipL(), { scaleX: dir });
  };
  const hop = () => { if (G && !reduce) G.fromTo(art(), { y: 0 }, { y: -18, transformOrigin: '50% 100%', duration: .15, yoyo: true, repeat: 1, ease: 'power2.out', overwrite: 'auto' }); };
  const lookAt = (el, line) => {
    if (!kimi || kimi.dataset.dragged || document.body.classList.contains('grabbing')) return;
    const a = el.getBoundingClientRect(), k = art().getBoundingClientRect();
    if (!k.width) return;
    face(a.left + a.width / 2 > k.left + k.width / 2 ? -1 : 1);
    hop(); say(line);
    clearTimeout(backTimer); backTimer = setTimeout(() => face(1), 4000);
  };
  const lineFor = el => {
    const key = el.dataset.label;
    if (key === 'clock') return timeLine();
    if (key === 'window') return windowLine();
    if (key === 'lamp') return night ? '' : P.lamp;
    return P[key];
  };
  [...$$('.obj', scene), clock, lamp, win].filter(Boolean).forEach(el => {
    if (fine) el.addEventListener('pointerenter', () => lookAt(el, lineFor(el)));
    el.addEventListener('focus', () => lookAt(el, lineFor(el)));
  });
  if (clock) {
    clock.addEventListener('click', () => lookAt(clock, timeLine()));
    clock.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); lookAt(clock, timeLine()); } });
  }

  /* ---------- 3. Lamp: night mode ---------- */
  if (lamp) {
    const theme = $('meta[name="theme-color"]');
    const toggle = () => {
      night = !night;
      document.body.classList.toggle('night', night);
      lamp.setAttribute('aria-pressed', night);
      lamp.setAttribute('aria-label', night ? 'Lamp: switch the room back to day' : 'Lamp: switch the room to night');
      if (theme) theme.content = night ? '#22304D' : '#EAF5F6';
      if (G && !reduce) G.fromTo($('.lamp-pull', lamp), { y: 0 }, { y: 8, duration: .12, yoyo: true, repeat: 1 });
      lookAt(lamp, night ? (P.night || 'goodnight!') : (P.day || 'good morning!'));
    };
    lamp.addEventListener('click', toggle);
    lamp.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } });
  }

  /* ---------- 4. Designs on phones: swipe one at a time, dots underneath ---------- */
  const strip = $('.art-strip'), dots = $('.art-dots'), hint = $('.art-hint');
  if (strip && dots) {
    const pieces = $$('.art-piece', strip);
    dots.innerHTML = pieces.map((p, i) => `<button type="button" aria-label="Design ${i + 1} of ${pieces.length}"></button>`).join('');
    const btns = $$('button', dots);
    const mark = i => btns.forEach((b, k) => { b.classList.toggle('on', k === i); b.setAttribute('aria-current', k === i ? 'true' : 'false'); });
    mark(0);
    btns.forEach((b, i) => b.addEventListener('click', () => {
      const sr = strip.getBoundingClientRect(), pr = pieces[i].getBoundingClientRect();
      strip.scrollTo({ left: strip.scrollLeft + pr.left - sr.left - (sr.width - pr.width) / 2, behavior: reduce ? 'auto' : 'smooth' });
    }));
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) mark(pieces.indexOf(e.target)); }), { root: strip, threshold: .6 });
      pieces.forEach(p => io.observe(p));
    }
    strip.addEventListener('scroll', () => { if (hint) hint.classList.add('gone'); }, { passive: true, once: true });
  }

  /* ---------- 5. Window: the real sky in Singapore ---------- */
  let weather = null;   // filled in from Open-Meteo (free, no sign-up)
  function skyPhase() {
    const { h, m } = sgTime(), t = h + m / 60;
    return t < 5.75 || t >= 19.75 ? 'night' : t < 7.5 ? 'dawn' : t < 18.5 ? 'day' : 'dusk';
  }
  const SKY = { night: ['#1B2B4F', '#3B4F7E'], dawn: ['#F6A98F', '#FFE3B0'], day: ['#6FC0E6', '#D4F1FA'], dusk: ['#6B5B9A', '#F4A070'] };
  function paintSky() {
    if (!win) return;
    const ph = skyPhase(), c = SKY[ph];
    $('.sky-top', scene).setAttribute('stop-color', c[0]); $('.sky-bot', scene).setAttribute('stop-color', c[1]);
    win.classList.remove('is-night', 'is-dawn', 'is-day', 'is-dusk'); win.classList.add('is-' + ph);
    const sun = $('.win-sun', win);   // the sun rises on the left and sets on the right
    if (ph === 'dawn') { sun.setAttribute('cx', 528); sun.setAttribute('cy', 250); }
    else if (ph === 'dusk') { sun.setAttribute('cx', 596); sun.setAttribute('cy', 252); }
    else { sun.setAttribute('cx', 592); sun.setAttribute('cy', 212); }
    if (weather) {
      const c2 = weather.code;
      win.classList.toggle('is-cloud', c2 >= 2);
      win.classList.toggle('is-rain', (c2 >= 51 && c2 <= 67) || (c2 >= 80 && c2 <= 82) || c2 >= 95);
      win.classList.toggle('is-storm', c2 >= 95);
    }
  }
  function skyWord() {
    if (!weather) return skyPhase() === 'night' ? 'starry' : 'lovely';
    const c = weather.code, night = skyPhase() === 'night';
    if (c >= 95) return 'stormy';
    if ((c >= 51 && c <= 67) || (c >= 80 && c <= 82)) return 'rainy';
    if (c === 45 || c === 48) return 'hazy';
    if (c >= 2) return 'cloudy';
    return night ? 'clear' : 'sunny';
  }
  function windowLine() {
    const temp = weather ? Math.round(weather.temp) + '°C' : 'warm';
    return (K.window || '{temp} and {sky} in singapore').replace('{temp}', temp).replace('{sky}', skyWord());
  }
  if (win) {
    paintSky(); setInterval(paintSky, 60000);
    fetch('https://api.open-meteo.com/v1/forecast?latitude=1.29&longitude=103.85&current=temperature_2m,weather_code&timezone=Asia%2FSingapore')
      .then(r => r.json()).then(d => { if (d && d.current) { weather = { temp: d.current.temperature_2m, code: d.current.weather_code }; paintSky(); } }).catch(() => {});
    const peek = () => {
      if (G && !reduce) {   // curtains swish
        G.fromTo($('.cur-l', win), { scaleX: 1 }, { scaleX: .55, duration: .3, yoyo: true, repeat: 1, ease: 'power2.inOut', transformOrigin: '0% 50%' });
        G.fromTo($('.cur-r', win), { scaleX: 1 }, { scaleX: .55, duration: .3, yoyo: true, repeat: 1, ease: 'power2.inOut', transformOrigin: '100% 50%' });
      }
      if (skyPhase() === 'night') {
        if (G && !reduce) G.fromTo($('.win-shoot', win), { opacity: 1, x: -10, y: -6 }, { x: 70, y: 30, opacity: 0, duration: .9, ease: 'power1.in' });
        sfx('wish'); lookAt(win, K.windowWish || 'make a wish!');
      } else {
        if (G && !reduce) G.fromTo($('.win-bird', win), { opacity: 1, x: 0, y: 0 }, { x: 160, y: -30, duration: 1.6, ease: 'none', onComplete: () => G.set($('.win-bird', win), { opacity: 0 }) });
        sfx('tweet'); lookAt(win, K.windowBird || 'tweet tweet!');
      }
      const r = win.getBoundingClientRect(); if (window.burst) window.burst(r.left + r.width / 2, r.top + r.height / 2, 8, ['✦', '★'], 70);
    };
    win.addEventListener('click', peek);
    win.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); peek(); } });
  }

  /* ---------- 6. Kimi: pet her, make her dizzy, let her nap, make her dance ---------- */
  const floatUp = (x, y, ch, cls, dx = 0) => {
    if (!G || reduce) return;
    const b = document.createElement('span'); b.className = 'fx-bit ' + (cls || ''); b.textContent = ch;
    Object.assign(b.style, { left: x + 'px', top: y + 'px' }); document.body.appendChild(b);
    G.fromTo(b, { y: 0, x: 0, scale: .4, opacity: 1 }, { y: -90 - Math.random() * 40, x: dx + (Math.random() - .5) * 40, scale: 1.2, duration: 1.3, ease: 'power1.out' });
    G.to(b, { opacity: 0, duration: .4, delay: .9, onComplete: () => b.remove() });
  };
  const head = () => { const r = art().getBoundingClientRect(); return { x: r.left + r.width * (facing === 1 ? .32 : .68), y: r.top + r.height * .18 }; };
  if (kimi) {
    // Petting: stroke Kimi with the mouse
    let petDist = 0, petHearts = 0, lastX = null, lastY = null, petCool = 0;
    kimi.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse' || e.buttons || asleep) { lastX = null; return; }
      if (lastX !== null) petDist += Math.hypot(e.clientX - lastX, e.clientY - lastY);
      lastX = e.clientX; lastY = e.clientY;
      if (petDist > 80) {
        petDist = 0; petHearts++; floatUp(e.clientX, e.clientY - 10, '♥', 'fx-heart'); sfx('heart');
        if (petHearts >= 6 && Date.now() > petCool) {
          petHearts = 0; petCool = Date.now() + 4000; say(pick(K.pet));
          if (G && !reduce) G.fromTo(art(), { scaleY: 1 }, { scaleY: .9, duration: .15, yoyo: true, repeat: 3, ease: 'sine.inOut', transformOrigin: '50% 100%' });
        }
      }
    });
    kimi.addEventListener('pointerleave', () => { lastX = null; });

    // Clicks: hearts on every tap, dizzy after lots of quick clicks
    let clicks = [];
    kimi.addEventListener('click', e => {
      if (kimi.dataset.dragged) return;
      for (let i = 0; i < 3; i++) setTimeout(() => floatUp(e.clientX, e.clientY, '♥', 'fx-heart', (i - 1) * 30), i * 90);
      const now = Date.now(); clicks = clicks.filter(t => now - t < 2000); clicks.push(now);
      if (clicks.length >= 5) { clicks = []; dizzy(); }
    });
    function dizzy() {
      sfx('dizzy');
      setTimeout(() => say(K.dizzy || 'so dizzy @_@'), 30);
      if (!G || reduce) return;
      G.timeline().to(spinL(), { rotation: 720, duration: 1, ease: 'power2.inOut' })
        .to(spinL(), { rotation: 8, duration: .25, ease: 'sine.inOut', yoyo: true, repeat: 5 })
        .to(spinL(), { rotation: 0, duration: .3 });
      const h = head(); for (let i = 0; i < 6; i++) setTimeout(() => floatUp(h.x + (Math.random() - .5) * 80, h.y, i % 2 ? '✦' : '@', 'fx-dizzy'), i * 150);
    }

    // Naps: no one touches anything for a while and Kimi falls asleep (sooner at night)
    var asleep = false; let idleT, zT, breath;
    const sleep = () => {
      if (asleep || document.body.dataset.view !== 'room' || document.hidden || kimi.dataset.dragged) return;
      asleep = true; kimi.classList.add('asleep'); sfx('yawn');
      if (G && !reduce) breath = G.to(art(), { scaleY: .95, duration: 1.4, yoyo: true, repeat: -1, ease: 'sine.inOut', transformOrigin: '50% 100%' });
      const z = () => {
        if (document.body.dataset.view !== 'room') { stopNap(); return; }   // left the room: stop quietly
        const h = head(); floatUp(h.x, h.y, 'z', 'fx-z', facing === 1 ? -30 : 30);
      };
      z(); zT = setInterval(z, 900);
    };
    const wake = () => {
      clearTimeout(idleT); idleT = setTimeout(sleep, document.body.classList.contains('night') ? 9000 : 22000);
      if (!asleep) return;
      stopNap(); hop(); say(pick(K.wake));
    };
    function stopNap() {
      asleep = false; kimi.classList.remove('asleep'); clearInterval(zT);
      if (breath) { breath.kill(); breath = null; G.to(art(), { scaleY: 1, duration: .2, transformOrigin: '50% 100%' }); }
    }
    ['pointermove', 'pointerdown', 'keydown', 'wheel', 'touchstart', 'scroll'].forEach(ev => addEventListener(ev, wake, { passive: true }));
    wake();

    // Dance: type k-i-m-i anywhere
    document.addEventListener('kimi-dance', () => {
      sfx('win');
      if (document.body.dataset.view !== 'room') { if (window.confetti) window.confetti(60, innerWidth / 2, innerHeight * .7); if (window.miniTip) window.miniTip(K.dance); return; }
      say(K.dance || '♪ kimi kimi ♪');
      const h = head(); for (let i = 0; i < 8; i++) setTimeout(() => floatUp(h.x + (Math.random() - .5) * 140, h.y + 40, i % 2 ? '♪' : '♫', 'fx-note'), i * 180);
      if (!G || reduce) return;
      const tl = G.timeline();
      for (let i = 0; i < 6; i++) tl.to(spinL(), { rotation: i % 2 ? 12 : -12, y: -26, duration: .16, ease: 'power2.out' }).to(spinL(), { y: 0, duration: .16, ease: 'power2.in' });
      tl.to(spinL(), { rotation: 0, duration: .2 });
    });
  }

  /* ---------- 7. The hidden star hunt ---------- */
  const ST = S.stars || {}, starEls = $$('[data-star]'), counter = $('.star-count'), winBox = $('.star-win');
  let found = [];
  try { found = JSON.parse(localStorage.getItem('stars') || '[]'); } catch (e) {}
  const saveStars = () => { try { localStorage.setItem('stars', JSON.stringify(found)); } catch (e) {} };
  const showCount = bounce => {
    if (!counter) return;
    counter.querySelector('b').textContent = found.length;
    counter.classList.toggle('show', found.length > 0);
    counter.classList.toggle('done', found.length >= 5);
    if (bounce && G && !reduce) G.fromTo(counter, { scale: 1.6, rotation: -10 }, { scale: 1, rotation: 0, duration: .7, ease: 'elastic.out(1, .4)' });
  };
  const tell = t => { if (document.body.dataset.view === 'room') say(t); else if (window.miniTip) window.miniTip(t); };
  const celebrate = () => {
    sfx('win'); if (window.confetti) { window.confetti(120); setTimeout(() => window.confetti(80), 900); }
    if (!winBox) return;
    winBox.hidden = false;
    if (G && !reduce) {
      G.fromTo($('.star-card', winBox), { scale: .4, rotation: -8, opacity: 0 }, { scale: 1, rotation: 0, opacity: 1, duration: .8, ease: 'elastic.out(1, .5)' });
      G.fromTo($('.star-kimi', winBox), { rotation: -12 }, { rotation: 12, y: -10, duration: .3, yoyo: true, repeat: 9, ease: 'sine.inOut' });
    }
    $('.star-close', winBox).focus();
  };
  const closeWin = () => { if (winBox) winBox.hidden = true; };
  const findStar = el => {
    const n = +el.dataset.star, r = el.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    if (found.includes(n)) { tell(ST.again || 'already found!'); return; }
    found.push(n); saveStars(); sfx('star');
    if (window.burst) { window.burst(x, y, 16, ['★', '✦', '♥'], 110); }
    if (G && !reduce) G.to(el, { scale: 2.2, rotation: 200, opacity: 0, duration: .55, ease: 'back.in(2)', transformOrigin: '50% 50%', onComplete: () => el.classList.add('found') });
    else el.classList.add('found');
    showCount(true);
    tell((ST.found || '{n} of 5 stars found!').replace('{n}', found.length));
    if (found.length >= 5) setTimeout(celebrate, 700);
  };
  starEls.forEach(el => {
    if (found.includes(+el.dataset.star)) el.classList.add('found');
    el.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); findStar(el); });
    el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); findStar(el); } });
  });
  showCount(false);
  if (counter) counter.addEventListener('click', () => {
    if (found.length >= 5) { celebrate(); return; }
    const next = [1, 2, 3, 4, 5].find(n => !found.includes(n));
    tell((ST.hints || {})[next] || 'keep looking!');
  });
  if (winBox) {
    $('.star-close', winBox).addEventListener('click', closeWin);
    $('.star-hi', winBox).addEventListener('click', closeWin);
    winBox.addEventListener('click', e => { if (e.target === winBox) closeWin(); });
    addEventListener('keydown', e => { if (e.key === 'Escape' && !winBox.hidden) closeWin(); });
    $('.star-reset', winBox).addEventListener('click', () => {
      found = []; saveStars(); starEls.forEach(el => { el.classList.remove('found'); if (G) G.set(el, { clearProps: 'all' }); }); showCount(false); closeWin();
    });
  }

  /* ---------- 8. Copying the email posts a letter into a little postbox ---------- */
  document.addEventListener('mail-copied', () => {
    const mail = $('.contact-mail'); if (!mail || !G || reduce) return;
    const r = mail.getBoundingClientRect();
    const box = document.createElement('div'); box.className = 'fly-postbox';
    box.innerHTML = '<svg viewBox="0 0 80 110"><rect x="34" y="60" width="12" height="50" fill="#A0683C" stroke="#1B2B3A" stroke-width="4"/><path d="M8 62 V34 a32 26 0 0 1 64 0 V62Z" fill="#E0475B" stroke="#1B2B3A" stroke-width="5" stroke-linejoin="round"/><rect x="20" y="36" width="40" height="7" rx="3" fill="#1B2B3A"/><g class="pb-flag"><path d="M72 30 h4 v-22 h-14 v10 h10" fill="#F2C46B" stroke="#1B2B3A" stroke-width="3" stroke-linejoin="round"/></g></svg>';
    const env = document.createElement('div'); env.className = 'fly-env';
    env.innerHTML = '<svg viewBox="0 0 50 34"><rect x="2" y="2" width="46" height="30" rx="4" fill="#FFFDF8" stroke="#1B2B3A" stroke-width="3"/><path d="M3 4 L25 20 L47 4" fill="none" stroke="#1B2B3A" stroke-width="3"/><path d="M25 15 c-3 -4 -8 0 0 5 c8 -5 3 -9 0 -5z" fill="#E0475B"/></svg>';
    document.body.append(box, env);
    const bx = Math.min(innerWidth - 100, r.right + 50), by = Math.max(20, r.top - 80);
    Object.assign(box.style, { left: bx + 'px', top: by + 'px' });
    Object.assign(env.style, { left: (r.left + r.width / 2 - 25) + 'px', top: (r.top - 10) + 'px' });
    const dx = bx + 15 - (r.left + r.width / 2 - 25), dy = by + 38 - (r.top - 10);
    sfx('mail');
    G.timeline()
      .from(box, { scale: 0, rotation: -20, duration: .5, ease: 'back.out(2)', transformOrigin: '50% 100%' })
      .to(env, { x: dx * .5, y: dy - 90, rotation: 20, duration: .4, ease: 'power2.out' }, .1)
      .to(env, { x: dx, y: dy, rotation: 0, scale: .45, duration: .35, ease: 'power2.in' })
      .to(env, { opacity: 0, duration: .1 })
      .fromTo(box.querySelector('.pb-flag'), { rotation: 90 }, { rotation: 0, duration: .5, ease: 'elastic.out(1, .4)', transformOrigin: '100% 100%' })
      .to(box, { scaleY: .9, duration: .1, yoyo: true, repeat: 1, transformOrigin: '50% 100%' }, '<')
      .add(() => { const q = box.getBoundingClientRect(); if (window.burst) window.burst(q.left + q.width / 2, q.top + 20, 10, ['♥', '✦'], 70); })
      .to(box, { y: 30, opacity: 0, duration: .4, delay: 1.2, onComplete: () => { box.remove(); env.remove(); } });
  });
})();
