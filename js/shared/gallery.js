// gallery.js — 多張圖片切換（.ev-gallery，HTML 由 api/_lib/page.js 的 galleryHtml() 輸出），活動頁與機台地點頁共用。
// onChange({ direction, method })：換圖時呼叫，給各頁送自己的 GA 事件

// 多張圖片切換：可以滑動，或按箭頭直接換圖（不用平滑捲動：連按時瀏覽器會取消還沒跑完的捲動，變成按了沒反應）
export function initGallery(gallery, onChange) {
  const strip = gallery.querySelector('.ev-images');
  const imgs = [...strip.children];
  const count = gallery.querySelector('.ev-gallery-count');
  let current = 0;
  const fit = () => {
    if (imgs[current].offsetHeight) strip.style.height = `${imgs[current].offsetHeight}px`;
  };
  const show = (index, direction, method) => {
    current = index;
    count.textContent = `${index + 1} / ${imgs.length}`;
    fit();
    onChange({ direction, method });
  };
  strip.addEventListener('scroll', () => {
    const index = Math.round(strip.scrollLeft / strip.clientWidth);
    if (index !== current && imgs[index]) show(index, index > current ? 'next' : 'prev', 'swipe');
  }, { passive: true });
  gallery.querySelectorAll('.ev-gallery-btn').forEach((btn) => {
    btn.hidden = false;
    btn.addEventListener('click', () => {
      const step = Number(btn.dataset.step);
      show((current + step + imgs.length) % imgs.length, step > 0 ? 'next' : 'prev', 'button'); // 頭尾相接，同彈窗
      strip.scrollTo({ left: current * strip.clientWidth, behavior: 'instant' });
    });
  });
  // 頁面載入完再抓其餘的圖，切換時才不用等；收起來的先不抓，打開時才抓
  const preload = () => { if (strip.clientWidth) imgs.forEach((img) => { img.loading = 'eager'; }); };
  // 圖片載入完成、視窗寬度改變時重算高度；換寬度後也要對齊回目前這張
  const ro = new ResizeObserver(fit);
  imgs.forEach((img) => ro.observe(img));
  let width = strip.clientWidth;
  new ResizeObserver(() => {
    if (strip.clientWidth === width) return;
    width = strip.clientWidth;
    if (!width) return; // 這一組正被收起來（地點頁切到別台機台）
    strip.scrollTo({ left: current * width, behavior: 'instant' });
    if (document.readyState === 'complete') preload();
  }).observe(strip);
  if (document.readyState === 'complete') preload(); else addEventListener('load', preload, { once: true });
}
