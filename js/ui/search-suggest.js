// search-suggest.js — 打字時的搜尋建議和「另一頁也有結果」的規則。
// 機台頁（js/pages/machines/search.js）、活動頁（js/pages/events/search.js）和內頁（js/shared/inner-search.js）共用，三邊才會列出一樣的東西。
// 這裡只算要列什麼，畫面在 search-panel.js。

import { matchesSearch, groupLocations, GMAPS_PIN_SVG, MACHINE_TYPE_BADGE_ICON, TW_CITY_ORDER } from '../shared/utils.js';
import { aliasesOf } from '../shared/work-aliases.js';
import { EVENT_CATEGORIES, allEvents, countEvents, isGroupEnded, groupHref } from '../core/events-data.js';
import { allMachines } from '../core/machines-data.js';

export const TICKET_SVG = '<svg viewBox="0 -960 960 960" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="m480-399 66 52q9 7 18 .5t6-17.5l-26-82 66-55q8-7 5-17t-14-10h-79l-28-81q-4-10-14-10t-14 10l-28 81h-79q-11 0-14 10t5 17l66 55-26 82q-3 11 6 17.5t18-.5l66-52ZM140-160q-25 0-42.5-17.5T80-220v-132q0-10 5.5-17.5T100-380q31-11 48.5-39.5T166-480q0-31-17.5-60T100-580q-9-3-14.5-10.5T80-608v-132q0-25 17.5-42.5T140-800h680q25 0 42.5 17.5T880-740v132q0 10-5.5 17.5T860-580q-31 11-48.5 40T794-480q0 32 17.5 60.5T860-380q9 3 14.5 10.5T880-352v132q0 25-17.5 42.5T820-160H140Zm0-60h680v-109q-38-26-62-65t-24-86q0-47 24-86t62-65v-109H140v109q39 26 62.5 65t23.5 86q0 47-23.5 86T140-329v109Zm340-260Z"/></svg>';
// 空心，同主導覽「機台」沒選中時的圖示；卡片上「抽卡機」標籤的實心圖示是 MACHINE_TYPE_BADGE_ICON
export const MACHINE_SVG = '<svg viewBox="0 -960 960 960" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="m610-409 29-105q2-9-1-18t-11-14l-90-62q-6-5-13.34-2.12T514-599l-29 105q-2 9 1 18t11 14l90 62q6 5 13.34 2.12T610-409ZM195-160l-66-27q-32.17-14.03-43.58-48.01Q74-269 92-302l103-245v387Zm142 58q-33.83 0-57.91-24Q255-150 255-184v-313l137 368q3 8 6.5 14t9.5 13h-71Zm183-25q-23 8-45.93-2.2Q451.14-139.41 443-162L251-684q-8-23 2.44-45.88Q263.88-752.75 287-761l319-115q23-8 46.5 2t31.5 33l193 521q8 23-2.2 45.87Q864.59-251.25 842-243L520-127Zm-20-57 318-116-191-519-318 115 191 520Zm64-318Z"/></svg>';

// 打的字符不符合一筆資料。規則同活動頁 events.js 的 matchEvent()、機台頁 filters.js 的 matchKeyword()
export const matchEventKeyword = (ev, q) => matchesSearch(q, [ev.title, ev.category, ...ev.characters, ...aliasesOf(ev.characters), ev.city, ev.venue]);
export const matchMachineKeyword = (m, q) => matchesSearch(q, [m.name, m.addr, m.city, m.venue, m.type, m.character, m.edition, ...aliasesOf(m.character.split('、').map((s) => s.trim()))]);

// =============================================
// 另一頁有幾筆、連去哪裡：只帶作品、縣市、搜尋字（類型兩頁沒有對應）
// =============================================
const query = ({ q = '', ip = [], city = [] }) => {
  const params = new URLSearchParams();
  if (q) params.set('q', q);
  if (ip.length) params.set('ip', ip.join(','));
  if (city.length) params.set('city', city.join(','));
  return params;
};
export const machinesHref = (cond) => `/?${query(cond)}`;
export const eventsHref = (cond) => `/events?${query(cond)}`;
export function machineCount({ q = '', ip = [], city = [] }) {
  if (!q && !ip.length && !city.length) return 0;
  return allMachines.filter((m) => (!ip.length || ip.includes(m.character)) && (!city.length || city.includes(m.city)) && matchMachineKeyword(m, q)).length;
}
// 只算還沒結束的活動
export function eventCount({ q = '', ip = [], city = [] }) {
  if (!q && !ip.length && !city.length) return 0;
  const res = countEvents(allEvents.filter((ev) => (!ip.length || ip.some((w) => ev.characters.includes(w))) && (!city.length || city.includes(ev.city)) && matchEventKeyword(ev, q)));
  return res.ended ? 0 : res.n;
}
export function otherPageMachines(q) {
  const n = machineCount({ q });
  return n ? { title: '機台', label: `機台頁有 ${n} 筆「${q}」`, sub: '到機台頁看', text: `機台有 ${n} 筆「${q}」`, href: machinesHref({ q }) } : null;
}
export function otherPageEvents(q) {
  const n = eventCount({ q });
  return n ? { title: '活動', label: `活動頁有 ${n} 個「${q}」`, sub: '到活動頁看', text: `活動有 ${n} 個「${q}」`, href: eventsHref({ q }) } : null;
}

// 作品：名稱就符合的排前面；靠別名找到的，把別名寫出來才看得懂為什麼會出現
function matcher(q) {
  const hit = (...fields) => matchesSearch(q, fields, { wordStart: true });
  const byName = (v) => hit(v);
  const byAlias = (v) => !byName(v) && hit(v, ...aliasesOf([v]));
  return {
    hit,
    byName,
    sortWorks: (list) => [...list.filter(byName), ...list.filter(byAlias)],
    aliasOf: (v) => (byName(v) ? '' : aliasesOf([v]).find((a) => hit(a))),
  };
}
export const matchWork = (w, q) => matchesSearch(q, [w, ...aliasesOf([w])]);
export const amount = ({ n, ended }) => `${n} 個${ended ? '已結束' : ''}`;

// 選項 → 活動數（只算還沒結束的），篩選面板用
export function tallyEvents(key, events) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const groups = new Map();
  events.forEach((ev) => {
    if (ev.end < today) return;
    (key === 'ip' ? ev.characters : [ev[key]]).forEach((v) => {
      if (!v) return;
      if (!groups.has(v)) groups.set(v, new Set());
      groups.get(v).add(`${ev.title}\u0000${ev.period}`);
    });
  });
  return new Map([...groups].map(([v, set]) => [v, set.size]));
}

// - works：全部作品；countFor(key, v)：改搜 v、並清掉 key 這一類的篩選會有幾個 { n, ended }
// - events：符合篩選條件（不看搜尋字）的活動；buildGroups：把同一檔多地點併成一組
export function suggestEvents(q, { works, countFor, events, buildGroups }) {
  const { hit, byName, sortWorks, aliasOf } = matcher(q);
  const named = (key, icon, list) => {
    const items = [];
    for (const v of list) {
      const res = countFor(key, v);
      if (res.n) items.push({ label: v, alias: aliasOf(v), sub: amount(res), icon, ended: res.ended });
      if (items.filter((it) => !it.ended).length >= 5) break;
    }
    return items.sort((a, b) => a.ended - b.ended).slice(0, 5);
  };
  const groups = buildGroups(events.filter((ev) => hit(ev.title, ev.venue)))
    .sort((a, b) => isGroupEnded(a) - isGroupEnded(b) || (isGroupEnded(a) ? b.end - a.end : a.end - b.end)).slice(0, 4);
  return [
    { type: 'ip', title: '作品', items: named('ip', TICKET_SVG, sortWorks(works)) },
    { type: 'city', title: '縣市', items: named('city', GMAPS_PIN_SVG, TW_CITY_ORDER.filter(byName)) },
    { type: 'category', title: '類型', items: named('category', TICKET_SVG, EVENT_CATEGORIES.map((c) => c.label).filter(byName)) },
    {
      type: 'event',
      title: '活動',
      items: groups.map((g) => ({
        label: g.title,
        sub: [isGroupEnded(g) ? '已結束' : '', g.locations.length > 1 ? `${g.locations.length} 地點` : g.locations[0].city, g.period].filter(Boolean).join('・'),
        icon: TICKET_SVG,
        href: groupHref(g),
      })),
    },
  ];
}

// - countFor(key, v)：同上，回傳筆數；places：符合篩選條件（不看搜尋字）的機台
// - linkPlaces：點地點直接進地點頁；false 時把店名填進搜尋框（地圖模式留在地圖上）
export function suggestMachines(q, { works, countFor, places, linkPlaces = true }) {
  const { hit, byName, sortWorks, aliasOf } = matcher(q);
  const named = (key, icon, list) => list.map((v) => [v, countFor(key, v)]).filter(([, n]) => n).slice(0, 5)
    .map(([v, n]) => ({ label: v, alias: aliasOf(v), sub: `${n} 筆`, icon: icon(v) }));
  const found = groupLocations(places.filter((loc) => hit(loc.name, loc.venue))).slice(0, 4).map(({ loc, group }) => ({
    label: loc.name,
    sub: [loc.city, `${group ? group.length : 1} 筆`].filter(Boolean).join('・'),
    icon: GMAPS_PIN_SVG,
    ...(linkPlaces ? { href: `/places/${encodeURIComponent(loc.permId)}` } : {}),
  }));
  return [
    { type: 'ip', title: '作品', items: named('ip', () => MACHINE_SVG, sortWorks(works)) },
    { type: 'city', title: '縣市', items: named('city', () => GMAPS_PIN_SVG, TW_CITY_ORDER.filter(byName)) },
    { type: 'type', title: '機台', items: named('type', (v) => MACHINE_TYPE_BADGE_ICON[v], ['抽卡機', '相卡機'].filter(byName)) },
    { type: 'place', title: '地點', items: found },
  ];
}
