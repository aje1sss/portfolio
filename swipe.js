/* TikTok-style phone: swipe up and down (or use the arrows) to go through the videos one at a time.
   Tap a video to play it right inside the phone (TikTok's own free player). Double-tap for hearts.
   Used on the Videos page (script.js) and on campaign pages with phone screenshots (case.js).
   The videos and pictures themselves are listed in content.js. */
(function () {
  const G = window.gsap, reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const tiktokId = link => { const m = /tiktok\.com\/.*\/video\/(\d+)/.exec(link || ''); return m ? m[1] : ''; };
  window.tiktokId = tiktokId;

  // host = the element to fill, items = [{ src, alt, id (TikTok video number, optional) }], onChange(i) = called when the video changes
  window.ttSwiper = (host, items, onChange) => {
    if (!host || !items.length) return null;
    host.classList.add('tt');
    host.innerHTML = `
      <div class="tt-phone">
        <div class="tt-track" tabindex="0" aria-label="Videos: swipe up or use the arrows for the next one" aria-roledescription="carousel">
          ${items.map((it, i) => `<div class="tt-slide" data-i="${i}" aria-label="${i + 1} of ${items.length}">
            <img src="${esc(it.src)}" alt="${esc(it.alt)}" ${i ? 'loading="lazy"' : ''} draggable="false">
            ${it.id ? '<button class="tt-play" type="button" aria-label="Play this video" data-cursor="play">▶</button>' : ''}
          </div>`).join('')}
        </div>
        <span class="tt-count" aria-hidden="true"><b>1</b>/${items.length}</span>
        ${items.length > 1 ? '<span class="tt-hint" aria-hidden="true"><i>☝</i> swipe up</span>' : ''}
      </div>
      ${items.length > 1 ? `<div class="tt-side">
        <button class="tt-arrow tt-up" type="button" aria-label="Previous video" data-cursor="previous">↑</button>
        <div class="tt-dots" aria-hidden="true">${items.map((_, i) => `<i class="${i ? '' : 'on'}"></i>`).join('')}</div>
        <button class="tt-arrow tt-down" type="button" aria-label="Next video" data-cursor="next">↓</button>
      </div>` : ''}`;
    const track = host.querySelector('.tt-track'), slides = [...host.querySelectorAll('.tt-slide')];
    const dots = [...host.querySelectorAll('.tt-dots i')], count = host.querySelector('.tt-count b'), hint = host.querySelector('.tt-hint');
    let cur = 0;

    // stop any playing video and show its picture again
    const stop = slide => {
      const f = slide.querySelector('iframe'); if (!f) return;
      f.remove(); slide.classList.remove('playing');
      const x = slide.querySelector('.tt-stop'); if (x) x.remove();
    };
    const play = slide => {
      const it = items[+slide.dataset.i]; if (!it.id || slide.querySelector('iframe')) return;
      slide.classList.add('playing');
      slide.insertAdjacentHTML('beforeend',
        `<iframe src="https://www.tiktok.com/player/v1/${it.id}?autoplay=1&loop=1&description=0&music_info=0&rel=0&closed_caption=0" title="${esc(it.alt)}" allow="autoplay; fullscreen; encrypted-media; picture-in-picture" allowfullscreen></iframe>
         <button class="tt-stop" type="button" aria-label="Stop the video" data-cursor="stop">✕</button>`);
      slide.querySelector('.tt-stop').addEventListener('click', e => { e.stopPropagation(); stop(slide); });
    };
    const go = i => {
      i = Math.max(0, Math.min(items.length - 1, i));
      track.scrollTo({ top: i * track.clientHeight, behavior: reduce ? 'auto' : 'smooth' });
    };
    const settle = () => {
      const i = Math.round(track.scrollTop / Math.max(1, track.clientHeight));
      if (i === cur) return;
      stop(slides[cur]); cur = i;
      dots.forEach((d, k) => d.classList.toggle('on', k === i));
      if (count) count.textContent = i + 1;
      if (hint) hint.classList.add('gone');
      host.classList.toggle('at-end', i === items.length - 1);
      if (window.sfx) window.sfx('pop');
      if (onChange) onChange(i);
    };
    let st; track.addEventListener('scroll', () => { clearTimeout(st); st = setTimeout(settle, 90); }, { passive: true });
    const up = host.querySelector('.tt-up'), down = host.querySelector('.tt-down');
    if (up) up.addEventListener('click', () => go(cur - 1));
    if (down) down.addEventListener('click', () => go(cur + 1));
    track.addEventListener('keydown', e => {
      if (e.key === 'ArrowDown' || e.key === 'PageDown') { e.preventDefault(); go(cur + 1); }
      if (e.key === 'ArrowUp' || e.key === 'PageUp') { e.preventDefault(); go(cur - 1); }
      if ((e.key === 'Enter' || e.key === ' ') && e.target === track) { e.preventDefault(); play(slides[cur]); }
    });
    // tap = play, double-tap = hearts (like TikTok)
    let tapT = null;
    slides.forEach(s => s.addEventListener('click', e => {
      if (e.target.closest('.tt-stop')) return;
      if (tapT) {
        clearTimeout(tapT); tapT = null;
        if (window.burst) window.burst(e.clientX, e.clientY, 10, ['♥', '♥', '💕'], 80);
        if (window.sfx) window.sfx('heart');
        const h = document.createElement('span'); h.className = 'tt-heart'; h.textContent = '♥';
        const r = s.getBoundingClientRect(); h.style.left = (e.clientX - r.left) + 'px'; h.style.top = (e.clientY - r.top) + 'px';
        s.appendChild(h); setTimeout(() => h.remove(), 900);
        return;
      }
      tapT = setTimeout(() => { tapT = null; play(s); }, 260);
    }));
    if (onChange) onChange(0);
    return { go, get index() { return cur; } };
  };
})();
