// =============================================
// main.js — Card Radar 核心邏輯（資料載入／view 切換／篩選＋排序協調）
// 拆分階段四：地圖／bottom sheet 已搬到 map.js。main.js 現在主要是資料載入
// （loadFromSheet）、view 切換（setView）、以及 applyFilters 這個「重新計算結果、
// 同時同步 grid 跟地圖」的協調中心。
// =============================================

import { getDeviceType, driveUrlToImage, buildLastUpdatedText, renderLastUpdated, fetchSheetCsv, MACHINE_TYPE_BADGE_ICON, machineTypeClass, SHARE_BTN_ICON_SVG, CAROUSEL_CHEVRON_ICON_SVG, createLightbox, machineReportButtonsHtml, submitMachineReport, machineReportedText, matchesSearch } from '../shared/utils.js';
import { loadEvents } from './events-data.js';
import { matchMachineToEventRow, machineTitleHtml, stripNoEventLinkTag } from './event-match.js';
import { renderGrid, groupLocations, sortLocations, getEndingBadge } from '../ui/grid.js';
import { renderSortControl, closeDesktopSortPanel, closeMobileSortSheet } from '../pages/machines/sort.js';
import { buildFilterOptions, renderFilterBar, FILTER_CONFIG, filterState } from '../pages/machines/filters.js';
import { map, renderMapLocations, initMap, isMobileMapLayout, openDesktopSidebar } from '../ui/map.js';
import { openMobileMachine } from '../ui/map-mobile.js';
import { initTopBarScroll, resetTopBarScrollState, updateTopBarHeightExternal } from '../pages/machines/scroll.js';

    const SHEET_CSV_URL = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vQgBZrLfJlb-JY9YGm3o9vX5w3jG9hojq5E79tStxW1g89rKpuMnaRi1vA833KmZbilAAv9vrhttqQh/pub?gid=0&single=true&output=csv';
    // 活動行事曆分頁（events-data.js 的 EVENTS_SHEET_CSV_URL 同一份，這裡重複定義一份是延續專案既有「各檔案自帶所需常數」的慣例）——
    // 只用來比對「最後更新時間」P 欄，不解析活動內容，機台頁不需要活動資料本身。
    const EVENTS_SHEET_CSV_URL = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vQgBZrLfJlb-JY9YGm3o9vX5w3jG9hojq5E79tStxW1g89rKpuMnaRi1vA833KmZbilAAv9vrhttqQh/pub?gid=1540199365&single=true&output=csv';

    // 回到前景自動刷新的節流門檻：距上次抓取超過這個時間才真的打 API
    export const REFRESH_THROTTLE_MS = 30 * 60 * 1000; // 30 分鐘
    export let lastFetchTime = 0;


    // =============================================
    // 🗂️ SVG Icons
    // =============================================

    export let allLocations = [];

    export let currentFiltered = [];
    export function setCurrentFiltered(v) { currentFiltered = v; }
    let viewInitialized = false; // 避免初始化時觸發 view_toggle

    let openSortPanel = false;


    // =============================================
    // <svg xmlns="http://www.w3.org/2000/svg" height="16px" viewBox="0 -960 960 960" width="16px" fill="currentColor"><path d="M480-191q119-107 179.5-197T720-549q0-105-68.5-174T480-792q-103 0-171.5 69T240-549q0 71 60.5 161T480-191Zm-24.5 67.5Q444-128 433-137q-40-35-86.5-82T260-320q-40-54-66-112.5T168-549q0-134 89-224.5T480-864q133 0 222.5 90.5T792-549q0 58-26.5 117t-66 113q-39.5 54-86 100.5T527-137q-11 9-22.5 13.5T480-119q-13 0-24.5-4.5ZM480-552Zm0 164q62-56 88-81t41-44q14-17 20.5-35.5T636-587q0-35-25.5-60.5T550-673q-21 0-40 9t-30 23q-12-14-30.5-23t-39.5-9q-35 0-60.5 25.5T324-587q0 19 6.5 36t20.5 36q16 21 44 48.5t85 78.5Z"/></svg> 切換視圖
    // =============================================
    function setView(view) {
      document.getElementById('btnGrid').classList.toggle('active', view === 'grid');
      document.getElementById('btnMap').classList.toggle('active', view === 'map');
      document.getElementById('gridView').classList.toggle('active', view === 'grid');
      document.getElementById('mapView').classList.toggle('active', view === 'map');
      document.body.classList.toggle('map-view', view === 'map');
      resetTopBarScrollState();

      // GA: view_toggle（跳過頁面初始化那次）
      if (viewInitialized) {
        gtag('event', 'view_toggle', { view_mode: view, device: getDeviceType() });
      }
      viewInitialized = true;

      if (view === 'map') {
        initMap();
        setTimeout(() => { if (map) map.invalidateSize(); }, 50);
      }
    }

    // 讓網址列本身就是「目前搜尋結果」的分享連結：搜尋關鍵字／篩選條件／檢視模式（地圖或列表）
    // 一有變動就同步寫回網址列（history.replaceState，不新增瀏覽紀錄、不觸發真正的頁面跳轉），
    // 使用者不用另外點分享按鈕，直接複製網址列就是當下這個搜尋結果的連結。
    // 只從 applyFilters() 呼叫（見下方），刻意不放進 setView()：setView() 在頁面初始化時
    // （setView('grid') 早於 loadFromSheet() 解析網址參數）跟單一機台分享連結落地時
    // （?id= 分支會呼叫 setView('map')，但不會呼叫 applyFilters()）都會被呼叫到，
    // 如果在這裡同步網址，會在網址列的 ?id= 或原始查詢字串還沒被讀取前就把它洗掉。
    // applyFilters() 只在使用者真的搜尋/篩選，或還原搜尋分享連結時才會被呼叫，時機才安全。
    function syncSearchUrl() {
      const kw = (document.getElementById('searchInput').value || '').trim();
      const params = new URLSearchParams();
      if (kw) params.set('q', kw);
      FILTER_CONFIG.forEach(cfg => {
        if (filterState[cfg.key].length > 0) params.set(cfg.key, filterState[cfg.key].join(','));
      });
      if (document.body.classList.contains('map-view')) params.set('view', 'map');

      const query = params.toString();
      const newUrl = window.location.pathname + (query ? `?${query}` : '');
      history.replaceState(null, '', newUrl);
    }

    // =============================================
    // 🔧 解析 CSV 單列
    // =============================================
    function parseCSVRow(row) {
      const result = [];
      let current = '';
      let inQuotes = false;
      for (let i = 0; i < row.length; i++) {
        const char = row[i];
        if (char === '"') { inQuotes = !inQuotes; }
        else if (char === ',' && !inQuotes) { result.push(current.trim()); current = ''; }
        else { current += char; }
      }
      result.push(current.trim());
      return result;
    }

    // =============================================
    // 📥 載入 Google Sheet
    // 「最後更新」時間的轉換／比較邏輯（to24Hour／parseUpdateDate／buildLastUpdatedText）
    // 已搬到 utils.js 共用，events-header.js 也是 import 同一份，不再各自維護一份。
    // =============================================
    export async function loadFromSheet(opts) {
      opts = opts || {};
      const silent = !!opts.silent;
      const trigger = opts.trigger || 'initial'; // 'initial' | 'auto' | 'pull'
      lastFetchTime = Date.now();
      // 初次載入的 skeleton 直接寫在 app.html 的 #grid／#locationList 裡（首屏就看得到，不用等這支 module），
      // 這裡不需要再塞載入中文字；「載入失敗後按重試」才會用下面的快照還原同一份 skeleton。
      try {
        // 活動分頁只用來比「最後更新時間」，這條 fetch 失敗不該讓整個機台清單載入失敗，
        // 所以獨立 catch 成 null，後面比較時當作「沒有活動分頁時間可比」處理。
        // cache: 'no-store'（Gill 回報：剛打開網站排序看起來是錯的，要重新整理才會變對）——
        // 一般 reload 時瀏覽器對整個導覽/子資源會強制重新驗證（revalidate），但這裡是 JS
        // 執行期間才發出的 fetch()，預設 cache 模式仍然可能吃到瀏覽器/中間快取存的舊版 CSV，
        // 不像整頁 reload 那樣被強制重新驗證，導致「排序依據的資料本身」在第一次載入時是舊的，
        // 剛好照舊資料算出來的分組/順序跟編輯後的新資料不同，看起來像「排序邏輯錯了」；
        // 加上 no-store 讓每次呼叫 loadFromSheet()（初次載入／背景自動刷新／下拉刷新皆同一支函式）
        // 都強制打一次全新請求，不會吃到本地快取的舊 CSV。
        // v36.2：活動分頁的兩個請求（「最後更新」時間戳、機台↔活動比對用的完整活動資料）跟機台請求同時發出，
        // 但都不擋住列表渲染——列表卡片只需要機台資料，這兩份只影響「最後更新」文字跟詳情彈窗裡的活動連結。
        // 原本是「機台＋活動時間戳」都回來、再等 loadEvents() 重抓一次活動，才第一次渲染列表。
        // 活動請求失敗不該讓機台清單載入失敗，各自獨立 catch（時間戳→空字串，比對資料→空陣列）。
        // 這兩個活動請求（約 69 KiB 的 CSV）改成列表渲染完之後才發出（見下方 renderGrid 之後那段）：
        // 首屏只需要機台資料，活動資料一起搶頻寬、又要在主執行緒解析，會拖慢 LCP／TBT。

        const response = await fetchSheetCsv('machines', SHEET_CSV_URL);
        // Sheet 沒有公開發布或暫時掛掉時會回 4xx／5xx 的 HTML 頁面，不擋掉的話會被當成「0 筆資料」，
        // 初次載入畫面變成「找不到符合的地點」、背景刷新甚至會把使用者正在看的清單清空，
        // 所以非 2xx 一律當成載入失敗，交給下面 catch 處理。
        if (!response.ok) throw new Error('HTTP ' + response.status);
        const csvText = await response.text();
        const rows = csvText.trim().split('\n');

        const firstRow = parseCSVRow(rows[1] || '');
        const machineLastUpdatedRaw = firstRow[17] || ''; // R 欄

        // 先只用機台分頁自己的時間顯示「最後更新」；活動分頁較新時，等活動請求回來再換（見下方 applyEventsData）
        const setLastUpdated = (eventsRaw) => {
          const lastUpdatedText = buildLastUpdatedText(machineLastUpdatedRaw, eventsRaw);
          ['lastUpdated', 'listLastUpdated'].forEach(id => {
            const el = document.getElementById(id);
            if (el) renderLastUpdated(el, lastUpdatedText);
          });
        };
        setLastUpdated('');

        const locations = rows.slice(1).map(row => {
          const cols = parseCSVRow(row);
          return {
            id:        cols[0] || '',
            type:      (cols[1] || '抽卡機').trim(),
            name:      cols[2] || '',
            limited:   cols[3] || '',
            venue:     cols[4] || '',
            city:      cols[5] || '',
            addr:      cols[6] || '',
            lat:       parseFloat(cols[7]),
            lng:       parseFloat(cols[8]),
            character: cols[9] || '',
            edition:   cols[10] || '',
            perDraw:   cols[11] || '',
            image:     cols[12] || '',
            note:      cols[13] || '',
            hours:     cols[14] || '',
            // cols[15] 分享圖、cols[17] 最後更新時間，前端目前不需要，跳過不解析
            permId:    cols[16] || '', // 永久ID（Q欄，Apps Script 自動產生），分享連結用，不隨 A 欄流水號變動
          };
        }).filter(loc => loc.name && !isNaN(loc.lat) && !isNaN(loc.lng));

        allLocations = locations;
        currentFiltered = sortLocations(locations);
        renderGrid(currentFiltered);
        // 地圖側邊清單／bottom sheet 的 skeleton：資料到了就清掉。如果使用者資料回來前就先打開了地圖，
        // initMap() 當時沒資料可畫、skeleton 被保留下來（見 map.js 的空狀態判斷），這裡補畫一次真實清單。
        // 只在清單裡真的還留著 skeleton 時才做，背景自動刷新不會因此重設使用者正在看的地圖／面板狀態。
        const locationListEl = document.getElementById('locationList');
        if (locationListEl && locationListEl.querySelector('.sk-card')) {
          locationListEl.innerHTML = '';
          locationListEl.classList.remove('card-grid');
          if (map) renderMapLocations(currentFiltered);
        }
        buildFilterOptions(locations);
        renderFilterBar();
        // filter-bar 是非同步塞進來的 pill，會撐高 #topBar 的實際高度；
        // initTopBarScroll() 在資料回來前就量過一次（那時 filter-bar 還是空的），
        // 這裡補量一次，避免 mobile 列表模式下 #gridView 的 padding-top 沒跟上，
        // 讓 fixed 定位的 #topBar 蓋住列表最上面那排「最後更新」資訊。
        updateTopBarHeightExternal();

        // 首屏（機台列表）已經畫好，這時才開始抓活動分頁：「最後更新」時間戳＋機台↔活動比對用的完整活動資料。
        // 活動請求失敗不該讓機台清單載入失敗，各自獨立 catch（時間戳→空字串，比對資料→空陣列）。
        const eventsTimestampPromise = fetchSheetCsv('events', EVENTS_SHEET_CSV_URL)
          .then(async (res) => {
            if (!res || !res.ok) return '';
            const eventsRows = (await res.text()).trim().split('\n');
            return parseCSVRow(eventsRows[1] || '')[15] || ''; // 活動分頁 P 欄
          })
          .catch(() => '');
        const eventRowsPromise = loadEvents().catch(() => []);

        // 機台↔活動自動比對（見 js/event-match.js）：活動資料回來後才補上，不擋列表渲染。
        // loadEvents() 內部只抓一次、之後重複呼叫吃快取，代表活動資料在這個分頁存活期間不會再更新，
        // 機台的自動刷新仍正常運作，只是「機台↔活動」的比對結果要重新整理分頁才會反映活動端的異動。
        // loc.eventMatch 只在點開詳情彈窗當下才讀，晚幾百毫秒補上不影響。
        // loc.note 要先比對、再拿掉【不連結活動】標記（比對靠這個標記判斷手動排除，順序不能反）。
        const applyEventsData = async () => {
          const [eventsRaw, eventRows] = await Promise.all([eventsTimestampPromise, eventRowsPromise]);
          locations.forEach(loc => {
            loc.eventMatch = matchMachineToEventRow(loc, eventRows);
            loc.note = stripNoEventLinkTag(loc.note); // 顯示用備註要拿掉手動排除標記本身
          });
          if (eventsRaw) setLastUpdated(eventsRaw);
        };
        const eventsDataReady = applyEventsData().catch(err => console.error('活動資料比對失敗：', err));
        // ?id= 單一機台分享連結會立刻開詳情彈窗、標題連結需要比對結果，這個情況要等活動資料；其他情況不等
        if (!silent && new URLSearchParams(window.location.search).get('id')) await eventsDataReady;

        // 偵測分享連結 ?id=xxx（只在真正的初次載入處理一次；靜默背景刷新/下拉刷新不重跑，
        // 不然使用者關掉彈窗後，只要背景刷新一次就又被彈回來）
        if (!silent) {
          const params = new URLSearchParams(window.location.search);
          const urlId = params.get('id');
          const urlView = params.get('view');
          if (urlId) {
            // 有 ?id= 時走原本「單一機台分享連結」的邏輯（下方），
            // 跟「搜尋結果分享連結」互斥——一個連結只會是其中一種分享類型。
            // 永久ID是唯一「保證不會連錯機台」的比對依據，只有它比對到才自動開彈窗。
            // A 欄流水號 fallback 只用來判斷「這台機台是否還存在」，藉此避免舊格式連結
            // 被誤判成已下架——但 fallback 找到的那一列不保證還是原本分享者指的那一台
            // （A 欄之後可能被重新編號、指派給別的機台），所以 fallback 命中時不自動開彈窗，
            // 只是安靜地正常顯示首頁，不做任何可能出錯的顯示。
            const exactTarget = allLocations.find(l => l.permId === urlId);
            const legacyTarget = exactTarget ? null : allLocations.find(l => l.id === urlId);

            if (exactTarget) {
              // GA: share_link_opened（分享連結被真的點開，跟 share_click 配對可以算轉換率）
              gtag('event', 'share_link_opened', {
                machine_id: exactTarget.id,
                view: urlView === 'map' ? 'map' : 'grid',
                device: getDeviceType(),
              });
              if (urlView === 'map') {
                // 從地圖模式分享出去的連結：回到地圖模式，直接開那一台的詳情（桌機側欄／手機 bottom sheet）
                setView('map');
                if (isMobileMapLayout()) {
                  openMobileMachine(exactTarget, { expand: true });
                } else {
                  openDesktopSidebar(exactTarget);
                }
              } else {
                const imgs = exactTarget.image ? exactTarget.image.split(',').map(u => driveUrlToImage(u.trim())).filter(Boolean) : [];
                const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${exactTarget.lat},${exactTarget.lng}`;
                // 同場地有多台時跟列表卡片點開一樣帶整組，彈窗會預設選中 ?id= 指定的那一台
                const group = groupLocations(allLocations).find(it => it.group?.includes(exactTarget))?.group || null;
                openGridModal(exactTarget, imgs, googleMapsUrl, 'share_modal', group);
              }
            } else if (legacyTarget) {
              // 舊格式連結、靠 A 欄 fallback 找到列，但無法確認是不是原本那一台，刻意不顯示任何內容。
              // GA: share_link_legacy_fallback（追蹤還有多少舊連結落在這個曖昧地帶）
              gtag('event', 'share_link_legacy_fallback', { machine_id: urlId, device: getDeviceType() });
            } else {
              // 永久ID、A 欄都完全找不到，代表這一列已經整個被刪除、真的下架了
              if (typeof showToast === 'function') showToast('這台機台的資訊已經下架囉');
              // GA: share_link_target_missing（抓多少舊分享連結正在失效）
              gtag('event', 'share_link_target_missing', { machine_id: urlId, device: getDeviceType() });
            }
          } else {
            // 沒有 ?id=，改偵測「搜尋結果」狀態：?q=關鍵字&type=..&city=..&ip=..&view=map
            // 這些參數是使用者搜尋/篩選時由 syncSearchUrl() 即時寫回網址列的（不用點分享按鈕，
            // 複製網址列本身就是分享連結），這裡負責在對方打開連結時把狀態原樣還原。
            // type/city/ip 各自用逗號分隔多選值，key 沿用 FILTER_CONFIG 的 key，不用額外對照表。
            const q = params.get('q');
            const hasFilterParams = FILTER_CONFIG.some(cfg => params.get(cfg.key));
            if (q || hasFilterParams) {
              if (q) {
                document.getElementById('searchInput').value = q;
                document.getElementById('searchInputMobile').value = q;
                document.getElementById('clearSearch').style.display = 'block';
                document.getElementById('clearSearchMobile').style.display = 'block';
              }
              FILTER_CONFIG.forEach(cfg => {
                const val = params.get(cfg.key);
                if (val) filterState[cfg.key] = val.split(',').filter(Boolean);
              });
              renderFilterBar(); // 依還原後的 filterState 重新畫 pill 選中狀態
              if (urlView === 'map') setView('map');
              applyFilters();
              // GA: search_url_restored（帶著搜尋/篩選參數的網址被打開，狀態被還原）
              gtag('event', 'search_url_restored', {
                has_keyword: !!q,
                has_filter: hasFilterParams,
                view: urlView === 'map' ? 'map' : 'grid',
                device: getDeviceType(),
              });
            }
          }
        }

      } catch (err) {
        console.error('載入失敗：', err);
        if (silent) {
          // 背景／下拉刷新失敗：不清空使用者正在看的清單，只用 toast 提示
          if (typeof showToast === 'function') showToast('更新失敗，請稍後再試');
          // GA: data_refresh_error（背景/下拉刷新失敗，抓 Sheet 掛掉的頻率）
          gtag('event', 'data_refresh_error', { trigger, device: getDeviceType() });
        } else {
          showLoadError();
        }
      }
    }

    // =============================================
    // ⏳ 載入失敗狀態（取代 skeleton，附重試按鈕）
    // 重試時把 HTML 內嵌的 skeleton 還原回去再重新抓一次，快照在 module 載入當下就先存好
    // （這時 #grid／#locationList 裡還是 app.html 寫的 skeleton，還沒被任何渲染覆蓋）。
    // =============================================
    const GRID_SKELETON_HTML = document.getElementById('grid').innerHTML;
    const LIST_SKELETON_HTML = document.getElementById('locationList').innerHTML;

    function showLoadError() {
      const grid = document.getElementById('grid');
      grid.innerHTML = `
        <div class="empty-state load-error">
          <p>❌ 資料載入失敗</p>
          <small>請確認網路連線，或稍後再試</small>
          <button type="button" class="load-retry-btn">重新載入</button>
        </div>`;
      grid.querySelector('.load-retry-btn').addEventListener('click', () => {
        grid.innerHTML = GRID_SKELETON_HTML;
        const listEl = document.getElementById('locationList');
        if (listEl && !allLocations.length) {
          listEl.classList.add('card-grid');
          listEl.innerHTML = LIST_SKELETON_HTML;
        }
        loadFromSheet();
      });

      // 地圖清單的 skeleton 也要收掉，不然使用者切到地圖會看到永遠在載入的假卡片
      const listEl = document.getElementById('locationList');
      if (listEl && listEl.querySelector('.sk-card')) {
        listEl.classList.remove('card-grid');
        listEl.innerHTML = '<div class="sidebar-placeholder">資料載入失敗，請回列表頁按「重新載入」</div>';
      }
    }


    // =============================================
    // 🔍 搜尋 + 篩選
    // =============================================
    function syncCount(n) {
      document.getElementById('countBadge').textContent = n;
    }

    export function applyFilters() {
      const kw = (document.getElementById('searchInput').value || '').trim().toLowerCase();

      currentFiltered = allLocations.filter(loc => {
        const matchFilters = FILTER_CONFIG.every(cfg => {
          const selected = filterState[cfg.key];
          return selected.length === 0 || selected.includes(loc[cfg.field]);
        });
        const matchKw = matchesSearch(kw, [loc.name, loc.addr, loc.city, loc.venue, loc.character, loc.edition]);
        return matchFilters && matchKw;
      });
      currentFiltered = sortLocations(currentFiltered);
      renderGrid(currentFiltered);
      syncCount(currentFiltered.length);
      syncSearchUrl(); // 網址列即時反映目前的搜尋/篩選狀態，複製網址列就等於分享這個結果

      // 手機地圖的卡片輪播由 renderMapLocations → map-mobile.js onMobileDataChanged 重排；
      // 篩選後畫面裡一台都沒有時會自動把地圖移到結果上（v42 起沒有 sheet 層級要還原）
      if (map) renderMapLocations(currentFiltered);
      trackFilterResult(currentFiltered.length);
      trackSearchNoResult(kw, currentFiltered.length);
    }

    // GA: search_no_result（純關鍵字搜尋搜不到任何機台；filter_result 在沒套篩選時會刻意跳過，
    // 所以這種情況原本完全不會被記錄）。門檻跟 search 事件一致（>= 2 字），debounce 800ms。
    let searchNoResultTimer;
    function trackSearchNoResult(kw, resultCount) {
      clearTimeout(searchNoResultTimer);
      if (kw.length < 2 || resultCount > 0) return;
      searchNoResultTimer = setTimeout(() => {
        const hasFilter = FILTER_CONFIG.some(cfg => filterState[cfg.key].length > 0);
        gtag('event', 'search_no_result', { search_term: kw, has_filter: hasFilter, device: getDeviceType() });
      }, 800);
    }

    // GA: filter_result（debounce，避免打字搜尋時瘋狂觸發）
    let filterResultTrackTimer;
    function trackFilterResult(resultCount) {
      clearTimeout(filterResultTrackTimer);
      filterResultTrackTimer = setTimeout(() => {
        const hasAnyFilter = FILTER_CONFIG.some(cfg => filterState[cfg.key].length > 0);
        if (!hasAnyFilter) return; // 沒套用任何篩選（純搜尋或初始狀態）就不記錄
        gtag('event', 'filter_result', {
          type: filterState.type.join(','),
          city: filterState.city.join(','),
          ip: filterState.ip.join(','),
          result_count: resultCount,
          device: getDeviceType(),
        });
      }, 800);
    }

    function handleSearch(kw) {
      applyFilters();
    }


    // GA: 搜尋共用 debounce timer
    let searchTrackTimer;
    function trackSearch(kw) {
      clearTimeout(searchTrackTimer);
      if (kw.length < 2) return;
      searchTrackTimer = setTimeout(() => {
        gtag('event', 'search', { search_term: kw, device: getDeviceType() });
      }, 800);
    }

    document.getElementById('searchInput').addEventListener('focus', function() {
      gtag('event', 'search_box_focus', { source: 'desktop_toolbar', device: getDeviceType() });
    });
    document.getElementById('searchInput').addEventListener('input', function () {
      document.getElementById('clearSearch').style.display = this.value ? 'block' : 'none';
      trackSearch(this.value.trim().toLowerCase());
      applyFilters();
    });

    document.getElementById('searchInputMobile').addEventListener('focus', function() {
      gtag('event', 'search_box_focus', { source: 'mobile_toolbar', device: getDeviceType() });
    });
    document.getElementById('searchInputMobile').addEventListener('input', function () {
      document.getElementById('clearSearchMobile').style.display = this.value ? 'block' : 'none';
      document.getElementById('searchInput').value = this.value;
      document.getElementById('clearSearch').style.display = this.value ? 'block' : 'none';
      trackSearch(this.value.trim().toLowerCase());
      applyFilters();
    });

    document.getElementById('clearSearch').addEventListener('click', function () {
      document.getElementById('searchInput').value = '';
      document.getElementById('searchInputMobile').value = '';
      this.style.display = 'none';
      document.getElementById('clearSearchMobile').style.display = 'none';
      applyFilters(); // sheet 層級的處理（還原搜尋前那一層）已經在 applyFilters 內部做了，這裡不用再另外蓋一次
      // GA: search_clear
      gtag('event', 'search_clear', { source: 'desktop_toolbar', device: getDeviceType() });
    });
    document.getElementById('clearSearchMobile').addEventListener('click', function () {
      document.getElementById('searchInputMobile').value = '';
      document.getElementById('searchInput').value = '';
      this.style.display = 'none';
      document.getElementById('clearSearch').style.display = 'none';
      applyFilters();
      // GA: search_clear
      gtag('event', 'search_clear', { source: 'mobile_toolbar', device: getDeviceType() });
    });

    // =============================================
    // 🖱️ 事件委派（輪播、Lightbox）
    // =============================================
    document.addEventListener('click', function (e) {
      // Grid carousel
      const gridBtn = e.target.closest('[data-grid-action]');
      if (gridBtn) {
        e.stopPropagation();
        const action = gridBtn.getAttribute('data-grid-action');
        // GA: carousel_nav（精簡版，不帶 machine_id，避免同一人滑多張洗版）
        gtag('event', 'carousel_nav', { direction: action, device: getDeviceType() });
        const cid = gridBtn.getAttribute('data-grid-cid');
        const el = document.getElementById(cid);
        if (!el) return;
        const imgs = JSON.parse(el.getAttribute('data-imgs'));
        let idx = parseInt(el.getAttribute('data-index'));
        idx = action === 'prev' ? (idx - 1 + imgs.length) % imgs.length : (idx + 1) % imgs.length;
        el.setAttribute('data-index', idx);
        const img = el.querySelector('.carousel-grid-img');
        img.src = imgs[idx];
        img.setAttribute('data-lightbox', imgs[idx]);
        el.querySelector('.carousel-counter').textContent = (idx + 1) + ' / ' + imgs.length;
        return;
      }

      // Lightbox（grid）
      const lb = e.target.closest('[data-lightbox]');
      if (lb && !e.target.closest('.leaflet-popup-content')) {
        const lbMachineId = lb.closest('[data-machine-id]');
        openLightbox(lb.getAttribute('data-lightbox') || lb.src, lbMachineId ? lbMachineId.dataset.machineId : null);
        return;
      }

      // 作品標籤點擊快速篩選（grid modal／地圖詳情面板共用同一顆按鈕）：改用 data-* 屬性 +
      // 這裡的事件委派，不再靠 inline onclick + window 掛載，也順便拿掉手動跳脫單引號那段
      // 風險（作品名稱含特殊字元時 inline onclick 字串可能被拼斷），見 CLAUDE.md「作品標籤點擊快速篩選」。
      const charBtn = e.target.closest('.popup-character-link[data-character]');
      if (charBtn) {
        filterByCharacter(charBtn.dataset.character, charBtn.dataset.machineId, charBtn.dataset.source);
        return;
      }

      // 「在 Google Maps 查看」點擊追蹤：連結本身用原生 <a href target="_blank"> 導頁，
      // 這裡只負責送 GA 事件，不攔截預設行為（不 preventDefault，讓連結照常開新分頁）
      const gmapsLink = e.target.closest('[data-gmaps-track]');
      if (gmapsLink) {
        trackGmapsClick(gmapsLink.dataset.machineId, gmapsLink.dataset.source);
        return;
      }

      // 機台回報確認文字裡的「回報表單」連結：比照上面 gmaps 連結的寫法，原生 <a target="_blank">
      // 自己負責導頁，這裡只送 GA，不 preventDefault。跟既有「回報表單」連結共用同一個事件名稱
      // report_click（見下方 .report-link 那段），只是 source 換成 machine_report_confirmation，
      // 方便在 GA 後台分清楚這次點擊是不是從機台回報確認文字點進來的。
      const reportFormLink = e.target.closest('[data-report-form-link]');
      if (reportFormLink) {
        gtag('event', 'report_click', { source: reportFormLink.dataset.source, device: getDeviceType() });
        return;
      }

      // 機台狀態回報（「這台還在／不在了」，grid modal／地圖詳情面板共用同一顆按鈕，
      // 比照上面作品標籤／gmaps 連結的 data-* + 委派寫法，不用 inline onclick + window 掛載）：
      // 樂觀更新——點下去立刻把整組按鈕換成「已回報」文字，不等 API 回應（見 utils.js
      // submitMachineReport() 註解，這本來就是低風險小功能，失敗了使用者路過還會再報一次）。
      const reportBtn = e.target.closest('[data-machine-report]');
      if (reportBtn) {
        const { machineId, machineName, reportType, source: reportSource, permId, venue, machineType, machineCharacter, machineEdition } = reportBtn.dataset;
        submitMachineReport(machineId, machineName, reportType, reportSource, { permId, venue, machineType, character: machineCharacter, edition: machineEdition });
        gtag('event', 'machine_report', { machine_id: machineId, report_type: reportType, source: reportSource, device: getDeviceType() });
        const group = reportBtn.closest('[data-report-group]');
        if (group) group.outerHTML = `<div class="popup-report-group popup-report-done">${machineReportedText(reportType)}</div>`;
        return;
      }
    });

    // Map popup: carousel + lightbox（capture mode，原始版）
    document.addEventListener('click', function(e) {
      const btn = e.target.closest('[data-carousel-action]');
      if (btn) {
        e.stopPropagation(); e.preventDefault();
        const action = btn.getAttribute('data-carousel-action');
        // GA: carousel_nav（精簡版，不帶 machine_id，避免同一人滑多張洗版）
        gtag('event', 'carousel_nav', { direction: action, device: getDeviceType() });
        const id = btn.getAttribute('data-carousel-id');
        const el = document.getElementById(id);
        if (!el) return;
        const imgs = JSON.parse(el.getAttribute('data-imgs'));
        let idx = parseInt(el.getAttribute('data-index'));
        idx = action === 'prev' ? (idx - 1 + imgs.length) % imgs.length : (idx + 1) % imgs.length;
        el.setAttribute('data-index', idx);
        const img = el.querySelector('.carousel-img');
        img.src = imgs[idx];
        img.setAttribute('data-lightbox', imgs[idx]);
        el.querySelector('.carousel-counter').textContent = (idx + 1) + ' / ' + imgs.length;
        return;
      }
      // Lightbox（popup）
      const img = e.target.closest('[data-lightbox]');
      if (img && e.target.closest('.leaflet-popup-content')) {
        e.stopPropagation(); e.preventDefault();
        const carouselImg = img.classList.contains('carousel-img') ? img : (img.querySelector('.carousel-img') || img);
        const popupMachineId = img.closest('[data-machine-id]');
        openLightbox(carouselImg.src, popupMachineId ? popupMachineId.dataset.machineId : null);
        return;
      }
    }, true);

    export function openGridModal(loc, imgs, googleMapsUrl, source = 'grid_modal', group = null) {
      const mid = 'modal-carousel';
      const buildImgHtml = (loc, imgs) => {
      let imgHtml = '';
      if (imgs.length === 1) {
        imgHtml = `<div class="popup-img-wrap"><img src="${imgs[0]}" class="popup-img" data-lightbox="${imgs[0]}" alt="${loc.name}" /></div>`;
      } else if (imgs.length > 1) {
        imgHtml = `
          <div class="popup-img-wrap">
            <div class="carousel" id="${mid}" data-index="0" data-imgs='${JSON.stringify(imgs)}'>
              <div class="carousel-img-wrap">
                <img src="${imgs[0]}" class="carousel-img popup-img" data-lightbox="${imgs[0]}" alt="${loc.name}" />
              </div>
              <div class="carousel-controls">
                <button class="carousel-btn" data-carousel-action="prev" data-carousel-id="${mid}" aria-label="上一張圖片">${CAROUSEL_CHEVRON_ICON_SVG}</button>
                <span class="carousel-counter">${1} / ${imgs.length}</span>
                <button class="carousel-btn carousel-btn-next" data-carousel-action="next" data-carousel-id="${mid}" aria-label="下一張圖片">${CAROUSEL_CHEVRON_ICON_SVG}</button>
              </div>
            </div>
          </div>`;
      }
      return imgHtml;
      };

      // 只算一次，避免同一個判斷式呼叫兩次（grid.js／map.js 都已經是這樣寫，這裡補齊）
      const buildHtml = (loc, imgs) => {
      const endingBadge = getEndingBadge(loc.limited);
      const imgHtml = buildImgHtml(loc, imgs);
      return `
        <div class="modal-badge-row modal-type-badge">
          ${(group ? [...new Set(group.map(g => g.type))] : [loc.type]).map(t => `<div class="type-badge ${machineTypeClass(t)}">${MACHINE_TYPE_BADGE_ICON[t] || ''} ${t}</div>`).join('')}
          ${endingBadge ? `<div class="ending-badge">${endingBadge}</div>` : ''}
        </div>
        <div class="modal-header">
          ${machineTitleHtml(loc, { source })}
        </div>
        ${loc.limited ? `<div class="popup-limited">期間限定：${loc.limited}</div>` : ''}
        <div class="modal-shared">
        <div class="modal-info-section">
          ${loc.venue ? `<div class="popup-addr">場地：${loc.venue}</div>` : ''}
          ${loc.addr ? `<div class="popup-addr">地址：${loc.addr}</div>` : ''}
          ${group ? '' : (loc.character ? `<div class="popup-addr">作品：<button type="button" class="popup-character-link" data-character="${loc.character}" data-machine-id="${loc.id}" data-source="${source}">${loc.character}</button></div>` : '')}
          ${group ? '' : (loc.edition ? `<div class="popup-addr">系列：${loc.edition}</div>` : '')}
          ${group ? '' : (loc.perDraw ? `<div class="popup-addr">價格與張數：${loc.perDraw}</div>` : '')}
          ${loc.hours ? `<div class="popup-addr">營業時間：${loc.hours}</div>` : ''}
          ${group ? '' : (loc.note ? `<div class="popup-addr">備註：${loc.note}</div>` : '')}
        </div>
        <div class="popup-actions">
          <a href="${googleMapsUrl}" target="_blank" class="popup-gmaps-link" data-gmaps-track data-machine-id="${loc.id}" data-source="${source}"><svg xmlns="http://www.w3.org/2000/svg" height="20px" viewBox="0 -960 960 960" width="20px" fill="currentColor"><path d="M480-191q119-107 179.5-197T720-549q0-105-68.5-174T480-792q-103 0-171.5 69T240-549q0 71 60.5 161T480-191Zm-24.5 67.5Q444-128 433-137q-40-35-86.5-82T260-320q-40-54-66-112.5T168-549q0-134 89-224.5T480-864q133 0 222.5 90.5T792-549q0 58-26.5 117t-66 113q-39.5 54-86 100.5T527-137q-11 9-22.5 13.5T480-119q-13 0-24.5-4.5ZM480-552Zm0 164q62-56 88-81t41-44q14-17 20.5-35.5T636-587q0-35-25.5-60.5T550-673q-21 0-40 9t-30 23q-12-14-30.5-23t-39.5-9q-35 0-60.5 25.5T324-587q0 19 6.5 36t20.5 36q16 21 44 48.5t85 78.5Z"/></svg> 在 Google Maps 查看 →</a>
          <button class="popup-share-btn" onclick="shareLocation('${loc.permId}','${loc.id}','${source}')">分享 ${SHARE_BTN_ICON_SVG}</button>
        </div>
        </div>
        ${group ? `<div class="modal-divider"></div>
        <div class="modal-works-label">目前有 ${group.length} 台機台</div>
        <div class="modal-works-wrap">
        <div class="modal-works" role="tablist">${group.map((g, gi) => `<button type="button" role="tab" class="work-chip${g === loc ? ' active' : ''}" data-work-index="${gi}"><span class="type-badge ${machineTypeClass(g.type)}" title="${g.type}">${MACHINE_TYPE_BADGE_ICON[g.type] || ''}</span><span class="work-chip-name">${g.character || g.name}</span></button>`).join('')}</div>
        <button type="button" class="modal-works-nav-btn prev" data-nav="prev" aria-label="向左捲動機台" disabled>${CAROUSEL_CHEVRON_ICON_SVG}</button>
        <button type="button" class="modal-works-nav-btn next" data-nav="next" aria-label="向右捲動機台">${CAROUSEL_CHEVRON_ICON_SVG}</button>
        </div>
` : ''}
        <div class="modal-work-detail">
        ${group ? `        <div class="modal-info-section">
          ${loc.character ? `<div class="popup-addr">作品：<button type="button" class="popup-character-link" data-character="${loc.character}" data-machine-id="${loc.id}" data-source="${source}">${loc.character}</button></div>` : ''}
          ${loc.edition ? `<div class="popup-addr">系列：${loc.edition}</div>` : ''}
          ${loc.perDraw ? `<div class="popup-addr">價格與張數：${loc.perDraw}</div>` : ''}
          ${loc.note ? `<div class="popup-addr">備註：${loc.note}</div>` : ''}
        </div>` : ''}
        ${machineReportButtonsHtml(loc, source)}
        ${imgHtml}
        </div>
      `;
      };
      const content = document.getElementById('gridModalContent');
      content.dataset.machineId = loc.id;
      content.innerHTML = buildHtml(loc, imgs);
      const centerActiveChip = (smooth) => {
        const row = document.querySelector('#gridModalContent .modal-works');
        const active = row && row.querySelector('.work-chip.active');
        if (!row || !active) return;
        const r = row.getBoundingClientRect();
        const a = active.getBoundingClientRect();
        const left = row.scrollLeft + (a.left - r.left) - (r.width - a.width) / 2;
        if (smooth) row.scrollTo({ left, behavior: 'smooth' });
        else row.scrollLeft = left;
      };
      // 機台列左右箭頭（滑鼠使用者用；顯示與否由 CSS：pointer:fine + has-overflow）。
      // 要在 modal 顯示後才量得到寬度，所以回傳 update 讓下面 show 之後再呼叫一次
      let updateWorksNav = () => {};
      if (group) {
        const wrap = content.querySelector('.modal-works-wrap');
        const row = wrap.querySelector('.modal-works');
        const prevBtn = wrap.querySelector('.modal-works-nav-btn.prev');
        const nextBtn = wrap.querySelector('.modal-works-nav-btn.next');
        updateWorksNav = () => {
          wrap.classList.toggle('has-overflow', row.scrollWidth > row.clientWidth + 1);
          prevBtn.disabled = row.scrollLeft <= 0;
          nextBtn.disabled = row.scrollLeft + row.clientWidth >= row.scrollWidth - 1;
        };
        row.addEventListener('scroll', updateWorksNav);
        [prevBtn, nextBtn].forEach(btn => btn.addEventListener('click', () => {
          const dir = btn.dataset.nav;
          row.scrollBy({ left: (dir === 'prev' ? -1 : 1) * row.clientWidth * 0.6, behavior: 'smooth' });
          gtag('event', 'modal_works_nav_click', { direction: dir, machine_id: loc.id, source, device: getDeviceType() });
        }));
      }
      if (group) {
        // 切換作品只換「會變的區塊」（類型標籤、共用資訊、作品資訊／回報／圖片），作品列本身不重畫，
        // 所以捲動位置會保留，選中的那顆再平順捲到中間
        let current = loc;
        content.querySelectorAll('.modal-works .work-chip').forEach(chip => {
          chip.addEventListener('click', () => {
            const sel = group[Number(chip.dataset.workIndex)];
            if (!sel || sel === current) return;
            current = sel;
            const selImgs = sel.image ? sel.image.split(',').map(u => driveUrlToImage(u.trim())).filter(Boolean) : [];
            gtag('event', 'modal_work_switch', { machine_id: sel.id, source, device: getDeviceType() });
            const tmp = document.createElement('div');
            tmp.innerHTML = buildHtml(sel, selImgs);
            const applyContent = () => {
              if (current !== sel) return; // 等圖片期間又點了別顆，這一輪作廢
              ['.modal-badge-row', '.modal-shared', '.modal-work-detail'].forEach(q => {
                const fresh = tmp.querySelector(q);
                const old = content.querySelector(q);
                if (fresh && old) old.replaceWith(fresh);
              });
              content.dataset.machineId = sel.id;
            };
            // 選中的 chip 先立刻切換並開始滑動；下方內容等新圖預載好（最多 350ms）再一次換，避免圖片區塊先空白再撐開
            content.querySelectorAll('.modal-works .work-chip').forEach(c => {
              c.classList.toggle('active', c === chip);
            });
            if (selImgs.length === 0) {
              applyContent();
            } else {
              let applied = false;
              const go = () => { if (applied) return; applied = true; applyContent(); };
              const pre = new Image();
              pre.onload = go;
              pre.onerror = go;
              pre.src = selImgs[0];
              setTimeout(go, 350);
            }
            centerActiveChip(true);
          });
        });
      }
      document.getElementById('gridModal').classList.add('show');
      document.body.style.overflow = 'hidden';
      if (group) { centerActiveChip(false); updateWorksNav(); requestAnimationFrame(updateWorksNav); }
    }

    function closeGridModal(e) {
      if (e && e.target !== document.getElementById('gridModal')) return;
      document.getElementById('gridModal').classList.remove('show');
      document.body.style.overflow = '';
      // GA: grid_modal_close（method 判斷邏輯比照 changelog_close：e 有值代表背景點擊，undefined 代表 X 按鈕）
      gtag('event', 'grid_modal_close', { method: e ? 'backdrop_click' : 'x_button', device: getDeviceType() });
    }

    export function trackGmapsClick(id, source) {
      gtag('event', 'gmaps_click', {
        machine_id: id,
        source: source,
        device: getDeviceType(),
      });
    }

    // GA: event_title_click（機台詳情標題點進去對應活動，見 js/event-match.js machineTitleHtml()）
    function trackEventTitleClick(machineId, eventId, source) {
      gtag('event', 'event_title_click', {
        machine_id: machineId,
        event_id: eventId,
        source: source,
        device: getDeviceType(),
      });
    }

    // 點「作品」標籤：把該作品名稱塞進搜尋框、篩出同作品所有機台（搜尋比對邏輯本來就吃
    // loc.character，這裡只是幫使用者代打字）。列表模式（grid modal 觸發）順便關掉 modal、
    // 切到列表 view；地圖模式（map.js 的側邊欄／bottom sheet 觸發，source='map_detail_panel'）
    // 刻意不切換 view——applyFilters() 內部會呼叫 renderMapLocations() → closeDetailPanel(true)，
    // 自動把側邊欄/sheet 收回顯示篩選後的地點列表，維持使用者原本就在地圖模式的心智模型，
    // 不要無預警跳去列表模式。
    export function filterByCharacter(character, machineId, source) {
      const wasMapView = document.body.classList.contains('map-view');
      if (wasMapView) {
        window.closeDetailPanel(true); // 立刻收合詳情面板，不用等 applyFilters 內部觸發，避免畫面短暫顯示新結果還沒同步的舊詳情
      } else {
        closeGridModal();
      }
      document.getElementById('searchInput').value = character;
      document.getElementById('searchInputMobile').value = character;
      document.getElementById('clearSearch').style.display = 'block';
      document.getElementById('clearSearchMobile').style.display = 'block';
      if (!wasMapView) setView('grid');
      applyFilters();
      // GA: character_tag_click（作品標籤點擊，快速篩出同作品機台的使用頻率）
      gtag('event', 'character_tag_click', {
        character: character,
        machine_id: machineId,
        source: source,
        device: getDeviceType(),
      });
    }

    function shareLocation(permId, machineId, source) {
      // 分享出去的連結走 /api/share?id=xxx，讓 LINE/Threads 等平台的爬蟲能讀到
      // 這個機台對應的 og:title/og:description（見 api/share.js）；
      // 真人點進來後，那支 function 會立刻導回這裡（/?id=xxx），使用體驗不變。
      // 額外帶上 view=map（僅在地圖模式分享時），讓對方點開後回到地圖模式、直接看到這一台的詳情，
      // 而不是統一收斂成列表模式的彈窗。
      // 注意：連結網址用 permId（永久不變，跨A欄重新編號依然有效），
      // 但 GA 的 machine_id 維持用 A欄 id，這樣才跟 card_click／trackGmapsClick 等其他事件的
      // machine_id 格式一致，才能在 GA 後台把同一台機台的完整路徑串起來。
      const isMapView = document.body.classList.contains('map-view');
      const url = `${window.location.origin}/api/share?id=${permId}${isMapView ? '&view=map' : ''}`;
      // GA: share_click
      gtag('event', 'share_click', { machine_id: machineId, source: source || 'unknown', device: getDeviceType() });
      // GA: share_result（share_click 只代表按下按鈕，這個補上實際結果：
      // shared＝系統分享面板完成／cancelled＝使用者取消（AbortError）／copied＝已複製連結／failed＝其他失敗）
      const trackShareResult = (result) => {
        gtag('event', 'share_result', { machine_id: machineId, source: source || 'unknown', result, device: getDeviceType() });
      };
      if (navigator.share) {
        navigator.share({ title: 'KADO！抽卡機在哪', url }).then(
          () => trackShareResult('shared'),
          (err) => trackShareResult(err && err.name === 'AbortError' ? 'cancelled' : 'failed'),
        );
      } else {
        navigator.clipboard.writeText(url).then(
          () => { showToast('已複製連結！'); trackShareResult('copied'); },
          () => trackShareResult('failed'),
        );
      }
    }

    function showToast(msg) {
      const t = document.getElementById('share-toast');
      t.textContent = msg;
      t.classList.add('show');
      setTimeout(() => t.classList.remove('show'), 2000);
    }



    const lightbox = createLightbox('lightbox', 'lightboxImg'); // 開關邏輯共用，見 utils.js
    function openLightbox(src, machineId) {
      lightbox.open(src);
      // GA: lightbox_open
      gtag('event', 'lightbox_open', {
        machine_id: machineId || null,
        device: getDeviceType(),
      });
    }
    function closeLightbox() {
      lightbox.close();
    }
    document.addEventListener('keydown', e => { if (e.key === 'Escape') closeLightbox(); });

    // GA: cross_page_nav_click（首頁 → 活動情報頁 FAB）。同分頁導頁，事件可能來不及送出，
    // 所以指定 transport_type: 'beacon'（sendBeacon 不會被換頁中斷）。
    const eventsLinkEl = document.getElementById('eventsLink');
    if (eventsLinkEl) {
      eventsLinkEl.addEventListener('click', () => {
        gtag('event', 'cross_page_nav_click', {
          from_page: 'home', to_page: 'events', source: 'fab', device: getDeviceType(), transport_type: 'beacon',
        });
      });
    }

    // GA: report_click（所有回報表單連結）
    document.querySelectorAll('.report-link').forEach(link => {
      link.addEventListener('click', () => {
        gtag('event', 'report_click', { source: 'home_page', device: getDeviceType() });
      });
    });



// =============================================
// 🌐 掛到 window：以下函式／變數會被「動態產生的 HTML 字串」用 onclick="..." 呼叫，
// 或是被寫死在 index.html 裡的 onclick="..." 呼叫。
// ES Module 預設不會把宣告掛到全域（window），inline onclick 屬性只能呼叫 window 上有的東西，
// 所以這裡手動補上——這是目前唯一需要為了「相容 inline onclick」而做的事，
// 之後如果想把這些 onclick 換成 addEventListener，就可以把這段刪掉。
// =============================================
window.setView = setView;
window.closeLightbox = closeLightbox;
window.closeGridModal = closeGridModal;
window.trackEventTitleClick = trackEventTitleClick;
window.shareLocation = shareLocation;
window.syncSearchUrl = syncSearchUrl; // 讓 app.html 的 btnGrid/btnMap onclick 也能手動觸發網址同步


// =============================================
// 🔄 回到前景自動刷新（節流）
// 從 pwa.js 搬過來——這兩塊（自動刷新／下拉刷新）跟「有沒有安裝成 PWA」無關，
// 一般瀏覽器分頁開著也會作用，PWA 功能移除時特意保留。
// =============================================
function maybeAutoRefresh() {
  if (document.visibilityState !== 'visible') return;
  if (Date.now() - lastFetchTime < REFRESH_THROTTLE_MS) return;
  // GA: auto_refresh（通過節流門檻、真的觸發背景刷新）
  gtag('event', 'auto_refresh', { device: getDeviceType() });
  loadFromSheet({ silent: true, trigger: 'auto' });
}
document.addEventListener('visibilitychange', maybeAutoRefresh);
// 部分瀏覽器（尤其是舊版 iOS Safari／某些 in-app browser）visibilitychange 不夠可靠，focus 當備援
window.addEventListener('focus', maybeAutoRefresh);

// =============================================
// 👇 下拉刷新（僅列表模式，#gridView 捲到頂時才觸發）
// =============================================
(function initPullToRefresh() {
  const container = document.getElementById('gridView');
  const indicator = document.getElementById('ptrIndicator');
  const spinner = indicator.querySelector('.ptr-spinner');
  const PULL_TRIGGER_PX = 60;   // 拉到這個高度放開才觸發刷新
  const PULL_MAX_PX = 90;       // 視覺上限（rubber-band）
  const DAMPING = 0.5;          // 手指移動距離的實際反映比例

  let startY = 0;
  let pulling = false;   // 這次觸控是否正在做下拉手勢
  let dragY = 0;
  let refreshing = false;

  function setIndicatorHeight(px) {
    indicator.style.height = px + 'px';
    spinner.style.transform = `rotate(${Math.min(px / PULL_TRIGGER_PX, 1) * 360}deg)`;
  }

  container.addEventListener('touchstart', (e) => {
    if (refreshing) return;
    if (container.scrollTop > 0) { pulling = false; return; }
    startY = e.touches[0].clientY;
    pulling = true;
    dragY = 0;
  }, { passive: true });

  container.addEventListener('touchmove', (e) => {
    if (!pulling || refreshing) return;
    const diff = e.touches[0].clientY - startY;
    if (diff <= 0 || container.scrollTop > 0) { pulling = false; setIndicatorHeight(0); return; }
    dragY = Math.min(diff * DAMPING, PULL_MAX_PX);
    setIndicatorHeight(dragY);
    e.preventDefault();
  }, { passive: false });

  container.addEventListener('touchend', () => {
    if (!pulling) return;
    pulling = false;
    if (dragY >= PULL_TRIGGER_PX) {
      refreshing = true;
      indicator.classList.add('loading');
      indicator.style.height = PULL_TRIGGER_PX + 'px';
      spinner.style.transform = '';
      gtag('event', 'pull_to_refresh', { device: getDeviceType() });
      loadFromSheet({ silent: true, trigger: 'pull' }).finally(() => {
        refreshing = false;
        indicator.classList.remove('loading');
        setIndicatorHeight(0);
      });
    } else {
      setIndicatorHeight(0);
    }
  });

  container.addEventListener('touchcancel', () => {
    if (refreshing) return;
    pulling = false;
    setIndicatorHeight(0);
  });
})();

    // 初始化
    initTopBarScroll();
    setView('grid');
    loadFromSheet();

