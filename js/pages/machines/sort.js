// =============================================
// sort.js — 首頁排序 UI 串接：把共用的 sort-widget.js 掛到 app.html 的 DOM 上。
// UI 渲染／開合／定位權限流程都搬去 sort-widget.js 了，這裡只留首頁專屬的部分：
// 排序選項清單（SORT_OPTIONS）、sortState／userCoords（grid.js 讀這兩個算排序，
// import 進來的變數是唯讀的，只能在這個宣告的模組裡重新賦值，理由見 CLAUDE.md
// 「跨檔案依賴要注意」）、跟 main.js 的 currentFiltered／grid.js／map.js 串接、
// 選完排序後要做的事（重新排序＋渲染 grid／map＋捲回頂部）、以及跟搜尋面板
// 互相關閉的串接。
// =============================================

import { renderGrid, sortLocations } from '../../ui/grid.js';
import { closeSearchPanel } from './search.js';
import { currentFiltered, setCurrentFiltered } from '../../core/main.js';
import { map, renderMapLocations } from '../../ui/map.js';
import { createSortWidget } from '../../ui/sort-widget.js';
import { returnState } from './return-state.js';

// =============================================
// 🔽 排序設定（結束日期 / 距離）
// =============================================
// v35.1：拿掉 end_date_desc（結束日：遠到近），新增 start_date_asc（開始日：近到遠）；
// 理由跟排序規則見 CLAUDE.md「排序系統」v35.1 條目——end_date_desc 排出來的「最遠結束日優先」
// 沒有明確使用情境，且有「尚未開始的機台可能被誤判排最前面」的邏輯漏洞，一併拿掉不修
// 名稱直接寫會看到什麼：「最新開始」＝已開始的由新到舊，再來才是還沒開始的。不提供距離遠到近（沒有使用情境）
const SORT_OPTIONS = [
  { key: 'end_date_asc', text: '快結束' },
  { key: 'start_date_asc', text: '最新開始' },
  { key: 'distance_asc', text: '離我最近', isDistance: true },
];

// 預設「快結束」；從地點頁按上一頁回來時沿用原本的排序（距離排序要重新定位，不沿用）
const initialKey = SORT_OPTIONS.find((o) => o.key === returnState?.sort && !o.isDistance)?.key || 'end_date_asc';
export let sortState = initialKey;
export let userCoords = null; // { lat, lng }，成功定位後才有值

// =============================================
// 🔽 掛上共用的排序元件
// =============================================
const widget = createSortWidget({
  options: SORT_OPTIONS,
  initialKey,
  sheetOverlayId: 'sortSheetOverlay',
  sheetHintId: 'sortSheetHint',
  sheetOptionsId: 'sortSheetOptions',
  sheetCloseId: 'sortSheetClose',
  gaPrefix: 'sort',
  // 打開排序時關掉搜尋面板；反過來（打開搜尋面板時關排序）在 search.js 的 onOpen
  onTogglePanel: () => closeSearchPanel(),
  onChange: (key, coords) => {
    sortState = key;
    userCoords = coords;
    setCurrentFiltered(sortLocations(currentFiltered));
    renderGrid(currentFiltered);
    if (map) renderMapLocations(currentFiltered);

    // 排序＝重新給名次，捲動位置停在原地會對不上新的順序，兩種模式／裝置都直接捲回最上面
    const gridViewEl = document.getElementById('gridView');
    if (gridViewEl) gridViewEl.scrollTop = 0;
    const mapScrollWrapper = document.querySelector('.map-scroll-wrapper');
    if (mapScrollWrapper) mapScrollWrapper.scrollTop = 0;
  },
});

export function renderSortControl(bar) {
  bar.querySelector('.sort-group')?.remove(); // 背景刷新會再畫一次
  widget.render(bar);
}

export function closeDesktopSortPanel(method) {
  widget.closeDesktopPanel(method);
}

export function closeMobileSortSheet(method) {
  widget.closeMobileSheet(method);
}
