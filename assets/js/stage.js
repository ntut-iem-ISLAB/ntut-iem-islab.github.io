import {t} from './i18n.js';

// 動畫的總開關：只有看得到的場景才會更新，按「暫停動畫」或系統設定減少動態時會停住。
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const KEY = 'islab-motion';
const scenes = new Set();
let choice = null;
try { choice = localStorage.getItem(KEY); } catch { /* 無痕模式可能不能存取 */ }
let frame = 0;
let last = 0;

export const isPaused = () => (choice ? choice === 'off' : reduced.matches);

function tick(now) {
  const step = Math.min((now - last) / 1000, .1);
  last = now;
  let active = false;
  for (const scene of scenes) {
    if (!scene.visible) continue;
    active = true;
    scene.time += step;
    scene.draw(scene.time, step);
  }
  frame = active ? requestAnimationFrame(tick) : 0;
}

function wake() {
  if (isPaused() || document.hidden) {
    cancelAnimationFrame(frame);
    frame = 0;
  } else if (!frame) {
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }
}

/* draw(秒數, 間隔) 畫出那一刻的畫面。poster 是停住時要顯示的那一刻。 */
export function addScene(element, draw, {poster = 0} = {}) {
  const scene = {draw, time: 0, visible: false};
  if (isPaused()) scene.time = poster;
  draw(scene.time, 0);
  const watcher = new IntersectionObserver(([entry]) => {
    scene.visible = entry.isIntersecting;
    wake();
  });
  watcher.observe(element);
  scene.redraw = () => draw(scene.time, 0);
  scene.remove = () => {
    watcher.disconnect();
    scenes.delete(scene);
  };
  scenes.add(scene);
  return scene;
}

export function clearScenes() {
  for (const scene of [...scenes]) scene.remove();
}

function syncButtons() {
  const paused = isPaused();
  document.documentElement.classList.toggle('motion-off', paused);
  for (const button of document.querySelectorAll('.motion-toggle')) {
    button.classList.toggle('is-paused', paused);
    button.lastElementChild.textContent = paused ? t('播放動畫', 'Play animation') : t('暫停動畫', 'Pause animation');
  }
}

export const motionToggle = () => `<button type="button" class="motion-toggle"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="icon-pause" d="M7 5h4v14H7zM13 5h4v14h-4z"/><path class="icon-play" d="M8 5l11 7-11 7z"/></svg><span></span></button>`;

export function mountStage() {
  syncButtons();
  wake();
}

document.addEventListener('click', event => {
  if (!event.target.closest('.motion-toggle')) return;
  choice = isPaused() ? 'on' : 'off';
  try { localStorage.setItem(KEY, choice); } catch { /* 存不了就只在這一頁有效 */ }
  syncButtons();
  wake();
});
document.addEventListener('visibilitychange', wake);
reduced.addEventListener('change', () => {
  syncButtons();
  wake();
});
