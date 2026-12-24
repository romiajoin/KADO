// api/sitemap.js
//
// /sitemap.xml（見 vercel.json 的 rewrite）：首頁、活動總覽、所有「進行中＋即將開始」的活動頁，
// 目前有活動的作品頁／縣市頁（api/topic.js），以及機台的地點頁、作品頁（api/place.js）。
// 根目錄不能再放靜態的 sitemap.xml，Vercel 會優先回傳靜態檔，這支就不會被執行。
// 已結束的活動頁仍可開啟、也能被索引，只是不主動列在這裡。
// 不輸出 lastmod：試算表沒有逐筆的修改時間，填不準確的日期反而會讓 Google 不再採信。

const { SITE_URL, fetchEventRows, fetchMachines, buildGroups, todayNumTaipei, eventPath, escapeHtml } = require('./_lib/events.js');
const { buildTopics, isIndexable } = require('./_lib/topics.js');
const { buildPlaces, isPlaceIndexable } = require('./_lib/places.js');
const { buildWorks, isWorkIndexable } = require('./_lib/works.js');

module.exports = async function handler(req, res) {
  const [rows, machines] = await Promise.all([fetchEventRows(8000), fetchMachines(8000)]);
  if (!rows || !machines) {
    // 回 503 讓 Google 稍後重試、沿用上次的 sitemap，不要送出缺了活動頁或地點頁的版本
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('Retry-After', '600');
    res.status(503).send('sitemap temporarily unavailable');
    return;
  }
  const today = todayNumTaipei();
  const groups = buildGroups(rows);
  const topicUrls = ['city', 'ip'].flatMap((kind) => [...buildTopics(kind, groups).values()]
    .filter((t) => isIndexable(t) && t.groups.some((g) => g.end >= today))
    .map((t) => SITE_URL + t.path));
  const places = buildPlaces(machines);
  const placeUrls = [
    ...[...buildWorks(places, today).values()].filter(isWorkIndexable),
    ...places.filter((p) => isPlaceIndexable(p) && p.end >= today),
  ].map((p) => SITE_URL + p.path);
  const urls = [
    `${SITE_URL}/`,
    `${SITE_URL}/events`,
    ...placeUrls,
    ...topicUrls,
    ...groups
      .filter((g) => g.permId && g.end >= today)
      .sort((a, b) => a.start - b.start)
      .map((g) => SITE_URL + eventPath(g.permId)),
  ];
  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate, s-maxage=3600, stale-while-revalidate=86400');
  res.status(200).send(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${escapeHtml(u)}</loc></url>`).join('\n')}
</urlset>
`);
};
