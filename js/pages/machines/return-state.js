// return-state.js — 從列表點進地點頁、再按上一頁回來時，接回原本的位置。做法同 js/pages/events/events.js：
// 多數瀏覽器按上一頁會整頁原封不動還原；沒還原（整頁重新載入）時，用離開前存的狀態接回去。
// 搜尋與篩選本來就在網址上，這裡只補網址沒有的：排序、看到哪一張卡片。

const RETURN_KEY = 'kado_machines_return';

export const returnState = (() => {
  try {
    const nav = performance.getEntriesByType('navigation')[0];
    if (!nav || nav.type !== 'back_forward') return null;
    const saved = JSON.parse(sessionStorage.getItem(RETURN_KEY));
    return saved && saved.url === location.pathname + location.search ? saved : null;
  } catch { return null; }
})();

let cancelled = false; // 使用者已經自己開始捲動，就不要再把畫面拉走
if (returnState) {
  ['wheel', 'touchstart', 'pointerdown', 'keydown'].forEach((type) => {
    window.addEventListener(type, () => { cancelled = true; }, { once: true, passive: true });
  });
}

export function saveReturnState(card, sort) {
  try {
    sessionStorage.setItem(RETURN_KEY, JSON.stringify({
      url: location.pathname + location.search,
      key: card.dataset.machineId,
      top: card.getBoundingClientRect().top,
      sort,
    }));
  } catch { /* 無痕模式等情況存不了，只是回來時不會接回位置 */ }
}

// appendMore：補下一批卡片，沒有更多時回傳 false
export function restoreReturnPosition(appendMore) {
  if (!returnState || cancelled || document.body.classList.contains('map-view')) return;
  const grid = document.getElementById('grid');
  const find = () => [...grid.querySelectorAll('.loc-card-grid')].find((el) => el.dataset.machineId === returnState.key);
  let card = find();
  while (!card && appendMore()) card = find();
  if (card) document.getElementById('gridView').scrollTop += card.getBoundingClientRect().top - returnState.top;
}
