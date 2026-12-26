// 中英雙語。網頁的 <html lang> 決定語言；產生網頁時由 tools/build-pages.mjs 切換。
import {EN} from '../../data/en.js';
import {TEAM} from '../../data/people.js';

export let lang = globalThis.document?.documentElement?.lang?.startsWith('en') ? 'en' : 'zh';
export const setLang = value => { lang = value; };

/* 版面上固定的文字：兩種語言直接寫在一起。 */
export const t = (zh, en) => (lang === 'en' ? en : zh);

/* data/ 裡的內容：只寫中文，英文版查 data/en.js。查不到就先顯示中文。 */
const passport = TEAM.flatMap(cohort => cohort.members).filter(member => member[2]);
export function d(zh) {
  if (lang !== 'en' || !zh) return zh;
  return passport.reduce((text, [name, , english]) => text.replaceAll(name, english), EN[zh] || zh);
}
