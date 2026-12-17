import {IMGS} from '../../data/photos.js';
import {e} from './dom.js';

const wixMedia = 'https://static.wixstatic.com/media/';
const fallbackSrc = name => wixMedia + name + '/v1/fit/w_900,h_900,q_80/' + name.replace(/[^\w.~-]/g, '');

export const src = name => IMGS[name] || wixMedia + name;
export const img=(f,alt)=>`<button type="button" data-z="${src(f)}" data-f="${f}" aria-label="放大檢視"><img loading="lazy" referrerpolicy="no-referrer" data-f="${f}" src="${src(f)}" alt="${e(alt||'')}"></button>`;

export function mountImageControls(dialog) {
  const preview = dialog.querySelector('img');
  dialog.querySelector('button').addEventListener('click', () => dialog.close());

  document.addEventListener('click', event => {
    const trigger = event.target.closest('[data-z]');
    if (!trigger) return;
    const name = trigger.dataset.f;
    preview.alt = trigger.querySelector('img')?.alt || '';
    preview.onerror = () => {
      preview.onerror = null;
      if (name) preview.src = fallbackSrc(name);
    };
    preview.src = trigger.dataset.z;
    dialog.showModal();
  });

  document.addEventListener('error', ({target: image}) => {
    if (image.tagName !== 'IMG' || !image.dataset.f) return;
    if (!image.dataset.r) {
      image.dataset.r = '1';
      image.src = fallbackSrc(image.dataset.f);
      return;
    }
    const message = document.createElement('div');
    message.className = 'empty';
    message.textContent = '圖片載入失敗：' + image.dataset.f;
    (image.closest('button') || image).replaceWith(message);
  }, true);
}
