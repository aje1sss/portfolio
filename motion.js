/* Movement and interactive effects. Uses GSAP (free) loaded in index.html.
   Everything here is extra: if it fails to load, the site still works. */
(function () {
  const S = window.SITE;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(pointer: fine)').matches;
  const $ = (q, el = document) => el.querySelector(q);
  const $$ = (q, el = document) => [...el.querySelectorAll(q)];
  if (!window.gsap) return;

  /* ---------- Room: things shift with the mouse (depth) ---------- */
  const scene = $('.scene');
  if (!reduce && fine) {
    // only the things on the wall drift; floor things can be dragged instead
    const layers = [[$('[data-label="tv"]', scene), 0.6], [$('[data-label="frame"]', scene), 0.6]];
    const setters = layers.map(([el, d]) => [gsap.quickTo(el, 'x', { duration: .8, ease: 'power3' }), d]);
    $('.hero').addEventListener('pointermove', e => {
      const nx = e.clientX / innerWidth - .5;
      setters.forEach(([sx, d]) => sx(nx * -24 * d));
    });
  }

  /* ---------- Room: click the wall or floor to blow bubbles ---------- */
  const bubbleBox = $('.bubbles');
  const blow = (x, y, n = 6) => {
    if (reduce) return;
    for (let i = 0; i < n; i++) {
      const b = document.createElement('span'), s = 10 + Math.random() * 26;
      b.className = 'bubble'; b.style.width = b.style.height = s + 'px';
      b.style.left = x - s / 2 + 'px'; b.style.top = y - s / 2 + 'px';
      bubbleBox.appendChild(b);
      gsap.to(b, { y: -(160 + Math.random() * 260), x: (Math.random() - .5) * 120, scale: .6 + Math.random() * .6,
        opacity: 0, duration: 1.6 + Math.random(), ease: 'power1.out', delay: i * .04, onComplete: () => b.remove() });
    }
  };
  $('.hero').addEventListener('click', e => {
    if (e.target.closest('a, button, .drag, [role="button"]')) return;
    const r = bubbleBox.getBoundingClientRect();
    blow(e.clientX - r.left, e.clientY - r.top, e.target.closest('.kimi') ? 4 : 7);
  });

  /* ---------- Room: Kimi hops when clicked ---------- */
  const kimiPic = () => $('.kimi .k-body') || $('.kimi-img');
  $('.kimi').addEventListener('click', () => {
    if (reduce || $('.kimi').dataset.dragged) return;
    const kimi = kimiPic();
    gsap.timeline()
      .to(kimi, { y: -40, scaleY: 1.05, duration: .22, ease: 'power2.out', transformOrigin: '50% 100%' })
      .to(kimi, { y: 0, scaleY: .92, duration: .2, ease: 'power2.in' })
      .to(kimi, { scaleY: 1, duration: .35, ease: 'elastic.out(1, .4)' });
  });

  /* ---------- The sea: the wave keeps moving ---------- */
  if (!reduce) {
    const wave = $('.wave-path'); let t = 0;
    gsap.ticker.add(() => {
      t += .02; const a = 18 * Math.sin(t), b = 18 * Math.cos(t * .8);
      wave.setAttribute('d', `M0 60 Q200 ${40 + a} 400 60 T800 ${60 + b} T1200 ${60 - a} T1600 60 V120 H0Z`);
    });
  }

  /* ---------- Section titles: split into letters (views.js animates them when a screen opens) ---------- */
  $$('.section-title').forEach(h => {
    const walk = node => [...node.childNodes].forEach(n => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(word => {
          if (/^\s+$/.test(word) || !word) { frag.append(word); return; }
          const w = document.createElement('span'); w.style.whiteSpace = 'nowrap';
          [...word].forEach(c => { const s = document.createElement('span'); s.className = 'ch'; s.textContent = c; w.append(s); });
          frag.append(w);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1) walk(n);
    });
    h.setAttribute('aria-label', h.textContent); walk(h);
    $$('.ch', h).forEach(c => c.setAttribute('aria-hidden', 'true'));
  });

  /* ---------- Campaigns: a preview card follows the mouse ---------- */
  const peek = $('.peek');
  if (fine && !reduce) {
    const px = gsap.quickTo(peek, 'x', { duration: .5, ease: 'power3' }), py = gsap.quickTo(peek, 'y', { duration: .5, ease: 'power3' });
    const rot = gsap.quickTo(peek, 'rotation', { duration: .6, ease: 'power3' });
    let lastX = 0;
    const colours = ['var(--pink)', 'var(--mango)', 'var(--white)', 'var(--kimi)', 'var(--pink)'];
    $$('.work-item').forEach((item, i) => {
      const t = $('.work-row', item), w = S.work[i];
      let shown = false;
      t.addEventListener('pointermove', e => {          // waits for a real mouse move, so it never pops up by itself
        if (shown || !(e.movementX || e.movementY)) return; shown = true;
        if (+gsap.getProperty(peek, 'opacity') < .05) { px(e.clientX + 24, e.clientX + 24); const y = e.clientY - peek.offsetHeight / 2; py(y, y); lastX = e.clientX; }
        const src = (w.images || []).find(Boolean);
        peek.innerHTML = src ? `<img src="${src}" alt="">` : `<div class="ph">${w.title}</div>`;
        peek.style.background = colours[i % colours.length];
        gsap.to(peek, { opacity: 1, scale: 1, duration: .35, ease: 'back.out(1.8)' });
      });
      t.addEventListener('pointerleave', () => { shown = false; });
      t.addEventListener('pointerleave', () => gsap.to(peek, { opacity: 0, scale: .6, duration: .25 }));
      t.addEventListener('click', () => gsap.to(peek, { opacity: 0, scale: .6, duration: .2 }));
    });
    const hidePeek = () => gsap.to(peek, { opacity: 0, scale: .6, duration: .2, overwrite: 'auto' });
    addEventListener('scroll', hidePeek, { passive: true });
    $('.work-list').addEventListener('pointerleave', hidePeek);
    addEventListener('pointermove', e => {
      px(e.clientX + 24); py(e.clientY - peek.offsetHeight / 2);
      rot(gsap.utils.clamp(-12, 12, (e.clientX - lastX) * .8)); lastX = e.clientX;
    }, { passive: true });

  }

  /* ---------- Art: slide sideways with the mouse wheel, or grab and drag ---------- */
  const strip = $('.art-strip');
  if (fine) {
    strip.classList.add('grab');
    strip.addEventListener('wheel', e => {
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY) || e.ctrlKey) return;
      const max = strip.scrollWidth - strip.clientWidth;
      if ((e.deltaY < 0 && strip.scrollLeft <= 0) || (e.deltaY > 0 && strip.scrollLeft >= max - 1)) return;
      e.preventDefault(); strip.scrollLeft += e.deltaY * (e.deltaMode ? 30 : 1);
    }, { passive: false });
    let down = false, moved = false, sx = 0, sl = 0;
    strip.addEventListener('dragstart', e => e.preventDefault());
    strip.addEventListener('pointerdown', e => { if (e.button) return; down = true; moved = false; sx = e.clientX; sl = strip.scrollLeft; });
    addEventListener('pointermove', e => { if (!down) return; const d = e.clientX - sx; if (Math.abs(d) > 6) moved = true; if (moved) strip.scrollLeft = sl - d; });
    addEventListener('pointerup', () => { down = false; });
    strip.addEventListener('click', e => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
  }

  /* ---------- Little Kimi keeps you company outside the room ---------- */
  const mini = $('.mini-kimi'), miniBubble = $('.mini-bubble');
  const tips = (S.kimi && S.kimi.tips) || {};
  let tipTimer, view = 'room';
  const tip = text => {
    if (!text) return;
    miniBubble.textContent = text; miniBubble.classList.add('show');
    clearTimeout(tipTimer); tipTimer = setTimeout(() => miniBubble.classList.remove('show'), 2800);
  };
  window.miniTip = tip;
  window.miniShow = v => {
    view = v; miniBubble.classList.remove('show');
    gsap.set(peek, { opacity: 0 });
    gsap.to(mini, { bottom: v === 'room' ? -140 : -8, duration: reduce ? 0 : .5, ease: 'power3.out', overwrite: 'auto' });
    // On phones little Kimi only talks when tapped, so her bubble never sits on top of what you're reading
    if (v !== 'room' && !matchMedia('(max-width: 720px)').matches && !wouldCover(v)) tip(tips[v]);
  };
  // on smaller laptops and tablets her bubble would land on top of words, so there she waits to be tapped
  const wouldCover = v => {
    const m = mini.offsetWidth, right = innerWidth - m * .85, left = right - 250, bottom = innerHeight - m * .8, top = bottom - 70;
    return [...document.querySelectorAll('#' + v + ' :is(h2, h3, h4, p, li, a, button, dt, dd, figcaption, b, span)')].some(el => {
      if (!el.textContent.trim()) return false;
      const r = el.getBoundingClientRect();
      return r.width && r.right > left && r.left < right && r.bottom > top && r.top < bottom;
    });
  };
  mini.addEventListener('click', () => tip(tips[view]));
})();
