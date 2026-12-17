import {RESEARCH_STORIES} from '../../data/research.js';

export function researchStory() {
  return `<section class="research-directions" id="research-story" aria-labelledby="research-directions">
    <h2 id="research-directions" tabindex="-1">一個問題，怎麼走進實驗室？</h2>
    <p class="section-intro">從一次選購、一次排程調整，到一次設備異常。順著三個情境，看看我們怎麼把問題變成可以試驗的做法。</p>
    <div class="story-nav" role="group" aria-label="前往研究情境">
      ${RESEARCH_STORIES.map((scene, index) => `<button type="button" aria-controls="story-${index}"${index === 0 ? ' aria-current="location"' : ''}>${scene.section}</button>`).join('')}
    </div>
    <div class="story-chapters">
      ${RESEARCH_STORIES.map((scene, index) => `<article class="story-chapter" id="story-${index}" aria-labelledby="story-chapter-${index}">
        <div>
          <p class="chapter-domain">${scene.section}</p>
          <h3 id="story-chapter-${index}" tabindex="-1">${scene.title}</h3>
        </div>
        <div>
          <p class="story-question">${scene.question}</p>
          <p class="story-body">${scene.body}</p>
          <a class="case-link" href="#coop?q=${encodeURIComponent(scene.query)}">${scene.caseLabel}</a>
        </div>
      </article>`).join('')}
    </div>
  </section>`;
}

export function mountResearchStory(app) {
  const chapters = [...app.querySelectorAll('.story-chapter')];
  const buttons = [...app.querySelectorAll('.story-nav button')];
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const listeners = new AbortController();
  const {signal} = listeners;
  let frame = 0;
  let current = 0;

  function setCurrent(index) {
    if (current === index) return;
    buttons[current].removeAttribute('aria-current');
    buttons[index].setAttribute('aria-current', 'location');
    current = index;
  }

  function syncChapter() {
    frame = 0;
    const index = chapters.findLastIndex(chapter => chapter.getBoundingClientRect().top <= 150);
    setCurrent(Math.max(0, index));
  }

  function scheduleSync() {
    if (!frame) frame = requestAnimationFrame(syncChapter);
  }

  addEventListener('scroll', scheduleSync, {passive: true, signal});
  addEventListener('resize', scheduleSync, {signal});
  buttons.forEach((button, index) => button.addEventListener('click', () => {
    const chapter = chapters[index];
    setCurrent(index);
    chapter.querySelector('h3').focus({preventScroll: true});
    chapter.scrollIntoView({block: 'start', behavior: reduceMotion.matches ? 'instant' : 'smooth'});
  }, {signal}));
  syncChapter();

  return () => {
    listeners.abort();
    cancelAnimationFrame(frame);
  };
}
