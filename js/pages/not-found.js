// not-found.js — 404 頁（404.html）下方的「最近的動漫活動」：最快結束的 4 檔，桌機一列 3 個所以只顯示 3 檔（見 css/event-page.css）

import { loadEvents } from '../core/events-data.js';
import { driveUrlToImage } from '../shared/utils.js';

const MAX = 4;

loadEvents().then((events) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  // 同標題＋同期間是同一檔活動，網址用最小的永久ID（規則同 api/_lib/events.js 的 buildGroups()）
  const groups = new Map();
  events.filter((ev) => ev.permId && ev.end >= today).forEach((ev) => {
    const key = `${ev.title}\u0000${ev.period}`;
    const group = groups.get(key) || { title: ev.title, period: ev.period, end: ev.end, image: '', ids: [], cities: new Set() };
    group.ids.push(ev.permId);
    group.image ||= ev.image.split(',')[0].trim();
    if (ev.city) group.cities.add(ev.city);
    groups.set(key, group);
  });
  const list = [...groups.values()].filter((g) => g.image).sort((a, b) => a.end - b.end).slice(0, MAX);
  const section = document.getElementById('nfEvents');
  if (!list.length) { section.hidden = true; return; } // 載入失敗時 loadEvents() 會回傳空陣列

  const span = (className, text) => Object.assign(document.createElement('span'), { className, textContent: text });
  section.querySelector('ul').replaceChildren(...list.map((g) => {
    const link = document.createElement('a');
    link.href = `/events/${encodeURIComponent(g.ids.sort()[0])}`;
    const media = span('ev-related-media', '');
    media.append(Object.assign(document.createElement('img'), { src: driveUrlToImage(g.image, 480), alt: '', decoding: 'async' }));
    link.append(media, span('ev-related-title', g.title), span('ev-related-meta', g.period), span('ev-related-meta', [...g.cities].join('、')));
    const item = document.createElement('li');
    item.append(link);
    return item;
  }));
});
