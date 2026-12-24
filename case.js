/* Fills case.html with one campaign from content.js. You shouldn't need to edit this file. */
(function () {
  const S = window.SITE;
  const $ = (q, el = document) => el.querySelector(q);
  const $$ = (q, el = document) => [...el.querySelectorAll(q)];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const id = new URLSearchParams(location.search).get('c');
  const i = Math.max(0, S.work.findIndex(w => w.id === id));
  const w = S.work[i], next = S.work[(i + 1) % S.work.length];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  document.title = w.title + ', ' + S.name;
  $$('[data-fill]').forEach(el => { el.textContent = el.dataset.fill.split('.').reduce((o, k) => o && o[k], S) || ''; });
  $$('[data-href="resume"]').forEach(a => a.href = S.resume);
  const mail = $('[data-href="mailto"]'); mail.href = 'mailto:' + S.email; mail.textContent = S.email;
  $('.year').textContent = new Date().getFullYear();

  $('.case-title').textContent = w.title;
  $('.case-client').textContent = `${w.client}, ${w.year}`;
  $('.case-result').textContent = w.result;
  $('.c-brief').textContent = w.brief;
  $('.c-did').textContent = w.did;
  $('.c-outcome').textContent = w.outcome;
  // Links: videos and sites, each with its platform logo and number
  const I = window.ICONS || {}, N = window.ICON_NAMES || {};
  const links = (w.links || []).filter(l => l.url);
  if (links.length) $('.c-video').innerHTML = `<ul class="watch">${links.map(l => `
    <li><a class="watch-link" href="${esc(l.url)}" target="_blank" rel="noopener" data-cursor="${l.platform === 'web' || l.platform === 'telegram' ? 'open' : 'watch'}">
      <span class="watch-ico">${I[l.platform] || I.web}</span>
      <span class="watch-txt"><b>${esc(l.label || N[l.platform] || 'Link')}</b><small>${esc([N[l.platform], l.stat].filter(Boolean).join(', '))}</small></span>
    </a></li>`).join('')}</ul>`;
  else if (w.video) $('.c-video').innerHTML = `<a class="btn" href="${esc(w.video)}" target="_blank" rel="noopener" data-cursor="watch">Watch it</a>`;

  // Scroll story pictures: the first three go with brief / what I did / what happened.
  // Each picture is { src, caption } (a plain "images/x.jpg" also works). Pictures are never cropped.
  const pics = (w.images || []).filter(Boolean).map(p => typeof p === 'string' ? { src: p, caption: '' } : p);
  // Pictures named ph-... are phone screenshots: they show as a phone, with no card around them.
  const isPhone = src => /\/ph-/.test(src);
  const labels = ['The brief', 'What I did', 'What happened'];
  const steps = labels.map((l, n) => pics[Math.min(n, pics.length - 1)]).filter(Boolean);
  $('.story-pics').innerHTML = steps.map(p => isPhone(p.src)
    ? `<div class="story-pic phone-shot"><img src="${esc(p.src)}" alt="${esc(p.caption)}"></div>`
    : `<img class="story-pic" src="${esc(p.src)}" alt="${esc(p.caption)}">`).join('');
  if (!steps.length) $('.story-stage').remove();
  // Any extra pictures (4th onwards) show in a gallery underneath, whole, with their captions
  const extra = pics.slice(3);
  $('.case-pics').innerHTML = extra.map(p => `<figure class="case-pic${isPhone(p.src) ? ' phone-pic' : ''}"><img src="${esc(p.src)}" alt="${esc(p.caption || w.title)}" loading="lazy">${p.caption ? `<figcaption>${esc(p.caption)}</figcaption>` : ''}</figure>`).join('');
  if (!extra.length) $('.case-pics').remove();

  // On phones, two or more phone screenshots become one TikTok-style phone you swipe up through (swipe.js),
  // instead of a long stack of phones. Big screens keep the picture that changes as you read.
  const phoneShots = pics.filter(p => isPhone(p.src));
  if (window.ttSwiper && phoneShots.length > 1 && matchMedia('(max-width: 720px)').matches) {
    const box = document.createElement('div'); box.className = 'case-tt';
    box.innerHTML = '<div class="case-tt-phone"></div><p class="case-tt-cap" aria-live="polite"></p>';
    const stage = $('.story-stage');
    if (stage) stage.after(box); else $('.case-story').appendChild(box);
    $$('.story-pic.phone-shot').forEach(el => el.classList.add('tt-hide'));
    $$('.case-pic.phone-pic').forEach(el => el.classList.add('tt-hide'));
    if (stage && !$$('.story-pic:not(.tt-hide)').length) stage.classList.add('tt-hide');
    const cp = $('.case-pics'); if (cp && !$$('.case-pic:not(.tt-hide)', cp).length) cp.classList.add('tt-hide');
    const byCover = src => (S.videos || []).find(v => v.cover === src);
    const capEl = $('.case-tt-cap', box);
    window.ttSwiper($('.case-tt-phone', box), phoneShots.map(p => {
      const v = byCover(p.src); return { src: p.src, alt: p.caption || w.title, id: v ? window.tiktokId(v.link) : '' };
    }), n => { capEl.textContent = phoneShots[n].caption || ''; });
  }

  // Which step are we on? Swap the picture and caption, and reshape the card to fit the picture
  const storyPics = $$('.story-pic'), storyN = $('.story-n'), frame = $('.story-frame'), cap = $('.story-cap');
  const ratio = el => { const im = el.tagName === 'IMG' ? el : $('img', el); return im && im.naturalWidth ? im.naturalWidth / im.naturalHeight : 4 / 5; };
  let cur = 0;
  const setStep = n => {
    cur = n;
    $$('.case-block').forEach((b, k) => b.classList.toggle('on', k === n));
    $$('.story-tabs button').forEach((b, k) => { b.classList.toggle('on', k === n); b.setAttribute('aria-current', k === n ? 'step' : 'false'); });
    $$('.rail-dot').forEach((d, k) => d.classList.toggle('on', k <= n));
    if (!storyPics.length) return;
    const k2 = Math.min(n, storyPics.length - 1), p = storyPics[k2];
    storyPics.forEach((q, k) => q.classList.toggle('on', k === k2));
    frame.classList.toggle('is-phone', p.classList.contains('phone-shot'));
    frame.style.setProperty('--ar', ratio(p));
    if (cap) cap.textContent = steps[k2].caption || '';
    storyN.textContent = n + 1;
  };
  $$('.story-pics img').forEach(im => im.addEventListener('load', () => setStep(cur)));
  setStep(0);
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) setStep(+e.target.dataset.step); }),
      { rootMargin: '-45% 0px -45% 0px' });
    $$('.case-block').forEach(b => io.observe(b));
  }

  // Phone tabs: tap one to jump to that part of the story
  $$('.story-tabs button').forEach(b => b.addEventListener('click', () => {
    const block = $(`.case-block[data-step="${b.dataset.go}"]`);
    const top = block.getBoundingClientRect().top + scrollY - (innerHeight * .25);
    scrollTo({ top, behavior: reduce ? 'auto' : 'smooth' });
  }));

  // Big screens: the line beside the story fills as you read, and Kimi walks down it
  const steps3 = $('.story-steps'), rail = $('.story-rail');
  if (steps3 && rail) {
    const blocks = $$('.case-block'), dots = $$('.rail-dot'), fill = $('.rail-fill'), rk = $('.rail-kimi');
    const placeDots = () => blocks.forEach((b, k) => { if (dots[k]) dots[k].style.top = (b.offsetTop + b.offsetHeight / 2) + 'px'; });
    let ticking = false;
    const update = () => {
      ticking = false;
      const r = steps3.getBoundingClientRect(), first = blocks[0], last = blocks[blocks.length - 1];
      const startY = first.offsetTop + first.offsetHeight / 2, endY = last.offsetTop + last.offsetHeight / 2;
      const y = Math.min(endY, Math.max(startY, innerHeight / 2 - r.top));
      fill.style.height = y + 'px'; rk.style.top = y + 'px';
    };
    placeDots(); update();
    addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    addEventListener('resize', () => { placeDots(); update(); });
    addEventListener('load', () => { placeDots(); update(); });
  }

  const nx = $('.case-next');
  nx.href = 'case.html?c=' + encodeURIComponent(next.id);
  nx.dataset.cursor = 'next';
  $('.case-next-title').textContent = next.title;

  if (!window.gsap || reduce) return;
  gsap.registerPlugin(ScrollTrigger);

  // title letters tumble in
  const t = $('.case-title'), words = t.textContent.split(' ');
  t.setAttribute('aria-label', t.textContent);
  t.innerHTML = words.map(wd => `<span style="white-space:nowrap" aria-hidden="true">${[...wd].map(c => `<span class="ch">${esc(c)}</span>`).join('')}</span>`).join(' ');
  gsap.from('.case-title .ch', { yPercent: 120, rotate: () => gsap.utils.random(-20, 20), opacity: 0, stagger: .025, duration: .8, ease: 'back.out(2)', delay: .35 });
  gsap.from(['.case-client', '.case-result', '.case-back'], { y: 20, opacity: 0, stagger: .08, duration: .6, delay: .7 });

  // the wave under the title keeps moving
  const wave = $('.case-wave .wave-path'); let k = 0;
  gsap.ticker.add(() => { k += .02; const a = 18 * Math.sin(k), b = 18 * Math.cos(k * .8);
    wave.setAttribute('d', `M0 60 Q200 ${40 + a} 400 60 T800 ${60 + b} T1200 ${60 - a} T1600 60 V120 H0Z`); });

  // story blocks slide in as you reach them

  // pictures: paper cards that tilt under the mouse, and drift at different speeds
  $$('.case-pic').forEach((p, n) => {
    p.addEventListener('pointermove', e => {
      const r = p.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      gsap.to(p.firstElementChild, { rotateY: x * 20, rotateX: -y * 20, scale: 1.03, transformPerspective: 700, duration: .4 });
    });
    p.addEventListener('pointerleave', () => gsap.to(p.firstElementChild, { rotateY: 0, rotateX: 0, scale: 1, duration: .6, ease: 'elastic.out(1, .5)' }));
  });

  // Kimi peeks up from behind "next campaign"
  gsap.fromTo('.case-next-kimi', { yPercent: 100 }, { yPercent: 20, ease: 'none', scrollTrigger: { trigger: '.case-next', start: 'top bottom', end: 'bottom bottom', scrub: true } });
})();
addEventListener('scroll', () => document.body.classList.toggle('scrolled', scrollY > 80), { passive: true });
