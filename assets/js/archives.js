import {PR, fmt} from '../../data/projects.js';
import {PUB, PUBLICATION_LINKS} from '../../data/publications.js';
import {autoSpace, e} from './dom.js';

export function archivePills(id, label, allLabel, values, selected = '', years = false) {
  const items = [...new Set(values.filter(Boolean))];
  if (years) items.sort((a, b) => Number(b) - Number(a));
  const active = items.includes(selected) ? selected : '';
  return `<fieldset class="filter-group" id="${id}">
    <legend>${label}</legend>
    <div class="filter-pills${years ? ' filter-pills-year' : ''}">
      ${['', ...items].map(value => `<button type="button" class="filter-pill" data-filter-value="${e(value)}" aria-pressed="${value === active}">${e(value || allLabel)}</button>`).join('')}
    </div>
  </fieldset>`;
}

function archiveSelection(id) {
  return document.getElementById(id).querySelector('[aria-pressed="true"]').dataset.filterValue;
}

function archiveKeyword(value) {
  return value.normalize('NFKC').toLowerCase().replace(/\s+/g, '');
}

export function mountArchive(app, page, keyword) {
  const [searchId, resultsId, render] = page === 'coop'
    ? ['q', 'pl', renderCoop]
    : ['pq', 'pb', renderPubs];
  const filters = app.querySelector('.archive-filters');
  const results = document.getElementById(resultsId);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  document.getElementById(searchId).value = keyword;
  let animation;

  function update() {
    animation?.cancel();
    render(app);
    if (!reduced.matches && typeof results.animate === 'function') {
      animation = results.animate(
        [{opacity: .72, transform: 'scale(.99)'}, {opacity: 1, transform: 'none'}],
        {duration: 210, easing: 'cubic-bezier(.22,.61,.36,1)'}
      );
    }
  }

  filters.addEventListener('input', event => {
    if (!event.isComposing) update();
  });
  // Some IMEs end composition without sending a final input event.
  filters.addEventListener('compositionend', update);
  filters.addEventListener('click', event => {
    const pill = event.target.closest('.filter-pill');
    if (!pill || pill.getAttribute('aria-pressed') === 'true') return;
    pill.closest('fieldset').querySelector('[aria-pressed="true"]').setAttribute('aria-pressed', 'false');
    pill.setAttribute('aria-pressed', 'true');
    update();
  });
  render(app);
}

function renderCoop(app){
  const ft = document.getElementById('ft');
  const so = document.getElementById('so');
  const cnt = document.getElementById('cnt');
  const pl = document.getElementById('pl');
  const q=archiveKeyword(document.getElementById('q').value);
  const g=archiveSelection('fg'),t=ft.value,y=archiveSelection('fy'),ascending=so.value==='a';
  const matching=PR.filter(p=>(!g||p.g===g)&&(!t||p.type===t)&&(!y||p.year===y)&&(!q||archiveKeyword(p.title+p.type+p.period).includes(q)));
  matching.sort((a,b)=>(ascending?1:-1)*a.period.localeCompare(b.period));

  const years=new Map();
  for(const project of matching){
    if(!years.has(project.year))years.set(project.year,[]);
    years.get(project.year).push(project);
  }
  cnt.textContent=`顯示 ${matching.length} / ${PR.length}`;
  pl.innerHTML=[...years].map(([year,projects],i)=>{
    const items=projects.map(project=>{
      const kind=project.type==='國科會專題研究計畫'?'research':project.g==='教育部與校內'?'education':'industry';
      return `<li><span class="timeline-project-icon" data-kind="${kind}" aria-hidden="true"></span><div><span class="timeline-project-title">${e(project.title)}</span><span class="timeline-meta"><span>${e(project.type)}</span><span>${fmt(project)}</span></span></div></li>`;
    }).join('');
    const expanded=Boolean(q||t||y)||i<2;
    return `<details class="timeline-year"${expanded?' open':''}><summary><strong class="timeline-year-label">${year}</strong><small>${projects.length} 項計畫</small></summary><ul class="timeline-entries">${items}</ul></details>`;
  }).join('')||'<div class="empty">沒有符合的項目</div>';
  autoSpace(app, document.getElementById('foot'));
}
function renderPubs(){
  const pq = document.getElementById('pq');
  const ps = document.getElementById('ps');
  const pc = document.getElementById('pc');
  const pb = document.getElementById('pb');
  const q=archiveKeyword(pq.value),k=archiveSelection('pk'),y=archiveSelection('py'),o=ps.value;
let L=PUB.filter(p=>(!k||p.k==k)&&(!y||p.y==y)&&(!q||archiveKeyword(p.t).includes(q)));
if(o!='n')L=[...L].sort((a,b)=>(o=='d'?-1:1)*a.y.localeCompare(b.y));
pc.textContent=`顯示 ${L.length} / ${PUB.length}`;
const g={};L.forEach(p=>(g[p.k]=g[p.k]||[]).push(p));
pb.innerHTML=Object.entries(g).map(([h,a])=>`<h2>${h}</h2><ol class="list" style="list-style:none">${a.map(p=>`<li><span class="yr">${p.y||''}</span><div>${e(p.t)}${PUBLICATION_LINKS[p.t]?` <a class="meta" href="${PUBLICATION_LINKS[p.t]}">查看出版紀錄</a>`:""}</div></li>`).join('')}</ol>`).join('')||'<div class="empty">沒有符合的項目</div>'}
