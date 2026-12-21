/* Small interactive touches around the page (buttons, email, art viewer, stamps, languages).
   Words come from content.js. */
(function () {
  const S = window.SITE, G = window.gsap;
  const $ = (q, el = document) => el.querySelector(q);
  const $$ = (q, el = document) => [...el.querySelectorAll(q)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(pointer: fine)').matches;
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ---------- Toast message ---------- */
  const toast = $('.toast'); let tt;
  const showToast = t => { toast.textContent = t; toast.classList.add('show'); clearTimeout(tt); tt = setTimeout(() => toast.classList.remove('show'), 2200); };

  /* ---------- Email: one click copies it ---------- */
  const mail = $('.contact-mail');
  if (mail && navigator.clipboard) {
    mail.dataset.cursor = 'copy';
    mail.addEventListener('click', e => {
      e.preventDefault();
      navigator.clipboard.writeText(S.email).then(() => {
        showToast('Email copied! Paste it anywhere');
        document.dispatchEvent(new CustomEvent('mail-copied'));
        if (!G || reduce) return;
        const r = mail.getBoundingClientRect();
        for (let i = 0; i < 10; i++) {
          const b = document.createElement('span'); b.className = 'pop'; document.body.appendChild(b);
          const s = 8 + Math.random() * 18; Object.assign(b.style, { width: s + 'px', height: s + 'px', left: (r.left + Math.random() * r.width) + 'px', top: (r.top + r.height / 2) + 'px' });
          G.to(b, { y: -(80 + Math.random() * 160), x: (Math.random() - .5) * 120, opacity: 0, duration: 1 + Math.random(), ease: 'power1.out', onComplete: () => b.remove() });
        }
      }, () => { location.href = 'mailto:' + S.email; });
    });
    const alt = document.createElement('a');
    alt.className = 'mail-app'; alt.href = 'mailto:' + S.email; alt.textContent = 'or open your email app';
    mail.after(alt);
  }

  /* ---------- Contact: Kimi types on her laptop ---------- */
  const typed = $('.typed'), desk = $('.desk');
  if (typed && S.contact) {
    const lines = S.contact.typing || [];
    if (reduce || !lines.length) typed.textContent = lines[0] || '';
    else {
      let li = 0, ci = 0, del = false;
      const tick = () => {
        const line = lines[li];
        if (!del) { ci++; typed.textContent = line.slice(0, ci); if (ci === line.length) { del = true; return setTimeout(tick, 1600); } }
        else { ci -= 2; typed.textContent = line.slice(0, Math.max(0, ci)); if (ci <= 0) { del = false; ci = 0; li = (li + 1) % lines.length; } }
        desk.classList.toggle('typing', !del);
        setTimeout(tick, del ? 25 : 55 + Math.random() * 70);
      };
      // only start typing once the contact page is on screen
      new IntersectionObserver((es, o) => es.forEach(e => { if (e.isIntersecting) { tick(); o.disconnect(); } })).observe(desk);
    }
    const bubble = $('.desk-bubble');
    document.addEventListener('mail-copied', () => {
      bubble.textContent = S.contact.copied || 'copied!';
      desk.classList.remove('yay'); void desk.offsetWidth; desk.classList.add('yay');
      clearTimeout(desk._t); desk._t = setTimeout(() => desk.classList.remove('yay'), 2200);
    });
    // poke Kimi
    $('.desk-kimi').addEventListener('click', () => { bubble.textContent = 'hehe, the email is right there'; desk.classList.remove('yay'); void desk.offsetWidth; desk.classList.add('yay'); clearTimeout(desk._t); desk._t = setTimeout(() => desk.classList.remove('yay'), 2200); });
  }

  /* ---------- Art: click a piece to see it big ---------- */
  const lb = $('.lightbox'), pieces = $$('.art-piece');
  let cur = 0;
  const show = i => {
    cur = (i + S.art.length) % S.art.length; const a = S.art[cur];
    $('.lb-pic', lb).innerHTML = a.image ? `<img src="${esc(a.image)}" alt="${esc(a.title)}">` : `<div class="ph">${esc(a.title)}</div>`;
    $('.lb-cap', lb).innerHTML = `<b>${esc(a.title)}</b> <span>${esc(a.medium)}</span>`;
    if (G && !reduce) G.fromTo($('.lb-fig', lb), { scale: .85, rotation: gsap.utils.random(-4, 4), opacity: 0 }, { scale: 1, rotation: 0, opacity: 1, duration: .45, ease: 'back.out(1.7)' });
  };
  pieces.forEach((p, i) => {
    p.tabIndex = 0; p.setAttribute('role', 'button'); p.dataset.cursor = 'look closer';
    p.setAttribute('aria-label', 'View ' + S.art[i].title);
    const open = () => { lb.showModal(); show(i); document.documentElement.classList.add('lb-open'); };
    p.addEventListener('click', open);
    p.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
  });
  $('.lb-close', lb).addEventListener('click', () => lb.close());
  $('.lb-prev', lb).addEventListener('click', () => show(cur - 1));
  $('.lb-next', lb).addEventListener('click', () => show(cur + 1));
  lb.addEventListener('click', e => { if (e.target === lb) lb.close(); });
  lb.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') show(cur - 1); if (e.key === 'ArrowRight') show(cur + 1); });
  lb.addEventListener('close', () => document.documentElement.classList.remove('lb-open'));

  /* ---------- Phones tilt towards your mouse ---------- */
  if (G && fine && !reduce) $$('.phone').forEach(p => {
    p.addEventListener('pointermove', e => {
      const r = p.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      G.to(p, { rotateY: x * 22, rotateX: -y * 16, transformPerspective: 800, duration: .4 });
    });
    p.addEventListener('pointerleave', () => G.to(p, { rotateY: 0, rotateX: 0, duration: .8, ease: 'elastic.out(1, .4)' }));
  });

  /* ---------- About: drag the passport stamps around ---------- */
  if (G) $$('.stamps li').forEach(st => {
    st.dataset.cursor = 'drag'; st.style.touchAction = 'none';
    let sx, sy, ox, oy, down = false;
    st.addEventListener('pointerdown', e => { down = true; st.setPointerCapture(e.pointerId); sx = e.clientX; sy = e.clientY; ox = G.getProperty(st, 'x'); oy = G.getProperty(st, 'y'); G.to(st, { scale: 1.15, duration: .2 }); st.style.zIndex = 5; });
    st.addEventListener('pointermove', e => { if (down) G.set(st, { x: ox + e.clientX - sx, y: oy + e.clientY - sy }); });
    const up = () => { if (!down) return; down = false; G.to(st, { scale: 1, duration: .5, ease: 'back.out(4)' }); };
    st.addEventListener('pointerup', up); st.addEventListener('pointercancel', up);
  });

  /* ---------- About: click a language, Kimi says hello in it ---------- */
  const hello = (S.kimi && S.kimi.hello) || {};
  $$('.langs li').forEach(li => {
    const key = Object.keys(hello).find(k => li.textContent.startsWith(k));
    if (!key) return;
    li.tabIndex = 0; li.setAttribute('role', 'button'); li.dataset.cursor = 'say hi';
    const go = () => {
      window.miniTip && window.miniTip(hello[key]);
      if (G && !reduce) G.fromTo(li, { scale: 1 }, { scale: 1.18, yoyo: true, repeat: 1, duration: .15 });
    };
    li.addEventListener('click', go);
    li.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
  });

})();
