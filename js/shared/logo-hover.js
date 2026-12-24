// =============================================
// logo-hover.js — 桌機滑鼠移到側欄 logo 時，播放跟開場畫面一樣的跳動動畫（全站共用）
// 直接沿用 images/loading-bounce.svg：它的圖跟 logo-stacked.svg 一樣，只是上方多 26 單位給圖釘跳起來用，
// 所以疊在原本的 logo 上位置剛好重合。第一次滑到才下載。
// SVG 放進 shadow DOM：裡面的 class／@keyframes／id 不會影響到頁面。
// 滑鼠移開後會把這一下跳完才停，不會停在半空中。
// =============================================

const SRC = '/images/loading-bounce.svg';
const ART_WIDTH = 140;   // SVG 的寬、高，和比 logo-stacked.svg 多出來的上方空間
const ART_HEIGHT = 148;
const ART_TOP = 26;
const PARTS = '.jump, .squash, .shadow, .l';
// 檔案裡字母的延遲是負的（一開始就在跳到一半的位置），這裡改成從靜止開始、依序跳
const START_STYLE = '<style>svg{display:block;width:100%;height:100%;overflow:visible}.l0{animation-delay:0s}.l1{animation-delay:.07s}.l2{animation-delay:.14s}.l3{animation-delay:.21s}</style>';

const logo = document.querySelector('header .logo');
const img = logo && logo.querySelector('.logo-icon');
const canPlay = window.matchMedia('(min-width: 992px) and (hover: hover) and (prefers-reduced-motion: no-preference)');

if (img) {
  let svgText = null; // Promise，載入失敗時清掉，下次滑到再試
  let hovering = false;
  let playing = false;

  const load = () => {
    if (!svgText) {
      svgText = fetch(SRC).then((r) => { if (!r.ok) throw new Error(r.status); return r.text(); });
      svgText.catch(() => { svgText = null; });
    }
    return svgText;
  };

  async function play() {
    if (playing || !canPlay.matches) return;
    playing = true;
    let text;
    try { text = await load(); } catch (err) { playing = false; return; }
    if (!hovering || !canPlay.matches) { playing = false; return; }

    const scale = img.offsetWidth / ART_WIDTH;
    const layer = document.createElement('span');
    layer.setAttribute('aria-hidden', 'true');
    layer.style.cssText = `position:absolute;pointer-events:none;left:${img.offsetLeft}px;top:${img.offsetTop - ART_TOP * scale}px;width:${img.offsetWidth}px;height:${ART_HEIGHT * scale}px`;
    const root = layer.attachShadow({ mode: 'open' });
    root.innerHTML = text + START_STYLE;
    logo.appendChild(layer);
    img.style.visibility = 'hidden';

    const running = new Set(root.querySelectorAll(PARTS));
    const finish = () => {
      layer.remove();
      img.style.visibility = '';
      playing = false;
      canPlay.removeEventListener('change', finish);
      if (hovering) play();
    };
    canPlay.addEventListener('change', finish); // 視窗縮到手機版寬度時 logo 會換位置，直接收掉
    // 每個部分各自跳完一輪、回到原位時才停
    root.addEventListener('animationiteration', (e) => {
      if (hovering || !running.has(e.target)) return;
      e.target.style.animation = 'none';
      if (e.target.classList.contains('jump')) root.querySelector('.sway').style.animation = 'none';
      running.delete(e.target);
      if (!running.size) finish();
    });
  }

  logo.addEventListener('mouseenter', () => { hovering = true; play(); });
  logo.addEventListener('mouseleave', () => { hovering = false; });
}
