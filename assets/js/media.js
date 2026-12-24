import {e} from './dom.js';
import {photo} from './site.js';

export const zoomable = (file, alt, eager) => `<button type="button" class="zoom" data-zoom="${photo(file)}" aria-label="放大：${e(alt)}"><img ${eager ? '' : 'loading="lazy" '}src="${photo(file)}" alt="${e(alt)}"></button>`;

export function mountImageDialog(dialog) {
  const preview = dialog.querySelector('img');
  dialog.addEventListener('click', event => {
    if (event.target !== preview) dialog.close();
  });
  document.addEventListener('click', event => {
    const trigger = event.target.closest('[data-zoom]');
    if (!trigger) return;
    preview.src = trigger.dataset.zoom;
    preview.alt = trigger.querySelector('img').alt;
    dialog.showModal();
  });
}
