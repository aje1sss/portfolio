/* Builds the page from content.js. You shouldn't need to edit this file. */
(function () {
  const S = window.SITE;
  const $ = (q, el = document) => el.querySelector(q);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const get = path => path.split('.').reduce((o, k) => o && o[k], S);
  const pic = (src, alt, label) => src
    ? `<img src="${esc(src)}" alt="${esc(alt)}" loading="lazy">`
    : `<div class="ph" role="img" aria-label="${esc(alt)}">${esc(label || 'Add a picture in content.js')}</div>`;

  // Simple text fills
  document.querySelectorAll('[data-fill]').forEach(el => { el.textContent = get(el.dataset.fill) || ''; });
  document.querySelectorAll('[data-href="resume"]').forEach(a => a.href = S.resume);
  const mail = $('[data-href="mailto"]'); mail.href = 'mailto:' + S.email; mail.textContent = S.email;
  $('.year').textContent = new Date().getFullYear();
  document.title = S.name + ', portfolio';

  // Work list: each campaign opens its own page (case.html)
  $('.work-list').innerHTML = S.work.map((w, i) => `
    <li class="work-item">
      <a class="work-row" href="case.html?c=${encodeURIComponent(w.id)}" data-cursor="read" data-i="${i}">
        <span class="work-title">${esc(w.title)}</span>
        <span class="work-go" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 12h13M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg></span>
        <span class="work-meta"><span class="work-client">${esc(w.client)}, ${esc(w.year)}</span><span class="work-result">${esc(w.result)}</span></span>
      </a>
    </li>`).join('');

  // Art
  $('.art-strip').innerHTML = S.art.map(a => `
    <figure class="art-piece${a.fit === 'contain' ? ' fit' : ''}" data-cursor="drag"><div class="art-frame">${pic(a.image, a.title, a.title)}
      <figcaption><b>${esc(a.title)}</b><span>${esc(a.medium)}</span></figcaption></div></figure>`).join('');

  // Videos
  const I = window.ICONS || {}, N = window.ICON_NAMES || {};
  if (S.videosIntro) $('.videos-intro').textContent = S.videosIntro;
  // One TikTok-style phone: swipe up for the next video. The words beside it change with each video.
  const vids = S.videos.filter(v => v.cover || v.file);
  const vbox = $('.phones');
  vbox.innerHTML = '<div class="tt-host"></div><div class="tt-info" aria-live="polite"></div>';
  const info = $('.tt-info', vbox);
  const showInfo = i => {
    const v = vids[i], camp = v.campaign && S.work.find(w => w.id === v.campaign);
    info.innerHTML = `
      ${v.stat ? `<p class="tt-stat">${I[v.platform] || ''}<b>${esc(v.stat)}</b></p>` : ''}
      <h3 class="tt-title">${esc(v.title)}</h3>
      ${v.from ? `<p class="tt-from">${esc(v.from)}</p>` : ''}
      ${v.role ? `<p class="tt-role">${esc(v.role)}</p>` : ''}
      <div class="tt-actions">
        ${v.link ? `<a class="btn" href="${esc(v.link)}" target="_blank" rel="noopener" data-cursor="watch">${I[v.platform] || ''} Open in ${esc(N[v.platform] || 'app')}</a>` : ''}
        ${camp ? `<a class="btn tt-camp" href="case.html?c=${encodeURIComponent(camp.id)}" data-cursor="read">The campaign</a>` : ''}
      </div>
      <p class="tt-tip">Tap the video to play it, double-tap for hearts</p>`;
    if (window.gsap && !matchMedia('(prefers-reduced-motion: reduce)').matches) gsap.from(info.children, { y: 12, opacity: 0, duration: .35, stagger: .04, ease: 'power2.out' });
  };
  if (window.ttSwiper && vids.length) window.ttSwiper($('.tt-host', vbox), vids.map(v => ({ src: v.cover, alt: v.title, id: window.tiktokId(v.link) })), showInfo);

  // About
  $('.about-photo').innerHTML = pic(S.about.photo, 'Photo of ' + S.name, 'Add your photo');
  $('.about-text').innerHTML = S.about.text.map(p => `<p>${esc(p)}</p>`).join('');
  $('.stamps').innerHTML = S.about.places.map(p => `<li>${esc(p)}</li>`).join('');
  $('.langs').innerHTML = S.about.languages.map(p => `<li>${esc(p)}</li>`).join('');

  // Socials
  $('.socials').innerHTML = [['LinkedIn', S.linkedin], ['Instagram', S.instagram], ['TikTok', S.tiktok]]
    .filter(([, u]) => u).map(([n, u]) => `<li><a href="${esc(u)}" target="_blank" rel="noopener">${n}</a></li>`).join('');

  // ===== Kimi's room =====
  const svgNS = 'http://www.w3.org/2000/svg';
  // stickers on the suitcase
  const stickerSpots = [[1050, 540, -10], [1140, 530, 8], [1090, 610, 4], [1180, 620, -6], [1045, 650, 6]];
  const fills = ['var(--pink)', 'var(--white)', 'var(--sage)', 'var(--cobalt)', 'var(--white)'];
  $('.stickers').innerHTML = (S.stickers || []).slice(0, 5).map((t, i) => {
    const [x, y, r] = stickerSpots[i];
    return `<g transform="rotate(${r} ${x + 34} ${y + 18})"><rect x="${x}" y="${y}" width="72" height="38" rx="${i % 2 ? 19 : 7}" fill="${fills[i]}" stroke="var(--ink)" stroke-width="4"/>
      <text x="${x + 36}" y="${y + 28}" text-anchor="middle" class="sticker-t" ${i === 3 ? 'style="fill:#fff"' : ''}>${esc(t)}</text></g>`;
  }).join('');

  // your own Kimi drawing / photo in the frame
  const kimi = $('.kimi');
  // Use Lionny's own Kimi drawing everywhere once the file exists (tries .png, then .jpg)
  const tryKimi = (list) => {
    if (!list.length) return;
    const img = new Image();
    img.onload = () => {
      const src = list[0];
      $('.kimi-img').setAttribute('href', src); kimi.classList.add('has-img');
      document.querySelectorAll('use[href="#kimiArt"]').forEach(u => {
        const im = document.createElementNS(svgNS, 'image');
        im.setAttribute('href', src); im.setAttribute('x', 110); im.setAttribute('y', 70);
        im.setAttribute('width', 440); im.setAttribute('height', 490);
        im.setAttribute('preserveAspectRatio', 'xMidYMax meet'); im.setAttribute('class', 'kimi-pic');
        u.replaceWith(im);
      });
      document.querySelectorAll('use[href="#kimiEyes"]').forEach(u => u.remove());
    };
    img.onerror = () => tryKimi(list.slice(1));
    img.src = list[0];
  };
  if (S.kimi && S.kimi.image) {
    const base = S.kimi.image.replace(/\.(png|jpe?g|webp)$/i, '');
    tryKimi([S.kimi.image, base + '.jpg', base + '.jpeg', base + '.png'].filter((v, i, a) => a.indexOf(v) === i));
  }
  if (S.about.photo) { $('.frame-photo').setAttribute('href', S.about.photo); $('.frame-doodle').style.display = 'none'; }

  // Kimi talks when clicked
  const bubble = $('.kimi-bubble'), bubbleText = $('.bubble-t');
  let line = 0, hideTimer;
  const box = $('.bub-box');
  const say = (text) => {
    const lines = (S.kimi && S.kimi.lines) || ['hi!'];
    bubbleText.textContent = typeof text === 'string' ? text : lines[line++ % lines.length];
    const w = Math.max(160, bubbleText.getComputedTextLength() + 70);
    box.setAttribute('x', 760 - w / 2); box.setAttribute('width', w);
    bubble.classList.add('show');
    clearTimeout(hideTimer); hideTimer = setTimeout(() => bubble.classList.remove('show'), 2800);
  };
  window.kimiSay = say;
  kimi.addEventListener('click', () => { if (!kimi.dataset.dragged) say(); });
  kimi.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); say(); } });

  // Kimi's eyes follow the mouse
  const eyes = $('#kimiEyes'), scene = $('.scene');
  addEventListener('pointermove', e => {
    const r = scene.getBoundingClientRect(); if (!r.width) return; const k = 1600 / r.width;
    const dx = (e.clientX - r.left) * k - 750, dy = (e.clientY - r.top) * k - 410;
    const d = Math.hypot(dx, dy) || 1, m = Math.min(5, d / 40);
    eyes.setAttribute('transform', `translate(${(dx / d * m).toFixed(1)} ${(dy / d * m).toFixed(1)})`);
  }, { passive: true });

  // ===== Opening screen =====
  const intro = $('#intro');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const close = () => { intro.classList.add('gone'); document.documentElement.style.overflow = ''; sessionStorage.setItem('seenIntro', 1); setTimeout(say, 500); };
  if (reduce || sessionStorage.getItem('seenIntro') || location.hash) {
    intro.remove();
  } else {
    history.scrollRestoration = 'manual'; scrollTo(0, 0);
    document.documentElement.style.overflow = 'hidden';
    intro.removeAttribute('aria-hidden');
    const pct = $('.intro-pct'); let p = 0, ready = false;
    const tick = setInterval(() => {
      p = Math.min(100, p + 7 + Math.random() * 9); pct.textContent = Math.round(p) + '%';
      if (p >= 100) { clearInterval(tick); ready = true; }
    }, 70);
    $('.intro-case').addEventListener('click', () => {
      if (intro.classList.contains('open')) return;
      intro.classList.add('open'); pct.textContent = '';
      setTimeout(close, ready ? 1100 : 1500);
    });
    $('.intro-skip').addEventListener('click', close);
    // The choices under the suitcase: explore the room, or jump straight to the game or the contact page
    document.querySelectorAll('.intro-go[data-go]').forEach(b => b.addEventListener('click', () => {
      if (b.dataset.go === 'room') return $('.intro-case').click();
      close(); location.hash = b.dataset.go;
    }));
  }
})();
