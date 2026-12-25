// search-panel.js — 全站共用的搜尋框建議＋篩選面板
// - 搜尋框：打什麼就留什麼。點開是「最近搜過」，打字時跳出建議，點了就把那幾個字填進搜尋框
// - 篩選：一顆「篩選」按鈕，點開一張面板，類型、縣市、作品都在裡面，可以一次勾好
// 兩邊是「都要符合」：搜尋字決定找什麼，篩選再從裡面縮小。
// 桌機是搜尋框下方的浮層；手機、平板的建議直接換掉列表那一塊（頂列留著），篩選是底部的 sheet（88% 高）。
// 這裡只管畫面和操作，不知道資料長怎樣：每一頁把「有哪些選項、各有幾筆、選了要做什麼」用設定傳進來
// （機台頁見 js/pages/machines/search.js，活動頁見 js/pages/events/search.js，內頁見 js/shared/inner-search.js），做法同 sort-widget.js。

export const ICON = {
  search: '<svg xmlns="http://www.w3.org/2000/svg" height="20px" viewBox="0 -960 960 960" width="20px" fill="currentColor" style="flex-shrink:0" aria-hidden="true"><path d="M384.03-336Q284-336 214-406t-70-170q0-100 70-170t170-70q100 0 170 70t70 170.03q0 40.39-12.5 76.18Q599-464 577-434l214 214q11 11 11 25t-11 25q-11 11-25.5 11T740-170L526-383q-30 22-65.79 34.5-35.79 12.5-76.18 12.5Zm-.03-72q70 0 119-49t49-119q0-70-49-119t-119-49q-70 0-119 49t-49 119q0 70 49 119t119 49Z"/></svg>',
  clear: '<svg xmlns="http://www.w3.org/2000/svg" height="20px" viewBox="0 -960 960 960" width="20px" fill="currentColor" aria-hidden="true"><path d="m480-429 116 116q11 11 25.5 10.5T647-314q11-11 11-25.5T647-365L531-480l116-116q11-11 11-25.5T647-647q-11-11-25.5-11T596-647L480-531 364-647q-11-11-25-11t-25 11q-11 11-11 25.5t11 25.5l115 116-116 116q-11 11-10.5 25t11.5 25q11 11 25.5 11t25.5-11l115-115Zm0 333q-79 0-149-30t-122.5-82.5Q156-261 126-331T96-480q0-80 30-149.5t82.5-122Q261-804 331-834t149-30q80 0 149.5 30t122 82.5Q804-699 834-629.5T864-480q0 79-30 149t-82.5 122.5Q699-156 629.5-126T480-96Z"/></svg>',
  close: '<svg xmlns="http://www.w3.org/2000/svg" height="16px" viewBox="0 -960 960 960" width="16px" fill="currentColor" aria-hidden="true"><path d="M480-429 316-265q-11 11-25 10.5T266-266q-11-11-11-25.5t11-25.5l163-163-164-164q-11-11-10.5-25.5T266-695q11-11 25.5-11t25.5 11l163 164 164-164q11-11 25.5-11t25.5 11q11 11 11 25.5T695-644L531-480l164 164q11 11 11 25t-11 25q-11 11-25.5 11T644-266L480-429Z"/></svg>',
  back: '<svg xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 -960 960 960" width="24px" fill="currentColor" aria-hidden="true"><path d="m438-480 164 164q11 11 11 25.5T602-265q-11 11-25.5 11T551-265L361-455q-5-5-7.5-11.5T351-480q0-7 2.5-13.5T361-505l190-190q11-11 25.5-11t25.5 11q11 11 11 25.5T602-644L438-480Z"/></svg>',
  next: '<svg class="sp-next" xmlns="http://www.w3.org/2000/svg" height="20px" viewBox="0 -960 960 960" width="20px" fill="currentColor" aria-hidden="true"><path d="m438-480 164 164q11 11 11 25.5T602-265q-11 11-25.5 11T551-265L361-455q-5-5-7.5-11.5T351-480q0-7 2.5-13.5T361-505l190-190q11-11 25.5-11t25.5 11q11 11 11 25.5T602-644L438-480Z"/></svg>',
  recent: '<svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="M10 6v4.3l2.7 1.7"/></svg>',
  filter: '<svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M3 6h7M15 6h2M3 14h2M10 14h7"/><circle cx="12.5" cy="6" r="2"/><circle cx="7.5" cy="14" r="2"/></svg>',
};
export const ARROW_ICON_SVG = '<svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4"/></svg>';

const RECENT_MAX = 5;
const FEW_WORKS = 6; // 作品剩這麼少時，桌機面板縮窄、也不用「在作品裡找」
const WIDTH = 900;
const WIDTH_NARROW = 540;
const SHEET_RATIO = 0.88; // 手機、平板篩選 sheet 的高度，佔畫面的比例

export const escapeHtml = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// 打字時呼叫 fn(value)。還有注音符號時先不動，不然每打一個字都會閃一次「找不到」；
// 變成國字就算，不用等按 Enter 確定（字下面還有底線時 isComposing 是 true）
const isHalfTyped = (e, value) => e.isComposing && /[\u3105-\u312F\u31A0-\u31BFˊˇˋ˙]/.test(value);
export function onTyped(input, fn) {
  let last = null;
  input.addEventListener('input', (e) => {
    if (isHalfTyped(e, input.value)) { last = null; return; }
    last = input.value;
    fn(last);
  });
  // 確定選字時字沒有變就不重複呼叫
  input.addEventListener('compositionend', () => { if (input.value !== last) fn(input.value); });
}

// 設定：
// - id、label：面板的 DOM id、給螢幕閱讀器的名稱
// - desktopBox／mobileBox：頂列的兩個搜尋框（.search-box）；desktopFilter／mobileFilters[]：放「篩選」按鈕的容器
// - state：{ [key]: string[] }，已選條件，外部擁有
// - filters：[{ key, label }]，依序是類型、作品、縣市；workKey／cityKey 指出哪個是作品、哪個是縣市
// - options(key)：全部選項；totals(key)：Map(選項 → 不套用任何條件的筆數)
// - counts(key)：Map(選項 → 筆數)，算的時候不套用自己這一類（同一類可以多選），搜尋字和其他類都要套用
// - matchWork(w, q)：「在作品裡找」用，這部作品符不符合打的字（含別名）
// - suggest(q)：打字時的分組 [{ type, title, items: [{ label, alias?, sub, icon, href? }] }]；沒有 href 的點了就填進搜尋框，
//   type 是篩選的 key 時會一起清掉那一類的篩選（筆數要用這個條件算，點了才會真的是那個數字）
// - result()：目前的結果 { count, blocked }；blocked 是「搜尋字有結果、但被篩選擋住」時的 { note, action, keys }，沒有就 null
// - otherPage(q)：另一頁也有結果時回傳 { title, label, sub, text, href }（text 是這頁沒有結果時按鈕上的說法），沒有就 null
// - otherPageIcon：另一頁的圖示（SVG 字串）
// - submitLabel()：「看 N 筆」的字（建議和篩選面板底部共用）；emptyText：打字找不到時的字
// - getKeyword()／setKeyword(v)：讀寫搜尋字；onChange()：條件改變後重新套用
// - onClear(keys)：選填，清掉擋住結果的條件時呼叫；keys 可能有 state 以外的條件（活動頁的「今日活動」），由這裡清
// - recentKey：最近搜過存在 localStorage 的名稱
// - onSubmit(all)：選填，按 Enter、點建議或「看 N 筆」時呼叫（內頁用：列表在別的頁面，要換頁）；all＝沒有條件也要去，「看 N 筆」才是 true
// - onClose()：選填，面板關掉時呼叫
// - onOpen()：打開面板時（關掉排序面板用）；track(name, params)：送 GA
export function createSearchPanel(cfg) {
  const { state, filters, workKey, cityKey, isMobileLayout, mobileFilters = [] } = cfg;
  const filterButtons = [cfg.desktopFilter, ...mobileFilters].filter(Boolean);
  const typeKey = filters.find((f) => f.key !== workKey && f.key !== cityKey).key;
  const labelOf = (key) => filters.find((f) => f.key === key).label;
  const desktopInput = cfg.desktopBox.querySelector('input');
  const mobileInput = cfg.mobileBox.querySelector('input');
  let mode = null; // null（關著）| 'search' | 'filter'
  let find = ''; // 「在作品裡找」打的字，只影響作品名單，不影響列表
  let narrow = false;
  let sideWidth = 0; // 篩選面板左欄（平板、桌機）的寬度：開著的時候只增不減，不然筆數變短時分隔線會跟著跳
  let lastGroups = [];

  // ---------- DOM ----------
  const backdrop = document.createElement('div');
  backdrop.className = 'search-backdrop';
  backdrop.hidden = true;
  const panel = document.createElement('div');
  panel.className = 'search-panel';
  panel.id = cfg.id;
  panel.hidden = true;
  panel.setAttribute('role', 'dialog');
  panel.innerHTML = `
    <div class="sp-head">
      <div class="sp-head-title" role="heading" aria-level="2">篩選</div>
      <button type="button" class="sp-icon-btn" data-act="dismiss" aria-label="關閉">${ICON.close}</button>
    </div>
    <div class="sp-body"></div>
    <div class="sp-foot"><button type="button" class="filter-pill" data-act="clear-filters">全部清除</button><button type="button" class="sp-primary" data-act="close"></button></div>`;
  document.body.append(backdrop, panel);
  const body = panel.querySelector('.sp-body');

  [desktopInput, mobileInput].forEach((input) => {
    input.setAttribute('autocomplete', 'off');
    input.setAttribute('enterkeyhint', 'search');
    input.setAttribute('aria-label', cfg.label);
  });
  // 手機：搜尋時放大鏡換成返回鈕（顯示與否見 style.css 的 body.sp-searching）
  cfg.mobileBox.insertAdjacentHTML('afterbegin', `<button type="button" class="sp-back" aria-label="返回">${ICON.back}</button>`);

  // ---------- 最近搜過：只記打字搜尋的，存在這台裝置的瀏覽器 ----------
  function readRecent() {
    try {
      const list = JSON.parse(localStorage.getItem(cfg.recentKey));
      return Array.isArray(list) ? list.filter((q) => q && typeof q === 'string').slice(0, RECENT_MAX) : [];
    } catch { return []; }
  }
  function writeRecent(list) {
    try { localStorage.setItem(cfg.recentKey, JSON.stringify(list)); } catch { /* 存不了就不記 */ }
  }
  const remember = (q) => { if (q) writeRecent([q, ...readRecent().filter((r) => r !== q)].slice(0, RECENT_MAX)); };

  // ---------- 搜尋：最近搜過／建議 ----------
  function recentHtml() {
    const recent = readRecent();
    if (!recent.length) return '';
    return `<div class="sp-recent">
      <div class="sp-title">最近搜過<button type="button" class="sp-text-btn" data-act="clear-recent">清除</button></div>
      ${recent.map((q) => `<button type="button" class="sp-recent-item" data-act="recent" data-value="${escapeHtml(q)}">${ICON.recent}<span>${escapeHtml(q)}</span></button>`).join('')}
    </div>`;
  }

  function resultsHtml(q) {
    lastGroups = cfg.suggest(q).filter((g) => g.items.length);
    const other = cfg.otherPage(q);
    const itemHtml = (it, gi, i) => {
      const inner = `<span class="sp-row-icon">${it.icon}</span><span class="sp-row-text"><span class="sp-row-label">${escapeHtml(it.label)}${it.alias ? `<span class="sp-row-alias">${escapeHtml(it.alias)}</span>` : ''}</span><span class="sp-row-sub">${escapeHtml(it.sub)}</span></span>${ICON.next}`;
      return it.href
        ? `<a class="sp-row" href="${escapeHtml(it.href)}" data-act="link" data-group="${gi}" data-index="${i}">${inner}</a>`
        : `<button type="button" class="sp-row" data-act="suggest" data-group="${gi}" data-index="${i}">${inner}</button>`;
    };
    const { count, blocked } = cfg.result();
    if (!lastGroups.length && !count && !blocked) {
      return `<div class="sp-results"><div class="sp-none">${cfg.emptyText}</div>${other ? `<div class="sp-other"><a class="filter-pill" href="${escapeHtml(other.href)}" data-act="other"><span>${escapeHtml(other.text)}</span>${ARROW_ICON_SVG}</a></div>` : ''}</div>`;
    }
    const otherHtml = other ? `<section><div class="sp-group-title">${other.title}</div><a class="sp-row" href="${escapeHtml(other.href)}" data-act="other"><span class="sp-row-icon">${cfg.otherPageIcon}</span><span class="sp-row-text"><span class="sp-row-label">${escapeHtml(other.label)}</span><span class="sp-row-sub">${other.sub}</span></span>${ICON.next}</a></section>` : '';
    // 寫幾筆，按下去就是幾筆：被篩選擋住時在最上面說明原因，底部改成清掉擋住的那一類
    return `<div class="sp-results">${blocked ? `<div class="sp-note">${escapeHtml(blocked.note)}</div>` : ''}${lastGroups.map((g, gi) => `<section><div class="sp-group-title">${g.title}</div>${g.items.map((it, i) => itemHtml(it, gi, i)).join('')}</section>`).join('')}${otherHtml}
      ${blocked ? `<button type="button" class="sp-bottom" data-act="unblock">${escapeHtml(blocked.action)}</button>` : `<button type="button" class="sp-bottom" data-act="see-all">${cfg.submitLabel()}</button>`}
    </div>`;
  }

  // ---------- 篩選 ----------
  const optionsHtml = (key, values) => {
    const counts = cfg.counts(key);
    return values.map((v) => {
      const on = state[key].includes(v);
      const n = counts.get(v) || 0;
      return `<button type="button" class="filter-option${on ? ' selected' : ''}" data-act="toggle" data-key="${key}" data-value="${escapeHtml(v)}" aria-pressed="${on}"${!n && !on ? ' disabled' : ''}><span class="opt-label">${escapeHtml(v)}</span><span class="opt-n">${n}</span></button>`;
    }).join('');
  };

  // 目前條件下沒有的作品不列，已經選的一定留著；筆數多到少，一樣多的維持筆畫順序
  function workList() {
    const counts = cfg.counts(workKey);
    return cfg.options(workKey).filter((w) => counts.get(w) || state[workKey].includes(w))
      .map((w) => [w, counts.get(w) || 0]).sort((a, b) => b[1] - a[1]);
  }
  function worksHtml() {
    const list = workList().filter(([w]) => !find.trim() || cfg.matchWork(w, find));
    if (!list.length) return '<div class="sp-no-work">沒有符合的作品</div>';
    return `<div class="sp-works-grid">${list.map(([w, n]) => {
      const on = state[workKey].includes(w);
      return `<button type="button" class="sp-work${on ? ' selected' : ''}" data-act="toggle" data-key="${workKey}" data-value="${escapeHtml(w)}" title="${escapeHtml(w)}" aria-pressed="${on}"><span class="opt-label">${escapeHtml(w)}</span><span class="opt-n">${n}</span></button>`;
    }).join('')}</div>`;
  }

  function filterHtml(q) {
    const cityTotals = cfg.totals(cityKey);
    return `
      ${q ? `<div class="sp-note"><span>正在搜尋「${escapeHtml(q)}」，只列出相關的作品</span><button type="button" class="other-page-link" data-act="clear-keyword">清掉搜尋，看全部作品</button></div>` : ''}
      <div class="sp-filter">
        <div class="sp-side">
          <section>
            <div class="sp-title">${labelOf(typeKey)}</div>
            <div class="filter-panel-options sp-opts">${optionsHtml(typeKey, cfg.options(typeKey))}</div>
          </section>
          <section>
            <div class="sp-title">${labelOf(cityKey)}</div>
            <div class="filter-panel-options sp-opts">${optionsHtml(cityKey, cfg.options(cityKey).filter((c) => cityTotals.get(c)))}</div>
          </section>
        </div>
        <div class="sp-main">
          <div class="sp-work-head">
            <div class="sp-title">${labelOf(workKey)}</div>
            <div class="search-box sp-find">${ICON.search}<input type="text" autocomplete="off" aria-label="在作品裡找" placeholder="在作品裡找..." value="${escapeHtml(find)}" /><button type="button" class="search-clear-btn" data-act="clear-find" aria-label="清除" style="display:${find ? 'block' : 'none'}">${ICON.clear}</button></div>
          </div>
          <div class="sp-works">${worksHtml()}</div>
        </div>
      </div>`;
  }
  const hasFilter = () => filters.some((f) => state[f.key].length > 0);
  // 邊打邊篩作品名單：只換名單，輸入框不重畫（不然中文輸入會被打斷）
  function setFind(v) {
    find = v;
    panel.classList.toggle('finding', !!v); // 要在換名單之前，不然名單變短的瞬間捲動位置會跳掉
    panel.querySelector('.sp-find .search-clear-btn').style.display = v ? 'block' : 'none';
    panel.querySelector('.sp-works').innerHTML = worksHtml();
    panel.querySelector('.sp-works').scrollTop = 0;
    // 手機：搜尋框已經停在頁首下面時，名單從第一部開始看
    const head = panel.querySelector('.sp-work-head');
    const start = head.parentElement.getBoundingClientRect().top - body.getBoundingClientRect().top + body.scrollTop - parseFloat(getComputedStyle(head).top);
    if (isMobileLayout() && body.scrollTop > start) body.scrollTop = start;
  }

  // ---------- 「篩選」按鈕：直接寫選了什麼 ----------
  const buttonHtml = new Map();
  const tablet = window.matchMedia('(min-width: 640px)'); // 平板以上：條件不用縮寫成「篩選 N」，篩選面板分左右兩欄
  tablet.addEventListener('change', () => renderFilterButton());
  function renderFilterButton() {
    const picked = [workKey, cityKey, typeKey].filter((k) => state[k].length)
      .map((k) => (state[k].length === 1 ? state[k][0] : `${labelOf(k)} ${state[k].length}`)).join('、');
    const total = filters.reduce((n, f) => n + state[f.key].length, 0);
    const short = picked.length > 12 && !tablet.matches ? `篩選 ${total}` : `篩選：${picked}`;
    filterButtons.forEach((el) => {
      const text = el === cfg.desktopFilter ? `篩選：${picked}` : short;
      el.className = `filter-btn${total ? ' active' : ''}`;
      const html = `<button type="button" class="filter-btn-main" data-act="open" aria-label="${total ? escapeHtml(text) : '篩選'}" aria-haspopup="dialog" aria-expanded="${mode === 'filter'}">${ICON.filter}<span>${total ? escapeHtml(text) : '篩選'}</span></button>${total ? `<button type="button" class="filter-btn-clear" data-act="clear" aria-label="清除全部篩選">${ICON.close}</button>` : ''}`;
      if (buttonHtml.get(el) === html) return; // 沒變就不重畫，理由同 render()
      buttonHtml.set(el, html);
      el.innerHTML = html;
    });
  }

  // ---------- 畫面 ----------
  let lastHtml = '';
  function render() {
    if (!mode) return;
    const q = cfg.getKeyword();
    const mobile = isMobileLayout();
    if (mode === 'filter') {
      const few = workList().length <= FEW_WORKS;
      if (!few) narrow = false; // 開著的時候只會變寬，不會選到一半縮起來
    }
    const key = mode === 'filter' ? 'filter' : q ? 'results' : 'recent';
    // 選了選項會整塊重畫：同一個畫面裡要留住捲動位置和鍵盤焦點
    const scrollers = ['.sp-body', '.sp-works', '.sp-side'];
    const sameView = panel.dataset.view === key;
    const keep = sameView ? scrollers.map((s) => panel.querySelector(s)?.scrollTop) : [];
    const focused = body.contains(document.activeElement) ? { ...document.activeElement.dataset } : null;
    panel.dataset.view = key;
    backdrop.dataset.view = key; // 手機、平板只有篩選要壓黑底
    panel.classList.toggle('finding', mode === 'filter' && !!find);
    panel.classList.toggle('narrow', narrow && mode === 'filter');
    panel.setAttribute('aria-label', mode === 'filter' ? '篩選' : cfg.label);
    const html = mode === 'filter' ? filterHtml(q) : q ? resultsHtml(q) : recentHtml();
    // 建議內容沒變就不重畫：選字中點建議或按鈕，瀏覽器會先送出「選完字」，這時重畫會害那一下點不到
    if (mode === 'filter' || !sameView || html !== lastHtml) body.innerHTML = html;
    lastHtml = html;
    const show = mobile || !!html; // 桌機還沒打字、也沒搜過時，沒有東西可以列
    panel.hidden = !show;
    backdrop.hidden = !show;
    // 建議選單開著時，後面的列表 0 筆就留白，不重複寫「找不到」（樣式見 style.css）
    document.body.classList.toggle('sp-searching', show && mode === 'search');
    keep.forEach((top, i) => { const el = panel.querySelector(scrollers[i]); if (el && top) el.scrollTop = top; });
    if (focused) [...body.querySelectorAll('[data-act]')].find((el) => ['act', 'key', 'value'].every((k) => el.dataset[k] === focused[k]))?.focus({ preventScroll: true });
    panel.querySelector('.sp-foot .sp-primary').textContent = cfg.submitLabel();
    panel.querySelector('.sp-foot [data-act="clear-filters"]').hidden = !hasFilter();
    place();
    const side = panel.querySelector('.sp-side');
    if (side && tablet.matches) {
      side.style.minWidth = `${sideWidth}px`;
      sideWidth = side.offsetWidth;
    }
  }

  function place() {
    if (isMobileLayout()) {
      // 鍵盤彈出時跟著縮短，底部的按鈕才不會被蓋住
      const vv = window.visualViewport || { offsetTop: 0, height: window.innerHeight };
      const bottom = vv.offsetTop + vv.height;
      panel.classList.toggle('keyboard-open', window.innerHeight - vv.height > 120);
      if (mode === 'filter') {
        // 底部 sheet：高度固定 88%，不跟著作品數忽高忽低；鍵盤打開時撐到接近全高，作品才看得到幾排
        const sheetTop = panel.classList.contains('keyboard-open')
          ? `${vv.offsetTop}px + max(24px, env(safe-area-inset-top, 0px))`
          : `${bottom - Math.round(vv.height * SHEET_RATIO)}px`;
        panel.style.cssText = `top:calc(${sheetTop});height:calc(${bottom}px - (${sheetTop}))`;
        return;
      }
      // 搜尋留著頂列，從搜尋框和「篩選」按鈕下面開始
      const top = Math.max(...[cfg.mobileBox, ...mobileFilters].filter((el) => el.offsetParent).map((el) => el.getBoundingClientRect().bottom)) + 8;
      panel.style.cssText = `top:${top}px;height:${bottom - top}px`;
      return;
    }
    const box = cfg.desktopBox.getBoundingClientRect();
    const top = box.bottom + 8;
    const width = mode === 'filter' ? Math.min(narrow ? WIDTH_NARROW : WIDTH, window.innerWidth - box.left - 20) : box.width;
    panel.style.cssText = `top:${top}px;left:${box.left}px;width:${width}px;max-height:${Math.max(240, Math.min(680, window.innerHeight - top - 20))}px;--cols:${narrow ? 1 : width >= 840 ? 3 : 2}`;
  }

  // ---------- 開關 ----------
  function open(next) {
    if (mode === next || !cfg.options(workKey).length) return; // 資料還沒回來，沒有東西可以選
    mode = next;
    find = '';
    sideWidth = 0;
    narrow = next === 'filter' && workList().length <= FEW_WORKS;
    delete panel.dataset.view;
    cfg.onOpen();
    render();
    renderFilterButton();
    if (next === 'search' && isMobileLayout()) mobileInput.focus({ preventScroll: true });
    if (next === 'filter') cfg.track('filter_panel_open', { filter_type: 'all' });
  }
  function close() {
    if (!mode) return;
    mode = null;
    panel.hidden = true;
    backdrop.hidden = true;
    document.body.classList.remove('sp-searching');
    mobileInput.blur();
    renderFilterButton();
    cfg.onClose?.();
  }

  backdrop.addEventListener('click', close); // iOS 點沒有監聽的 div 不會傳到 document

  // ---------- 改條件 ----------
  function toggle(key, value) {
    const i = state[key].indexOf(value);
    if (i < 0) state[key].push(value); else state[key].splice(i, 1);
    cfg.track('filter_click', { filter_type: key, filter_value: value, filter_state: i < 0 ? 'on' : 'off' });
    cfg.onChange();
  }
  function clearFilters(source) {
    filters.forEach((f) => { state[f.key].length = 0; });
    cfg.track('filter_clear', { filter_type: 'all', source });
    cfg.onChange();
  }
  function clearKeyword(source) {
    cfg.setKeyword('');
    cfg.track('search_clear', { source });
    cfg.onChange();
  }
  // 程式把游標放回搜尋框（清除、Esc 之後）：做記號，各頁的 search_box_focus 才不會當成使用者又點了一次
  function refocus(el) {
    el.dataset.refocus = '1';
    el.focus();
    delete el.dataset.refocus;
  }
  // 點了建議或最近搜過：把那幾個字填進搜尋框，直接看結果
  function fill(text) {
    remember(text);
    cfg.setKeyword(text);
    close();
    (cfg.onSubmit || cfg.onChange)();
  }

  panel.addEventListener('click', (e) => {
    e.stopPropagation(); // 面板會重畫，點到的元素可能已經不在了，不能讓外面的「點外面就關」判斷
    const el = e.target.closest('[data-act]');
    if (!el) return;
    const { act, key, value } = el.dataset;
    if (act === 'toggle') toggle(key, value);
    else if (act === 'close') { close(); cfg.onSubmit?.(true); }
    else if (act === 'dismiss') close(); // ✕：只關掉，不像「看 N 筆」會換頁（內頁）
    else if (act === 'clear-filters') clearFilters('filter_panel');
    else if (act === 'clear-find') { setFind(''); const input = panel.querySelector('.sp-find input'); input.value = ''; input.focus(); }
    else if (act === 'clear-recent') { writeRecent([]); render(); }
    else if (act === 'recent') {
      cfg.track('search_recent_click', { search_term: value.toLowerCase(), transport_type: 'beacon' });
      fill(value);
    }
    else if (act === 'clear-keyword') clearKeyword('filter_panel');
    else if (act === 'see-all') { remember(cfg.getKeyword()); close(); cfg.onSubmit?.(true); }
    else if (act === 'unblock') {
      const { keys } = cfg.result().blocked;
      remember(cfg.getKeyword());
      keys.forEach((k) => { if (state[k]) state[k].length = 0; });
      cfg.onClear?.(keys);
      cfg.track('filter_clear', { filter_type: keys.join(','), source: 'search_panel' });
      close();
      (cfg.onSubmit || cfg.onChange)();
    }
    else if (act === 'suggest' || act === 'link') {
      const group = lastGroups[el.dataset.group];
      // suggest_value：點的那一項；search_term：點之前打的字（可能只打了一半）
      cfg.track('search_suggest_click', {
        suggest_type: group.type, suggest_value: group.items[el.dataset.index].label, search_term: cfg.getKeyword().toLowerCase(), transport_type: 'beacon',
      });
      if (act === 'suggest') {
        if (state[group.type]) state[group.type].length = 0;
        fill(group.items[el.dataset.index].label);
      }
      else remember(cfg.getKeyword());
    } else if (act === 'other') cfg.track('cross_page_nav_click', { ...cfg.otherPageTrack, source: 'search_panel', transport_type: 'beacon' });
  });
  // 「在作品裡找」的輸入框會跟著面板重畫，所以聽整個面板；規則同 onTyped
  ['input', 'compositionend'].forEach((type) => panel.addEventListener(type, (e) => {
    const { value } = e.target;
    if (e.target.closest('.sp-find') && value !== find && !(type === 'input' && isHalfTyped(e, value))) setFind(value);
  }));

  [cfg.desktopBox, cfg.mobileBox].forEach((box) => box.addEventListener('click', (e) => {
    e.stopPropagation();
    if (e.target.closest('.sp-back')) { close(); return; }
    if (e.target.closest('.search-clear-btn')) {
      clearKeyword(box === cfg.desktopBox ? 'desktop_toolbar' : 'mobile_toolbar');
      if (box === cfg.desktopBox || mode === 'search') refocus(box.querySelector('input'));
      return;
    }
    box.querySelector('input').focus();
    open('search');
  }));
  filterButtons.forEach((el) => el.addEventListener('click', (e) => {
    e.stopPropagation();
    const act = e.target.closest('[data-act]')?.dataset.act;
    if (act === 'clear') clearFilters('filter_button');
    else if (act === 'open') { if (mode === 'filter') close(); else { if (mode === 'search' && isMobileLayout()) remember(cfg.getKeyword()); open('filter'); } }
    el.querySelector('.filter-btn-main').focus({ preventScroll: true }); // 按鈕重畫過，焦點要接回來
  }));
  onTyped(desktopInput, () => { if (mode !== 'search') open('search'); });
  onTyped(mobileInput, (value) => { open('search'); cfg.setKeyword(value, { typing: true }); });

  const submit = (e) => {
    if (e.key !== 'Enter' || e.isComposing) return; // 注音選字的 Enter 不算送出
    remember(cfg.getKeyword());
    close();
    e.target.blur();
    if (cfg.onSubmit) { e.preventDefault(); cfg.onSubmit(); }
  };
  desktopInput.addEventListener('keydown', submit);
  mobileInput.addEventListener('keydown', submit);
  // 面板在 DOM 最後面，用鍵盤往下（或按 Tab）時直接進到面板裡
  const enterPanel = (e) => {
    if (!mode || panel.hidden) return;
    if (e.key !== 'ArrowDown' && !(e.key === 'Tab' && !e.shiftKey)) return;
    const first = body.querySelector('button:not(:disabled):not([hidden]), a');
    if (first) { e.preventDefault(); first.focus(); }
  };
  desktopInput.addEventListener('keydown', enterPanel);
  mobileInput.addEventListener('keydown', enterPanel);
  cfg.desktopFilter?.addEventListener('keydown', enterPanel);
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || !mode || e.isComposing) return;
    const back = mode === 'filter' ? filterButtons.find((el) => el.offsetParent) : isMobileLayout() ? cfg.mobileBox : cfg.desktopBox;
    close();
    refocus(back.querySelector('.filter-btn-main, input'));
  });
  document.addEventListener('click', close); // 搜尋框、篩選按鈕和面板自己的點擊都擋掉了，會到這裡的都是點外面

  let wasMobile = isMobileLayout();
  window.addEventListener('resize', () => {
    const mobile = isMobileLayout();
    if (mobile !== wasMobile) { wasMobile = mobile; close(); } else if (mode) place();
  });
  ['resize', 'scroll'].forEach((type) => window.visualViewport?.addEventListener(type, () => { if (mode && isMobileLayout()) place(); }));

  renderFilterButton();
  return {
    close,
    open, // 'search' | 'filter'
    // 條件或資料改變後呼叫：更新「篩選」按鈕；面板開著就一起重畫
    refresh() {
      renderFilterButton();
      render();
    },
  };
}
