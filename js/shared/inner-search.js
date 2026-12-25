// inner-search.js — 內頁（單一活動、作品／縣市、機台地點、機台作品頁）與 404／503 頁頂列的搜尋建議和篩選。
// 點到搜尋框或「篩選」才下載程式和資料，平常開內頁不會變慢。下載完之前（或失敗時）搜尋框就是原本的表單，按 Enter 一樣會到總覽頁看結果。
// 建議、篩選的內容和畫面跟總覽頁共用（js/ui/search-suggest.js、js/ui/search-panel.js）。內頁沒有列表，背景不會變；
// 選了建議、按「看 N 筆」或 Enter 才換到總覽頁，搜尋字和篩選條件都帶在網址上。沒有送出就關掉面板的話，選到一半的條件會清掉。

import { getDeviceType } from './utils.js'; // page-links.js 每頁都會載入同一支，不會多下載

const forms = [...document.querySelectorAll('.ev-search')];
const inputs = forms.map((form) => form.elements.q);
const action = forms[0].getAttribute('action'); // '/' 或 '/events'
const filterButtons = ['innerFilterBtn', 'innerFilterBtnMobile'].map((id) => document.getElementById(id));
let loading = null;
let ready = false;
let errorSent = false; // 失敗後再點會重試，GA 每頁只記一次
let wantFilter = false; // 還在下載時就點了「篩選」，好了要打開

const setBusy = (on) => filterButtons.forEach((el) => el.setAttribute('aria-busy', String(on)));
const start = () => {
  loading ||= init().catch((err) => {
    console.error('搜尋、篩選載入失敗：', err);
    loading = null;
    setBusy(false);
    if (!errorSent) {
      errorSent = true;
      gtag('event', 'data_load_error', {
        source: 'inner_search', page: document.body.dataset.page, error_message: String(err && err.message).slice(0, 100), device: getDeviceType(), transport_type: 'beacon',
      });
    }
    if (wantFilter) location.href = action; // 篩選打不開就直接去總覽頁
  });
};
[...forms, ...filterButtons].forEach((el) => ['pointerenter', 'pointerdown', 'focusin'].forEach((type) => el.addEventListener(type, start)));
filterButtons.forEach((el) => el.addEventListener('click', () => { if (ready) return; wantFilter = true; setBusy(true); start(); }));

async function init() {
  const onMachines = action === '/';
  const [{ createSearchPanel, onTyped, ICON }, suggest, { TW_CITY_ORDER }, events, machines] = await Promise.all([
    import('../ui/search-panel.js'), import('../ui/search-suggest.js'), import('./utils.js'), import('../core/events-data.js'), import('../core/machines-data.js'),
  ]);
  const loads = { events: events.loadEvents(), machines: machines.loadMachines() };
  await (onMachines ? loads.machines : loads.events);
  const all = onMachines ? machines.allMachines : events.allEvents;
  if (!all.length) throw new Error('沒有資料');

  const { page } = document.body.dataset;
  const track = (name, params) => gtag('event', !onMachines && name.startsWith('filter_') ? `events_${name}` : name, { ...params, page, device: getDeviceType() });
  const sorted = (list) => [...new Set(list)].filter(Boolean).sort((a, b) => a.localeCompare(b, 'zh-Hant'));

  // 篩選的類別、比對規則同總覽頁：機台頁 js/pages/machines/filters.js、活動頁 js/pages/events/events.js 的 matchEvent()
  const typeKey = onMachines ? 'type' : 'category';
  const filters = [{ key: typeKey, label: onMachines ? '機台' : '類型' }, { key: 'ip', label: '作品' }, { key: 'city', label: '縣市' }];
  const state = { [typeKey]: [], ip: [], city: [] };
  let keyword = '';
  const current = () => keyword.trim();
  const valuesOf = (item, key) => (key === 'ip' ? (onMachines ? [item.character] : item.characters) : [item[key]]);
  const matchKeyword = onMachines ? suggest.matchMachineKeyword : suggest.matchEventKeyword;
  const matched = ({ skip = [], q = current() } = {}) => all.filter((item) => filters.every(({ key }) => skip.includes(key) || !state[key].length || valuesOf(item, key).some((v) => state[key].includes(v))) && matchKeyword(item, q));
  const count = (opts) => { const list = matched(opts); return onMachines ? { n: list.length, ended: false } : events.countEvents(list); };
  const tally = (key, list) => {
    if (!onMachines) return suggest.tallyEvents(key, list);
    const map = new Map();
    list.forEach((item) => valuesOf(item, key).forEach((v) => { if (v) map.set(v, (map.get(v) || 0) + 1); }));
    return map;
  };
  const options = {
    [typeKey]: onMachines ? ['抽卡機', '相卡機'] : events.EVENT_CATEGORIES.map((c) => c.label),
    ip: sorted(all.flatMap((item) => valuesOf(item, 'ip'))),
    city: TW_CITY_ORDER,
  };
  const amountText = (res) => (onMachines ? `${res.n} 筆機台` : `${suggest.amount(res)}${res.ended ? '的' : ''}活動`);

  // 搜尋字有結果、但被選到一半的篩選擋住：說明原因，和拿掉哪一類會有幾筆
  function blockedBy() {
    const q = current();
    const active = filters.map((f) => f.key).filter((key) => state[key].length);
    if (!q || !active.length || count().n) return null;
    const labelOf = (key) => filters.find((f) => f.key === key).label;
    for (const keys of [...['ip', 'city', typeKey].filter((key) => active.includes(key)).map((key) => [key]), active]) {
      const res = count({ skip: keys });
      if (!res.n) continue;
      return { keys, note: `你篩選的${keys.map(labelOf).join('、')}裡沒有「${q}」`, action: `不限${keys.map(labelOf).join('、')}，看 ${amountText(res)}` };
    }
    return null;
  }

  // 桌機、手機各有一個搜尋框，字要同步
  const clearButtons = forms.map((form) => {
    form.insertAdjacentHTML('beforeend', `<button type="button" class="search-clear-btn" aria-label="清除搜尋">${ICON.clear}</button>`);
    return form.lastElementChild;
  });
  let panel = null;
  function setKeyword(value, { typing = false } = {}) {
    keyword = value;
    inputs.forEach((input) => { if (!(typing && input === document.activeElement)) input.value = value; }); // 正在打字的那個不改，選字才不會被打斷
    clearButtons.forEach((btn) => { btn.style.display = value ? 'block' : 'none'; });
    panel?.refresh();
  }

  // 換到總覽頁。leaving：正在離開，面板關掉時不要清掉條件
  let leaving = false;
  function submit(all = false) {
    const picked = filters.filter(({ key }) => state[key].length);
    if (!all && !current() && !picked.length) return;
    leaving = true;
    if (!current()) { // 沒打字就不走表單，不然會多送一筆空的搜尋事件
      const params = new URLSearchParams(picked.map(({ key }) => [key, state[key].join(',')]));
      location.href = picked.length ? `${action}?${params}` : action;
      return;
    }
    const form = forms.find((f) => f.offsetParent);
    form.querySelectorAll('input[type="hidden"]').forEach((el) => el.remove());
    picked.forEach(({ key }) => form.append(Object.assign(document.createElement('input'), { type: 'hidden', name: key, value: state[key].join(',') })));
    form.requestSubmit(); // 走表單的 submit，各頁原本的 GA 搜尋事件才會照常送出
  }
  const reset = () => { filters.forEach(({ key }) => { state[key].length = 0; }); panel.refresh(); };

  panel = createSearchPanel({
    id: 'innerSearchPanel',
    label: onMachines ? '搜尋機台' : '搜尋活動',
    desktopBox: forms.find((form) => form.matches('.search-box-desktop')),
    mobileBox: forms.find((form) => form.matches('.search-box-mobile')),
    desktopFilter: filterButtons[0],
    mobileFilters: [filterButtons[1]],
    state,
    filters,
    workKey: 'ip',
    cityKey: 'city',
    options: (key) => options[key],
    totals: (key) => tally(key, all),
    counts: (key) => tally(key, matched({ skip: [key] })),
    matchWork: suggest.matchWork,
    emptyText: onMachines ? '找不到符合的地點 இдஇ' : '找不到符合的活動 இдஇ',
    recentKey: onMachines ? 'kado_recent_machines' : 'kado_recent_events',
    isMobileLayout: () => window.matchMedia('(max-width: 991px)').matches,
    getKeyword: current,
    setKeyword,
    onChange: () => panel.refresh(),
    onSubmit: submit,
    onClose: () => setTimeout(() => { if (!leaving) reset(); }), // 送出是在關掉之後才呼叫，等它先執行
    onOpen: () => {},
    track,
    result: () => ({ count: count().n, blocked: blockedBy() }),
    submitLabel: () => `看 ${amountText(count())}`,
    suggest: (q) => (onMachines
      ? suggest.suggestMachines(q, { works: options.ip, countFor: (key, v) => count({ skip: [key], q: v }).n, places: matched({ q: '' }) })
      : suggest.suggestEvents(q, { works: options.ip, countFor: (key, v) => count({ skip: [key], q: v }), events: matched({ q: '' }), buildGroups: events.groupEvents })),
    otherPage: onMachines ? suggest.otherPageEvents : suggest.otherPageMachines,
    otherPageIcon: onMachines ? suggest.TICKET_SVG : suggest.MACHINE_SVG,
    otherPageTrack: { from_page: page, to_page: onMachines ? 'events' : 'home' },
  });
  onTyped(forms.find((form) => form.matches('.search-box-desktop')).elements.q, (value) => setKeyword(value, { typing: true }));
  ready = true;
  setBusy(false);

  // 下載時使用者可能已經點進搜尋框、甚至打好字了
  const active = inputs.find((input) => input === document.activeElement);
  setKeyword((active || inputs.find((input) => input.value))?.value || '', { typing: true });
  if (wantFilter) panel.open('filter');
  else if (active) panel.open('search');
  // 另一頁的資料晚一點才到，到了再補上「機台頁有 N 筆」
  Promise.all(Object.values(loads)).then(() => panel.refresh());
  // 按上一頁回來時整頁原封不動還原，清掉上次的字和條件
  window.addEventListener('pageshow', (e) => { if (e.persisted) { leaving = false; reset(); setKeyword(''); } });
}
