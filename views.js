/* The room is the home page. Clicking furniture opens that part of the site on its own screen.
   #work = suitcase, #art = easel, #videos = TV, #about = photo frame, #contact = postbox,
   #journey = the little game console (the climbing game, journey.js).
   The browser's Back button and the Esc key both take you back to the room. */
(function () {
  const S = window.SITE, G = window.gsap;
  const $ = q => document.querySelector(q);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const names = { work: 'Campaigns', art: 'Design', videos: 'Videos', about: 'About', contact: 'Say hello', journey: 'My journey' };
  const fromHash = () => { const h = location.hash.slice(1); return names[h] ? h : 'room'; };
  const pt = $('.pt');
  let last = 'room', run = 0, timers = [];
  history.scrollRestoration = 'manual';

  function show(view, moveFocus) {
    const before = document.body.dataset.view;
    document.body.dataset.view = view;
    document.title = (names[view] ? names[view] + ', ' : '') + S.name + (names[view] ? '' : ', portfolio');
    scrollTo({ top: 0, behavior: 'instant' });
    if (window.miniShow) window.miniShow(view);
    if (view === 'room') {
      if (moveFocus && names[before]) { const f = $(`.scene a[href="#${before}"]`); if (f) f.focus({ preventScroll: true }); }
      return;
    }
    const h = $('#' + view + ' .view-title');
    if (moveFocus && h) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
    const letters = document.querySelectorAll('#' + view + ' .ch');
    if (G && !reduce && letters.length) G.fromTo(letters, { yPercent: 60, opacity: 0 },
      { yPercent: 0, opacity: 1, duration: .45, ease: 'power3.out', stagger: .015, delay: moveFocus ? .25 : .1 });
  }

  function go() {
    const view = fromHash();
    if (view === last) return;
    last = view;
    const lb = $('.lightbox'); if (lb && lb.open) lb.close();
    if (!G || reduce) return show(view, true);
    const me = ++run; let swapped = false;
    timers.forEach(clearTimeout); G.killTweensOf(pt);
    const swap = () => {
      if (swapped || me !== run) return; swapped = true;
      show(view, true);
      G.to(pt, { yPercent: -120, duration: .5, ease: 'power3.inOut', overwrite: true, onComplete: hide });
    };
    const hide = () => { if (me === run) { G.killTweensOf(pt); G.set(pt, { visibility: 'hidden' }); } };
    G.set($('.pt-kimi'), { x: 0, rotation: 0 });
    if (window.sfx) window.sfx('whoosh');
    G.fromTo(pt, { yPercent: 120, visibility: 'visible' }, { yPercent: 0, duration: .45, ease: 'power3.inOut', onComplete: swap });
    timers = [setTimeout(swap, 800), setTimeout(hide, 1700)];   // safety net if animation is paused
  }

  last = fromHash();
  show(last, false);
  addEventListener('hashchange', go);
  addEventListener('keydown', e => {
    if (e.key === 'Escape' && last !== 'room' && !$('.lightbox').open) location.hash = 'top';
  });
})();
