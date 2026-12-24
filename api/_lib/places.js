// api/_lib/places.js
//
// 機台地點頁（/places/<店名>）的分組與網址規則，api/place.js（頁面）、api/index.js／api/share.js（舊分享連結轉址）、
// api/sitemap.js 共用。
//
// 網址用店名、不用永久 ID：永久 ID 是跟著「一台機台」的，機台汰換後那一列會被刪掉，整間店的網址就跟著失效。

const { dateNum, eventPathForLocation } = require('./events.js');
const { topicKey, topicSlug } = require('./topics.js');

// 只有一台機台的地點內容太少：頁面照常開啟，但不列入 sitemap，也不給搜尋引擎收錄
const MIN_MACHINES = 2;
const NEARBY_MAX = 8;
const NEARBY_KM = 10;

const placePath = (slug) => `/places/${encodeURIComponent(slug)}`;
const longSlug = (p) => topicSlug(`${p.name}-${p.venue || p.addr}`);

// 哪些機台算同一個地點，規則同 js/ui/grid.js 的 groupLocations()（列表的一張卡片＝這裡的一頁），改一邊記得改另一邊
function buildPlaces(machines) {
  const map = new Map();
  machines.forEach((m) => {
    const place = m.venue ? `v:${m.venue}` : `a:${m.addr ? m.city + m.addr.replace(/\s+/g, '') : m.permId}`;
    const key = [m.name, m.limited, place].join('||');
    if (!map.has(key)) {
      map.set(key, {
        name: m.name, limited: m.limited, venue: m.venue, city: m.city, addr: m.addr, lat: m.lat, lng: m.lng,
        end: m.limited ? dateNum(m.limited.split('～').pop()) || 0 : Infinity, // 沒填期間是常態機台
        machines: [],
      });
    }
    map.get(key).machines.push(m);
  });
  const places = [...map.values()];
  // 同店名有好幾個地點時（例：兩間「宅一番」），網址後面加上場地或地址區分
  const count = new Map();
  places.forEach((p) => count.set(topicKey(p.name), (count.get(topicKey(p.name)) || 0) + 1));
  places.forEach((p) => {
    p.path = placePath(count.get(topicKey(p.name)) > 1 ? longSlug(p) : topicSlug(p.name));
    // 抽卡機排前面，其餘維持試算表的順序
    p.machines.sort((a, b) => (a.type === '相卡機') - (b.type === '相卡機'));
  });
  return places;
}

// 網址上的名稱或任一台機台的永久 ID → { place, machine }；machine 只有用 ID 找到時才有。
// 除了現在的網址，也認得「只有店名」和「店名＋場地」兩種寫法：同名的店增加或減少時，舊網址才不會失效
function findPlace(places, raw) {
  for (const place of places) {
    const machine = place.machines.find((m) => m.permId === raw);
    if (machine) return { place, machine };
  }
  const key = topicKey(raw);
  const place = places.find((p) => p.path === placePath(raw))
    || places.find((p) => topicKey(longSlug(p)) === key)
    || places.find((p) => topicKey(p.name) === key);
  return place ? { place, machine: null } : null;
}

// 指定某一台：由 js/pages/place/place-page.js 讀取 # 後面的 ID，打開時直接選到那一台
const machinePath = (place, machine) => `${place.path}#m-${encodeURIComponent(machine.permId)}`;

const isPlaceIndexable = (place) => place.machines.length >= MIN_MACHINES;

function distanceKm(a, b) {
  const rad = Math.PI / 180;
  const h = Math.sin((b.lat - a.lat) * rad / 2) ** 2
    + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin((b.lng - a.lng) * rad / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
}

function nearbyPlaces(place, places, today) {
  return places.filter((p) => p !== place && p.end >= today)
    .map((p) => [distanceKm(place, p), p])
    .filter(([km]) => km <= NEARBY_KM)
    .sort((a, b) => a[0] - b[0]).slice(0, NEARBY_MAX).map(([, p]) => p);
}

// 期間限定的地點多半是某檔活動：店名＋期間跟活動相同就連過去。規則同 js/core/event-match.js 的簡化版
// （那邊是逐台比對，這裡整個地點只要一個連結），備註有【不連結活動】就不連
const NO_EVENT_LINK_MARK_G = /[【[]\s*不連結活動\s*[】\]]/g;
const PUNCT_RE = /[\s（）()【】\[\]「」『』《》〈〉,，.。!！?？;；:：、~～\-—－·‧'"“”‘’]/g;
const norm = (str) => String(str || '').normalize('NFKC').replace(PUNCT_RE, '').toLowerCase();
const stripNoEventLinkTag = (note) => note.replace(NO_EVENT_LINK_MARK_G, '').trim();

function eventPathForPlace(place, groups) {
  if (!place.limited || place.machines.some((m) => stripNoEventLinkTag(m.note) !== m.note.trim())) return '';
  const group = groups.find((g) => g.permId && norm(g.title) === norm(place.name) && norm(g.period) === norm(place.limited));
  if (!group) return '';
  const inCity = group.locations.filter((l) => l.city === place.city);
  const loc = inCity.find((l) => l.venue && place.venue && (l.venue.includes(place.venue) || place.venue.includes(l.venue))) || inCity[0];
  return eventPathForLocation(group, loc && loc.permId ? loc.permId : group.permId);
}

module.exports = { buildPlaces, findPlace, machinePath, isPlaceIndexable, nearbyPlaces, eventPathForPlace, stripNoEventLinkTag };
