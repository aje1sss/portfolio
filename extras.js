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
  if (kimi) [$('.kimi-img', kimi), $('.kimi-doodle', kimi)].filter(Boolean).forEach(el => layer(layer(layer(el, 'k-body'), 'k-spin'), 'k-flip'));
  const flipL = () => art().closest('.k-flip'), spinL = () => art().closest('.k-spin'), bodyL = () => art().closest('.k-body');
  if (G) $$('.k-body', kimi).forEach(g => G.set(g, { transformOrigin: '50% 100%' }));
  if (G) { $$('.k-flip', kimi).forEach(g => G.set(g, { transformOrigin: '50% 100%' })); $$('.k-spin', kimi).forEach(g => G.set(g, { transformOrigin: '50% 62%' })); }
  let facing = 1, backTimer, napNow = () => {};           // 1 = facing left (as drawn), -1 = facing right
  const sticker = id => window.sticker && window.sticker(id);
  const face = dir => {
    if (dir === facing) return; facing = dir;
    if (G && !reduce) G.to(flipL(), { scaleX: dir, duration: .25, ease: 'power2.out', overwrite: 'auto' });
    else if (G) G.set(flipL(), { scaleX: dir });
  };
  // safety net: if a turn or squash ever gets stuck halfway (Kimi looks gone, or squished), put her back to normal
  if (G && kimi) setInterval(() => {
    const L = [flipL(), spinL(), bodyL()].filter(Boolean);
    if (L.some(g => G.isTweening(g)) || kimi.classList.contains('dancing')) return;
    const f = flipL();
    if (f && Math.abs(Math.abs(G.getProperty(f, 'scaleX')) - 1) > .01) G.set(f, { scaleX: facing });
    const sp = spinL(); if (sp && G.getProperty(sp, 'rotation') % 360 !== 0) G.set(sp, { rotation: 0 });
    const bd = bodyL(); if (bd && !kimi.classList.contains('asleep') && (Math.abs(G.getProperty(bd, 'scaleY') - 1) > .2 || Math.abs(G.getProperty(bd, 'scaleX') - 1) > .2)) G.set(bd, { scaleX: 1, scaleY: 1 });
    [kimi, ...L, art()].forEach(el => { if (el && el.style.opacity === '0') el.style.opacity = ''; });
  }, 1500);
  // whenever you come back to (or leave) the room, Kimi is put straight back at her spot, facing forward, fully drawn
  if (G && kimi) {
    let keep = null;   // keeps her picture loaded in memory so the phone never has to fetch it again
    const holdPic = () => { const im = $('.kimi-img', kimi), h = im && im.getAttribute('href'); if (h && !keep) { keep = new Image(); keep.src = h; if (keep.decode) keep.decode().catch(() => {}); } };
    const resetKimi = () => {
      holdPic();
      if (kimi.dataset.dragged) return;
      G.killTweensOf(kimi); G.set(kimi, { x: 0, y: 0, rotation: 0 });
      const f = flipL(), sp = spinL(), bd = bodyL();
      if (f) { G.killTweensOf(f); G.set(f, { scaleX: 1 }); } facing = 1;
      if (sp) { G.killTweensOf(sp); G.set(sp, { rotation: 0, y: 0 }); }
      if (bd && !kimi.classList.contains('asleep')) { G.killTweensOf(bd); G.set(bd, { scaleX: 1, scaleY: 1, y: 0 }); }
      [kimi, f, sp, bd, art()].forEach(el => { if (el) { el.style.opacity = ''; el.style.visibility = ''; } });
      // nudge the picture so iPhone Safari redraws it right away
      const im = $('.kimi-img', kimi);
      if (im && kimi.classList.contains('has-img')) { im.setAttribute('x', '600.01'); setTimeout(() => im.setAttribute('x', '600'), 60); }
    };
    new MutationObserver(resetKimi).observe(document.body, { attributes: true, attributeFilter: ['data-view'] });
    addEventListener('pageshow', resetKimi);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) resetKimi(); });
    setTimeout(holdPic, 1500);
  }
  window.kimiFace = dir => { face(dir); clearTimeout(backTimer); backTimer = setTimeout(() => face(1), 5000); };
  const hop = () => { if (G && !reduce) G.fromTo(bodyL(), { y: 0 }, { y: -18, duration: .15, yoyo: true, repeat: 1, ease: 'power2.out', overwrite: 'auto' }); };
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
      if (night) sticker('night');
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
      sticker('peek');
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
          petHearts = 0; petCool = Date.now() + 4000; say(pick(K.pet)); sticker('pet');
          if (G && !reduce) G.fromTo(bodyL(), { scaleY: 1 }, { scaleY: .9, duration: .15, yoyo: true, repeat: 3, ease: 'sine.inOut' });
        }
      }
    });
    kimi.addEventListener('pointerleave', () => { lastX = null; });

    // Clicks: hearts on every tap, dizzy after lots of quick clicks
    let clicks = [];
    kimi.addEventListener('click', e => {
      if (kimi.dataset.dragged) return;
      for (let i = 0; i < 3; i++) setTimeout(() => floatUp(e.clientX, e.clientY, '♥', 'fx-heart', (i - 1) * 30), i * 90);
      if (!fine) sticker('pet');
      const now = Date.now(); clicks = clicks.filter(t => now - t < 2000); clicks.push(now);
      if (clicks.length >= 5) { clicks = []; dizzy(); }
    });
    function dizzy() {
      sfx('dizzy'); sticker('dizzy');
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
      asleep = true; kimi.classList.add('asleep'); sfx('yawn'); sticker('nap');
      if (G && !reduce) breath = G.to(bodyL(), { scaleY: .95, duration: 1.4, yoyo: true, repeat: -1, ease: 'sine.inOut' });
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
      if (breath) { breath.kill(); breath = null; G.to(bodyL(), { scaleY: 1, duration: .2 }); }
    }
    napNow = () => { clearTimeout(idleT); sleep(); };
    ['pointermove', 'pointerdown', 'keydown', 'wheel', 'touchstart', 'scroll'].forEach(ev => addEventListener(ev, wake, { passive: true }));
    wake();

    // Dance: type k-i-m-i anywhere
    document.addEventListener('kimi-dance', () => {
      sfx('win'); sticker('dance');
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
    document.dispatchEvent(new CustomEvent('stars-changed', { detail: { bounce } }));
  };
  // the sticker book shows how many stars you've found, and the next hint
  window.starInfo = () => { const next = [1, 2, 3, 4, 5].find(n => !found.includes(n)); return { n: found.length, hint: next ? ((ST.hints || {})[next] || 'keep looking!') : '' }; };
  const tell = t => { if (document.body.dataset.view === 'room') say(t); else if (window.miniTip) window.miniTip(t); };
  const celebrate = () => {
    sfx('win'); sticker('stars'); if (window.confetti) { window.confetti(120); setTimeout(() => window.confetti(80), 900); }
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
    sticker('letter');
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

  /* ---------- 9. Seasons: decorations and a hat on special dates (content.js "seasons") ---------- */
  const todayMD = () => {
    const d = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Singapore', month: '2-digit', day: '2-digit' }).formatToParts(new Date());
    const g = t => (d.find(x => x.type === t) || {}).value; return g('month') + '-' + g('day');
  };
  const md = todayMD();
  const season = (S.seasons || []).find(z => z.from && z.to && (z.from <= z.to ? md >= z.from && md <= z.to : md >= z.from || md <= z.to));
  if (season) {
    document.body.classList.add('season-' + season.name);
    if (season.name === 'christmas') {   // gentle snow over the room
      const hero = $('.hero'), snow = document.createElement('div'); snow.className = 'snow'; snow.setAttribute('aria-hidden', 'true');
      for (let i = 0; i < 18; i++) {
        const f = document.createElement('i'); f.textContent = i % 3 ? '•' : '❄';
        f.style.cssText = `left:${Math.random() * 100}%;animation-duration:${7 + Math.random() * 7}s;animation-delay:${-Math.random() * 14}s;font-size:${8 + Math.random() * 12}px;opacity:${.5 + Math.random() * .5}`;
        snow.appendChild(f);
      }
      if (hero) hero.prepend(snow);
    }
    if (season.name === 'newyear' && !sessionStorage.getItem('nyConfetti')) { sessionStorage.setItem('nyConfetti', 1); setTimeout(() => window.confetti && window.confetti(90), 1200); }
    if (season.name === 'birthday' && kimi) {   // balloons tied to Kimi
      const b = document.createElementNS(NS, 'g'); b.setAttribute('class', 'k-balloons'); b.setAttribute('aria-hidden', 'true');
      b.innerHTML = '<path d="M930 520 C920 440 900 380 880 300 M930 520 C940 430 960 360 975 290 M930 520 C930 450 925 390 930 250" fill="none" stroke="#1B2B3A" stroke-width="2.5"/>' +
        '<ellipse cx="880" cy="270" rx="30" ry="36" fill="#F6A5B8" stroke="#1B2B3A" stroke-width="4"/><ellipse cx="978" cy="262" rx="28" ry="34" fill="#9FD3E6" stroke="#1B2B3A" stroke-width="4"/><ellipse cx="930" cy="218" rx="30" ry="36" fill="#F2C46B" stroke="#1B2B3A" stroke-width="4"/>';
      kimi.insertBefore(b, kimi.firstChild);
    }
    if (season.line) setTimeout(() => { if (document.body.dataset.view === 'room') say(season.line); }, 2600);
  }

  /* ---------- 10. Hats: the hat rack cycles through hats; seasons can give a hat too ---------- */
  const F = S.fun || {};
  const HATS = {
    beret:  '<ellipse cx="0" cy="-14" rx="62" ry="20" fill="#E0475B" stroke="#1B2B3A" stroke-width="5"/><path d="M0 -32 q4 -16 12 -12" fill="none" stroke="#1B2B3A" stroke-width="5" stroke-linecap="round"/>',
    chef:   '<path d="M-36 2 V-30 h72 V2 Z" fill="#FFFDF8" stroke="#1B2B3A" stroke-width="5" stroke-linejoin="round"/><path d="M-42 -28 c-22 -8 -14 -46 10 -38 c4 -30 50 -30 54 -2 c24 -8 32 30 10 40 Z" fill="#FFFDF8" stroke="#1B2B3A" stroke-width="5" stroke-linejoin="round"/>',
    grad:   '<path d="M-34 -30 V-6 q34 14 68 0 V-30" fill="#1B2B3A"/><path d="M0 -60 L74 -38 L0 -16 L-74 -38 Z" fill="#1B2B3A" stroke="#1B2B3A" stroke-width="4" stroke-linejoin="round"/><path d="M0 -38 L54 -30 V-2" fill="none" stroke="#F2C46B" stroke-width="4"/><circle cx="54" cy="2" r="6" fill="#F2C46B"/>',
    bucket: '<ellipse cx="0" cy="-4" rx="68" ry="13" fill="#CDE6E4" stroke="#1B2B3A" stroke-width="5"/><path d="M-40 -6 Q-36 -52 0 -54 Q36 -52 40 -6 Z" fill="#CDE6E4" stroke="#1B2B3A" stroke-width="5" stroke-linejoin="round"/><path d="M-38 -16 Q0 -8 38 -16" fill="none" stroke="#2C6E8E" stroke-width="5"/>',
    crown:  '<path d="M-46 0 L-52 -50 L-24 -24 L0 -60 L24 -24 L52 -50 L46 0 Z" fill="#F2C46B" stroke="#1B2B3A" stroke-width="5" stroke-linejoin="round"/><circle cx="0" cy="-16" r="6" fill="#E0475B" stroke="#1B2B3A" stroke-width="2.5"/><circle cx="-28" cy="-12" r="4.5" fill="#9FD3E6" stroke="#1B2B3A" stroke-width="2"/><circle cx="28" cy="-12" r="4.5" fill="#9FD3E6" stroke="#1B2B3A" stroke-width="2"/>',
    party:  '<path d="M-34 0 L0 -84 L34 0 Z" fill="#F6A5B8" stroke="#1B2B3A" stroke-width="5" stroke-linejoin="round"/><path d="M-22 -28 L20 -20 M-12 -56 L12 -50" stroke="#FFFDF8" stroke-width="6"/><circle cx="0" cy="-88" r="10" fill="#F2C46B" stroke="#1B2B3A" stroke-width="4"/>',
    santa:  '<path d="M-44 -6 Q-12 -84 48 -46 L38 -8 Z" fill="#E0475B" stroke="#1B2B3A" stroke-width="5" stroke-linejoin="round"/><circle cx="52" cy="-42" r="12" fill="#FFFDF8" stroke="#1B2B3A" stroke-width="4"/><rect x="-52" y="-18" width="100" height="22" rx="11" fill="#FFFDF8" stroke="#1B2B3A" stroke-width="4"/>'
  };
  const CYCLE = ['beret', 'chef', 'grad', 'bucket', 'crown', ''];
  let hatG = null, hat = '';
  try { hat = localStorage.getItem('kimiHat'); } catch (e) {}
  // phones have no hat rack, so a hat picked earlier on a computer can't get stuck there: phones only wear the season's hat
  if (matchMedia('(max-width: 720px)').matches) hat = null;
  if (hat === null) hat = season && season.hat ? season.hat : '';
  const wearHat = (name, animate) => {
    if (!kimi || !kimi.classList.contains('has-img')) return;
    const body = bodyL(); if (!body) return;
    if (!hatG) { hatG = document.createElementNS(NS, 'g'); hatG.setAttribute('class', 'k-hat'); body.appendChild(hatG); }
    hatG.innerHTML = name && HATS[name] ? `<g transform="translate(762 366) rotate(-8) scale(.95)">${HATS[name]}</g>` : '';
    if (G) { G.killTweensOf(hatG); G.set(hatG, { x: 0, y: 0, rotation: 0, opacity: 1, svgOrigin: '762 372', smoothOrigin: false }); }
    if (animate && name && G && !reduce) G.fromTo(hatG, { y: -160, rotation: -30, opacity: 0 }, { y: 0, rotation: 0, opacity: 1, duration: .6, ease: 'bounce.out', svgOrigin: '762 372', smoothOrigin: false });
  };
  // the picture loads a moment after the page, so put the hat on once it's there
  const hatReady = () => wearHat(hat, false);
  if (kimi && kimi.classList.contains('has-img')) hatReady();
  else if (kimi) new MutationObserver((m, o) => { if (kimi.classList.contains('has-img')) { o.disconnect(); hatReady(); } }).observe(kimi, { attributes: true, attributeFilter: ['class'] });
  const rack = $('.hatrack');
  const nextHat = () => {
    const i = CYCLE.indexOf(hat); hat = CYCLE[(i + 1) % CYCLE.length];
    try { localStorage.setItem('kimiHat', hat); } catch (e) {}
    wearHat(hat, true); sfx(hat ? 'pop' : 'boing'); sticker('hat');
    if (rack) lookAt(rack, (F.hats || {})[hat || 'off'] || 'new hat!');
    if (G && !reduce && rack) G.fromTo($$('.rack-hat', rack), { rotation: -14 }, { rotation: 0, duration: .6, ease: 'elastic.out(1, .3)', transformOrigin: '50% 0%' });
  };
  if (rack) {
    rack.addEventListener('click', nextHat);
    rack.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); nextHat(); } });
  }

  /* ---------- 11. Tap the floor and Kimi walks there ---------- */
  const floorEl = $('.floor', scene);
  scene.addEventListener('click', e => {
    if (!kimi || !window.kimiWalk || e.target.closest('a, .drag, [role="button"], .hstar, .snack, .snacks')) return;
    const fl = floorEl.getBoundingClientRect();
    if (e.clientY < fl.top) return;
    window.kimiWalk(e.clientX, () => window.kimiHomeLater && window.kimiHomeLater());
    say(pick(F.walk) || 'coming!'); sticker('walk');
    if (window.burst) window.burst(e.clientX, e.clientY, 5, ['•'], 26);
  });

  /* ---------- 12. Feed Kimi: drag a snack to her, or tap a snack and she walks over ---------- */
  let feeds = [];
  const mouth = () => { const r = art().getBoundingClientRect(); return { x: r.left + r.width * (facing === 1 ? .1 : .9), y: r.top + r.height * .25 }; };
  const unitS = () => 1 / scene.getScreenCTM().a;
  const eat = sn => {
    const r = sn.getBoundingClientRect(), mth = mouth(), k = unitS();
    const dx = (mth.x - (r.left + r.width / 2)) * k, dy = (mth.y - (r.top + r.height / 2)) * k;
    const x0 = G ? G.getProperty(sn, 'x') : 0, y0 = G ? G.getProperty(sn, 'y') : 0;
    sn.classList.add('eaten');
    const chomp = () => {
      sfx('heart'); sticker('fed');
      if (G && !reduce) G.fromTo(bodyL(), { scaleY: 1 }, { scaleY: .88, scaleX: 1.06, duration: .1, yoyo: true, repeat: 5, ease: 'sine.inOut' });
      if (window.burst) window.burst(mth.x, mth.y, 8, ['•', '·', '♥'], 40);
      const now = Date.now(); feeds = feeds.filter(t => now - t < 40000); feeds.push(now);
      if (window.kimiHomeLater) window.kimiHomeLater(2600);
      if (feeds.length >= 4) { feeds = []; say(F.full || 'so full...'); setTimeout(napNow, 1600); }
      else say(pick(F.yum) || 'yum!');
      setTimeout(() => {   // a fresh snack pops back onto the plate
        sn.classList.remove('eaten');
        if (G) { G.set(sn, { x: 0, y: 0, opacity: 1 }); if (!reduce) G.fromTo(sn, { scale: 0 }, { scale: 1, duration: .6, ease: 'elastic.out(1, .4)', transformOrigin: '50% 100%' }); else G.set(sn, { scale: 1 }); }
      }, 1800);
    };
    if (G && !reduce) G.to(sn, { x: x0 + dx, y: y0 + dy, scale: .25, opacity: 0, duration: .35, ease: 'power2.in', transformOrigin: '50% 50%', onComplete: chomp });
    else { if (G) G.set(sn, { opacity: 0 }); chomp(); }
  };
  $$('.snack', scene).forEach(sn => {
    let sx, sy, moved = false, down = false;
    sn.addEventListener('pointerdown', e => {
      if (e.button || sn.classList.contains('eaten')) return;
      e.stopPropagation(); e.preventDefault(); down = true; moved = false; sx = e.clientX; sy = e.clientY;
    });
    addEventListener('pointermove', e => {
      if (!down) return;
      const k = unitS(), dx = (e.clientX - sx) * k, dy = (e.clientY - sy) * k;
      if (!moved && Math.hypot(dx, dy) < 6) return;
      moved = true; if (G) G.set(sn, { x: dx, y: dy, rotation: Math.max(-20, Math.min(20, dx / 6)), transformOrigin: '50% 100%' });
    });
    const up = e => {
      if (!down) return; down = false;
      if (!moved) {   // a tap: Kimi walks over to the plate and eats it
        const r = sn.getBoundingClientRect(), side = facing === 1 ? 1 : -1;
        say(pick(F.walk) || 'coming!');
        if (window.kimiWalk) window.kimiWalk(r.left + r.width / 2 + side * 40, () => { if (window.kimiFace) window.kimiFace(r.left > art().getBoundingClientRect().left + 40 ? -1 : 1); setTimeout(() => eat(sn), 280); });
        else eat(sn);
        return;
      }
      const a = sn.getBoundingClientRect(), b = art().getBoundingClientRect();
      const hit = a.right > b.left && a.left < b.right && a.bottom > b.top && a.top < b.bottom;
      if (hit) eat(sn);
      else if (G) G.to(sn, { x: 0, y: 0, rotation: 0, duration: .6, ease: 'elastic.out(1, .5)' });
    };
    addEventListener('pointerup', up);
    addEventListener('pointercancel', up);
    sn.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); eat(sn); } });
  });

  /* ---------- 13. Shake your phone: the whole room jiggles ---------- */
  let lastShake = 0, lastAcc = null;
  const jiggle = () => {
    if (document.body.dataset.view !== 'room' || Date.now() - lastShake < 1500) return;
    lastShake = Date.now(); sticker('shake'); sfx('dizzy');
    say(F.shake || 'whoa!');
    if (!G || reduce) return;
    $$('.obj-wiggle, .plant, .ball, .vase, .clock-body, .win-body, .lamp-body, .snacks, .deco-tree, .hatrack', scene).forEach(el => {
      G.fromTo(el, { rotation: 0 }, { rotation: (Math.random() < .5 ? -1 : 1) * (4 + Math.random() * 6), duration: .08, yoyo: true, repeat: 7, ease: 'sine.inOut', transformOrigin: '50% 100%', onComplete: () => G.set(el, { rotation: 0 }) });
    });
    G.timeline().to(spinL(), { rotation: -14, duration: .1 }).to(spinL(), { rotation: 14, duration: .1, yoyo: true, repeat: 5 }).to(spinL(), { rotation: 0, duration: .2 });
  };
  const onMotion = e => {
    const a = e.accelerationIncludingGravity; if (!a || a.x === null) return;
    if (lastAcc) { const d = Math.abs(a.x - lastAcc.x) + Math.abs(a.y - lastAcc.y) + Math.abs(a.z - lastAcc.z); if (d > 28) jiggle(); }
    lastAcc = { x: a.x, y: a.y, z: a.z };
  };
  const needsAsk = window.DeviceMotionEvent && typeof DeviceMotionEvent.requestPermission === 'function';
  const startShake = () => addEventListener('devicemotion', onMotion);
  const shakeBtn = $('.book-shake');
  if (window.DeviceMotionEvent && !fine) {
    if (!needsAsk) startShake();
    else if (shakeBtn) {   // iPhones ask first: a button in the sticker book
      shakeBtn.hidden = false;
      shakeBtn.addEventListener('click', () => DeviceMotionEvent.requestPermission().then(r => {
        if (r === 'granted') { startShake(); shakeBtn.textContent = 'Shaking is on! Go shake'; shakeBtn.disabled = true; }
      }).catch(() => {}));
    }
  }

  /* ---------- 14. The postbox in the room opens a letter before the contact page ---------- */
  const postbox = $('[data-label="postbox"]', scene);
  if (postbox) postbox.addEventListener('click', e => {
    if (postbox.dataset.dragged || reduce || !G) { sticker('letter'); return; }
    e.preventDefault(); e.stopPropagation(); sticker('letter'); sfx('mail');
    const pr = postbox.getBoundingClientRect();
    const fx = document.createElement('div'); fx.className = 'letter-fx';
    fx.innerHTML = `<div class="lt-env"><div class="lt-back"></div><div class="lt-paper"><p class="lt-hi">${F.letterHi || 'Dear you,'}</p><p>${F.letterText || ''}</p><p class="lt-sign">${F.letterSign || ''}</p></div><div class="lt-front"></div><div class="lt-flap"></div><div class="lt-heart">♥</div></div>`;
    document.body.appendChild(fx);
    const env = $('.lt-env', fx), sx0 = pr.left + pr.width / 2 - innerWidth / 2, sy0 = pr.top + pr.height * .3 - innerHeight / 2;
    // the letter waits for you: "Write back" opens the contact page, "Back to the room" (or tapping outside) closes it
    const btns = document.createElement('div'); btns.className = 'lt-btns';
    btns.innerHTML = `<button type="button" class="lt-go">${F.letterGo || 'Write back ✉'}</button><button type="button" class="lt-stay">${F.letterStay || 'Back to the room'}</button>`;
    fx.appendChild(btns);
    let done = false;
    const finish = go => {
      if (done) return; done = true;
      if (go) location.hash = '#contact';
      G.to(fx, { opacity: 0, duration: .3, delay: go ? .4 : 0, onComplete: () => fx.parentNode && fx.parentNode.removeChild(fx) });
    };
    $('.lt-go', btns).addEventListener('click', () => finish(true));
    $('.lt-stay', btns).addEventListener('click', () => finish(false));
    env.addEventListener('click', () => finish(true));
    fx.addEventListener('click', e => { if (e.target === fx) finish(false); });
    const esc = e => { if (e.key === 'Escape') { finish(false); removeEventListener('keydown', esc); } };
    addEventListener('keydown', esc);
    G.timeline({ onComplete: () => { fx.classList.add('ready'); $('.lt-go', btns).focus({ preventScroll: true }); } })
      .fromTo(fx, { backgroundColor: 'rgba(27,43,58,0)' }, { backgroundColor: 'rgba(27,43,58,.45)', duration: .3 })
      .fromTo(env, { x: sx0, y: sy0, scale: .2, rotation: -20 }, { x: 0, y: 0, scale: 1, rotation: 0, duration: .6, ease: 'back.out(1.4)' }, 0)
      .to($('.lt-heart', fx), { scale: 0, duration: .2 })
      .to($('.lt-flap', fx), { rotationX: 180, duration: .35, ease: 'power2.in', transformOrigin: '50% 0%' })
      .set($('.lt-flap', fx), { zIndex: 0 })
      .to($('.lt-paper', fx), { y: '-62%', duration: .5, ease: 'power2.out' })
      .fromTo(btns, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: .35, ease: 'back.out(2)' });
  }, true);

  /* ---------- 16. First visit: a tip under the name until something in the room is tapped ---------- */
  (function () {
    let seen = false; try { seen = localStorage.getItem('roomTapped') === '1'; } catch (e) {}
    const ht = $('.hero-text'); if (seen || !ht || !scene) return;
    const tip = document.createElement('p'); tip.className = 'room-hint'; tip.textContent = (F.roomHint || 'tap anything in the room to explore ✨').replace(/\btap\b/, matchMedia('(pointer: fine)').matches ? 'click' : 'tap');
    ht.appendChild(tip);
    const gone = () => { try { localStorage.setItem('roomTapped', '1'); } catch (e) {} tip.classList.add('gone'); /* it keeps its space, so the room doesn't jump */ scene.removeEventListener('click', gone, true); };
    scene.addEventListener('click', gone, true);
  })();

  /* ---------- 15. Visiting the game gives a sticker ---------- */
  const gameCheck = () => { if (document.body.dataset.view === 'journey') sticker('game'); };
  new MutationObserver(gameCheck).observe(document.body, { attributes: true, attributeFilter: ['data-view'] });
  setTimeout(gameCheck, 1500);
})();
