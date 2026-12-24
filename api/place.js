// api/place.js
//
// 機台的兩種頁面（見 vercel.json 的 rewrite）：
// - /places/ip/<作品>：這部作品的機台在哪裡，內容見 api/_lib/work-page.js
// - /places/<店名>：機台地點頁，一個地點一頁，列出那裡所有的抽卡機、相卡機。
// 整頁由伺服器輸出，一次顯示一台，每台的內容都已經在 HTML 裡，切換由 js/pages/place/place-page.js 處理。
//
// - 用機台的永久 ID 進來（/places/<永久ID>，列表卡片、活動頁的相關機台、舊分享連結）：302 轉到地點頁並選到那一台
// - 店名寫法不同（大小寫、全半形）：302 轉到正式網址。不用 308：同名的店增加或減少時正式網址會變
// - 找不到地點：404；抓不到試算表：503（不能回 404，否則 Google 會把頁面移除）

const {
  SITE_URL, fetchEventRows, fetchMachines, escapeHtml, todayNumTaipei, buildGroups, imageUrl, fullAddress,
} = require('./_lib/events.js');
const {
  shell, searchFormHtml, jsonForScript, breadcrumbScript, infoRow, galleryHtml, GMAPS_ICON_SVG, topicTagsHtml, messagePage, notFoundPage, keepUtm,
} = require('./_lib/page.js');
const {
  buildPlaces, findPlace, machinePath, isPlaceIndexable, nearbyPlaces, eventPathForPlace, stripNoEventLinkTag,
} = require('./_lib/places.js');
const { buildWorks, findWork, workPath } = require('./_lib/works.js');
const { lastUpdatedHtml } = require('./_lib/last-updated.js');
const { typeClass, typeIcon, formatPerDraw } = require('./_lib/machine-html.js');
const { renderWorkPage } = require('./_lib/work-page.js');

const OG_IMAGE_URL = `${SITE_URL}/images/og.jpg`;
const CACHE_OK = 'public, max-age=0, must-revalidate, s-maxage=300, stale-while-revalidate=86400';
const DESCRIPTION_WORKS = 5;

const machineLabel = (m) => m.characters.join('、') || m.name;

// 作品名連到機台作品頁：看還有哪裡有。已結束的地點維持純文字，作品頁只收目前還在的機台
function worksHtml(m, linked) {
  return m.characters.map((c) => (linked ? `<a class="popup-character-link" href="${workPath(c)}">${escapeHtml(c)}</a>` : escapeHtml(c))).join('、');
}

// 一台機台的資訊列
function machineRows(m, linked) {
  return infoRow('作品', worksHtml(m, linked)) + infoRow('系列', escapeHtml(m.edition))
    + infoRow('價格張數', escapeHtml(formatPerDraw(m.perDraw))) + infoRow('備註', escapeHtml(stripNoEventLinkTag(m.note)));
}

// 回報按鈕由 place-page.js 補上（要看這個瀏覽器有沒有回報過）。規則同前端 hasSingleEdition()：掛多個系列的機台不開放回報
const reportHtml = (m) => (m.edition.split(/[,、]/).filter((s) => s.trim()).length <= 1 ? '<div class="pl-report"></div>' : '');

function mediaHtml(m, eager) {
  const images = [...new Set(m.images)].map((u) => imageUrl(u, 800)).filter(Boolean);
  const label = machineLabel(m);
  return galleryHtml(images, { alt: [m.name, label, m.type].join(' '), label: `${label}的圖片`, eager })
    || '<div class="pl-noimg">尚無圖片</div>';
}

function machineHtml(m, i, linked) {
  const e = escapeHtml;
  const rows = machineRows(m, linked);
  return `
        <div class="pl-machine" id="panel-${e(m.permId)}" role="tabpanel" aria-labelledby="chip-${e(m.permId)}"${i ? ' hidden' : ''}>
          <div class="pl-info">
            ${rows ? `<dl class="info-list">${rows}</dl>` : ''}
            ${reportHtml(m)}
          </div>
          ${mediaHtml(m, !i)}
        </div>`;
}

// 外觀沿用 css/style.css 的 .modal-works；左右箭頭只給滑鼠使用者，由 place-page.js 判斷要不要出現
function chipsHtml(machines) {
  const e = escapeHtml;
  const arrow = '<svg viewBox="0 -960 960 960" fill="currentColor" aria-hidden="true"><path d="M560-240 320-480l240-240 56 56-184 184 184 184-56 56Z"/></svg>';
  return `<div class="modal-works-wrap">
        <div class="modal-works" role="tablist" aria-label="選擇機台">${machines.map((m, i) => `<button type="button" role="tab" class="work-chip${i ? '' : ' active'}" id="chip-${e(m.permId)}" aria-controls="panel-${e(m.permId)}" aria-selected="${!i}"${i ? ' tabindex="-1"' : ''}><span class="type-badge ${typeClass(m.type)}" title="${e(m.type)}">${typeIcon(m.type)}</span><span class="work-chip-name">${e(machineLabel(m))}</span></button>`).join('')}</div>
        <button type="button" class="modal-works-nav-btn prev" data-nav="prev" aria-label="向左捲動機台" disabled>${arrow}</button>
        <button type="button" class="modal-works-nav-btn next" data-nav="next" aria-label="向右捲動機台">${arrow}</button>
      </div>
      <noscript><style>.modal-works-wrap{display:none}.pl-panels .pl-machine[hidden]{display:grid}.pl-machine+.pl-machine{margin-top:24px}</style></noscript>`;
}

function renderPlacePage(place, places, groups, updated) {
  const e = escapeHtml;
  const { machines } = place;
  const today = todayNumTaipei();
  const ended = place.end < today;
  const multi = machines.length > 1;
  const url = SITE_URL + place.path;
  const types = [...new Set(machines.map((m) => m.type))];
  const typeText = types.join('、');
  const typeTitle = types.join(' / '); // 標題用斜線，句子裡用頓號
  const addr = fullAddress(place);
  const works = [...new Set(machines.flatMap((m) => m.characters))];
  const title = `${place.name} ${typeTitle}${place.city ? `｜${place.city}` : ''}｜KADO！`;
  // 試算表一列是「這家店的某部作品」，不等於一台機器，所以不寫幾台
  const description = `${place.name}有${typeText}${works.length > 1 ? `，共 ${works.length} 部作品` : ''}${works.length ? `：${works.slice(0, DESCRIPTION_WORKS).join('、')}${works.length > DESCRIPTION_WORKS ? '等' : ''}` : ''}。`
    + `${addr ? `地址：${addr}。` : ''}${ended ? '期間限定已結束。' : '查看系列、價格與圖片。'}`;
  // 屬於某檔活動時，店名就是連到活動頁的連結（同地圖詳情的標題）
  const eventPath = eventPathForPlace(place, groups);
  const hours = [...new Set(machines.map((m) => m.hours).filter(Boolean))].join('、');
  const maps = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(addr || `${place.lat},${place.lng}`)}`;

  const head = `<title>${e(title)}</title>
  <meta name="description" content="${e(description)}">
  <link rel="canonical" href="${e(url)}">${isPlaceIndexable(place) ? '' : '\n  <meta name="robots" content="noindex">'}
  <meta property="og:title" content="${e(`${place.name} ${typeTitle}`)}">
  <meta property="og:description" content="${e(description)}">
  <meta property="og:image" content="${OG_IMAGE_URL}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:url" content="${e(url)}">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="KADO！動漫活動・抽卡機">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${e(`${place.name} ${typeTitle}`)}">
  <meta name="twitter:description" content="${e(description)}">
  <meta name="twitter:image" content="${OG_IMAGE_URL}">
  ${breadcrumbScript([[place.name, url]])}`;

  const body = `<div class="ev-toolbar">${searchFormHtml('desktop', 'machines')}</div>
  <main class="ev-main">
    <div class="pl-layout${multi ? '' : ' pl-single pl-machine'}">
    <section class="ev-article pl-head">
      <div>
        <div class="ev-badges">
          ${types.map((t) => `<span class="type-badge ${typeClass(t)}">${typeIcon(t)} ${e(t)}</span>`).join('')}
          <span class="ending-badge${ended ? ' ev-ended' : ''}" id="plBadge"${ended ? '' : ' hidden'}>${ended ? '已結束' : ''}</span>
        </div>
        <h1>${eventPath ? `<a class="event-title-link" id="plEvent" href="${e(eventPath)}" title="查看活動介紹">${e(place.name)}</a>` : e(place.name)}</h1>
        <dl class="info-list">
          ${infoRow('日期', e(place.limited))}
          ${infoRow('場地', e(place.venue))}
          ${infoRow('地址', e(addr))}
          ${multi ? '' : machineRows(machines[0], !ended)}
          ${infoRow('營業時間', e(hours))}
        </dl>
        <div class="popup-actions info-actions">
          <a class="popup-gmaps-link" id="plMaps" href="${e(maps)}" target="_blank" rel="noopener">${GMAPS_ICON_SVG} 在 Google Maps 開啟</a>
          <button type="button" class="popup-share-btn ev-share" id="plShare" hidden></button>
        </div>
        ${multi ? '' : reportHtml(machines[0])}
      </div>
    </section>
    ${multi ? `<section class="ev-related pl-machines">
      <div class="pl-pick">
        <h2>${works.length ? `目前有 ${works.length} 部作品` : '目前的機台'}</h2>
        ${chipsHtml(machines)}
      </div>
      <div class="pl-panels">${machines.map((m, i) => machineHtml(m, i, !ended)).join('')}
      </div>
    </section>` : mediaHtml(machines[0], true)}
    </div>
    ${topicTagsHtml('附近的地點', nearbyPlaces(place, places, today), (p) => new Set(p.machines.flatMap((m) => m.characters)).size, '部作品')}
  </main>
  <div class="lightbox" id="plLightbox"><img id="plLightboxImg" src="" alt=""></div>`;

  // 給 place-page.js 用；欄位名稱同前端機台資料（js/core/machines-data.js），回報功能才能共用
  const clientData = {
    name: place.name, url, limited: place.limited,
    machines: machines.map((m) => ({
      id: m.id, permId: m.permId, type: m.type, name: m.name, venue: m.venue, character: m.characters.join('、'), edition: m.edition,
    })),
  };
  const scripts = `<script type="application/json" id="plData">${jsonForScript(clientData)}</script>
  <script type="module" src="/js/pages/place/place-page.js"></script>
  <script type="module" src="/js/shared/visitor.js"></script>`;
  return shell({ head, body, scripts, banner: true, section: 'machines', page: 'place_page', updated });
}

module.exports = async function handler(req, res) {
  const name = String(req.query.name || '');
  res.setHeader('Content-Type', 'text/html; charset=utf-8');

  // 活動資料只用來連到對應的活動頁，抓不到不影響這一頁
  const [machines, eventRows] = await Promise.all([fetchMachines(8000), fetchEventRows(4000)]);
  if (!machines) {
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('Retry-After', '600');
    res.status(503).send(messagePage('機台資料暫時無法載入', '請稍後再試一次。', 'machines'));
    return;
  }

  const places = buildPlaces(machines);
  const updated = lastUpdatedHtml(eventRows, machines);
  const cacheOk = eventRows ? CACHE_OK : 'public, max-age=0, must-revalidate, s-maxage=60';

  if (req.query.kind === 'ip') {
    const works = buildWorks(places, todayNumTaipei());
    const work = findWork(works, name);
    if (!work) {
      res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate, s-maxage=60');
      res.status(404).send(notFoundPage('找不到這部作品的機台', '這部作品目前沒有機台', '機台可能已經撤走，或網址有誤。', 'work'));
      return;
    }
    res.setHeader('Cache-Control', cacheOk);
    if (work.path !== `/places/ip/${encodeURIComponent(name)}`) { // 別名（海賊王 → ONE PIECE）或大小寫不同
      res.setHeader('Location', keepUtm(work.path, req.query));
      res.status(302).send('');
      return;
    }
    res.status(200).send(renderWorkPage(work, works, buildGroups(eventRows || []), updated));
    return;
  }

  const found = findPlace(places, name);
  if (!found) {
    // 快取短一點：剛新增的機台，試算表公開版要過幾分鐘才會更新
    res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate, s-maxage=60');
    res.status(404).send(notFoundPage('找不到這個地點', '這台機台好像搬走了', '機台資訊可能已經下架，或網址有誤。', 'place'));
    return;
  }

  const { place, machine } = found;
  res.setHeader('Cache-Control', cacheOk);
  if (machine || place.path !== `/places/${encodeURIComponent(name)}`) {
    res.setHeader('Location', keepUtm(machine ? machinePath(place, machine) : place.path, req.query));
    res.status(302).send('');
    return;
  }
  res.status(200).send(renderPlacePage(place, places, buildGroups(eventRows || []), updated));
};
