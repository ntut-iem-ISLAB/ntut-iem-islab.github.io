import {PR, period, isActive} from '../../data/projects.js';
import {PUB} from '../../data/publications.js';
import {HON, TEAM, EDU, EXP} from '../../data/people.js';
import {LAB} from '../../data/lab.js';
import {HERO_EXAMPLES} from '../../data/research.js';
import {e, letters, phrases} from './dom.js';
import {d, lang, t} from './i18n.js';
import {link, photo} from './site.js';
import {zoomable} from './media.js';
import {facebookTimeline} from './facebook.js';
import {projectCount, projectFilters, projectList, publicationCount, publicationFilters, publicationList} from './archives.js';
import {researchStory} from './research.js';
import {motionToggle} from './stage.js';

export const FIELDS = ['生成式AI', '先進規劃與排程', '大數據分析與應用', '產業營運模式分析', '精實管理'];
const fields = () => t(FIELDS, ['Generative AI', 'Advanced planning and scheduling', 'Big data analytics', 'Business model analysis', 'Lean management']);
const sep = () => t('、', ', ');
const firstYear = PR.reduce((first, p) => (p.year < first ? p.year : first), '9999');
const memberCount = TEAM.reduce((sum, cohort) => sum + cohort.members.length, 0);

const portrait = (loading = '') => `<img src="${photo('professor.png')}" width="260" height="260" alt="${t('鄭辰仰教授', 'Professor Chen-Yang Cheng')}"${loading}>`;
const pageTitle = (title, english, note = '') => `<div class="page-title wrap"><h1>${letters(t(title, english))}${lang === 'en' ? '' : `<small lang="en">${english}</small>`}</h1>${note ? `<p>${note}</p>` : ''}</div>`;
const facts = rows => `<dl class="facts">${rows.map(([name, text]) => `<div><dt>${name}</dt><dd>${text}</dd></div>`).join('')}</dl>`;
const mail = (subject = '') => `<a href="mailto:${LAB.email}${subject && '?subject=' + encodeURIComponent(subject)}">${LAB.email}</a>`;

export const footer = () => `<div class="wrap foot">
  <div class="foot-name"><b>${t(LAB.name, LAB.nameEn)}</b><span lang="${t('en', 'zh-Hant')}">${t(LAB.nameEn, LAB.name)}</span></div>
  <address>
    <p>${d(LAB.address)}<br>${d(LAB.room)}</p>
    <p>${t('電話', 'Tel')} ${LAB.tel}<br>${t('信箱', 'Email')} ${mail()}</p>
  </address>
  <div class="foot-links">
    <a href="${LAB.school}"><img class="logo-school" src="${photo('taipei-tech-logo.webp')}" alt="${t('國立臺北科技大學', 'National Taipei University of Technology')}" width="2008" height="1350"></a>
    <a href="${LAB.departmentUrl}"><img class="logo-department" src="${photo('c3cbc1_4ba2ae3c6a0043028811a13bbb43e2d2_mv2.png')}" alt="${t('工業工程與管理系', 'Department of Industrial Engineering and Management')}" width="850" height="850"></a>
    <a class="logo-facebook" href="${LAB.facebook}" aria-label="Facebook"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13.4 21v-8h2.7l.4-3.1h-3.1V7.9c0-.9.3-1.5 1.6-1.5h1.6V3.6c-.3 0-1.2-.1-2.3-.1-2.4 0-4 1.4-4 4.1v2.3H7.6V13h2.7v8z"/></svg></a>
  </div>
  ${LAB.oldSite ? `<p class="foot-note">${t(`這裡是實驗室的官方網站。舊網站 ${LAB.oldSite} 已停止更新，聯絡資訊請以本站為準。`, `This is the lab’s official website. The old site ${LAB.oldSite} is no longer updated; please use the contact details here.`)}</p>` : ''}
</div>`;

const recent = group => {
  const list = PR.filter(p => p.group === group).sort((a, b) => b.start.localeCompare(a.start));
  const name = group === '產學' ? t('產學計畫', 'Industry projects') : t('國科會計畫', 'NSTC projects');
  return `<section aria-labelledby="recent-${group}">
    <h3 id="recent-${group}">${name}</h3>
    <ul class="recent">${list.slice(0, 4).map(p => `<li><span class="year">${p.year}</span><div>${e(d(p.title))}<p>${isActive(p) ? `<em class="active-tag">${t('進行中', 'Ongoing')}</em>` : ''}${e(d(p.partner) || period(p))}</p></div></li>`).join('')}</ul>
    <a class="more" href="${link('projects', {group})}">${t(`看全部 ${list.length} 項${name}`, `See all ${list.length} ${name.replace('projects', 'projects')}`)}</a>
  </section>`;
};

// 首頁的研究方向：名稱、搜尋字，並列出最新一項相關計畫。
const topics = [['生成式 AI', 'Generative AI', '生成式 AI'], ['數位雙生', 'Digital twins', '數位雙生'], ['製造排程', 'Scheduling', '排程'], ['客群分析', 'Customer analytics', '客群分析']];
const topic = ([zh, en, q]) => {
  const latest = PR.find(p => (p.title + p.keywords).includes(q));
  return `<a href="${link('projects', {q})}"><b>${t(zh, en)}</b><span>${e(d(latest.title))}</span></a>`;
};

function home() {
  const funded = PR.filter(p => p.group !== '教育部與校內').length;
  return `<section class="hero" aria-labelledby="home-title">
    <canvas class="hero-canvas" aria-hidden="true"></canvas>
    <div class="hero-main wrap">
      <div class="hero-copy">
        <p class="hero-school">${d(LAB.department)}</p>
        <h1 id="home-title">${lang === 'en' ? letters('Intelligent Systems', 'Laboratory') : letters('智慧型製造', '系統實驗室')}</h1>
        <p class="hero-mission">${t('從產業現場出發，做出可用的系統', 'Starting on the shop floor, building systems that work')}</p>
        <p class="hero-summary">${t('我們用生成式 AI 處理工廠和服務現場的問題：回答維運提問、整理文獻，也教機械手臂夾取和組裝。', 'We apply generative AI to problems in factories and services: answering maintenance questions, digesting papers, and teaching robot arms to grasp and assemble.')}</p>
        <div class="hero-stage"></div>
        <div class="prompt">
          <div class="prompt-head">
            <div class="prompt-tabs" role="group" aria-label="${t('選一個生成範例', 'Choose an example')}">${HERO_EXAMPLES.map(({tab}, i) => `<button type="button" data-example="${i}" aria-pressed="${!i}">${d(tab)}</button>`).join('')}</div>
            ${motionToggle()}
          </div>
          <p class="prompt-box"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l2.2 6.8L21 11l-6.8 2.2L12 20l-2.2-6.8L3 11l6.8-2.2z"/></svg><span class="prompt-text">${d(HERO_EXAMPLES[0].prompt)}</span></p>
          <p class="prompt-result"><a href="${link(HERO_EXAMPLES[0].page, {q: d(HERO_EXAMPLES[0].query)})}">${d(HERO_EXAMPLES[0].result)}</a></p>
        </div>
        <p class="actions"><a class="btn btn-amber" href="#research">${t('探索研究故事', 'Explore our research')}</a><a class="btn btn-line" href="${link('join')}">${t('了解如何加入', 'How to join')}</a></p>
      </div>
    </div>
    <nav class="topics wrap" aria-label="${t('依研究方向看計畫', 'Projects by research area')}">${topics.map(topic).join('')}</nav>
  </section>

  ${researchStory()}

  <section class="steps" aria-labelledby="steps-title">
    <div class="wrap">
      <h2 id="steps-title">${phrases(t('跟產業合作，學生可以做什麼？', 'What do students do|on industry projects?'))}</h2>
      <ol>
        <li><h3>${t('理解現場', 'Understand the site')}</h3><p>${t('梳理工作流程、蒐集資料，找出需要改善的環節。', 'Map the workflow, collect data and find what needs improving.')}</p></li>
        <li><h3>${t('做出原型', 'Build a prototype')}</h3><p>${t('建立模擬、排程演算法或 AI 工具，讓方法可以被測試。', 'Create simulations, scheduling algorithms or AI tools so the idea can be tested.')}</p></li>
        <li><h3>${t('驗證成效', 'Measure the results')}</h3><p>${t('用交期、操作時間或回答品質等指標，比較改善前後的差異。', 'Compare before and after using due dates, operating time or answer quality.')}</p></li>
      </ol>
    </div>
  </section>

  <section class="results wrap" aria-labelledby="results-title">
    <div class="results-count">
      <h2 id="results-title">${t('實驗室成果', 'Our work')}</h2>
      <p><a href="${link('projects')}"><b data-count>${funded}</b>${t('項國科會與產學計畫', 'NSTC and industry projects')}</a></p>
      <p><a href="${link('team')}"><b data-count>${memberCount}</b>${t('位研究生與校友', 'graduate students and alumni')}</a></p>
    </div>
    <div class="results-recent">${recent('國科會')}${recent('產學')}</div>
  </section>

  <section class="crew" aria-labelledby="invite-title">
    <figure class="crew-photo"><img src="${photo('isl-team-hero.webp')}" width="960" height="720" loading="lazy" alt="${t('實驗室師生十多人在夜晚街頭的合照', 'Group photo of lab members on a street at night')}"></figure>
    <div class="crew-invite">
      <h2 id="invite-title">${phrases(t('想用資料解決|服務或工廠問題？', 'Want to solve real problems|with data?'))}</h2>
      <p>${t('歡迎來信分享你想研究的情境，和想動手做的事。', 'Email us about the situation you want to study and what you want to build. International students are welcome to get in touch.')}</p>
      <p><a class="btn btn-amber" href="${link('join')}">${t('加入我們', 'Join us')}</a></p>
    </div>
  </section>

  <section class="latest wrap" aria-labelledby="latest-title">
    <h2 id="latest-title">${t('最新消息', 'News')}</h2>
    <div class="latest-grid">
      ${facebookTimeline()}
      <section class="advisor" aria-labelledby="advisor-title">
        ${portrait(' loading="lazy"')}
        <h3 id="advisor-title">${t('指導教授　鄭辰仰', 'Advisor: Prof. Chen-Yang Cheng')}</h3>
        <p>${t('美國賓州州立大學工業工程博士', 'Ph.D. in Industrial Engineering, Penn State')}</p>
        <h4>${t('研究專長', 'Research interests')}</h4>
        <ul>${fields().map(field => `<li>${field}</li>`).join('')}</ul>
        <a class="more" href="${link('professor')}">${t('閱讀完整簡介', 'Full profile')}</a>
      </section>
    </div>
  </section>`;
}

const professor = () => `<div class="profile">
    <div class="wrap">
      ${portrait()}
      <div><h1>${letters(t('鄭辰仰 教授', 'Chen-Yang Cheng'))}<small lang="${t('en', 'zh-Hant')}">${t('Professor Chen-Yang Cheng', '鄭辰仰 教授')}</small></h1><p>${d('教授兼管理學院產學副院長')}</p></div>
    </div>
  </div>
  <div class="wrap split">
    <h2>${t('學術背景', 'Background')}</h2>
    ${facts([
      [t('學歷', 'Education'), EDU.map(([place, degree]) => `${e(d(place))}${t(' ', ', ')}${e(d(degree))}`).join('<br>')],
      [t('研究專長', 'Research interests'), fields().join(sep())],
      [t('授課領域', 'Teaching'), t('製造程序、工廠實習、自動化生產系統、企業電子化、電腦整合與彈性製造、工程圖學', 'Manufacturing processes, shop practice, automated production systems, e-business, computer-integrated and flexible manufacturing, engineering drawing')]
    ])}
    <h2>${t('經歷', 'Experience')}</h2>
    <ul class="ruled">${EXP.map(([place, role]) => `<li><b>${e(d(place))}</b><span>${e(d(role))}</span></li>`).join('')}</ul>
    <h2>${t('榮譽事蹟', 'Honors')}</h2>
    <ol class="honors">${HON.map(([year, records]) => `<li><time datetime="${year}">${year}</time><ul>${records.map(record => `<li>${e(d(record))}</li>`).join('')}</ul></li>`).join('')}</ol>
  </div>
  <p class="wrap note">${t('官方簡介請見', 'Official profile: ')}<a href="${LAB.professorUrl}">${t('臺北科大工業工程與管理系專任師資', 'Taipei Tech IEM faculty page (in Chinese)')}</a>${t('。', '.')}</p>`;

const projects = () => `${pageTitle('產學計畫', t('Industry–University Cooperative Projects', 'Projects'), t(`${firstYear} 年起執行的 ${PR.length} 項國科會、產學與教育部計畫，合作單位包含友達光電、工研院、錩新科技等。`, `${PR.length} NSTC, industry and Ministry of Education projects since ${firstYear}. Partners include AU Optronics and ITRI.`))}
  <div class="archive wrap">
    ${projectFilters()}
    <p class="count" id="count" role="status">${projectCount()}</p>
    <div id="pl">${projectList()}</div>
  </div>`;

const publications = () => `${pageTitle('研究著作', t('Journal papers, book chapters and conference papers', 'Publications'), t(`鄭辰仰教授與實驗室成員發表的 ${PUB.length} 篇期刊論文、專書與研討會論文。`, `${PUB.length} journal papers, book chapters and conference papers by Professor Cheng and lab members.`))}
  <div class="archive wrap">
    ${publicationFilters()}
    <p class="count" id="count" role="status">${publicationCount()}</p>
    <div id="pb">${publicationList()}</div>
  </div>`;

function team() {
  const now = new Date();
  const academicYear = now.getFullYear() - 1911 - (now.getMonth() < 7 ? 1 : 0);
  const level = year => Math.min(Math.max(academicYear - year, 0), 2);
  const cohorts = [...TEAM].sort((a, b) => b.year - a.year);
  const groups = [
    {id: 'current', name: t('在校研究生', 'Current students'), list: cohorts.filter(c => level(c.year) < 2)},
    {id: 'alumni', name: t('畢業校友', 'Alumni'), list: cohorts.filter(c => level(c.year) === 2)}
  ].filter(group => group.list.length);
  const count = group => group.list.reduce((sum, c) => sum + c.members.length, 0);
  const people = group => t(`${count(group)} 人`, `${count(group)}`);

  // 在校生和校友用同一種卡片和欄數，靠區塊、底色和標籤分辨
  const cohort = ({year, school, members}) => `<section class="cohort" aria-labelledby="c${year}">
      <div class="cohort-head"><h3 id="c${year}">${t(year, year + 1911)}${t('<span>級</span>', '')}</h3>
        ${level(year) < 2 ? `<p class="cohort-status">${[t('碩士班一年級', 'First-year master’s'), t('碩士班二年級', 'Second-year master’s')][level(year)]}</p>` : ''}
        ${school === LAB.department ? '' : `<p>${e(d(school))}</p>`}</div>
      <ul>${members.map(([zh, file, passport]) => {
        const name = t(zh, passport || zh);
        return `<li>${file ? zoomable(file, name, level(year) < 2) : `<span class="no-photo" aria-hidden="true">${e(name[0])}</span>`}<b>${e(name)}</b></li>`;
      }).join('')}</ul>
    </section>`;

  return `${pageTitle('團隊成員', 'Team', t(`${cohorts[0].year} 級至 ${cohorts.at(-1).year} 級，共 ${memberCount} 位成員與校友。`, `${memberCount} current students and alumni, entering classes of ${cohorts.at(-1).year + 1911} to ${cohorts[0].year + 1911}.`))}
  <nav class="team-jump wrap" aria-label="${t('成員分類', 'Member groups')}">${groups.map(group => `<a class="is-${group.id}" href="#${group.id}">${group.name}<span>${people(group)}</span></a>`).join('')}</nav>
  ${groups.map(group => `<section class="team-group is-${group.id}" id="${group.id}" aria-labelledby="h-${group.id}">
    <div class="wrap"><h2 id="h-${group.id}">${group.name}<span>${people(group)}</span></h2>
    ${group.list.map(cohort).join('')}</div>
  </section>`).join('')}`;
}

const life = () => `<div class="wrap life">
    <div class="life-intro">
      <h1>${lang === 'en' ? letters('Our Life') : `${letters('實驗室生活')}<small lang="en">Our Life</small>`}</h1>
      <p>${t('實驗室的近況和活動照片，都在 Facebook 更新。', 'Lab news and activity photos are posted on Facebook.')}</p>
      <p><a class="btn" href="${LAB.facebook}" target="_blank" rel="noopener noreferrer">${t('前往 Facebook 專頁', 'Visit the Facebook page')}</a></p>
    </div>
    ${facebookTimeline('h2', 760)}
  </div>`;

const join = () => `${pageTitle('加入我們', 'Join the lab')}
  <div class="wrap join">
    <div class="join-main">
      <p class="lead">${t('想用資料解決服務或工廠問題，或把生成式 AI 做成可測試的工具？歡迎來信分享你想研究的情境和想動手做的事。', 'Want to solve service or factory problems with data, or turn generative AI into tools that can be tested? Email us about what you want to study and build. International students are welcome to get in touch.')}</p>
      <h2>${t('來信時可以附上', 'What to include in your email')}</h2>
      <ul class="ruled">
        <li><b>${t('自我介紹', 'About you')}</b><span>${t('就讀學校與科系、年級。', 'Your school, department and year. International students: your nationality and intended start term.')}</span></li>
        <li><b>${t('學習背景', 'Background')}</b><span>${t('修過的相關課程或做過的專題，成績單若方便也可附上。', 'Related courses or projects, plus a transcript if convenient.')}</span></li>
        <li><b>${t('研究興趣', 'Research interests')}</b><span>${t('對哪個研究領域或哪一筆計畫有興趣，想了解什麼。', 'Which area or project interests you, and what you would like to know.')}</span></li>
      </ul>
      <h2>${t('來信前可以先看', 'Before you write')}</h2>
      <ul class="ruled">
        <li><b><a href="${link('projects')}">${t('產學計畫', 'Projects')}</a></b><span>${t(`實驗室做過的 ${PR.length} 項計畫與合作單位。`, `${PR.length} projects and our partners.`)}</span></li>
        <li><b><a href="${link('publications')}">${t('研究著作', 'Publications')}</a></b><span>${t(`發表過的 ${PUB.length} 篇論文。`, `${PUB.length} published papers.`)}</span></li>
        <li><b><a href="${link('team')}">${t('團隊成員', 'Team')}</a></b><span>${t('目前與畢業的學長姐。', 'Current members and alumni.')}</span></li>
      </ul>
    </div>
    <aside class="join-card" aria-labelledby="contact-title">
      <h2 id="contact-title">${t('聯絡方式', 'Contact')}</h2>
      <p><a class="btn btn-amber" href="mailto:${LAB.email}?subject=${encodeURIComponent(t('想了解加入智慧型製造系統實驗室', 'Interested in joining the Intelligent Systems Laboratory'))}">${t('寫信給鄭辰仰教授', 'Email Professor Cheng')}</a></p>
      ${facts([
        [t('信箱', 'Email'), mail()],
        [t('電話', 'Tel'), LAB.tel],
        [t('位置', 'Location'), `${d(LAB.address)}<br>${d(LAB.room)}`],
        [t('所屬系所', 'Department'), `<a href="${LAB.departmentUrl}">${d(LAB.department)}</a>`],
        [t('研究領域', 'Research areas'), fields().join(sep())]
      ])}
    </aside>
  </div>`;

export const views = {home, professor, projects, publications, team, life, join};
