import {PAGES} from '../../data/pages.js';
import {lang} from './i18n.js';

// 網站的根目錄與各頁網址。所有連結和圖片都從這裡組出來，放在子目錄也能運作。
const BASE = new URL('../../', import.meta.url).href;

export const link = (page, params) => BASE + (lang === 'en' ? 'en/' : '') + PAGES.find(({id}) => id === page).path + (params ? '?' + new URLSearchParams(params) : '');
export const photo = file => BASE + 'img/' + file;
export const currentPage = () => document.body.dataset.page;
export const currentParams = () => new URLSearchParams(location.search);
