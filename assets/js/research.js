import {RESEARCH_STORIES} from '../../data/research.js';

export function researchStory() {
  return `<section class="research-directions" id="research-story" aria-labelledby="research-directions">
    <h2 id="research-directions" tabindex="-1">一個問題，怎麼走進實驗室？</h2>
    <p class="section-intro">從一次選購、一次排程調整，到一次設備異常。順著三個情境，看看我們怎麼把問題變成可以試驗的做法。</p>
    <div class="story-card">
      <div class="story-nav" role="tablist" aria-label="研究方向">
        ${RESEARCH_STORIES.map((scene, index) => `<button type="button" role="tab" id="story-tab-${index}" aria-controls="story-${index}" aria-selected="${index === 0}" tabindex="${index === 0 ? 0 : -1}">${scene.section}</button>`).join('')}
      </div>
      <div class="story-panels">
        ${RESEARCH_STORIES.map((scene, index) => `<article class="story-chapter" role="tabpanel" id="story-${index}" aria-labelledby="story-tab-${index}" tabindex="0"${index === 0 ? '' : ' hidden'}>
          <h3>${scene.title}</h3>
          <div>
            <p class="story-question">${scene.question}</p>
            <p class="story-body">${scene.body}</p>
            <a class="case-link" href="#coop?q=${encodeURIComponent(scene.query)}">${scene.caseLabel}</a>
          </div>
        </article>`).join('')}
      </div>
    </div>
  </section>`;
}

export function mountResearchStory(app) {
  const tablist = app.querySelector('.story-nav');
  const tabs = [...tablist.querySelectorAll('[role="tab"]')];
  const panels = [...app.querySelectorAll('.story-chapter')];
  const listeners = new AbortController();
  const {signal} = listeners;
  let current = 0;

  function selectTab(index) {
    if (index === current) return;
    tabs[current].setAttribute('aria-selected', 'false');
    tabs[current].tabIndex = -1;
    panels[current].hidden = true;
    tabs[index].setAttribute('aria-selected', 'true');
    tabs[index].tabIndex = 0;
    panels[index].hidden = false;
    current = index;
  }

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => selectTab(index), {signal});
  });

  tablist.addEventListener('keydown', event => {
    const index = tabs.indexOf(event.target);
    if (index === -1) return;
    let next;
    switch (event.key) {
      case 'ArrowLeft': next = (index - 1 + tabs.length) % tabs.length; break;
      case 'ArrowRight': next = (index + 1) % tabs.length; break;
      case 'Home': next = 0; break;
      case 'End': next = tabs.length - 1; break;
      default: return;
    }
    event.preventDefault();
    selectTab(next);
    tabs[next].focus({preventScroll: true});
  }, {signal});

  return () => listeners.abort();
}
