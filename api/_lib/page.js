// api/_lib/page.js
//
// 伺服器輸出頁面的共用外框與元件：單一活動頁（api/event.js）、作品／縣市頁（api/topic.js）、機台地點頁（api/place.js）共用。

const fs = require('fs');
const path = require('path');
const { SITE_URL, escapeHtml, eventPath, groupImages } = require('./events.js');

// section：這頁屬於哪個分頁，決定主導覽亮哪一個、搜尋框送去哪裡。
// 主導覽、桌機側欄的「回報表單／關於 KADO／最後更新」與「關於 KADO」彈窗都直接取自 events-app.html，
// 兩邊不會各改各的。選中的那項用 aria-current="true" 而不是 "page"：目前在它的子頁面，外觀同選中、但仍要可以點回總覽
let sharedCache = null;
function sharedHtml() {
  if (sharedCache) return sharedCache;
  const html = fs.readFileSync(path.join(process.cwd(), 'events-app.html'), 'utf-8');
  const pick = (re) => (html.match(re) || [''])[0];
  sharedCache = {
    nav: pick(/<nav class="app-nav"[\s\S]*?<\/nav>/).replace(' aria-current="page"', ''),
    rail: pick(/<a [^>]*class="report-link"[\s\S]*?<\/a>/) + pick(/<a [^>]*id="changelogLinkDesktop"[\s\S]*?<\/a>/),
    about: pick(/<div class="changelog-overlay"[\s\S]*?\n  <\/div>/),
  };
  return sharedCache;
}

// content_group：GA 的頁面類型（內容群組），值就是頁面代號
const gaSnippet = (page) => `<script>
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    gtag('js', new Date());
    gtag('config', 'G-NGGBNKBJB9', { content_group: '${page}' });
    // js_error：只記自己網域的程式（略過瀏覽器外掛與第三方），同一則不重複，每頁最多 3 筆。四份 GA 片段要一起改
    (function () {
      var seen = [];
      function report(message, file) {
        message = String(message).slice(0, 100);
        if (seen.length >= 3 || seen.indexOf(message + file) >= 0) return;
        seen.push(message + file);
        gtag('event', 'js_error', { error_message: message, error_file: file.slice(0, 100) });
      }
      function own(url) { return String(url || '').indexOf(location.origin + '/') === 0; }
      function short(url) { return url.slice(location.origin.length).split('?')[0]; }
      addEventListener('error', function (e) {
        if (e.target && e.target.tagName === 'SCRIPT') { if (own(e.target.src)) report('script load failed', short(e.target.src)); return; }
        if (e.message && own(e.filename)) report(e.message, short(e.filename) + ':' + e.lineno);
      }, true);
      addEventListener('unhandledrejection', function (e) {
        var stack = String((e.reason && e.reason.stack) || '');
        if (stack.indexOf(location.origin + '/') >= 0) report((e.reason && e.reason.message) || e.reason, 'promise');
      });
    })();
    (function () {
      if (location.hostname !== 'kadotw.app') return; // 本機與預覽網址不送 GA；換網域時這裡要一起改
      var loaded = false;
      var evs = ['pointerdown', 'keydown', 'scroll', 'touchstart'];
      function load() {
        if (loaded) return;
        loaded = true;
        evs.forEach(function (e) { removeEventListener(e, load, true); });
        var s = document.createElement('script');
        s.async = true;
        s.src = 'https://www.googletagmanager.com/gtag/js?id=G-NGGBNKBJB9';
        document.head.appendChild(s);
      }
      evs.forEach(function (e) { addEventListener(e, load, { capture: true, passive: true, once: true }); });
      addEventListener('load', function () { window.requestIdleCallback ? requestIdleCallback(load, { timeout: 1000 }) : setTimeout(load, 200); });
    })();
  </script>`;

const visitorBannerHtml = `<div class="top-bar">
    <div class="visitor-banner" id="visitorBanner" data-nosnippet style="visibility:hidden;">
      <span class="vb-pre">已經有 </span><span id="visitorCount">⋯</span><span class="vb-post"> 人來找過抽卡機</span>
    </div>
  </div>`;

const SECTIONS = {
  events: { home: '/events', placeholder: '搜尋 活動、作品、縣市、場地...', label: '搜尋活動、作品、縣市、場地' }, // 文字同 events-app.html
  machines: { home: '/', placeholder: '搜尋 作品、店名、縣市...', label: '搜尋作品、店名、縣市' }, // 文字同 app.html
};
const navHtml = (section) => sharedHtml().nav.replace(`<a href="${SECTIONS[section].home}" class="app-nav-item"`, '$& aria-current="true"');

// 「篩選」按鈕：內容要跟 js/ui/search-panel.js 的 renderFilterButton() 沒選條件時一樣；點了才由 js/shared/inner-search.js 載入篩選面板
const filterButtonHtml = (id) => `<div class="filter-btn" id="${id}"><button type="button" class="filter-btn-main" data-act="open" aria-label="篩選" aria-haspopup="dialog" aria-expanded="false"><svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M3 6h7M15 6h2M3 14h2M10 14h7"/><circle cx="12.5" cy="6" r="2"/><circle cx="7.5" cy="14" r="2"/></svg><span>篩選</span></button></div>`;

// 搜尋框＋「篩選」：外觀沿用總覽頁的 .search-box（css/style.css），送出後到該分頁的總覽顯示結果（?q=關鍵字，兩個總覽頁既有的功能）。
// 用原生表單，沒有 JS 也能用。跟總覽頁一樣桌機、手機各放一個，由 CSS 決定顯示哪個
function searchFormHtml(variant, section = 'events') {
  const { home, placeholder, label } = SECTIONS[section];
  return `<form class="search-box search-box-${variant} ev-search" action="${home}" method="get" role="search">
      <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" height="20px" viewBox="0 -960 960 960" width="20px" fill="currentColor" style="flex-shrink:0"><path d="M384.03-336Q284-336 214-406t-70-170q0-100 70-170t170-70q100 0 170 70t70 170.03q0 40.39-12.5 76.18Q599-464 577-434l214 214q11 11 11 25t-11 25q-11 11-25.5 11T740-170L526-383q-30 22-65.79 34.5-35.79 12.5-76.18 12.5Zm-.03-72q70 0 119-49t49-119q0-70-49-119t-119-49q-70 0-119 49t-49 119q0 70 49 119t119 49Z"/></svg>
      <input type="text" name="q" placeholder="${placeholder}" aria-label="${label}" autocomplete="off" enterkeyhint="search">
    </form>
    ${filterButtonHtml(variant === 'mobile' ? 'innerFilterBtnMobile' : 'innerFilterBtn')}`;
}

// page：頁面代號，寫在 <body data-page>，給 js/shared/page-links.js 當 GA 的 source／from_page
function shell({ head, body, scripts = '', banner = false, section = 'events', page, updated = '' }) {
  const shared = sharedHtml();
  return `<!DOCTYPE html>
<html lang="zh-TW">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <link rel="icon" href="/images/favicon.svg" type="image/svg+xml">
  <link rel="icon" href="/icons/icon-192.png" type="image/png" sizes="192x192">
  <link rel="apple-touch-icon" href="/icons/apple-touch-icon.png">
  ${head}
  ${gaSnippet(page)}
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+TC:wght@400;500;700&family=Space+Mono:wght@400;700&display=swap" rel="stylesheet" media="print" onload="this.media='all'">
  <link rel="stylesheet" href="/css/style.css">
  <link rel="stylesheet" href="/css/event-page.css">
</head>
<body class="event-page${banner ? '' : ' no-banner'}" data-page="${page}">
  ${banner ? visitorBannerHtml : ''}
  <header>
    <a class="logo" href="/" aria-label="回到 KADO 首頁">
      <picture><source media="(min-width: 992px)" srcset="/images/logo-stacked.svg"><img class="logo-icon" src="/images/logo.svg" width="216" height="64" alt=""></picture>
    </a>
    ${searchFormHtml('mobile', section)}
    <div class="header-right" data-nosnippet><div class="header-info" id="lastUpdated">${updated}</div>${shared.rail}</div>
  </header>
  ${navHtml(section)}
  ${body}
  ${shared.about}
  ${scripts}
  <script type="module" src="/js/shared/changelog.js"></script>
  <script type="module" src="/js/shared/back-to-top.js"></script>
  <script type="module" src="/js/shared/page-links.js"></script>
  <script type="module" src="/js/shared/inner-search.js"></script>
  <script type="module" src="/js/shared/logo-hover.js"></script>
</body>
</html>`;
}

// 放進 <script> 的 JSON：跳脫 <，避免試算表文字提早結束 script 標籤
const jsonForScript = (data) => JSON.stringify(data).replace(/</g, '\\u003c');

// 麵包屑結構化資料：只給搜尋引擎讀，畫面上不顯示。items = [[名稱, 網址], …]，不含首頁，最後一個是目前這一頁
const EVENTS_CRUMB = ['動漫活動', `${SITE_URL}/events`];
function breadcrumbScript(items) {
  return `<script type="application/ld+json">${jsonForScript({
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [['KADO！', `${SITE_URL}/`], ...items].map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })),
  })}</script>`;
}

// 彈窗同款的 Google Maps 圖示（js/pages/events/events.js locationSectionHtml()）
const GMAPS_ICON_SVG = '<svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" height="20px" viewBox="0 -960 960 960" width="20px" fill="currentColor"><path d="M480-191q119-107 179.5-197T720-549q0-105-68.5-174T480-792q-103 0-171.5 69T240-549q0 71 60.5 161T480-191Zm-24.5 67.5Q444-128 433-137q-40-35-86.5-82T260-320q-40-54-66-112.5T168-549q0-134 89-224.5T480-864q133 0 222.5 90.5T792-549q0 58-26.5 117t-66 113q-39.5 54-86 100.5T527-137q-11 9-22.5 13.5T480-119q-13 0-24.5-4.5ZM480-552Zm0 164q62-56 88-81t41-44q14-17 20.5-35.5T636-587q0-35-25.5-60.5T550-673q-21 0-40 9t-30 23q-12-14-30.5-23t-39.5-9q-35 0-60.5 25.5T324-587q0 19 6.5 36t20.5 36q16 21 44 48.5t85 78.5Z"/></svg>';

// 一行資訊：左邊灰字標籤、右邊內容，放在 <dl class="info-list"> 裡對齊成表格；沒有內容就不輸出
const infoRow = (label, value) => (value ? `<div class="info-row"><dt>${label}</dt><dd>${value}</dd></div>` : '');

// 活動圖片。超過一張時橫向排成一列、一次看一張：可以直接滑動，箭頭與「1 / 3」由 event-page.js 處理
// （沒有 JS 時按鈕不出現，仍可左右滑動）。圖示同 js/shared/utils.js 的 CAROUSEL_CHEVRON_ICON_SVG
const CHEVRON_ICON_SVG = '<svg viewBox="0 -960 960 960" fill="currentColor" aria-hidden="true"><path d="M560-240 320-480l240-240 56 56-184 184 184 184-56 56Z"/></svg>';
// images：圖片網址；eager：第一張在首屏就會看到，優先載入
function galleryHtml(images, { alt: rawAlt, label, eager = false }) {
  if (!images.length) return '';
  const alt = escapeHtml(rawAlt);
  const list = `<div class="ev-images">${images.map((src, i) => `<img src="${escapeHtml(src)}" alt="${alt}${i ? `（圖 ${i + 1}）` : ''}" ${i || !eager ? 'loading="lazy"' : 'fetchpriority="high"'} decoding="async">`).join('')}</div>`;
  if (images.length === 1) return list;
  return `<div class="ev-gallery" role="group" aria-label="${label}">${list}
        <button type="button" class="ev-gallery-btn" data-step="-1" aria-label="上一張圖片" hidden>${CHEVRON_ICON_SVG}</button>
        <button type="button" class="ev-gallery-btn ev-gallery-next" data-step="1" aria-label="下一張圖片" hidden>${CHEVRON_ICON_SVG}</button>
        <span class="ev-gallery-count">1 / ${images.length}</span>
      </div>`;
}

function placeSummary(group) {
  if (group.locations.length === 1) {
    const l = group.locations[0];
    return [l.city, l.venue].filter(Boolean).join(' ');
  }
  return group.cities.join('、');
}

// 活動卡片（活動頁的「更多動漫活動」、作品／縣市頁共用）；extra 的卡片先收合，按「顯示全部」才出現
function eventCardHtml(g, { place = placeSummary(g), extra = false } = {}) {
  const thumb = groupImages(g, 480)[0];
  return `
        <li${extra ? ' class="ev-extra" hidden' : ''}><a href="${eventPath(g.permId)}">
          <span class="ev-related-media">${thumb ? `<img src="${escapeHtml(thumb)}" alt="" loading="lazy" decoding="async">` : ''}</span>
          <span class="ev-related-title">${escapeHtml(g.title)}</span>
          <span class="ev-related-meta">${escapeHtml(g.period)}</span>
          <span class="ev-related-meta">${escapeHtml(place)}</span>
        </a></li>`;
}

// 頁面底部的作品／縣市標籤（活動頁、縣市頁共用），topics 來自 api/_lib/topics.js；數字是目前的活動數，0 不顯示。沒有標籤就整區不輸出
function topicTagsHtml(title, topics, countOf, unit = '檔活動') {
  if (!topics.length) return '';
  return `<section class="ev-topics">
      <h2>${escapeHtml(title)}</h2>
      <ul>${topics.map((t) => {
    const count = countOf(t);
    return `<li><a href="${t.path}">${escapeHtml(t.name)}${count ? `<span aria-label="${count} ${unit}">${count}</span>` : ''}</a></li>`;
  }).join('')}</ul>
    </section>`;
}

function messagePage(title, text, section = 'events') {
  const more = { events: '查看所有動漫活動', machines: '查看所有機台' }[section];
  return shell({
    head: `<title>${title}｜KADO！</title>\n  <meta name="robots" content="noindex">`,
    body: `<main class="ev-main ev-message"><h1>${title}</h1><p>${text}</p><p class="ev-all"><a href="${SECTIONS[section].home}">${more}</a></p></main>`,
    section,
    page: 'error_page',
  });
}

// 找不到內容：畫面跟全站 404 頁共用同一份，只換文字。type：找不到的是哪一種頁面，給 GA 的 page_not_found 用
function notFoundPage(title, heading, text, type) {
  return fs.readFileSync(path.join(process.cwd(), '404.html'), 'utf-8')
    .replace('找不到這個頁面', title)
    .replace('這台機台好像搬走了', heading)
    .replace('機台資訊可能已經下架，或網址有誤。', text)
    .replace('data-missing-type="page"', `data-missing-type="${type}"`);
}

// 轉址時保留 utm_*（分享連結帶的來源標記），不然 GA 看不出是從分享進來的。target 可以帶 #
function keepUtm(target, query) {
  const params = new URLSearchParams();
  Object.keys(query).filter((k) => /^utm_[a-z]+$/.test(k)).forEach((k) => params.set(k, String(query[k])));
  const qs = params.toString();
  if (!qs) return target;
  const [base, hash] = target.split('#');
  return `${base}?${qs}${hash ? `#${hash}` : ''}`;
}

module.exports = {
  keepUtm, shell, searchFormHtml, jsonForScript, breadcrumbScript, EVENTS_CRUMB, placeSummary, infoRow, galleryHtml, GMAPS_ICON_SVG, eventCardHtml, topicTagsHtml, messagePage, notFoundPage,
};
