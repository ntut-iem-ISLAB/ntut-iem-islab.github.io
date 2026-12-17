import {RESEARCH_STORIES} from '../../data/research.js';

function storyDiagram(scene){
  const node=([label,text],output=false)=>`<div class="diagram-node${output?' diagram-output':''}"><small>${label}</small><strong>${text}</strong></div>`;
  const arrow=symbol=>`<span class="diagram-merge" aria-hidden="true">${symbol}</span>`;
  const connector=scene.visual==='flow'?arrow('→'):'';
  const conclusion=scene.visual==='exchange'?'':arrow(scene.visual==='flow'?'→':'↓');
  return `<div class="story-diagram diagram-${scene.visual}">
    <p class="diagram-label">${scene.diagram}</p>
    <div class="diagram-cells">
      ${node(scene.left)}${connector}${node(scene.right)}${conclusion}${node(scene.output,true)}
    </div>
  </div>`;
}
export function researchStory(){
  return `<section class="research-directions" id="research-story" aria-labelledby="research-directions">
    <h2 id="research-directions" tabindex="-1">一個問題，怎麼走進實驗室？</h2>
    <p class="section-intro">從一次選購、一次排程調整，到一次設備異常。順著三個情境，看看我們怎麼把問題變成可以試驗的做法。</p>
    <div class="story-layout">
      <aside class="story-stage" aria-label="研究情境圖解">
        ${RESEARCH_STORIES.map((scene,i)=>`<div class="story-panel"${i?' hidden':''}>${storyDiagram(scene)}</div>`).join('')}
        <div class="story-nav" role="group" aria-label="前往研究情境">
          ${RESEARCH_STORIES.map((scene,i)=>`<button type="button" data-story-step="${i}"${i?'':' aria-current="step"'}>${scene.section}</button>`).join('')}
        </div>
      </aside>
      <div class="story-chapters">
        ${RESEARCH_STORIES.map((scene,i)=>`<article class="story-chapter${i===0?' is-current':''}" aria-labelledby="story-chapter-${i}">
          <p class="chapter-domain">${scene.section}</p>
          <h3 id="story-chapter-${i}" tabindex="-1">${scene.title}</h3>
          <p class="story-question">${scene.question}</p>
          <p class="story-body">${scene.body}</p>
          <a class="case-link" href="#coop?q=${encodeURIComponent(scene.query)}">${scene.caseLabel}<span aria-hidden="true">→</span></a>
          <div class="story-inline">${storyDiagram(scene)}</div>
        </article>`).join('')}
      </div>
    </div>
  </section>`;
}
export function mountResearchStory(app){
  const chapters=[...app.querySelectorAll('.story-chapter')];
  const panels=[...app.querySelectorAll('.story-panel')];
  const buttons=[...app.querySelectorAll('[data-story-step]')];
  const desktop=matchMedia('(min-width:900px) and (min-height:560px)');
  const reduceMotion=matchMedia('(prefers-reduced-motion:reduce)');
  const listeners=new AbortController();
  const {signal}=listeners;
  let current=0;
  let frame=0;

  function showChapter(index){
    if(index===current)return;
    panels[current].hidden=true;
    buttons[current].removeAttribute('aria-current');
    chapters[current].classList.remove('is-current');
    panels[index].hidden=false;
    buttons[index].setAttribute('aria-current','step');
    chapters[index].classList.add('is-current');
    current=index;
  }
  function syncChapter(){
    frame=0;
    if(!desktop.matches)return;
    const readingLine=innerHeight*.49;
    let index=0;
    for(const [i,chapter] of chapters.entries()){
      if(chapter.getBoundingClientRect().top<=readingLine)index=i;
    }
    showChapter(index);
  }
  function scheduleSync(){
    if(!frame)frame=requestAnimationFrame(syncChapter);
  }
  addEventListener('scroll',scheduleSync,{passive:true,signal});
  addEventListener('resize',scheduleSync,{signal});
  signal.addEventListener('abort',()=>cancelAnimationFrame(frame),{once:true});
  app.querySelector('.story-nav').addEventListener('click',event=>{
    const button=event.target.closest('[data-story-step]');
    if(!button)return;
    const index=Number(button.dataset.storyStep);
    chapters[index].querySelector('h3').focus({preventScroll:true});
    chapters[index].scrollIntoView({block:'center',behavior:reduceMotion.matches?'instant':'smooth'});
  },{signal});
  syncChapter();
  return () => listeners.abort();
}
