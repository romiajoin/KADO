// =============================================
// back-to-top.js — 「回到頂端」浮動按鈕（全站共用）
// 首頁列表和活動頁的捲動都發生在內層容器（#gridView、活動頁的月曆／拼貼／列表），不是 window，
// 所以不能用 window.scrollY：改成對每個「目前看得到」的捲動容器檢查 scrollTop，
// 任何一個捲過門檻就顯示按鈕，點下去把它們全部平滑捲回最上面。
// 獨立頁面（活動頁、作品頁、縣市頁、地點頁、404，body.event-page）是整頁捲動，容器就是 document.scrollingElement。
// 地圖模式（body.map-view）沒有這種長列表，按鈕一律隱藏。
// =============================================

import { getDeviceType } from './utils.js';

const SHOW_AFTER_PX = 400; // 捲超過這個距離才出現，短列表或剛進頁面不打擾
const TARGET_SELECTORS = ['#gridView', '#eventsDayGrid', '#eventsCollageGrid', '#eventsCollageListWrap', '.events-page-body'];

const pageScroller = document.body.classList.contains('event-page') ? document.scrollingElement : null;
const targets = pageScroller ? [pageScroller] : TARGET_SELECTORS.flatMap((sel) => Array.from(document.querySelectorAll(sel)));

if (targets.length) {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'back-to-top';
  btn.setAttribute('aria-label', '回到頂端');
  btn.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 -960 960 960" width="24px" fill="currentColor"><path d="M450-686 223-459q-9 9-21 9t-21-9q-9-9-9-21t9-21l278-278q5-5 10-7t11-2q6 0 11 2t10 7l278 278q9 9 9 21t-9 21q-9 9-21 9t-21-9L510-686v496q0 13-8.5 21.5T480-160q-13 0-21.5-8.5T450-190v-496Z"/></svg><span class="back-to-top-label">回到頂部</span>';
  document.body.appendChild(btn);

  // 容器被 hidden／display:none（切換檢視模式）時 offsetParent 為 null，視為不在畫面上
  const scrolledTargets = () => targets.filter((el) => (el === pageScroller || el.offsetParent !== null) && el.scrollTop > SHOW_AFTER_PX);

  // 還沒有任何捲動發生前，所有容器的 scrollTop 都是 0，按鈕一定是隱藏的，不必讀 offsetParent／scrollTop。
  // 初始化期間 class／hidden／style 一直在變，MutationObserver 每次都呼叫 update() 會強制同步重排
  // （Lighthouse 手機版約 300 ms），所以第一次捲動之前直接略過。
  let hasScrolled = false;

  function update() {
    if (!hasScrolled) return;
    const show = !document.body.classList.contains('map-view') && scrolledTargets().length > 0;
    btn.classList.toggle('show', show);
  }

  // scroll 事件不會冒泡，用 capture 在 document 一次接住所有內層容器的捲動
  document.addEventListener('scroll', (e) => {
    if (targets.includes(e.target) || (pageScroller && e.target === document)) { // 整頁捲動的事件目標是 document
      hasScrolled = true; update(); }
  }, { capture: true, passive: true });

  // 切換檢視（列表／地圖／月曆／拼貼）時，容器的 hidden／class 會變，重新判斷一次
  const observer = new MutationObserver(update);
  observer.observe(document.body, { attributes: true, attributeFilter: ['class'] });
  targets.forEach((el) => observer.observe(el, { attributes: true, attributeFilter: ['hidden', 'class', 'style'] }));
  window.addEventListener('resize', update);

  btn.addEventListener('click', () => {
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    scrolledTargets().forEach((el) => el.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }));
    gtag('event', 'back_to_top_click', { device: getDeviceType() });
  });
}
