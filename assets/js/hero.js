import {HERO_EXAMPLES} from '../../data/research.js';
import {d, lang} from './i18n.js';
import {link, photo} from './site.js';
import {addScene, isPaused} from './stage.js';

/* 左側的問句：跟著 3D 場景的進度逐字打出，物件成形後顯示對應的研究。 */
function mountPrompt(section) {
  const text = section.querySelector('.prompt-text');
  const result = section.querySelector('.prompt-result');
  const anchor = result.querySelector('a');
  const tabs = [...section.querySelectorAll('[data-example]')];
  let shown = 0;
  let letters = -1;
  return ({index, local, length, formed}) => {
    const source = HERO_EXAMPLES[index];
    const example = {...source, prompt: d(source.prompt), result: d(source.result), query: d(source.query)};
    if (index !== shown) {
      tabs[shown].setAttribute('aria-pressed', 'false');
      tabs[index].setAttribute('aria-pressed', 'true');
      anchor.textContent = example.result;
      anchor.href = link(example.page, {q: example.query});
      shown = index;
      letters = -1;
    }
    const typed = Math.min(example.prompt.length, Math.max(0, Math.floor((local - .15) * (lang === 'en' ? 28 : 11))));
    if (typed !== letters) {
      text.textContent = example.prompt.slice(0, typed);
      letters = typed;
    }
    text.classList.toggle('is-typing', typed < example.prompt.length);
    result.classList.toggle('is-shown', local > formed - 1.2 && local < length - .9);
    tabs[index].style.setProperty('--done', (local / length).toFixed(3));
  };
}

/* 首頁的 3D 主視覺。標題先顯示，3D 程式另外載入；不能用 WebGL 或開了省流量時，改放一張算好的圖。 */
export async function mountHero(app) {
  const canvas = app.querySelector('.hero-canvas');
  const section = canvas.closest('.hero');
  const prompt = mountPrompt(section);
  const still = () => {
    const image = new Image();
    image.className = 'hero-canvas is-ready';
    image.alt = '';
    image.src = photo('hero-scene.webp');
    canvas.replaceWith(image);
    section.classList.add('is-still');
  };
  // 手機版的 3D 放在標題和問句中間，位置跟著那個空格走
  const stage = section.querySelector('.hero-stage');
  // 桌機的 3D 從左側文字的右邊開始
  const copy = section.querySelector('.prompt');
  const left = () => (copy.getBoundingClientRect().right + 28) / section.clientWidth;
  new ResizeObserver(() => {
    section.style.setProperty('--stage', stage.offsetTop + 'px');
    section.style.setProperty('--left', (left() * 100).toFixed(1) + '%');
  }).observe(section);
  if (navigator.connection?.saveData) return still();

  let hero;
  let director;
  const small = innerWidth <= 860;
  try {
    director = await import('./hero-scene.js');
    if (!canvas.isConnected) return;
    hero = director.createHeroScene(canvas, {count: small ? 7000 : 15000});
  } catch {
    return still();
  }

  let density = Math.min(devicePixelRatio || 1, small ? 1.5 : 1.75);
  let slow = 0;
  let frames = 0;
  hero.resize(density, left());
  const scene = addScene(section, (time, step) => {
    hero.render(time, step);
    prompt(director.locate(time));
    // 電腦跑不動時自動降低解析度，再不行就關掉陰影、減少粒子
    if (!step || density <= .75) return;
    slow += step;
    if (++frames < 45) return;
    if (slow / frames > 1 / 36) {
      density = Math.max(density * .72, .75);
      if (density < 1.1) hero.lighten();
      hero.resize(density, left());
      hero.render(time);
    }
    slow = frames = 0;
  }, {poster: director.POSTER});
  canvas.classList.add('is-ready');

  new ResizeObserver(() => {
    hero.resize(density, left());
    scene.redraw();
  }).observe(canvas);
  section.addEventListener('click', event => {
    const tab = event.target.closest('[data-example]');
    if (!tab) return;
    scene.time = director.startOf(Number(tab.dataset.example)) + (isPaused() ? director.POSTER : 0);
    scene.redraw();
  });
  section.addEventListener('pointermove', event => {
    if (event.pointerType === 'touch') return;
    const area = section.getBoundingClientRect();
    hero.point((event.clientX - area.left) / area.width * 2 - 1, (event.clientY - area.top) / area.height * 2 - 1);
  });
  section.addEventListener('pointerleave', () => hero.point(0, 0));
}
