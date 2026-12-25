// =============================================
// map.js — 地圖核心：Leaflet 地圖／marker／cluster popup／桌面側邊欄
// 拆分階段四（最後一塊）：這是牽連最廣的一塊，幾乎被 grid／sort／filters 都摸過。
//
// 手機（≤991px）的地圖 UI 在 v42 改成「底部卡片輪播＋摘要 sheet」，整塊搬到 map-mobile.js；
// 原本的 peek／mid／full 三段式 bottom sheet（SHEET_PEEK_RATIO／levelHeightPx／initBottomSheet）已移除。
// 這裡的 marker click、點地圖空白處、資料重畫在手機上都轉交給 map-mobile.js 的 onMobile*。
// =============================================

import { getDeviceType, MACHINE_TYPE_BADGE_ICON, machineTypeClass, SHARE_BTN_ICON_SVG, CAROUSEL_CHEVRON_ICON_SVG, CLOSE_BTN_ICON_SVG, machineReportButtonsHtml, GMAPS_PIN_SVG, infoListHtml, formatPerDraw, mapsQuery, worksCountText } from '../shared/utils.js';
import { getEndingBadge, distanceChipHtml } from './grid.js';
import { driveUrlToImage } from '../shared/utils.js';
import { currentFiltered } from '../core/main.js';
import { emptyStateHtml } from '../pages/machines/search.js';
import { machineTitleHtml } from '../core/event-match.js';
import { addBasemap } from './basemap.js';
import { initMobileMapUi, onMobileDataChanged, onMobileMarkerClick, onMobileEmptyMapTap, resetMobileMapUi } from './map-mobile.js';

window.closeDetailPanel = closeDetailPanel; // 給 buildDetailContentHtml 動態產生的 onclick="closeDetailPanel(...)" 用

    export let map = null;
    let markers = [];
    let markerByLocId = {}; // loc.id -> 該機台所屬的 marker（同座標多機共用一個 marker，供列表點擊時對照用）
    let lastSelectedLocId = null; // 關閉詳情、回到列表時，捲到「最後」選中那台的卡片位置（會隨切換不斷更新，不是最一開始點的那張）
    let currentMapData = []; // 目前地圖上繪製的資料集（給側邊欄「預設列表」使用，篩選變動時同步更新）
    let desktopDetailOpen = false; // 桌機側欄正在顯示某台詳情（GA detail_panel_close 用）

    // 給 map-mobile.js 用：目前畫在地圖上的資料集（篩選後）
    export function getCurrentMapData() { return currentMapData; }
    // 地圖 marker 用的圖示（與既有 type-badge 同一套 path，白色描邊圓形，跟 OSM 底圖圖示做出區隔）
    const MARKER_ICON_SVG = {
      '相卡機': '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -960 960 960"><path d="M480-264q72 0 120-49t48-119q0-69-48-118.5T480-600q-72 0-120 49.5T312-432q0 70 48 119t120 49Zm0-72q-42 0-69-27t-27-68q0-40 27-68.5t69-28.5q42 0 69 28.5t27 68.5q0 41-27 68t-69 27ZM168-144q-29 0-50.5-21.5T96-216v-432q0-29 21.5-50.5T168-720h120l50-67q11-14 26-21.5t32-7.5h168q17 0 32 7.5t26 21.5l50 67h120q30 0 51 21.5t21 50.5v432q0 29-21 50.5T792-144H168Z"/></svg>',
      '抽卡機': '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -960 960 960"><path d="m612-404 31-107q3-11-1-22t-14-18l-93-63q-8-5-16.5-2T508-604l-31 107q-3 11 .5 22t13.5 18l93 63q8 5 17 2t11-12ZM168-222l-30-15q-28-13-38-40t3-55l65-140v250Zm148 78q-31 0-53.5-20.5T240-216v-288l134 360h-58Zm206-4q-31 11-56-1t-36-43L259-660q-11-31 .5-56.5T302-753l294-107q31-11 56 .5t36 42.5l172 472q11 31-.5 56T817-253L522-148Z"/></svg>',
    };
    const MARKER_COLOR = { '抽卡機': 'var(--fill-orange)', '相卡機': 'var(--fill-green)' };

    // 依同座標分組後的 locs 陣列，決定 marker 顏色／圖示／是否顯示數量角標
    function createClusterIcon(locs) {
      const types = [...new Set(locs.map(l => l.type))];
      const isSingleType = types.length === 1;
      const color = isSingleType ? (MARKER_COLOR[types[0]] || 'var(--fill-blue)') : 'var(--fill-blue)';
      const iconInner = isSingleType
        ? (MARKER_ICON_SVG[types[0]] || '')
        : `<span class="marker-num">${locs.length}</span>`;
      const countBadge = locs.length > 1 ? `<div class="marker-count">${locs.length}</div>` : '';
      return L.divIcon({
        html: `<div class="marker-pin" style="--marker-color:${color}">${iconInner}${countBadge}</div>`,
        className: 'card-marker',
        iconSize: [32, 32],
        iconAnchor: [16, 16],
        popupAnchor: [0, -18],
      });
    }
    // 底圖圖磚回來前蓋一層圖釘動畫（完整 logo 版留給開場畫面），避免第一次開地圖時看到一片空白。
    // 圖磚載完就淡出；網路慢或圖磚失敗時最多蓋 4 秒，不會一直擋住地圖。
    function showMapLoading(layer) {
      if (!layer) return; // ofm 模式是背景載入、沒有回傳圖層，不顯示
      const el = document.createElement('div');
      el.className = 'map-loading';
      el.innerHTML = '<span class="sk-sr" role="status">地圖載入中…</span><img src="/images/loading-pin.svg" width="80" height="110" alt="" />';
      map.getContainer().appendChild(el);
      let done = false;
      const hide = () => {
        if (done) return;
        done = true;
        el.classList.add('hide');
        setTimeout(() => el.remove(), 300); // 等 CSS 淡出結束
      };
      layer.once('load', hide);
      setTimeout(hide, 4000);
    }

    // =============================================
    // <svg xmlns="http://www.w3.org/2000/svg" height="16px" viewBox="0 -960 960 960" width="16px" fill="currentColor"><path d="M480-191q119-107 179.5-197T720-549q0-105-68.5-174T480-792q-103 0-171.5 69T240-549q0 71 60.5 161T480-191Zm-24.5 67.5Q444-128 433-137q-40-35-86.5-82T260-320q-40-54-66-112.5T168-549q0-134 89-224.5T480-864q133 0 222.5 90.5T792-549q0 58-26.5 117t-66 113q-39.5 54-86 100.5T527-137q-11 9-22.5 13.5T480-119q-13 0-24.5-4.5ZM480-552Zm0 164q62-56 88-81t41-44q14-17 20.5-35.5T636-587q0-35-25.5-60.5T550-673q-21 0-40 9t-30 23q-12-14-30.5-23t-39.5-9q-35 0-60.5 25.5T324-587q0 19 6.5 36t20.5 36q16 21 44 48.5t85 78.5Z"/></svg> 初始化地圖（只一次）
    // =============================================
    // 桌機的毛玻璃頂列蓋在地圖上方：置中與避開 popup 時要扣掉它的高度。手機的地圖在頂列下面，不用扣
    const topInset = () => (isMobileMapLayout() ? 0 : document.getElementById('topBar').offsetHeight);
    // 讓 latlng 落在「看得到的範圍」正中間時，地圖該用的中心點
    function visibleCenter(latlng, zoom) {
      return map.unproject(map.project(latlng, zoom).subtract([0, topInset() / 2]), zoom);
    }

    export function initMap() {
      if (map) return;
      map = L.map('map');
      map.setView(visibleCenter([23.6, 121.0], 8), 8);
      window.map = map; // 給 innerHTML 動態產生的 onclick="map.closePopup()" 用，模組作用域下 map 不會自動變成全域
      const basemapLayer = addBasemap(map); // 底圖：預設 CARTO Positron；加 ?basemap=osm|voyager|ofm 可切換（見 basemap.js）
      showMapLoading(basemapLayer);
      delete L.Icon.Default.prototype._getIconUrl;
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
        iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
        shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
      });
      // 手動 pan-to-fit：Leaflet 原生 autoPan 在 max-height+overflow 下量不準
      // 改在 popupopen 後用 rAF 拿到真實 render 尺寸再算位移
      map.on('popupopen', function(e) {
        const container = e.popup.getElement();
        if (!container) return;
        requestAnimationFrame(() => {
          const mapRect = map.getContainer().getBoundingClientRect();
          const popupRect = container.getBoundingClientRect();
          const pad = 16;
          const top = mapRect.top + topInset();
          let dx = 0, dy = 0;
          if (popupRect.top    < top            + pad) dy = popupRect.top    - top            - pad;
          if (popupRect.bottom > mapRect.bottom - pad) dy = popupRect.bottom - mapRect.bottom + pad;
          if (popupRect.left   < mapRect.left   + pad) dx = popupRect.left   - mapRect.left   - pad;
          if (popupRect.right  > mapRect.right  - pad) dx = popupRect.right  - mapRect.right  + pad;
          if (dx !== 0 || dy !== 0) map.panBy([dx, dy], { animate: true, duration: 0.25 });
        });
      });

      // 點地圖空白處收回 sheet／側邊欄：桌機一律收回；手機只有「有東西可以收」（正在看詳情，或有 popup
      // 開著）才動作，單純瀏覽列表時點地圖空白處不用強制把使用者手動拉開的列表高度收掉。
      map.on('click', () => {
        if (isMobileMapLayout()) { onMobileEmptyMapTap(); return; } // 手機：收 sheet／離開同地點模式（見 map-mobile.js）
        closeDetailPanel(false, 'empty_map_tap');
      });

      // popup 被關閉（不管是側欄 X 觸發的、還是使用者直接再點一次同一個聚合 marker 讓 Leaflet 原生切換關閉）
      // 都順便把側欄／sheet 收回列表，避免「popup 已經關了，畫面卻還停在剛剛那台的詳情」這種不同步的狀態。
      map.on('popupclose', () => {
        if (isMobileMapLayout()) return; // 手機不開 cluster popup，同地點多台改走輪播（map-mobile.js）
        closeDetailPanel(false, 'popup_native_close');
      });

      initMobileMapUi(); // 手機卡片輪播／摘要 sheet／定位按鈕（桌機也會建立 DOM 與 control，只是 CSS 隱藏）

      // 跨過 991px 斷點（平板轉向、拉視窗）：重畫一次，cluster popup 只在桌機綁、桌機側欄列表只在桌機畫
      window.matchMedia('(max-width: 991px)').addEventListener('change', () => {
        if (map) {
          renderMapLocations(currentMapData);
          setTimeout(() => map.invalidateSize(), 50);
        }
      });

      renderMapLocations(currentFiltered); // 0 筆就不放圖釘，顯示找不到
    }

    // =============================================
    // 📍 渲染地圖 markers
    // 同座標的多台機器共用一個 marker（避免完全重疊互相遮蓋），
    // marker 依機台類型上色／加數量角標。
    //
    // 互動模式：
    // - Mobile（≤991px）：交給 map-mobile.js——單一 marker＝輪播重排、該台排第一；
    //   同座標多台＝輪播只留這個地點（不開 Leaflet popup）。
    // - Desktop：Cluster marker（同座標多台機器）用浮動 Leaflet popup 顯示清單；側邊欄固定寬 400 常駐（預設顯示提示文字）；點單一 marker，或 cluster popup 清單裡的項目，
    //   直接在側邊欄顯示完整詳情（popup 不會關閉）；點側邊欄 X 或點地圖空白處都會換回提示文字。
    // =============================================
    export function renderMapLocations(data) {
      if (!map) return;
      markers.forEach(m => map.removeLayer(m));
      markers = [];
      markerByLocId = {};
      currentMapData = data;
      closeDetailPanel(true); // 資料重新渲染（例如篩選條件變了）時，先收掉舊的側邊欄/sheet，改顯示新的預設列表／空狀態，避免內容跟新資料兜不起來
      const mobile = isMobileMapLayout();

      // 依經緯度分組：同一地點（同一商場）常常有好幾台機器共用同一組座標
      const groups = {};
      data.forEach(loc => {
        const key = `${loc.lat},${loc.lng}`;
        (groups[key] = groups[key] || []).push(loc);
      });

      Object.values(groups).forEach(locs => {
        const { lat, lng } = locs[0];
        const marker = L.marker([lat, lng], { icon: createClusterIcon(locs) }).addTo(map);
        markers.push(marker);
        locs.forEach(loc => { markerByLocId[loc.id] = marker; });
        marker.__locs = locs;

        if (locs.length > 1 && !mobile) {
          // （手機不綁：同地點多台改成輪播，見 map-mobile.js；跨過斷點時 initMap 的 matchMedia 監聽會整個重畫）
          // 一開始就綁好 popup（不要等點擊時才延遲綁定）。
          // bindPopup() 本身會自動幫 marker 加上「已開啟就關閉、沒開啟就打開」的內建 click 監聽器，
          // 如果我們自己又手動呼叫 openPopup()，兩邊會在同一次點擊裡互相打架
          // （第一次點沒事，因為內建監聽器是在點擊當下才被加進去、來不及在同一輪觸發；
          //  但只要點過一次之後，兩個監聽器都會生效，變成「我們打開、它馬上關掉」，看起來像沒反應）。
          // 所以這裡只負責綁定內容，開合完全交給 Leaflet 自己的內建行為處理。
          bindClusterPopup(marker, locs);
        }

        marker.on('click', () => {
          // GA: map_marker_click
          gtag('event', 'map_marker_click', {
            machine_id: locs.length === 1 ? locs[0].id : null,
            perm_id: locs.length === 1 ? locs[0].permId : null,
            machine_type: locs.length === 1 ? locs[0].type : null,
            machine_count: locs.length,
            device: getDeviceType(),
          });

          if (isMobileMapLayout()) {
            onMobileMarkerClick(locs);
          } else if (locs.length === 1) {
            map.closePopup();
            openDesktopSidebar(locs[0]);
          }
        });
      });

      if (mobile) onMobileDataChanged(data); // 手機：重排卡片輪播（資料是空的就顯示空狀態）
    }

    // ---- 內容組裝：桌機側邊欄的機台詳情 ----
    function buildDetailContentHtml(loc) {
      const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapsQuery(loc))}`;
      const typeBadge = `<div class="type-badge ${machineTypeClass(loc.type)}">${MACHINE_TYPE_BADGE_ICON[loc.type] || ''} ${loc.type}</div>`;
      const endingBadge = getEndingBadge(loc.limited);
      // badge 群組跟著內容一起捲動；關閉鈕不在這裡，是 app.html 裡 .sidebar 底下的 #detailCloseBtn（捲動區外面，真正固定）
      const headerRow = `
        <div class="modal-badge-row detail-badge-row">
          ${typeBadge}
          ${endingBadge ? `<div class="ending-badge">${endingBadge}</div>` : ''}
        </div>
      `;
      const basicRows = [
        ['日期', loc.limited],
        ['場地', loc.venue],
        ['地址', loc.addr],
        ['作品', loc.character ? `<button type="button" class="popup-character-link" data-character="${loc.character}" data-machine-id="${loc.id}" data-source="map_detail_panel">${loc.character}</button>` : ''],
        ['系列', loc.edition],
      ];

      const imgs = loc.image ? loc.image.split(',').map(s => driveUrlToImage(s.trim())).filter(Boolean) : [];
      let imgHtml = '';
      if (imgs.length === 1) {
        imgHtml = `<div class="popup-img-wrap" data-machine-id="${loc.id}"><img src="${imgs[0]}" class="popup-img" data-lightbox="${imgs[0]}" alt="${loc.name}" /></div>`;
      } else if (imgs.length > 1) {
        const cid = 'detail-carousel-' + loc.id;
        imgHtml = `
          <div class="popup-img-wrap" data-machine-id="${loc.id}">
            <div class="carousel" id="${cid}" data-index="0" data-imgs='${JSON.stringify(imgs)}'>
              <div class="carousel-img-wrap">
                <img src="${imgs[0]}" class="popup-img carousel-img" data-lightbox="${imgs[0]}" alt="${loc.name}" />
              </div>
              <div class="carousel-controls">
                <button class="carousel-btn" data-carousel-action="prev" data-carousel-id="${cid}" aria-label="上一張圖片">${CAROUSEL_CHEVRON_ICON_SVG}</button>
                <span class="carousel-counter">1 / ${imgs.length}</span>
                <button class="carousel-btn carousel-btn-next" data-carousel-action="next" data-carousel-id="${cid}" aria-label="下一張圖片">${CAROUSEL_CHEVRON_ICON_SVG}</button>
              </div>
            </div>
          </div>`;
      }

      return `
        ${headerRow}
        <div class="modal-header">${machineTitleHtml(loc, { source: 'map_detail_panel' })}</div>
        ${infoListHtml([...basicRows, ['價格張數', formatPerDraw(loc.perDraw)], ['營業時間', loc.hours], ['備註', loc.note]])}
        <div class="popup-actions info-actions">
          <a href="${googleMapsUrl}" target="_blank" class="popup-gmaps-link" data-gmaps-track data-machine-id="${loc.id}" data-source="map_detail_panel">${GMAPS_PIN_SVG} 在 Google Maps 開啟</a>
          <button class="popup-share-btn" onclick="shareLocation('${loc.permId}','${loc.id}','map_detail_panel')">${SHARE_BTN_ICON_SVG} 分享</button>
          <a href="/places/${encodeURIComponent(loc.permId)}" class="info-link" data-place-link data-perm-id="${loc.permId}" data-machine-id="${loc.id}" data-source="map_detail_panel">查看完整頁面</a>
        </div>
        ${machineReportButtonsHtml(loc, 'map_detail_panel')}
        ${imgHtml}
      `;
    }

    // ---- Desktop：cluster marker 維持浮動 Leaflet popup（不受這次改版影響）----
    function bindClusterPopup(marker, locs) {
      // 大標題：同座標多台機器如果店名（C欄）都一樣就顯示店名；
      // 店名不一樣就退回顯示場地（D欄）；連場地都沒有才用地址（F欄）
      const uniqueNames = [...new Set(locs.map(l => l.name).filter(Boolean))];
      const venue = uniqueNames.length === 1
        ? uniqueNames[0]
        : (locs[0].venue || locs[0].addr || '');
      const namesAllSame = uniqueNames.length === 1;
      const rowsHtml = locs.map(loc => {
        const primary = loc.character || loc.name; // 優先顯示 IP，沒有 IP 資料時退回顯示活動名稱
        // 店名都一樣的話，大標題已經顯示過了，選項底下不用再重複顯示同一個店名
        const showSub = !namesAllSame && loc.character && loc.name && loc.name !== primary;
        return `
          <button class="cluster-popup-item" type="button" data-loc-id="${loc.id}">
            <div class="type-badge ${machineTypeClass(loc.type)}">${MARKER_ICON_SVG[loc.type] || ''}</div>
            <span class="cluster-popup-item-text">
              <span class="cluster-popup-item-name">${primary}</span>
              ${showSub ? `<span class="cluster-popup-item-sub">${loc.name}</span>` : ''}
            </span>
          </button>`;
      }).join('');

      // 清單直接跟著標題一起組成完整字串綁給 bindPopup，
      // Leaflet 從一開始量測到的就是完整內容，寬度才會抓對，也不需要事後再 update()
      marker.bindPopup(`
        <div>
          <div style="display:flex; align-items:center; justify-content:space-between; gap:12px;">
            <div class="popup-title" style="white-space:nowrap;">${venue}</div>
            <button class="popup-close-btn" style="position:static; flex-shrink:0;" onclick="map.closePopup()" aria-label="關閉">${CLOSE_BTN_ICON_SVG}</button>
          </div>
          <div class="popup-addr" style="margin-top:8px;margin-bottom:12px;color:var(--fill-gray-64);">目前有 ${worksCountText(locs)}</div>
          <div class="cluster-popup-list">${rowsHtml}</div>
        </div>
      `, { maxWidth: 420, autoPan: false, closeButton: false });

      // popupopen 只負責幫已經渲染好的按鈕綁點擊事件，不再碰 innerHTML
      marker.on('popupopen', () => {
        const el = marker.getPopup().getElement();
        if (!el) return;
        el.querySelectorAll('.cluster-popup-item').forEach(btn => {
          if (btn.dataset.bound) return; // 避免同一顆按鈕重複綁定
          btn.dataset.bound = '1';
          btn.addEventListener('click', (e) => {
            // 擋掉冒泡：這個 click 若冒泡到地圖本身，會被「點地圖空白處收起側欄」那個監聽器接住，
            // 導致這裡剛設定好的詳情內容馬上被 closeDetailPanel() 蓋回列表 / 提示文字。
            e.stopPropagation();
            const loc = locs.find(l => String(l.id) === btn.dataset.locId);
            if (!loc) return;
            gtag('event', 'card_click', { machine_id: loc.id, perm_id: loc.permId, machine_name: loc.name, machine_type: loc.type, source: 'map_cluster_popup', device: getDeviceType() });
            // popup 保持開著，側邊欄顯示完整詳情（只有桌機會綁 cluster popup）
            openDesktopSidebar(loc);
          });
        });
      });
    }

    // ---- Desktop：側邊欄固定寬 400 常駐，預設顯示提示文字；點單一 marker，或 cluster popup 清單裡的項目，才會換成詳情 ----
    export function openDesktopSidebar(loc) {
      const listEl = document.getElementById('locationList');
      listEl.classList.remove('card-grid'); // 詳情內容不是卡片清單，不能套用 grid 分欄
      listEl.innerHTML = buildDetailContentHtml(loc);
      document.querySelector('#mapView .sidebar')?.classList.add('detail-open'); // 顯示 #detailCloseBtn
      desktopDetailOpen = true;
      highlightMarker(loc);
      focusMapOnLocation(loc);
      lastSelectedLocId = loc.id;
      if (map) setTimeout(() => map.invalidateSize(), 0);
    }

    // ---- 平移地圖到選中的機台（不論從側欄列表或從 marker 選取，統一走這裡）----
    // 縮放層級太小（看不清街廓）才會放大；使用者已手動調到夠近的層級就保留原樣，不搶著幫他改。
    // 是聚合點（同座標多台）的話，額外打開它的 cluster popup，並把清單裡對應那一項標成選中樣式。
    const FOCUS_MIN_ZOOM = 15;
    function focusMapOnLocation(loc) {
      if (!map) return;
      const marker = markerByLocId[loc.id];
      if (!marker) return;

      const targetZoom = map.getZoom() < FOCUS_MIN_ZOOM ? FOCUS_MIN_ZOOM + 1 : map.getZoom();
      map.setView(visibleCenter(marker.getLatLng(), targetZoom), targetZoom, { animate: true, duration: 0.4 });

      const locs = marker.__locs || [];
      if (locs.length > 1) {
        const popup = marker.getPopup();
        // 只有在 popup 還沒開的時候才呼叫 openPopup()：對已開啟的 popup 再開一次，
        // Leaflet 會把內容重新產生（按鈕變成全新 DOM 節點），導致其他項目原本綁好的點擊事件失效。
        if (popup && !popup.isOpen()) {
          marker.openPopup();
        }
        const popupEl = popup && popup.getElement();
        if (popupEl) {
          let selectedBtn = null;
          popupEl.querySelectorAll('.cluster-popup-item').forEach(btn => {
            const isSelected = btn.dataset.locId === String(loc.id);
            btn.classList.toggle('selected', isSelected);
            if (isSelected) selectedBtn = btn;
          });
          // popup 清單本身有獨立捲軸（.cluster-popup-list），選中項若在下方會被擋住看不到，
          // 捲進來讓使用者不用自己往下滑確認選到哪一項。
          if (selectedBtn) selectedBtn.scrollIntoView({ block: 'nearest' });
        }
      }
    }

    // ---- 共用：清空側邊欄詳情，回到列表 ----
    // Desktop：側邊欄固定常駐，只是內容換回列表。
    // Mobile：收掉摘要 sheet／同地點模式（map-mobile.js）；側邊欄在手機是隱藏的，不畫列表。
    // forcePeek（參數名沿用舊版）＝篩選／搜尋條件改變觸發的重置，不算使用者主動關閉、不送 GA。
    let closingDetailPanel = false; // 防重入：map.closePopup() 會同步觸發 popupclose，那個監聽器也會呼叫這裡，沒擋住會無限遞迴
    export function closeDetailPanel(forcePeek, method) {
      if (closingDetailPanel) return;
      closingDetailPanel = true;
      // 只在「真的正在看某台機台詳情」時才算一次使用者主動關閉；篩選/搜尋改變觸發的重置（forcePeek）
      // 是別的事件在管的事，不是使用者主動關閉這個動作本身，不重複記錄。
      if (!forcePeek && method && desktopDetailOpen && !isMobileMapLayout()) {
        gtag('event', 'detail_panel_close', { method, device: getDeviceType() });
      }
      desktopDetailOpen = false;
      document.querySelector('#mapView .sidebar')?.classList.remove('detail-open');
      document.querySelectorAll('.card-marker.selected').forEach(el => el.classList.remove('selected'));
      if (map) map.closePopup(); // 側欄收回時，順便關掉任何還開著的 cluster popup，兩者維持同步
      if (isMobileMapLayout()) {
        resetMobileMapUi();
        // 手機側邊欄隱藏、不畫列表；資料已經到了就清掉裡面的 skeleton，
        // 不然 main.js loadFromSheet() 每次背景刷新看到 skeleton 都會重畫地圖、把使用者正在看的輪播重設
        const list = document.getElementById('locationList');
        if (list && currentMapData.length && list.querySelector('.sk-card')) list.innerHTML = '';
      } else {
        renderDesktopDefaultPanel();
      }
      if (map) setTimeout(() => map.invalidateSize(), 320);
      closingDetailPanel = false;
    }

    // ---- Desktop 預設狀態：沒有選中任何機台時，側邊欄顯示目前篩選結果的卡片列表 ----
    // （沒有結果時顯示空狀態文字）。點列表卡片＝點 marker，直接切到該機台的完整詳情。
    function renderDesktopDefaultPanel() {
      const list = document.getElementById('locationList');
      if (!list) return;
      if (!currentMapData.length) {
        if (!document.documentElement.classList.contains('data-ready') && list.querySelector('.sk-card')) return; // 資料還沒回來：保留 skeleton，不要先顯示「找不到」
        list.classList.remove('card-grid');
        list.innerHTML = emptyStateHtml(); // 說明和建議按鈕同列表模式
        return;
      }
      list.classList.add('card-grid'); // 卡片清單才依寬度自動算欄數
      list.innerHTML = currentMapData.map(loc => buildSidebarListCardHtml(loc)).join('');
      bindSidebarListCardEvents(list);
      restoreListScrollPosition(list);
    }

    // ---- 共用：回到列表時，把最後選中的那張卡片捲到畫面上方（不是還原成點擊當下的原始畫面）。
    // lastSelectedLocId 每次選中都會更新（不管是列表點的、marker 點的、還是在 popup 裡切換到別的 IP），
    // 所以這裡永遠捲到「最後」選中的那一張，不是最一開始點的那一張。----
    function restoreListScrollPosition(list) {
      if (lastSelectedLocId) {
        const card = list.querySelector(`.loc-card[data-loc-id="${lastSelectedLocId}"]`);
        if (card) card.scrollIntoView({ block: 'start' });
        lastSelectedLocId = null;
      }
    }

    // ---- 側邊欄列表卡片：只顯示挑選機台需要的最少資訊（badge／名稱／期間／tags），
    // 詳細內容（地址、圖片、分享...）留給點選後的完整詳情面板，避免列表跟詳情重複 ----
    function buildSidebarListCardHtml(loc) {
      const typeBadge = `<div class="type-badge ${machineTypeClass(loc.type)}">${MACHINE_TYPE_BADGE_ICON[loc.type] || ''} ${loc.type}</div>`;
      const endingBadge = getEndingBadge(loc.limited);
      return `
        <div class="loc-card" data-loc-id="${loc.id}">
          <div class="card-badge-row">
            <div class="card-type-badges">${typeBadge}${distanceChipHtml(loc)}</div>
            ${endingBadge ? `<div class="ending-badge">${endingBadge}</div>` : ''}
          </div>
          <div class="loc-name">${loc.name}</div>
          ${loc.limited ? `<div class="loc-limited">期間限定：${loc.limited}</div>` : ''}
          <div class="loc-tags">
            ${loc.city ? `<span class="tag">${loc.city}</span>` : ''}
            ${loc.venue ? `<span class="tag">${loc.venue}</span>` : ''}
            ${loc.character ? `<span class="tag tag-work">${loc.character}</span>` : ''}
          </div>
        </div>`;
    }

    function bindSidebarListCardEvents(container) {
      container.querySelectorAll('.loc-card').forEach(card => {
        card.addEventListener('click', () => {
          const loc = currentMapData.find(l => String(l.id) === card.dataset.locId);
          if (!loc) return;
          gtag('event', 'card_click', {
            machine_id: loc.id,
            perm_id: loc.permId,
            machine_name: loc.name,
            machine_type: loc.type,
            source: 'map_sidebar_list',
            device: getDeviceType(),
          });
          openDesktopSidebar(loc); // 側邊欄列表只在桌機看得到
        });
      });
    }

    export function highlightMarker(loc) {
      document.querySelectorAll('.card-marker.selected').forEach(el => el.classList.remove('selected'));
      const marker = markerByLocId[loc.id];
      if (!marker) return;
      const el = marker.getElement();
      if (el) el.classList.add('selected');
    }

    // 判斷目前是不是走 mobile 地圖版型：跟篩選器的 isMobileFilterLayout() 統一用同一條 991px 分界線，
    // 跟 getDeviceType()（用 pointer:coarse 判斷、給 GA 用）分開，
    // 避免「觸控筆電＋寬螢幕」這種邊界情況兩邊判斷對不上。
    export function isMobileMapLayout() {
      return window.matchMedia('(max-width: 991px)').matches;
    }

