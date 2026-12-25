// search.js — 活動頁的搜尋：把共用的 search-panel.js 接上活動資料，另外負責
// 「機台 N 筆 →」的連結，和找不到結果時的建議。機台頁的對應檔案是 js/pages/machines/search.js。
// 篩選狀態、比對規則、重畫都在 events.js，由 createEventsSearch() 的參數傳進來（這裡不 import events.js，避免互相引用）。

import { createSearchPanel, escapeHtml, ARROW_ICON_SVG } from '../../ui/search-panel.js';
import { suggestEvents, matchWork, amount, tallyEvents, machineCount, machinesHref, otherPageMachines, MACHINE_SVG } from '../../ui/search-suggest.js';
import { getDeviceType, TW_CITY_ORDER } from '../../shared/utils.js';
import { EVENT_CATEGORIES, allEvents } from '../../core/events-data.js';

const EMPTY_TEXT = '找不到符合的活動 இдஇ';
const FILTERS = [{ key: 'category', label: '類型' }, { key: 'ip', label: '作品' }, { key: 'city', label: '縣市' }];
const LABEL = Object.fromEntries(FILTERS.map((f) => [f.key, f.label]));
// 事件名稱、來源沿用活動頁原本的 GA 命名（events_filter_click、events_desktop_toolbar…），報表數字才接得起來
const track = (name, params) => gtag('event', name.startsWith('filter_') ? `events_${name}` : name, {
  ...params,
  ...(params.source && !params.from_page ? { source: `events_${params.source}` } : {}),
  device: getDeviceType(),
});
const short = (text) => (text.length > 14 ? `${text.slice(0, 14)}…` : text); // 太長的話後面的數字會被擠掉

// deps：
// - filterState：{ category, ip, city }；quick：{ ongoing(), machine(), clear(key) }，兩顆快速篩選
// - matchEvent(ev, { skip, keyword })：一筆活動符不符合條件，skip 是不套用的類別（含 'ongoing'、'machine'）
// - count(events)：{ n, ended }，同一檔多地點只算一次；進行中和即將開始的都沒有時，改算已結束的（ended = true）
// - buildGroups、getKeyword／setKeyword、apply()、closeSort()、isMobileLayout()
export function createEventsSearch(deps) {
  const { filterState, quick, matchEvent, count, buildGroups, apply, isMobileLayout } = deps;
  const keyword = () => deps.getKeyword().trim();
  const countBy = (opts) => count(allEvents.filter((ev) => matchEvent(ev, opts)));
  const result = () => countBy({ keyword: keyword() });

  let ipCache = { events: null, list: [] };
  function options(key) {
    if (key === 'city') return TW_CITY_ORDER;
    if (key === 'category') return EVENT_CATEGORIES.map((c) => c.label);
    if (ipCache.events !== allEvents) {
      // 一個活動可能有多部作品，要攤平全部再去重
      ipCache = { events: allEvents, list: [...new Set(allEvents.flatMap((ev) => ev.characters))].sort((a, b) => a.localeCompare(b, 'zh-Hant')) };
    }
    return ipCache.list;
  }

  const current = () => ({ q: keyword(), ip: filterState.ip, city: filterState.city });

  // =============================================
  // 搜尋字有結果、但被篩選擋住：說明原因，和拿掉哪個條件會看到什麼
  // =============================================
  const DROP_ORDER = ['ip', 'city', 'category', 'ongoing', 'machine'];
  const isOn = (key) => (filterState[key] ? filterState[key].length > 0 : quick[key]());
  // 按鈕文字：直接寫拿掉 cleared 這幾個條件之後會看到什麼，例如「看全台「柯南」的 3 個活動」
  function resultText(res, cleared, q) {
    const left = (key) => (cleared.includes(key) ? [] : filterState[key]);
    const [ip, city, category] = [left('ip'), left('city'), left('category')];
    const today = !cleared.includes('ongoing') && quick.ongoing() ? '今天' : '';
    const place = city.length ? (city.length === 1 ? city[0] : `這 ${city.length} 個縣市`) : cleared.includes('city') && isOn('city') ? '全台' : '';
    const work = ip.length ? (ip.length === 1 ? `「${short(ip[0])}」` : `這 ${ip.length} 部作品`) : '';
    const what = today + place + [work, q && `「${short(q)}」`].filter(Boolean).join('裡');
    const unit = `${res.ended ? '已結束的' : ''}${category.length === 1 ? `「${category[0]}」` : '活動'}`;
    return what ? `看${what}的 ${res.n} 個${unit}` : `看全部 ${res.n} 個${unit}`;
  }
  function blockedNote(key, q) {
    if (key === 'ongoing') return `今天沒有「${q}」的活動`;
    if (key === 'machine') return `有抽卡 / 相卡機的活動裡沒有「${q}」`;
    const picked = filterState[key];
    if (key === 'ip') return `你篩選的${picked.length === 1 ? `「${picked[0]}」` : ` ${picked.length} 部作品`}裡沒有「${q}」`;
    return `${picked.length === 1 ? `「${picked[0]}」` : `你選的 ${picked.length} 個${LABEL[key]}`}沒有「${q}」`;
  }
  function blockedBy() {
    const q = keyword();
    const active = DROP_ORDER.filter(isOn);
    if (!q || !active.length || result().n) return null;
    for (const key of active) {
      const res = countBy({ skip: [key], keyword: q });
      if (res.n) return { keys: [key], note: blockedNote(key, q), action: resultText(res, [key], q) };
    }
    const res = countBy({ skip: active, keyword: q }); // 要拿掉不只一個才有
    return res.n ? { keys: active, note: `目前的篩選裡沒有「${q}」`, action: resultText(res, active, q) } : null;
  }

  // =============================================
  // 掛上共用的搜尋面板
  // =============================================
  const bar = document.getElementById('eventsTopBar');
  const panel = createSearchPanel({
    id: 'eventsSearchPanel',
    label: '搜尋活動',
    desktopBox: bar.querySelector('.search-box-desktop'),
    mobileBox: bar.querySelector('.search-box-mobile'),
    desktopFilter: document.getElementById('eventsFilterBtn'),
    mobileFilters: [document.getElementById('eventsFilterBtnIcon')],
    state: filterState,
    filters: FILTERS,
    workKey: 'ip',
    cityKey: 'city',
    options,
    counts: (key) => tallyEvents(key, allEvents.filter((ev) => matchEvent(ev, { skip: [key], keyword: keyword() }))),
    totals: (key) => tallyEvents(key, allEvents),
    emptyText: EMPTY_TEXT,
    recentKey: 'kado_recent_events',
    isMobileLayout,
    getKeyword: keyword,
    setKeyword: deps.setKeyword,
    onChange: apply,
    onClear: (keys) => keys.forEach((key) => { if (!filterState[key]) quick.clear(key); }),
    onOpen: deps.closeSort,
    track,
    result: () => ({ count: result().n, blocked: blockedBy() }),
    submitLabel: () => { const res = result(); return `看 ${amount(res)}${res.ended ? '的' : ''}活動`; },
    matchWork,
    suggest: (q) => suggestEvents(q, {
      works: options('ip'),
      countFor: (key, v) => countBy({ skip: [key], keyword: v }),
      events: allEvents.filter((ev) => matchEvent(ev, { keyword: '' })),
      buildGroups,
    }),
    otherPage: otherPageMachines,
    otherPageIcon: MACHINE_SVG,
    otherPageTrack: { from_page: 'events', to_page: 'home' },
  });

  // =============================================
  // 列表上方的「機台 N 筆 →」
  // =============================================
  const otherLink = document.getElementById('eventsOtherLink');
  otherLink.innerHTML = `${MACHINE_SVG}<span></span>${ARROW_ICON_SVG}`;
  otherLink.addEventListener('click', () => track('cross_page_nav_click', { from_page: 'events', to_page: 'home', source: 'result_link', transport_type: 'beacon' }));
  function renderOtherLink() {
    const n = result().n ? machineCount(current()) : 0; // 這頁沒有結果時改在列表中間顯示，見 emptyStateHtml()
    otherLink.hidden = !n;
    if (!n) return;
    otherLink.href = machinesHref(current());
    otherLink.querySelector('span').textContent = `機台 ${n} 筆`;
  }

  // =============================================
  // 找不到結果時的建議，最多三顆，寬度夠就並排，都是白底黑字（規則同機台頁，見 js/pages/machines/search.js）：
  // - 有打字：機台頁的連結 → 拿掉擋住的條件（「看「柯南」的 3 個活動」）→ 清掉搜尋字
  // - 只有篩選：拿掉一個條件（「不限縣市，看 3 個活動」，只留結果最多的）→ 機台頁的連結
  // - 都沒有：「看全部」
  // =============================================
  const DROP_LABEL = { ip: '作品', city: '縣市', category: '類型', ongoing: '今天', machine: '抽卡 / 相卡機' };
  const nText = (res) => `${res.n} 個${res.ended ? '已結束的' : ''}活動`;
  function filterTip(active) {
    const without = (keys) => countBy({ skip: keys, keyword: '' });
    // 選了作品的人就是要找那幾部，所以作品最後才拿掉。還沒結束的優先，再比數量
    const others = active.filter((key) => key !== 'ip');
    const best = others.map((key) => ({ key, res: without([key]) })).filter(({ res }) => res.n)
      .sort((a, b) => a.res.ended - b.res.ended || b.res.n - a.res.n)[0];
    if (best) return { keys: [best.key], text: `不限${DROP_LABEL[best.key]}，看 ${nText(best.res)}` };
    if (!active.includes('ip')) return null;
    const res = without(others); // 拿掉一個還不夠：只留作品
    if (res.n) return { keys: others, text: resultText(res, others, '') };
    const rest = without(['ip']);
    return rest.n ? { keys: ['ip'], text: `不限${DROP_LABEL.ip}，看 ${nText(rest)}` } : null;
  }
  function emptyStateHtml() {
    const cur = current();
    const active = DROP_ORDER.filter(isOn);
    const blocked = blockedBy();
    const items = [];
    const tip = (act, keys, text) => items.push(`<button type="button" class="filter-pill" data-empty-act="${act}" data-keys="${keys}">${escapeHtml(text)}</button>`);
    const machinesLink = () => {
      const n = machineCount(cur);
      if (!n) return;
      const place = cur.city.length > 1 ? `這 ${cur.city.length} 個縣市` : cur.city[0] || '';
      const work = cur.ip.length > 1 ? `這 ${cur.ip.length} 部作品` : cur.ip.length ? `「${short(cur.ip[0])}」` : '';
      const text = cur.q ? `機台有 ${n} 筆「${short(cur.q)}」` : `${place}${work}有 ${n} 筆機台`;
      items.push(`<a class="filter-pill" data-empty-act="machines" href="${escapeHtml(machinesHref(cur))}"><span>${escapeHtml(text)}</span>${ARROW_ICON_SVG}</a>`);
    };
    if (cur.q) {
      machinesLink();
      if (blocked) tip('drop', blocked.keys, blocked.action);
      const res = active.length ? countBy({ keyword: '' }) : { n: 0 };
      if (res.n) tip('drop-keyword', '', resultText(res, [], ''));
    } else {
      const drop = active.length > 1 ? filterTip(active) : null;
      if (drop) tip('drop', drop.keys, drop.text);
      machinesLink();
    }
    const hasTip = items.some((html) => html.startsWith('<button'));
    return `<div class="empty-state search-empty">
      <div>${blocked ? escapeHtml(blocked.note) : EMPTY_TEXT}</div>
      <div class="search-empty-actions">${items.join('')}${!hasTip && (active.length || cur.q) ? `<button type="button" class="filter-pill" data-empty-act="clear">看全部 ${count(allEvents).n} 個活動</button>` : ''}</div>
    </div>`;
  }
  const clearKey = (key) => { if (filterState[key]) filterState[key].length = 0; else quick.clear(key); };
  document.querySelector('.events-page-body').addEventListener('click', (e) => {
    const el = e.target.closest('[data-empty-act]');
    if (!el) return;
    const act = el.dataset.emptyAct;
    track('search_empty_action', { action: act, transport_type: 'beacon' });
    if (act === 'machines') return; // 一般連結，讓瀏覽器自己換頁
    if (act === 'drop') el.dataset.keys.split(',').forEach(clearKey);
    if (act === 'clear') DROP_ORDER.forEach(clearKey);
    if (act === 'clear' || act === 'drop-keyword') deps.setKeyword('');
    apply();
  });

  return {
    close: () => panel.close(),
    // 條件或資料改變後更新：「篩選」按鈕、面板、機台連結（由 events.js 的 renderAll() 呼叫）
    refresh() { panel.refresh(); renderOtherLink(); },
    emptyStateHtml,
  };
}
