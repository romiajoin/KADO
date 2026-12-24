// page-links.js — 伺服器輸出的頁面（活動頁、作品／縣市頁、機台地點頁、機台作品頁）與 404／503 頁共用的 GA 事件：
// 主導覽與 logo、頁面底部與卡片的站內連結、找不到頁面。各頁自己的互動（分享、地圖、切換…）在各自的 js 裡。
// 頁面代號來自 <body data-page>（api/_lib/page.js 的 shell()、404.html）。

import { getDeviceType } from './utils.js';

const { page, missingType } = document.body.dataset;
// 多半點了就換頁，用 beacon 才不會被中斷
const track = (name, params = {}) => gtag('event', name, { device: getDeviceType(), transport_type: 'beacon', ...params });

// 依序比對，先符合的算數。各頁自己已經有事件的連結不要放進來，否則會重複計算
const SECTIONS = [
  ['.ev-topics a', page === 'place_page' ? 'nearby_places' : 'topic_tags'],
  ['.ev-all a', 'view_all'],
  ['.ev-related li a', 'event_card'],
  ['.ev-topic-intro a[href^="/"]', 'intro_city'], // 機台作品頁的縣市是 # 錨點，已經有 work_city_jump
  ['.nf-links a', 'not_found_links'],
];

const readable = (path) => { try { return decodeURIComponent(path); } catch { return path; } };

document.addEventListener('click', (e) => {
  const link = e.target.closest('a[href]');
  if (!link) return;
  const logo = link.matches('header .logo');
  if (logo || link.matches('.app-nav a[href="/"], .app-nav a[href="/events"]')) {
    track('cross_page_nav_click', {
      from_page: page, to_page: link.getAttribute('href') === '/' ? 'home' : 'events', source: logo ? 'logo' : 'fab',
    });
    return;
  }
  const match = SECTIONS.find(([selector]) => link.matches(selector));
  if (match) track('content_link_click', { section: match[1], link_path: readable(link.pathname).slice(0, 100), source: page });
});

// 404／503 頁沒有自己的 js 處理搜尋與回報表單
if (page === 'not_found_page' || page === 'error_page') {
  if (page === 'not_found_page') track('page_not_found', { missing_type: missingType, missing_path: readable(location.pathname).slice(0, 100) });
  else track('data_load_error', { source: page });
  document.querySelectorAll('.ev-search').forEach((form) => form.addEventListener('submit', () => {
    track(form.getAttribute('action') === '/' ? 'search' : 'events_search', { search_term: form.elements.q.value.trim(), source: page });
  }));
  document.querySelectorAll('.report-link').forEach((a) => a.addEventListener('click', () => track('report_click', { source: page })));
}
