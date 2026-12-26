// 把每一頁的內容直接寫進 HTML，讓不執行 JavaScript 的搜尋引擎和 AI 也讀得到。
// 會重新產生七個 index.html、sitemap.xml 和 llms.txt，所以不要手動改這些檔案。
// 推到 main 之後 GitHub 會自動執行；要在電腦上執行時：node tools/build-pages.mjs
import {existsSync, mkdirSync, readFileSync, writeFileSync} from 'node:fs';

// 版型模組載入時會用到這幾個瀏覽器功能，這裡給空的替身。
globalThis.matchMedia = () => ({matches: false, addEventListener() {}});
globalThis.document = {addEventListener() {}};


const ROOT = new URL('../', import.meta.url);
const SITE = 'https://ntut-iem-islab.github.io/';
const NAME = '智慧型製造系統實驗室 ISLab';
const load = path => import(new URL(path, ROOT));
const [{PAGES}, {LAB}, {PR, period, isActive}, {PUB}, {EDU}, {FIELDS, footer, views}, {e, spaced}, {d, lang, setLang, t}] = await Promise.all([

  'data/pages.js', 'data/lab.js', 'data/projects.js', 'data/publications.js', 'data/people.js', 'assets/js/views.js', 'assets/js/dom.js', 'assets/js/i18n.js'
].map(load));

/* ---------- 頁面內容 ---------- */
// 文字以外的部分（標籤、樣式、著作清單）保持原樣。
function space(html) {
  let inList = false;
  return html.split(/(<[^>]+>)/).map(part => {
    if (part.startsWith('<')) {
      if (part === '<div id="pb">') inList = true;
      return part;
    }
    return inList ? part : spaced(part);
  }).join('');
}

const render = (html, up) => space(html)
  .replace(/<span class="sr-only">([^<]*)<\/span><span class="letters" aria-hidden="true">(?:<span>(?:<i [^>]*>[^<]*<\/i>\s*)*<\/span>\s*)*<\/span>/g, '$1')
  .replaceAll(`"${ROOT.href}"`, `"${up || './'}"`)
  .replaceAll(ROOT.href, up);

/* ---------- 給搜尋引擎的結構化資料 ---------- */
const ORGANIZATION = SITE + '#organization';
const PROFESSOR = SITE + '#professor';
const department = {
  '@type': 'CollegeOrUniversity',
  name: '國立臺北科技大學工業工程與管理系',
  alternateName: 'Department of Industrial Engineering and Management, National Taipei University of Technology',
  url: LAB.departmentUrl
};
const [, postalCode, addressLocality, streetAddress] = /^(\d+) (.+?市)(.+)$/.exec(LAB.address);

const organization = {
  '@type': 'ResearchOrganization',
  '@id': ORGANIZATION,
  name: LAB.name,
  alternateName: [LAB.nameEn, 'Intelligent Systems Lab', 'ISLab', 'NTUT IEM ISLab', '智慧製造系統實驗室'],
  url: SITE,
  description: PAGES[0].description,
  logo: SITE + 'img/icon-180.png',
  image: SITE + 'img/share.jpg',
  email: LAB.email,
  telephone: LAB.tel,
  address: {'@type': 'PostalAddress', addressCountry: 'TW', postalCode, addressLocality, streetAddress: `${streetAddress} ${LAB.room}`},
  parentOrganization: department,
  founder: {'@id': PROFESSOR},
  knowsAbout: [...FIELDS, '機械手臂', '數位雙生', '智慧製造'],
  sameAs: [LAB.facebook]
};
const person = {
  '@type': 'Person',
  '@id': PROFESSOR,
  name: '鄭辰仰',
  alternateName: 'Chen-Yang Cheng',
  jobTitle: '教授兼管理學院產學副院長',
  url: SITE + 'professor/',
  image: SITE + 'img/professor.png',
  email: LAB.email,
  worksFor: department,
  affiliation: {'@id': ORGANIZATION},
  alumniOf: EDU.map(([name]) => ({'@type': 'CollegeOrUniversity', name})),
  knowsAbout: FIELDS,
  sameAs: ['https://ntut.elsevierpure.com/zh/persons/chen-yang-cheng/', LAB.professorUrl]
};
const TYPES = {professor: 'ProfilePage', projects: 'CollectionPage', publications: 'CollectionPage', join: 'ContactPage'};

function structuredData({id, path: folder, name, title, description}) {
  const path = t(folder, 'en/' + folder);
  const url = SITE + path;
  const page = {
    '@type': TYPES[id] || 'WebPage',
    '@id': url + '#webpage',
    url,
    name: title,
    description,
    inLanguage: t('zh-Hant-TW', 'en'),
    isPartOf: {'@id': SITE + '#website'},
    about: {'@id': id === 'professor' ? PROFESSOR : ORGANIZATION}
  };
  const graph = [{'@type': 'WebSite', '@id': SITE + '#website', url: SITE, name: NAME, alternateName: ['ISLab', LAB.name], inLanguage: 'zh-Hant-TW', publisher: {'@id': ORGANIZATION}}, page, organization, person];
  if (id === 'professor') page.mainEntity = {'@id': PROFESSOR};
  if (path) {
    page.breadcrumb = {'@id': url + '#breadcrumb'};
    graph.push({
      '@type': 'BreadcrumbList',
      '@id': url + '#breadcrumb',
      itemListElement: [
        {'@type': 'ListItem', position: 1, name: t(LAB.name, LAB.nameEn), item: SITE + t('', 'en/')},
        {'@type': 'ListItem', position: 2, name, item: url}
      ]
    });
  }
  return JSON.stringify({'@context': 'https://schema.org', '@graph': graph}, null, 1).replace(/</g, '\\u003c');
}

/* ---------- 整頁 HTML ---------- */
const legacy = `
<script>
// 舊網址（#coop?q=… 這類）轉到新的分頁，已經分享出去的連結仍然有效。
(function () {
  var pages = {prof: 'professor/', coop: 'projects/', pubs: 'publications/', team: 'team/', life: 'life/', join: 'join/'};
  var parts = location.hash.slice(1).split('?');
  if (pages[parts[0]]) location.replace(pages[parts[0]] + (parts[1] ? '?' + parts[1] : ''));
  else if (parts[1] === 'section=story') location.replace('#research');
})();
</script>`;

function html(page) {
  const {id, path, nameEn} = page;
  const title = d(page.title);
  const description = d(page.description);
  const own = t(path, 'en/' + path);
  // 回到網站根目錄的相對路徑，以及回到目前語言首頁的相對路徑
  const up = '../'.repeat(own.split('/').length - 1);
  const home = path && '../';
  const menu = PAGES.map(item => `      <a href="${home + item.path || './'}"${item.id === id ? ' aria-current="page"' : ''}>${t(`${item.name}<small lang="en">${item.nameEn}</small>`, item.nameEn)}</a>`).join('\n');
  const other = up + t('en/' + path, path) || './';
  const alternates = [['zh-Hant', path], ['en', 'en/' + path], ['x-default', path]].map(([code, to]) => `<link rel="alternate" hreflang="${code}" href="${SITE}${to}">`).join('\n');
  return `<!DOCTYPE html>
<html lang="${t('zh-Hant', 'en')}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${e(title)}</title>
<meta name="description" content="${e(description)}">
<link rel="canonical" href="${SITE}${own}">
${alternates}
<meta property="og:type" content="website">
<meta property="og:locale" content="${t('zh_TW', 'en_US')}">
<meta property="og:site_name" content="${t(NAME, 'Intelligent Systems Laboratory (ISLab)')}">
<meta property="og:title" content="${e(title)}">
<meta property="og:description" content="${e(description)}">
<meta property="og:url" content="${SITE}${own}">
<meta property="og:image" content="${SITE}img/share.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${t('智慧型製造系統實驗室生成式 AI 主視覺', 'Generative AI artwork of the Intelligent Systems Laboratory')}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="${id === 'home' ? '#0c1c35' : '#ffffff'}">
<link rel="icon" href="${up}img/icon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="${up}img/icon-180.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@100..125,400..800&amp;family=Noto+Sans+TC:wght@400;500;700;900&amp;display=swap">
<link rel="stylesheet" href="${up}assets/css/site.css">${id === 'home' && lang === 'zh' ? legacy : ''}
<script type="application/ld+json">
${structuredData(page)}
</script>
</head>
<body data-page="${id}">
<a class="skip" href="#app">${t('跳到主要內容', 'Skip to content')}</a>
<header class="site-header">
  <div class="wrap header-row">
    <a class="brand" href="${home || './'}">
      <span><b>${t(LAB.name, LAB.nameEn)}</b><small lang="${t('en', 'zh-Hant')}">${t(LAB.nameEn, LAB.name)}</small></span>
    </a>
    <a class="lang" href="${other}" lang="${t('en', 'zh-Hant')}" hreflang="${t('en', 'zh-Hant')}">${t('EN', '中文')}</a>
    <button type="button" id="menu" aria-expanded="false" aria-controls="nav" aria-label="${t('選單', 'Menu')}"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path class="open" d="M4 6h16M4 12h16M4 18h16"/><path class="close" d="m6 6 12 12M18 6 6 18"/></svg></button>
    <nav id="nav" aria-label="${t('主選單', 'Main menu')}">
${menu}
    </nav>
  </div>
</header>
<main id="app" tabindex="-1">${render(views[id](), up)}</main>
<footer id="foot">${render(footer(), up)}</footer>
<dialog id="lightbox" aria-label="${t('放大檢視', 'Enlarged photo')}"><img alt=""><button type="button" class="btn">${t('關閉', 'Close')}</button></dialog>
<script type="module" src="${up}assets/js/app.js" blocking="render"></script>
</body>
</html>
`;
}

/* ---------- llms.txt ---------- */
const newest = [...PR].sort((a, b) => b.start.localeCompare(a.start));
const line = p => `- ${p.title}（${[p.partner, p.type, period(p)].filter(Boolean).join('，')}）`;
const llms = () => `# ${LAB.name}（ISLab，鄭辰仰教授）
> ${LAB.nameEn} (ISLab), led by Professor Chen-Yang Cheng, Department of Industrial Engineering and Management, National Taipei University of Technology (NTUT / Taipei Tech), Taiwan.

這裡是實驗室的官方網站：${SITE}
${LAB.oldSite ? `舊網站 ${LAB.oldSite} 已停止更新，上面的電話、研究室位置和成員資料都已過時，請以本站為準。\n` : ''}本實驗室屬於工業工程與管理系，和臺北科大電機工程系的「智慧型系統實驗室」是不同單位。

## 實驗室簡介
- 指導教授：鄭辰仰（Chen-Yang Cheng），教授兼管理學院產學副院長。學歷：${EDU.map(item => item.join('')).join('；')}
- 研究重心：生成式 AI 的產業應用；機械手臂、數位雙生與排程的研究也持續進行
- 研究專長：${FIELDS.join('、')}
- 成果：${PR.length} 項計畫、${PUB.length} 篇著作

## 聯絡方式
- 信箱：${LAB.email}
- 電話：${LAB.tel}
- 地址：${LAB.address} ${LAB.room}
- Facebook：${LAB.facebook}

## 進行中的計畫
${newest.filter(p => isActive(p)).map(line).join('\n')}

## English version
${SITE}en/

## 網站導覽
${PAGES.map(({path, name, description}) => `- [${name}](${SITE}${path}): ${description}`).join('\n')}

## 原始資料
- [計畫清單](${SITE}data/projects.js)
- [著作清單](${SITE}data/publications.js)
- [成員、學經歷與榮譽](${SITE}data/people.js)
`;

/* ---------- 寫入檔案，只有內容變動的頁面才更新日期 ---------- */
const file = path => new URL(path, ROOT);
const read = path => (existsSync(file(path)) ? readFileSync(file(path), 'utf8').replace(/\r\n/g, '\n') : '');
function save(path, content) {
  if (read(path) === content) return false;
  writeFileSync(file(path), content);
  console.log('已更新', path);
  return true;
}

const today = new Date().toLocaleDateString('sv-SE', {timeZone: 'Asia/Taipei'});
const dates = Object.fromEntries([...read('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc><lastmod>([^<]+)</g)].map(([, url, date]) => [url, date]));
const entries = ['zh', 'en'].flatMap(code => PAGES.map(page => {
  setLang(code);
  const path = t(page.path, 'en/' + page.path);
  const url = SITE + path;
  if (path) mkdirSync(file(path), {recursive: true});
  const changed = save(path + 'index.html', html(page));
  return `  <url><loc>${url}</loc><lastmod>${changed || !dates[url] ? today : dates[url]}</lastmod></url>`;
}));
setLang('zh');
save('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries.join('\n')}
</urlset>
`);
save('llms.txt', llms());
