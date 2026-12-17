import {PR, fmt} from '../../data/projects.js';
import {PUB} from '../../data/publications.js';
import {HON, TEAM, EXP} from '../../data/people.js';
import {LIFE, PH, PROFIMG} from '../../data/photos.js';
import {e} from './dom.js';
import {src, img} from './media.js';
import {FACEBOOK_PAGE, facebookTimeline} from './facebook.js';
import {researchStory} from './research.js';
import {archivePills} from './archives.js';

const PROF=`<div class="pf"><img src="${PROFIMG}" width="260" height="260" alt="鄭辰仰 教授"><div><h1>鄭辰仰 教授<small>Professor Chen-Yang Cheng · 教授兼管理學院產學副院長</small></h1></div></div>
<dl class="kv"><div><dt>學歷</dt><dd>美國賓州州立大學 工業工程系 博士</dd></div><div><dt>研究專長</dt><dd>先進規劃與排程｜大數據分析與應用｜產業營運模式分析｜精實管理｜生成式AI</dd></div><div><dt>授課領域</dt><dd>製造程序｜工廠實習｜自動化生產系統｜企業電子化｜電腦整合與彈性製造｜工程圖學</dd></div></dl>
<h2>經歷</h2><ul class="exp">${EXP.map(([a,b])=>`<li><b>${e(a)}</b><span>${e(b)}</span></li>`).join('')}</ul>
<p class="meta">官方簡介請見 <a href="https://iem.ntut.edu.tw/p/405-1081-121439,c3754.php?Lang=zh-tw">臺北科大工業工程與管理系專任師資</a></p>`;

export const FOOT=`<div class="ft" id="contact"><div><hr><h2>CONTACT</h2><p>106 臺北市大安區忠孝東路三段1號<br>宏裕科技研究大樓 543室</p><p>Tel: (02) 2771-2171 #2341</p><p><a href="mailto:cycheng@ntut.edu.tw">E-Mail：cycheng@ntut.edu.tw</a></p>
<div class="soc" aria-label="相關網站"><a href="https://www.facebook.com/cycheng0807" aria-label="Facebook"><svg width="48" height="48" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="24" fill="#fff"/><path d="M26.5 38V26h4l.6-4.7h-4.6v-3c0-1.4.4-2.3 2.3-2.3h2.4v-4.2c-.4-.1-1.8-.2-3.5-.2-3.500 0-5.800 2.100-5.800 6v3.700h-4V26h4v12z" fill="#17325c"/></svg></a>
<a class="ntut-logo-link" href="https://www.ntut.edu.tw/" aria-label="國立臺北科技大學官網"><img src="img/taipei-tech-logo.webp" alt="Taipei Tech" width="2008" height="1350"></a>
<a href="https://iem.ntut.edu.tw/index.php" aria-label="IEM NTUT"><img data-f="c3cbc1_4ba2ae3c6a0043028811a13bbb43e2d2~mv2.png" referrerpolicy="no-referrer" src="${src('c3cbc1_4ba2ae3c6a0043028811a13bbb43e2d2~mv2.png')}" alt="IEM NTUT"></a></div></div>
</div>`;

function labStats() {
  const awardPattern = /獎|優勝|佳作|第[一二三四五六七八九十0-9]+名|優良導師|Best Student Paper/i;
  const projects = PR.filter(({g}) => g === '國科會' || g === '產學').length;
  const students = new Set(TEAM.flatMap(([, , names]) => names.map(name => name.trim())).filter(Boolean)).size;
  const awards = HON.flatMap(([, records]) => records).filter(record => awardPattern.test(record)).length;
  const totals = [
    ['歷年國科會與產學計畫總數', projects, '項', '#coop'],
    ['培育碩博士生人數', students, '位', '#team'],
    ['獲獎紀錄數', awards, '筆', '#prof']
  ];
  const numberFormat = new Intl.NumberFormat('zh-TW');
  return `<section class="lab-stats" aria-labelledby="lab-stats-title">
    <h2 id="lab-stats-title">實驗室成果</h2>
    <dl>${totals.map(([label, total, unit, href]) => {
      const formatted = numberFormat.format(total);
      return `<div class="lab-stat">
        <dt><a href="${href}">${label}</a></dt>
        <dd><span aria-hidden="true"><span class="lab-stat-value" data-count="${total}">${formatted}</span><span class="lab-stat-unit">${unit}</span></span>
          <span class="lab-stat-readable">${formatted} ${unit}</span></dd>
      </div>`;
    }).join('')}</dl>
    <p class="meta">培育人數依現有研究生與校友名錄去重計算，名錄未另標博士生。獲獎數依榮譽名錄的獎項與競賽名次統計。</p>
  </section>`;
}
export const views={
home:()=>`<section class="hero vision-hero" aria-labelledby="home-title">
  <canvas class="hero-network" aria-hidden="true"></canvas>
  <div class="hero-inner">
    <div>
      <p class="hero-school">國立臺北科技大學 · 工業工程與管理系</p>
      <p class="hero-identity">智慧型製造系統實驗室 · Intelligent Systems Laboratory</p>
      <h1 id="home-title"><span>從產業現場出發，</span><span>做出可用的系統</span></h1>
      <p class="hero-summary">我們從工廠現場與日常服務找問題，用工業工程和生成式 AI 做出原型，再透過模擬或實驗，驗證方法是否真的有幫助。</p>
      <div class="hero-topics">
        <p class="hero-topics-label" id="hero-topics-label">研究方向</p>
        <ul aria-labelledby="hero-topics-label">
          <li><a class="hero-topic" href="#pubs?q=${encodeURIComponent('recommendation')}">推薦系統</a></li>
          <li><a class="hero-topic" href="#coop?q=${encodeURIComponent('數位雙生')}">數位雙生</a></li>
          <li><a class="hero-topic" href="#coop?q=${encodeURIComponent('排程')}">製造排程</a></li>
          <li><a class="hero-topic" href="#coop?q=${encodeURIComponent('生成式 AI')}">生成式 AI</a></li>
        </ul>
      </div>
      <p class="cta"><a class="btn" href="#home?section=story">探索研究故事</a><a class="btn ghost" href="#coop">看產學合作案例</a><a class="btn ghost" href="#join">了解如何加入</a></p>
    </div>
    <figure class="hero-photo">
      <img src="img/isl-team-hero.webp" width="960" height="720" alt="智慧型製造系統實驗室師生合照" fetchpriority="high">
      <figcaption><span>實驗室師生合影</span><a href="#life">瀏覽實驗室生活</a></figcaption>
    </figure>
  </div>
</section>
<div class="home-content">
${labStats()}
${researchStory()}
<section class="collab-flow" aria-labelledby="collab-flow">
  <h2 id="collab-flow">跟產業合作，學生可以做什麼？</h2>
  <ol>
    <li><strong>理解現場</strong>梳理工作流程、蒐集資料，找出需要改善的環節。</li>
    <li><strong>做出原型</strong>建立模擬、排程演算法或 AI 工具，讓方法可以被測試。</li>
    <li><strong>驗證成效</strong>用交期、操作時間或回答品質等指標，比較改善前後的差異。</li>
  </ol>
  <a href="#pubs">瀏覽研究著作</a>
</section>
<h2>最新消息</h2>
<div class="news-layout">
  ${facebookTimeline()}
  <section aria-labelledby="news-archive">
    <h3 id="news-archive">歷年活動與榮譽</h3>
    <ul class="rows"><li><span class="k">2020/08/07</span><div><h3 style="margin-top:0">老師生日聚餐</h3><p>邀請實驗室夥伴以及畢業學長姐們，一同回來團聚用餐，祝賀老師生日快樂，身體健康~</p><div class="ph" style="margin-top:12px">${img('1a1707_6f6c3fd28b52443f8212e5eddc5a44f8~mv2.jpg','2020/08/07 鄭家聚餐')}${img('1a1707_5aaf5b97d491442cb4ae4ea27a62ef95~mv2.jpg','2020/08/07 鄭家聚餐')}</div></div></li>
<li><span class="k">2019</span><div><h3 style="margin-top:0">SOLOMON AI Vision Camp 第二名</h3><p>鄭老師研究團隊參與 2019 SOLOMON AI Vision Camp 競賽，得到第二名佳績，成績斐然，在此恭喜各位~</p></div></li></ul></section></div>
${['產學','國科會'].map(g=>{const L=PR.filter(p=>p.g==g).sort((x,y)=>y.period.localeCompare(x.period));return`<section class="grp"><h2>${g=='產學'?'產學計畫':'國科會計畫'}<small>共 ${L.length} 項</small></h2><p class="meta">${g=='產學'?'企業、政府與其他單位委託':'國科會（科技部）專題研究與產學合作'}，最近的計畫：</p><ul class="rows tight">${L.slice(0,5).map(p=>`<li><span class="yr">${p.year}</span><div>${e(p.title)}<br><span class="meta">${fmt(p)}</span></div></li>`).join('')}</ul><p><a href="#coop" data-g="${g}">查看全部${L.length}項${g=='產學'?'產學計畫':'國科會計畫'}</a></p></section>`}).join('').replace(/^/,'<div class="two project-overview">')+'</div>'}
<h2>指導教授</h2><div class="pf sm"><img src="${PROFIMG}" width="260" height="260" alt="鄭辰仰 教授" loading="lazy"><div><p><b>鄭辰仰 教授</b>，美國賓州州立大學工業工程博士。研究專長：先進規劃與排程｜產業營運模式分析｜精實管理｜生成式AI。<a href="#prof">閱讀完整簡介</a></p></div></div></div>`,
prof:()=>`${PROF}
  <h2>榮譽事蹟</h2>
  <ol class="honor-timeline">
    ${HON.map(([year, records]) => `<li class="honor-year"><div class="honor-record">
      <h3><time datetime="${e(year)}">${e(year)}</time></h3>
      <ul>${records.map(record => `<li>${e(record)}</li>`).join('')}</ul>
    </div></li>`).join('')}
  </ol>`,
coop:(projectGroup)=>`<h1>產學計畫<small>Industry–University Cooperative Projects</small></h1>
  <div class="archive-filters">
    <div class="tools">
      <input id="q" type="search" placeholder="搜尋計畫" aria-label="搜尋計畫" aria-controls="pl">
      <select id="ft" aria-label="計畫類型" aria-controls="pl"><option value="">全部類型</option>
        ${[...new Set(PR.map(p => p.type))].map(type => `<option>${e(type)}</option>`).join('')}
      </select>
      <select id="so" aria-label="排序方式" aria-controls="pl"><option value="d">起始日 新→舊</option><option value="a">起始日 舊→新</option></select>
    </div>
    ${archivePills('fg', '計畫分類', '全部計畫', PR.map(p => p.g), projectGroup)}
    ${archivePills('fy', '起始年份', '所有年份', PR.map(p => p.year), '', true)}
  </div>
  <p class="meta" id="cnt" role="status"></p>
  <div class="project-timeline" id="pl"></div>`,
pubs:()=>`<h1>研究著作<small>Journal papers, book chapters and conference papers</small></h1>
  <div class="archive-filters">
    <div class="tools">
      <input id="pq" type="search" placeholder="搜尋著作" aria-label="搜尋著作" aria-controls="pb">
      <select id="ps" aria-label="排序方式" aria-controls="pb"><option value="d">年份 新→舊</option><option value="n">清單順序</option><option value="a">年份 舊→新</option></select>
    </div>
    ${archivePills('pk', '著作類型', '全部類型', PUB.map(p => p.k))}
    ${archivePills('py', '發表年份', '所有年份', PUB.map(p => p.y), '', true)}
  </div>
  <p class="meta" id="pc" role="status"></p>
  <div id="pb"></div>`,
team:()=>{
  let count = 0;
  // Keep the original photo offsets before sorting the cohorts by year.
  const cohorts = TEAM.map(([, school, names]) => {
    const offset = count;
    count += names.length;
    return {school, names, offset, year: +(school.match(/(\d+)級/) || [0, 0])[1]};
  }).sort((a,b) => b.year - a.year);
  const now = new Date();
  const academicYear = now.getFullYear() - 1911 - (now.getMonth() < 7 ? 1 : 0);
  const status = year => {
    const level = academicYear - year + 1;
    return level <= 1 ? '碩士班一年級' : level === 2 ? '碩士班二年級' : '畢業校友';
  };
  return `<h1>團隊成員<small>${cohorts[0].year} 級至 ${cohorts.at(-1).year} 級，共 ${count} 位成員與校友</small></h1>
    <div class="project-timeline member-timeline">
      ${cohorts.map((cohort, index) => `<details class="timeline-year member-year"${index < 2 ? ' open' : ''}>
        <summary><strong class="timeline-year-label">${cohort.year} 級</strong><small>${status(cohort.year)}</small><b>${cohort.names.length} 位</b></summary>
        <div class="member-expand"><div class="member-cohort">
          <p class="meta">${e(cohort.school.replace(/^\d+級 /, ''))}</p>
          <ul class="grid">${cohort.names.map((name, i) => `<li class="member-card">${img(PH[cohort.offset + i], name)}<b>${e(name)}</b></li>`).join('')}</ul>
        </div></div>
      </details>`).join('')}
    </div>`;
},
life:()=>`<h1>實驗室生活<small>Our Life</small></h1>
  <div class="life-layout">
    ${facebookTimeline('h2')}
    <section class="life-gallery" aria-labelledby="life-gallery-title">
      <h2 id="life-gallery-title">實驗室相簿</h2>
      <div class="ph">${LIFE.map(f=>img(f,'Our Life 照片')).join('')}</div>
    </section>
  </div>`,
contact:()=>'',
join:()=>`<h1>加入我們<small>Join the lab</small></h1><p class="lead">想用資料解決服務或工廠問題，或把生成式 AI 做成可測試的工具？歡迎來信分享你想研究的情境和想動手做的事。</p>
<dl class="kv"><div><dt>聯絡信箱</dt><dd><a href="mailto:cycheng@ntut.edu.tw?subject=${encodeURIComponent('想了解加入智慧型製造系統實驗室')}">cycheng@ntut.edu.tw</a></dd></div><div><dt>實驗室位置</dt><dd>106 臺北市大安區忠孝東路三段1號<br>宏裕科技研究大樓 543室</dd></div><div><dt>電話</dt><dd>(02) 2771-2171 #2341</dd></div><div><dt>所屬系所</dt><dd><a href="https://iem.ntut.edu.tw/index.php">國立臺北科技大學 工業工程與管理系</a></dd></div><div><dt>研究領域</dt><dd>先進規劃與排程｜大數據分析與應用｜產業營運模式分析｜精實管理｜生成式AI</dd></div></dl>
<h2>來信時可以附上</h2><ul class="rows"><li><span class="k">自我介紹</span><div>就讀學校與科系、年級。</div></li><li><span class="k">學習背景</span><div>修過的相關課程或做過的專題，成績單若方便也可附上。</div></li><li><span class="k">研究興趣</span><div>對哪個研究領域或哪一筆計畫有興趣，想了解什麼。</div></li></ul>
<h2>來信前可以先看</h2><ul class="rows"><li><span class="k"><a href="#coop">產學計畫</a></span><div>實驗室做過的計畫與合作單位。</div></li><li><span class="k"><a href="#pubs">研究著作</a></span><div>發表過的論文。</div></li><li><span class="k"><a href="#team">團隊成員</a></span><div>目前與畢業的學長姐。</div></li></ul>`};
