const ENTITIES = {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'};
export const e = text => String(text).replace(/[&<>"]/g, char => ENTITIES[char]);

/* 標題只在逗號、問號後面或「|」的位置換行，避免把詞拆開。 */
export const phrases = text => e(text).split(/(?<=[，？])|\|/).map(part => `<span class="phrase">${part}</span>`).join('');

/* 大標題逐字進場。報讀軟體讀到的是完整文字。 */
export const letters = (...lines) => {
  let order = 0;
  return `<span class="sr-only">${e(lines.join(''))}</span><span class="letters" aria-hidden="true">${lines.map(line => `<span>${[...line].map(char => `<i style="--i:${order++}">${e(char)}</i>`).join('')}</span>`).join('')}</span>`;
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
