import {lang} from './i18n.js';
const ENTITIES = {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'};
export const e = text => String(text).replace(/[&<>"]/g, char => ENTITIES[char]);

/* 標題只在逗號、問號後面或「|」的位置換行，避免把詞拆開。英文只看「|」。 */
export const phrases = text => e(text).split(lang === 'en' ? /\|/ : /(?<=[，？])|\|/).map(part => `<span class="phrase">${part}</span>`).join(lang === 'en' ? ' ' : '');

/* 大標題進場：中文逐字，英文逐詞。報讀軟體讀到的是完整文字。 */
export const letters = (...lines) => {
  let order = 0;
  const gap = lang === 'en' ? ' ' : '';
  return `<span class="sr-only">${e(lines.join(gap))}</span><span class="letters" aria-hidden="true">${lines.map(line => `<span>${(gap ? line.split(' ') : [...line]).map(part => `<i style="--i:${order++ * (gap ? 3 : 1)}">${e(part)}</i>`).join(gap)}</span>`).join('')}</span>`;
};

/* 中文與英文、數字之間自動補半形空白。著作清單（#pb）保留原始引用格式。 */
export const spaced = text => text
  .replace(/([\u4e00-\u9fff])([A-Za-z0-9])/g, '$1 $2')
  .replace(/([A-Za-z0-9])([\u4e00-\u9fff])/g, '$1 $2');

export function autoSpace(...roots) {
  for (const root of roots) {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const node = walker.currentNode;
      if (node.parentElement.closest('#pb, script, style')) continue;
      const text = spaced(node.nodeValue);
      if (text !== node.nodeValue) node.nodeValue = text;
    }
  }
}
