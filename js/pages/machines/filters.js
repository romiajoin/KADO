// =============================================
// filters.js — 首頁篩選條件（機台／作品／縣市）的狀態、選項與比對規則
// 選條件的畫面在搜尋面板裡（js/ui/search-panel.js，由 search.js 接上機台資料）；
// 這裡只管：選了什麼（filterState）、有哪些選項（buildFilterOptions）、
// 一台機台符不符合條件（matchLocation，main.js 的 applyFilters() 和面板的筆數共用）。
//
// filterState 是用 const 宣告的物件，這裡跟 main.js 之間只互相「改物件內的屬性」
// （filterState[key] = [...]），不是「重新指到別的物件」，所以可以直接 export/import，
// 不需要像 currentFiltered 那樣另外寫 setter。
// =============================================

import { TW_CITY_ORDER, matchesSearch } from '../../shared/utils.js';
import { aliasesOf } from '../../shared/work-aliases.js';

// =============================================
// 🔽 篩選設定（機台 / 作品 / 縣市）
// =============================================
export const FILTER_CONFIG = [
  { key: 'type', label: '機台', field: 'type', fixedOptions: ['抽卡機', '相卡機'] },
  {
    // key 沿用 'ip'（GA filter_type 等既有分析參數值不變），只改顯示文字，見「全站 filter 標籤更名」
    key: 'ip',
    label: '作品',
    field: 'character',
  },
  { key: 'city', label: '縣市', field: 'city' },
];
export const filterState = { type: [], city: [], ip: [] };
let filterOptionsData = {};

// =============================================
// 🔽 篩選選項資料（依 locations 動態算出，縣市/機台固定）
// =============================================
// 縣市固定順序（依指定排列，共用清單搬到 utils.js 的 TW_CITY_ORDER，events.js 也會用到）

export function buildFilterOptions(locations) {
  filterOptionsData = {};
  FILTER_CONFIG.forEach(cfg => {
    if (cfg.fixedOptions) {
      filterOptionsData[cfg.key] = cfg.fixedOptions;
      return;
    }
    if (cfg.key === 'city') {
      // 縣市順序固定；沒有機台的縣市，面板會自己略過
      filterOptionsData[cfg.key] = TW_CITY_ORDER.slice();
      return;
    }
    const uniq = [...new Set(locations.map(l => l[cfg.field]).filter(Boolean))];
    uniq.sort((a, b) => a.localeCompare(b, 'zh-Hant'));
    filterOptionsData[cfg.key] = uniq;
  });
}

export function isMobileFilterLayout() {
  return window.matchMedia('(max-width: 991px)').matches;
}

// 目前這一類的全部選項（資料載入後才有）
export const filterOptions = (key) => filterOptionsData[key] || [];

// =============================================
// 🔽 一台機台符不符合目前的條件
// =============================================
// skip：不套用這一類（算每個選項有幾筆、「拿掉這個條件會有幾筆」時用）
export function matchLocation(loc, { skip, keyword }) {
  return FILTER_CONFIG.every((cfg) => {
    const selected = filterState[cfg.key];
    return cfg.key === skip || selected.length === 0 || selected.includes(loc[cfg.field]);
  }) && matchKeyword(loc, keyword);
}
// 只看搜尋字，不管篩選
export const matchKeyword = (loc, keyword) => matchesSearch(keyword, [loc.name, loc.addr, loc.city, loc.venue, loc.type, loc.character, loc.edition, ...aliasesOf(loc.character.split('、').map((s) => s.trim()))]);
