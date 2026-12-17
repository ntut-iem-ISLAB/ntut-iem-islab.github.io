export const e=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

/* 中文與英文、數字之間自動補半形空白（研究著作清單不動，以保留原始引用格式） */
export function autoSpace(app, foot){const re1=/([\u4e00-\u9fff])([A-Za-z0-9])/g,re2=/([A-Za-z0-9])([\u4e00-\u9fff])/g;
[document.querySelector('header'),app,foot].forEach(r=>{const w=document.createTreeWalker(r,NodeFilter.SHOW_TEXT);const L=[];while(w.nextNode())L.push(w.currentNode);
L.forEach(n=>{if(n.parentElement.closest('#pb,script,style'))return;const t=n.nodeValue.replace(re1,'$1 $2').replace(re2,'$1 $2');if(t!==n.nodeValue)n.nodeValue=t})})}
