import {mountHeroNetwork} from './hero-network.js';

export function mountMotion(main, menu) {
  const header = menu.closest('header');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const numberFormat = new Intl.NumberFormat('zh-TW');
  const revealTargets = [
    '.lab-stats', '.research-directions > h2', '.section-intro', '.story-chapter',
    '.collab-flow', '.news-layout > section', '.project-overview > .grp',
    'main > h2', '.home-content > h2', '.home-content > .pf',
    '.grid > li', '.ph > button', 'main > .rows > li',
    '.exp > li', '.honor-year', '.timeline-year',
    '#pb > h2', '#pb .list > li'
  ].join(',');
  let disposeHeroNetwork;
  let activePage = '';
  let indicatorFrame = 0;
  let countFrame = 0;
  let transition;
  let revealObserver;
  let countObserver;
  const resultsObserver = new MutationObserver(() => observeReveals());

  function syncHeader() {
    header.classList.toggle('is-scrolled', window.scrollY > 18);
  }

  function positionIndicator() {
    indicatorFrame = 0;
    const link = menu.querySelector('[aria-current="page"]');
    if (!link || !menu.clientWidth || window.innerWidth <= 760) {
      menu.classList.remove('has-indicator');
      return;
    }
    const navBox = menu.getBoundingClientRect();
    const activeBox = link.getBoundingClientRect();
    menu.style.setProperty('--indicator-x', (activeBox.left - navBox.left) + 'px');
    menu.style.setProperty('--indicator-y', (activeBox.bottom - navBox.top - 2) + 'px');
    menu.style.setProperty('--indicator-width', activeBox.width + 'px');
    menu.classList.add('has-indicator');
  }

  function scheduleIndicator() {
    if (!indicatorFrame) indicatorFrame = requestAnimationFrame(positionIndicator);
  }

  function playCounts(counters) {
    const duration = 820;
    let start;
    function tick(time) {
      start ??= time;
      const progress = Math.min((time - start) / duration, 1);
      const eased = 1 - (1 - progress) ** 3;
      for (const counter of counters) {
        counter.textContent = numberFormat.format(Math.floor(Number(counter.dataset.count) * eased));
      }
      countFrame = progress < 1 ? requestAnimationFrame(tick) : 0;
    }
    countFrame = requestAnimationFrame(tick);
  }

  function observeCounts() {
    const stats = main.querySelector('.lab-stats');
    if (!stats || reducedMotion.matches || !('IntersectionObserver' in window)) return;
    const counters = [...stats.querySelectorAll('[data-count]')];
    countObserver = new IntersectionObserver(([entry], observer) => {
      if (!entry.isIntersecting) return;
      observer.unobserve(stats);
      playCounts(counters);
    }, { threshold: .18 });
    for (const counter of counters) counter.textContent = '0';
    countObserver.observe(stats);
  }

  function revealEntries(entries, observer) {
    let step = 0;
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const item = entry.target;
      observer.unobserve(item);
      item.style.setProperty('--reveal-delay', Math.min(step++, 5) * 34 + 'ms');
      item.classList.replace('reveal-pending', 'reveal-in');
    }
  }

  function observeReveals() {
    if (!revealObserver || reducedMotion.matches) return;
    // Reveal the sections below the fold as they enter the viewport.
    for (const item of main.querySelectorAll(revealTargets)) {
      if (item.classList.contains('reveal-pending') || item.classList.contains('reveal-in')) continue;
      if (item.getBoundingClientRect().top < window.innerHeight + 8) continue;
      item.classList.add('reveal-pending');
      revealObserver.observe(item);
    }
  }

  function clearMotion() {
    transition?.cancel();
    revealObserver?.disconnect();
    countObserver?.disconnect();
    resultsObserver.disconnect();
    cancelAnimationFrame(countFrame);
    countFrame = 0;
    for (const item of main.querySelectorAll('.reveal-pending, .reveal-in')) {
      item.classList.remove('reveal-pending', 'reveal-in');
      item.style.removeProperty('--reveal-delay');
    }
    for (const counter of main.querySelectorAll('[data-count]')) {
      counter.textContent = numberFormat.format(Number(counter.dataset.count));
    }
  }


  function refreshMotion() {
    clearMotion();
    const page = main.dataset.page;
    disposeHeroNetwork?.();
    const hero = page === 'home' ? main.querySelector('.vision-hero') : null;
    disposeHeroNetwork = hero ? mountHeroNetwork(hero, reducedMotion) : undefined;
    if (!reducedMotion.matches) {
      if (activePage && activePage !== page && typeof main.animate === 'function') {
        transition = main.animate(
          [{ opacity: .5, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }],
          { duration: 300, easing: 'cubic-bezier(.22,.61,.36,1)' }
        );
      }
      if ('IntersectionObserver' in window) {
        revealObserver = new IntersectionObserver(revealEntries, { threshold: .08, rootMargin: '0px 0px -8px 0px' });
        observeReveals();
        const results = main.querySelector('#pl, #pb');
        if (results) resultsObserver.observe(results, { childList: true });
        observeCounts();
      }
    }
    activePage = page;
    syncHeader();
    scheduleIndicator();
  }

  // The existing router sets data-page before it synchronously renders its view.
  new MutationObserver(refreshMotion).observe(main, { attributeFilter: ['data-page'] });
  window.addEventListener('scroll', syncHeader, { passive: true });
  window.addEventListener('resize', scheduleIndicator);
  if ('ResizeObserver' in window) new ResizeObserver(scheduleIndicator).observe(menu);
  document.fonts?.ready.then(scheduleIndicator);
  reducedMotion.addEventListener('change', () => {
    if (reducedMotion.matches) clearMotion();
  });
  refreshMotion();
}
