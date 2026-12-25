// search.js — 機台頁的搜尋：把共用的 search-panel.js 接上機台資料，另外負責
// 「活動 N 個 →」的連結，和找不到結果時的建議。
// 篩選條件的狀態與比對規則在 filters.js，套用篩選在 main.js 的 applyFilters()。

import { allLocations, currentFiltered, applyFilters, setKeyword } from '../../core/main.js';
import { suggestMachines, matchWork, eventCount, eventsHref, otherPageEvents } from '../../ui/search-suggest.js';
import { createSearchPanel, escapeHtml, ARROW_ICON_SVG } from '../../ui/search-panel.js';
import { FILTER_CONFIG, filterState, filterOptions, matchLocation, matchKeyword, isMobileFilterLayout } from './filters.js';
import { closeDesktopSortPanel, closeMobileSortSheet } from './sort.js';
import { getDeviceType } from '../../shared/utils.js';

const EMPTY_TEXT = '找不到符合的地點 இдஇ';
const FIELD = Object.fromEntries(FILTER_CONFIG.map((c) => [c.key, c.field]));
const track = (name, params) => gtag('event', name, { ...params, device: getDeviceType() });
const keyword = () => document.getElementById('searchInput').value.trim();

// 選項 → 筆數。skip 這一類的條件不套用（同一類可以多選，數字是「多選這個會有幾筆」）
function tally(key, list) {
  const map = new Map();
  list.forEach((loc) => { const v = loc[FIELD[key]]; if (v) map.set(v, (map.get(v) || 0) + 1); });
  return map;
}
const counts = (key) => tally(key, allLocations.filter((loc) => matchLocation(loc, { skip: key, keyword: keyword() })));
const totals = (key) => tally(key, allLocations);

const current = () => ({ q: keyword(), ip: filterState.ip, city: filterState.city });

// =============================================
// 搜尋字有結果、但被篩選擋住（例如勾了 Marvel 又打「柯南」）：說明原因，和清掉哪一類會有幾筆
// 搜尋建議和列表的 0 筆畫面共用
// =============================================
const BLOCK_ORDER = ['ip', 'city', 'type'];
const LABEL = Object.fromEntries(FILTER_CONFIG.map((c) => [c.key, c.label]));
const short = (text) => (text.length > 14 ? `${text.slice(0, 14)}…` : text); // 太長的話後面的筆數會被擠掉
// 按鈕文字：直接寫清掉 cleared 這幾類（和搜尋字）之後會看到什麼，例如「看全台「柯南」的 11 筆機台」
function resultText(n, cleared, q) {
  const left = (key) => (cleared.includes(key) ? [] : filterState[key]);
  const [ip, city, type] = [left('ip'), left('city'), left('type')];
  const place = city.length ? (city.length === 1 ? city[0] : `這 ${city.length} 個縣市`) : cleared.includes('city') && filterState.city.length ? '全台' : '';
  const work = ip.length ? (ip.length === 1 ? `「${short(ip[0])}」` : `這 ${ip.length} 部作品`) : '';
  const what = [work, q && `「${short(q)}」`].filter(Boolean).join('裡');
  const unit = type.length === 1 ? type[0] : '機台';
  return place || what ? `看${place}${what}的 ${n} 筆${unit}` : `看全部 ${n} 筆${unit}`;
}
function blockedBy() {
  const q = keyword();
  const active = BLOCK_ORDER.filter((k) => filterState[k].length);
  if (!q || !active.length || currentFiltered.length) return null;
  for (const key of active) {
    const n = allLocations.filter((loc) => matchLocation(loc, { skip: key, keyword: q })).length;
    if (!n) continue;
    const picked = filterState[key];
    const note = key === 'ip'
      ? `你篩選的${picked.length === 1 ? `「${picked[0]}」` : ` ${picked.length} 部作品`}裡沒有「${q}」`
      : `${picked.length === 1 ? `「${picked[0]}」` : `你選的 ${picked.length} 個${LABEL[key]}`}沒有「${q}」`;
    return { keys: [key], note, action: resultText(n, [key], q) };
  }
  // 要清掉不只一類才有
  const n = allLocations.filter((loc) => matchKeyword(loc, q)).length;
  return n ? { keys: active, note: `目前的篩選裡沒有「${q}」`, action: resultText(n, active, q) } : null;
}

// =============================================
// 掛上共用的搜尋面板
// =============================================
const panel = createSearchPanel({
  id: 'searchPanel',
  label: '搜尋機台',
  desktopBox: document.querySelector('#topBar .search-box-desktop'),
  mobileBox: document.querySelector('#topBar .search-box-mobile'),
  desktopFilter: document.getElementById('filterBtn'),
  mobileFilters: [document.getElementById('filterBtnIcon')],
  state: filterState,
  filters: FILTER_CONFIG,
  workKey: 'ip',
  cityKey: 'city',
  options: filterOptions,
  counts,
  totals,
  emptyText: EMPTY_TEXT,
  recentKey: 'kado_recent_machines',
  isMobileLayout: isMobileFilterLayout,
  getKeyword: keyword,
  setKeyword,
  onChange: () => applyFilters(),
  onOpen: () => { closeDesktopSortPanel(); closeMobileSortSheet(); },
  track,
  result: () => ({ count: currentFiltered.length, blocked: blockedBy() }),
  submitLabel: () => `看 ${currentFiltered.length} 筆機台`,
  matchWork,
  suggest: (q) => suggestMachines(q, {
    works: filterOptions('ip'),
    countFor: (key, v) => allLocations.filter((loc) => matchLocation(loc, { skip: key, keyword: v })).length,
    places: allLocations.filter((loc) => matchLocation(loc, { keyword: '' })),
    linkPlaces: !document.body.classList.contains('map-view'),
  }),
  otherPage: otherPageEvents,
  otherPageIcon: document.querySelector('#otherPageLink svg').outerHTML,
  otherPageTrack: { from_page: 'home', to_page: 'events' },
});
export const closeSearchPanel = () => panel.close();

// =============================================
// 列表上方的「活動 N 個 →」
// =============================================
const otherLink = document.getElementById('otherPageLink');
otherLink.addEventListener('click', () => track('cross_page_nav_click', { from_page: 'home', to_page: 'events', source: 'result_link', transport_type: 'beacon' }));
function renderOtherLink() {
  const n = currentFiltered.length ? eventCount(current()) : 0; // 這頁 0 筆時改在列表中間顯示，見 emptyStateHtml()
  otherLink.hidden = !n;
  if (!n) return;
  otherLink.href = eventsHref(current());
  otherLink.querySelector('span').textContent = `活動 ${n} 個`;
}

// =============================================
// 找不到結果時的建議，最多三顆，寬度夠就並排，都是白底黑字（活動頁同一套規則，見 js/pages/events/search.js）：
// - 有打字：活動頁的連結 → 拿掉擋住的篩選（「看「柯南」的 11 筆機台」）→ 清掉搜尋字
// - 只有篩選：拿掉一個條件（「不限縣市，看 11 筆機台」，只留結果最多的）→ 活動頁的連結
// - 都沒有：「看全部」
// 列表、桌機地圖的側欄（map.js）、手機地圖的卡片區（map-mobile.js）共用
// =============================================
const DROP_LABEL = { ip: '作品', city: '縣市', type: '機台類型' };
function filterTip(active) {
  const countWithout = (keys) => allLocations.filter((loc) => FILTER_CONFIG.every(({ key, field }) => keys.includes(key) || !filterState[key].length || filterState[key].includes(loc[field]))).length;
  // 選了作品的人就是要找那幾部，所以作品最後才拿掉
  const others = active.filter((k) => k !== 'ip');
  const best = others.map((key) => ({ key, n: countWithout([key]) })).sort((a, b) => b.n - a.n)[0];
  if (best?.n) {
    const unit = best.key !== 'type' && filterState.type.length === 1 ? filterState.type[0] : '機台';
    return { keys: [best.key], text: `不限${DROP_LABEL[best.key]}，看 ${best.n} 筆${unit}` };
  }
  if (!active.includes('ip')) return null;
  const n = countWithout(others); // 拿掉一個還不夠：只留作品
  if (n) return { keys: others, text: resultText(n, others, '') };
  const rest = countWithout(['ip']);
  return rest ? { keys: ['ip'], text: `不限${DROP_LABEL.ip}，看 ${rest} 筆機台` } : null;
}
export function emptyStateHtml() {
  const cur = current();
  const active = BLOCK_ORDER.filter((k) => filterState[k].length);
  const blocked = blockedBy();
  const items = [];
  const tip = (act, keys, text) => items.push(`<button type="button" class="filter-pill" data-empty-act="${act}" data-keys="${keys}">${escapeHtml(text)}</button>`);
  const eventsLink = () => {
    const n = eventCount(cur);
    if (!n) return;
    const place = cur.city.length > 1 ? `這 ${cur.city.length} 個縣市` : cur.city[0] || '';
    const work = cur.ip.length > 1 ? `這 ${cur.ip.length} 部作品` : cur.ip.length ? `「${short(cur.ip[0])}」` : '';
    const text = cur.q ? `活動有 ${n} 個「${short(cur.q)}」` : `${place}${work}有 ${n} 個活動`;
    items.push(`<a class="filter-pill" data-empty-act="events" href="${escapeHtml(eventsHref(cur))}"><span>${escapeHtml(text)}</span>${ARROW_ICON_SVG}</a>`);
  };
  if (cur.q) {
    eventsLink();
    if (blocked) tip('drop', blocked.keys, blocked.action);
    const left = active.length ? allLocations.filter((loc) => matchLocation(loc, { keyword: '' })).length : 0;
    if (left) tip('drop-keyword', '', resultText(left, [], ''));
  } else {
    const drop = active.length > 1 ? filterTip(active) : null;
    if (drop) tip('drop', drop.keys, drop.text);
    eventsLink();
  }
  const hasTip = items.some((html) => html.startsWith('<button'));
  return `<div class="empty-state search-empty">
    <div>${blocked ? escapeHtml(blocked.note) : EMPTY_TEXT}</div>
    <div class="search-empty-actions">${items.join('')}${!hasTip && (active.length || cur.q) ? `<button type="button" class="filter-pill" data-empty-act="clear">看全部 ${allLocations.length} 筆機台</button>` : ''}</div>
  </div>`;
}
document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-empty-act]');
  if (!el) return;
  const act = el.dataset.emptyAct;
  track('search_empty_action', { action: act, transport_type: 'beacon' });
  if (act === 'events') return; // 一般連結，讓瀏覽器自己換頁
  if (act === 'drop') el.dataset.keys.split(',').forEach((key) => { filterState[key].length = 0; });
  if (act === 'clear') FILTER_CONFIG.forEach((c) => { filterState[c.key].length = 0; });
  if (act === 'clear' || act === 'drop-keyword') setKeyword('');
  applyFilters();
});

// 條件或資料改變後更新：「篩選」按鈕、面板、活動連結（由 main.js 呼叫）
export function refreshSearchUi() {
  panel.refresh();
  renderOtherLink();
}
// 活動資料比機台晚回來，到了再補上活動連結
export function refreshAfterEvents() {
  renderOtherLink();
  document.querySelectorAll('.search-empty').forEach((empty) => { empty.outerHTML = emptyStateHtml(); });
}
