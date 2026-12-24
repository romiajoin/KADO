// api/_lib/machine-html.js — 機台類型圖示與價格格式，地點頁（api/place.js）與機台作品頁（api/_lib/work-page.js）共用。

// 圖示同 js/shared/utils.js 的 MACHINE_TYPE_BADGE_ICON
const TYPE_ICON_SVG = {
  相卡機: '<svg xmlns="http://www.w3.org/2000/svg" height="16px" viewBox="0 -960 960 960" width="16px" fill="currentColor"><path d="M480-264q72 0 120-49t48-119q0-69-48-118.5T480-600q-72 0-120 49.5T312-432q0 70 48 119t120 49Zm0-72q-42 0-69-27t-27-68q0-40 27-68.5t69-28.5q42 0 69 28.5t27 68.5q0 41-27 68t-69 27ZM168-144q-29 0-50.5-21.5T96-216v-432q0-29 21.5-50.5T168-720h120l50-67q11-14 26-21.5t32-7.5h168q17 0 32 7.5t26 21.5l50 67h120q30 0 51 21.5t21 50.5v432q0 29-21 50.5T792-144H168Z"/></svg>',
  抽卡機: '<svg xmlns="http://www.w3.org/2000/svg" height="16px" viewBox="0 -960 960 960" width="16px" fill="currentColor"><path d="m612-404 31-107q3-11-1-22t-14-18l-93-63q-8-5-16.5-2T508-604l-31 107q-3 11 .5 22t13.5 18l93 63q8 5 17 2t11-12ZM168-222l-30-15q-28-13-38-40t3-55l65-140v250Zm148 78q-31 0-53.5-20.5T240-216v-288l134 360h-58Zm206-4q-31 11-56-1t-36-43L259-660q-11-31 .5-56.5T302-753l294-107q31-11 56 .5t36 42.5l172 472q11 31-.5 56T817-253L522-148Z"/></svg>',
};
const typeClass = (type) => (type === '相卡機' ? 'photocard' : 'gacha');
const typeIcon = (type) => TYPE_ICON_SVG[type] || '';

// 「50/2」→「50 元 / 2 張」，規則同 js/shared/utils.js 的 formatPerDraw()
const formatPerDraw = (text) => (/^\d+$/.test(text) ? `${text} 元` : text.replace(/(\d+)\s*\/\s*(\d+)/g, '$1 元 / $2 張'));

module.exports = { typeClass, typeIcon, formatPerDraw };
