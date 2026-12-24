// api/_lib/works.js
//
// 機台作品頁（/places/ip/<作品>）的分類規則，api/place.js（頁面）、api/sitemap.js、api/topic.js（活動作品頁的連結）共用。
// 跟活動的作品頁（/events/ip/…，api/topic.js）分開：這裡回答「這部作品的抽卡機、相卡機在哪裡」。

const fs = require('fs');
const path = require('path');
const { topicKey, topicSlug } = require('./topics.js');

// 地點不到這個數量的作品內容太少：頁面照常開啟，但不列入 sitemap，也不給搜尋引擎收錄
const MIN_PLACES = 3;

// 別名直接取自前端的 js/shared/work-aliases.js（ES Module，這裡無法 import，所以用讀檔的方式），只要改那一份
let aliasCache = null;
function aliasMap() {
  if (!aliasCache) {
    aliasCache = new Map();
    try {
      const src = fs.readFileSync(path.join(process.cwd(), 'js/shared/work-aliases.js'), 'utf-8');
      const json = src.match(/WORK_ALIASES = (\{[\s\S]*?\n\});/)[1];
      Object.entries(JSON.parse(json)).forEach(([name, list]) => aliasCache.set(topicKey(name), list));
    } catch (err) {
      console.error('讀取作品別名失敗：', err);
    }
  }
  return aliasCache;
}

const workPath = (name) => `/places/ip/${encodeURIComponent(topicSlug(name))}`;

// 依作品分類目前還在的機台，回傳 Map<key, { name, path, aliases, places: [{ place, machines }], fields }>。
// machines 只含這部作品的；fields 是試算表「作品」欄的原文（列表的作品篩選是比對整欄文字）
function buildWorks(places, today) {
  const works = new Map();
  places.filter((p) => p.end >= today).forEach((place) => {
    place.machines.forEach((m) => {
      new Set(m.characters.map((name) => [topicKey(name), name])).forEach(([key, name]) => {
        if (!key) return;
        if (!works.has(key)) works.set(key, { names: new Map(), places: new Map(), fields: new Set() });
        const work = works.get(key);
        work.names.set(name, (work.names.get(name) || 0) + 1);
        work.fields.add(m.characters.join('、'));
        if (!work.places.has(place)) work.places.set(place, { place, machines: [] });
        const list = work.places.get(place).machines;
        if (!list.includes(m)) list.push(m);
      });
    });
  });
  works.forEach((work, key) => {
    work.name = [...work.names].sort((a, b) => b[1] - a[1])[0][0];
    work.path = workPath(work.name);
    work.aliases = aliasMap().get(key) || [];
    work.places = [...work.places.values()];
    work.fields = [...work.fields];
  });
  return works;
}

// 網址上的名稱或別名 → 作品
function findWork(works, raw) {
  const key = topicKey(raw);
  return works.get(key) || [...works.values()].find((w) => w.aliases.some((a) => topicKey(a) === key)) || null;
}

const isWorkIndexable = (work) => work.places.length >= MIN_PLACES;

module.exports = { buildWorks, findWork, isWorkIndexable, workPath };
