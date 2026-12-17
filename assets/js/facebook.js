export const FACEBOOK_PAGE='https://www.facebook.com/cycheng0807';
let facebookResize;
export function facebookTimeline(heading='h3'){
  return `<section class="news-facebook" aria-labelledby="facebook-news">
    <${heading} id="facebook-news">Facebook 近期動態</${heading}>
    <iframe id="facebook-timeline" title="鄭辰仰教授 Facebook 粉絲專頁近期貼文" loading="lazy"></iframe>
    <p><a href="${FACEBOOK_PAGE}" target="_blank" rel="noopener noreferrer">前往鄭辰仰教授的 Facebook 專頁（另開新視窗）</a></p>
  </section>`;
}
export function mountFacebookTimeline(){
  facebookResize?.disconnect();
  facebookResize=undefined;
  const frame=document.getElementById('facebook-timeline');
  if(!frame)return;

  function loadAtWidth(availableWidth){
    const width=Math.floor(availableWidth);
    if(width<180||frame.dataset.width===String(width))return;
    const params=new URLSearchParams({
      href:FACEBOOK_PAGE,
      tabs:'timeline',
      width:String(width),
      height:'540',
      small_header:'true',
      adapt_container_width:'true',
      hide_cover:'false',
      show_facepile:'false'
    });
    frame.dataset.width=String(width);
    frame.src='https://www.facebook.com/plugins/page.php?'+params;
  }

  if(typeof ResizeObserver==='function'){
    facebookResize=new ResizeObserver(([entry])=>loadAtWidth(entry.contentRect.width));
    facebookResize.observe(frame);
  }else{
    loadAtWidth(frame.clientWidth||320);
  }
}
