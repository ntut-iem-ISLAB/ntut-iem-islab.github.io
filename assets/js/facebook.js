import {LAB} from '../../data/lab.js';

let resizeWatcher;

export function facebookTimeline(heading = 'h3', height = 540) {
  return `<section class="facebook" aria-labelledby="facebook-news">
    <${heading} id="facebook-news">Facebook 近期動態</${heading}>
    <iframe id="facebook-timeline" height="${height}" title="鄭辰仰教授 Facebook 粉絲專頁近期貼文" loading="lazy"></iframe>
    <p><a href="${LAB.facebook}" target="_blank" rel="noopener noreferrer">前往鄭辰仰教授的 Facebook 專頁（另開新視窗）</a></p>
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
      show_facepile: 'false'
    });
  });
  resizeWatcher.observe(frame);
}
