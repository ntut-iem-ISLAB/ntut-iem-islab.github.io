import {isPaused} from './stage.js';

/* 捲到才出現的進場動畫。rise 往上浮、row 從左滑入、wipe 像拉開布幕。 */
const ENTRANCES = {
  rise: '.section-head > *, .steps h2, .results-count h2, .latest > h2, .crew-invite > *, .life-intro > :not(h1), .lead, .join-main h2, .split > h2, .page-title > p',
  row: '.recent li, .ruled li, .facts > div, .honors > li, .year-group li, .year-group h2, .cohort-head, .team-group h2',
  wipe: '.story-tabs button, .steps li, .cohort li, .crew-photo, .advisor img, .profile img, .join-card'
};

function countUp(node) {
  const total = Number(node.textContent);
  const start = performance.now();
  node.style.minWidth = node.offsetWidth + 'px';
  const tick = now => {
    const x = Math.min((now - start) / 1400, 1);
    node.textContent = Math.round(total * (1 - (1 - x) ** 4));
    if (x < 1) requestAnimationFrame(tick);
  };
  tick(start);
}

export function mountMotion(app) {
  if (isPaused()) return;
  const watcher = new IntersectionObserver(entries => {
    let order = 0;
    for (const {isIntersecting, target} of entries) {
      if (!isIntersecting) continue;
      watcher.unobserve(target);
      if (target.dataset.count !== undefined) {
        countUp(target);
        continue;
      }
      const wait = Math.min(order++, 9) * 65;
      target.style.transitionDelay = wait + 'ms';
      target.classList.add('is-in');
      setTimeout(() => {
        target.removeAttribute('data-enter');
        target.classList.remove('is-in');
        target.style.transitionDelay = '';
      }, wait + 1000);
    }
  }, {rootMargin: '0px 0px -7% 0px'});
  for (const [kind, selector] of Object.entries(ENTRANCES)) {
    for (const node of app.querySelectorAll(selector)) {
      node.dataset.enter = kind;
      watcher.observe(node);
    }
  }
  for (const node of app.querySelectorAll('[data-count]')) watcher.observe(node);
}
