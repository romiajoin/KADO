// place-page.js — 機台地點頁（/places/<店名>，HTML 由 api/place.js 輸出）的互動部分。
// 頁面內容不依賴這支；這裡處理機台切換、圖片切換與放大、分享、回報按鈕、倒數標籤與 GA 事件。

import {
  getDeviceType, getEndingBadge, SHARE_BTN_ICON_SVG, createLightbox, machineReportButtonsHtml, handleMachineReportClick, withShareUtm,
} from '../../shared/utils.js';
import { initGallery } from '../../shared/gallery.js';

const data = JSON.parse(document.getElementById('plData').textContent);
const { machines } = data;
const SOURCE = 'place_page';
let current = 0;
const track = (name, params = {}) => gtag('event', name, { machine_id: machines[current].id, perm_id: machines[current].permId, source: SOURCE, device: getDeviceType(), ...params });

// 快結束的倒數標籤：在瀏覽器算，HTML 有 CDN 快取，伺服器算的天數可能是昨天的。「已結束」由伺服器輸出
const endingText = getEndingBadge(data.limited);
if (endingText) {
  const badge = document.getElementById('plBadge');
  badge.textContent = endingText;
  badge.classList.remove('ev-ended');
  badge.hidden = false;
}

const panels = [...document.querySelectorAll('.pl-machine')];
panels.forEach((panel, i) => {
  const report = panel.querySelector('.pl-report');
  if (report) report.innerHTML = machineReportButtonsHtml(machines[i], SOURCE);
  const gallery = panel.querySelector('.ev-gallery');
  if (gallery) initGallery(gallery, (params) => track('carousel_nav', params));
});

// ---- 左欄（平板以上）捲動時停在畫面上；比畫面高的時候改成「底部貼齊畫面底部才停住」，才看得完 ----
const leftCol = document.querySelector('.pl-panels, .pl-single > :not(.pl-head)');
const nav = document.querySelector('.app-nav');
function fitSticky() {
  leftCol.style.top = '';
  const { position, top: cssTop } = getComputedStyle(leftCol);
  if (position !== 'sticky') return; // 手機不固定
  const top = parseFloat(cssTop);
  const navTop = nav.getBoundingClientRect().top;
  const bottom = navTop > innerHeight / 2 ? navTop : innerHeight; // 平板直放的主導覽在畫面底部
  const room = bottom - 16 - leftCol.offsetHeight;
  if (room < top) leftCol.style.top = `${room}px`;
}
new ResizeObserver(fitSticky).observe(leftCol);
addEventListener('resize', fitSticky);

// ---- 機台切換。網址的 #m-<永久ID> 會跟著換，複製網址或重新整理都停在同一台 ----
const hashOf = (i) => `#m-${encodeURIComponent(machines[i].permId)}`;
const chips = [...document.querySelectorAll('.work-chip')];
const row = document.querySelector('.modal-works');

function centerChip(behavior) {
  const chip = chips[current].getBoundingClientRect();
  const box = row.getBoundingClientRect();
  row.scrollTo({ left: row.scrollLeft + chip.left - box.left - (box.width - chip.width) / 2, behavior });
}

function select(index, behavior = 'smooth') {
  current = index;
  chips.forEach((chip, i) => {
    chip.classList.toggle('active', i === index);
    chip.setAttribute('aria-selected', String(i === index));
    chip.tabIndex = i === index ? 0 : -1;
  });
  panels.forEach((panel, i) => { panel.hidden = i !== index; });
  centerChip(behavior);
}

function switchTo(index) {
  if (index === current) return;
  select(index);
  history.replaceState(history.state, '', hashOf(index));
  track('modal_work_switch'); // 沿用原本彈窗的事件名稱，報表數字才接得起來
}

if (chips.length) {
  chips.forEach((chip, i) => {
    chip.addEventListener('click', () => switchTo(i));
    chip.addEventListener('keydown', (e) => {
      const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (!step) return;
      e.preventDefault();
      const next = (i + step + chips.length) % chips.length;
      chips[next].focus({ preventScroll: true });
      switchTo(next);
    });
  });

  const wrap = document.querySelector('.modal-works-wrap');
  const [prev, next] = wrap.querySelectorAll('.modal-works-nav-btn');
  const updateNav = () => {
    wrap.classList.toggle('has-overflow', row.scrollWidth > row.clientWidth + 1);
    prev.disabled = row.scrollLeft <= 0;
    next.disabled = row.scrollLeft + row.clientWidth >= row.scrollWidth - 1;
  };
  row.addEventListener('scroll', updateNav, { passive: true });
  new ResizeObserver(updateNav).observe(row);
  [prev, next].forEach((btn) => btn.addEventListener('click', () => {
    row.scrollBy({ left: (btn === prev ? -1 : 1) * row.clientWidth * 0.6, behavior: 'smooth' });
    track('modal_works_nav_click', { direction: btn.dataset.nav });
  }));

  const selectFromHash = () => {
    const index = machines.findIndex((m, i) => hashOf(i) === location.hash);
    if (index > 0 || (index === 0 && current !== 0)) select(index, 'instant');
  };
  selectFromHash();
  addEventListener('hashchange', selectFromHash);
}

// ---- 分享：選到第一台以外的機台時，網址帶上那一台 ----
const SHARE_LABEL = `${SHARE_BTN_ICON_SVG} 分享`;
const shareBtn = document.getElementById('plShare');
if (navigator.share || navigator.clipboard) {
  shareBtn.innerHTML = SHARE_LABEL;
  shareBtn.hidden = false;
  shareBtn.addEventListener('click', async () => {
    track('share_click');
    const url = withShareUtm(data.url + (current ? hashOf(current) : ''), SOURCE);
    try {
      if (navigator.share) {
        await navigator.share({ title: data.name, url });
        track('share_result', { result: 'shared' });
      } else {
        await navigator.clipboard.writeText(url);
        shareBtn.textContent = '已複製連結！';
        setTimeout(() => { shareBtn.innerHTML = SHARE_LABEL; }, 2000);
        track('share_result', { result: 'copied' });
      }
    } catch (err) {
      track('share_result', { result: err && err.name === 'AbortError' ? 'cancelled' : 'failed' });
    }
  });
}

// ---- 圖片放大 ----
const lightbox = createLightbox('plLightbox', 'plLightboxImg');
document.getElementById('plLightbox').addEventListener('click', lightbox.close);
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') lightbox.close(); });

document.addEventListener('click', (e) => {
  if (handleMachineReportClick(e)) return;
  const img = e.target.closest('.pl-machine .ev-images img');
  if (img) {
    lightbox.open(img.currentSrc || img.src);
    track('lightbox_open');
  }
});

document.getElementById('plEvent')?.addEventListener('click', () => track('event_title_click', { transport_type: 'beacon' }));
document.getElementById('plMaps').addEventListener('click', () => track('gmaps_click'));
document.querySelectorAll('.pl-machine .popup-character-link').forEach((a) => a.addEventListener('click', () => track('character_tag_click', { character: a.textContent, transport_type: 'beacon' })));
document.querySelectorAll('.ev-search').forEach((form) => form.addEventListener('submit', () => {
  track('search', { search_term: form.elements.q.value.trim(), transport_type: 'beacon' });
}));
document.querySelectorAll('.report-link').forEach((a) => a.addEventListener('click', () => track('report_click')));
