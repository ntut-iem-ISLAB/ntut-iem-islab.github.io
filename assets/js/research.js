import {RESEARCH_STORIES} from '../../data/research.js';
import {phrases} from './dom.js';
import {d, t} from './i18n.js';
import {illustrations} from './illustrations.js';
import {link} from './site.js';
import {addScene, motionToggle} from './stage.js';

export function researchStory() {
  const stories = RESEARCH_STORIES.map(story => Object.fromEntries(Object.entries(story).map(([key, value]) =>
    [key, key === 'visual' ? value : Array.isArray(value) ? value.map(d) : d(value)])));
  return `<section class="stories wrap" id="research" aria-labelledby="research-title">
    <div class="section-head">
      <h2 id="research-title" tabindex="-1">${phrases(t('一個問題，怎麼走進實驗室？', 'How does a problem|reach the lab?'))}</h2>
      <p>${t('從一次設備異常、一次排程調整，到一次選購。順著三個情境，看看我們怎麼把問題變成可以試驗的做法。', 'An equipment fault, a schedule change, a purchase: three situations that show how we turn a problem into something we can test.')}</p>
    </div>
    <div class="story-tabs" role="tablist" aria-label="${t('研究方向', 'Research areas')}">
      ${stories.map((story, i) => `<button type="button" role="tab" id="story-tab-${i}" aria-controls="story-${i}" aria-selected="${!i}" tabindex="${i ? -1 : 0}">${story.section}</button>`).join('')}
    </div>
    <div class="story-panels">
      ${stories.map((story, i) => `<div class="story" role="tabpanel" id="story-${i}" aria-labelledby="story-tab-${i}" tabindex="0"${i ? ' hidden' : ''}>
        <div class="story-text">
          <h3>${phrases(story.title)}</h3>
          <p class="story-question">${story.question}</p>
          <p>${story.body}</p>
          <a class="more" href="${link('projects', {q: story.query})}">${story.caseLabel}</a>
        </div>
        <figure class="story-figure">
          ${illustrations[story.visual].markup}
          ${motionToggle()}
          <figcaption><span class="sr-only">${story.diagram}${t('：', ': ')}</span>
            <ol>${[story.left, story.right, story.output].map(([name, text]) => `<li><b>${name}</b>${text}</li>`).join('')}</ol>
          </figcaption>
        </figure>
      </div>`).join('')}
    </div>
  </section>`;
}

/* 動畫走到哪一段，下方對應的說明就亮起來。 */
function play(panel, {animate, length, steps, poster}) {
  const draw = animate(panel.querySelector('.art'));
  const notes = [...panel.querySelectorAll('.story-figure li')];
  let current = -1;
  return addScene(panel, time => {
    const t = time % length;
    draw(t);
    const step = steps.findLastIndex(start => t >= start);
    if (step === current) return;
    current = step;
    notes.forEach((note, i) => note.classList.toggle('is-on', i === step));
  }, {poster});
}

export function mountResearchStory(app) {
  const tabs = [...app.querySelectorAll('.story-tabs [role="tab"]')];
  const panels = [...app.querySelectorAll('.story')];
  const scenes = RESEARCH_STORIES.map((story, i) => (i ? null : play(panels[i], illustrations[story.visual])));
  let current = 0;

  function select(index) {
    if (index === current) return;
    tabs[current].setAttribute('aria-selected', 'false');
    tabs[current].tabIndex = -1;
    panels[current].hidden = true;
    scenes[current].remove();
    tabs[index].setAttribute('aria-selected', 'true');
    tabs[index].tabIndex = 0;
    panels[index].hidden = false;
    scenes[index] = play(panels[index], illustrations[RESEARCH_STORIES[index].visual]);
    current = index;
  }

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => select(index));
    tab.addEventListener('keydown', event => {
      const next = {
        ArrowLeft: (index - 1 + tabs.length) % tabs.length,
        ArrowRight: (index + 1) % tabs.length,
        Home: 0,
        End: tabs.length - 1
      }[event.key];
      if (next === undefined) return;
      event.preventDefault();
      select(next);
      tabs[next].focus({preventScroll: true});
    });
  });
}
