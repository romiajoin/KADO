// api/_lib/work-page.js
//
// 機台作品頁 /places/ip/<作品> 的畫面（由 api/place.js 輸出）：依縣市列出哪些店有、什麼系列。
// 卡片沿用機台列表的 .loc-card-grid（js/ui/grid.js buildGridCard()、css/style.css），只是藍框標籤放系列而不是作品；
// 點了進地點頁並直接選到那一台。要排序、看距離或地圖，由上方按鈕回到機台列表。

const { SITE_URL, escapeHtml, todayNumTaipei, fullAddress } = require('./events.js');
const { shell, searchFormHtml, breadcrumbScript, GMAPS_ICON_SVG, topicTagsHtml } = require('./page.js');
const { machinePath } = require('./places.js');
const { isWorkIndexable } = require('./works.js');
const { topicKey, buildTopics } = require('./topics.js');
const { typeClass, typeIcon } = require('./machine-html.js');

const OG_IMAGE_URL = `${SITE_URL}/images/og.jpg`;
const WORKS_MAX = 8;
const TITLE_ALIASES = 2;
const ARROW_ICON_SVG = '<svg class="ev-machines-arrow" viewBox="0 -960 960 960" fill="currentColor" aria-hidden="true"><path d="M504-480 320-664l56-56 240 240-240 240-56-56 184-184Z"/></svg>';

// 圖示同 js/shared/utils.js 的 BTN_EXPAND_ICON_SVG
const EXPAND_ICON_SVG = '<svg xmlns="http://www.w3.org/2000/svg" height="16px" viewBox="0 -960 960 960" width="16px" fill="currentColor"><path d="M312-312h132q15.3 0 25.65 10.29Q480-291.42 480-276.21t-10.35 25.71Q459.3-240 444-240H276q-15.3 0-25.65-10.35Q240-260.7 240-276v-168q0-15.3 10.29-25.65Q260.58-480 275.79-480t25.71 10.35Q312-459.3 312-444v132Zm336-336H516q-15.3 0-25.65-10.29Q480-668.58 480-683.79t10.35-25.71Q500.7-720 516-720h168q15.3 0 25.65 10.35Q720-699.3 720-684v168q0 15.3-10.29 25.65Q699.42-480 684.21-480t-25.71-10.35Q648-500.7 648-516v-132Z"/></svg>';

// 系列欄用「、」分隔，但括號裡的「、」是說明文字，不能切開（例：流光穿梭十年傳說（一般款、燙金款 / 全 30 款））
const splitEditions = (text) => text.split(/、(?![^（(]*[）)])/).map((s) => s.trim()).filter(Boolean);

// 倒數標籤由 js/pages/place/work-page.js 補上（HTML 有 CDN 快取，伺服器算的天數可能是昨天的）
function placeCardHtml({ place, machines }) {
  const e = escapeHtml;
  const href = e(machinePath(place, machines[0]));
  const maps = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(fullAddress(place) || `${place.lat},${place.lng}`)}`;
  const editions = [...new Set(machines.flatMap((m) => splitEditions(m.edition)))];
  const editionTags = editions.map((t) => `<span class="tag tag-work">${e(t)}</span>`).join('');
  // 系列只有一個時跟場地排同一列，兩個以上才自己一列、可以左右滑（規則同列表的單台／多台卡片）
  const tags = (place.venue ? `<span class="tag">${e(place.venue)}</span>` : '') + (editions.length === 1 ? editionTags : '');
  return `
        <li class="loc-card-grid is-clickable">
          <div class="card-top">
            <div class="card-badge-row">
              <div class="card-type-badges">${[...new Set(machines.map((m) => m.type))].map((t) => `<div class="type-badge ${typeClass(t)}">${typeIcon(t)} ${e(t)}</div>`).join('')}</div>
              <div class="ending-badge" data-limited="${e(place.limited)}" hidden></div>
            </div>
            <div class="card-name"><a class="card-name-link" href="${href}">${e(place.name)}</a></div>
            ${place.limited ? `<div class="card-limited">期間限定：${e(place.limited)}</div>` : ''}
            ${tags ? `<div class="card-tags">${tags}</div>` : ''}
            ${editions.length > 1 ? `<div class="card-works">${editionTags}</div>` : ''}
          </div>
          <div class="card-actions">
            <a class="btn-gmaps" href="${e(maps)}" target="_blank" rel="noopener">${GMAPS_ICON_SVG} 在 Google Maps 查看 →</a>
            <a class="btn-expand" href="${href}" tabindex="-1" aria-hidden="true">詳情 ${EXPAND_ICON_SVG}</a>
          </div>
        </li>`;
}

function eventsLinkHtml(work, groups, today) {
  const topic = buildTopics('ip', groups).get(topicKey(work.name));
  if (!topic) return '';
  const live = topic.groups.filter((g) => g.end >= today).length;
  return `
    <a class="ev-machines-link" id="wkEvents" href="${topic.path}">
      <span class="ev-machines-text"><b>${escapeHtml(work.name)}的活動</b><span>${live ? `目前有 ${live} 檔進行中或即將開始` : `過去的 ${topic.groups.length} 檔活動`}</span></span>
      ${ARROW_ICON_SVG}
    </a>`;
}

const cityId = (city) => `city-${city || '其他'}`;

function renderWorkPage(work, works, groups, updated) {
  const e = escapeHtml;
  const today = todayNumTaipei();
  const machines = work.places.flatMap((p) => p.machines);
  const typeText = ['抽卡機', '相卡機'].filter((t) => machines.some((m) => m.type === t)).join('、');
  const typeTitle = typeText.replace('、', ' / '); // 標題用斜線，句子裡用頓號
  // 縣市依地點數由多到少；同縣市內期間限定的排前面（快結束的優先）
  const cities = new Map();
  work.places.forEach((p) => cities.set(p.place.city, [...(cities.get(p.place.city) || []), p]));
  const cityList = [...cities].sort((a, b) => b[1].length - a[1].length);
  cityList.forEach(([, list]) => list.sort((a, b) => a.place.end - b.place.end || 0));

  const shownAliases = work.aliases.filter((a) => /[\u4e00-\u9fff]/.test(a)).slice(0, TITLE_ALIASES).join('、');
  const heading = `${work.name} ${typeTitle}`;
  const title = `${work.name}${shownAliases ? `（${shownAliases}）` : ' '}${typeTitle} 哪裡有｜KADO！`;
  const cityNames = cityList.map(([city]) => city).filter(Boolean);
  const introWith = (cityText) => `${work.name}${shownAliases ? `（${shownAliases}）` : ''}的${typeText}目前在 ${work.places.length} 個地點，分布在${cityText}。`;
  const intro = introWith(cityNames.join('、'));
  // 頁面上的縣市可以點，跳到下面那一區；名稱都來自試算表，先跳脫再組
  const introHtml = e(introWith('\u0000')).replace('\u0000', () => cityNames.map((city) => (cityNames.length > 1 ? `<a class="popup-character-link" href="#${e(cityId(city))}">${e(city)}</a>` : e(city))).join('、'));
  const description = `${intro}查看店家地址、系列與圖片。`;
  const url = SITE_URL + work.path;
  const filter = `/?ip=${work.fields.map(encodeURIComponent).join(',')}`;

  const others = [...works.values()].filter((w) => w !== work && isWorkIndexable(w))
    .sort((a, b) => b.places.length - a.places.length).slice(0, WORKS_MAX);

  const head = `<title>${e(title)}</title>
  <meta name="description" content="${e(description)}">
  <link rel="canonical" href="${e(url)}">${isWorkIndexable(work) ? '' : '\n  <meta name="robots" content="noindex">'}
  <meta property="og:title" content="${e(heading)}">
  <meta property="og:description" content="${e(description)}">
  <meta property="og:image" content="${OG_IMAGE_URL}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:url" content="${e(url)}">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="KADO！動漫活動・抽卡機">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${e(heading)}">
  <meta name="twitter:description" content="${e(description)}">
  <meta name="twitter:image" content="${OG_IMAGE_URL}">
  ${breadcrumbScript([[heading, url]])}`;

  const body = `<div class="ev-toolbar">${searchFormHtml('desktop', 'machines')}</div>
  <main class="ev-main ev-topic wk-page">
    <h1>${e(work.name)} <span class="wk-types">${e(typeTitle)}</span></h1>
    <p class="ev-topic-intro">${introHtml}</p>
    <div class="popup-actions info-actions">
      <a class="info-link" data-view="map" href="${e(filter)}&amp;view=map">${GMAPS_ICON_SVG} 在地圖上查看</a>
      <a class="info-link" data-view="list" href="${e(filter)}">篩選與排序</a>
    </div>
    <section class="wk-places">${cityList.map(([city, list]) => `
      <h2 class="wk-city" id="${e(cityId(city))}">${e(city || '其他')}<span aria-label="${list.length} 個地點">${list.length}</span></h2>
      <ul class="wk-list">${list.map(placeCardHtml).join('')}
      </ul>`).join('')}
    </section>${eventsLinkHtml(work, groups, today)}
    ${topicTagsHtml('其他有機台的作品', others, (w) => w.places.length, '個地點')}
  </main>`;

  const scripts = `<script type="module" src="/js/pages/place/work-page.js"></script>
  <script type="module" src="/js/shared/visitor.js"></script>`;
  return shell({ head, body, scripts, banner: true, section: 'machines', page: 'work_page', updated });
}

module.exports = { renderWorkPage };
