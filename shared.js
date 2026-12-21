/* Used on every page: the bubble cursor and the watery page transition. */
(function () {
  const $ = (q, el = document) => el.querySelector(q);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(pointer: fine)').matches;
  const G = window.gsap;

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
    G.set(pt, { yPercent: 120, visibility: 'visible' });
    G.fromTo($('.pt-kimi', pt), { x: '-40vw', rotation: -10 }, { x: '0vw', rotation: 0, duration: .7, ease: 'power2.out' });
    G.to(pt, { yPercent: 0, duration: .65, ease: 'power3.inOut', onComplete: () => { location.href = url.href; } });
  });
  addEventListener('pageshow', e => { if (e.persisted) G.set(pt, { visibility: 'hidden' }); });
})();
