/* Extra touches in Kimi's room (added Dec 2026). Words live in content.js (kimi.point, kimi.clock).
   1. Kimi turns to look at whatever you point at, hops, and says something about it
   2. The wall clock shows the time in Singapore
   3. The little lamp on the shelf switches the room to night
   4. On phones, the designs swipe one at a time, with dots underneath
   To remove one: delete its block below (each starts with a ---------- line). */
(function () {
  const S = window.SITE || {}, K = S.kimi || {}, P = K.point || {}, G = window.gsap;
  const $ = (q, el = document) => el.querySelector(q);
  const $$ = (q, el = document) => [...el.querySelectorAll(q)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(pointer: fine)').matches;
  const scene = $('.scene'); if (!scene) return;
  const kimi = $('.kimi'), clock = $('.clock'), lamp = $('.lamp');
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
  let facing = 1, backTimer;                              // 1 = facing left (as drawn), -1 = facing right
  const face = dir => {
    if (dir === facing) return; facing = dir;
    if (G && !reduce) G.to(art(), { scaleX: dir, duration: .25, ease: 'power2.out', transformOrigin: '50% 100%' });
    else if (G) G.set(art(), { scaleX: dir, transformOrigin: '50% 100%' });
  };
  const hop = () => { if (G && !reduce) G.fromTo(art(), { y: 0 }, { y: -18, duration: .15, yoyo: true, repeat: 1, ease: 'power2.out', overwrite: 'auto' }); };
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
    if (key === 'lamp') return night ? '' : P.lamp;
    return P[key];
  };
  [...$$('.obj', scene), clock, lamp].filter(Boolean).forEach(el => {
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
})();
