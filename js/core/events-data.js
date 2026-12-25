// events-data.js — 活動行事曆共用資料層，被 events.js import

import { fetchSheetCsv } from '../shared/utils.js';

const EVENTS_SHEET_CSV_URL = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vQgBZrLfJlb-JY9YGm3o9vX5w3jG9hojq5E79tStxW1g89rKpuMnaRi1vA833KmZbilAAv9vrhttqQh/pub?gid=1540199365&single=true&output=csv';

// 分頁欄位順序，見 README.md「活動行事曆分頁」；用欄位順序而非表頭文字對應，避免表頭調整打斷解析
const COL = {
  id: 0, category: 1, title: 2, period: 3,
  venue: 4, city: 5, addr: 6, lat: 7, lng: 8,
  character: 9, image: 10, note: 11, hours: 12,
  // N（分享圖）目前前端不需要解析，api/event-share.js 另外直接讀 CSV 那一份；
  // O 欄是永久ID，比照機台 Q 欄機制，分享連結/機台↔活動跨頁連結真正比對的依據
  permId: 14,
};

// ⚠️ label 同時是顯示文字也是跟 Google Sheet B 欄比對的依據，改了要連同 Google 表單下拉選單一起改，詳見 README.md「活動行事曆分頁」
// POP-UP／CAFÉ・餐廳原本是 #EA580C／#16A34A，跟機台的 type-badge 撞色
// （抽卡機 --fill-orange #EA580C、相卡機 --fill-green #16A34A，見 style.css）——
// events.html 卡片加了「有抽卡機/相卡機」徽章後兩者會同一排出現，才改掉這兩個分類的顏色，其餘不動。
// 2026/09/15：補回缺漏的分類（POP-UP／展覽／CAFÉ・餐廳／特典活動／實境解謎／路跑），
// 原本只剩 3 項，導致「類型」篩選面板選不到其他 6 種、且既有的「音樂會/演唱會」「簽名會/見面會」
// 少了 Sheet B 欄實際文字裡「/」兩邊的空格，篩了也比對不到任何活動；九項都跟 Sheet B 欄目前
// 實際出現的文字逐字核對過。
export const EVENT_CATEGORIES = [
  { key: 'collab',    label: '聯名活動',        color: '#FF6B6B' },
  { key: 'concert',   label: '音樂會 / 演唱會', color: '#FFB74D' },
  { key: 'meetgreet', label: '簽名會 / 見面會', color: '#81C784' },
  { key: 'popup',     label: 'POP-UP',          color: '#2BADB9' },
  { key: 'expo',      label: '展覽',            color: '#0066FF' },
  { key: 'cafe',      label: 'CAFÉ / 餐廳',     color: '#BE185D' },
  { key: 'tokuten',   label: '特典活動',        color: '#7C3AED' },
  { key: 'escape',    label: '實境解謎',        color: '#EAB308' },
  { key: 'running',   label: '路跑',            color: '#78716C' },
];

export let allEvents = [];
export let eventsLoaded = false;
// 區分「還在載入中」跟「真的載入失敗」：兩者 eventsLoaded 都是 false，UI 要顯示不同的東西（skeleton／錯誤訊息）
export let eventsLoadFailed = false;

// 跟 main.js 的 parseCSVRow 邏輯完全一樣（處理欄位內含逗號的引號情況），
// 沒有 export 出來給外部用，這裡本來就是各自獨立的小工具，重複一份比互相 import 私有函式乾淨。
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

function parseDateSlash(str) {
  if (!str) return null;
  const [y, m, d] = str.split('/').map(Number);
  if (!y || !m || !d) return null;
  return new Date(y, m - 1, d);
}

function parsePeriod(period) {
  const [startStr, endStr] = String(period || '').split('～').map((s) => s.trim());
  const start = parseDateSlash(startStr);
  const end = parseDateSlash(endStr) || start;
  return { start, end };
}

export async function loadEvents() {
  if (eventsLoaded) return allEvents;
  try {
    eventsLoadFailed = false;
    const res = await fetchSheetCsv('events', EVENTS_SHEET_CSV_URL); // 同 main.js loadFromSheet()，避免吃到瀏覽器/中間快取的舊版 CSV
    // 非 2xx（Sheet 沒公開發布、暫時掛掉）回來的是 HTML 錯誤頁，不擋掉會被當成「0 筆活動」而不是載入失敗
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const text = await res.text();
    const rows = text.split('\n').slice(1).filter((r) => r.trim());
    allEvents = rows.map((row) => {
      const cols = parseCSVRow(row);
      const period = cols[COL.period] || '';
      const { start, end } = parsePeriod(period);
      // J 欄「作品」可能是多個 IP 聯名，用頓號分隔（例：美少女戰士、光之美少女）；
      // characters 是完整拆分後的陣列，character 保留第一個當舊程式碼相容用（卡片預覽、
      // 分享連結分析參數等還沒逐一改用陣列的地方，見 README「活動行事曆分頁」）。
      const characters = String(cols[COL.character] || '').split('、').map((s) => s.trim()).filter(Boolean);
      return {
        id: cols[COL.id],
        title: cols[COL.title],
        category: cols[COL.category],
        character: characters[0] || '',
        characters,
        period,
        start,
        end,
        venue: cols[COL.venue],
        city: cols[COL.city],
        addr: cols[COL.addr],
        lat: parseFloat(cols[COL.lat]),
        lng: parseFloat(cols[COL.lng]),
        // K 欄可能是逗號分隔多張圖，轉換/拆分留給實際用圖片的地方（eventThumbUrl()／eventImages()）處理
        image: cols[COL.image] || '',
        note: cols[COL.note],
        hours: cols[COL.hours],
        // 永久ID：一旦產生絕不能改，分享連結（shareEvent）跟機台端「期間活動」標題連結
        // （event-match.js 的 eventUrl()）都靠這個欄位比對，不是 A 欄流水號
        permId: cols[COL.permId] || '',
      };
    }).filter((ev) => ev.id && ev.start);
    eventsLoaded = true;
  } catch (err) {
    console.error('活動資料載入失敗：', err);
    eventsLoadFailed = true;
    allEvents = [];
  }
  return allEvents;
}

// =============================================
// 同標題＋同期間＝同一檔活動（多地點只算一個）。活動頁和搜尋建議共用
// =============================================
const eventKey = (ev) => `${ev.title}\u0000${ev.period}`;

export function groupEvents(events, keyOf = eventKey) {
  const map = new Map();
  events.forEach((ev) => {
    const key = keyOf(ev);
    if (!map.has(key)) {
      map.set(key, {
        key,
        title: ev.title,
        category: ev.category,
        period: ev.period,
        start: ev.start,
        end: ev.end,
        image: ev.image,
        locations: [],
      });
    }
    const group = map.get(key);

    if (ev.start < group.start) group.start = ev.start;
    if (ev.end > group.end) group.end = ev.end;
    group.locations.push(ev);
  });
  return Array.from(map.values());
}

// 這檔活動的獨立頁網址：代表 ID 取最早產生的永久ID，規則要跟 api/_lib/events.js 的 buildGroups() 一致
export function groupHref(group) {
  const permId = group.locations.map((l) => l.permId).filter(Boolean).sort()[0];
  return permId ? `/events/${encodeURIComponent(permId)}` : '/events';
}

export function isGroupEnded(group) {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return group.end < today;
}

// 活動數：同一檔多地點只算一次，只算進行中和即將開始的。
// 篩選結果全部都結束了才改算已結束的（ended = true），不然會寫「0 個」但下面有卡片
export function countEvents(events) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const active = new Set();
  const ended = new Set();
  events.forEach((ev) => (ev.end >= today ? active : ended).add(eventKey(ev)));
  return active.size || !ended.size ? { n: active.size, ended: false } : { n: ended.size, ended: true };
}
