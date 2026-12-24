// api/topic.js
//
// 作品頁 /events/ip/<作品>、縣市頁 /events/city/<縣市>（見 vercel.json 的 rewrite）：
// 列出那部作品／那個縣市的活動；有抽卡機、相卡機的話，活動下面放一張連到機台頁（已套用篩選）的卡片。
// 整頁由伺服器輸出，資料都來自試算表，不用另外維護。
//
// - 網址名稱的寫法不同（台北市／臺北市、大小寫）：308 轉到正式網址
// - 沒有任何活動：404；抓不到活動試算表：503（不能回 404，否則 Google 會把頁面移除）
// - 內容太少的頁面加 noindex，規則見 api/_lib/topics.js

const {
  SITE_URL, fetchEventRows, fetchMachines, escapeHtml, dateNum, todayNumTaipei, buildGroups, imageUrl,
} = require('./_lib/events.js');
const { shell, searchFormHtml, breadcrumbScript, EVENTS_CRUMB, placeSummary, eventCardHtml, topicTagsHtml, messagePage, notFoundPage } = require('./_lib/page.js');
const { topicKey, buildTopics, isIndexable } = require('./_lib/topics.js');
const { workPath } = require('./_lib/works.js');
const { lastUpdatedHtml } = require('./_lib/last-updated.js');

const OG_IMAGE_URL = `${SITE_URL}/images/event-og.jpg`;
const CACHE_OK = 'public, max-age=0, must-revalidate, s-maxage=300, stale-while-revalidate=86400';
// 每一區先顯示幾筆，其餘收合（都在 HTML 裡）；桌機一列 3 個、手機一列 2 個，用 6 的倍數才會排滿
const LIVE_VISIBLE = 12;
const PAST_VISIBLE = 6;
const WORKS_MAX = 8;
const PHOTOS_MAX = 3;

const CATEGORY_WORDS = { 'POP-UP': '快閃店', 'CAFÉ / 餐廳': '主題餐廳', '音樂會 / 演唱會': '音樂會', '簽名會 / 見面會': '簽名會' };

const machineEnd = (m) => (m.limited ? dateNum(m.limited.split('～').pop()) || 0 : Infinity); // 沒填期間是常態機台

function sectionHtml({ title, items, visible, itemHtml, className = '' }) {
  const rest = items.length - visible;
  return `
    <section class="ev-related ${className}">
      <h2>${escapeHtml(title)}（${items.length}）</h2>
      <ul>${items.map((item, i) => itemHtml(item, i >= visible)).join('')}
      </ul>${rest > 0 ? `
      <button type="button" class="ev-show-all">顯示其他 ${rest} 個</button>` : ''}
    </section>`;
}

// 抽卡機圖示，同 js/shared/utils.js 的 MACHINE_TYPE_BADGE_ICON
const GACHA_ICON_SVG = '<svg viewBox="0 -960 960 960" fill="currentColor"><path d="m612-404 31-107q3-11-1-22t-14-18l-93-63q-8-5-16.5-2T508-604l-31 107q-3 11 .5 22t13.5 18l93 63q8 5 17 2t11-12ZM168-222l-30-15q-28-13-38-40t3-55l65-140v250Zm148 78q-31 0-53.5-20.5T240-216v-288l134 360h-58Zm206-4q-31 11-56-1t-36-43L259-660q-11-31 .5-56.5T302-753l294-107q31-11 56 .5t36 42.5l172 472q11 31-.5 56T817-253L522-148Z"/></svg>';
const ARROW_ICON_SVG = '<svg class="ev-machines-arrow" viewBox="0 -960 960 960" fill="currentColor" aria-hidden="true"><path d="M504-480 320-664l56-56 240 240-240 240-56-56 184-184Z"/></svg>';

// 挑最多 3 張機台照片：先從不同地點各拿 1 張，不夠再補其他的
function machinePhotos(machines) {
  const firstOfPlace = [...new Map(machines.filter((m) => m.images.length).map((m) => [m.name, m.images[0]])).values()];
  return [...new Set([...firstOfPlace, ...machines.flatMap((m) => m.images)])]
    .map((u) => imageUrl(u, 240)).filter(Boolean).slice(0, PHOTOS_MAX);
}

// 作品連到機台作品頁（/places/ip/…），縣市連到機台列表並套用篩選（網址參數見 js/core/main.js syncSearchUrl()）；目前沒有機台就不輸出。
// 沒有照片時顯示抽卡機圖示；照片載入失敗由 js/pages/event/topic-page.js 拿掉，全部失敗一樣換成圖示
function machinesLinkHtml(topic, machines, today) {
  const namesOf = (m) => (topic.kind === 'city' ? [m.city] : m.characters).filter((name) => topicKey(name) === topicKey(topic.name));
  const list = machines.filter((m) => machineEnd(m) >= today && namesOf(m).length);
  if (!list.length) return '';
  const names = [...new Set(list.flatMap(namesOf))];
  const href = topic.kind === 'ip' ? workPath(names[0]) : `/?city=${names.map(encodeURIComponent).join(',')}`;
  const photos = machinePhotos(list);
  return `
    <a class="ev-machines-link" href="${href}">
      <span class="ev-machines-photos" aria-hidden="true">${photos.map((src) => `<img src="${escapeHtml(src)}" alt="" loading="lazy" decoding="async">`).join('')}<span class="ev-machines-icon"${photos.length ? ' hidden' : ''}>${GACHA_ICON_SVG}</span></span>
      <span class="ev-machines-text"><b>${escapeHtml(topic.name)}的<span>抽卡機 / 相卡機</span></b><span>查看機台地點與地圖</span></span>
      ${ARROW_ICON_SVG}
    </a>`;
}

// formatCity 用來把縣市名稱換成連結（頁面上）；沒給就是純文字（meta description）
function introText(topic, live, past, formatCity = (city) => city) {
  const isCity = topic.kind === 'city';
  const place = isCity ? topic.name : '';
  if (!live.length) return `${place}目前沒有進行中或即將開始的活動，以下是過去的 ${past.length} 檔活動。`;
  const cities = isCity ? [] : [...new Set(live.flatMap((g) => g.cities))];
  return `${place}目前有 ${live.length} 檔進行中或即將開始的活動${cities.length ? `，分布在${cities.map(formatCity).join('、')}` : ''}。`;
}

function renderTopicPage(topic, groups, machines, updated) {
  const today = todayNumTaipei();
  const isCity = topic.kind === 'city';
  const live = topic.groups.filter((g) => g.end >= today).sort((a, b) => a.end - b.end || a.start - b.start);
  const past = topic.groups.filter((g) => g.end < today).sort((a, b) => b.end - a.end);

  const heading = `${topic.name} 動漫活動`;
  // 標題後面接最多的 3 種活動類型
  const wordCount = new Map();
  (live.length ? live : past).forEach((g) => {
    const word = CATEGORY_WORDS[g.category] || g.category;
    if (word) wordCount.set(word, (wordCount.get(word) || 0) + 1);
  });
  const words = [...wordCount].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([word]) => word);
  const title = `${heading}${words.length ? `：${words.join('、')}` : ''}｜KADO！`;
  const intro = introText(topic, live, past);
  const description = `${heading}。${intro}${live.length ? '查看日期、地點與活動詳情。' : ''}`;
  const url = SITE_URL + topic.path;
  const e = escapeHtml;

  const head = `<title>${e(title)}</title>
  <meta name="description" content="${e(description)}">
  <link rel="canonical" href="${e(url)}">${isIndexable(topic) ? '' : '\n  <meta name="robots" content="noindex">'}
  <meta property="og:title" content="${e(heading)}">
  <meta property="og:description" content="${e(description)}">
  <meta property="og:image" content="${OG_IMAGE_URL}">
  <meta property="og:url" content="${e(url)}">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="KADO！動漫活動・抽卡機">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${e(heading)}">
  <meta name="twitter:description" content="${e(description)}">
  <meta name="twitter:image" content="${OG_IMAGE_URL}">
  ${breadcrumbScript([EVENTS_CRUMB, [topic.name, url]])}`;

  // 縣市頁只顯示那個縣市的場地；多縣市活動在作品頁照常列出所有縣市
  const placeIn = (g) => {
    if (!isCity) return placeSummary(g);
    const locations = g.locations.filter((l) => topicKey(l.city) === topicKey(topic.name));
    return locations.length > 1 ? `${topic.name} ${locations.length} 個地點` : placeSummary({ locations, cities: [topic.name] });
  };
  const card = (g, extra) => eventCardHtml(g, { place: placeIn(g), extra });

  // 底部推薦目前活動最多的作品：縣市頁只算那個縣市的活動，作品頁算全部活動、不含自己。同分再比歷來活動總數
  const counted = new Set(isCity ? live : groups.filter((g) => g.end >= today));
  const liveCount = (t) => t.groups.filter((g) => counted.has(g)).length;
  const works = [...buildTopics('ip', groups).values()]
    .filter((t) => isIndexable(t) && liveCount(t) && t.path !== topic.path)
    .sort((a, b) => liveCount(b) - liveCount(a) || b.groups.length - a.groups.length)
    .slice(0, WORKS_MAX);

  // 說明裡的縣市連到縣市頁；活動太少的縣市不連，維持純文字
  const cityTopics = isCity ? new Map() : buildTopics('city', groups);
  const introHtml = introText(topic, live, past, (city) => {
    const t = cityTopics.get(topicKey(city));
    return t && isIndexable(t) ? `<a class="popup-character-link" href="${t.path}">${e(city)}</a>` : e(city);
  });

  const body = `<div class="ev-toolbar">${searchFormHtml('desktop')}</div>
  <main class="ev-main ev-topic">
    <h1>${e(heading)}</h1>
    <p class="ev-topic-intro">${isCity ? e(intro) : introHtml}</p>
    <noscript><style>.ev-extra[hidden]{display:list-item}.ev-show-all{display:none}</style></noscript>
    ${live.length ? sectionHtml({ title: '進行中與即將開始', items: live, visible: LIVE_VISIBLE, itemHtml: card }) : ''}
    ${machinesLinkHtml(topic, machines, today)}
    ${past.length && (!isCity || !live.length) ? sectionHtml({ title: '已結束', items: past, visible: PAST_VISIBLE, itemHtml: card, className: 'ev-past' }) : ''}
    ${topicTagsHtml(isCity ? `${topic.name}有活動的作品` : '其他有活動的作品', works, liveCount)}
  </main>`;

  const scripts = `<script type="module" src="/js/pages/event/topic-page.js"></script>
  <script type="module" src="/js/shared/visitor.js"></script>`;
  return shell({ head, body, scripts, banner: true, page: 'topic_page', updated });
}

module.exports = async function handler(req, res) {
  const kind = req.query.kind === 'city' ? 'city' : 'ip';
  const name = String(req.query.name || '');
  res.setHeader('Content-Type', 'text/html; charset=utf-8');

  const [rows, machines] = await Promise.all([fetchEventRows(8000), fetchMachines(4000)]);
  if (!rows) {
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('Retry-After', '600');
    res.status(503).send(messagePage('活動資料暫時無法載入', '請稍後再試一次。'));
    return;
  }

  const groups = buildGroups(rows);
  const topic = buildTopics(kind, groups).get(topicKey(name));
  if (!topic) {
    res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate, s-maxage=60');
    res.status(404).send(notFoundPage('找不到這個頁面', '這裡還沒有活動', '目前沒有收錄相關的活動，或網址有誤。', `events_${kind}`));
    return;
  }

  // 機台暫時抓不到時照樣顯示活動、只是少了機台連結，所以只快取 1 分鐘
  res.setHeader('Cache-Control', machines ? CACHE_OK : 'public, max-age=0, must-revalidate, s-maxage=60');
  if (`/events/${kind}/${encodeURIComponent(name)}` !== topic.path) {
    res.setHeader('Location', topic.path);
    res.status(308).send('');
    return;
  }
  res.status(200).send(renderTopicPage(topic, groups, machines || [], lastUpdatedHtml(rows, machines)));
};
