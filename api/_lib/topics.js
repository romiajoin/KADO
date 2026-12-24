// api/_lib/topics.js
//
// 作品頁（/events/ip/<作品>）與縣市頁（/events/city/<縣市>）的分類規則，
// api/topic.js（頁面）、api/event.js（活動頁底部的連結）、api/sitemap.js 共用。

const NAMES = { ip: (group) => group.characters, city: (group) => group.cities };

// 活動累計不到這個數量的作品／縣市，頁面內容太少：仍可開啟，但不主動連結、不列入 sitemap，也不給搜尋引擎收錄
const MIN_EVENTS = 3;
const EVENT_LINKS_MAX = 4;
const EVENT_IP_LINKS_MAX = 2;

// 網址用的名稱：把會被當成網址結構的符號換成 -（例：Fate/Grand Order → Fate-Grand Order）
const topicSlug = (name) => name.replace(/[/\\?#%]/g, '-');
const topicPath = (kind, name) => `/events/${kind}/${encodeURIComponent(topicSlug(name))}`;
// 比對用：忽略大小寫與全半形，「臺」「台」視為同一個字（規則同 js/shared/utils.js 的 normalizeSearchText()）
const topicKey = (name) => topicSlug(String(name || '').trim().normalize('NFKC')).toLowerCase().replace(/臺/g, '台');

// 依作品或縣市分類，回傳 Map<key, { kind, name, path, groups }>。
// 同一部作品有不同寫法（大小寫、全半形）時合併，名稱用出現最多次的那個
function buildTopics(kind, groups) {
  const topics = new Map();
  groups.filter((g) => g.permId).forEach((group) => {
    const seen = new Set();
    NAMES[kind](group).forEach((name) => {
      const key = topicKey(name);
      if (!key || seen.has(key)) return;
      seen.add(key);
      if (!topics.has(key)) topics.set(key, { kind, names: new Map(), groups: [] });
      const topic = topics.get(key);
      topic.names.set(name, (topic.names.get(name) || 0) + 1);
      topic.groups.push(group);
    });
  });
  topics.forEach((topic) => {
    topic.name = [...topic.names].sort((a, b) => b[1] - a[1])[0][0];
    topic.path = topicPath(kind, topic.name);
  });
  return topics;
}

const isIndexable = (topic) => topic.groups.length >= MIN_EVENTS;

// 活動頁底部的「看更多」：活動最多的作品優先，再補縣市
function topicsForEvent(group, groups) {
  const pick = (kind, names) => {
    const topics = buildTopics(kind, groups);
    return [...new Set(names.map(topicKey))].map((key) => topics.get(key))
      .filter((t) => t && isIndexable(t))
      .sort((a, b) => b.groups.length - a.groups.length);
  };
  return [...pick('ip', group.characters).slice(0, EVENT_IP_LINKS_MAX), ...pick('city', group.cities)].slice(0, EVENT_LINKS_MAX);
}

module.exports = { topicKey, topicSlug, buildTopics, isIndexable, topicsForEvent };
