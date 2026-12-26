import {LAB} from '../../data/lab.js';
import {t} from './i18n.js';

let resizeWatcher;

export function facebookTimeline(heading = 'h3', height = 540) {
  return `<section class="facebook" aria-labelledby="facebook-news">
    <${heading} id="facebook-news">${t('Facebook 近期動態', 'Latest on Facebook')}</${heading}>
    <iframe id="facebook-timeline" height="${height}" title="${t('鄭辰仰教授 Facebook 粉絲專頁近期貼文', 'Recent posts from Professor Chen-Yang Cheng’s Facebook page')}" loading="lazy"></iframe>
    <p><a href="${LAB.facebook}" target="_blank" rel="noopener noreferrer">${t('前往鄭辰仰教授的 Facebook 專頁（另開新視窗）', 'Visit Professor Cheng’s Facebook page (opens in a new tab)')}</a></p>
  </section>`;
}

export function mountFacebookTimeline() {
  resizeWatcher?.disconnect();
  const frame = document.getElementById('facebook-timeline');
  if (!frame) return;
  resizeWatcher = new ResizeObserver(([entry]) => {
    const width = Math.floor(entry.contentRect.width);
    if (width < 180 || frame.dataset.width === String(width)) return;
    frame.dataset.width = String(width);
    frame.src = 'https://www.facebook.com/plugins/page.php?' + new URLSearchParams({
      href: LAB.facebook,
      tabs: 'timeline',
      width: String(width),
      height: frame.getAttribute('height'),
      small_header: 'true',
      adapt_container_width: 'true',
      hide_cover: 'false',
      show_facepile: 'false',
      locale: t('zh_TW', 'en_US')
    });
  });
  resizeWatcher.observe(frame);
}
