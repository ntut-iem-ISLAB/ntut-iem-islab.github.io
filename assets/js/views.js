import {PR, period, isActive} from '../../data/projects.js';
import {PUB} from '../../data/publications.js';
import {HON, TEAM, EDU, EXP} from '../../data/people.js';
import {LAB} from '../../data/lab.js';
import {HERO_EXAMPLES} from '../../data/research.js';
import {e, letters, phrases} from './dom.js';
import {link, photo} from './site.js';
import {zoomable} from './media.js';
import {facebookTimeline} from './facebook.js';
import {projectCount, projectFilters, projectList, publicationCount, publicationFilters, publicationList} from './archives.js';
import {researchStory} from './research.js';
import {motionToggle} from './stage.js';

export const FIELDS = ['生成式AI', '先進規劃與排程', '大數據分析與應用', '產業營運模式分析', '精實管理'];
const firstYear = PR.reduce((first, p) => (p.year < first ? p.year : first), '9999');
const memberCount = TEAM.reduce((sum, cohort) => sum + cohort.members.length, 0);

const portrait = (loading = '') => `<img src="${photo('professor.png')}" width="260" height="260" alt="鄭辰仰教授"${loading}>`;
const pageTitle = (title, english, note = '') => `<div class="page-title wrap"><h1>${letters(title)}<small lang="en">${english}</small></h1>${note ? `<p>${note}</p>` : ''}</div>`;
const facts = rows => `<dl class="facts">${rows.map(([name, text]) => `<div><dt>${name}</dt><dd>${text}</dd></div>`).join('')}</dl>`;
const mail = (subject = '') => `<a href="mailto:${LAB.email}${subject && '?subject=' + encodeURIComponent(subject)}">${LAB.email}</a>`;

export const footer = () => `<div class="wrap foot">
  <div class="foot-name"><b>${LAB.name}</b><span lang="en">${LAB.nameEn}</span></div>
  <address>
    <p>${LAB.address}<br>${LAB.room}</p>
    <p>電話 ${LAB.tel}<br>信箱 ${mail()}</p>
  </address>
  <div class="foot-links">
    <a href="${LAB.school}"><img class="logo-school" src="${photo('taipei-tech-logo.webp')}" alt="國立臺北科技大學" width="2008" height="1350"></a>
    <a href="${LAB.departmentUrl}"><img class="logo-department" src="${photo('c3cbc1_4ba2ae3c6a0043028811a13bbb43e2d2_mv2.png')}" alt="工業工程與管理系" width="850" height="850"></a>
    <a class="logo-facebook" href="${LAB.facebook}" aria-label="Facebook"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13.4 21v-8h2.7l.4-3.1h-3.1V7.9c0-.9.3-1.5 1.6-1.5h1.6V3.6c-.3 0-1.2-.1-2.3-.1-2.4 0-4 1.4-4 4.1v2.3H7.6V13h2.7v8z"/></svg></a>
  </div>
  ${LAB.oldSite ? `<p class="foot-note">這裡是實驗室的官方網站。舊網站 ${LAB.oldSite} 已停止更新，聯絡資訊請以本站為準。</p>` : ''}
</div>`;

const recent = group => {
  const list = PR.filter(p => p.group === group).sort((a, b) => b.start.localeCompare(a.start));
  const name = group === '產學' ? '產學計畫' : '國科會計畫';
  return `<section aria-labelledby="recent-${group}">
    <h3 id="recent-${group}">${name}</h3>
    <ul class="recent">${list.slice(0, 4).map(p => `<li><span class="year">${p.year}</span><div>${e(p.title)}<p>${isActive(p) ? '<em class="active-tag">進行中</em>' : ''}${e(p.partner || period(p))}</p></div></li>`).join('')}</ul>
    <a class="more" href="${link('projects', {group})}">看全部 ${list.length} 項${name}</a>
  </section>`;
};

// 首頁的研究方向：名稱、搜尋字，並列出最新一項相關計畫。
const topics = [['生成式 AI', '生成式 AI'], ['數位雙生', '數位雙生'], ['製造排程', '排程'], ['客群分析', '客群分析']];
const topic = ([name, q]) => {
  const latest = PR.find(p => (p.title + p.keywords).includes(q));
  return `<a href="${link('projects', {q})}"><b>${name}</b><span>${e(latest.title)}</span></a>`;
};

function home() {
  const funded = PR.filter(p => p.group !== '教育部與校內').length;
  return `<section class="hero" aria-labelledby="home-title">
    <canvas class="hero-canvas" aria-hidden="true"></canvas>
    <div class="hero-main wrap">
      <div class="hero-copy">
        <p class="hero-school">${LAB.department}</p>
        <h1 id="home-title">${letters('智慧型製造', '系統實驗室')}</h1>
        <p class="hero-mission">從產業現場出發，做出可用的系統</p>
        <p class="hero-summary">我們用生成式 AI 處理工廠和服務現場的問題：回答維運提問、整理文獻，也教機械手臂夾取和組裝。</p>
        <div class="hero-stage"></div>
        <div class="prompt">
          <div class="prompt-head">
            <div class="prompt-tabs" role="group" aria-label="選一個生成範例">${HERO_EXAMPLES.map(({tab}, i) => `<button type="button" data-example="${i}" aria-pressed="${!i}">${tab}</button>`).join('')}</div>
            ${motionToggle()}
          </div>
          <p class="prompt-box"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l2.2 6.8L21 11l-6.8 2.2L12 20l-2.2-6.8L3 11l6.8-2.2z"/></svg><span class="prompt-text">${HERO_EXAMPLES[0].prompt}</span></p>
          <p class="prompt-result"><a href="${link(HERO_EXAMPLES[0].page, {q: HERO_EXAMPLES[0].query})}">${HERO_EXAMPLES[0].result}</a></p>
        </div>
        <p class="actions"><a class="btn btn-amber" href="#research">探索研究故事</a><a class="btn btn-line" href="${link('join')}">了解如何加入</a></p>
      </div>
    </div>
    <nav class="topics wrap" aria-label="依研究方向看計畫">${topics.map(topic).join('')}</nav>
  </section>

  ${researchStory()}

  <section class="steps" aria-labelledby="steps-title">
    <div class="wrap">
      <h2 id="steps-title">${phrases('跟產業合作，學生可以做什麼？')}</h2>
      <ol>
        <li><h3>理解現場</h3><p>梳理工作流程、蒐集資料，找出需要改善的環節。</p></li>
        <li><h3>做出原型</h3><p>建立模擬、排程演算法或 AI 工具，讓方法可以被測試。</p></li>
        <li><h3>驗證成效</h3><p>用交期、操作時間或回答品質等指標，比較改善前後的差異。</p></li>
      </ol>
    </div>
  </section>

  <section class="results wrap" aria-labelledby="results-title">
    <div class="results-count">
      <h2 id="results-title">實驗室成果</h2>
      <p><a href="${link('projects')}"><b data-count>${funded}</b>項國科會與產學計畫</a></p>
      <p><a href="${link('team')}"><b data-count>${memberCount}</b>位研究生與校友</a></p>
    </div>
    <div class="results-recent">${recent('國科會')}${recent('產學')}</div>
  </section>

  <section class="crew" aria-labelledby="invite-title">
    <figure class="crew-photo"><img src="${photo('isl-team-hero.webp')}" width="960" height="720" loading="lazy" alt="實驗室師生十多人在夜晚街頭的合照"></figure>
    <div class="crew-invite">
      <h2 id="invite-title">${phrases('想用資料解決|服務或工廠問題？')}</h2>
      <p>歡迎來信分享你想研究的情境，和想動手做的事。</p>
      <p><a class="btn btn-amber" href="${link('join')}">加入我們</a></p>
    </div>
  </section>

  <section class="latest wrap" aria-labelledby="latest-title">
    <h2 id="latest-title">最新消息</h2>
    <div class="latest-grid">
      ${facebookTimeline()}
      <section class="advisor" aria-labelledby="advisor-title">
        ${portrait(' loading="lazy"')}
        <h3 id="advisor-title">指導教授　鄭辰仰</h3>
        <p>美國賓州州立大學工業工程博士</p>
        <h4>研究專長</h4>
        <ul>${FIELDS.map(field => `<li>${field}</li>`).join('')}</ul>
        <a class="more" href="${link('professor')}">閱讀完整簡介</a>
      </section>
    </div>
  </section>`;
}

const professor = () => `<div class="profile">
    <div class="wrap">
      ${portrait()}
      <div><h1>${letters('鄭辰仰 教授')}<small lang="en">Professor Chen-Yang Cheng</small></h1><p>教授兼管理學院產學副院長</p></div>
    </div>
  </div>
  <div class="wrap split">
    <h2>學術背景</h2>
    ${facts([
      ['學歷', EDU.map(([place, degree]) => `${e(place)} ${e(degree)}`).join('<br>')],
      ['研究專長', FIELDS.join('、')],
      ['授課領域', '製造程序、工廠實習、自動化生產系統、企業電子化、電腦整合與彈性製造、工程圖學']
    ])}
    <h2>經歷</h2>
    <ul class="ruled">${EXP.map(([place, role]) => `<li><b>${e(place)}</b><span>${e(role)}</span></li>`).join('')}</ul>
    <h2>榮譽事蹟</h2>
    <ol class="honors">${HON.map(([year, records]) => `<li><time datetime="${year}">${year}</time><ul>${records.map(record => `<li>${e(record)}</li>`).join('')}</ul></li>`).join('')}</ol>
  </div>
  <p class="wrap note">官方簡介請見<a href="${LAB.professorUrl}">臺北科大工業工程與管理系專任師資</a>。</p>`;

const projects = () => `${pageTitle('產學計畫', 'Industry–University Cooperative Projects', `${firstYear} 年起執行的 ${PR.length} 項國科會、產學與教育部計畫，合作單位包含友達光電、工研院、錩新科技等。`)}
  <div class="archive wrap">
    ${projectFilters()}
    <p class="count" id="count" role="status">${projectCount()}</p>
    <div id="pl">${projectList()}</div>
  </div>`;

const publications = () => `${pageTitle('研究著作', 'Journal papers, book chapters and conference papers', `鄭辰仰教授與實驗室成員發表的 ${PUB.length} 篇期刊論文、專書與研討會論文。`)}
  <div class="archive wrap">
    ${publicationFilters()}
    <p class="count" id="count" role="status">${publicationCount()}</p>
    <div id="pb">${publicationList()}</div>
  </div>`;

function team() {
  const now = new Date();
  const academicYear = now.getFullYear() - 1911 - (now.getMonth() < 7 ? 1 : 0);
  const status = year => ['碩士班一年級', '碩士班二年級'][Math.max(academicYear - year, 0)] || '畢業校友';
  const cohorts = [...TEAM].sort((a, b) => b.year - a.year);
  return `${pageTitle('團隊成員', 'Team', `${cohorts[0].year} 級至 ${cohorts.at(-1).year} 級，共 ${memberCount} 位成員與校友。`)}
  <div class="cohorts wrap">${cohorts.map(({year, school, members}, i) => `<section class="cohort${status(year) === '畢業校友' ? '' : ' is-current'}" aria-labelledby="c${year}">
    <div class="cohort-head"><h2 id="c${year}">${year}<span>級</span></h2><p>${status(year)}<br>${e(school)}</p></div>
    <ul>${members.map(([name, file]) => `<li>${file ? zoomable(file, name, i < 2) : `<span class="no-photo" aria-hidden="true">${e(name[0])}</span>`}<b>${e(name)}</b></li>`).join('')}</ul>
  </section>`).join('')}</div>`;
}

const life = () => `<div class="wrap life">
    <div class="life-intro">
      <h1>${letters('實驗室生活')}<small lang="en">Our Life</small></h1>
      <p>實驗室的近況和活動照片，都在 Facebook 更新。</p>
      <p><a class="btn" href="${LAB.facebook}" target="_blank" rel="noopener noreferrer">前往 Facebook 專頁</a></p>
    </div>
    ${facebookTimeline('h2', 760)}
  </div>`;

const join = () => `${pageTitle('加入我們', 'Join the lab')}
  <div class="wrap join">
    <div class="join-main">
      <p class="lead">想用資料解決服務或工廠問題，或把生成式 AI 做成可測試的工具？歡迎來信分享你想研究的情境和想動手做的事。</p>
      <h2>來信時可以附上</h2>
      <ul class="ruled">
        <li><b>自我介紹</b><span>就讀學校與科系、年級。</span></li>
        <li><b>學習背景</b><span>修過的相關課程或做過的專題，成績單若方便也可附上。</span></li>
        <li><b>研究興趣</b><span>對哪個研究領域或哪一筆計畫有興趣，想了解什麼。</span></li>
      </ul>
      <h2>來信前可以先看</h2>
      <ul class="ruled">
        <li><b><a href="${link('projects')}">產學計畫</a></b><span>實驗室做過的 ${PR.length} 項計畫與合作單位。</span></li>
        <li><b><a href="${link('publications')}">研究著作</a></b><span>發表過的 ${PUB.length} 篇論文。</span></li>
        <li><b><a href="${link('team')}">團隊成員</a></b><span>目前與畢業的學長姐。</span></li>
      </ul>
    </div>
    <aside class="join-card" aria-labelledby="contact-title">
      <h2 id="contact-title">聯絡方式</h2>
      <p><a class="btn btn-amber" href="mailto:${LAB.email}?subject=${encodeURIComponent('想了解加入智慧型製造系統實驗室')}">寫信給鄭辰仰教授</a></p>
      ${facts([
        ['信箱', mail()],
        ['電話', LAB.tel],
        ['位置', `${LAB.address}<br>${LAB.room}`],
        ['所屬系所', `<a href="${LAB.departmentUrl}">${LAB.department}</a>`],
        ['研究領域', FIELDS.join('、')]
      ])}
    </aside>
  </div>`;

export const views = {home, professor, projects, publications, team, life, join};
