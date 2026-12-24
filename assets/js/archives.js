import {PR, GROUPS, period, isActive} from '../../data/projects.js';
import {PUB} from '../../data/publications.js';
import {autoSpace, e} from './dom.js';

const tally = values => values.reduce((counts, value) => counts.set(value, (counts.get(value) || 0) + 1), new Map());

function pills(id, label, allLabel, values, order) {
  const counts = tally(values);
  const items = order || [...counts.keys()];
  return `<fieldset class="filter" id="${id}">
    <legend>${label}</legend>
    <div class="pills">${['', ...items].map(value => `<button type="button" class="pill" data-value="${e(value)}" aria-pressed="${!value}">${e(value || allLabel)}<small>${value ? counts.get(value) : values.length}</small></button>`).join('')}</div>
  </fieldset>`;
}

/* 每年的數量畫成長條，長條本身就是年份篩選按鈕。 */
function yearChart(id, label, values, unit) {
  const counts = tally(values);
  const years = [...counts.keys()].map(Number);
  const first = Math.min(...years);
  const range = Array.from({length: Math.max(...years) - first + 1}, (_, i) => String(first + i));
  const top = Math.max(...counts.values());
  return `<fieldset class="filter year-chart" id="${id}">
    <legend>${label}</legend>
    <button type="button" class="pill" data-value="" aria-pressed="true">所有年份</button>
    <div class="year-bars">${range.map(year => {
      const count = counts.get(year) || 0;
      return `<button type="button" class="year-bar" data-value="${year}" aria-pressed="false" aria-label="${year} 年，${count} ${unit}" style="--h:${(count / top).toFixed(3)};--i:${year - first}"${count ? '' : ' disabled'}><i>${count || ''}</i><b></b><span>${year}</span></button>`;
    }).join('')}</div>
  </fieldset>`;
}

const byStart = direction => (a, b) => direction * a.start.localeCompare(b.start);
const byYear = direction => (a, b) => direction * a.y.localeCompare(b.y);

export const projectFilters = () => `<div class="filters">
  <div class="filter-tools">
    <label>搜尋計畫<input id="q" type="search" placeholder="輸入計畫名稱、合作單位或年份"></label>
    <label>計畫類型<select id="ft"><option value="">全部類型</option>${[...new Set(PR.map(p => p.type))].map(type => `<option>${e(type)}</option>`).join('')}</select></label>
    <label>排序<select id="so"><option value="d">起始日：新到舊</option><option value="a">起始日：舊到新</option></select></label>
  </div>
  ${pills('fg', '經費來源', '全部', PR.map(p => p.group), GROUPS)}
</div>`;

export const publicationFilters = () => `<div class="filters">
  ${yearChart('py', '發表年份', PUB.map(p => p.y), '篇')}
  <div class="filter-tools">
    <label>搜尋著作<input id="q" type="search" placeholder="輸入題目、作者或期刊"></label>
    <label>排序<select id="so"><option value="d">年份：新到舊</option><option value="a">年份：舊到新</option></select></label>
  </div>
  ${pills('pk', '著作類型', '全部', PUB.map(p => p.k))}
</div>`;

const chosen = id => document.getElementById(id).querySelector('[aria-pressed="true"]').dataset.value;
const keyword = text => text.normalize('NFKC').toLowerCase().replace(/\s+/g, '');
const nothing = '<div class="empty"><p>沒有符合的項目。</p><button type="button" class="btn" data-reset>清除搜尋和篩選</button></div>';

function groupBy(items, key) {
  const groups = new Map();
  for (const item of items) groups.set(item[key], [...(groups.get(item[key]) || []), item]);
  return [...groups];
}

export const projectCount = (items = PR) => `顯示 ${items.length} 項，共 ${PR.length} 項`;
export const projectList = (items = PR, direction = -1) => groupBy([...items].sort(byStart(direction)), 'year').map(([year, projects]) => `<section class="year-group" aria-labelledby="y${year}">
    <h2 id="y${year}">${year}</h2>
    <ul>${projects.map(p => `<li>
      <h3>${e(p.title)}</h3>
      <p>${isActive(p) ? '<em class="active-tag">進行中</em>' : ''}<span>${e(period(p))}</span><span>${e(p.type)}</span>${p.partner ? `<span>${e(p.partner)}</span>` : ''}</p>
    </li>`).join('')}</ul>
  </section>`).join('') || nothing;

function renderProjects() {
  const q = keyword(document.getElementById('q').value);
  const group = chosen('fg');
  const type = document.getElementById('ft').value;
  const direction = document.getElementById('so').value === 'a' ? 1 : -1;
  const matching = PR.filter(p => (!group || p.group === group) && (!type || p.type === type)
    && (!q || keyword([p.title, p.partner, p.type, period(p), p.keywords].join(' ')).includes(q)));
  document.getElementById('count').textContent = projectCount(matching);
  document.getElementById('pl').innerHTML = projectList(matching, direction);
  autoSpace(document.getElementById('pl'));
}

/* 把引用格式拆成題目、作者、出處來排版；拆不開的就整行照原文顯示。 */
function citation(text) {
  let parts = /^((?:19|20)\d\d)\. (.+?)\. (.+)$/.exec(text);
  if (parts) return {title: parts[2], authors: '', venue: parts[3]};
  parts = /^(.*?)（((?:19|20)\d\d)[^）]*）。(.+?)。(.*)$/.exec(text)
    || /^(.*?)\s*\(((?:19|20)\d\d)[^)]*\)\.?\s*(.+?)\s*\.\s+(.+)$/.exec(text);
  return parts ? {title: parts[3], authors: parts[1], venue: parts[4]} : {title: text, authors: '', venue: ''};
}
const highlight = authors => e(authors).replace(/Chen-Yang Cheng\*?|鄭辰仰/g, '<b>$&</b>');

export const publicationCount = (items = PUB) => `顯示 ${items.length} 篇，共 ${PUB.length} 篇`;
export const publicationList = (items = PUB, direction = -1) => groupBy([...items].sort(byYear(direction)), 'y').map(([y, items]) => `<section class="year-group" aria-labelledby="y${y}">
    <h2 id="y${y}">${y}</h2>
    <ul>${items.map(p => {
      const {title, authors, venue} = citation(p.t);
      return `<li>
        <h3>${p.url ? `<a href="${e(p.url)}" target="_blank" rel="noopener">${e(title)}</a>` : e(title)}</h3>
        ${authors ? `<p class="authors">${highlight(authors)}</p>` : ''}
        <p><span class="kind">${p.k}</span>${venue ? `<span>${e(venue)}</span>` : ''}</p>
      </li>`;
    }).join('')}</ul>
  </section>`).join('') || nothing;

function renderPublications() {
  const q = keyword(document.getElementById('q').value);
  const kind = chosen('pk');
  const year = chosen('py');
  const direction = document.getElementById('so').value === 'a' ? 1 : -1;
  const matching = PUB.filter(p => (!kind || p.k === kind) && (!year || p.y === year) && (!q || keyword(p.t).includes(q)));
  document.getElementById('count').textContent = publicationCount(matching);
  document.getElementById('pb').innerHTML = publicationList(matching, direction);
}

export function mountArchive(app, page, params) {
  const render = page === 'projects' ? renderProjects : renderPublications;
  const filters = app.querySelector('.filters');
  const search = document.getElementById('q');
  const press = button => {
    button.closest('fieldset').querySelector('[aria-pressed="true"]').setAttribute('aria-pressed', 'false');
    button.setAttribute('aria-pressed', 'true');
  };
  const reset = () => {
    search.value = '';
    for (const select of filters.querySelectorAll('select')) select.selectedIndex = 0;
    for (const all of filters.querySelectorAll('[data-value=""]')) press(all);
    render();
  };

  search.value = params.get('q') || '';
  const group = params.get('group');
  const preset = group && [...filters.querySelectorAll('#fg button')].find(button => button.dataset.value === group);
  if (preset) press(preset);

  filters.addEventListener('input', event => {
    if (!event.isComposing) render();
  });
  // 有些輸入法結束選字時不會再送出 input 事件。
  filters.addEventListener('compositionend', () => render());
  filters.addEventListener('click', event => {
    const button = event.target.closest('[data-value]');
    if (!button) return;
    const again = button.getAttribute('aria-pressed') === 'true';
    press(again ? button.closest('fieldset').querySelector('[data-value=""]') : button);
    render();
  });
  app.addEventListener('click', event => {
    if (event.target.closest('[data-reset]')) {
      reset();
      search.focus();
    }
  });
  if (search.value || preset) render();
  const bars = filters.querySelector('.year-bars');
  if (bars) bars.scrollLeft = bars.scrollWidth;
}
