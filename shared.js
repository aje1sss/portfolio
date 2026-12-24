/* Used on every page: the bubble cursor and the watery page transition. */
(function () {
  const $ = (q, el = document) => el.querySelector(q);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(pointer: fine)').matches;
  const G = window.gsap;

  /* ---------- Sound effects: off until the visitor presses the speaker button in the top bar ----------
     The sounds are made by the browser itself (no sound files). The choice is remembered on that device. */
  let ac = null, soundOn = false;
  try { soundOn = localStorage.getItem('sound') === 'on'; } catch (e) {}
  const tone = (f1, f2, dur, type = 'sine', vol = .12, delay = 0) => {
    const t = ac.currentTime + delay, o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f1, t); o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(g).connect(ac.destination); o.start(t); o.stop(t + dur + .02);
  };
  const noise = (dur, vol, freq) => {
    const len = Math.floor(ac.sampleRate * dur), buf = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = buf; f.type = 'bandpass'; f.frequency.value = freq; g.gain.value = vol;
    s.connect(f).connect(g).connect(ac.destination); s.start();
  };
  const SOUNDS = {
    pop:    () => tone(500, 900, .09, 'sine', .16),
    squeak: () => { tone(900, 1500, .1, 'triangle', .1); tone(1200, 1700, .08, 'triangle', .08, .1); },
    boing:  () => tone(320, 110, .4, 'sine', .2),
    click:  () => tone(1400, 700, .05, 'square', .05),
    tick:   () => { tone(1800, 1700, .03, 'square', .04); tone(1500, 1400, .03, 'square', .04, .12); },
    crash:  () => { noise(.4, .5, 2600); tone(800, 180, .3, 'triangle', .1); },
    whoosh: () => noise(.45, .35, 700),
    heart:  () => { tone(880, 1320, .12, 'sine', .1); tone(1320, 1760, .12, 'sine', .08, .09); },
    star:   () => [784, 988, 1175, 1568].forEach((f, i) => tone(f, f * 1.01, .18, 'triangle', .1, i * .07)),
    win:    () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, f, i === 5 ? .5 : .16, 'triangle', .12, i * .13)),
    dizzy:  () => { for (let i = 0; i < 5; i++) tone(600 + (i % 2) * 300, 500 + (i % 2) * 300, .12, 'sine', .08, i * .1); },
    tweet:  () => { tone(2200, 3200, .07, 'sine', .07); tone(2400, 3400, .07, 'sine', .07, .12); },
    wish:   () => [1568, 1976, 2349, 2637, 3136].forEach((f, i) => tone(f, f, .3, 'sine', .05, i * .06)),
    mail:   () => { noise(.25, .25, 1200); tone(1047, 1047, .35, 'sine', .12, .3); tone(1319, 1319, .5, 'sine', .1, .42); },
    yawn:   () => tone(420, 200, .9, 'sine', .08)
  };
  window.sfx = name => {
    if (!soundOn || !SOUNDS[name]) return;
    try {
      // iPhones mute website sounds when the silent switch is on; this lets the sounds play once the visitor turns them on
      if (navigator.audioSession) navigator.audioSession.type = 'playback';
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      if (ac.state === 'suspended') ac.resume().then(SOUNDS[name]); else SOUNDS[name]();
    } catch (e) {}
  };
  const sbtn = $('.nav-sound');
  const showSound = () => {
    if (!sbtn) return;
    sbtn.classList.toggle('on', soundOn); sbtn.setAttribute('aria-pressed', soundOn);
    sbtn.dataset.cursor = soundOn ? 'sound off' : 'sound on';
  };
  if (sbtn) {
    showSound();
    sbtn.addEventListener('click', () => {
      soundOn = !soundOn; try { localStorage.setItem('sound', soundOn ? 'on' : 'off'); } catch (e) {}
      showSound(); window.sfx('pop');
    });
  }
  document.addEventListener('click', e => {
    const t = e.target.closest && e.target.closest('.ball, .kimi, .lamp, .clock, .art-piece, a, button, [role="button"]');
    if (!t || t === sbtn || t.closest('.con-wrap')) return;     // the game has its own sounds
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
