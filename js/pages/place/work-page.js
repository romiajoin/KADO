// work-page.js — 機台作品頁（/places/ip/<作品>，HTML 由 api/_lib/work-page.js 輸出）的互動部分。
// 頁面內容不依賴這支；這裡只處理倒數標籤、整張卡片可點與 GA 事件。

import { getDeviceType, getEndingBadge } from '../../shared/utils.js';

const track = (name, params = {}) => gtag('event', name, { source: 'work_page', device: getDeviceType(), transport_type: 'beacon', ...params });

document.querySelectorAll('.wk-list .ending-badge').forEach((badge) => {
  badge.textContent = getEndingBadge(badge.dataset.limited) || '';
  badge.hidden = !badge.textContent;
});

// 整張卡片都可以點進地點頁，同機台列表（js/ui/grid.js）；Google Maps 連結是獨立操作
document.querySelectorAll('.wk-list .loc-card-grid').forEach((card) => card.addEventListener('click', (e) => {
  const link = card.querySelector('.card-name-link');
  if (e.target.closest('.btn-gmaps')) {
    track('gmaps_click', { place: link.textContent });
    return;
  }
  track('work_place_click', { place: link.textContent });
  if (e.target.closest('a[href]')) return; // 點在連結上，交給瀏覽器
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) window.open(link.href, '_blank', 'noopener');
  else location.href = link.href;
}));
document.querySelectorAll('.ev-topic-intro a').forEach((a) => a.addEventListener('click', () => track('work_city_jump', { city: a.textContent })));
document.querySelectorAll('.info-link[data-view]').forEach((a) => a.addEventListener('click', () => track('work_view_click', { view: a.dataset.view })));
document.getElementById('wkEvents')?.addEventListener('click', () => track('work_events_click'));
document.querySelectorAll('.ev-search').forEach((form) => form.addEventListener('submit', () => track('search', { search_term: form.elements.q.value.trim() })));
document.querySelectorAll('.report-link').forEach((a) => a.addEventListener('click', () => track('report_click')));
