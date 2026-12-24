/* Used on every page: the bubble cursor and the watery page transition. */
(function () {
  const $ = (q, el = document) => el.querySelector(q);
  const $$ = (q, el = document) => [...el.querySelectorAll(q)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(pointer: fine)').matches;
  const G = window.gsap;

  /* ---------- Sound: a cute game tune and soft click sounds ----------
     Off until the visitor presses the speaker button in the top bar (the choice is remembered on that device).
     Everything is made by the browser itself, so there are no sound files. The tune's notes are in MELODY below. */
  let ac = null, master = null, sfxBus = null, musicBus = null, soundOn = false;
  try { soundOn = localStorage.getItem('sound') === 'on'; } catch (e) {}
  const setup = () => {
    if (ac) return true;
    try {
      if (navigator.audioSession) navigator.audioSession.type = 'playback';   // lets iPhones play it even on silent
      ac = new (window.AudioContext || window.webkitAudioContext)();
      const soft = ac.createBiquadFilter(); soft.type = 'lowpass'; soft.frequency.value = 3800;   // takes the harsh edge off
      master = ac.createGain(); master.gain.value = .9; master.connect(soft).connect(ac.destination);
      sfxBus = ac.createGain(); sfxBus.gain.value = .7; sfxBus.connect(master);
      musicBus = ac.createGain(); musicBus.gain.value = .55; musicBus.connect(master);
      return true;
    } catch (e) { return false; }
  };
  // One soft note: gentle start and fade so it never clicks or bangs
  const note = (f1, f2, dur, type = 'sine', vol = .12, delay = 0, bus = sfxBus) => {
    const t = ac.currentTime + delay, o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f1, t); if (f2 !== f1) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(g).connect(bus); o.start(t); o.stop(t + dur + .03);
  };
  const SOUNDS = {
    pop:    () => { note(520, 1040, .09, 'sine', .14); note(780, 1400, .07, 'sine', .07, .05); },     // bubbly bloop
    squeak: () => { note(880, 1320, .08, 'triangle', .09); note(1100, 1650, .1, 'triangle', .08, .09); },   // squeaky toy
    boing:  () => { note(220, 560, .12, 'triangle', .14); note(560, 260, .3, 'triangle', .1, .11); },
    click:  () => note(1250, 1150, .05, 'sine', .08),
    tick:   () => { note(1600, 1600, .04, 'sine', .06); note(1200, 1200, .04, 'sine', .06, .15); },
    crash:  () => [660, 520, 392, 330].forEach((f, i) => note(f, f * .97, .16, 'triangle', .1, i * .11)),   // "uh-oh!"
    whoosh: () => [523, 659, 784, 1047].forEach((f, i) => note(f, f, .14, 'sine', .07, i * .045)),          // sparkly swoosh
    heart:  () => { note(880, 1320, .12, 'sine', .09); note(1320, 1760, .12, 'sine', .07, .09); },
    star:   () => [784, 988, 1175, 1568].forEach((f, i) => note(f, f, .2, 'triangle', .09, i * .07)),
    win:    () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => note(f, f, i === 5 ? .5 : .16, 'triangle', .1, i * .13)),
    dizzy:  () => { for (let i = 0; i < 6; i++) note(700 + (i % 2) * 250, 650 + (i % 2) * 250, .1, 'sine', .07, i * .09); },
    tweet:  () => { note(2200, 3000, .07, 'sine', .06); note(2400, 3200, .07, 'sine', .06, .12); },
    wish:   () => [1568, 1976, 2349, 2637, 3136].forEach((f, i) => note(f, f, .3, 'sine', .045, i * .06)),
    mail:   () => { note(1047, 1047, .3, 'sine', .1); note(1319, 1319, .45, 'sine', .09, .16); },     // ding-dong
    yawn:   () => note(440, 220, .9, 'sine', .07),
    land:   () => { note(320, 160, .14, 'sine', .14); note(660, 990, .08, 'sine', .06, .12); }        // boop!
  };
  window.sfx = name => {
    if (!soundOn || !SOUNDS[name] || !setup()) return;
    try { if (ac.state === 'suspended') ac.resume().then(SOUNDS[name]); else SOUNDS[name](); } catch (e) {}
  };

  /* The background tune: a little 8-bar loop. Numbers are piano keys (60 = middle C, 72 = the C above), 0 = rest.
     Each bar has 8 steps. To change the tune, change the numbers; to change the speed, change BEAT. */
  const BEAT = .3;   // seconds per step
  const MELODY = [
    72, 0, 76, 0, 79, 76, 74, 72,   76, 0, 72, 0, 69, 0, 72, 74,
    72, 0, 69, 72, 77, 0, 76, 74,   74, 0, 71, 74, 79, 0, 0, 0,
    72, 76, 79, 84, 81, 79, 76, 79,  81, 0, 79, 76, 72, 0, 76, 0,
    74, 77, 81, 77, 74, 0, 72, 74,   71, 74, 79, 0, 74, 0, 0, 0
  ];
  const CHORDS = [[48, 60, 64, 67], [45, 57, 60, 64], [41, 60, 65, 69], [43, 59, 62, 67],
                  [48, 60, 64, 67], [45, 57, 60, 64], [50, 62, 65, 69], [43, 59, 62, 67]];   // [bass, then chord notes]
  const hz = m => 440 * Math.pow(2, (m - 69) / 12);
  let musicTimer = null, step = 0, nextT = 0;
  const playStep = (s, t) => {
    const bar = Math.floor(s / 8) % 8, i = s % 8, ch = CHORDS[bar], d = t - ac.currentTime;
    const m = MELODY[s % 64]; if (m) note(hz(m), hz(m), BEAT * 1.6, 'square', .028, d, musicBus);    // chiptune lead
    if (i === 0 || i === 4) note(hz(ch[0]), hz(ch[0]), BEAT * 1.8, 'triangle', .11, d, musicBus);     // bass
    else { const a = ch[1 + (i % 3)]; note(hz(a), hz(a), BEAT * .9, 'triangle', .035, d, musicBus); } // twinkly chords
    if (i === 2 || i === 6) note(2600, 2400, .03, 'sine', .012, d, musicBus);                          // tiny tick
  };
  const startMusic = () => {
    if (musicTimer || !soundOn || !setup()) return;
    if (ac.state === 'suspended') ac.resume();
    nextT = ac.currentTime + .1;
    musicTimer = setInterval(() => {   // plans the next few notes ahead so the tune stays smooth
      while (nextT < ac.currentTime + .25) { playStep(step, nextT); step++; nextT += BEAT; }
    }, 50);
  };
  const stopMusic = () => { clearInterval(musicTimer); musicTimer = null; };
  document.addEventListener('visibilitychange', () => { if (document.hidden) stopMusic(); else startMusic(); });
  // Browsers only allow sound after a tap or click, so if sound was left on, the tune starts on the first tap
  ['pointerdown', 'keydown'].forEach(ev => document.addEventListener(ev, () => startMusic(), { once: true }));

  const sbtn = $('.nav-sound');
  const showSound = () => {
    if (!sbtn) return;
    sbtn.classList.toggle('on', soundOn); sbtn.setAttribute('aria-pressed', soundOn);
    sbtn.dataset.cursor = soundOn ? 'sound off' : 'music on';
    sbtn.setAttribute('aria-label', soundOn ? 'Turn music and sounds off' : 'Turn music and sounds on');
  };
  if (sbtn) {
    showSound();
    sbtn.addEventListener('click', () => {
      soundOn = !soundOn; try { localStorage.setItem('sound', soundOn ? 'on' : 'off'); } catch (e) {}
      showSound();
      if (soundOn) { window.sfx('star'); startMusic(); setTimeout(() => document.dispatchEvent(new CustomEvent('kimi-dance')), 400); } else stopMusic();
    });
  }
  document.addEventListener('click', e => {
    const t = e.target.closest && e.target.closest('.ball, .kimi, .lamp, .clock, .window, .hstar, .art-piece, a, button, [role="button"]');
    if (!t || t === sbtn || t.closest('.con-wrap')) return;     // the game has its own sounds
    if (t.matches('.hstar, .window')) return;                    // these play their own sounds
    window.sfx(t.matches('.ball') ? 'boing' : t.matches('.kimi') ? 'squeak' : t.matches('.lamp') ? 'click' : t.matches('.clock') ? 'tick' : 'pop');
  }, true);

  /* ---------- Confetti and sparkles (used by the star hunt, Kimi's dance, the postbox...) ---------- */
  const COLORS = ['#F2C46B', '#F6A5B8', '#2C6E8E', '#8FB39A', '#FFFDF8', '#E0475B', '#9FD3E6'];
  const SHAPES = ['♥', '✦', '★', '●', '■'];
  const bit = (x, y, ch, size, color) => {
    const b = document.createElement('span'); b.className = 'fx-bit'; b.textContent = ch;
    Object.assign(b.style, { left: x + 'px', top: y + 'px', fontSize: size + 'px', color }); document.body.appendChild(b); return b;
  };
  const rnd = (a, b) => a + Math.random() * (b - a), pickOne = a => a[Math.floor(Math.random() * a.length)];
  // A little burst of hearts and sparkles at a point on the screen
  window.burst = (x, y, n = 8, chars = SHAPES, spread = 70) => {
    if (!G || reduce) return;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, d = rnd(spread * .4, spread);
      const b = bit(x, y, pickOne(chars), rnd(10, 20), pickOne(COLORS));
      G.fromTo(b, { x: 0, y: 0, scale: .3, rotation: 0 }, { x: Math.cos(a) * d, y: Math.sin(a) * d - 20, scale: 1, rotation: rnd(-180, 180), duration: rnd(.5, .9), ease: 'power2.out' });
      G.to(b, { opacity: 0, duration: .35, delay: rnd(.45, .7), onComplete: () => b.remove() });
    }
  };
  // Confetti raining down from the top of the screen (or shooting out from a point)
  window.confetti = (n = 80, x, y) => {
    if (!G || reduce) return;
    for (let i = 0; i < n; i++) {
      const fromTop = x === undefined, sx = fromTop ? rnd(0, innerWidth) : x, sy = fromTop ? -30 : y;
      const b = bit(sx, sy, pickOne(SHAPES), rnd(12, 26), pickOne(COLORS));
      const dur = rnd(1.8, 3.2);
      G.to(b, { x: fromTop ? rnd(-80, 80) : rnd(-260, 260), y: fromTop ? innerHeight + 60 : rnd(-320, -120), rotation: rnd(-540, 540), duration: fromTop ? dur : .7, ease: fromTop ? 'none' : 'power2.out', delay: fromTop ? rnd(0, .8) : 0,
        onComplete: () => fromTop ? b.remove() : G.to(b, { y: innerHeight - sy + 60, duration: rnd(1.2, 2), ease: 'power1.in', onComplete: () => b.remove() }) });
    }
  };

  /* ---------- Sticker book: a sticker for each fun thing you find (list in content.js "stickerBook") ---------- */
  const onPhone = matchMedia('(max-width: 720px), (pointer: coarse)').matches;
  const STK = (((window.SITE || {}).stickerBook) || []).filter(r => !r[4] || (r[4] === 'phone') === onPhone);
  let got = [];
  try { got = JSON.parse(localStorage.getItem('stickers') || '[]'); } catch (e) {}
  const bookBtn = $('.book-btn'), book = $('.sticker-book');
  const renderBook = () => {
    const starsN = window.starInfo ? window.starInfo().n : 0, have = STK.filter(r => got.includes(r[0])).length;
    if (bookBtn) {   // the button only appears once you've earned something, so first-time visitors see a clean page
      bookBtn.querySelector('b').textContent = have; bookBtn.querySelector('i').textContent = STK.length;
      bookBtn.classList.toggle('done', have >= STK.length); bookBtn.classList.toggle('show', have > 0 || starsN > 0);
    }
    if (!book) return;
    $('.book-n', book).textContent = have; $('.book-total', book).textContent = STK.length;
    $('.book-grid', book).innerHTML = STK.map(([id, icon, name, hint], i) => got.includes(id)
      ? `<li><button type="button" class="stk on" data-i="${i}" style="--r:${(i % 2 ? 1 : -1) * (3 + i % 5)}deg"><span class="stk-ic">${icon}</span><b>${name}</b></button></li>`
      : `<li><button type="button" class="stk" data-i="${i}"><span class="stk-ic">?</span><b>${name}</b><small>${hint}${id === 'stars' ? ` (${starsN}/5)` : ''}</small></button></li>`).join('');
    const cap = $('.book-cap', book); if (cap) cap.textContent = 'Tap a sticker to see how to get it';
  };
  let stkQueue = Promise.resolve();
  window.sticker = id => {
    const row = STK.find(r => r[0] === id);
    if (!row || got.includes(id)) return;
    got.push(id); try { localStorage.setItem('stickers', JSON.stringify(got)); } catch (e) {}
    renderBook();
    if (book && !book.hidden) { window.sfx('star'); return; }   // the book is open: it already shows the new sticker
    stkQueue = stkQueue.then(() => new Promise(res => {   // one little "new sticker" card at a time
      const c = document.createElement('button'); c.type = 'button'; c.className = 'stk-pop';
      c.innerHTML = `<span class="stk-ic">${row[1]}</span><span><small>New sticker!</small><b>${row[2]}</b></span>`;
      c.addEventListener('click', () => openBook());
      document.body.appendChild(c); window.sfx('star');
      const done = () => { c.parentNode && c.parentNode.removeChild(c); res(); };
      if (G && !reduce) {
        G.fromTo(c, { y: -90, rotation: -8, scale: .6 }, { y: 0, rotation: 0, scale: 1, duration: .6, ease: 'back.out(2)' });
        G.to(c, { y: -90, opacity: 0, duration: .35, delay: 2.4, ease: 'power2.in', onComplete: done });
      } else setTimeout(done, 2600);
      if (bookBtn && G && !reduce) G.fromTo(bookBtn, { scale: 1.5, rotation: 10 }, { scale: 1, rotation: 0, duration: .7, ease: 'elastic.out(1, .4)', delay: .3 });
    }));
    if (STK.every(r => got.includes(r[0]))) setTimeout(() => { window.confetti(140); window.sfx('win'); }, 900);
  };
  const openBook = () => {
    if (!book) return; renderBook(); book.hidden = false;
    if (G && !reduce) {
      G.fromTo($('.book-card', book), { scale: .5, rotation: 6, opacity: 0 }, { scale: 1, rotation: 0, opacity: 1, duration: .6, ease: 'back.out(1.8)' });
      G.from($$('.stk', book), { scale: 0, rotation: -30, duration: .4, stagger: .04, ease: 'back.out(2.5)', delay: .15 });
    }
    $('.book-close', book).focus();
  };
  const closeBook = () => { if (book) book.hidden = true; };
  window.openStickerBook = openBook;
  if (bookBtn) bookBtn.addEventListener('click', openBook);
  if (book) {
    book.addEventListener('click', e => {   // tap a sticker: it wiggles and the line below says how to get it
      const b = e.target.closest('.stk'); if (!b) return;
      const [id, icon, name, hint] = STK[+b.dataset.i], have = got.includes(id);
      const si = id === 'stars' && !have && window.starInfo ? window.starInfo() : null;
      $('.book-cap', book).textContent = have ? `${icon} ${name}: you got it by "${hint}"` : si ? `${si.n} of 5 stars found. Hint: ${si.hint.replace(/^hint:\s*/i, '')}` : `${name}: ${hint}`;
      window.sfx(have ? 'pop' : 'squeak');
      if (G && !reduce) G.fromTo(b, { rotation: -8, scale: 1.08 }, { rotation: 0, scale: 1, duration: .5, ease: 'elastic.out(1, .4)', clearProps: 'transform' });
    });
    $('.book-close', book).addEventListener('click', closeBook);
    book.addEventListener('click', e => { if (e.target === book) closeBook(); });
    addEventListener('keydown', e => { if (e.key === 'Escape' && !book.hidden) closeBook(); });
  }
  renderBook();
  document.addEventListener('stars-changed', e => {
    renderBook();
    if (e.detail && e.detail.bounce && bookBtn && G && !reduce) G.fromTo(bookBtn, { scale: 1.5, rotation: -10 }, { scale: 1, rotation: 0, duration: .7, ease: 'elastic.out(1, .4)' });
  });
  if (/case\.html/.test(location.pathname)) setTimeout(() => window.sticker('campaign'), 2500);

  // Every click or tap on the page makes a tiny burst of sparkles
  document.addEventListener('pointerdown', e => {
    if (e.button || (e.target.closest && e.target.closest('input, textarea, select, .con-wrap, .jr-play'))) return;
    window.burst(e.clientX, e.clientY, 6, ['✦', '♥', '●'], 42);
  }, { passive: true });

  // Type "kimi" anywhere and Kimi dances
  let typed = '';
  document.addEventListener('keydown', e => {
    if (e.target.closest && e.target.closest('input, textarea, [contenteditable]')) return;
    if (e.key.length !== 1) return;
    typed = (typed + e.key.toLowerCase()).slice(-4);
    if (typed === 'kimi') { typed = ''; document.dispatchEvent(new CustomEvent('kimi-dance')); if (!document.querySelector('.scene')) { window.confetti(60, innerWidth / 2, innerHeight * .7); window.sfx('win'); } }
  });

  /* ---------- Numbers count up when they scroll into view (4.4M, 140K+, 3,000+...) ---------- */
  const NUM = /(\d{1,3}(?:,\d{3})+|\d+(?:\.\d+)?)(\s?[KM](?![a-z]))?(\+)?/g;
  const fmt = (v, dec, comma) => { const s = v.toFixed(dec); return comma ? Number(s).toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec }) : s; };
  const wrapNumbers = el => {
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(node => {
      const text = node.textContent; let last = 0, frag = null;
      text.replace(NUM, (m, num, suf, plus, at) => {
        const after = text.slice(at + m.length, at + m.length + 2), val = parseFloat(num.replace(/,/g, ''));
        const isYear = !suf && !plus && !num.includes(',') && val >= 1900 && val <= 2100;
        const worth = suf || plus || num.includes(',') || val >= 20;
        if (/^(st|nd|rd|th)/i.test(after) || isYear || !worth) return m;
        frag = frag || document.createDocumentFragment();
        frag.appendChild(document.createTextNode(text.slice(last, at)));
        const s = document.createElement('span'); s.className = 'count';
        s.dataset.to = val; s.dataset.dec = (num.split('.')[1] || '').length; s.dataset.comma = num.includes(',') ? 1 : '';
        s.textContent = num; frag.appendChild(s);
        frag.appendChild(document.createTextNode((suf || '') + (plus || '')));
        last = at + m.length; return m;
      });
      if (frag) { frag.appendChild(document.createTextNode(text.slice(last))); node.replaceWith(frag); }
    });
  };
  const runCount = s => {
    if (s.dataset.done) return; s.dataset.done = 1;
    const to = +s.dataset.to, dec = +s.dataset.dec, comma = !!s.dataset.comma, t0 = performance.now(), dur = 1500;
    s.classList.add('counting');
    const step = now => {
      const p = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      s.textContent = fmt(to * e, dec, comma);
      if (p < 1) requestAnimationFrame(step); else { s.textContent = fmt(to, dec, comma); s.classList.remove('counting'); s.classList.add('counted'); }
    };
    requestAnimationFrame(step);
  };
  window.countUp = (sel = '.case-result, .c-outcome, .watch-txt small, .work-result, .phone-stat') => {
    if (reduce || !('IntersectionObserver' in window)) return;
    document.querySelectorAll(sel).forEach(el => { if (!el.dataset.wrapped) { el.dataset.wrapped = 1; wrapNumbers(el); } });
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { runCount(e.target); io.unobserve(e.target); } }), { threshold: .6 });
    document.querySelectorAll('.count:not([data-done])').forEach(s => io.observe(s));
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => window.countUp()); else window.countUp();

  /* ---------- Bubble cursor (mouse only) ---------- */
  const cur = $('.cursor');
  if (cur && fine) {
    document.documentElement.classList.add('has-cursor');
    const label = $('.cursor-label', cur);
    const mx = G ? G.quickTo(cur, 'x', { duration: .18, ease: 'power3' }) : v => cur.style.left = v + 'px';
    const my = G ? G.quickTo(cur, 'y', { duration: .18, ease: 'power3' }) : v => cur.style.top = v + 'px';
    addEventListener('pointermove', e => { mx(e.clientX); my(e.clientY); cur.classList.add('on'); }, { passive: true });
    document.addEventListener('pointerleave', () => cur.classList.remove('on'));
    /* Magnifying glass: over anything clickable, the lens shows a 2.2x copy of what is underneath.
       Change ZOOM to make it zoom in more or less. */
    const ZOOM = 2, R = 11;                          // R = half the inside of the lens (see .lens in style.css)
    const lensIn = $('.lens-in', cur);
    let src = null, copy = null;
    const zoomOn = t => {
      const host = t instanceof SVGElement ? (t.ownerSVGElement || t.closest('svg')) : t;
      if (host === src) return;
      src = host; lensIn.textContent = ''; copy = null;
      if (!host || !lensIn || host.querySelector('canvas') || host.closest('.jr-stage, .lightbox')) { cur.classList.remove('zoom'); src = null; return; }
      copy = host.cloneNode(true);
      [copy, ...copy.querySelectorAll('[id]')].forEach(n => n.removeAttribute('id'));
      if (!(host instanceof SVGElement)) {
        const cs = getComputedStyle(host);
        ['font', 'color', 'background', 'padding', 'border', 'border-radius', 'display', 'text-align', 'line-height', 'box-sizing', 'align-items', 'justify-content', 'gap', 'grid-template-columns']
          .forEach(p => copy.style.setProperty(p, cs.getPropertyValue(p)));
      }
      ['transform', 'max-height', 'min-height', 'flex'].forEach(p => copy.style.setProperty(p, 'none', 'important'));
      let bg = 'transparent';                        // the lens takes the colour of the page behind the item
      for (let n = host.parentElement; n && bg === 'transparent'; n = n.parentElement) {
        const c = getComputedStyle(n).backgroundColor;
        if (c && c !== 'transparent' && !/rgba\(.*,\s*0\)$/.test(c)) bg = c;
      }
      lensIn.parentElement.style.background = bg === 'transparent' ? '' : bg;
      // on a dark background (like the contact page) the glass outline and handle turn light so you can see them
      const rgb = (bg.match(/\d+(\.\d+)?/g) || [255, 255, 255]).map(Number);
      cur.classList.toggle('dark', bg !== 'transparent' && (rgb[0] * .3 + rgb[1] * .59 + rgb[2] * .11) < 110);
      lensIn.append(copy); cur.classList.add('zoom'); place();
    };
    const zoomOff = () => { src = null; copy = null; if (lensIn) lensIn.textContent = ''; cur.classList.remove('zoom', 'dark'); };
    const place = () => {
      if (!copy || !src) return;
      if (!src.isConnected) return zoomOff();
      const r = src.getBoundingClientRect();
      const x = G ? +G.getProperty(cur, 'x') : parseFloat(cur.style.left) || 0;
      const y = G ? +G.getProperty(cur, 'y') : parseFloat(cur.style.top) || 0;
      copy.style.setProperty('left', r.left + 'px', 'important'); copy.style.setProperty('top', r.top + 'px', 'important');
      copy.style.setProperty('width', r.width + 'px', 'important'); copy.style.setProperty('height', r.height + 'px', 'important');
      lensIn.style.transform = `translate(${R - x * ZOOM}px, ${R - y * ZOOM}px) scale(${ZOOM})`;
    };
    if (G) G.ticker.add(place); else addEventListener('pointermove', place, { passive: true });

    let hovered;
    const onHover = e => {
      const t = e.target.closest && e.target.closest('[data-cursor], a, button, [role="button"]');
      if (t === hovered && (!t || copy)) return;
      hovered = t;
      if (!t) { cur.classList.remove('big'); zoomOff(); return; }
      cur.classList.add('big');
      label.textContent = t.dataset.cursor || (t.tagName === 'A' ? (t.target === '_blank' ? 'visit' : 'open') : 'click');
      if (!t.closest('.vase, .ball, .plant, .shards')) zoomOn(t); else zoomOff();   // things you drag keep the plain bubble
    };
    document.addEventListener('pointerover', onHover);
    document.addEventListener('pointermove', onHover, { passive: true });
    addEventListener('pointerdown', () => cur.classList.add('press'));
    addEventListener('pointerup', () => cur.classList.remove('press'));
  }

  /* ---------- Page transition: the sea rises, Kimi swims across ---------- */
  const pt = $('.pt');
  if (!pt || reduce || !G) return;
  if (sessionStorage.getItem('pt')) {
    sessionStorage.removeItem('pt');
    G.set(pt, { yPercent: 0, visibility: 'visible' });
    G.to(pt, { yPercent: -120, duration: .8, ease: 'power3.inOut', delay: .1, onComplete: () => G.set(pt, { visibility: 'hidden' }) });
    setTimeout(() => G.set(pt, { visibility: 'hidden' }), 1600); // safety net if the tab is in the background
  }
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || a.target === '_blank' || a.hasAttribute('download')) return;
    const url = new URL(a.getAttribute('href'), location.href); // works for furniture (SVG) links too
    if (url.origin !== location.origin || (url.pathname === location.pathname && url.search === location.search)) return;
    e.preventDefault();
    sessionStorage.setItem('pt', 1); sessionStorage.setItem('seenIntro', 1);
    window.sfx('whoosh');
    G.set(pt, { yPercent: 120, visibility: 'visible' });
    G.fromTo($('.pt-kimi', pt), { x: '-40vw', rotation: -10 }, { x: '0vw', rotation: 0, duration: .7, ease: 'power2.out' });
    G.to(pt, { yPercent: 0, duration: .65, ease: 'power3.inOut', onComplete: () => { location.href = url.href; } });
  });
  addEventListener('pageshow', e => { if (e.persisted) G.set(pt, { visibility: 'hidden' }); });
})();
