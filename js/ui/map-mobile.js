// =============================================
// map-mobile.js — 手機地圖模式（≤991px）：底部卡片輪播＋摘要 sheet（方案 B，2026/12）
//
// 取代原本 map.js 裡的 peek／mid／full 三段式 bottom sheet。桌機（側邊欄＋cluster popup）完全不經過這裡。
// 版面在 Claude Design 畫布「KADO 手機地圖版面方案」選定：
//   - 輪播：全部（符合篩選的）機台，依離畫面中心（扣掉底部輪播後的可見區中心）的距離排序，一次放 MAX_CARDS 個地點、滑到快結束再補下一批。
//     左右滑＝切換選中的機台，地圖跟著把 pin 移進可見範圍；點地圖上的 pin＝輪播重排、該台排第一。
//   - 點卡片：卡片往上展開成摘要 sheet（導航／分享／上一台／下一台），往上拉看完整資訊（地址、營業時間、回報、照片）。
//   - 同地點多台的 pin：輪播只留這個地點的機台，上方多一條地點標頭（導航到這裡、回到全部機台）。
//   - 右下角「字」＋定位按鈕（Leaflet control，CSS 搬到輪播上方，跟著輪播／sheet 高度移動）。
//
// 跟 map.js 互相 import（map.js 呼叫這裡的 onMobile*，這裡讀 map.js 的 map／marker 對照表）；
// 兩邊都只在函式裡用到對方的東西，模組載入順序不影響（ES module 循環引用在這種情況下是安全的）。
// =============================================

import { map, getCurrentMapData, highlightMarker, isMobileMapLayout } from './map.js';
import { getDeviceType, haversineKm, MACHINE_TYPE_BADGE_ICON, machineTypeClass, getEndingBadge, driveUrlToImage, SHARE_BTN_ICON_SVG, CLOSE_BTN_ICON_SVG, CAROUSEL_CHEVRON_ICON_SVG, machineReportButtonsHtml } from '../shared/utils.js';
import { machineTitleHtml } from '../core/event-match.js';

const MAX_CARDS = 30;          // 全台視角時範圍內可能有幾百台：一次只放最近的 30 個地點，滑到快結束時再補下一批（看起來就是一直滑得下去）
const LOAD_AHEAD = 6;          // 剩幾張就開始補下一批
const FOCUS_ZOOM = 15;         // 點 pin／定位後至少放大到這個層級（看得到街廓）
const SAFE_PAD = 24;           // pin 離可見區邊緣小於這個距離就視為「看不到」，要移地圖

let inited = false;
let mode = 'browse';           // 'browse' | 'venue'（同地點多台）
let cards = [];                // 目前輪播裡的項目：瀏覽模式＝每個「地點」的代表機台（同座標多台只佔一張卡），同地點模式＝該地點的每一台
let cardGroups = new Map();    // 代表機台 id -> 同座標的全部機台（只有多台的地點才有；瀏覽模式用）
let pendingGroups = [];        // 範圍內還沒放進輪播的地點（依距離排好），滑到快結束時一批批補進去
let activeIdx = 0;
let venueLocs = null;
let sheetLoc = null;           // 摘要 sheet 正在顯示的那一台；null＝sheet 收著
let sheetExpanded = false;
let myCoords = null;           // 按過定位按鈕才有
let myMarker = null;
let ignoreMoveUntil = 0;       // 程式自己移動地圖期間，不要因為 moveend 重排輪播（不然左右滑會一直被打斷）
let refreshTimer = null;
let historyPushed = false;     // 開 sheet 時推一筆瀏覽紀錄，讓 Android 返回鍵先收 sheet
let userInteracted = false;    // 使用者已經自己動過地圖／點過 pin 或卡片：自動定位回來時就不要再把地圖搶走

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// ---------------------------------------------
// 初始化（initMap 之後呼叫一次）
// ---------------------------------------------
export function initMobileMapUi() {
  if (inited || !map) return;
  inited = true;

  addLocateControl();

  const carousel = $('mmCarousel');
  carousel.addEventListener('click', onCarouselClick);
  // 左右滑停下來才換選中的機台；有 scrollend 用 scrollend，沒有就 debounce scroll
  let scrollTimer = null;
  const onScrollSettled = () => {
    if (!isMobileMapLayout() || sheetLoc) return;
    const idx = indexAtScroll();
    if (idx !== activeIdx && idx < cards.length) {
      userInteracted = true;
      setActive(idx, { pan: true });
      gtag('event', 'map_carousel_swipe', { mode, device: getDeviceType() });
    }
  };
  if ('onscrollend' in window) {
    carousel.addEventListener('scrollend', onScrollSettled);
  } else {
    carousel.addEventListener('scroll', () => { clearTimeout(scrollTimer); scrollTimer = setTimeout(onScrollSettled, 140); }, { passive: true });
  }

  $('mmVenue').addEventListener('click', (e) => {
    if (e.target.closest('[data-mm-action="exit-venue"]')) exitVenue('x_button');
  });

  initSheetGestures();
  $('mmSheet').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-mm-action]');
    if (!btn) return;
    const action = btn.dataset.mmAction;
    if (action === 'close') closeSheet('x_button');
    else if (action === 'prev') stepSheet(-1, 'button');
    else if (action === 'next') stepSheet(1, 'button');
    else if (action === 'expand') setSheetExpanded(!sheetExpanded);
  });

  // 使用者自己拖／縮放地圖：重算輪播（程式移動、看詳情中、同地點模式都不重算）
  map.on('moveend', () => {
    if (!isMobileMapLayout() || sheetLoc || mode === 'venue') return;
    if (Date.now() < ignoreMoveUntil) return;
    clearTimeout(refreshTimer);
    refreshTimer = setTimeout(() => refreshCards({ keepActive: true }), 120);
  });

  window.addEventListener('popstate', () => {
    if (historyPushed) {
      historyPushed = false;
      if (sheetLoc) closeSheet('back_button', { fromHistory: true });
    }
  });

  // 真的有觸控／滾輪＝使用者自己在動地圖：立刻解除「忽略程式移動」的時間窗，
  // 不然自動定位或 flyTo 後的那段時間內，使用者的拖曳不會讓輪播重排
  const userMoved = () => { ignoreMoveUntil = 0; userInteracted = true; };
  const el = map.getContainer();
  el.addEventListener('touchstart', userMoved, { passive: true });
  el.addEventListener('wheel', userMoved, { passive: true });
  map.on('dragstart', userMoved);
  map.on('zoomstart', () => { if (Date.now() >= ignoreMoveUntil) userInteracted = true; });

  initLocatePrompt();
  maybeAutoLocate();
}

// 進入地圖時，依瀏覽器的定位權限狀態分三種：
// ・已經允許過（用過「依距離排序」或定位按鈕）：直接定位、放大到所在地，不會跳出詢問。
// ・還沒問過：在地圖上浮一張小卡，使用者按「使用我的位置」才請求（一進來就跳權限詢問，被拒絕後網站就不能再問了）；按「略過」就記下來不再顯示。
// ・拒絕過：不打擾，維持全台視角。
// 只在這次載入第一次打開地圖時做一次；分享連結直接開某一台時不做（openMobileMachine 會先把 userInteracted 設起來）。
function maybeAutoLocate() {
  if (!isMobileMapLayout() || !navigator.geolocation || !navigator.permissions || !navigator.permissions.query) return;
  navigator.permissions.query({ name: 'geolocation' }).then((status) => {
    if (userInteracted) return;
    if (status.state === 'granted') {
      const btn = document.querySelector('.mm-locate-btn');
      locateMe(btn, { trigger: 'auto' });
    } else if (status.state === 'prompt') {
      maybeShowLocatePrompt();
    }
  }).catch(() => { /* 舊版瀏覽器不支援查詢 geolocation 權限：維持全台視角 */ });
}

const GEO_PROMPT_SKIP_KEY = 'geo_prompt_skipped';

function maybeShowLocatePrompt() {
  const el = $('mmLocatePrompt');
  if (!el) return;
  try {
    if (localStorage.getItem(GEO_PROMPT_SKIP_KEY) === 'true') return;
    if (localStorage.getItem('geo_permission_denied') === 'true') return;
  } catch (e) { return; }
  el.hidden = false;
  gtag('event', 'map_locate_prompt', { action: 'shown', device: getDeviceType() });
}

function hideLocatePrompt() {
  const el = $('mmLocatePrompt');
  if (!el || el.hidden) return;
  el.hidden = true;
}

function initLocatePrompt() {
  const el = $('mmLocatePrompt');
  if (!el) return;
  el.addEventListener('click', (e) => {
    const b = e.target.closest('[data-locate-prompt]');
    if (!b) return;
    if (b.dataset.locatePrompt === 'skip') {
      try { localStorage.setItem(GEO_PROMPT_SKIP_KEY, 'true'); } catch (err) { /* ignore */ }
      gtag('event', 'map_locate_prompt', { action: 'skip', device: getDeviceType() });
      hideLocatePrompt();
      return;
    }
    gtag('event', 'map_locate_prompt', { action: 'accept', device: getDeviceType() });
    locateMe(document.querySelector('.mm-locate-btn'), { trigger: 'prompt' }); // 會先收起小卡
  });
}

// ---------------------------------------------
// map.js 呼叫的入口
// ---------------------------------------------

// 資料重新渲染（初次載入／篩選／搜尋／排序）：收掉 sheet、離開同地點模式、重排輪播
export function onMobileDataChanged(data) {
  if (!inited) return;
  closeSheet(null, { silent: true });
  mode = 'browse';
  venueLocs = null;
  renderVenueBar();
  if (!data.length) { cards = []; pendingGroups = []; activeIdx = 0; renderCards(); return; }
  // 篩選後畫面裡一台都沒有（例如在台北搜尋只有高雄有的作品）：把地圖移到結果上，不然輪播會是空的
  const inView = data.filter(l => visibleBounds().contains([l.lat, l.lng]));
  if (!inView.length) {
    fitToLocs(data);
    return; // fitToLocs 移動結束後會自己 refreshCards
  }
  refreshCards({ keepActive: false });
}

// 點地圖上的 pin（手機）
export function onMobileMarkerClick(locs) {
  userInteracted = true;
  if (locs.length > 1) {
    enterVenue(locs);
    return;
  }
  const loc = locs[0];
  const wasSheetOpen = !!sheetLoc;
  if (mode === 'venue') { mode = 'browse'; venueLocs = null; renderVenueBar(); }
  refreshCards({ anchorLoc: loc });
  setActive(0, { pan: true });
  if (wasSheetOpen) openSheet(loc);
}

// 點地圖空白處：有 sheet 先收 sheet；在同地點模式就回到全部機台
export function onMobileEmptyMapTap() {
  if (sheetLoc) closeSheet('empty_map_tap');
  else if (mode === 'venue') exitVenue('empty_map_tap');
}

// 分享連結（?id=…&view=map）落地：直接打開那一台、sheet 拉到完整資訊
export function openMobileMachine(loc, { expand = false } = {}) {
  if (!inited) return;
  userInteracted = true;
  const sameCoords = getCurrentMapData().filter(l => l.lat === loc.lat && l.lng === loc.lng);
  if (sameCoords.length > 1) {
    enterVenue(sameCoords, { activeLoc: loc, zoom: FOCUS_ZOOM });
  } else {
    mode = 'browse'; venueLocs = null; renderVenueBar();
    panLocIntoView(loc, { zoom: Math.max(map.getZoom(), FOCUS_ZOOM), force: true });
    refreshCards({ anchorLoc: loc });
    setActive(0, { pan: false });
  }
  openSheet(loc, { expand });
}

// 篩選／斷點切換時由 map.js 呼叫：全部收掉
export function resetMobileMapUi() {
  if (!inited) return;
  closeSheet(null, { silent: true });
  if (mode === 'venue') { mode = 'browse'; venueLocs = null; renderVenueBar(); }
}

export function isMobileSheetOpen() { return !!sheetLoc; }

// ---------------------------------------------
// 輪播
// ---------------------------------------------

// 可見區＝地圖容器扣掉底部輪播／sheet 蓋住的部分
function bottomInset() {
  const mapView = $('mapView');
  const ui = sheetLoc ? $('mmSheet') : $('mmUi');
  if (!mapView || !ui) return 0;
  // sheet 高度有 0.3 秒動畫，動畫中量 rect 會量到中間值；直接用寫進去的目標高度
  if (sheetLoc && ui.style.height) return parseFloat(ui.style.height) || 0;
  const mv = mapView.getBoundingClientRect();
  const r = ui.getBoundingClientRect();
  return Math.max(0, mv.bottom - r.top);
}

function visibleBounds() {
  const size = map.getSize();
  const bottom = Math.max(size.y - bottomInset(), size.y * 0.3);
  return L.latLngBounds(map.containerPointToLatLng([0, 0]), map.containerPointToLatLng([size.x, bottom]));
}

function visibleCenter() {
  const size = map.getSize();
  const bottom = Math.max(size.y - bottomInset(), size.y * 0.3);
  return map.containerPointToLatLng([size.x / 2, bottom / 2]);
}

function groupToCard(g) {
  if (g.length > 1) cardGroups.set(g[0].id, g);
  return g[0];
}

// 滑到快結束時，把下一批地點接在輪播後面（不重畫，保留目前的捲動位置）
function loadMoreCards() {
  if (!pendingGroups.length) return;
  const carousel = $('mmCarousel');
  if (!carousel) return;
  const batch = pendingGroups.splice(0, MAX_CARDS);
  const start = cards.length;
  batch.forEach(g => cards.push(groupToCard(g)));
  carousel.insertAdjacentHTML('beforeend', batch.map((g, k) => cardHtml(g[0], start + k)).join(''));
}

function refreshCards({ keepActive = false, anchorLoc = null } = {}) {
  const data = getCurrentMapData();
  const prevActive = keepActive ? cards[activeIdx] : null;
  cardGroups = new Map();
  if (mode === 'venue') {
    cards = venueLocs.slice();
    pendingGroups = [];
  } else {
    // 一個地點一張卡：同座標的多台併成一張（跟地圖上同座標共用一個 pin 對齊），點了才展開成那個地點的輪播
    const ref = anchorLoc ? L.latLng(anchorLoc.lat, anchorLoc.lng) : visibleCenter();
    const byCoords = new Map();
    // 不限地圖範圍：全部（符合篩選的）機台依距離排好，滑得下去、地圖跟著移動
    data.forEach(l => {
      const key = `${l.lat},${l.lng}`;
      const g = byCoords.get(key);
      if (g) g.push(l); else byCoords.set(key, [l]);
    });
    let groups = [...byCoords.values()];
    groups.sort((a, c) => haversineKm(ref.lat, ref.lng, a[0].lat, a[0].lng) - haversineKm(ref.lat, ref.lng, c[0].lat, c[0].lng));
    if (anchorLoc) {
      const i = groups.findIndex(g => g.includes(anchorLoc));
      if (i > 0) groups.unshift(groups.splice(i, 1)[0]);
      // pin 剛好被輪播蓋住（不在可見範圍）也要排第一
      else if (i < 0) groups.unshift(data.filter(l => l.lat === anchorLoc.lat && l.lng === anchorLoc.lng));
    }
    pendingGroups = groups.slice(MAX_CARDS);
    cards = groups.slice(0, MAX_CARDS).map(groupToCard);
  }
  let idx = 0;
  if (prevActive) {
    const i = cards.indexOf(prevActive);
    if (i >= 0) idx = i;
  }
  renderCards();
  activeIdx = -1;
  if (cards.length) {
    scrollToIndex(idx, false);
    setActive(idx, { pan: false });
  } else {
    document.querySelectorAll('.card-marker.selected').forEach(el => el.classList.remove('selected'));
  }
}

function distanceText(loc) {
  if (!myCoords) return '';
  const km = haversineKm(myCoords.lat, myCoords.lng, loc.lat, loc.lng);
  return km < 1 ? `${Math.round(km * 1000)} m` : `${km < 10 ? km.toFixed(1) : Math.round(km)} km`;
}

function typeBadgeHtml(loc) {
  return `<span class="type-badge ${machineTypeClass(loc.type)}">${MACHINE_TYPE_BADGE_ICON[loc.type] || ''} ${esc(loc.type)}</span>`;
}

// 同地點多台的卡片：只有一種機型就照常顯示「圖示＋文字」，兩種都有就各放一顆只有圖示的徽章（卡片寬度放不下兩組文字）
function typeBadgesHtml(locs) {
  const types = [...new Set(locs.map(l => l.type))];
  if (types.length === 1) return typeBadgeHtml(locs[0]);
  return types.map(t => `<span class="type-badge icon-only ${machineTypeClass(t)}" title="${esc(t)}">${MACHINE_TYPE_BADGE_ICON[t] || ''}</span>`).join('');
}

// 輪播卡片的「倒數 N 天／最後一天」：同地點多台時取最快結束的那台
function endingBadgeHtml(locs) {
  const rank = t => (t === '最後一天' ? 1 : parseInt(t.replace(/\D/g, ''), 10) || 99);
  const all = locs.map(l => getEndingBadge(l.limited)).filter(Boolean).sort((a, b) => rank(a) - rank(b));
  return all.length ? `<span class="ending-badge">${esc(all[0])}</span>` : '';
}

function cardHtml(loc, i) {
  const inVenue = mode === 'venue';
  const group = cardGroups.get(loc.id);
  const dist = distanceText(loc);
  let badges, title, sub, label;
  if (group) {
    // 同一個地點的多台：一張卡，點了展開成這個地點的輪播
    title = venueTitle(group);
    const chars = [...new Set(group.map(l => l.character).filter(Boolean))];
    sub = chars.length ? chars.join('、') : (group[0].venue || group[0].addr || '');
    badges = `${typeBadgesHtml(group)}${endingBadgeHtml(group)}<span class="mm-chip">${group.length} 台機台</span>${dist ? `<span class="mm-chip">${esc(dist)}</span>` : ''}`;
    label = `${title}，目前有 ${group.length} 台機器，查看清單`;
  } else {
    const chip = inVenue ? `${i + 1} / ${cards.length}` : dist;
    title = inVenue ? (loc.character || loc.name) : loc.name;
    sub = inVenue
      ? [loc.name, loc.edition].find(t => t && t !== title && t !== loc.venue && !(venueLocs && venueTitle(venueLocs) === t)) || '' // 同地點：場地名已在上方標頭，不重複
      : (loc.character || '');
    badges = `${typeBadgeHtml(loc)}${endingBadgeHtml([loc])}${chip ? `<span class="mm-chip">${esc(chip)}</span>` : ''}`;
    label = `${title}，查看詳情`;
  }
  return `
    <button type="button" class="mm-card" data-idx="${i}" aria-label="${esc(label)}">
      <span class="mm-card-badges">${badges}</span>
      <span class="mm-card-name">${esc(title)}</span>
      ${sub ? `<span class="mm-card-sub">${esc(sub)}</span>` : ''}
    </button>`;
}

function renderCards() {
  const carousel = $('mmCarousel');
  if (!carousel) return;
  const data = getCurrentMapData();
  if (!cards.length) {
    if (!data.length && carousel.querySelector('.sk-card')) return; // 資料還沒回來：保留 skeleton，不要先顯示「找不到」
    carousel.innerHTML = data.length
      ? `<div class="mm-card mm-card-empty"><span class="mm-card-name">這個範圍沒有機台</span><span class="mm-card-sub">拖動或縮小地圖看看，或</span><button type="button" class="mm-link-btn" data-mm-action="fit-all">顯示全部 ${data.length} 筆結果</button></div>`
      : `<div class="mm-card mm-card-empty"><span class="mm-card-name">找不到符合的地點 இдஇ</span><span class="mm-card-sub">換個關鍵字或篩選條件試試</span></div>`;
    return;
  }
  let html = cards.map(cardHtml).join('');
  carousel.innerHTML = html;
}

function onCarouselClick(e) {
  if (e.target.closest('[data-mm-action="fit-all"]')) {
    fitToLocs(getCurrentMapData());
    return;
  }
  const card = e.target.closest('.mm-card[data-idx]');
  if (!card) return;
  const idx = Number(card.dataset.idx);
  const loc = cards[idx];
  if (!loc) return;
  userInteracted = true;
  const group = cardGroups.get(loc.id);
  if (group) {
    // 同地點多台的卡片：展開成這個地點的輪播，不直接開詳情
    gtag('event', 'map_venue_open', { machine_count: group.length, source: 'map_carousel', device: getDeviceType() });
    if (idx !== activeIdx) setActive(idx, { pan: true });
    enterVenue(group);
    return;
  }
  gtag('event', 'card_click', { machine_id: loc.id, machine_name: loc.name, machine_type: loc.type, source: mode === 'venue' ? 'map_venue_carousel' : 'map_carousel', device: getDeviceType() });
  if (idx !== activeIdx) setActive(idx, { pan: true });
  openSheet(loc);
}

function cardStep() {
  const carousel = $('mmCarousel');
  const first = carousel && carousel.querySelector('.mm-card');
  if (!first) return 1;
  const gap = parseFloat(getComputedStyle(carousel).columnGap) || 0;
  return first.getBoundingClientRect().width + gap;
}

function indexAtScroll() {
  const carousel = $('mmCarousel');
  return Math.max(0, Math.round(carousel.scrollLeft / cardStep()));
}

function scrollToIndex(idx, smooth) {
  const carousel = $('mmCarousel');
  if (!carousel) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  carousel.scrollTo({ left: idx * cardStep(), behavior: smooth && !reduce ? 'smooth' : 'auto' });
}

function setActive(idx, { pan = false } = {}) {
  const loc = cards[idx];
  if (!loc) return;
  activeIdx = idx;
  document.querySelectorAll('#mmCarousel .mm-card').forEach(el => {
    const on = Number(el.dataset.idx) === idx;
    el.classList.toggle('active', on);
    if (on) el.setAttribute('aria-current', 'true'); else el.removeAttribute('aria-current');
  });
  highlightMarker(loc);
  if (pan) panLocIntoView(loc);
  if (idx >= cards.length - LOAD_AHEAD) loadMoreCards();
}

// ---------------------------------------------
// 地圖移動：把 pin 放進「頂列和輪播／sheet 之間」看得到的那塊地圖
// ---------------------------------------------
function markProgrammaticMove(ms = 900) {
  ignoreMoveUntil = Date.now() + ms;
}

function panLocIntoView(loc, { zoom = null, force = false } = {}) {
  if (!map) return;
  const size = map.getSize();
  const visibleH = Math.max(size.y - bottomInset(), 64);
  const z = zoom != null ? zoom : map.getZoom();
  if (!force && z === map.getZoom()) {
    const p = map.latLngToContainerPoint([loc.lat, loc.lng]);
    if (p.x > SAFE_PAD && p.x < size.x - SAFE_PAD && p.y > SAFE_PAD && p.y < visibleH - SAFE_PAD) return; // 已經看得到，不動地圖
  }
  // 讓 pin 落在可見區的正中間：地圖中心要往下偏 (size.y/2 - visibleH/2)
  const pt = map.project([loc.lat, loc.lng], z).add([0, size.y / 2 - visibleH / 2]);
  markProgrammaticMove();
  map.setView(map.unproject(pt, z), z, { animate: true, duration: 0.35 });
}

function fitToLocs(locs) {
  if (!locs.length) return;
  const b = L.latLngBounds(locs.map(l => [l.lat, l.lng]));
  markProgrammaticMove(1500);
  map.once('moveend', () => refreshCards({ keepActive: false }));
  map.fitBounds(b, { paddingTopLeft: [32, 32], paddingBottomRight: [32, bottomInset() + 32], maxZoom: FOCUS_ZOOM, animate: true });
}

// ---------------------------------------------
// 同地點多台
// ---------------------------------------------
function enterVenue(locs, { activeLoc = null, zoom = null } = {}) {
  const wasSheetOpen = !!sheetLoc;
  if (wasSheetOpen) closeSheet(null, { silent: true });
  mode = 'venue';
  venueLocs = locs;
  renderVenueBar();
  refreshCards();
  const idx = activeLoc ? Math.max(0, cards.indexOf(activeLoc)) : 0;
  scrollToIndex(idx, false);
  setActive(idx, { pan: false });
  panLocIntoView(locs[0], { zoom, force: zoom != null });
}

function exitVenue(method) {
  if (mode !== 'venue') return;
  const anchor = venueLocs && venueLocs[0];
  mode = 'browse';
  venueLocs = null;
  renderVenueBar();
  gtag('event', 'map_venue_close', { method, device: getDeviceType() });
  refreshCards({ anchorLoc: anchor });
}

function venueTitle(locs) {
  const names = [...new Set(locs.map(l => l.name).filter(Boolean))];
  return names.length === 1 ? names[0] : (locs[0].venue || locs[0].addr || '');
}

// 跟桌機詳情的「前往 Google Maps 查看」同一個網址
function mapsSearchUrl(loc) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent((loc.city || '') + (loc.addr || ''))}`;
}

function navUrl(loc) {
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent((loc.city || '') + (loc.addr || ''))}`;
}

const NAV_ICON_SVG = '<svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" height="18px" viewBox="0 -960 960 960" width="18px" fill="currentColor"><path d="M516-120 402-402 120-516v-56l720-268-268 720h-56Z"/></svg>';

// 同地點標頭的「導航」鈕先隱藏；要恢復改成 true
const SHOW_VENUE_NAV = false;

function renderVenueBar() {
  const bar = $('mmVenue');
  if (!bar) return;
  if (mode !== 'venue' || !venueLocs) {
    bar.hidden = true;
    bar.innerHTML = '';
    return;
  }
  const first = venueLocs[0];
  const dist = distanceText(first);
  bar.innerHTML = `
    <div class="mm-venue-text">
      <div class="mm-venue-name">${esc(venueTitle(venueLocs))}</div>
      <div class="mm-venue-sub">目前有 ${venueLocs.length} 台機器${dist ? ` · 距離 ${esc(dist)}` : ''}</div>
    </div>
    ${SHOW_VENUE_NAV ? `<a class="mm-btn-primary mm-btn-sm" href="${navUrl(first)}" target="_blank" rel="noopener" data-gmaps-track data-machine-id="${esc(first.id)}" data-source="map_venue_bar">${NAV_ICON_SVG}導航</a>` : ''}
    <button type="button" class="mm-icon-btn" data-mm-action="exit-venue" aria-label="回到全部機台">${CLOSE_BTN_ICON_SVG}</button>`;
  bar.hidden = false;
}

// ---------------------------------------------
// 摘要 sheet
// ---------------------------------------------
const GMAPS_PIN_SVG = '<svg xmlns="http://www.w3.org/2000/svg" height="20px" viewBox="0 -960 960 960" width="20px" fill="currentColor"><path d="M480-191q119-107 179.5-197T720-549q0-105-68.5-174T480-792q-103 0-171.5 69T240-549q0 71 60.5 161T480-191Zm-24.5 67.5Q444-128 433-137q-40-35-86.5-82T260-320q-40-54-66-112.5T168-549q0-134 89-224.5T480-864q133 0 222.5 90.5T792-549q0 58-26.5 117t-66 113q-39.5 54-86 100.5T527-137q-11 9-22.5 13.5T480-119q-13 0-24.5-4.5ZM480-552Zm0 164q62-56 88-81t41-44q14-17 20.5-35.5T636-587q0-35-25.5-60.5T550-673q-21 0-40 9t-30 23q-12-14-30.5-23t-39.5-9q-35 0-60.5 25.5T324-587q0 19 6.5 36t20.5 36q16 21 44 48.5t85 78.5Z"/></svg>';

// 展開區只放圖片：沒有圖片的機台就沒有這顆按鈕、也不能展開
function sheetHasMore() {
  const body = $('mmSheetBody');
  return !!(body && body.querySelector('.mm-more-toggle'));
}

// 「查看圖片／更多資訊 ︿」「收合 ﹀」：箭頭用跟輪播一樣的 chevron，旋轉成上／下
function toggleHtml(loc, expanded) {
  return `${expanded ? '收合' : '查看圖片'}<span class="mm-toggle-chev ${expanded ? 'down' : 'up'}">${CAROUSEL_CHEVRON_ICON_SVG}</span>`;
}

function sheetHtml(loc) {
  const ending = getEndingBadge(loc.limited);
  const dist = distanceText(loc);

  const imgs = loc.image ? loc.image.split(',').map(s => driveUrlToImage(s.trim())).filter(Boolean) : [];
  let imgHtml = '';
  if (imgs.length === 1) {
    imgHtml = `<div class="popup-img-wrap"><img src="${imgs[0]}" class="popup-img" data-lightbox="${imgs[0]}" alt="${esc(loc.name)}" loading="lazy" /></div>`;
  } else if (imgs.length > 1) {
    const cid = 'mm-carousel-' + loc.id;
    imgHtml = `
      <div class="popup-img-wrap">
        <div class="carousel" id="${cid}" data-index="0" data-imgs='${esc(JSON.stringify(imgs))}'>
          <div class="carousel-img-wrap"><img src="${imgs[0]}" class="popup-img carousel-img" data-lightbox="${imgs[0]}" alt="${esc(loc.name)}" loading="lazy" /></div>
          <div class="carousel-controls">
            <button class="carousel-btn" data-carousel-action="prev" data-carousel-id="${cid}" aria-label="上一張圖片">${CAROUSEL_CHEVRON_ICON_SVG}</button>
            <span class="carousel-counter">1 / ${imgs.length}</span>
            <button class="carousel-btn carousel-btn-next" data-carousel-action="next" data-carousel-id="${cid}" aria-label="下一張圖片">${CAROUSEL_CHEVRON_ICON_SVG}</button>
          </div>
        </div>
      </div>`;
  }

  // 摘要裡的資訊：期間限定、場地、地址、作品、系列、一抽張數（樣式跟桌機詳情一致）
  const infoHtml = [
    loc.limited ? `<div class="popup-limited">期間限定：${esc(loc.limited)}</div>` : '',
    loc.venue ? `<div class="popup-addr">場地：${esc(loc.venue)}</div>` : '',
    loc.addr ? `<div class="popup-addr">地址：${esc(loc.city || '')}${esc(loc.addr)}</div>` : '',
    loc.character ? `<div class="popup-addr">作品：<button type="button" class="popup-character-link" data-character="${esc(loc.character)}" data-machine-id="${esc(loc.id)}" data-source="map_mobile_sheet">${esc(loc.character)}</button></div>` : '',
    loc.edition ? `<div class="popup-addr">系列：${esc(loc.edition)}</div>` : '',
    loc.perDraw ? `<div class="popup-addr">一抽張數：${esc(loc.perDraw)}</div>` : '',
    loc.hours ? `<div class="popup-addr">營業時間：${esc(loc.hours)}</div>` : '',
    loc.note ? `<div class="popup-addr">備註：${esc(loc.note)}</div>` : '',
  ].join('');


  return `
    <div class="mm-sheet-summary" id="mmSheetSummary">
      <div class="mm-sheet-head">
        <div class="mm-card-badges">
          ${typeBadgeHtml(loc)}
          ${ending ? `<span class="ending-badge">${esc(ending)}</span>` : ''}
          ${dist ? `<span class="mm-chip">距離 ${esc(dist)}</span>` : ''}
        </div>
      </div>
      <div class="mm-sheet-title">${machineTitleHtml(loc, { source: 'map_mobile_sheet' })}</div>
      ${infoHtml ? `<div class="modal-info-section mm-sheet-info">${infoHtml}</div>` : ''}
      <div class="popup-actions mm-sheet-actions">
        <a href="${mapsSearchUrl(loc)}" target="_blank" rel="noopener" class="popup-gmaps-link" data-gmaps-track data-machine-id="${esc(loc.id)}" data-source="map_mobile_sheet">${GMAPS_PIN_SVG} 前往 Google Maps 查看 →</a>
        <button type="button" class="popup-share-btn" onclick="shareLocation('${esc(loc.permId)}','${esc(loc.id)}','map_mobile_sheet')">分享 ${SHARE_BTN_ICON_SVG}</button>
      </div>
      ${machineReportButtonsHtml(loc, 'map_mobile_sheet')}
      ${imgHtml ? `<button type="button" class="mm-more-toggle" data-mm-action="expand" aria-expanded="false">${toggleHtml(loc, false)}</button>` : ''}
    </div>
    ${imgHtml ? `<div class="mm-sheet-more">${imgHtml}</div>` : ''}`;
}

function collapsedHeight() {
  const summary = $('mmSheetSummary');
  const handle = document.querySelector('#mmSheet .mm-sheet-handle');
  return (summary ? summary.offsetHeight : 240) + (handle ? handle.offsetHeight : 0);
}

// 展開＝內容有多高就拉多高（最高到地圖頂端下 12px），內容不多時不留一大片白、上方還看得到 pin
function expandedHeight() {
  const mapView = $('mapView');
  const body = $('mmSheetBody');
  const handle = document.querySelector('#mmSheet .mm-sheet-handle');
  const maxH = (mapView ? mapView.clientHeight : window.innerHeight) - 28; // 跟 CSS .mm-sheet 的 max-height 一致：地圖藏在頂列後面 16px + 空隙 12px
  // 量內容本身（摘要頂到「更多」底），不用 scrollHeight：sheet 已經比內容高時 scrollHeight 會回傳 sheet 自己的高度，永遠縮不回來
  const summary = $('mmSheetSummary');
  const more = body && body.querySelector('.mm-sheet-more');
  const contentH = summary && more
    ? more.getBoundingClientRect().bottom - summary.getBoundingClientRect().top + (handle ? handle.offsetHeight : 0)
    : (body ? body.scrollHeight : 0) + (handle ? handle.offsetHeight : 0);
  return Math.max(collapsedHeight(), Math.min(Math.ceil(contentH), maxH));
}

function applySheetHeight() {
  const sheet = $('mmSheet');
  if (!sheet || !sheetLoc) return;
  // 先把樣式（expanded 的 class、按鈕文字／內距）切好再量高度，不然量到的是切換前的內容
  sheet.classList.toggle('expanded', sheetExpanded);
  const toggle = sheet.querySelector('.mm-more-toggle');
  if (toggle) {
    toggle.innerHTML = toggleHtml(sheetLoc, sheetExpanded);
    toggle.setAttribute('aria-expanded', String(sheetExpanded));
  }
  sheet.style.height = (sheetExpanded ? expandedHeight() : collapsedHeight()) + 'px';
}

function setSheetExpanded(on) {
  if (!sheetLoc || sheetExpanded === on) return;
  if (on && !sheetHasMore()) return;
  sheetExpanded = on;
  if (!on) $('mmSheetBody').scrollTop = 0;
  applySheetHeight();
  gtag('event', 'sheet_toggle', { state: on ? 'full' : 'summary', device: getDeviceType() });
}

// handle 下方的位置圓點：最多 5 顆，目前這台放大，窗口兩端若還有更多就縮小（不能點，只提示「還有別台」）
function renderSheetDots() {
  const el = $('mmSheetDots');
  if (!el) return;
  const n = cards.length;
  const pos = cards.indexOf(sheetLoc);
  if (n < 2 || pos < 0) { el.innerHTML = ''; return; }
  const size = Math.min(5, n);
  const start = Math.max(0, Math.min(pos - Math.floor(size / 2), n - size));
  let html = '';
  for (let i = start; i < start + size; i++) {
    let cls = 'm';
    if (i === pos) cls = 'on';
    else if ((i === start && start > 0) || (i === start + size - 1 && start + size < n)) cls = 's';
    html += `<i class="${cls}"></i>`;
  }
  el.innerHTML = html;
}

function openSheet(loc, { expand = false } = {}) {
  const sheet = $('mmSheet');
  const body = $('mmSheetBody');
  if (!sheet || !body) return;
  const wasOpen = !!sheetLoc;
  sheetLoc = loc;
  sheetExpanded = expand;
  body.innerHTML = sheetHtml(loc);
  if (sheetExpanded && !sheetHasMore()) sheetExpanded = false;
  body.scrollTop = 0;
  renderSheetDots();
  sheet.classList.add('open');
  sheet.setAttribute('aria-hidden', 'false');
  $('mapView').classList.add('mm-sheet-open');
  highlightMarker(loc);
  applySheetHeight();
  if (!wasOpen && !historyPushed) {
    try { history.pushState(history.state, ''); historyPushed = true; } catch (e) { /* ignore */ }
  }
  // 等 sheet 高度生效再算可見區，把 pin 放到 sheet 上方
  requestAnimationFrame(() => panLocIntoView(loc));
  if (!wasOpen && !expand) maybeShowSwipeHint(loc);
}

// ---------------------------------------------
// 第一次看到摘要時的「左右滑」提示（只出現一次，不佔版面）
// ---------------------------------------------
const SWIPE_HINT_KEY = 'mm_swipe_hint_seen';
let swipeHintEl = null;
let swipeHintTimer = 0;

function hideSwipeHint() {
  clearTimeout(swipeHintTimer);
  if (swipeHintEl) swipeHintEl.classList.remove('show');
  const summary = $('mmSheetSummary');
  if (summary) summary.classList.remove('mm-nudge');
}

function maybeShowSwipeHint(loc) {
  if (cards.length < 2 || !cards.includes(loc)) return;
  try { if (localStorage.getItem(SWIPE_HINT_KEY)) return; } catch (e) { return; }
  try { localStorage.setItem(SWIPE_HINT_KEY, '1'); } catch (e) { /* ignore */ }
  const sheet = $('mmSheet');
  if (!swipeHintEl) {
    swipeHintEl = document.createElement('div');
    swipeHintEl.className = 'mm-swipe-hint';
    swipeHintEl.setAttribute('role', 'status');
    swipeHintEl.textContent = '‹ 左右滑可看下一台 ›';
    sheet.appendChild(swipeHintEl);
  }
  // 等 sheet 滑上來再出現，動作才看得到
  setTimeout(() => {
    if (!sheetLoc) return;
    swipeHintEl.classList.add('show');
    const summary = $('mmSheetSummary');
    if (summary) summary.classList.add('mm-nudge');
    swipeHintTimer = setTimeout(hideSwipeHint, 3200);
  }, 450);
}

function closeSheet(method, { silent = false, fromHistory = false } = {}) {
  if (!sheetLoc) return;
  hideSwipeHint();
  if (method && !silent) gtag('event', 'detail_panel_close', { method, device: getDeviceType() });
  sheetLoc = null;
  sheetExpanded = false;
  const sheet = $('mmSheet');
  sheet.classList.remove('open', 'expanded');
  sheet.setAttribute('aria-hidden', 'true');
  sheet.style.height = '';
  $('mapView').classList.remove('mm-sheet-open');
  if (historyPushed && !fromHistory) {
    historyPushed = false;
    try { history.back(); } catch (e) { /* ignore */ }
  }
  scrollToIndex(activeIdx, false);
}

function stepSheet(dir, method) {
  if (!sheetLoc) return;
  hideSwipeHint();
  const pos = cards.indexOf(sheetLoc);
  const next = pos + dir;
  if (pos < 0 || next < 0 || next >= cards.length) return;
  const nextGroup = cardGroups.get(cards[next].id);
  if (nextGroup) {
    // 下一張是「同地點多台」的卡：換成那個地點的輪播，詳情停在它的第一台
    enterVenue(nextGroup, { activeLoc: nextGroup[0] });
    openSheet(nextGroup[0]);
    gtag('event', 'map_sheet_step', { direction: dir > 0 ? 'next' : 'prev', method, device: getDeviceType() });
    return;
  }
  setActive(next, { pan: false });
  const body = $('mmSheetBody');
  sheetLoc = cards[next];
  body.innerHTML = sheetHtml(sheetLoc);
  if (sheetExpanded && !sheetHasMore()) sheetExpanded = false;
  body.scrollTop = 0;
  renderSheetDots();
  applySheetHeight();
  requestAnimationFrame(() => panLocIntoView(sheetLoc));
  gtag('event', 'map_sheet_step', { direction: dir > 0 ? 'next' : 'prev', method, device: getDeviceType() });
}

// 拉桿／摘要區的手勢：上下拉＝展開／收合（往下拉到底＝收回卡片），左右滑＝上一台／下一台
function initSheetGestures() {
  const sheet = $('mmSheet');
  // 圖片載入完（lazy 的圖要展開才會載）內容高度才確定：展開中就重算一次 sheet 高度
  $('mmSheetBody').addEventListener('load', (e) => {
    if (e.target.tagName === 'IMG' && sheetExpanded) applySheetHeight();
  }, true);
  sheet.addEventListener('touchstart', hideSwipeHint, { passive: true });
  sheet.addEventListener('click', hideSwipeHint);
  let sx = 0, sy = 0, startH = 0, tracking = false, axis = null;
  sheet.addEventListener('touchstart', (e) => {
    if (!sheetLoc) return;
    const onHandle = !!e.target.closest('.mm-sheet-handle');
    const body = $('mmSheetBody');
    // 內容捲動中（展開狀態、不在最上面）讓瀏覽器自己捲，不搶手勢
    if (!onHandle && sheetExpanded && body.scrollTop > 0) { tracking = false; return; }
    if (e.target.closest('.carousel, a, input')) { tracking = false; return; }
    tracking = true;
    axis = null;
    sx = e.touches[0].clientX;
    sy = e.touches[0].clientY;
    startH = sheet.getBoundingClientRect().height;
  }, { passive: true });

  sheet.addEventListener('touchmove', (e) => {
    if (!tracking) return;
    const dx = e.touches[0].clientX - sx;
    const dy = e.touches[0].clientY - sy;
    if (!axis) {
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
      axis = Math.abs(dx) > Math.abs(dy) * 1.2 ? 'x' : 'y';
      if (axis === 'y') sheet.style.transition = 'none';
    }
    if (axis === 'y') {
      // 展開狀態往上拉時讓內容自己捲
      if (sheetExpanded && dy < 0) return;
      const h = Math.min(Math.max(startH - dy, 80), expandedHeight());
      sheet.style.height = h + 'px';
    }
  }, { passive: true });

  sheet.addEventListener('touchend', (e) => {
    if (!tracking) return;
    tracking = false;
    sheet.style.transition = '';
    const dx = e.changedTouches[0].clientX - sx;
    const dy = e.changedTouches[0].clientY - sy;
    if (axis === 'x') {
      if (Math.abs(dx) > 60) stepSheet(dx < 0 ? 1 : -1, 'swipe');
      return;
    }
    if (axis !== 'y') return;
    if (dy < -40 && !sheetExpanded && sheetHasMore()) { setSheetExpanded(true); return; }
    if (dy > 40) {
      if (sheetExpanded) { setSheetExpanded(false); return; }
      closeSheet('swipe_down');
      return;
    }
    applySheetHeight(); // 拖不夠遠：彈回原本高度
  });
}

// ---------------------------------------------
// 定位按鈕（Leaflet control；桌機用 CSS 隱藏）
// ---------------------------------------------
const LOCATE_ICON_SVG = '<svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" height="22px" viewBox="0 -960 960 960" width="22px" fill="currentColor"><path d="M444-48v-60q-125-14-214.5-103.5T126-426H66v-72h60q14-125 103.5-214.5T444-816v-60h72v60q125 14 214.5 103.5T834-498h60v72h-60q-14 125-103.5 214.5T516-108v60h-72Zm36-131q109 0 185.5-76.5T742-441q0-109-76.5-185.5T480-703q-109 0-185.5 76.5T218-441q0 109 76.5 185.5T480-179Zm0-142q-50 0-85-35t-35-85q0-50 35-85t85-35q50 0 85 35t35 85q0 50-35 85t-85 35Z"/></svg>';

function addLocateControl() {
  const Locate = L.Control.extend({
    options: { position: 'topleft' },
    onAdd() {
      const div = L.DomUtil.create('div', 'leaflet-bar mm-locate-ctrl');
      const btn = L.DomUtil.create('a', 'mm-locate-btn', div);
      btn.href = '#';
      btn.setAttribute('role', 'button');
      btn.setAttribute('aria-label', '移到我的位置');
      btn.title = '移到我的位置';
      btn.innerHTML = LOCATE_ICON_SVG;
      L.DomEvent.disableClickPropagation(div);
      L.DomEvent.on(btn, 'click', (e) => { L.DomEvent.preventDefault(e); locateMe(btn, { trigger: 'button' }); });
      return div;
    },
  });
  new Locate().addTo(map);
}

function toast(msg) {
  const t = $('share-toast');
  if (!t) return;
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2400);
}

// 距離 chip 更新：不重排輪播、不移地圖，只把卡片／地點標頭重畫一次
function refreshDistanceLabels() {
  if (!cards.length) return;
  const idx = activeIdx;
  renderCards();
  renderVenueBar();
  scrollToIndex(Math.max(0, idx), false);
  setActive(Math.max(0, idx), { pan: false });
}

// trigger：'button'（右下定位鈕）／'prompt'（定位詢問小卡的「使用我的位置」）／'auto'（進地圖時權限已允許，見 maybeAutoLocate）
function locateMe(btn, { trigger = 'button' } = {}) {
  if (trigger !== 'auto') hideLocatePrompt(); // 不管是按小卡還是右下定位鈕，都不用再問了
  if (!navigator.geolocation) { if (trigger !== 'auto') toast('此裝置不支援定位功能'); return; }
  if (btn) btn.classList.add('loading');
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      if (btn) btn.classList.remove('loading');
      myCoords = { lat: pos.coords.latitude, lng: pos.coords.longitude };
      try { localStorage.removeItem('geo_permission_denied'); } catch (e) { /* ignore */ }
      const icon = L.divIcon({ className: 'mm-me-icon', html: '<div class="mm-me"></div>', iconSize: [18, 18], iconAnchor: [9, 9] });
      if (myMarker) myMarker.setLatLng([myCoords.lat, myCoords.lng]);
      else myMarker = L.marker([myCoords.lat, myCoords.lng], { icon, interactive: false, keyboard: false, zIndexOffset: -1000 }).addTo(map);
      gtag('event', 'map_locate', { result: 'granted', trigger, device: getDeviceType() });
      // 自動定位回來時，使用者已經在看別的地方：只補上藍點跟距離，不搶地圖
      if (trigger === 'auto' && (userInteracted || sheetLoc || mode === 'venue')) {
        refreshDistanceLabels();
        return;
      }
      if (sheetLoc) closeSheet(null, { silent: true });
      if (mode === 'venue') { mode = 'browse'; venueLocs = null; renderVenueBar(); }
      const z = Math.max(map.getZoom(), 14);
      const size = map.getSize();
      const visibleH = Math.max(size.y - bottomInset(), size.y * 0.3);
      const pt = map.project([myCoords.lat, myCoords.lng], z).add([0, size.y / 2 - visibleH / 2]);
      map.once('moveend', () => refreshCards({ keepActive: false }));
      markProgrammaticMove(1200);
      map.setView(map.unproject(pt, z), z, { animate: true });
    },
    (err) => {
      if (btn) btn.classList.remove('loading');
      const status = { 1: 'denied', 2: 'unavailable', 3: 'timeout' }[err.code] || 'unavailable';
      if (status === 'denied') { try { localStorage.setItem('geo_permission_denied', 'true'); } catch (e) { /* ignore */ } }
      gtag('event', 'map_locate', { result: status, trigger, device: getDeviceType() });
      if (trigger === 'auto') return; // 自動定位失敗不跳提示，維持原本畫面
      toast(status === 'denied' ? '無法取得您的位置，請至瀏覽器設定開啟定位權限' : status === 'timeout' ? '定位逾時，請稍後再試' : '目前無法取得位置');
    },
    { enableHighAccuracy: false, timeout: 8000, maximumAge: 60000 }
  );
}
