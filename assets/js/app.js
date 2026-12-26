import {views, footer} from './views.js';
import {autoSpace} from './dom.js';
import {currentPage, currentParams} from './site.js';
import {mountArchive} from './archives.js';
import {mountFacebookTimeline} from './facebook.js';
import {mountHero} from './hero.js';
import {mountImageDialog} from './media.js';
import {mountMotion} from './motion.js';
import {mountResearchStory} from './research.js';
import {clearScenes, mountStage} from './stage.js';

const app = document.getElementById('app');
const nav = document.getElementById('nav');
const menuButton = document.getElementById('menu');

function closeMenu() {
  nav.classList.remove('open');
  menuButton.setAttribute('aria-expanded', 'false');
}

export function start() {
  const page = currentPage();
  const params = currentParams();
  closeMenu();
  clearScenes();
  app.innerHTML = views[page]();
  document.getElementById('foot').innerHTML = footer();
  autoSpace(app, document.getElementById('foot'));
  // 切換語言時保留搜尋條件
  const other = document.querySelector('.lang');
  if (other) other.href = other.href.split('?')[0] + location.search;
  mountFacebookTimeline();
  if (page === 'home') {
    mountResearchStory(app);
    mountHero(app);
  }
  if (page === 'projects' || page === 'publications') mountArchive(app, page, params);
  mountStage();
  mountMotion(app);
}

menuButton.addEventListener('click', () => {
  menuButton.setAttribute('aria-expanded', String(nav.classList.toggle('open')));
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    closeMenu();
    menuButton.focus();
  }
});
mountImageDialog(document.getElementById('lightbox'));
start();

// 內容由程式產生，所以帶 #research 之類的錨點進站時，要等畫好再捲過去。
const target = location.hash.length > 1 && document.getElementById(location.hash.slice(1));
if (target) target.scrollIntoView();
