// 零依賴共用工具：裝置判斷／縣市清單／倒數 badge／圖片網址轉換／距離計算。
// 搬到這裡是為了讓 events.js 也能直接 import，不用拖進 main.js/filters.js/grid.js
// 那條鏈（那些模組的初始化預期 app.html 才有的 DOM），詳見 CLAUDE.md「共用工具搬遷到 utils.js」
export const TW_CITY_ORDER = [
  '臺北市', '新北市', '基隆市', '桃園市',
  '新竹市', '臺中市', '嘉義市', '臺南市',
  '高雄市', '新竹縣', '宜蘭縣', '苗栗縣',
  '彰化縣', '雲林縣', '南投縣', '嘉義縣',
  '屏東縣', '花蓮縣', '臺東縣', '澎湖縣',
  '金門縣', '連江縣',
];

// 搜尋比對用：忽略大小寫與全半形，「臺」「台」視為同一個字
function normalizeSearchText(text) {
  return String(text || '').normalize('NFKC').toLowerCase().replace(/臺/g, '台');
}

// 空格分隔的多個關鍵字要全部命中（AND），每個關鍵字可以落在不同欄位
// wordStart：英文要從單字開頭比對（打 l 不會找到 Accel World），搜尋建議用；中文不受影響
export function matchesSearch(keyword, fields, { wordStart = false } = {}) {
  const terms = normalizeSearchText(keyword).split(/\s+/).filter(Boolean);
  if (terms.length === 0) return true;
  const values = fields.map(normalizeSearchText);
  const has = (value, term) => {
    if (!wordStart || !/^[a-z]/.test(term)) return value.includes(term);
    for (let i = value.indexOf(term); i !== -1; i = value.indexOf(term, i + 1)) {
      if (!/[a-z]/.test(value[i - 1] || '')) return true;
    }
    return false;
  };
  return terms.every((term) => values.some((value) => has(value, term)));
}

export function isStandaloneMode() {
  return window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
}

// GA 用的裝置判斷：用輸入裝置類型（觸控 vs 滑鼠），不受視窗寬度縮放影響，
// 跟排版用的 isMobileFilterLayout() 分開（那個留在 main.js，跟篩選 UI 邏輯放一起）。
export function getDeviceType() {
  const base = window.matchMedia('(pointer: coarse)').matches ? 'mobile' : 'desktop';
  return isStandaloneMode() ? `${base}_pwa` : base;
}

// 期限倒數 badge：locations 的 limited／events 的 period 共用同一套格式判斷

const URGENT_DAYS = 3; // 幾天內才顯示 badge，之後要調就改這裡

export function getEndDate(limited) {
  if (!limited) return null; // null 代表無期限（常態機）
  const p = limited.split('～');
  return new Date(p[p.length - 1].trim().replace(/\//g, '-'));
}

// v35.1 新增：開始日排序用，取「～」前半段當開始日；行為/格式假設跟 getEndDate() 完全對稱
export function getStartDate(limited) {
  if (!limited) return null; // null 代表無期限（常態機）
  const p = limited.split('～');
  return new Date(p[0].trim().replace(/\//g, '-'));
}

export function getEndingBadge(limited) {
  const end = getEndDate(limited);
  if (!end) return null;                       // 常態機、無結束日 → 不顯示
  const now = new Date();
  const endD = new Date(end.getFullYear(), end.getMonth(), end.getDate());
  const nowD = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diffDays = Math.round((endD - nowD) / 86400000); // 只比日期，不看時分
  if (diffDays < 0) return null;               // 已結束
  if (diffDays >= URGENT_DAYS) return null;     // 超過 3 天不顯示
  const remaining = diffDays + 1;              // 今天結束 = 剩 1 天
  return remaining === 1 ? '最後一天' : `倒數 ${remaining} 天`;
}

// 抽卡機／相卡機 type-badge：圖示 SVG 跟顏色 class 判斷，grid.js／main.js／map.js／events.js
// 都要用到同一組「抽卡機／相卡機」徽章圖示，原本各檔案各自複製一份逐字元相同的 inline SVG
// 字串（至少 5-6 處），改用這裡共用一份，以後要換圖示/調整只要改一個地方。
// 這裡只共用「圖示」跟「顏色 class」這兩個最容易對不齊的部分，外層要包 div 還是 span、
// 要不要顯示文字標籤，各呼叫端情境不同（例如緊湊版徽章只顯示圖示不顯示文字），維持各自組裝。
// 圖示來源（Material Symbols，FILL1）：
// '相卡機' -> photo_camera_16dp_000000_FILL1_wght400_GRAD0_opsz20.svg
// '抽卡機' -> playing_cards_16dp_000000_FILL1_wght400_GRAD0_opsz20.svg
// （原始 fill="#000000" 已比照專案 Icon 系統慣例改成 fill="currentColor"）
export const MACHINE_TYPE_BADGE_ICON = {
  '相卡機': '<svg xmlns="http://www.w3.org/2000/svg" height="16px" viewBox="0 -960 960 960" width="16px" fill="currentColor"><path d="M480-264q72 0 120-49t48-119q0-69-48-118.5T480-600q-72 0-120 49.5T312-432q0 70 48 119t120 49Zm0-72q-42 0-69-27t-27-68q0-40 27-68.5t69-28.5q42 0 69 28.5t27 68.5q0 41-27 68t-69 27ZM168-144q-29 0-50.5-21.5T96-216v-432q0-29 21.5-50.5T168-720h120l50-67q11-14 26-21.5t32-7.5h168q17 0 32 7.5t26 21.5l50 67h120q30 0 51 21.5t21 50.5v432q0 29-21 50.5T792-144H168Z"/></svg>',
  '抽卡機': '<svg xmlns="http://www.w3.org/2000/svg" height="16px" viewBox="0 -960 960 960" width="16px" fill="currentColor"><path d="m612-404 31-107q3-11-1-22t-14-18l-93-63q-8-5-16.5-2T508-604l-31 107q-3 11 .5 22t13.5 18l93 63q8 5 17 2t11-12ZM168-222l-30-15q-28-13-38-40t3-55l65-140v250Zm148 78q-31 0-53.5-20.5T240-216v-288l134 360h-58Zm206-4q-31 11-56-1t-36-43L259-660q-11-31 .5-56.5T302-753l294-107q31-11 56 .5t36 42.5l172 472q11 31-.5 56T817-253L522-148Z"/></svg>',
};

export function machineTypeClass(type) {
  return type === '相卡機' ? 'photocard' : 'gacha';
}

// 卡片「詳情」展開按鈕圖示：grid.js（首頁列表卡片）／events.js（拼貼列表卡片）原本
// 各自複製一份逐字元相同的 inline SVG 字串，改共用這裡一份。
// 圖示來源：expand_content_20dp_000000_FILL1_wght400_GRAD0_opsz20.svg
// （原始 fill="#000000" 已比照專案 Icon 系統慣例改成 fill="currentColor"，尺寸縮小為 16px）
export const BTN_EXPAND_ICON_SVG = '<svg xmlns="http://www.w3.org/2000/svg" height="16px" viewBox="0 -960 960 960" width="16px" fill="currentColor"><path d="M312-312h132q15.3 0 25.65 10.29Q480-291.42 480-276.21t-10.35 25.71Q459.3-240 444-240H276q-15.3 0-25.65-10.35Q240-260.7 240-276v-168q0-15.3 10.29-25.65Q260.58-480 275.79-480t25.71 10.35Q312-459.3 312-444v132Zm336-336H516q-15.3 0-25.65-10.29Q480-668.58 480-683.79t10.35-25.71Q500.7-720 516-720h168q15.3 0 25.65 10.35Q720-699.3 720-684v168q0 15.3-10.29 25.65Q699.42-480 684.21-480t-25.71-10.35Q648-500.7 648-516v-132Z"/></svg>';

// 分享按鈕圖示：place-page.js（機台地點頁）／map.js（地圖詳情面板）／events.js（活動詳情 Modal）
// 原本各自複製一份逐字元相同的 inline SVG 字串，改共用這裡一份。
// 圖示來源：share_20dp_000000_FILL0_wght400_GRAD0_opsz20.svg
// （原始 fill="#000000" 已比照專案 Icon 系統慣例改成 fill="currentColor"，尺寸縮小為 16px）
export const SHARE_BTN_ICON_SVG = '<svg xmlns="http://www.w3.org/2000/svg" height="16px" viewBox="0 -960 960 960" width="16px" fill="currentColor"><path d="M648-96q-50 0-85-35t-35-85q0-9 4-29L295-390q-16 14-36.05 22-20.04 8-42.95 8-50 0-85-35t-35-85q0-50 35-85t85-35q23 0 43 8t36 22l237-145q-2-7-3-13.81-1-6.81-1-15.19 0-50 35-85t85-35q50 0 85 35t35 85q0 50-35 85t-85 35q-23 0-43-8t-36-22L332-509q2 7 3 13.81 1 6.81 1 15.19 0 8.38-1 15.19-1 6.81-3 13.81l237 145q16-14 36.05-22 20.04-8 42.95-8 50 0 85 35t35 85q0 50-35 85t-85 35Zm0-72q20.4 0 34.2-13.8Q696-195.6 696-216q0-20.4-13.8-34.2Q668.4-264 648-264q-20.4 0-34.2 13.8Q600-236.4 600-216q0 20.4 13.8 34.2Q627.6-168 648-168ZM216-432q20.4 0 34.2-14 13.8-14 13.8-34t-13.8-34q-13.8-14-34.2-14-20.4 0-34.2 14-13.8 14-13.8 34t13.8 34q13.8 14 34.2 14Zm466-277.8q14-13.8 14-34.2 0-20.4-13.8-34.2Q668.4-792 648-792q-20.4 0-34.2 13.8Q600-764.4 600-744q0 20.4 14 34.2 14 13.8 34 13.8t34-13.8ZM648-216ZM216-480Zm432-264Z"/></svg>';

// 輪播圖 prev/next 按鈕圖示：main.js／map.js／grid.js／events.js 四處共用同一顆
// chevron_backward icon，next 方向不另外準備反向 icon，靠 CSS scaleX(-1) 鏡射
// （比照「相關機台」卡片列箭頭按鈕同一套慣例，只是那邊反過來是用 forward 鏡射出 prev）。
// 圖示來源：chevron_backward_20dp_000000_FILL0_wght400_GRAD0_opsz20.svg
// （原始 fill="#000000" 已比照專案 Icon 系統慣例改成 fill="currentColor"，尺寸縮小為 14px）
export const CAROUSEL_CHEVRON_ICON_SVG = '<svg class="carousel-chevron" xmlns="http://www.w3.org/2000/svg" height="14px" viewBox="0 -960 960 960" width="14px" fill="currentColor"><path d="m438-480 164 164q11 11 11 25.5T602-265q-11 11-25.5 11T551-265L361-455q-5-5-7.5-11.5T351-480q0-7 2.5-13.5T361-505l190-190q11-11 25.5-11t25.5 11q11 11 11 25.5T602-644L438-480Z"/></svg>';

// Google Maps 按鈕圖示：桌機、手機地圖的機台詳情共用
export const GMAPS_PIN_SVG = '<svg xmlns="http://www.w3.org/2000/svg" height="20px" viewBox="0 -960 960 960" width="20px" fill="currentColor"><path d="M480-191q119-107 179.5-197T720-549q0-105-68.5-174T480-792q-103 0-171.5 69T240-549q0 71 60.5 161T480-191Zm-24.5 67.5Q444-128 433-137q-40-35-86.5-82T260-320q-40-54-66-112.5T168-549q0-134 89-224.5T480-864q133 0 222.5 90.5T792-549q0 58-26.5 117t-66 113q-39.5 54-86 100.5T527-137q-11 9-22.5 13.5T480-119q-13 0-24.5-4.5ZM480-552Zm0 164q62-56 88-81t41-44q14-17 20.5-35.5T636-587q0-35-25.5-60.5T550-673q-21 0-40 9t-30 23q-12-14-30.5-23t-39.5-9q-35 0-60.5 25.5T324-587q0 19 6.5 36t20.5 36q16 21 44 48.5t85 78.5Z"/></svg>';

// 詳情的資訊表格（樣式見 style.css 的 .info-list，跟活動頁 api/event.js 的 infoRow() 同一種結構）。
// rows：[標籤, 內容 HTML]，沒有內容的列不輸出；標籤最長 4 個字
export function infoListHtml(rows) {
  const html = rows.filter(([, value]) => value).map(([label, value]) => `<div class="info-row"><dt>${label}</dt><dd>${value}</dd></div>`).join('');
  return html ? `<dl class="info-list">${html}</dl>` : '';
}

// Google Maps 連結用的地址：試算表的地址多半已經從縣市開頭，有就不再加，避免變成「臺北市臺北市…」；沒有地址時用座標
export function mapsQuery({ city = '', addr = '', lat, lng }) {
  if (!addr) return `${lat},${lng}`;
  const same = (s) => s.replace(/台/g, '臺');
  return same(addr).startsWith(same(city)) ? addr : city + addr;
}

// 同一個地點「目前有幾部作品」：試算表一列是這家店的某部作品，不等於一台機器，所以算作品不算台數。都沒填作品時退回筆數
export function worksCountText(locs) {
  const works = new Set(locs.flatMap((l) => (l.character || '').split('、').map((s) => s.trim()).filter(Boolean)));
  return works.size ? `${works.size} 部作品` : `${locs.length} 筆`;
}

// 同名稱＋同期間限定＋同場地的機台併成一張卡（例：同一個聖誕城裡 6 個作品）。
// 常態機（沒有期間限定）也併：名稱＋場地相同、且都沒有期間限定。沒填場地時改用城市＋地址比對；組別出現的位置以第一台為準，所以不影響排序結果。
// 一張卡片對應一個地點頁（/places/…），分組規則跟 api/_lib/places.js 的 buildPlaces() 要一致。
export function groupLocations(list) {
  const out = [];
  const map = new Map();
  list.forEach((loc) => {
    // 地點依據：有填場地就用場地；沒填場地時改用城市＋地址（去掉空白後比對）。沒有場地也沒有地址就不合併
    const place = loc.venue
      ? 'v:' + loc.venue
      : loc.addr ? 'a:' + (loc.city || '') + (loc.addr || '').replace(/\s+/g, '') : '';
    if (!place) { out.push({ loc, group: null }); return; }
    const key = [loc.name, loc.limited || '', place].join('||');
    const hit = map.get(key);
    if (hit) { hit.group.push(loc); return; }
    const item = { loc, group: [loc] };
    map.set(key, item);
    out.push(item);
  });
  out.forEach((it) => { if (it.group && it.group.length < 2) it.group = null; });
  return out;
}

// 「50/2」→「50 元 / 2 張」，規則同 api/place.js 的 formatPerDraw()
export function formatPerDraw(text) {
  if (!text) return '';
  return /^\d+$/.test(text) ? `${text} 元` : text.replace(/(\d+)\s*\/\s*(\d+)/g, '$1 元 / $2 張');
}

// 關閉按鈕圖示：map.js（地圖詳情面板／cluster popup 關閉鈕）共用這一份；
// 其餘關閉鈕（.grid-modal-close／.filter-sheet-close／.changelog-close／
// .day-events-close）是寫死在 app.html／events-app.html 裡的靜態標記，
// 沒辦法 import JS 常數，改成把同一段 path 字串直接貼進 HTML（比照
// .events-nav-group 月曆導航按鈕的既有慣例）。全站關閉鈕統一改用這顆
// Material Symbols close icon，取代原本各自不一致的 unicode "✕" 字元跟
// 另一款 stroke 風格的 X SVG（24x24 viewBox，兩條 path 畫出叉叉）。
// 圖示來源：close_20dp_000000_FILL1_wght400_GRAD0_opsz20.svg
// （原始 fill="#000000" 已比照專案 Icon 系統慣例改成 fill="currentColor"）
export const CLOSE_BTN_ICON_SVG = '<svg xmlns="http://www.w3.org/2000/svg" height="20px" viewBox="0 -960 960 960" width="20px" fill="currentColor"><path d="M480-429 316-265q-11 11-25 10.5T266-266q-11-11-11-25.5t11-25.5l163-163-164-164q-11-11-10.5-25.5T266-695q11-11 25.5-11t25.5 11l163 164 164-164q11-11 25.5-11t25.5 11q11 11 11 25.5T695-644L531-480l164 164q11 11 11 25t-11 25q-11 11-25.5 11T644-266L480-429Z"/></svg>';

// 圖片網址轉換：locations／events 兩份資料都會用到

// ---- 外站圖片縮圖代理（wsrv.nl）----
// Sheet 裡有不少圖是直接貼外站原圖（常常 1～2 MB、數千像素寬），卡片上只顯示約 335px，
// 這裡統一包一層 wsrv.nl 縮成 800 寬的 WebP（實測約 16～120 KB）。Sheet 本身存的仍是原網址，不用動。
// 一鍵關閉：把 IMAGE_PROXY 改成 null，全部回到原圖直連。
// 圖片載入失敗（代理掛掉、被擋、超額）時，下面的全域 error 監聽會自動退回原圖，不會破圖。
const IMAGE_PROXY = 'https://wsrv.nl/';
const IMAGE_PROXY_HOSTS = ['wsrv.nl', 'images.weserv.nl'];
// 不經代理的網域：
// - res.cloudinary.com：已有自己的縮圖轉換（見下方）
// - drive.google.com：已用 thumbnail?sz=w800
// - cdn.sounova.com：被 wsrv.nl 的政策封鎖（回 400 "Domain or TLD blocked by policy"），圖本身也已是 webp
const IMAGE_PROXY_SKIP_HOSTS = ['res.cloudinary.com', 'drive.google.com', 'cdn.sounova.com'];

// 如果有人把「已經被 wsrv.nl 包過的網址」整串貼進 Sheet（例如從網頁上右鍵複製圖片網址），
// 先還原成原始網址再處理，避免資料被綁死在這個代理上。
function unwrapImageProxyUrl(url) {
  try {
    const u = new URL(url);
    if (IMAGE_PROXY_HOSTS.includes(u.hostname)) {
      const inner = u.searchParams.get('url');
      if (inner) return /^https?:\/\//i.test(inner) ? inner : `https://${inner}`;
    }
  } catch (_) { /* 不是合法網址就原樣處理 */ }
  return url;
}

function proxyImageUrl(url, width = 800) {
  if (!IMAGE_PROXY || !/^https?:\/\//i.test(url)) return url;
  if (/\.gif(\?|#|$)/i.test(url)) return url; // 代理預設只輸出第一格，會讓動圖變靜態
  try {
    const host = new URL(url).hostname;
    if (IMAGE_PROXY_SKIP_HOSTS.includes(host) || IMAGE_PROXY_HOSTS.includes(host)) return url;
  } catch (_) { return url; }
  return `${IMAGE_PROXY}?url=${encodeURIComponent(url)}&w=${width}&we&output=webp&q=75`;
}

// 代理圖載入失敗就退回原圖（只退一次）。error 事件不會冒泡，所以用 capture 階段掛在 document 上，
// 這樣不用改各處 <img> 的寫法。
if (typeof document !== 'undefined' && IMAGE_PROXY) {
  document.addEventListener('error', (e) => {
    const img = e.target;
    if (!img || img.tagName !== 'IMG' || img.dataset.proxyFallback) return;
    if (!img.src.startsWith(IMAGE_PROXY)) return;
    const orig = unwrapImageProxyUrl(img.src);
    if (orig && orig !== img.src) {
      img.dataset.proxyFallback = '1';
      img.src = orig;
    }
  }, true);
}

// width：輸出圖寬（px）。預設 800 給詳情 Modal／燈箱用；列表卡片縮圖請傳較小的值（例如 480），
// 卡片實際只顯示約 335px 寬，一律抓 800 會多下載好幾 MB（Lighthouse「提升圖片傳送效能」）。
// Cloudinary 加 c_limit：只縮小、不放大，原圖比 width 小時維持原尺寸。
export function driveUrlToImage(url, width = 800) {
  if (!url) return '';
  url = unwrapImageProxyUrl(url);
  const match = url.match(/\/d\/([a-zA-Z0-9_-]+)/);
  if (match) return `https://drive.google.com/thumbnail?id=${match[1]}&sz=w${width}`;
  if (url.includes('res.cloudinary.com')) {
    return url.replace('/upload/', `/upload/c_limit,w_${width},q_auto,f_auto/`);
  }
  return proxyImageUrl(url, width);
}

// 這次造訪是怎麼來的，給「網址帶狀態被打開」類的 GA 事件當 entry 參數：
// share＝分享連結（帶 utm_source=share）／internal＝站內點過來、上一頁或重新整理／other＝其他（搜尋引擎、書籤、別人複製網址列）。
// 載入時就先算好，因為網址列之後會被搜尋、篩選改寫
export const VISIT_ENTRY = (() => {
  const nav = performance.getEntriesByType('navigation')[0];
  if (nav && nav.type !== 'navigate') return 'internal';
  if (new URLSearchParams(location.search).get('utm_source') === 'share') return 'share';
  return document.referrer.startsWith(`${location.origin}/`) ? 'internal' : 'other';
})();

// 分享出去的網址加上來源標記（utm），GA 的流量來源才看得出有多少人是從分享點進來的。
// medium：從哪裡按的分享。要插在 # 前面，否則會變成錨點的一部分
export function withShareUtm(url, medium) {
  const [base, hash] = url.split('#');
  return `${base}${base.includes('?') ? '&' : '?'}utm_source=share&utm_medium=${medium}${hash ? `#${hash}` : ''}`;
}

// 「最後更新」時間戳處理：main.js（機台頁）／events-header.js（活動頁）都要拿機台分頁 R 欄
// 跟活動分頁 P 欄兩個原始字串比較哪個較新、組出顯示文字，原本兩邊各自複製一份完全一樣的
// 邏輯，這裡搬過來共用一份，理由跟上面其他工具函式一致：純字串/日期運算、不摸 DOM，
// 適合放進 utils.js，不受「events.js 不能 import main.js 那條鏈」的限制。詳見 CLAUDE.md
// 「最後更新元素」v32.1 條目。

// Google Sheet 儲存格原始格式是 12 小時制（例如「2026/7/14 下午8:33:00」），轉成 24 小時制
// 顯示，順便拿掉秒數。格式跟預期不符（例如 Sheet 那格被手動改成別的格式）就直接回傳原字串，
// 不讓整個「最後更新」消失。
export function to24Hour(raw) {
  const match = raw.match(/^(\d{4}\/\d{1,2}\/\d{1,2})\s*(上午|下午)\s*(\d{1,2}):(\d{2})(?::\d{2})?$/);
  if (!match) return raw;
  const [, datePart, ampm, hStr, mStr] = match;
  let h = parseInt(hStr, 10);
  if (ampm === '下午' && h !== 12) h += 12;
  if (ampm === '上午' && h === 12) h = 0;
  return `${datePart} ${String(h).padStart(2, '0')}:${mStr}`;
}

// 同一格原始字串轉成可比較的 Date，供「機台分頁 R 欄」跟「活動分頁 P 欄」兩個最後更新時間比大小用；
// 格式跟預期不符就回傳 null，呼叫端會 fallback 成只信任機台分頁那欄。
export function parseUpdateDate(raw) {
  const match = (raw || '').match(/^(\d{4})\/(\d{1,2})\/(\d{1,2})\s*(上午|下午)\s*(\d{1,2}):(\d{2})(?::(\d{2}))?$/);
  if (!match) return null;
  const [, yStr, mStr, dStr, ampm, hStr, minStr, sStr] = match;
  let h = parseInt(hStr, 10);
  if (ampm === '下午' && h !== 12) h += 12;
  if (ampm === '上午' && h === 12) h = 0;
  return new Date(parseInt(yStr, 10), parseInt(mStr, 10) - 1, parseInt(dStr, 10), h, parseInt(minStr, 10), sStr ? parseInt(sStr, 10) : 0);
}

// 比較機台分頁／活動分頁兩欄原始字串，回傳格式化好的「最後更新」顯示文字。
// eventsRaw 可為空字串（活動分頁 fetch 失敗或抓不到值時），視為「沒有活動分頁時間可比」，
// 安全退回只信任機台分頁那欄——跟兩邊改動前各自的行為一致。
export function buildLastUpdatedText(machineRaw, eventsRaw) {
  const machineDate = parseUpdateDate(machineRaw);
  const eventsDate = parseUpdateDate(eventsRaw);
  let lastUpdated = machineRaw;
  if (machineDate && eventsDate) {
    if (eventsDate > machineDate) lastUpdated = eventsRaw;
  } else if (!machineDate && eventsDate) {
    lastUpdated = eventsRaw;
  }
  return lastUpdated ? '最後更新：' + to24Hour(lastUpdated) : '社群共建 · 持續更新';
}

// 把「最後更新」文字寫進元素。桌機側欄的 #lastUpdated 拆成「最後更新／日期／時間」三段（各自一行、置中，
// 冒號只在 CSS 沒隱藏時才看得到——見 style.css「主導覽」）；其他元素（手機列表上方那行）維持原本單行純文字。
export function renderLastUpdated(el, text) {
  const prefix = '最後更新：';
  if (el.id !== 'lastUpdated' || !text.startsWith(prefix)) { el.textContent = text; return; }
  const [date, ...time] = text.slice(prefix.length).split(' ');
  el.replaceChildren();
  [['lu-label', '最後更新'], ['lu-colon', '：'], ['lu-date', date], ['lu-time', time.join(' ')]].forEach(([cls, t]) => {
    if (!t) return;
    const span = document.createElement('span');
    span.className = cls;
    span.textContent = t;
    el.append(span);
  });
}

// Lightbox（圖片放大)核心開關邏輯：main.js（機台頁）／events.js（活動頁）原本各自
// 複製一份幾乎一樣的「設定 img src、toggle overlay 的 show class」邏輯，搬來這裡共用。
// 只抽出純 DOM 開關這一段，呼叫端（GA 事件、window 掛載給 inline onclick 用等）刻意留在
// 各自檔案裡，因為那些跟兩頁不同的綁定慣例綁在一起，不適合一起搬，見 CLAUDE.md「Lightbox」。
export function createLightbox(overlayId, imgId) {
  const overlay = document.getElementById(overlayId);
  const img = document.getElementById(imgId);
  function open(src) {
    img.src = src;
    overlay.classList.add('show');
  }
  function close() {
    overlay.classList.remove('show');
  }
  return { open, close };
}

// 兩點距離（Haversine 公式，公里）：首頁距離排序／events.js 拼貼距離排序共用；台灣範圍不需要橢球模型

export function haversineKm(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) ** 2
    + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

// 距離文字：不到 1 公里寫公尺，10 公里以上不寫小數（列表的「離我最近」和手機地圖的卡片共用）
export function formatKm(km) {
  return km < 1 ? `${Math.round(km * 1000)} m` : `${km < 10 ? km.toFixed(1) : Math.round(km)} km`;
}

// =============================================
// 📣 機台狀態回報（「這台還在／不在了」按鈕，地點頁／地圖詳情共用）
// 一鍵送出、刻意不做表單——痛點是「懶得填表單」，多一步都會流失。
// 本機用 localStorage 記「這台機台最近回報過」防止同一瀏覽器短時間內重複回報；
// 資料實際寫進 Cloudflare Worker 的 KV（跟 visitor-counter 共用同一支 worker，見
// scripts/worker.js 的 /report 路徑），Worker 收到後同步發 Discord 通知。
// 回報清單暫時不做管理頁面／寫進 Sheet，先看 Discord 通知就好，量大了再評估要不要升級。
// =============================================
export const MACHINE_REPORT_API_URL = 'https://visitor-counter.gillsponge-601.workers.dev/report';
export const MACHINE_REPORT_DEDUPE_DAYS = 3; // 同一瀏覽器對同一台機台，這幾天內只能回報一次（不分「還在」／「不在了」）
// 跟 app.html 首頁／活動頁 .report-link 同一份回報表單網址，各自獨立宣告（app.html 是 inline href，
// 這裡是動態產生的 HTML 字串，沒有共用的地方可以 import，故意重複一份，改的話兩邊要一起改）
const MACHINE_REPORT_FORM_URL = 'https://docs.google.com/forms/d/e/1FAIpQLSefuFSIqJ3qbJ245-snAD5MR6xHYHhkzzGGtpNXBvUVyZoZWQ/viewform?usp=dialog';

function machineReportStorageKey(machineId) {
  return `machineReport:${machineId}`;
}

// 讀本機「這台機台最近有沒有回報過」的狀態；超過防重複窗口就當作沒有（順便清掉過期紀錄）。
// localStorage 不可用時（無痕模式等）一律當作沒回報過，不因此擋住按鈕。
export function getMachineReportState(machineId) {
  try {
    const raw = localStorage.getItem(machineReportStorageKey(machineId));
    if (!raw) return null;
    const state = JSON.parse(raw);
    const ageMs = Date.now() - state.at;
    if (ageMs > MACHINE_REPORT_DEDUPE_DAYS * 24 * 60 * 60 * 1000) {
      localStorage.removeItem(machineReportStorageKey(machineId));
      return null;
    }
    return state; // { type: 'gone' | 'still', at: timestamp }
  } catch (e) {
    return null;
  }
}

function setMachineReportState(machineId, type) {
  try {
    localStorage.setItem(machineReportStorageKey(machineId), JSON.stringify({ type, at: Date.now() }));
  } catch (e) {
    // 存不進去就算了，不影響這次回報本身有沒有送出
  }
}

// 已回報過的狀態文字：main.js 的委派 click handler 收到回報後，也用這個把按鈕組換成同樣的文字。
// 固定附上「回報表單」連結——一鍵回報只能傳「還在／不在」這個二元訊號，使用者如果有更詳細的
// 資訊想講（例如機台位置搬了、營業時間變了），這裡順手給個管道，不用另外去首頁找連結。
export function machineReportedText(type) {
  const base = type === 'gone' ? '已回報「不在了」，謝謝提醒！' : '已回報「還在」，謝謝確認！';
  return `${base}如有更多資訊，歡迎填<a href="${MACHINE_REPORT_FORM_URL}" target="_blank" rel="noopener" class="popup-report-link" data-report-form-link data-source="machine_report_confirmation">回報表單</a>`;
}

// 判斷「系列」欄位（loc.edition）是不是只填了單一個值——多值分隔符比照 scripts/worker.js
// pickShareImage() 既有的「,」／「、」慣例（P 欄分享圖用同一套分隔規則）。只有單一系列的機台
// 才顯示回報按鈕：Gill 判斷「掛多個系列／沒填系列」的機台歸屬不夠明確，回報時容易搞不清楚
// 「不在了」指的是整台機器還是其中一個系列的活動已經結束，先只開放在單一系列的機台上。
function hasSingleEdition(loc) {
  const parts = (loc.edition || '').split(/[,、]/).map(s => s.trim()).filter(Boolean);
  return parts.length <= 1; // 沒填（0 個）視為單一／不限定，一樣顯示；只有填了 2 個以上才隱藏
}

// 地點頁（place-page.js）／地圖詳情（map.js、map-mobile.js）共用：
// 回傳 .popup-actions 下方那排回報按鈕的 HTML。系列欄位填了 2 個以上（多系列聯名）才完全不顯示
// （見上方 hasSingleEdition() 註解，沒填欄位一樣顯示）；已經在防重複窗口內回報過的話，顯示已回報
// 文字，不重複顯示按鈕（避免看起來像可以一直點）。
export function machineReportButtonsHtml(loc, source) {
  if (!hasSingleEdition(loc)) return '';
  const existing = getMachineReportState(loc.id);
  if (existing) {
    return `<div class="popup-report-group popup-report-done">${machineReportedText(existing.type)}</div>`;
  }
  // permId／venue／type／作品／系列 一起帶在按鈕的 data-* 上，回報時原封不動送給 Worker，讓 Discord 通知能
  // 附上機台類型、場地、還有指回這台機台的永久連結（見 submitMachineReport() 註解）。
  return `
    <div class="popup-report-group" data-report-group>
      <button type="button" class="popup-report-btn popup-report-btn-still" data-machine-report data-report-type="still" data-machine-id="${loc.id}" data-machine-name="${loc.name}" data-source="${source}" data-perm-id="${loc.permId || ''}" data-venue="${loc.venue || ''}" data-machine-type="${loc.type || ''}" data-machine-character="${loc.character || ''}" data-machine-edition="${loc.edition || ''}">✓ 機台還在</button>
      <button type="button" class="popup-report-btn popup-report-btn-gone" data-machine-report data-report-type="gone" data-machine-id="${loc.id}" data-machine-name="${loc.name}" data-source="${source}" data-perm-id="${loc.permId || ''}" data-venue="${loc.venue || ''}" data-machine-type="${loc.type || ''}" data-machine-character="${loc.character || ''}" data-machine-edition="${loc.edition || ''}">✕ 機台不在了</button>
    </div>`;
}

// 實際送出：本機立刻標記已回報（樂觀更新，呼叫端不等這支 promise 就能馬上換按鈕文字），
// 背景打 Worker、失敗不告知使用者（只送 GA 的 machine_report_error 讓管理者知道）——這本來就是「順手回報」的低風險小功能，
// 不值得為了失敗重試/告知使用者增加複雜度，Worker 那邊沒收到，之後使用者路過還會再報一次。
// extra（permId／venue／machineType／character／edition）是選填的補充資訊，讓 Worker 發的 Discord 通知可以更詳細
// （附機台類型、場地、指回這台機台的永久連結），缺其中任何一項也不影響回報本身送出。
export function submitMachineReport(machineId, machineName, type, source, extra = {}) {
  setMachineReportState(machineId, type);
  fetch(MACHINE_REPORT_API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      machineId, machineName, type, source,
      permId: extra.permId || '', venue: extra.venue || '', machineType: extra.machineType || '',
      character: extra.character || '', edition: extra.edition || '',
    }),
  }).then((res) => {
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
  }).catch((err) => {
    gtag('event', 'machine_report_error', {
      machine_id: machineId, perm_id: extra.permId || null, report_type: type, source,
      error_message: String(err && err.message).slice(0, 100), device: getDeviceType(),
    });
  });
}

// 回報按鈕與回報確認文字裡「回報表單」連結的點擊處理，地圖詳情（main.js）與地點頁（place-page.js）共用；處理掉了就回傳 true。
// 樂觀更新：點下去立刻把整組按鈕換成「已回報」文字，不等 API 回應。
// 「回報表單」是原生 <a target="_blank">，這裡只送 GA；跟其他「回報表單」連結共用 report_click，靠 source 區分
export function handleMachineReportClick(e) {
  const formLink = e.target.closest('[data-report-form-link]');
  if (formLink) {
    gtag('event', 'report_click', { source: formLink.dataset.source, device: getDeviceType() });
    return true;
  }
  const btn = e.target.closest('[data-machine-report]');
  if (!btn) return false;
  const { machineId, machineName, reportType, source, permId, venue, machineType, machineCharacter, machineEdition } = btn.dataset;
  submitMachineReport(machineId, machineName, reportType, source, { permId, venue, machineType, character: machineCharacter, edition: machineEdition });
  gtag('event', 'machine_report', { machine_id: machineId, perm_id: permId || null, report_type: reportType, source, device: getDeviceType() });
  const group = btn.closest('[data-report-group]');
  if (group) group.outerHTML = `<div class="popup-report-group popup-report-done">${machineReportedText(reportType)}</div>`;
  return true;
}

// =============================================
// Google Sheet CSV 抓取（v36.2 新增）
// 優先走自己網域的 /api/sheet（Vercel CDN 快取，見 api/sheet.js），失敗再退回直連 Google 公開 CSV：
// 本機 server 沒有 /api、中繼掛掉、回傳的不是 CSV（例如 SPA fallback 的 HTML）都會自動退回，網站不依賴中繼。
// tab：'machines' | 'events'；googleUrl：該分頁的直連網址（各檔案自己宣告，沿用既有常數）。
// 回傳 Response，呼叫端照舊用 .ok／.text()。
// =============================================
// 同一個分頁同時被多處呼叫時（例如首頁載入時 main.js 取「最後更新」時間戳、loadEvents() 取完整活動資料，
// 兩邊都要同一份活動 CSV）共用同一次下載，避免重複抓 68 KiB 並跟機台請求搶頻寬。
// 只共用「還在進行中」的請求：回應一到就移出 Map，之後的呼叫（背景自動刷新、下拉刷新）仍然是全新請求，
// 維持原本 cache: 'no-store' 的「每次都拿最新資料」語意。每個呼叫端都拿 clone()，原始 Response 沒人讀，
// 所以不會有 body 被讀過第二次的錯誤。
const inflightSheetFetches = new Map();

async function fetchSheetCsvOnce(tab, googleUrl) {
  // events-app.html 的 <head> 會在模組載入前就先送出 /api/sheet 請求（window.__sheetPrefetch），
  // 這裡優先吃那一份，省掉「等模組下載完才開始抓資料」的瀑布。
  // 頁面載入後 10 秒內，所有呼叫者（活動資料、最後更新時間…）共用這一份回應（每個呼叫者拿到的是 clone，
  // 原始 Response 的 body 沒被讀過），不會同一頁把 68 KiB 的活動 CSV 下載好幾次；超過 10 秒才會重新抓，
  // 所以之後重新整理資料仍然會打到網路。
  const early = window.__sheetPrefetch && window.__sheetPrefetch[tab];
  if (early && Date.now() - (window.__sheetPrefetchAt || 0) < 10000) {
    try {
      const res = await early;
      const type = res.headers.get('content-type') || '';
      if (res.ok && type.includes('text/csv')) return res;
    } catch (_) { /* 退回一般流程 */ }
  }
  try {
    const res = await fetch(`/api/sheet?tab=${encodeURIComponent(tab)}`, { cache: 'no-store' });
    const type = res.headers.get('content-type') || '';
    if (res.ok && type.includes('text/csv')) return res;
  } catch (_) { /* 退回直連 */ }
  return fetch(googleUrl, { cache: 'no-store' });
}

export function fetchSheetCsv(tab, googleUrl) {
  let pending = inflightSheetFetches.get(tab);
  if (!pending) {
    pending = fetchSheetCsvOnce(tab, googleUrl);
    inflightSheetFetches.set(tab, pending);
    const clear = () => { if (inflightSheetFetches.get(tab) === pending) inflightSheetFetches.delete(tab); };
    pending.then(clear, clear);
  }
  return pending.then((res) => res.clone());
}
