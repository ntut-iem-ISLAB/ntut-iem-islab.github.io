import {PR, GROUPS, period, isActive} from '../../data/projects.js';
import {PUB} from '../../data/publications.js';
import {autoSpace, e} from './dom.js';
import {d, t} from './i18n.js';

// 篩選用的值一律是中文（網址參數也用它），只有顯示的文字會換語言。
const LABELS = {
  '國科會': 'NSTC', '產學': 'Industry', '教育部與校內': 'MOE & university',
  '企業產學計畫案': 'Industry–university project (company)', '政府產學計畫案': 'Industry–university project (government)',
  '其他單位產學計畫案': 'Industry–university project (other)', '國科會專題研究計畫': 'NSTC research project',
  '國科會產學計畫案': 'NSTC industry–university project', '教育部其他案件': 'Ministry of Education project',
  '教育部計畫型獎助案': 'Ministry of Education grant', '校內補助案': 'University grant',
  '期刊論文': 'Journal article', '專書': 'Book chapter', '研討會論文': 'Conference paper'
};
const show = value => t(value, LABELS[value]);

const tally = values => values.reduce((counts, value) => counts.set(value, (counts.get(value) || 0) + 1), new Map());

function pills(id, label, allLabel, values, order) {
  const counts = tally(values);
  const items = order || [...counts.keys()];
  return `<fieldset class="filter" id="${id}">
    <legend>${label}</legend>
    <div class="pills">${['', ...items].map(value => `<button type="button" class="pill" data-value="${e(value)}" aria-pressed="${!value}">${e(value ? show(value) : allLabel)}<small>${value ? counts.get(value) : values.length}</small></button>`).join('')}</div>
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
    <button type="button" class="pill" data-value="" aria-pressed="true">${t('所有年份', 'All years')}</button>
    <div class="year-bars">${range.map(year => {
      const count = counts.get(year) || 0;
      return `<button type="button" class="year-bar" data-value="${year}" aria-pressed="false" aria-label="${t(`${year} 年，${count} ${unit}`, `${year}: ${count}`)}" style="--h:${(count / top).toFixed(3)};--i:${year - first}"${count ? '' : ' disabled'}><i>${count || ''}</i><b></b><span>${year}</span></button>`;
    }).join('')}</div>
  </fieldset>`;
}

const byStart = direction => (a, b) => direction * a.start.localeCompare(b.start);
const byYear = direction => (a, b) => direction * a.y.localeCompare(b.y);

export const projectFilters = () => `<div class="filters">
  <div class="filter-tools">
    <label>${t('搜尋計畫', 'Search projects')}<input id="q" type="search" placeholder="${t('輸入計畫名稱、合作單位或年份', 'Title, partner or year')}"></label>
    <label>${t('計畫類型', 'Project type')}<select id="ft"><option value="">${t('全部類型', 'All types')}</option>${[...new Set(PR.map(p => p.type))].map(type => `<option value="${e(type)}">${e(show(type))}</option>`).join('')}</select></label>
    <label>${t('排序', 'Sort')}<select id="so"><option value="d">${t('起始日：新到舊', 'Start date: newest first')}</option><option value="a">${t('起始日：舊到新', 'Start date: oldest first')}</option></select></label>
  </div>
  ${pills('fg', t('經費來源', 'Funding'), t('全部', 'All'), PR.map(p => p.group), GROUPS)}
</div>`;

export const publicationFilters = () => `<div class="filters">
  ${yearChart('py', t('發表年份', 'Year'), PUB.map(p => p.y), '篇')}
  <div class="filter-tools">
    <label>${t('搜尋著作', 'Search publications')}<input id="q" type="search" placeholder="${t('輸入題目、作者或期刊', 'Title, author or journal')}"></label>
    <label>${t('排序', 'Sort')}<select id="so"><option value="d">${t('年份：新到舊', 'Year: newest first')}</option><option value="a">${t('年份：舊到新', 'Year: oldest first')}</option></select></label>
  </div>
  ${pills('pk', t('著作類型', 'Type'), t('全部', 'All'), PUB.map(p => p.k))}
</div>`;

const chosen = id => document.getElementById(id).querySelector('[aria-pressed="true"]').dataset.value;
const keyword = text => text.normalize('NFKC').toLowerCase().replace(/\s+/g, '');
const nothing = () => `<div class="empty"><p>${t('沒有符合的項目。', 'No matching items.')}</p><button type="button" class="btn" data-reset>${t('清除搜尋和篩選', 'Clear search and filters')}</button></div>`;

function groupBy(items, key) {
  const groups = new Map();
  for (const item of items) groups.set(item[key], [...(groups.get(item[key]) || []), item]);
  return [...groups];
}

export const projectCount = (items = PR) => t(`顯示 ${items.length} 項，共 ${PR.length} 項`, `Showing ${items.length} of ${PR.length} projects`);
export const projectList = (items = PR, direction = -1) => groupBy([...items].sort(byStart(direction)), 'year').map(([year, projects]) => `<section class="year-group" aria-labelledby="y${year}">
    <h2 id="y${year}">${year}</h2>
    <ul>${projects.map(p => `<li>
      <h3>${e(d(p.title))}</h3>
      <p>${isActive(p) ? `<em class="active-tag">${t('進行中', 'Ongoing')}</em>` : ''}<span>${e(period(p))}</span><span>${e(show(p.type))}</span>${p.partner ? `<span>${e(d(p.partner))}</span>` : ''}</p>
    </li>`).join('')}</ul>
  </section>`).join('') || nothing();

function renderProjects() {
  const q = keyword(document.getElementById('q').value);
  const group = chosen('fg');
  const type = document.getElementById('ft').value;
  const direction = document.getElementById('so').value === 'a' ? 1 : -1;
  const matching = PR.filter(p => (!group || p.group === group) && (!type || p.type === type)
    && (!q || keyword([p.title, p.partner, d(p.title), d(p.partner), p.type, show(p.type), period(p), p.keywords].join(' ')).includes(q)));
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
// 著作本身照原文列出，只把我們自己加的作者註記換成英文。
const NOTES = {'本人為第一作者、通訊作者': 'Prof. Cheng: first and corresponding author', '本人為第一作者': 'Prof. Cheng: first author', '本人為通訊作者': 'Prof. Cheng: corresponding author'};
const note = venue => venue.replace(/本人為(第一作者、通訊作者|第一作者|通訊作者)[.。]?/g, match => t(match, `${NOTES[match.replace(/[.。]$/, '')]}.`));
const highlight = authors => e(authors).replace(/Chen-Yang Cheng\*?|鄭辰仰/g, '<b>$&</b>');

export const publicationCount = (items = PUB) => t(`顯示 ${items.length} 篇，共 ${PUB.length} 篇`, `Showing ${items.length} of ${PUB.length} publications`);
export const publicationList = (items = PUB, direction = -1) => groupBy([...items].sort(byYear(direction)), 'y').map(([y, items]) => `<section class="year-group" aria-labelledby="y${y}">
    <h2 id="y${y}">${y}</h2>
    <ul>${items.map(p => {
      const {title, authors, venue} = citation(p.t);
      return `<li>
        <h3>${p.url ? `<a href="${e(p.url)}" target="_blank" rel="noopener">${e(title)}</a>` : e(title)}</h3>
        ${authors ? `<p class="authors">${highlight(authors)}</p>` : ''}
        <p><span class="kind">${show(p.k)}</span>${venue ? `<span>${e(note(venue))}</span>` : ''}</p>
      </li>`;
    }).join('')}</ul>
  </section>`).join('') || nothing();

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
