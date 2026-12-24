// event-page.js — 單一活動頁（/events/<永久ID>，HTML 由 api/event.js 輸出）的互動部分。
// 頁面主要內容不依賴這支；這裡只補狀態標籤、分享、作品展開、地點分頁切換與相關機台。

import { getDeviceType, getEndingBadge, MACHINE_TYPE_BADGE_ICON, machineTypeClass, SHARE_BTN_ICON_SVG, withShareUtm } from '../../shared/utils.js';
import { initGallery } from '../../shared/gallery.js';
import { loadMachines } from '../../core/machines-data.js';
import { findRelatedMachines } from '../../core/event-match.js';

const data = JSON.parse(document.getElementById('evData').textContent);
const eventId = data.locations.map((l) => l.id).join('+');
const track = (name, params = {}) => gtag('event', name, { event_id: eventId, source: 'event_page', device: getDeviceType(), ...params });

// 狀態標籤規則同卡片與彈窗：快結束顯示黃色倒數、結束後顯示灰色「已結束」，其他時候不顯示。
// 在瀏覽器算，因為 HTML 有 CDN 快取，伺服器算的倒數天數可能是昨天的
const badge = document.getElementById('evBadge');
const now = new Date();
const todayIso = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
const ended = data.end < todayIso;
badge.textContent = ended ? '已結束' : (getEndingBadge(data.period) || '');
badge.classList.toggle('ev-ended', ended);
badge.hidden = !badge.textContent;

// 每個地點的操作列各有一顆分享鈕（同彈窗），分享的都是這檔活動的網址
const SHARE_LABEL = `${SHARE_BTN_ICON_SVG} 分享`; // 圖示放左邊，跟旁邊的 Google Maps 按鈕一致
if (navigator.share || navigator.clipboard) {
  document.querySelectorAll('.ev-share').forEach((btn) => {
    btn.innerHTML = SHARE_LABEL;
    btn.hidden = false;
    btn.addEventListener('click', async () => {
      track('events_share_click');
      const url = withShareUtm(data.url, 'event_page');
      try {
        if (navigator.share) {
          await navigator.share({ title: data.title, url });
          track('events_share_result', { result: 'shared' });
        } else {
          await navigator.clipboard.writeText(url);
          btn.textContent = '已複製連結！';
          setTimeout(() => { btn.innerHTML = SHARE_LABEL; }, 2000);
          track('events_share_result', { result: 'copied' });
        }
      } catch (err) {
        track('events_share_result', { result: err && err.name === 'AbortError' ? 'cancelled' : 'failed' });
      }
    });
  });
}

document.querySelectorAll('.ev-gallery').forEach((gallery) => initGallery(gallery, (params) => track('events_carousel_nav', params)));

document.querySelectorAll('.ev-works-toggle').forEach((btn) => btn.addEventListener('click', () => {
  const rest = btn.parentElement.querySelector('.ev-works-rest');
  rest.hidden = !rest.hidden;
  btn.textContent = rest.hidden ? `+${btn.dataset.count} 作品` : '收合';
  track('character_chips_toggle', { expanded: !rest.hidden });
}));

// 多地點分頁：點標籤或用左右鍵切換；網址帶 #loc-<永久ID>（其他地點的 ID 會被轉來這裡）時直接打開那個地點
const tabs = [...document.querySelectorAll('.ev-tab')];
function selectTab(tab) {
  tabs.forEach((t) => {
    const on = t === tab;
    t.setAttribute('aria-selected', String(on));
    t.tabIndex = on ? 0 : -1;
    document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
  });
}
function switchTab(tab) {
  selectTab(tab);
  track('events_city_tab_switch', { perm_id: data.locations[tabs.indexOf(tab)].permId });
}
tabs.forEach((tab, i) => {
  tab.addEventListener('click', () => switchTab(tab));
  tab.addEventListener('keydown', (e) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const next = tabs[(i + step + tabs.length) % tabs.length];
    next.focus();
    switchTab(next);
  });
});
const hashTab = tabs.find((t) => `#${t.getAttribute('aria-controls')}` === decodeURIComponent(location.hash));
if (hashTab) {
  selectTab(hashTab);
  document.getElementById(hashTab.getAttribute('aria-controls')).scrollIntoView({ block: 'center' });
}

document.querySelectorAll('.ev-search').forEach((form) => form.addEventListener('submit', () => {
  track('events_search', { search_term: form.elements.q.value.trim(), transport_type: 'beacon' });
}));
document.querySelectorAll('.report-link').forEach((a) => a.addEventListener('click', () => track('report_click')));
// event_id 是整檔活動，perm_id 是點的那個地點
const locationPermId = (el) => el.closest('.ev-location').id.replace(/^loc-/, '');
document.querySelectorAll('.ev-maps').forEach((a) => a.addEventListener('click', () => track('gmaps_click', { perm_id: locationPermId(a) })));
document.querySelectorAll('.ev-note-link').forEach((a) => a.addEventListener('click', () => track('event_note_link_click', { perm_id: locationPermId(a) })));
document.querySelectorAll('.ev-location .popup-character-link:not(.ev-note-link)').forEach((a) => a.addEventListener('click', () => track('character_tag_click', { character: a.textContent, transport_type: 'beacon' })));

function machineLink(m) {
  const a = document.createElement('a');
  a.className = 'ev-machine';
  a.href = `/places/${encodeURIComponent(m.permId)}`; // 會轉到那間店的地點頁並選到這一台
  const badge = document.createElement('span');
  badge.className = `type-badge ${machineTypeClass(m.type)}`;
  badge.innerHTML = MACHINE_TYPE_BADGE_ICON[m.type] || '';
  a.append(badge, m.character || m.name);
  a.addEventListener('click', () => track('related_machine_click', { machine_id: m.id, perm_id: m.permId, transport_type: 'beacon' }));
  return a;
}

loadMachines().then((machines) => {
  data.locations.forEach((loc, i) => {
    const related = findRelatedMachines(loc, machines, data.locations);
    const box = document.querySelector(`.ev-machines[data-perm-id="${CSS.escape(loc.permId)}"]`);
    if (!related.length || !box) return;
    const title = document.createElement('div');
    title.className = 'ev-machines-title';
    // 多地點時機台會跟著分頁換，標題帶上地點名稱才看得出來
    title.textContent = `${tabs[i] ? `${tabs[i].textContent}的` : ''}相關機台（${related.length}）`;
    const list = document.createElement('div');
    list.className = 'ev-machines-list';
    list.append(...related.map(machineLink));
    box.append(title, list);
    box.hidden = false;
  });
});
