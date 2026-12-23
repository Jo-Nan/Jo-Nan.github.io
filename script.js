/* ============================================================
   Nan Qiao — Academic Homepage
   ============================================================ */

(() => {
  'use strict';

  /* ---------- Theme ---------- */
  const THEME_KEY = 'nq-theme';
  const root = document.documentElement;
  const themeBtn = document.getElementById('themeToggle');
  const themeIcon = document.getElementById('themeIcon');

  const SUN_PATH = `
    <circle cx="12" cy="12" r="4"></circle>
    <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"></path>`;
  const MOON_PATH = `<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79Z"></path>`;

  function applyTheme(theme) {
    root.setAttribute('data-theme', theme);
    if (themeIcon) themeIcon.innerHTML = theme === 'dark' ? SUN_PATH : MOON_PATH;
  }
  function currentTheme() {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved) return saved;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  applyTheme(currentTheme());
  themeBtn?.addEventListener('click', () => {
    const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    localStorage.setItem(THEME_KEY, next);
    applyTheme(next);
  });

  /* ---------- Mobile nav ---------- */
  const navLinks = document.getElementById('navLinks');
  const menuBtn = document.getElementById('menuToggle');
  menuBtn?.addEventListener('click', () => navLinks?.classList.toggle('is-open'));
  navLinks?.querySelectorAll('a').forEach(a =>
    a.addEventListener('click', () => navLinks.classList.remove('is-open'))
  );

  /* ---------- Active section highlight ---------- */
  const sections = Array.from(document.querySelectorAll('section[id]'));
  const navItems = Array.from(document.querySelectorAll('.navbar__links a'));
  const linkBySection = new Map(
    navItems.map(a => [a.getAttribute('href').slice(1), a])
  );

  const navObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const id = entry.target.id;
      navItems.forEach(a => a.classList.remove('is-active'));
      linkBySection.get(id)?.classList.add('is-active');
    });
  }, { rootMargin: '-40% 0px -55% 0px', threshold: 0 });

  sections.forEach(s => navObserver.observe(s));

  /* ---------- Reveal on scroll ---------- */
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });

  document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

  /* ---------- Copy email ---------- */
  const toast = document.getElementById('toast');
  function showToast(msg = 'Email copied') {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('is-visible');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => toast.classList.remove('is-visible'), 1800);
  }
  document.querySelectorAll('[data-copy-email]').forEach(btn => {
    btn.addEventListener('click', async () => {
      const email = btn.dataset.copyEmail;
      try {
        await navigator.clipboard.writeText(email);
        showToast('Email copied: ' + email);
      } catch {
        // Fallback
        const ta = document.createElement('textarea');
        ta.value = email;
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand('copy'); showToast('Email copied: ' + email); }
        catch { showToast('Copy failed'); }
        document.body.removeChild(ta);
      }
    });
  });

  /* ---------- Footer year ---------- */
  const yearEl = document.getElementById('footerYear');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Visitor map ---------- */
  const visitorMap = document.getElementById('visitorMap');
  if (visitorMap) {
    const live = visitorMap.querySelector('.visitors__live');
    const base = visitorMap.querySelector('.visitors__base');
    const status = visitorMap.querySelector('[role="status"]');
    const retry = visitorMap.querySelector('.visitors__retry');
    let timer;

    function unavailable() {
      clearTimeout(timer);
      status.textContent = 'Visitor data unavailable.';
      retry.hidden = false;
    }

    live.addEventListener('error', unavailable);
    live.addEventListener('load', () => {
      // A tracking pixel is not a visible map.
      if (live.naturalWidth <= 1 || live.naturalHeight <= 1) return unavailable();
      clearTimeout(timer);
      base.hidden = true;
      live.hidden = false;
      retry.hidden = true;
      status.textContent = 'Recent visitors · MapMyVisitors';
    });

    function requestMap() {
      retry.hidden = true;
      status.textContent = 'Loading visitor data…';
      // A late response can still replace the local land outlines.
      timer = setTimeout(unavailable, 10000);
      live.src = live.dataset.src;
    }

    retry.addEventListener('click', requestMap);
    const mapObserver = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        mapObserver.disconnect();
        requestMap();
      }
    }, { rootMargin: '300px 0px' });
    mapObserver.observe(visitorMap);
  }

  /* ---------- Custom cursor ---------- */
  const dot  = document.getElementById('cursorDot');
  const ring = document.getElementById('cursorRing');
  const supportsFinePointer =
    window.matchMedia('(hover: hover) and (pointer: fine)').matches &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (dot && ring && supportsFinePointer) {
    document.documentElement.classList.add('has-custom-cursor');
    let mouseX = 0, mouseY = 0;
    let ringX = 0,  ringY = 0;
    let visible = false;

    const HOVER_SELECTOR = 'a, button, [role="button"], .interest-tag, .service-tag, .award, .pub, .timeline__item, .navbar__logo, .hero__photo-wrapper, .about-card, .news-list li';

    document.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      // Dot follows mouse instantly
      dot.style.transform = `translate(${mouseX}px, ${mouseY}px) translate(-50%, -50%)`;
      if (!visible) {
        visible = true;
        dot.classList.add('is-visible');
        ring.classList.add('is-visible');
      }
    });

    document.addEventListener('mouseleave', () => {
      visible = false;
      dot.classList.remove('is-visible');
      ring.classList.remove('is-visible');
    });

    document.addEventListener('mousedown', () => dot.classList.add('is-active'));
    document.addEventListener('mouseup',   () => dot.classList.remove('is-active'));

    // Hover state with event delegation
    document.addEventListener('mouseover', (e) => {
      if (e.target.closest(HOVER_SELECTOR)) {
        ring.classList.add('is-hover');
        dot.classList.add('is-hover');
      }
    });
    document.addEventListener('mouseout', (e) => {
      if (e.target.closest(HOVER_SELECTOR)) {
        ring.classList.remove('is-hover');
        dot.classList.remove('is-hover');
      }
    });

    // Halo lerps toward mouse for a subtle trailing glow
    const LERP = 0.22;
    function tick() {
      ringX += (mouseX - ringX) * LERP;
      ringY += (mouseY - ringY) * LERP;
      ring.style.transform = `translate(${ringX}px, ${ringY}px) translate(-50%, -50%)`;
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

})();
