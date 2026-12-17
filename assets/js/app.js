import {views, FOOT} from './views.js';
import {autoSpace} from './dom.js';
import {mountArchive} from './archives.js';
import {mountFacebookTimeline} from './facebook.js';
import {mountResearchStory} from './research.js';
import {mountImageControls} from './media.js';
import {mountMotion} from './motion.js';

const PAGES=[['home','Home 首頁'],['prof','Professor 教授'],['coop','Industry Projects 產學計畫'],['pubs','Publications 研究著作'],['team','Team 成員'],['life','Our Life 實驗室生活'],['join','Join Us 加入我們']];

const app = document.getElementById('app');
const menu = document.getElementById('nav');
const menuButton = document.getElementById('mb');
const footer = document.getElementById('foot');
let disposeResearchStory;
let projectGroup = '';

function route() {
  const [requestedPage, query] = (location.hash || '#home').slice(1).split('?');
  const [page, label] = PAGES.find(([id]) => id === requestedPage) || PAGES[0];
  const params = new URLSearchParams(query);
  menu.classList.remove('open');
  menuButton.setAttribute('aria-expanded', 'false');
  menu.innerHTML = PAGES.map(([id, text]) => {
    const split = text.lastIndexOf(' ');
    return `<a href="#${id}" ${id === page ? 'aria-current="page"' : ''}>${text.slice(split + 1)}<small>${text.slice(0, split)}</small></a>`;
  }).join('');

  disposeResearchStory?.();
  disposeResearchStory = undefined;
  app.dataset.page = page;
  app.innerHTML = views[page](projectGroup);
  footer.innerHTML = FOOT;
  autoSpace(app, footer);
  mountFacebookTimeline();
  if (page === 'home') disposeResearchStory = mountResearchStory(app);
  if (page === 'coop' || page === 'pubs') {
    projectGroup = '';
    mountArchive(app, page, params.get('q') || '');
  }

  document.title = label + ' | Intelligent Systems Lab';
  if (page === 'home' && params.get('section') === 'story') {
    document.getElementById('research-story').scrollIntoView();
    document.getElementById('research-directions').focus({preventScroll:true});
  } else {
    window.scrollTo(0, 0);
  }
}

document.addEventListener('click', event => {
  const filterLink = event.target.closest('[data-g]');
  if (filterLink) projectGroup = filterLink.dataset.g;
});
menuButton.addEventListener('click', () => {
  menuButton.setAttribute('aria-expanded', String(menu.classList.toggle('open')));
});
mountImageControls(document.getElementById('lb'));
window.addEventListener('hashchange', route);
route();
mountMotion(app, menu);
