// ---------- WhatsApp links use the number set in config.js ----------
document.querySelectorAll('a[href^="https://wa.me/"]').forEach(a => {
  a.href = a.href.replace(/^https:\/\/wa\.me\/\d*/, `https://wa.me/${NANTI_WHATSAPP}`);
});

// ---------- mobile menu ----------
const nav = document.querySelector('.nav');
const menuBtn = document.getElementById('menuBtn');
function setMenu(open) {
  nav.classList.toggle('open', open);
  menuBtn.setAttribute('aria-expanded', open);
  document.body.style.overflow = open ? 'hidden' : '';
}
menuBtn.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
document.querySelectorAll('#navLinks a').forEach(a => a.addEventListener('click', () => setMenu(false)));
// Esc closes the menu; so does widening the window past the phone/tablet layout
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); menuBtn.focus(); }
});
window.addEventListener('resize', () => { if (innerWidth > 960 && nav.classList.contains('open')) setMenu(false); });

// ---------- nav: solid background once scrolled ----------
function updateNav() { nav.classList.toggle('scrolled', window.scrollY > 10); }
window.addEventListener('scroll', updateNav, { passive: true });
updateNav();

// ---------- hero video pause ----------
// The button only appears once images/hero.mp4 is present and playable.
const heroVideo = document.getElementById('heroVideo');
const pauseBtn = document.getElementById('pauseBtn');
const PAUSE = '<svg viewBox="0 0 12 12" aria-hidden="true"><rect x="2" y="1" width="2.6" height="10"/><rect x="7.4" y="1" width="2.6" height="10"/></svg>';
const PLAY = '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 1 L10.5 6 L2.5 11 Z"/></svg>';
function syncPauseBtn() {
  const paused = heroVideo.paused;
  pauseBtn.innerHTML = paused ? PLAY : PAUSE;
  pauseBtn.setAttribute('aria-label', paused ? 'Play video' : 'Pause video');
}
if (heroVideo) {
  const ready = () => {
    pauseBtn.hidden = false;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) heroVideo.pause();
    syncPauseBtn();
  };
  if (heroVideo.readyState >= 2) ready(); else heroVideo.addEventListener('loadeddata', ready, { once: true });
  heroVideo.addEventListener('play', syncPauseBtn);
  heroVideo.addEventListener('pause', syncPauseBtn);
  pauseBtn.addEventListener('click', () => heroVideo.paused ? heroVideo.play() : heroVideo.pause());
}

// ---------- services carousel (home page only) ----------
const track = document.getElementById('carousel');
if (track) {
  const ticks = document.getElementById('ticks');
  const prev = document.getElementById('prevBtn');
  const next = document.getElementById('nextBtn');
  const TICK_COUNT = 36;
  for (let i = 0; i < TICK_COUNT; i++) ticks.appendChild(document.createElement('i'));
  const tickEls = [...ticks.children];

  function slideStep() {
    const s = track.querySelector('.slide');
    return s.getBoundingClientRect().width + parseFloat(getComputedStyle(track).columnGap || 20);
  }
  function updateCarousel() {
    const max = track.scrollWidth - track.clientWidth;
    const p = max > 0 ? track.scrollLeft / max : 0;
    const active = Math.round(p * (TICK_COUNT - 1));
    tickEls.forEach((t, i) => t.classList.toggle('on', Math.abs(i - active) <= 1));
    prev.disabled = track.scrollLeft <= 2;
    next.disabled = track.scrollLeft >= max - 2;
  }
  prev.addEventListener('click', () => track.scrollBy({ left: -slideStep(), behavior: 'smooth' }));
  next.addEventListener('click', () => track.scrollBy({ left: slideStep(), behavior: 'smooth' }));
  track.addEventListener('scroll', updateCarousel, { passive: true });
  track.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') { e.preventDefault(); next.click(); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); prev.click(); }
  });
  window.addEventListener('resize', updateCarousel);

  // Start on the 2nd card, so the 1st peeks in from the left and the 3rd from the right.
  function startOnSecond() {
    const second = track.querySelectorAll('.slide')[1];
    if (!second) return;
    const padLeft = parseFloat(getComputedStyle(track).paddingLeft) || 0;
    const left = second.getBoundingClientRect().left - track.getBoundingClientRect().left + track.scrollLeft - padLeft;
    track.scrollTo({ left, behavior: 'instant' });
    updateCarousel();
  }
  startOnSecond();
  window.addEventListener('load', startOnSecond, { once: true }); // re-align once fonts/images have settled
}

// ---------- home page: vehicle cards beside "Book a ride" ----------
const rideGrid = document.getElementById('rideGrid');
if (rideGrid && typeof VEHICLES !== 'undefined') {
  // one of each kind (car, SUV, minibus, bus), keeping the section short
  const oneEach = VEHICLES.filter((v, i, all) => all.findIndex(o => o.type === v.type) === i);
  rideGrid.innerHTML = oneEach.slice(0, 4).map((v, i) => `
    <a class="ride-card" href="vehicle.html?id=${v.id}">
      <div class="ride-card-text">
        <span class="ride-num">${String(i + 1).padStart(2, '0')}</span>
        <h4>${v.name}</h4>
        <p>${v.typeLabel} · ${v.seats} seats<br />From ${cedi(v.price)}/day</p>
      </div>
      <div class="ride-card-art media">
        <span class="ph-label">vehicle-${v.id}.jpg</span>
        <img src="images/vehicle-${v.id}.jpg" alt="${v.name}" loading="lazy" decoding="async" onerror="this.remove()" />
      </div>
    </a>`).join('');
}

// ---------- signup form (no backend yet) ----------
document.getElementById('signupForm')?.addEventListener('submit', e => {
  e.preventDefault();
  const f = e.target;
  const note = document.getElementById('formNote');
  note.textContent = `Thanks — we'll be in touch about ${f.interest.value.toLowerCase()}.`;
  note.style.color = '#9d8bff';
  f.reset();
});

// ---------- smooth scrolling (mouse and trackpad; touch stays native) ----------
const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const lenis = (!calm && window.Lenis) ? new Lenis({
  lerp: 0.12,
  wheelMultiplier: 1,
  prevent: node => !!node.closest('dialog, .nav.open, [data-lenis-prevent]'),
}) : null;
if (lenis) {
  const raf = t => { lenis.raf(t); requestAnimationFrame(raf); };
  requestAnimationFrame(raf);
  // in-page links glide to their section, landing below the fixed menu bar
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || a.getAttribute('href').length < 2) return;
    const target = document.querySelector(a.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    const sub = document.querySelector('.car-sub');
    lenis.scrollTo(target, { offset: -(64 + (sub ? sub.offsetHeight : 0)), duration: 1.2 });
    history.replaceState(null, '', a.getAttribute('href'));
  });
  // pause while the menu or a full-screen photo is open
  let paused = false;
  const syncPause = () => {
    const p = nav.classList.contains('open') || !!document.querySelector('dialog[open]');
    if (p === paused) return;            // only on a real change: start() would cut a glide short
    paused = p;
    p ? lenis.stop() : lenis.start();
  };
  new MutationObserver(syncPause).observe(nav, { attributes: true, attributeFilter: ['class'] });
  document.querySelectorAll('dialog').forEach(d => new MutationObserver(syncPause).observe(d, { attributes: true, attributeFilter: ['open'] }));
}

// ---------- sections ease in as they scroll into view ----------
const REVEAL = [
  '.statement p', '.vehicles-head', '.section-head', '.vcard', '.card', '.fleet-card',
  '.ride-intro', '.ride-photo', '.ride-side-head', '.ride-card',
  '.partner-head h1', '.partner-sub', '.path-split > *', '.pt-title', '.pt-media-row > *',
  '.pt-split-row > *', '.pt-detail-copy', '.pt-detail-imgs', '.pt-band h2',
  '.svc-photo', '.svc-body > h2', '.svc-item',
  '.car-card', '.car-exact h2', '.car-specs', '.car-faq h2', '.car-acc', '.car-similar h2',
  '.model-hero h1', '.model-facts', '.contact-way',
].join(',');
if (!calm && 'IntersectionObserver' in window) {
  document.documentElement.classList.add('motion');
  const seen = new WeakSet();
  const io = new IntersectionObserver(entries => entries.forEach(en => {
    if (!en.isIntersecting) return;
    en.target.classList.add('is-in');
    io.unobserve(en.target);
  }), { rootMargin: '0px 0px -4% 0px' });
  const tag = () => {
    let row = new Map();   // siblings that arrive together follow one another slightly
    document.querySelectorAll(REVEAL).forEach(el => {
      if (seen.has(el)) return;
      seen.add(el);
      const n = row.get(el.parentNode) || 0;
      row.set(el.parentNode, n + 1);
      el.style.setProperty('--reveal-delay', `${Math.min(n, 3) * 80}ms`);
      el.classList.add('reveal');
      io.observe(el);
    });
  };
  tag();
  // after a long jump (a link, the End key), show anything that was skipped over
  addEventListener('scrollend', () => {
    document.querySelectorAll('.reveal:not(.is-in)').forEach(el => {
      if (el.getBoundingClientRect().top < innerHeight) { el.classList.add('is-in'); io.unobserve(el); }
    });
  });
  // cards added later (vehicle lists, car photos) join in too, checked at most once a frame
  let queued = false;
  new MutationObserver(() => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; tag(); });
  }).observe(document.querySelector('main') || document.body, { childList: true, subtree: true });
}

// ---------- photos fade in once loaded (the placeholder shows until then) ----------
if (!calm) {
  document.documentElement.classList.add('motion');
  const done = img => img.classList.add('is-loaded');
  document.querySelectorAll('.media img').forEach(img => { if (img.complete && img.naturalWidth) done(img); });
  document.addEventListener('load', e => { if (e.target.tagName === 'IMG') done(e.target); }, true);
}
