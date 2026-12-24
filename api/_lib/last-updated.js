// api/_lib/last-updated.js
//
// 獨立頁面左側欄的「最後更新」：伺服器做頁面時本來就有試算表資料，直接寫進 HTML，
// 瀏覽器不用為了這行字再下載兩份試算表（壓縮後約 108KB，而且手機根本不顯示）。
// 規則跟 js/shared/utils.js 的 buildLastUpdatedText()／renderLastUpdated() 一致，改一邊記得改另一邊。

const { escapeHtml, COL } = require('./events.js');

// 試算表的格式：2026/12/22 上午 2:34:56
function parse(raw) {
  const match = String(raw || '').match(/^(\d{4})\/(\d{1,2})\/(\d{1,2})\s*(上午|下午)\s*(\d{1,2}):(\d{2})(?::(\d{2}))?$/);
  if (!match) return null;
  const [, y, m, d, ampm, h, min, s] = match;
  const hour = (Number(h) % 12) + (ampm === '下午' ? 12 : 0);
  return { value: Date.UTC(y, m - 1, d, hour, min, s || 0), date: `${y}/${m}/${d}`, time: `${String(hour).padStart(2, '0')}:${min}` };
}

// eventRows：fetchEventRows() 的結果；machines：fetchMachines() 的結果。任一個可以是 null，取比較新的時間；都沒有就回傳空字串
function lastUpdatedHtml(eventRows, machines) {
  const times = [parse(machines && machines.updatedAt), parse(eventRows && eventRows[0] && eventRows[0][COL.updatedAt])].filter(Boolean);
  if (!times.length) return '';
  const latest = times.reduce((a, b) => (b.value > a.value ? b : a));
  return `<span class="lu-label">最後更新</span><span class="lu-colon">：</span><span class="lu-date">${escapeHtml(latest.date)}</span><span class="lu-time">${escapeHtml(latest.time)}</span>`;
}

module.exports = { lastUpdatedHtml };
