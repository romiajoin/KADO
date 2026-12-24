// api/event.js
//
// 單一活動頁 /events/<永久ID>（見 vercel.json 的 rewrite）。整頁由伺服器輸出，不用等 JS 就有完整內容，
// 每檔活動有自己的 title／description／canonical／結構化資料，才能各自被搜尋引擎收錄。
//
// - 一檔活動多個地點：合併成一頁，正式網址用 group.permId；用其他地點的 ID 進來會 308 轉到正式網址
// - 找不到 ID：404；抓不到試算表：503（不能回 404，否則 Google 會把頁面移除）
// - 訪客人數 bar 跟其他頁一樣每次載入 +1（js/shared/visitor.js，爬蟲由 Worker 排除）；404／503 頁不顯示也不計
// - 「相關機台」與分享按鈕由 js/pages/event/event-page.js 補上，沿用前端既有的比對邏輯

const fs = require('fs');
const path = require('path');
const {
  SITE_URL, fetchEventRows, fetchMachines, escapeHtml, isoDate, todayNumTaipei,
  buildGroups, locationLabels, findGroupByPermId, eventPath, eventPathForLocation, groupImages, fullAddress,
} = require('./_lib/events.js');
const {
  shell, searchFormHtml, jsonForScript, breadcrumbScript, EVENTS_CRUMB, placeSummary, infoRow, galleryHtml, GMAPS_ICON_SVG, eventCardHtml, topicTagsHtml, messagePage, notFoundPage, keepUtm,
} = require('./_lib/page.js');
const { topicKey, buildTopics, topicsForEvent } = require('./_lib/topics.js');
const { lastUpdatedHtml } = require('./_lib/last-updated.js');

const DEFAULT_OG_IMAGE_URL = `${SITE_URL}/images/event-og.jpg`;
const CACHE_OK = 'public, max-age=0, must-revalidate, s-maxage=300, stale-while-revalidate=86400';
const RELATED_MAX = 6;

// Google 的活動規範排除促銷類內容，這兩類（特典、品牌聯名）多半是購物優惠，不標成 Event
const NON_EVENT_CATEGORIES = ['特典活動', '聯名活動'];

// 活動類型的顏色直接取自 js/core/events-data.js 的 EVENT_CATEGORIES（前端是 ES Module，這裡無法 import，
// 所以用讀檔的方式），新增類型或改色只要改那一份。找不到就用跟前端相同的預設色
let categoryColors = null;
function categoryColor(label) {
  if (!categoryColors) {
    categoryColors = new Map();
    try {
      const src = fs.readFileSync(path.join(process.cwd(), 'js/core/events-data.js'), 'utf-8');
      for (const m of src.matchAll(/label:\s*'([^']+)',\s*color:\s*'(#[0-9A-Fa-f]{3,8})'/g)) categoryColors.set(m[1], m[2]);
    } catch (err) {
      console.error('讀取活動類型顏色失敗：', err);
    }
  }
  return categoryColors.get(label) || 'var(--fill-gray)';
}

// N 欄分享圖湊滿四張才算有專屬圖（規則同 api/event-share.js），否則用預設分享圖。
// 活動自己的圖只放在頁面內容和結構化資料，不當分享圖
function ogImage(group) {
  const parts = (group.locations.find((l) => l.shareImage) || { shareImage: '' }).shareImage
    .split(/[,、]/).map((s) => s.trim()).filter(Boolean);
  if (parts.length >= 4) return parts[0];
  return DEFAULT_OG_IMAGE_URL;
}

// 沒有可輸出的內容時回傳 null
function structuredData(group, url, description) {
  const places = group.locations.filter((l) => l.addr).map((l) => ({
    '@type': 'Place',
    name: l.venue || l.addr,
    address: {
      '@type': 'PostalAddress',
      streetAddress: l.addr,
      ...(l.city ? { addressRegion: l.city } : {}),
      addressCountry: 'TW',
    },
    ...(Number.isFinite(l.lat) && Number.isFinite(l.lng)
      ? { geo: { '@type': 'GeoCoordinates', latitude: l.lat, longitude: l.lng } } : {}),
  }));
  // location 是必填，沒有任何地址就不輸出 Event，避免 Search Console 報錯
  if (!places.length || NON_EVENT_CATEGORIES.includes(group.category)) return null;
  const images = groupImages(group, 1200, 'jpg');
  return {
    '@context': 'https://schema.org',
    '@type': 'Event',
    '@id': `${url}#event`,
    name: group.title,
    url,
    description,
    startDate: isoDate(group.start),
    endDate: isoDate(group.end),
    eventStatus: 'https://schema.org/EventScheduled',
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    location: places.length === 1 ? places[0] : places,
    ...(images.length ? { image: images } : {}),
  };
}

// 多地點用分頁切換（同活動彈窗），一次只顯示一個。每個地點的內容都已經在 HTML 裡，搜尋引擎讀得到；
// 切換由 js/pages/event/event-page.js 處理，沒有 JS 時用 <noscript> 全部攤開。
function locationTabsHtml(group) {
  const labels = locationLabels(group);
  return `<div class="ev-tabs" role="tablist" aria-label="活動地點">${group.locations.map((l, i) => {
    const id = escapeHtml(l.permId);
    return `<button type="button" class="ev-tab" role="tab" id="tab-${id}" aria-controls="loc-${id}" aria-selected="${i === 0}"${i ? ' tabindex="-1"' : ''}>${escapeHtml(labels[i])}</button>`;
  }).join('')}</div>
        <noscript><style>.ev-tabs{display:none}.ev-location[hidden]{display:block}</style></noscript>`;
}


// 作品超過 4 個先收合，規則同彈窗的 characterChipsHtml()；展開由 event-page.js 處理，全部名稱都已在 HTML 裡
const CHARACTER_LIMIT = 4;
function charactersHtml(characters, ipTopics) {
  const links = characters.map((c) => `<a class="popup-character-link" href="${ipTopics.get(topicKey(c)).path}">${escapeHtml(c)}</a>`); // 連到作品頁（api/topic.js）
  const rest = links.slice(CHARACTER_LIMIT);
  return links.slice(0, CHARACTER_LIMIT).join('、')
    + (rest.length ? `<span class="ev-works-rest" hidden>、${rest.join('、')}</span> <button type="button" class="ev-works-toggle" data-count="${rest.length}">+${rest.length} 作品</button>` : '');
}


// 欄位順序跟活動彈窗一致。相關機台放在操作列後面自成一區，內容由 event-page.js 補上，沒有機台就不顯示
function locationHtml(l, i, multi, group, ipTopics) {
  const addr = fullAddress(l);
  const maps = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(addr || l.venue || group.title)}`;
  const note = /^https?:\/\//i.test(l.note)
    ? `<a class="popup-character-link ev-note-link" href="${escapeHtml(l.note)}" target="_blank" rel="noopener">查看</a>` : '';
  return `
      <section class="ev-location" id="loc-${escapeHtml(l.permId)}"${multi ? ` role="tabpanel" aria-labelledby="tab-${escapeHtml(l.permId)}"${i ? ' hidden' : ''}` : ''}>
        <dl class="info-list">
          ${infoRow('場地', escapeHtml(l.venue))}
          ${infoRow('地址', escapeHtml(addr))}
          ${infoRow('作品', charactersHtml(l.characters, ipTopics))}
          ${infoRow('營業時間', escapeHtml(l.hours))}
          ${infoRow('更多資訊', note)}
        </dl>
        <div class="popup-actions info-actions">
          <a class="popup-gmaps-link ev-maps" href="${escapeHtml(maps)}" target="_blank" rel="noopener">${GMAPS_ICON_SVG} 在 Google Maps 開啟</a>
          <button type="button" class="popup-share-btn ev-share" hidden>分享</button>
        </div>
        <div class="ev-machines" data-perm-id="${escapeHtml(l.permId)}" hidden></div>
      </section>`;
}

// 其他還沒結束的活動：同作品優先，再補同縣市；讓每個活動頁彼此有連結，也多給讀者一個去處
function relatedGroups(group, groups, today) {
  const pool = groups.filter((g) => g !== group && g.permId && g.end >= today).sort((a, b) => a.end - b.end);
  const sameIp = pool.filter((g) => g.characters.some((c) => group.characters.includes(c)));
  const sameCity = pool.filter((g) => !sameIp.includes(g) && g.cities.some((c) => group.cities.includes(c)));
  return [...sameIp, ...sameCity].slice(0, RELATED_MAX);
}

function renderEventPage(group, groups, updated) {
  const url = SITE_URL + eventPath(group.permId);
  const today = todayNumTaipei();
  const ended = group.end < today;
  const place = placeSummary(group);
  const multi = group.locations.length > 1;
  const titleTag = `${group.title}${place ? `｜${place}` : ''}｜KADO！`;
  const description = `${group.title}，${group.category ? `${group.category}，` : ''}期間：${group.period}`
    + `${place ? `，地點：${place}` : ''}${multi ? `，共 ${group.locations.length} 個地點` : ''}。`
    + `${ended ? '活動已結束。' : '查看地址、作品與活動詳情。'}`;
  const og = ogImage(group);
  const images = groupImages(group, 800);
  const e = escapeHtml;

  const eventData = structuredData(group, url, description);
  const head = `<title>${e(titleTag)}</title>
  <meta name="description" content="${e(description)}">
  <link rel="canonical" href="${e(url)}">
  <meta property="og:title" content="${e(group.title)}">
  <meta property="og:description" content="${e(description)}">
  <meta property="og:image" content="${e(og)}">
  <meta property="og:url" content="${e(url)}">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="KADO！動漫活動・抽卡機">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${e(group.title)}">
  <meta name="twitter:description" content="${e(description)}">
  <meta name="twitter:image" content="${e(og)}">${eventData ? `\n  <script type="application/ld+json">${jsonForScript(eventData)}</script>` : ''}
  ${breadcrumbScript([EVENTS_CRUMB, [group.title, url]])}`;

  const related = relatedGroups(group, groups, today);
  // 放在「更多動漫活動」區塊裡；沒有其他活動時區塊不會出現，按鈕就直接放在頁面底部
  // 底部的作品／縣市標籤，標題跟著實際有的種類變（活動太少的作品不會列出）
  const topics = topicsForEvent(group, groups);
  const ipTopics = buildTopics('ip', groups);
  const kinds = [['ip', '作品'], ['city', '縣市']].filter(([kind]) => topics.some((t) => t.kind === kind)).map(([, label]) => label);
  const topicsTitle = `依${kinds.join('、')}看活動`;
  const allLink = '<p class="ev-all"><a href="/events">查看所有動漫活動</a></p>';
  const body = `<div class="ev-toolbar">${searchFormHtml('desktop')}</div>
  <main class="ev-main">
    <article class="ev-article">
      ${galleryHtml(images, { alt: group.title, label: '活動圖片', eager: true })}
      <div class="ev-detail">
        <div class="ev-badges">
          ${group.category ? `<span class="type-badge ev-category" style="--category-color:${categoryColor(group.category)}">${e(group.category)}</span>` : ''}
          <span class="ending-badge${ended ? ' ev-ended' : ''}" id="evBadge"${ended ? '' : ' hidden'}>${ended ? '已結束' : ''}</span>
        </div>
        <h1>${e(group.title)}</h1>
        <dl class="info-list ev-date">${infoRow('日期', e(group.period))}</dl>
        ${multi ? locationTabsHtml(group) : ''}
        ${group.locations.map((l, i) => locationHtml(l, i, multi, group, ipTopics)).join('')}
      </div>
    </article>
    ${related.length ? `<section class="ev-related">
      <h2>更多動漫活動</h2>
      <ul>${related.map((g) => eventCardHtml(g)).join('')}
      </ul>
      ${allLink}
    </section>` : allLink}
    ${topicTagsHtml(topicsTitle, topics, (t) => t.groups.filter((g) => g.end >= today).length)}
  </main>`;

  // 給 event-page.js 比對相關機台用（欄位名稱同前端 allEvents）
  const clientData = {
    title: group.title,
    url,
    period: group.period,
    end: isoDate(group.end),
    locations: group.locations.map((l) => ({
      id: l.id, permId: l.permId, title: group.title, period: group.period,
      venue: l.venue, city: l.city, lat: l.lat, lng: l.lng,
    })),
  };
  const scripts = `<script type="application/json" id="evData">${jsonForScript(clientData)}</script>
  <script type="module" src="/js/pages/event/event-page.js"></script>
  <script type="module" src="/js/shared/visitor.js"></script>`;
  return shell({ head, body, scripts, banner: true, page: 'event_page', updated });
}

module.exports = async function handler(req, res) {
  const id = String(req.query.id || '');
  res.setHeader('Content-Type', 'text/html; charset=utf-8');

  // 機台資料只用來比對「最後更新」時間，抓不到就只看活動的時間
  const [rows, machines] = await Promise.all([fetchEventRows(8000), fetchMachines(3000)]);
  if (!rows) {
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('Retry-After', '600');
    res.status(503).send(messagePage('活動資料暫時無法載入', '請稍後再試一次。'));
    return;
  }

  const groups = buildGroups(rows);
  const group = findGroupByPermId(groups, id);
  if (!group) {
    // 快取短一點：剛新增的活動，試算表公開版要過幾分鐘才會更新
    res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate, s-maxage=60');
    res.status(404).send(notFoundPage('找不到這個活動', '這檔活動好像不見了', '活動資訊可能已經下架，或網址有誤。', 'event'));
    return;
  }

  res.setHeader('Cache-Control', CACHE_OK);
  if (id !== group.permId) {
    res.setHeader('Location', keepUtm(eventPathForLocation(group, id), req.query));
    res.status(308).send('');
    return;
  }
  res.status(200).send(renderEventPage(group, groups, lastUpdatedHtml(rows, machines)));
};
