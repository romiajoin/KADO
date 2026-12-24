// api/_lib/events.js
//
// 活動資料的伺服器端共用函式：api/event.js（單一活動頁）、api/topic.js（作品／縣市頁）、
// api/events.js（活動總覽）、api/sitemap.js 共用。資料夾名稱以底線開頭，Vercel 不會把它當成一支 function。
//
// 前端（js/core/events-data.js、js/pages/events/events.js）是 ES Module，跟這裡的 CommonJS
// 無法互相 import，所以分組與圖片網址規則要跟前端保持一致，改一邊記得改另一邊。

const SITE_URL = 'https://kadotw.app';

const EVENTS_SHEET_CSV_URL = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vQgBZrLfJlb-JY9YGm3o9vX5w3jG9hojq5E79tStxW1g89rKpuMnaRi1vA833KmZbilAAv9vrhttqQh/pub?gid=1540199365&single=true&output=csv';

// 欄位索引跟 js/core/events-data.js 的 COL 一致
const COL = {
  id: 0, category: 1, title: 2, period: 3, venue: 4, city: 5, addr: 6, lat: 7, lng: 8,
  character: 9, image: 10, note: 11, hours: 12, shareImage: 13, permId: 14, updatedAt: 15,
};

// 跟前端同一套解析規則（引號直接略過），標題才會跟畫面上一致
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

// 抓一個分頁的 CSV，回傳欄位陣列（不含標題列）；逾時、失敗或沒有任何一列通過 isValid 就回傳 null，由呼叫端決定怎麼退回。
// 要檢查內容是因為 Sheet 暫時異常時可能回 200 但內容是 HTML 錯誤頁，
// 不擋掉會把所有活動頁誤判成 404、或產出空的 sitemap
async function fetchRows(url, isValid, timeoutMs) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok) return null;
    const csvText = await response.text();
    const parsed = csvText.trim().split('\n').slice(1).map((r) => parseCSVRow(r.replace(/\r$/, '')));
    return parsed.some(isValid) ? parsed : null;
  } catch (err) {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

const fetchEventRows = (timeoutMs = 3000) => fetchRows(
  EVENTS_SHEET_CSV_URL,
  (cols) => cols[COL.title] && dateNum((cols[COL.period] || '').split('～')[0]),
  timeoutMs,
);

// 機台分頁。欄位索引跟 js/core/machines-data.js 一致；規則也相同：沒有名稱或座標的列不算
const MACHINES_SHEET_CSV_URL = EVENTS_SHEET_CSV_URL.replace('gid=1540199365', 'gid=0');
async function fetchMachines(timeoutMs = 3000) {
  const rows = await fetchRows(MACHINES_SHEET_CSV_URL, (cols) => cols[2] && Number.isFinite(parseFloat(cols[7])), timeoutMs);
  if (!rows) return null;
  const machines = rows.map((c) => ({
    id: c[0] || '', type: c[1] || '抽卡機', name: c[2] || '', limited: c[3] || '', venue: c[4] || '', city: c[5] || '', addr: c[6] || '',
    lat: parseFloat(c[7]), lng: parseFloat(c[8]),
    characters: (c[9] || '').split('、').map((s) => s.trim()).filter(Boolean),
    edition: c[10] || '', perDraw: c[11] || '', note: c[13] || '', hours: c[14] || '',
    images: (c[12] || '').split(',').map((s) => s.trim()).filter(Boolean),
    permId: c[16] || '',
  })).filter((m) => m.name && m.permId && Number.isFinite(m.lat) && Number.isFinite(m.lng));
  machines.updatedAt = (rows[0] && rows[0][17]) || ''; // R 欄：機台分頁的最後更新時間，給 api/_lib/last-updated.js
  return machines;
}

function escapeHtml(str) {
  return String(str || '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));
}

// 'YYYY/M/D' → 可比較的數字 YYYYMMDD；格式不對回傳 null
function dateNum(str) {
  const m = String(str || '').trim().match(/^(\d{4})\/(\d{1,2})\/(\d{1,2})$/);
  if (!m) return null;
  return Number(m[1]) * 10000 + Number(m[2]) * 100 + Number(m[3]);
}

// YYYYMMDD → 'YYYY-MM-DD'（結構化資料用；只有日期，不捏造時間）
function isoDate(num) {
  const s = String(num);
  return `${s.slice(0, 4)}-${s.slice(4, 6)}-${s.slice(6, 8)}`;
}

// 台灣時間的今天（YYYYMMDD），Vercel function 跑在 UTC
function todayNumTaipei() {
  const d = new Date(Date.now() + 8 * 60 * 60 * 1000);
  return d.getUTCFullYear() * 10000 + (d.getUTCMonth() + 1) * 100 + d.getUTCDate();
}

// 一檔活動（同標題＋同期間，跟前端 groupKey() 一致）只有一個代表 ID，也就是正式網址用的那個。
// 取「最早產生」的永久 ID（格式 yyyyMMdd-HHmmss-列號，字串比大小即可），不用 Sheet 的列順序：
// 之後重新排序試算表時，正式網址不會跟著變。
function buildGroups(rows) {
  const map = new Map();
  (rows || []).forEach((cols) => {
    const get = (key) => (cols[COL[key]] || '').trim();
    const title = get('title');
    const period = get('period');
    if (!title || !period) return;
    const [startStr, endStr] = period.split('～');
    const start = dateNum(startStr);
    if (!start) return;
    const end = dateNum(endStr) || start;
    const key = `${title}\u0000${period}`;
    if (!map.has(key)) map.set(key, { title, period, start, end, category: get('category'), locations: [] });
    map.get(key).locations.push({
      id: get('id'), permId: get('permId'), venue: get('venue'), city: get('city'), addr: get('addr'),
      lat: parseFloat(get('lat')), lng: parseFloat(get('lng')),
      characters: get('character').split('、').map((s) => s.trim()).filter(Boolean),
      image: get('image'), note: get('note'), hours: get('hours'), shareImage: get('shareImage'),
    });
  });
  const groups = [...map.values()];
  groups.forEach((g) => {
    g.permId = g.locations.map((l) => l.permId).filter(Boolean).sort()[0] || '';
    g.characters = [...new Set(g.locations.flatMap((l) => l.characters))];
    g.cities = [...new Set(g.locations.map((l) => l.city).filter(Boolean))];
  });
  return groups;
}

// 多地點的分頁標籤，規則同 js/pages/events/events.js 的 locationLabels()：預設用縣市；
// 同縣市有 2 個以上地點時改用場地名，並去掉共同的開頭（animate 台北店／信義店 → 台北店／信義店）
function locationLabels(group) {
  const cityCount = new Map();
  group.locations.forEach((l) => { if (l.city) cityCount.set(l.city, (cityCount.get(l.city) || 0) + 1); });
  const stripFor = new Map();
  cityCount.forEach((n, city) => {
    if (n < 2) return;
    const tokens = group.locations.filter((l) => l.city === city && l.venue).map((l) => l.venue.split(/\s+/));
    if (tokens.length < 2) return;
    const minLen = Math.min(...tokens.map((t) => t.length));
    let k = 0;
    while (k < minLen - 1 && tokens.every((t) => t[k] === tokens[0][k])) k++;
    stripFor.set(city, k);
  });
  return group.locations.map((l, i) => {
    if (l.city && cityCount.get(l.city) > 1 && l.venue) {
      return l.venue.split(/\s+/).slice(stripFor.get(l.city) || 0).join(' ');
    }
    return l.city || l.venue || `地點 ${i + 1}`;
  });
}

function findGroupByPermId(groups, id) {
  if (!id) return null;
  return groups.find((g) => g.locations.some((l) => l.permId === id)) || null;
}

function eventPath(permId) {
  return `/events/${encodeURIComponent(permId)}`;
}

// 任一地點 ID → 正式網址；點的是其他地點時帶 #loc-，瀏覽器會直接捲到那個地點
function eventPathForLocation(group, id) {
  return eventPath(group.permId) + (id !== group.permId ? `#loc-${encodeURIComponent(id)}` : '');
}

// 圖片網址：規則同 js/shared/utils.js 的 driveUrlToImage()／proxyImageUrl()
const IMAGE_PROXY_HOSTS = ['wsrv.nl', 'images.weserv.nl'];
const IMAGE_PROXY_SKIP_HOSTS = ['res.cloudinary.com', 'drive.google.com', 'cdn.sounova.com'];
function imageUrl(raw, width = 800, format = 'webp') {
  let url = String(raw || '').trim();
  if (!/^https?:\/\//i.test(url)) return '';
  try {
    const u = new URL(url);
    if (IMAGE_PROXY_HOSTS.includes(u.hostname) && u.searchParams.get('url')) {
      const inner = u.searchParams.get('url');
      url = /^https?:\/\//i.test(inner) ? inner : `https://${inner}`;
    }
    const drive = url.match(/\/d\/([a-zA-Z0-9_-]+)/);
    if (drive) return `https://drive.google.com/thumbnail?id=${drive[1]}&sz=w${width}`;
    if (url.includes('res.cloudinary.com')) {
      const f = format === 'jpg' ? 'f_jpg' : 'f_auto';
      return url.replace('/upload/', `/upload/c_limit,w_${width},q_auto,${f}/`);
    }
    if (/\.gif(\?|#|$)/i.test(url) || IMAGE_PROXY_SKIP_HOSTS.includes(new URL(url).hostname)) return url;
    return `https://wsrv.nl/?url=${encodeURIComponent(url)}&w=${width}&we&output=${format}&q=75`;
  } catch (err) {
    return '';
  }
}

// 地址本身常已包含縣市，不重複補（同前端 locationSectionHtml()）
const fullAddress = (l) => (l.addr && l.city && l.addr.startsWith(l.city) ? l.addr : `${l.city}${l.addr}`);

function groupImages(group, width, format) {
  const raw = [...new Set(group.locations.flatMap((l) => l.image.split(',').map((s) => s.trim())).filter(Boolean))];
  return raw.map((u) => imageUrl(u, width, format)).filter(Boolean);
}

module.exports = {
  SITE_URL, COL, fetchEventRows, fetchMachines, escapeHtml, dateNum, isoDate, todayNumTaipei,
  buildGroups, locationLabels, findGroupByPermId, eventPath, eventPathForLocation, imageUrl, groupImages, fullAddress,
};
