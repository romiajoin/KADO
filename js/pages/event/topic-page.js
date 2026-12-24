// topic-page.js — 作品頁／縣市頁（/events/ip/…、/events/city/…，HTML 由 api/topic.js 輸出）的互動部分。
// 頁面內容不依賴這支；這裡只處理「顯示其他／收合」按鈕、機台照片載入失敗與 GA 事件。

import { getDeviceType } from '../../shared/utils.js';

const track = (name, params = {}) => gtag('event', name, { source: 'topic_page', device: getDeviceType(), ...params });

document.querySelectorAll('.ev-show-all').forEach((btn) => {
  const extras = [...btn.parentElement.querySelectorAll('.ev-extra')];
  const showLabel = btn.textContent;
  btn.setAttribute('aria-expanded', 'false');
  btn.addEventListener('click', () => {
    const expand = extras[0].hidden;
    const top = btn.getBoundingClientRect().top;
    extras.forEach((li) => { li.hidden = !expand; });
    btn.textContent = expand ? '收合' : showLabel;
    btn.setAttribute('aria-expanded', String(expand));
    if (expand) {
      extras[0].querySelector('a').focus({ preventScroll: true }); // 鍵盤使用者接著從新出現的第一筆往下
    } else {
      // 收合後頁面變短，捲動到讓按鈕留在畫面上原本的位置，不會突然跳到別的區塊
      window.scrollBy({ top: btn.getBoundingClientRect().top - top, behavior: 'instant' });
    }
    track('topic_show_all', { count: extras.length, expanded: expand });
  });
});

// 機台照片載入失敗就拿掉，全部失敗時改顯示抽卡機圖示
document.querySelectorAll('.ev-machines-photos img').forEach((img) => {
  const drop = () => {
    const box = img.parentElement;
    img.remove();
    if (!box.querySelector('img')) box.querySelector('.ev-machines-icon').hidden = false;
  };
  if (img.complete && !img.naturalWidth) drop(); // 這支載入前就已經失敗
  else img.addEventListener('error', drop, { once: true });
});
document.querySelectorAll('.ev-machines-link').forEach((a) => a.addEventListener('click', () => track('topic_machines_click', { transport_type: 'beacon' })));

document.querySelectorAll('.ev-search').forEach((form) => form.addEventListener('submit', () => {
  track('events_search', { search_term: form.elements.q.value.trim(), transport_type: 'beacon' });
}));
document.querySelectorAll('.report-link').forEach((a) => a.addEventListener('click', () => track('report_click')));
