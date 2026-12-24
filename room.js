/* Kimi's room: pick things up, throw them, kick the ball... and don't break the vase.
   Words Kimi says live in content.js (kimi.angry, kimi.picked). */
(function () {
  if (!window.gsap) return;
  const S = window.SITE, K = S.kimi || {};
  const $ = (q, el = document) => el.querySelector(q);
  const $$ = (q, el = document) => [...el.querySelectorAll(q)];
  const scene = $('.scene'); if (!scene) return;
  const say = t => window.kimiSay && window.kimiSay(t);
  const pick = list => list && list.length ? list[Math.floor(Math.random() * list.length)] : '';
  const FLOOR = 704;                      // where things rest (in room units)
  const unit = () => 1 / scene.getScreenCTM().a;   // screen pixels -> room units

  // On phones the furniture is rearranged to fit a tall screen: [what, move right, move down]
  const phoneSpots = [['.floor', 0, 140], ['[data-label="tv"]', -110, -110], ['[data-label="frame"]', -590, -110],
    ['.shelf', -720, 170], ['.vase', -720, 170], ['.shards', -720, 170], ['[data-label="easel"]', -310, 130],
    ['.kimi', -320, 170], ['[data-label="postbox"]', -665, 130], ['[data-label="suitcase"]', -590, 440],
    ['.plant', 90, 430], ['.ball', -26, 430], ['[data-label="journey"]', -135, 425],
    ['.clock', -565, 10], ['.lamp', -720, 170], ['.hstar-room', -110, -110], ['.deco-cny', -405, 160],
    ['.deco-tree', -110, -110], ['.hatrack', -720, 170], ['.snacks', -60, 175]];
  // On wide screens the furniture spreads out to use the empty space at the sides: [what, how far it moves out]
  // (-1 = all the way to the left edge, 1 = all the way to the right edge, 0 = stays put)
  const wideSpread = { '[data-label="tv"]': -.6, '.plant': -.75, '[data-label="journey"]': -.6, '.ball': -.4, '[data-label="easel"]': -.3,
    '[data-label="frame"]': .4, '.shelf': .6, '.vase': .6, '.shards': .6, '[data-label="suitcase"]': .3, '[data-label="postbox"]': .7,
    '.clock': .2, '.lamp': .6, '.hstar-room': -.6, '.deco-cny': -.25, '.deco-tree': -.6, '.hatrack': .6 };
  const spot = new Map();   // element -> how far it has been moved sideways
  let roomW = 1600, visL = 0, visR = 1600, lastP = null;
  const wraps = phoneSpots.map(([q, dx, dy]) => {
    const el = $(q, scene), w = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    el.before(w); w.append(el); return [el, w, dx, dy];
  });
  const phone = matchMedia('(max-width: 720px) and (orientation: portrait)');
  const arrange = () => {
    const p = phone.matches, modeChanged = p !== lastP; lastP = p; roomW = p ? 900 : 1600;
    scene.setAttribute('viewBox', p ? '0 0 900 1240' : '0 0 1600 900');
    // how much room is visible beyond the 1600-wide drawing on each side
    const r = scene.getBoundingClientRect(), m = scene.getScreenCTM();
    visL = 0; visR = roomW;
    if (m && r.width) { visL = Math.min(0, (r.left - m.e) / m.a); visR = Math.max(roomW, (r.right - m.e) / m.a); }
    const extra = p ? 0 : Math.min(420, Math.max(0, (visR - visL - 1600) / 2 - 40));
    wraps.forEach(([el, w, dx, dy]) => {
      const q = phoneSpots.find(s => s[1] === dx && s[2] === dy && $(s[0], scene) === el)[0];
      const wx = Math.round((wideSpread[q] || 0) * extra);
      w.setAttribute('transform', p ? `translate(${dx} ${dy})` : `translate(${wx} 0)`); spot.set(el, p ? dx : wx);
      if (modeChanged && el.classList.contains('drag')) gsap.set(el, { x: 0, y: 0 });
    });
    const t = $('[data-label="frame"] .obj-label', scene);
    t.setAttribute('x', p ? 1260 : 1150); t.setAttribute('y', p ? 440 : 300); t.setAttribute('text-anchor', p ? 'middle' : 'end');
  };
  arrange(); phone.addEventListener('change', arrange);
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(arrange, 150); });
  new MutationObserver(arrange).observe(document.body, { attributes: true, attributeFilter: ['data-view'] });
  // things can be dragged right up to the edges of the screen
  const minX = (el, b) => visL + 10 - b.x - spot.get(el), maxX = (el, b) => visR - 10 - (b.x + b.width) - spot.get(el);
  scene.addEventListener('dragstart', e => e.preventDefault());
  const kimi = $('.kimi'), vase = $('.vase'), shards = $('.shards'), ball = $('.ball');
  // Kimi (and her speech bubble) is drawn last, so furniture never covers her or what she says
  scene.appendChild(kimi.parentNode === scene ? kimi : kimi.parentNode);
  let broken = false;

  // where each item normally rests
  const home = new Map();
  $$('.drag', scene).forEach(el => {
    const b = el.getBBox();
    home.set(el, { box: b, rest: el === vase ? 0 : 0, floorDy: FLOOR - (b.y + b.height) });
  });

  $$('.drag', scene).forEach(el => {
    let sx, sy, ox, oy, moved = false, lastX = 0, lastT = 0, vx = 0, backT;
    const info = home.get(el);
    // on phones the room is small, so anything you move slides back to its own spot after a few seconds (no overlaps)
    const backHome = () => {
      clearTimeout(backT);
      if (!phone.matches) return;
      if (el === kimi) { if (window.kimiHomeLater) window.kimiHomeLater(4000); return; }
      backT = setTimeout(() => {
        if (el.dataset.dragged || (el === vase && broken)) return;
        gsap.to(el, { x: 0, y: 0, rotation: 0, duration: .9, ease: 'power2.inOut' });
        if (el === ball) gsap.to($('.ball-spin'), { rotation: 0, duration: .9, ease: 'power2.inOut' });
      }, 4000);
    };

    el.addEventListener('pointerdown', e => {
      if (e.button !== 0 || (el === vase && broken)) return;
      clearTimeout(backT);
      el.setPointerCapture(e.pointerId);
      gsap.killTweensOf(el);
      sx = e.clientX; sy = e.clientY; ox = gsap.getProperty(el, 'x'); oy = gsap.getProperty(el, 'y');
      moved = false; lastX = e.clientX; lastT = performance.now(); vx = 0;
    });

    el.addEventListener('pointermove', e => {
      if (!el.hasPointerCapture || !el.hasPointerCapture(e.pointerId)) return;
      const k = unit(), dx = (e.clientX - sx) * k, dy = (e.clientY - sy) * k;
      if (!moved && Math.hypot(dx, dy) < 8) return;
      if (!moved) {
        moved = true; el.dataset.dragged = 1; document.body.classList.add('grabbing');
        if (el === kimi) say(pick(K.picked));
      }
      const now = performance.now();
      vx = ((e.clientX - lastX) * k) / Math.max(8, now - lastT) * 16; lastX = e.clientX; lastT = now;
      const b = info.box, x = gsap.utils.clamp(minX(el, b), maxX(el, b), ox + dx);
      const maxY = el === vase ? FLOOR - (b.y + b.height) : 0;
      gsap.set(el, { x, y: Math.min(maxY, oy + dy), rotation: gsap.utils.clamp(-25, 25, vx * 1.5), transformOrigin: '50% 100%' });
      if (el === ball) gsap.set($('.ball-spin'), { rotation: x * 1.7, transformOrigin: '50% 50%' });
    });

    const drop = e => {
      if (el.hasPointerCapture && el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId);
      document.body.classList.remove('grabbing');
      if (!moved) return;
      const b = info.box, x0 = gsap.getProperty(el, 'x'), y0 = gsap.getProperty(el, 'y');
      const tx = gsap.utils.clamp(minX(el, b), maxX(el, b), x0 + vx * 14);
      let ground = 0;
      if (el === vase) {
        const cx = b.x + b.width / 2 + tx + spot.get(el), sh = spot.get($('.shelf', scene)) || 0, onShelf = cx > 1400 + sh && cx < 1560 + sh && y0 <= 12;
        ground = onShelf ? 0 : info.floorDy;
      }
      const dist = ground - y0, fragile = el === vase && dist > 60;
      gsap.to(el, { x: tx, duration: .6, ease: 'power2.out' });
      gsap.to(el, { y: ground, rotation: 0, duration: gsap.utils.clamp(.25, .8, Math.sqrt(Math.max(1, dist)) / 26),
        ease: fragile ? 'power2.in' : 'bounce.out', onComplete: () => {
          if (fragile) smash(); else backHome();
          if (el === kimi && !fragile) {
            say(pick(K.landed || ['boing!']));
            const pic0 = kimi.classList.contains('has-img') ? $('.kimi-img') : $('.kimi-doodle');   // squash on landing
            const pic = pic0.closest('.k-body') || pic0;
            gsap.timeline().to(pic, { scaleY: .78, scaleX: 1.15, duration: .1, ease: 'power2.out', transformOrigin: '50% 100%' })
              .to(pic, { scaleY: 1, scaleX: 1, duration: .6, ease: 'elastic.out(1.2, .35)' });
            if (window.sfx) window.sfx('land');
          }
        } });
      if (el === ball) gsap.to($('.ball-spin'), { rotation: tx * 1.7, duration: .6, ease: 'power2.out' });
      setTimeout(() => delete el.dataset.dragged, 60);
    };
    el.addEventListener('pointerup', drop);
    el.addEventListener('pointercancel', drop);
    // iPhones: stop Safari from treating an upward drag as scrolling the page, so you can lift things up
    el.addEventListener('touchmove', e => { if (e.cancelable) e.preventDefault(); }, { passive: false });
    // a drag shouldn't count as a click on links
    el.addEventListener('click', e => { if (el.dataset.dragged) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
  });

  // ---- Kimi walks to a spot on the floor (used when you tap the floor, or a snack) ----
  window.kimiWalk = (clientX, done) => {
    const m = scene.getScreenCTM(); if (!m || kimi.dataset.dragged) return;
    const b = home.get(kimi).box, sp = spot.get(kimi) || 0;
    walkX(gsap.utils.clamp(minX(kimi, b), maxX(kimi, b), (clientX - m.e) / m.a - (b.x + b.width / 2) - sp), done);
  };
  // on phones the room is narrow, so Kimi waddles back to her own spot after a little while
  let homeT;
  window.kimiHomeLater = (wait = 3500) => {
    clearTimeout(homeT);
    if (!phone.matches) return;
    homeT = setTimeout(() => { if (document.body.dataset.view !== 'room') return; if (!kimi.dataset.dragged && Math.abs(gsap.getProperty(kimi, 'x')) > 20) walkX(0, () => window.kimiFace && window.kimiFace(1)); }, wait);
  };
  const walkX = (tx, done) => {
    const cur = gsap.getProperty(kimi, 'x'), dist = Math.abs(tx - cur);
    if (dist < 20) { if (done) done(); return; }
    if (window.kimiFace) window.kimiFace(tx > cur ? -1 : 1);
    gsap.killTweensOf(kimi);
    const dur = gsap.utils.clamp(.5, 2.6, dist / 360), steps = Math.max(2, Math.round(dur / .2)) * 2;
    gsap.to(kimi, { x: tx, duration: dur, ease: 'none', onComplete: () => { gsap.to(kimi, { y: 0, rotation: 0, duration: .15 }); if (done) done(); } });
    gsap.fromTo(kimi, { rotation: -6 }, { rotation: 6, duration: dur / steps, repeat: steps - 1, yoyo: true, ease: 'sine.inOut', transformOrigin: '50% 100%' });   // waddle
    gsap.fromTo(kimi, { y: 0 }, { y: -12, duration: dur / steps, repeat: steps - 1, yoyo: true, ease: 'sine.out' });   // little steps
  };

  // ---- kick the ball ----
  ball.addEventListener('click', () => {
    if (ball.dataset.dragged) return;
    const b = home.get(ball).box, x0 = gsap.getProperty(ball, 'x');
    let dir = Math.random() < .5 ? -1 : 1;
    let tx = x0 + dir * gsap.utils.random(220, 420);
    const min = minX(ball, b), max = maxX(ball, b);
    if (tx < min || tx > max) tx = x0 - dir * gsap.utils.random(220, 420);
    tx = gsap.utils.clamp(min, max, tx);
    gsap.to(ball, { x: tx, duration: 1.3, ease: 'power2.out' });
    gsap.timeline().to(ball, { y: -160, duration: .35, ease: 'power2.out' }).to(ball, { y: 0, duration: .9, ease: 'bounce.out' });
    gsap.to($('.ball-spin'), { rotation: tx * 1.7, duration: 1.3, ease: 'power2.out', transformOrigin: '50% 50%' });
    if (Math.random() < .3) say('nice kick!');
    if (phone.matches) gsap.to(ball, { x: 0, duration: 1.2, delay: 3.5, ease: 'power2.inOut', overwrite: false,
      onStart: () => gsap.to($('.ball-spin'), { rotation: 0, duration: 1.2, ease: 'power2.inOut' }) });   // rolls back home on phones
  });

  // ---- the vase breaks ----
  function smash() {
    broken = true;
    const b = home.get(vase).box, cx = b.x + b.width / 2 + gsap.getProperty(vase, 'x');
    gsap.set(vase, { opacity: 0, pointerEvents: 'none' });
    const ns = 'http://www.w3.org/2000/svg';
    shards.innerHTML = '';
    for (let i = 0; i < 9; i++) {
      const p = document.createElementNS(ns, 'path');
      const s = gsap.utils.random(10, 22);
      p.setAttribute('d', `M0 0 L${s} ${-s * .4} L${s * .7} ${s * .6} Z`);
      p.setAttribute('fill', i % 3 ? 'var(--cobalt)' : '#F4B6C2');
      p.setAttribute('stroke', 'var(--ink)'); p.setAttribute('stroke-width', 3); p.setAttribute('stroke-linejoin', 'round');
      shards.appendChild(p);
      gsap.fromTo(p, { x: cx, y: FLOOR - 8, rotation: 0 },
        { x: cx + gsap.utils.random(-110, 110), y: FLOOR - gsap.utils.random(2, 14), rotation: gsap.utils.random(-200, 200),
          duration: .7, ease: 'power3.out' });
      gsap.fromTo(p, { y: FLOOR - 8 }, { keyframes: [{ y: FLOOR - gsap.utils.random(40, 90), duration: .25, ease: 'power2.out' }, { y: FLOOR - gsap.utils.random(2, 14), duration: .35, ease: 'bounce.out' }] });
    }
    shards.dataset.cursor = 'tidy up';
    if (window.sfx) window.sfx('crash');
    angry(true);
    say(pick(K.angry));
    clearTimeout(smash.t); smash.t = setTimeout(tidy, 15000);
  }
  function tidy() {
    if (!broken) return;
    broken = false; clearTimeout(smash.t);
    gsap.to($$('path', shards), { opacity: 0, scale: 0, duration: .3, stagger: .03, onComplete: () => { shards.innerHTML = ''; } });
    delete shards.dataset.cursor;
    gsap.set(vase, { x: 0, y: -40, opacity: 0, pointerEvents: 'auto' });
    gsap.to(vase, { y: 0, opacity: 1, duration: .6, ease: 'bounce.out', delay: .3 });
    angry(false);
    say('thank you. glued it back');
  }
  shards.addEventListener('click', tidy);

  // ---- angry Kimi ----
  const mark = $('.kimi-angry');
  function angry(on) {
    gsap.to(mark, { opacity: on ? 1 : 0, scale: on ? 1 : .4, duration: .3, ease: 'back.out(3)', transformOrigin: '50% 50%' });
    if (on) {
      gsap.fromTo(mark, { scale: 1 }, { scale: 1.25, repeat: 7, yoyo: true, duration: .35 });
      const art0 = $('.kimi-img') && kimi.classList.contains('has-img') ? $('.kimi-img') : $('.kimi-doodle');
      const art = art0.closest('.k-body') || art0;
      gsap.fromTo(art, { x: -6 }, { x: 6, repeat: 9, yoyo: true, duration: .06, ease: 'none', onComplete: () => gsap.set(art, { x: 0 }) });
    }
  }
  gsap.set(mark, { opacity: 0 });
})();
