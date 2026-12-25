# CLAUDE.md

## 專案概述

KADO！抽卡機在哪 — 台灣 IP 抽卡機 / 相卡機 / 快閃活動地點查詢網站。前端為純 HTML / CSS / JavaScript，2026/07 起從單一 `index.html` 拆分為 ES Modules（見下方「檔案結構」；純架構重構，不算功能版本迭代，未使用 vXX 編號），無資料庫、無 API 金鑰；v20 起新增一支 `api/share.js` Vercel Serverless Function（純粹是分享連結的 OG meta 用，不涉及資料庫或使用者資料）。

**v37.1（2026/11/09）：活動頁網址去掉 `.html`**：對外網址從 `/events.html` 改成 `/events`，首頁本來就是 `/`，不用動。
- **`vercel.json`**：rewrite 來源由 `/events.html` 改成 `/events`（仍指向 `/api/events`）；新增 redirect `/events.html → /events`（`permanent: true`，跟既有的 `/index.html → /` 同一種寫法）。Vercel 的 redirect 會保留 query string，所以舊的 `/events.html?event=…`、`?q=…` 分享連結仍可用。redirect 先於 rewrite 處理，不會互相打架。
- **內部連結一併改成 `/events`**：`app.html` 的 FAB（`#eventsLink`）、`js/core/event-match.js` 的 `eventUrl()`（機台詳情標題連去活動，原本是相對路徑 `events.html?event=…`，改成 root-absolute `/events?event=…`）、`api/event-share.js` 導回的 `targetUrl`（兩處）、`api/events.js` 的 `og:url`。`events.js` 只改了一行註解。
- **殼層檔案本身也不再對外**：`/app.html` 與 `/events-app.html` 原本是靜態檔案，直接輸入網址就打得開（沒有動態 OG 標籤）；新增 redirect `/app.html → /`、`/events-app.html → /events`（301）。`api/index.js`／`api/events.js` 是用 `fs` 讀這兩個檔，不走 HTTP，所以不受 redirect 影響。
- **沒動的**：實體檔案 `events-app.html` 與 `api/events.js` 檔名不變（見 v35：SPA 殼層不能叫 `events.html`，否則靜態檔會搶在 rewrite 之前）；`sitemap.xml` 只有首頁，沒有要改的。
- **驗證**：只做了 `vercel.json` JSON 格式與兩支 API 的 `node --check`，還沒部署實測。上線後要看 `/events` 能開、`/events.html?q=xxx` 會轉到 `/events?q=xxx`、分享預覽（OG）正常。
- **文件**：本檔與 `README.md`／`spec.md` 內文裡其他地方提到的「`events.html`」（v32～v35 的歷史描述、章節標題）刻意保留原樣，當作該版本當時的名稱；現行對外網址以本條為準。使用者看得到的更新日誌（`docs/changelog.json`）這次沒補，因為對使用者沒有可見變化。

**v37（2026/11/03）：新 logo／「關於 KADO」／回到頂端按鈕／同縣市活動標籤**：一個 commit 做了四件事。logo 與圖示由 Gill 設計、Claude 負責處理成各裝置可用的尺寸並寫進專案；其餘三項（關於 KADO、回到頂端、同縣市標籤）依 commit 的程式碼與註解整理成文件，撰寫文件時沒有另外重跑驗證。
- **新 logo**：流程是 Claude 先提供幾個方向（膠囊 pin、「抽」字徽章、小黃鳥、純字標），Gill 最後自己改好 SVG 交回來（藍色地圖 pin＋探出圈外的 memoji＋KADO 字標，閃電切進 K）。動到 `images/logo.svg`、`images/favicon.svg`、`icons/` 四個 PNG、`app.html`、`events-app.html`、`css/style.css`。
  - **header 只用同一張橫式 SVG**，靠 CSS 高度縮放（≥992px 高 44px、≤991px 高 36px，寬度 `auto`，viewBox 216×64；Gill 第二版把 KADO 字距拉開，畫布由 210 變 216，pin 與 memoji 沒變，`logo.svg` 仍約 22KB）。991px 以下 header 右邊只剩 view-toggle，實測 360／320 寬都放得下（320 寬時 logo 與 toggle 之間還有約 24px）。**需要另外做版本的只有圖示類**：橫式 logo 縮到 16–180px 時 KADO 會糊，所以 favicon／App icon 另外用只有 pin 的版本。
  - **尺寸是調了幾輪才定**：64px（太大）→ 48／40 → 44／33 → 最後 **44／36**。手機版最初是照原本桌機 64px 對手機 48px 的 3:4 比例算出 33px，Gill 覺得偏小改 36px。header 高度是 JS 動態量的（`--top-bar-height`，`scroll.js`／`events-scroll.js`），改 logo 高度不會破壞版面偏移。
  - **「抽卡機在哪」字樣從 logo 圖拿掉了**，所以 `<h1>` 保留但加 `.visually-hidden`（SEO／螢幕閱讀器仍讀得到），logo `<img>` 設 `alt=""` 避免重複朗讀；`<title>`、OG meta 都沒動。`.logo h1` 的字體樣式與 991px 以下的直排規則已刪除（下方 v35.2、v34 章節寫的「窄螢幕 logo 兩行」皆已不適用）。
  - **SVG 瘦身**：Gill 交回的檔案內嵌 400×360 的 memoji PNG（整檔約 178KB）；縮到 240×216＋量化 256 色，並同步改 `<pattern>` 裡的 `scale()`（`1/240`、`1/216`），整檔約 22KB。favicon 內嵌的圖再縮到 120×108，整檔約 8KB。
  - **圖示**：favicon／App icon 用黃色漸層底＋pin（沿用舊 favicon 的黃色），拿掉 pin 底下的地面陰影；maskable 版 pin 高度約 54% 畫布。檔名都沒變，`config/manifest.json` 不用動。
  - **⚠️ c2pa 內容憑證**：用 Claude 的檔案工具把 SVG／PNG 寫進專案時，檔案會被自動嵌入 `c2pa` metadata（SVG 多一段 `<metadata>`＋`xmlns:c2pa`、PNG 多一個 `caBX` chunk，`logo.svg` 多約 7.7KB）。Gill 決定不要，已手動清掉，並用 `cmp` 比對確認圖像內容與原始產出逐位元相同。**之後若再用 Claude 寫入這些檔案，要再清一次**（SVG 刪掉 `<metadata>…</metadata>` 與 `xmlns:c2pa`；PNG 刪掉 `caBX` chunk）。
  - **驗證**：用 Playwright 載入 `app.html`／`events-app.html`，量 `.logo-icon` 與 header 的實際尺寸（1280／992／991／360／320 寬），確認沒有橫向溢出、斷點切換正常；外部資源（Google Fonts、Sheet）被攔截，所以只驗了 header。**沒檢查 `og.png`、`map-og.png` 等分享圖**——如果上面有舊 logo，需要另外重做。
- **「更新日誌」改名「關於 KADO」**：兩頁的連結文字與彈窗標題改名（id 與 `changelog_open`／`changelog_close` 沒動）；`.changelog-body` 結構改成「`.about-section` 網站簡介＋聯絡方式 → `.changelog-section-title` → `#changelogBody`」，**`id="changelogBody"` 從外層移到內層 div**，`changelog.js` 仍往它渲染。聯絡連結（Email／Threads）用 `data-about-link` 標記，`changelog.js` 在 `#changelogOverlay` 上用事件委派送 GA4 `about_link_click`（不攔截點擊）。兩頁聯絡句措辭不同，改文案時兩個檔案都要改。區塊與 header 之間的 4px 間距是 `.about-section` 的 `margin-top`（不是卡片 padding）；設計上試過分頁標籤、圓角聯絡按鈕（`.about-chip`），都已放棄並移除，現在是同一頁上下排列、聯絡方式為句子裡的行內連結。
- **回到頂端按鈕（`js/shared/back-to-top.js`，兩頁各自 `<script type="module">` 載入）**：首頁列表與活動頁的捲動都在內層容器，不能用 `window.scrollY`，所以對 `#gridView`／`#eventsDayGrid`／`#eventsCollageGrid`／`#eventsCollageListWrap`／`.events-page-body` 中「目前看得到且 `scrollTop > 400`」的容器判斷；`scroll` 事件不冒泡，用 `document` 上的 capture 監聽；地圖模式（`body.map-view`）隱藏；用 `MutationObserver`＋`resize` 在切換檢視時重新判斷。點擊把符合條件的容器全部捲回頂端（`prefers-reduced-motion` 時不用 smooth），送 `back_to_top_click`。按鈕固定在畫面底部置中（離右下角 FAB 遠、不易誤觸），`z-index: 900`，桌機 hover 時展開成「箭頭＋回到頂部」。
- **活動頁同縣市多場地標籤**：`events.js` 新增 `locationLabels(group)`／`uniqueLocationLabels(group)`。多地點活動標籤原本一律用縣市，同縣市有 2 個以上場地（例如 animate 信義店＋台北店）會出現重複的「台北」；改成這些列用場地欄（E 欄）當標籤，並去掉同縣市場地開頭共同的詞（「animate 台北店」「animate 信義店」→「台北店」「信義店」，至少保留最後一個詞）；場地欄空白就退回縣市。分隔符號：全是縣市用「・」，有任何標籤是場地名用「、」。套用在 `collageCardHtml()`、`locCardTopHtml()`、`cityTabsHtml()`；詳情頁「場地：」仍顯示完整 E 欄。
- **刻意沒做／待辦**：`docs/changelog.json` 已在 2026/11/09 補上 v36、v37（v36.1 沒有使用者看得到的功能，刻意不顯示；`changelog.js` 開頭註解要求每次上版補一筆）；`og.png` 等分享圖是否還有舊 logo 沒檢查；新 logo 是否要做成社群分享預覽圖也還沒處理。

**v45（2026/12/25）：搜尋、篩選、排序重做，全站頂列統一，內頁也能搜尋和篩選**：**還沒 commit、還沒上線**。畫面行為、各寬度的排法、GA 事件見 `spec.md`「v45」，這裡只記改程式時要知道的事。
- **為什麼做**：原本三顆 pill（類型、作品、縣市）各開各的面板，作品上百部不好找；手機的搜尋框和篩選不能一起用；同一個搜尋框在各頁的高度、位置都不一樣。
- **架構（同一套面板，三個地方接）**：
  - `js/ui/search-panel.js`：面板本體，有「搜尋建議」和「篩選」兩種畫面，加上「篩選」按鈕、最近搜過、鍵盤操作。不認得任何一頁的資料，全部由呼叫的那一頁傳進來。
  - `js/ui/search-suggest.js`：打字時要列什麼、「另一頁有幾筆」怎麼算。機台頁、活動頁、內頁共用，不要在各頁自己再寫一份。
  - 接法：`js/pages/machines/search.js`、`js/pages/events/search.js`（`createEventsSearch()`）、`js/shared/inner-search.js`（內頁與 404）。
  - `js/ui/filter-widget.js` 沒有頁面在用，已刪除（2026/12/25）；舊 pill／面板、舊機台卡片展開、舊地圖側欄標題等沒用到的 CSS 一起清掉。
- **搬家的函式**（v44 寫的對照表位置變了）：`groupLocations()` 從 `grid.js` 搬到 `js/shared/utils.js`；`groupHref()`、`isGroupEnded()`、`countEvents()` 和分組（`groupEvents()`）從 `events.js` 搬到 `js/core/events-data.js`。跟 `api/_lib/places.js`、`api/_lib/events.js` 要一起改的規則不變。
- **比對規則有兩份，要一起改**：機台 `filters.js` 的 `matchKeyword()` ↔ `search-suggest.js` 的 `matchMachineKeyword()`；活動 `events.js` 的 `matchEvent()` ↔ `matchEventKeyword()`。改了只動一邊，按鈕上的筆數會跟點進去的結果對不起來。
- **內頁的「篩選」按鈕有三份 HTML**：`api/_lib/page.js` 的 `filterButtonHtml()`、`404.html`（桌機、手機各一顆）、`search-panel.js` 的 `renderFilterButton()`。伺服器先輸出、點了才載入 JS，內容不一樣的話載入後會跳一下。提示文字在 `page.js` 的 `SECTIONS`，要跟 `app.html`、`events-app.html` 一致。
- **內頁點了才下載**：滑到或點到搜尋框、篩選才載入程式和資料。下載完之前搜尋框是原本的表單，按 Enter 照樣能用；篩選載入失敗就直接去機台頁或活動頁。沒送出就關掉面板，選到一半的條件會清掉（`onClose`），不然按鈕會變藍、但這一頁其實沒有被篩。
- **注音輸入（`onTyped()`）**：組字中而且框裡有注音符號時才不更新，國字一出現就更新。不能只看 `isComposing`，否則打「科」要按 Enter 才有反應。正在組字的輸入框不能重設 `value`，會打斷選字。
- **英文從單字開頭比對**：建議裡打 `l` 不會跑出中間有 l 的字（`matchesSearch(…, { wordStart: true })`）；靠別名找到的會把別名寫出來。
- **尺寸只寫在一個地方**：頂列第一排（搜尋框、篩選、排序、切換鈕）的高度是 `style.css` 的 `--bar-h`（48px）；篩選選項的留白是 `.search-panel :is(.filter-option, .sp-work)`（上下 6、左右 12、間距 6）。不要在各頁另外寫死。
- **篩選 sheet（≤991px）**：原本是蓋滿整頁，改成跟排序、關於 KADO 一致的底部 sheet。
  - 高度是 `search-panel.js` 的 `SHEET_RATIO`（0.88），位置由 `place()` 算好寫進 inline style，CSS 不要另外寫高度。`.keyboard-open` 時改成離頂端 `max(24px, safe-area)`。
  - 黑底是 `.search-backdrop[data-view="filter"]`；搜尋建議時 ≤991px 沒有遮罩。黑底有自己的 click 監聽，因為 iOS 點沒有監聽的 `div` 不會傳到 `document`。
  - ✕ 是 `data-act="dismiss"`，只關閉；「看 N 筆」是 `close`，內頁會換頁，兩個不要混用。原本從搜尋建議進來、返回時回到建議的 `fromSearch` 已拿掉。
  - 左右兩欄的排版是 `@media (min-width: 640px)`，平板、桌機共用；手機單欄的規則在 `max-width: 639px`；桌機專屬的（3 欄、在作品裡找縮小）留在 `min-width: 992px`。
- **列表上方的「最後更新」（≤991px）**：機台頁 `#listLastUpdated`（v44 移除過，加回來）、活動頁 `#eventsListLastUpdated`，共用 `.last-updated-list-row`。HTML 裡先放全形空白佔一行，載入後卡片才不會往下跳；用 `&nbsp;` 會差 3px，因為中文字的行高不同。`#gridView` 的 `padding-top` 拿掉原本多的 8px，兩頁位置才一樣。
- **直式鎖定沒有作用**：`config/manifest.json` 寫了 `orientation: portrait-primary`，但 v31 移除 PWA 後沒有頁面載入這個檔；就算載入，瀏覽器分頁裡網頁也鎖不住方向。
- **頂列高度改了要一起看**：`event-page.css` 機台地點頁固定的圖片（`top`）、作品頁縣市錨點（`scroll-margin-top`）、內頁的 `.search-backdrop`，都是照頂列高度算的。
- **定位**：`sort-widget.js` 不再先看 `geo_permission_denied` 就擋下來，每次選「離我最近」都直接問瀏覽器。那個記號還留著，只給手機地圖判斷要不要主動詢問。
- **月曆的「今日活動」（修正）**：原本註解寫月曆會略過這個條件，但程式沒有真的略過，在總覽開著「今日活動」切到月曆，月曆會只剩今天的活動，而且按鈕是藏起來的、關不掉。現在 `matchEvent()` 看 `state.view === 'calendar'` 才真的略過。
- **背景刷新、下拉刷新（修正）**：`main.js` 原本刷新後直接用全部機台重畫，搜尋和篩選的結果會被蓋掉；現在照目前的條件（`matchLocation()`）畫。`renderSortControl()` 也會先移除舊的排序鈕再畫。
- **地圖 0 筆（修正）**：`map.js` 原本 0 筆時改放全部圖釘，跟列表對不起來；現在 0 筆就不放圖釘、顯示找不到。`?view=map` 單獨存在時重新整理也會留在地圖。
- **GA 埋碼補漏（同日，搜尋、篩選做完後再盤點一次）**：事件和參數見 `spec.md`「v45」的 GA4 事件，改程式時要知道的：
  - `search`／`events_search` 只在打字時送（`setKeyword(…, { typing: true })`）。點建議、點「最近搜過」是程式填字，不會送，要看 `search_suggest_click` 的 `suggest_value`、`search_recent_click` 的 `search_term`。內頁走表單送出，所以兩種都會送。
  - 程式把游標放回搜尋框要用 `search-panel.js` 的 `refocus()`，不要直接 `.focus()`：它會先在元素上加 `data-refocus`，`main.js`、`events.js` 的 `search_box_focus` 看到就不送。用 `relatedTarget` 判斷不行，Safari 點按鈕時按鈕不會取得焦點。
  - 活動總覽從網址還原搜尋、篩選後會呼叫 `trackEventsFilterResult()`（同首頁）；資料載入失敗時不呼叫，開著「抽卡 / 相卡機」時等機台資料到了才算，不然會誤記成 0 筆。
  - `inner-search.js` 的載入錯誤被 `catch` 接住，`js_error` 收不到，所以另外送 `data_load_error`（`source: inner_search`）；失敗後再點會重試，用 `errorSent` 限制每頁只記一次。
  - 手機地圖「這個範圍沒有機台／顯示全部 N 筆結果」（`map-mobile.js` 的 `fit-all`）走不到，已刪除：輪播列的是全部機台，只有 0 筆才會空，而 0 筆顯示的是 `emptyStateHtml()`。
- **踩到的**：①使用者會同時改本機檔案，早期直接寫回蓋掉過他的 CSS，之後一律先抓最新版比對再寫；②手機地圖 0 筆時一直停在載入動畫，要看 `html.data-ready` 判斷資料到了沒；③無結果時的按鈕文案曾經重複、筆數也不對，現在按鈕上的數字都用跟結果同一個函式算；④回答「常見做法」時先憑印象講，被要求查證後才去查，Netflix、Spotify 的例子沒有找到依據。
- **刻意沒做**：①內頁打字時背景不會變成搜尋結果（官方文件建議搜尋建議放頂列、送出後才換到搜尋頁；手機上也會被面板蓋住）；②機台和活動各搜各的，不混在一起，有結果時給一顆連到另一頁的按鈕；③桌機地圖保留排序，因為左邊清單真的會照它排，手機地圖固定照離畫面中心的距離；④「最近新增」排序，試算表沒有新增日期。
- **待辦**：①`docs/changelog.json` 的 v44、v45 已補；②新的 GA 事件已登記到「GA4 事件追蹤表」（2026/12/25），GA4 後台還要註冊自訂維度 `suggest_type`、`suggest_value`、`action`、`page`；③手機面板打開時按系統返回鍵會離開這一頁，不是關掉面板；④機台、活動兩個分頁的作品名稱寫法不同（例如同一部作品有沒有「☆」），會對不起來。
- **驗證**：雲端 Chromium＋假資料，測過 320～1440px 的排法、內頁與機台頁／活動頁的建議和筆數比對（6 種內頁 × 3 種寬度）、抽共用程式前後 75 種搜尋與篩選組合結果相同；Gill 在本機邊看邊調。篩選 sheet 用假資料測過 360～1280px 的勾選、捲動、關閉和模擬鍵盤；「最後更新」量過 360～992px 兩頁的位置與位移。GA 補漏用桌機 Chrome＋假資料點過，比對 `dataLayer` 裡的事件和參數，沒有在 GA 後台確認。沒有測：真機鍵盤與注音輸入法、iOS Safari、平板實機。

**v44（2026/12/23～12/24）：活動、作品、縣市、機台地點、機台作品都有自己的頁面＋SEO＋介面統一**：已 commit 並上線（`1686e62`，跟 v43.2、v43.3 同一個 commit）。每種頁面的網址、內容、收錄門檻見 `spec.md`「v44」，這裡只記改程式時要知道的事。內容以 `1686e62` 為準，之後的改動另外記。
- **為什麼做**：活動和機台原本只有彈窗，Google 只看得到 `/` 和 `/events`，搜活動名稱、「咒術 抽卡機」都找不到對應的頁面。
- **架構**：頁面全部由伺服器輸出（`api/event.js`、`api/topic.js`、`api/place.js`、`api/sitemap.js`），共用程式在 `api/_lib/`（底線開頭，Vercel 不會算成 function）。外框 `shell()` 在 `api/_lib/page.js`，樣式在 `css/event-page.css`，互動在 `js/pages/event/`、`js/pages/place/`；沒有 JS 也讀得到內容。這些頁是整頁捲動（`body.event-page`），跟首頁、活動總覽的內層容器不同。
- **function 數量**：現在 9 支，Vercel Hobby 上限 12 支，新增前先想能不能併進現有的（機台作品頁就是併在 `api/place.js`，用 `kind=ip` 區分）。
- **兩邊要一起改的規則**（前端是 ES Module、伺服器是 CommonJS，不能互相 import）：
  - 哪些機台算同一個地點：`js/ui/grid.js`（v45 起搬到 `js/shared/utils.js`）`groupLocations()` ↔ `api/_lib/places.js` `buildPlaces()`
  - 活動分組與代表 ID（同標題＋同期間，取最小的永久ID）：`events.js`（v45 起搬到 `js/core/events-data.js`）`groupHref()`、`js/pages/not-found.js` ↔ `api/_lib/events.js` `buildGroups()`
  - 最後更新時間：`utils.js` `buildLastUpdatedText()`／`renderLastUpdated()` ↔ `api/_lib/last-updated.js`
  - 價格張數：`utils.js` ↔ `api/_lib/machine-html.js` 的 `formatPerDraw()`
- **伺服器直接讀前端檔案的地方，改格式會壞**：`shell()` 從 `events-app.html` 用正規表示式取主導覽、側欄連結、「關於 KADO」彈窗；`api/event.js` 從 `js/core/events-data.js` 取 `EVENT_CATEGORIES`；`api/_lib/works.js` 把 `js/shared/work-aliases.js` 大括號裡的內容當 JSON 讀（雙引號、不能有註解、最後一筆不加逗號）；`notFoundPage()` 用字串取代 `404.html` 的標題與說明。
- **404 和 503 要分清楚**：找不到內容回 404；試算表抓不到回 503＋`no-store`，不能回 404，否則 Google 會把頁面移除。短時間大量開頁時 Google 偶爾會擋試算表，本機看到零星 503 是正常的。
- **快取**：頁面 `s-maxage=300`＋`stale-while-revalidate=86400`，404 只快取 1 分鐘，sitemap 1 小時。沒有快取時第一個人要等試算表，本機量到 1.4～1.9 秒。倒數標籤因此由前端補，伺服器算的天數可能是昨天的。
- **地點頁網址用店名、不用永久ID**：永久ID 跟著一台機台，汰換後那一列會被刪掉，整間店的網址會跟著失效。同名的店加「-場地／地址」。用永久ID 進來會 302（不用 308，因為同名的店增減時正式網址會變）到地點頁的 `#m-<永久ID>`。
- **永久ID 空白的機台不會出現在地點頁與作品頁**（`fetchMachines()` 會濾掉）。
- **試算表一列不等於一台機器**：一列是「某家店的某部作品」，同作品多個系列寫在同一列，所以不寫「幾台」，寫「幾部作品」（`worksCountText()`）。列表右上角的「N 筆」、地圖圖釘上的數字維持筆數。
- **機台彈窗（grid modal）已移除**：列表卡片連到 `/places/<永久ID>`，`/?id=` 列表模式由 `api/index.js` 轉過去；地圖模式（`&view=map`）照舊開地圖詳情，多一顆「查看完整頁面」。活動彈窗只剩月曆在用，總覽的卡片直接進活動頁。
- **返回列表接回原位**：瀏覽器沒有原封不動還原時，用 `sessionStorage` 記的排序與卡片位置接回去（`js/pages/machines/return-state.js`、`events.js` 的 `RETURN_KEY`）；使用者一動就停止對齊。
- **共用樣式（`css/style.css` 檔案最後）**：資訊列 `.info-list`／`.info-row`、操作列 `.info-actions`、圖片切換（`.ev-gallery` 與地圖詳情的 `.carousel` 同一套箭頭與張數）。新頁面沿用這些和 `.loc-card-grid`，不要另外做一種卡片。
- **機台作品頁、縣市頁、活動作品頁的收錄門檻**分別在 `api/_lib/works.js`（`MIN_PLACES`）、`api/_lib/topics.js`（`MIN_EVENTS`），地點頁在 `api/_lib/places.js`（`MIN_MACHINES`）；沒過門檻的頁面照常開啟，但加 `noindex`、不列入 sitemap。
- **按鈕與搜尋框**：v43 的 `--fill-gray6` 灰底改成白底＋細灰框，規則在 `css/style.css`「app 頁面」那段，全站共用。
- **網站名稱**：「KADO！動漫活動・抽卡機」要一起改的地方：`app.html` JSON-LD、`config/manifest.json`、每支 API 與 `api/_lib` 的 `og:site_name`。
- **間距規則（Gill 定的）**：左右 padding 是 16px，卡片之間的 gap 也要是 16px；≥992px 兩者都是 20px。
- **回到頂端按鈕**：全站都有。`body.event-page` 的捲動容器是 `document.scrollingElement`，scroll 事件的 target 是 `document`。`.ev-main` 底部留白 84px（≤991）／92px（≥992）是配合按鈕高度算的，改按鈕尺寸或位置要一起改。
- **logo 滑過動畫（`js/shared/logo-hover.js`）**：只在 ≥992px、有滑鼠、沒開減少動態效果時播。第一次滑到才下載 `loading-bounce.svg`，放進 shadow DOM 避免 class、id 影響頁面；滑鼠移開會跳完這一下才停。
- **Google Maps 連結**：一律用 `mapsQuery()`（`utils.js`），試算表的地址多半已含縣市，直接相接會變成「臺北市臺北市…」；沒有地址時用座標。
- **試算表的填錯提醒（2026/12/24 設在 Google Sheet，不在程式裡）**：機台、活動兩個分頁都有條件式格式，「結束日早於開始日」與「永久ID 重複」會變紅。日期填反時網站只會默默當成已結束，不會報錯。
- **踩到的**：①`page.js` 漏引入 `SITE_URL`，`node --check` 抓不到，頁面全部壞掉，改 `api/_lib` 後要真的打開頁面；②`.pl-report` 的 24px 間距因外距合併變成 28px，用 `display: flow-root` 解；③`.ev-toolbar + .ev-main { padding-top: 0 }` 會蓋掉桌機的上方間距，已移除；④`push.sh` 是 `git add .`＋強制推 `main`，會把 `Claude outputs/` 一起推上去，現在已加進 `.gitignore`（`.wrangler/` 也是）。
- **刻意沒做**：①網站畫面上的麵包屑（手機頂列已經滿了，層級也淺），只輸出結構化資料；②sitemap 不寫 `lastmod`，試算表沒有逐筆修改時間；③特典活動、聯名活動不標 `Event`，Google 的活動規範排除促銷內容；④活動總覽手機版的「最後更新」沒移到 header，放不下。
- **Search Console**：提交 sitemap、變更網址（舊網域 → `kadotw.app`）、要求建立索引都已完成（Gill，2026/12/25 確認）；收錄情況還沒看。
- **待辦**：`docs/changelog.json` 還沒補 v44；類型標籤（抽卡機、相卡機、POP-UP）文字對比約 2.7～3.6，低於建議的 4.5，會動到品牌色所以先不改。
- **驗證**：localhost 開過 sitemap 全部 313 個網址（2026/12/24）與轉址、返回位置、間距（360～1280 寬）；Gill 用 iPhone 看過正式站並回報回到頂端按鈕壓到標籤，已修。沒有測：真的送出機台回報、慢速網路、舊手機的毛玻璃順不順。

**v43.3（2026/12/24）：GA4 埋碼盤點（新頁面補事件、修正誤導的數字、頁面類型與分享來源）＋清掉沒用到的程式**：已 commit（併在 `1686e62` 裡）。事件表與全站規則見 `spec.md`「GA4 事件（伺服器輸出的頁面與 404）」，這裡只記改程式時要知道的事。
- **修正的數字**：活動地點 id 不再混進 `machine_id`；帶機台的事件加送 `perm_id`；用連結打開地圖／月曆／列表版型不再算成使用者切換；「分享連結被打開」「搜尋網址被打開」用 `entry` 分出站內點擊；地圖點圖放大補上機台；兩個記錯的關閉方式。**這些事件在 2026/12/24 前後不能直接比**。
- **gtag 提早載入**：原本 load 後 3 秒，太早換頁會連 `page_view` 一起遺失，改成 load 後瀏覽器閒置時（最多再等 1 秒）。PageSpeed 可能小降，沒有重測。
- **新檔 `js/shared/page-links.js`**：伺服器輸出的頁面與 404／503 共用，用事件委派送主導覽、logo、站內連結、`page_not_found`。新增 `shell()` 頁面要傳 `page` 代號；連結已有專屬事件就不要加進 `SECTIONS`，會重複計算。
- **新增帶機台的事件**要同時送 `machine_id` 與 `perm_id`；`main.js` 只有流水號時用 `permIdOf()`。活動地點的 id 不可放進 `machine_id`。
- **分享網址**一律過 `withShareUtm()`（`utils.js`）；伺服器轉址要用 `keepUtm()`（`api/_lib/page.js`），否則來源標記會掉。
- **`setView()`／`setCollageLayout()`** 由程式呼叫時傳 `{ auto: true }`，才不會被算成使用者切換；新頁面的 `page` 代號同時是 GA 的 `content_group`。
- **`js_error` 寫在四份 GA 片段裡**（`app.html`、`events-app.html`、`404.html`、`api/_lib/page.js`），要最早執行才抓得到模組載入失敗，改的話四處一起改。
- **機台回報累計改用永久ID**（`scripts/worker.js`，key 為 `report:${permId}`）：重新編號不會算到別台；舊 key 不搬移，累計從零開始。Worker 要另外部署：從 `config/` 跑 `npx wrangler deploy`，Vercel 不會部署它。寫這份文件時沒有確認是否已部署。
- **清掉的程式**：`main.js` 的列表卡片輪播、地圖彈窗圖片放大、3 個沒用到的 import 與 `openSortPanel`；`map.js` 的 `compact`；`map-mobile.js` 的 `isMobileSheetOpen()`；`style.css` 的 `.carousel-grid` 一組；`js/core/events-data.js.bak`、`.restore`。
- **刻意留著**：`events_page_view`（跟 GA 自動的 `page_view` 重複，還沒決定要不要刪）、`/api/event-share`（舊分享連結還會用到）、`SHOW_VENUE_NAV`（手機同地點標頭的導航鈕，先隱藏）。
- **本機看不到 GA 請求是正常的**：gtag 只在 `kadotw.app` 載入，要檢查事件請看 console 的 `dataLayer`。
- **驗證**：雲端 Chromium＋假資料，逐一點擊各頁並比對送出的事件；沒有真機、沒有在 GA 後台確認。

**v43.2（2026/12/24）：KADO logo 載入動畫（開場畫面、下拉刷新、地圖）**：已 commit（併在 `1686e62` 裡），雲端 Chromium＋假資料測過，沒有真機、沒有 iOS Safari。
- **原則**：有骨架卡片的地方用骨架，沒東西可看的地方才用動畫；剛進網站的開場是唯一例外。站內切換機台／活動頁刻意不放開場（會一直打斷，見下方「刻意沒做」）。
- **圖檔（由 `images/logo-stacked.svg` 分層做成，CSS 動畫寫在 SVG 裡、不用 JS、支援 `prefers-reduced-motion`）**：`images/loading-bounce.svg`（圖釘彈跳＋KADO 四個字母依序跳，140×148）、`images/loading-pin.svg`（只有圖釘，64×88；網址加 `#still` 會停住不動）。`loading-bounce.svg` 也被 `js/shared/logo-hover.js`（桌機滑過 logo）拿去用，改圖的尺寸、class 名稱或字母延遲時要一起檢查。
- **開場畫面（`app.html`／`events-app.html`）**：`<head>` 最後一段 inline script＋`<body>` 開頭的 `.splash`，**兩份要一致**。`sessionStorage['kado_splash']` 沒記過、且 `document.referrer` 不是本站才顯示，所以同一個分頁只出現一次，重新整理與站內換頁都不會再出現。資料回來由 `main.js`（`loadFromSheet()`／`showLoadError()`）、`events.js`（`initEventsPage`）呼叫 `window.__hideSplash?.()`。時間：logo 晚 0.3 秒才出現、出現後至少停 0.6 秒、最多蓋 3 秒、0.3 秒淡出。伺服器輸出的頁面（`api/_lib/page.js`）沒有開場。
- **下拉刷新**：`.ptr-spinner` 從圓圈改成兩張圖——下拉時 `.ptr-still`（`#still`）依距離從 0.4 放大到 1，放開後（`.loading`）換成 `.ptr-bounce` 彈跳。原本的 `@keyframes ptr-spin` 已刪除。
- **地圖（`map.js` `showMapLoading()`）**：第一次 `initMap()` 時在地圖容器裡加 `.map-loading`（`z-index: 700`，蓋住圖磚與標記、留在控制鈕下面），底圖圖層 `load` 後淡出，最多 4 秒；`?basemap=ofm` 沒有回傳圖層，不顯示。原本用完整 logo 版，因為會跟開場連看兩次同一個動畫，改成只有圖釘。
- **筆數**：資料回來才在 `<html>` 加 `.data-ready`，之前 `.count-badge` 用 `visibility: hidden` 藏住（位置保留），不再先顯示「0 筆」「0 個活動」；載入失敗時維持隱藏。
- **刻意沒做**：①骨架淡化、logo 疊在上面（做過預覽，跟左上 logo 重複，改採開場畫面）；②分享連結的中轉頁沒加，會馬上跳轉，來不及顯示；③B 款「定位波紋」沒採用，檔案保留在 `Claude outputs/kado-loading/kado-loading-ripple.svg`，不會部署。
- **本機重看開場**：要開新分頁或無痕視窗，重新整理看不到。
- **c2pa**：`loading-bounce.svg`、`loading-pin.svg`、`logo-stacked.svg` 寫入時被自動嵌入 `c2pa` metadata（各多約 8KB），依 v37 的決定已於 2026/12/25 清掉（只刪 `<metadata>` 與 `xmlns:c2pa`，圖像內容沒動）。之後再用 Claude 寫入這些檔案要再清一次。
- **驗證**：Playwright（390 寬手機、1280×760／800 桌機）測過開場的正常／很快／很慢／重新整理、下拉放開後的彈跳與收起、地圖載完淡出與 4 秒上限，都沒有 JS 錯誤。

**v43.1（2026/12/23）：活動頁「相關機台」同分頁開併卡彈窗**：已 commit（`0b0c570`），只做了 `node --check`，沒有實機點過。
- **起因**：`?id=` 分支呼叫 `openGridModal` 沒帶 `group`，從活動頁連回來看不到同場地的作品切換列（Gill 說的「舊版 modal」）。
- **做法**：`main.js` 用 `groupLocations()` 找出同場地整組傳入，預設選中 `?id=` 那台；`events.js` 拿掉桌機的 `target="_blank"`。
- **踩到的**：第一次誤解成要改去地圖版（加 `&view=map`），Gill 指正要的是列表版彈窗，已撤掉。
- **現況**：之後 `1686e62`（2026/12/24，地點頁）已取代這個做法：相關機台改連 `/places/<permId>`，列表模式的 `/?id=` 也轉到地點頁。

**v43（2026/12/21～12/22）：介面細修（活動頁手機頂列、同場地併卡、底色／關閉鈕統一）＋活動頁 pill 消失 bug 修正**：這一輪全部只改了工作目錄，**沒有 commit、沒有在真機／本機瀏覽器完整驗證**（只做了 JS `node --check`、CSS 大括號配對，以及用雲端瀏覽器看線上舊版重現 bug）。Gill 的 commit 訊息偏好：英文、條列。
- **活動頁手機頂列改 grid（`css/events.css` 檔尾 `@media (max-width: 991px)` 區塊）**：`#eventsTopBar` 變 grid（`auto minmax(0,1fr) 44px`），`header`／`.toolbar`／`.events-filter-row`／`#eventsFilterBar` 都 `display: contents`，HTML 與 JS（搬快速篩選、`sortWidget.render`）不用動。第 1 列訪客 banner、2 列 logo pin／搜尋框／單顆「另一個檢視」圓鈕、3 列 pill＋筆數（月曆模式筆數下移到第 4 列、pill 列滿寬）、4 列排序／排列切換或月份導覽、5 列星期列。`--events-top-bar-height` fallback 211px → 194px。
- **同場地併卡（`js/ui/grid.js` `groupLocations`）**：key＝場地名＋期間限定＋地點，同場地多作品併成一張卡；卡片底部 `.card-works` 為橫向標籤列（`.tag-work` 白底藍字、左右 16px 淡出遮罩）。機台 Modal（`js/core/main.js` `openGridModal`）改成 `.modal-works` chip 切換，外包 `.modal-works-wrap`，滑鼠裝置（`pointer: fine`）有上一個／下一個箭頭（`updateWorksNav`，一次捲 60% 寬，GA `modal_works_nav_click`）；chip 列左右 16px 直接裁切（不淡出），比照活動 Modal 的相關機台列。
- **底色與元件色**：`body.events-standalone` 與頁面底色改白；搜尋框、未選中 `.filter-pill`、`.sort-btn` 用 `--fill-gray6`；月曆（星期列、日期格、週列）與當日活動面板用 `--calendar-bg`（`color-mix(in srgb, var(--fill-gray6) 48%, var(--fill-white))`，≈#F8F8FB）；桌機 `.app-nav`、`.grid-modal-box` 改白。
- **活動頁小調整**：城市 tab 未選中 `border: 1px solid var(--fill-gray-16)`；相關機台卡 `flex: 0 0 auto`＋名稱 `white-space: nowrap`（不換行、列表可橫向捲）；`.related-machine-item:hover` 外框 `inset 0 0 0 0.5px`。
- **當日活動面板毛玻璃**：`.day-events-header` 改 `position:absolute`（高 64px，`color-mix(... 78%, transparent)`＋`backdrop-filter: blur(16px) saturate(1.4)`），`.day-events-panel` 加 `position: relative`，`.day-events-body` 上方 padding 72px 讓清單從標題列下面捲過。
- **全站關閉鈕統一**：`css/style.css` 檔尾一組 `button.filter-sheet-close／.popup-close-btn／.grid-modal-close／.changelog-close／.day-events-close` 皆 32px 圓、`background: var(--fill-gray-8)`；`.mm-icon-btn` 同步 32px 灰底，`.mm-sheet-close` `top: 32px`（圓心不變）。用 `button.xxx` 的 (0,1,1) 權重壓過單 class 規則，不依賴載入順序。
- **桌機地圖詳情關閉鈕（`#detailCloseBtn`）**：原本是 `.map-scroll-wrapper` 裡的 sticky 包裝，捲動開始會跳約 8px（sticky `top:0` 對 `.location-list` 的 `padding-top: 8px`），捲到底的彈性回彈時還會晃。改成放在 `<aside class="sidebar">` 裡、捲動容器**外面**（`app.html`），`position:absolute; top:8px; right:21px`；`js/ui/map.js` 的 `openDesktopSidebar` 加 `.sidebar.detail-open`、`closeDetailPanel` 移除；`.sidebar` 補 `position: relative`。**橡皮筋晃動這個推論沒在真機驗證過。**
- **bug 修正（`js/pages/events/events.js`）**：網址帶參數載入（`?view=calendar`、`?category=…` 等，`initEventsPage` 的還原區塊）會第二次呼叫 `filterWidget.render()`，它 `innerHTML=''` 清空 `#eventsFilterBar`，把之前搬進去的「今日活動」「抽卡 / 相卡機」兩顆 pill 與排序鈕整組刪掉（`getElementById` 再也找不到），線上舊版同樣會發生。修法：`initQuickFilters()` 先把兩顆 pill 元素存進 `quickPillRefs`，`quickPill(id)` 取用（`positionQuickFilterGroup`、`renderQuickFilters`、`setView` 都改用它）；還原區塊 `positionQuickFilterGroup()` 後補 `sortWidget.render(...)` 與 `renderQuickFilters()`。
- **注意**：`app.html`／`events-app.html` 載入 `css/style.css`、`css/events.css` 沒帶版本參數，改完要硬重新整理（Cmd+Shift+R）才看得到；是否加 `?v=` 還沒決定。`docs/changelog.json` 仍沒補 v37.1 之後。

**v42（2026/12/20～12/21）：手機地圖改成「精簡頂列＋底部卡片輪播＋摘要 sheet」（方案 B），12/21 追加質感更新、sheet 位置圓點、定位詢問小卡、控制鈕搬到左上角**：版面先在 Claude Design 畫布「KADO 手機地圖版面方案」比較 A／B／C 三案，Gill 選 B 才動程式。只影響 ≤991px 的地圖模式；桌機與手機列表模式不變。**已 commit（12/20 版面改版 `dd2b0a9`、12/21 追加 `43077a7`），沒有真機實測。**
- **新檔 `js/ui/map-mobile.js`**：輪播＝符合篩選的**全部**地點（**不限地圖可見範圍**；同座標多台併成一張卡，跟地圖上同座標共用一個 pin 對齊；卡片顯示場地名、「N 台機台」與各作品，點了展開成那個地點的輪播），依離可見區中心的距離排序，一次放 30 張（`MAX_CARDS`），滑到剩 6 張（`LOAD_AHEAD`）再補下一批，可以一直滑下去、**沒有「還有 N 台」那張**；左右滑換選中機台時地圖**一律平移到那個 pin**（再遠也跟過去，`panLocIntoView`）；使用者自己拖／縮放地圖才依新的可見區中心重排（初版只列可見範圍內、最多 30 張、多的補一張「還有 N 台」，12/21 依 Gill 要求改成可無限滑）（程式移動用 `ignoreMoveUntil` 擋掉，不然滑輪播會一直被打斷）。點單一 pin＝輪播重排、該台排第一；點同座標多台 pin＝輪播只留這個地點＋地點標頭（「目前有 N 台機器 · 距離 X」＋✕ 回到全部機台；導航鈕目前隱藏），**手機不再綁 cluster popup**。點卡片＝摘要 sheet（資訊、Google Maps 連結、分享、回報都在摘要裡，版面見下方「12/21 追加（同一個對話後半）」；左右滑換台），有圖片才多一個「查看圖片」鈕，往上拉或按鈕展開照片，往下拉收合、再往下收回。開 sheet 會 `history.pushState`，Android 返回鍵先收 sheet。篩選後畫面內一台都沒有時自動 `fitBounds` 到結果。分享連結 `?id=…&view=map` 改呼叫 `openMobileMachine(loc, { expand: true })`。
- **`js/ui/map.js`**：刪掉整套 peek／mid／full bottom sheet（`sheetLevel`、`applySheetLevel`、`openMobileSheetSummary`、`levelHeightPx`、`initBottomSheet` 等）；marker click、點地圖空白處、`renderMapLocations` 在手機轉交 `onMobile*`。跨 991px 斷點時用 `matchMedia` 監聽整個重畫（cluster popup／桌機側欄列表只在桌機建立）。手機模式資料到了會清掉 `#locationList` 的 skeleton，避免 `loadFromSheet()` 每次背景刷新都重畫地圖。
- **`js/core/main.js`**：`applyFilters()` 拿掉 sheet 層級記憶／還原（`prevSearchKw`、`sheetLevelBeforeSearch`、`sheet_auto_expand`）。
- **`app.html`／`css/style.css`**：`#mapView` 新增 `.mm-ui`（`#mmVenue`、`#mmCarousel`，含 skeleton）與 `.mm-sheet`；地圖模式頂列改 grid（logo 只露 pin、搜尋框、列表鈕／篩選 pill、筆數），排序鈕在地圖模式隱藏（訪客 banner 照常顯示，12/21 後半改回來）；縮放鈕隱藏，「字」＋新的定位鈕（`.mm-locate-ctrl`，桌機隱藏）12/20 先放右下、跟著輪播／sheet 上緣移動，12/21 改成併成一組固定在左上角（見下方「12/21 追加：控制鈕搬到左上角」）；看詳情時其他 pin 半透明；`(hover: none)` 時 `.view-btn` 不吃黏住的 hover 色。
- **進地圖自動定位**（`maybeAutoLocate()`）：這次載入第一次打開手機地圖時，用 `navigator.permissions.query` 查定位權限，**已允許**（用過「依距離排序」或定位鈕）才直接定位、放大到所在地；拒絕過、不支援查詢都維持全台視角、不主動跳詢問（一進來就問被拒後網站不能再問，Lighthouse 也會扣分）；**還沒問過（權限狀態 `prompt`）**12/21 起改顯示詢問小卡，見下方「12/21 追加：定位詢問小卡」。定位回來時使用者已經自己拖過地圖、點過 pin／卡片，或是分享連結開的某一台，就只補藍點和距離、不搶地圖。定位鈕與自動定位共用 `localStorage['geo_permission_denied']`（跟 `sort-widget.js` 同一個 key）。用 Vercel IP 推測縣市的 `/api/geo` 還沒決定、沒做。
- **GA 新事件**：`map_carousel_swipe`、`map_venue_open`、`map_venue_close`、`map_sheet_step`、`map_locate`（帶 `trigger`：`button`／`auto`／`prompt`）、`map_locate_prompt`（12/21 新增，`action`：`shown`／`accept`／`skip`）；沿用 `card_click`（source `map_carousel`／`map_venue_carousel`）、`detail_panel_close`、`sheet_toggle`（state `summary`／`full`）、`gmaps_click`（source `map_mobile_sheet`／`map_venue_bar`）。`spec.md` 事件表 12/21 已補，GA4 後台還沒登記。
- **12/21 追加：質感更新（預覽 A）**：先在 Claude Design 畫布「KADO 手機地圖：配色與質感預覽」比較（現在／預覽 A／預覽 B），Gill 選 A；全寫在 `css/style.css` 最後一段「視覺質感更新（預覽 A）」，要還原就刪那一段（定位小卡與左上控制鈕的樣式在手機區塊裡）。①**毛玻璃**（`backdrop-filter: blur(16px) saturate(1.4)`）：`.mm-venue`、`.mm-locate-prompt`、`.mm-card`（選中的也是，只靠藍框＋藍色陰影區別，預覽時原本是近乎實心，Gill 要求改一致）、「字」／定位鈕；**只用在浮在地圖上的元素**，頂列、分頁列、訪客橫幅維持實心（毛玻璃要底下有東西才看得出來，這幾個跟地圖不重疊；預覽 B 的浮動版型沒選）。底色預覽時 64%，目前檔案裡是 **80%**（Gill 自己調的）。②**陰影**純黑改藍灰（`rgba(30,50,90,…)`，帶底圖色調）：篩選／排序面板、popup、彈窗、關於面板、頂列、sheet、標記。③**標記**上亮下暗漸層（`color-mix()`，不支援時沿用純色）；多台標記外圈 6px／18% 單層同色光暈（雙層加強版預覽過、Gill 沒選）；選中的標記脈動光環（`kado-pulse`，`prefers-reduced-motion` 時停掉）。④**底圖濾鏡沒動**：`basemap.js` 的 `tilePane` 濾鏡（`sepia(0.3) hue-rotate(170deg) saturate(0.8) brightness(0.97)`）是 iPhone 與桌機底色不一致的可能原因，預覽 A 沒包含，待決定要不要拿掉。
- **12/21 追加：摘要 sheet 位置圓點**：handle 下方最多 5 顆（`#mmSheetDots`、`renderSheetDots()`，在 `openSheet()`／`stepSheet()` 更新；只有 1 台或不在卡片列表裡時隱藏），目前這台放大成深色，窗口兩端若還有更多就縮小；不能點，只提示「還有別台」，切換仍靠左右滑；sheet 多約 12px 高（高度用 handle 實際高度算，會自動跟著）。起因是 Gill 覺得左右滑切換不明顯；預覽過 ①箭頭按鈕 ②頁碼 ③邊緣箭頭 ④底部列 ⑤圓點，選圓點。第一次看到摘要時的「‹ 左右滑可看下一台 ›」文字提示維持不變（`maybeShowSwipeHint()`，只出現一次）。
- **12/21 追加：定位詢問小卡**：權限狀態 `prompt`（還沒問過）時，在輪播上方（`#mmLocatePrompt`，在 `.mm-ui` 裡、`.mm-venue` 前）顯示「顯示你附近的機台？［使用我的位置］［略過］」；按「使用我的位置」才呼叫 `locateMe(…, { trigger: 'prompt' })` 觸發瀏覽器詢問，按「略過」記 `localStorage['geo_prompt_skipped']='true'`、之後不再顯示；`geo_permission_denied` 為 true、使用者已動過地圖或按過定位鈕時也不顯示。要重看小卡得把網站定位權限重設為「詢問」並清掉 `geo_prompt_skipped`（無痕分頁最快）。定位功能需要 HTTPS 或 `localhost`，用區網 IP 在手機上測會被瀏覽器擋。
- **12/21 追加：控制鈕搬到左上角**：「字」＋定位鈕併成同一組（單一外框 16px 圓角與陰影、中間分隔線，`#mapView .leaflet-top.leaflet-left`，`top: 28px; left: 16px`＝地圖往上延伸 16px 藏在頂列後面再留 12px），不再貼著輪播／sheet 上緣。起因是 Gill 發現點卡片、切換機台時按鈕會上下跳（貼著最下面那個元素的上緣，每台摘要高度不同就跟著動）。順手刪掉不再使用的 `updateBottomInset()`、`--mm-bottom`、`--mm-gap`（`bottomInset()` 還在，定位與平移地圖要用）。
- **12/21 追加（同一個對話後半）：輪播無限滑、摘要卡改版、倒數標籤與細修**：Gill 在預覽後逐項要求，全在 `map-mobile.js`／`style.css`／`app.html`，不影響桌機。①**輪播**改成符合篩選的全部地點、可無限滑、地圖跟著滑到的卡走（見上方輪播那條）；一開始「滑不下去」是因為只列可見範圍內的 30 台。②**輪播卡片倒數標籤**：「倒數 N 天／最後一天」（`getEndingBadge()`，只在結束前 3 天內，黃底 `.ending-badge`，跟摘要卡同一個樣式），排在類型徽章後、距離 chip 前；同地點多台併成的卡取最快結束的那台，展開成同地點輪播後每張各標各的。③**卡片第二行**：一般卡只放作品；同地點輪播裡的卡不重複場地名（場地名在上方標頭；`name`／`edition` 跟場地名相同時也濾掉）。④**同地點標頭**文字「目前有 N 台機器」（原本「這裡有 N 台機台」），「導航」鈕先隱藏（`SHOW_VENUE_NAV = false`，改 true 恢復）。⑤**摘要卡版面對齊列表詳情**（原本是導航／分享兩顆大鈕＋「更多資訊」）：標籤列（類型、倒數、距離）→標題→資訊區（期間限定灰底標籤、場地、地址、作品［可點，帶入搜尋］、系列、一抽張數、營業時間、備註，沒有的欄位不顯示）→「前往 Google Maps 查看 →」連結（左）＋「分享」淺藍膠囊（右）→機台還在／不在了回報鈕→「查看圖片」鈕。**照片是唯一收在展開區的東西**；沒有圖片就沒有「查看圖片」鈕、也不能往上拉展開（`sheetHasMore()`）。展開鈕的箭頭用輪播同款 chevron（旋轉成上／下）、「收合」與圖片區間距 16px、圖片區左右 16px／下 24px。⑥**不顯示頁碼列**：試過「‹ 1/21 ›」列，Gill 覺得太佔位置，改成第一次打開摘要時浮在 sheet 上方一次的深色提示「‹ 左右滑可看下一台 ›」（`mm_swipe_hint_seen`，3.2 秒或一碰就消失，摘要順勢左右抖一下），之後只靠左右滑；12/21 稍晚再加了位置圓點（見上）。同時拿掉上一台／下一台按鈕，`map_sheet_step` 的 `method` 實際上只剩 `swipe`。⑦**關閉鈕固定在 sheet 右上**：不再跟著卡片內容一起捲或被左右滑帶走（`.mm-sheet-close` 放在 `app.html` 的 `#mmSheet` 底下，不在每台的 HTML 裡；標籤列右邊留空間避免重疊）。⑧**展開高度**：上限是地圖區高度扣 28px（地圖藏在頂列後面的 16px＋頂列下方留 12px 空隙），**CSS `.mm-sheet` 的 `max-height` 與 JS `expandedHeight()` 的 `maxH` 要一起改**；高度用內容的 `getBoundingClientRect()` 量（不用 `scrollHeight`，sheet 比內容高時它只會回傳 sheet 自己的高度、縮不回來），先切 `expanded` class 再量，圖片 `loading="lazy"` 載完再重量一次（`#mmSheetBody` 的捕獲階段 `load`），不然圖下面會多一塊空白。⑨**訪客橫幅**在地圖模式照常顯示在最上面（跟列表模式同一條）；排序鈕仍隱藏。
- **踩到的**：①輪播一開始是「一台機台一張卡」，同一個商場 4 台就出現 4 張幾乎一樣的卡（Gill 在實機發現），改成依座標分組，一個地點一張；②`ignoreMoveUntil`（忽略程式自己移動地圖的時間窗）會連使用者在那 0.9～1.2 秒內的拖曳一起忽略，自動定位後特別明顯，改成地圖容器收到 `touchstart`／`wheel`（真的使用者輸入）就立刻解除；③同地點 7 台、作品列很長時卡片被撐到 634px：作品列 `nowrap` 會把 flex 子項撐寬，`.mm-card` 要加 `min-width: 0`；④測試假資料只有 71 筆時筆數文字比按鈕窄，量不出問題，真實 533 筆才看到「第三欄被筆數撐寬、按鈕不貼右邊」——**測版面要用接近真實的位數**；⑤摘要卡圖片下面多一塊空白，是高度在切 `expanded` 之前就量好、`scrollHeight` 又縮不回來、圖片 lazy 載完沒重量，三件事疊在一起（修法見上方⑧）；⑥為了讓頂列圓角露出地圖，把 `#mapView` 往上拉 16px（`margin-top: -16px`）時，沒補 `height: calc(100% + 16px)` 會在底部多出 16px 空隙，上下緣都要量。
- **刻意沒做／待決定**：①結束日要做成篩選、卡片標籤（「剩 3 天」）還是不處理，Gill 說留到最後再決定，結束日篩選沒做；輪播卡片的倒數標籤 12/21 後半已補上（見上方「12/21 追加（同一個對話後半）」）；②依縮放層級的聚合（全台視角 pin 重疊、會點錯）；③**輪播**圓點指示（卡片數不固定，改用露出下一張卡片暗示可滑；摘要 sheet 的位置圓點 12/21 已做，見下方）；④`docs/changelog.json`、`sw.js` 沒動；⑤輪播卡片進場動畫（前 3 張淡入＋上移 8px）預覽過，但 Gill 只同意脈動光環，已移除、沒進程式（顧慮：`renderCards()` 整列重畫，進場動畫會在每次重排時重播）。
- **驗證**：雲端 Playwright（Chrome，390×844 觸控模擬＋1280×800）＋假資料 71 筆（台北／台中／高雄，含同座標 2～3 台），Leaflet 用 npm 的 1.9.4、圖磚被擋（灰底、CARTO 退回 OSM，所以「字」按鈕是手動補上測排版）。測過：載入、點單一／多台 pin、輪播滑動與地圖連動、sheet 展開／收合／左右滑換台／往下拉關閉、返回鍵、搜尋移到結果、0 筆、定位（模擬座標）、分享連結、手機↔桌機切換。桌機地圖兩個畫面、手機列表模式與修改前逐像素相同。**沒測**：iOS Safari／實體手機、真實圖磚與「字」按鈕、真實 531 筆資料的效能、慣性滑動在實機的手感。12/21 後半的改動（無限輪播、摘要卡改版、倒數標籤、關閉鈕固定、展開高度）同樣用雲端 Playwright 量過卡片寬度、間距與高度、圖片高 200／500／3000px 的下緣留白（約 24px），仍沒有真機實測。
- **12/21 追加部分的驗證**：質感更新、位置圓點、定位詢問小卡、左上控制鈕、移除 `updateBottomInset()` **都還沒在瀏覽器或真機跑過**，只做了 JS 語法（`node --check`）與 CSS 大括號檢查；定位小卡預覽在畫布 `LocatePrompt`（舊樣式，程式裡已套毛玻璃）。`43077a7` 裡另包含 Gill 自己改的 `.mm-icon-btn` 背景改白、`.mm-swipe-hint` 背景 0.72→0.80；commit 之後 Gill 又微調了定位詢問小卡的尺寸（內距 16px、副標 14px、按鈕字 14px）和 `events.css` 的 `body.events-standalone`（拿掉 `min-height: 100vh`），這幾處在寫這條時還沒 commit。

**v41（2026/12/19～12/20）：自訂網域 `kadotw.app` 上線（DNS、轉址、Worker、CARTO、Search Console）**：補完 v40.1「網域」那一項沒做完的落地步驟；程式碼的網址替換在 v40.1（commit `86fa141`，`chore:`），這條只記同一段對話裡實際做完、有確認過的事。使用者在各服務畫面上操作（付款與密碼都由使用者自己輸入），Claude 負責查詢、檢查程式碼與驗證。
- **購買**：Cloudflare Registrar 買 `kadotw.app`（續約約 US$14.20／年、自動續約開、到期 2027/12/19）。比較過 Vercel（首年 US$9.99、之後 US$15.00／年）後選 Cloudflare。
- **DNS（Cloudflare）**：`@` CNAME → Vercel 專案頁顯示的值（`…vercel-dns-017.com`），Proxy 關閉（DNS only）；`www` 另加一筆 CNAME。
- **Vercel Domains**：`kadotw.app` 為 Production，不勾「Redirect apex domains to www」；`www.kadotw.app`、`kadotw.vercel.app`、`cardradartw.vercel.app`、`taiwan-gacha-map.vercel.app` 全部 308 → `kadotw.app`。
- **Worker**：從 `config/` 跑 `npx wrangler deploy` 成功（`visitor-counter`，Version ID `db1e3809-c8df-4586-8048-52af05f34cfe`，KV `VISITOR_KV` 有綁），補完 v40.1 的 ⚠️。
- **CARTO**：Key 1 的 Referer 白名單現有 `kadotw.vercel.app`、`kadotw.app`。
- **Search Console**：新增「網域」資源 `kadotw.app` 並驗證；提交 `https://kadotw.app/sitemap.xml`；舊資源 `kadotw.vercel.app` 保留。
- **GA4**：`G-NGGBNKBJB9` 不綁網域，程式碼沒動；GA 後台沒檢查。
- **踩到的**：①Vercel 不允許轉址串連（`taiwan-gacha-map.vercel.app` 原本轉到 `kadotw.vercel.app`，所以先改另外兩個、最後才改 `kadotw.vercel.app`）；②Search Console 網域資源提交 sitemap 輸入 `sitemap.xml` 會被拒（「Sitemap 位址無效」），要輸入完整網址；③Cloudflare 預設會提示開橘色雲朵，連 Vercel 要保持灰色；④Claude 一開始把 Cloudflare 的記錄說成 A record，實際 Vercel 畫面要的是 CNAME，以 Vercel 顯示的值為準。
- **刻意沒做／待辦**：①對外分享的舊連結（Threads 等）沒更新，靠轉址仍可用；②PWA 已加到主畫面的使用者有沒有受影響沒檢查；③`docs/changelog.json` 沒補。**後續（12/25 使用者回報）**：Search Console「變更地址」已按下「驗證並更新」，新 sitemap 狀態已由「無法擷取」變「成功」。
- **驗證**：`https://kadotw.app/sitemap.xml`、`/robots.txt` 網址全是新網域；首頁 canonical 與 JSON-LD 是新網域；`www.kadotw.app` 轉到 `kadotw.app`；`https://kadotw.app/` 地圖載入 18 張 CARTO 圖磚、主控台沒有錯誤。**沒測**：新訪客人數是否 +1、`/events` canonical、og 分享圖、Safari／實體手機。

**v40.2（2026/12/18～12/19）：主導覽細節調整（側欄／分頁列樣式、手機與平板的捲動收起）**：補充 v40.1 的導覽項目，只記同一段對話裡實際改進程式碼的細節；v40.1 的 Modal 修正、title、網域不在這條。導覽方向（手機／直向平板貼底分頁列、桌機／橫向平板左側欄，斷點 991px）先在 Claude Design 畫布選定才動程式。**本條沒有真機實測。**
- **桌機側欄**：112px；4 個分頁成同一組（每顆 72×72、間距 16px、字重 400）；回報表單／關於 KADO 以 `position: fixed` 疊進側欄，JS 綁定沒動；選中＝藍字＋粗體＋`--fill-blue-8` 底（不用漸層、不加陰影）；側欄底色 `--fill-gray6`。圖示改 Material Symbols Rounded，未選 outlined、選中 filled（`.ic-o`／`.ic-f`）。
- **「最後更新」**：`utils.js` 新增 `renderLastUpdated()`；桌機放側欄底部（距底 20px）、三行置中、不顯示冒號。
- **頂部列／banner**：`.top-bar` 桌機為 CSS grid；訪客人數 banner 維持整條最上方（試過放進搜尋列、放進側欄底部都不滿意，已還原）；`--banner-h`，`visitor.js` 失敗時設 0px；搜尋框距頂 20px、筆數距搜尋框 16px；`#gridView` 上方 padding 4px（桌機）。
- **手機／直向平板**：選中分頁無淺藍底；回報表單（`.report-link`）與關於 KADO（`#changelogLinkMobile`）搬進底部分頁列（`.app-nav-extra`，桌機隱藏），列表底部那行只剩最後更新；列表模式往下滑，分頁列與頂部列一起收起（`body:not(.map-view):has(.top-bar.bar-hidden)`），`body` 預留的 `padding-bottom` 同步歸零（第一版漏了這個，捲動時下方留一條灰底），回到頂端按鈕 `bottom` 降為 16px＋safe-area；地圖模式分頁列常駐。
- **回到頂端按鈕**：改成舊活動 FAB 的樣式（藍色漸層＋模糊＋藍陰影，hover 展開），箭頭換 Rounded `arrow_upward`。
- **踩到的**：「grid view 上方 padding」第一次誤改成地圖側欄的 `.location-list`（應為 `#gridView`）；側欄回報表單／關於 KADO 字重曾寫 500，跟分頁的 400 不一致；圖示第一版不是 Rounded。
- **沒做**：`sw.js` `CACHE_VERSION` 沒動、`docs/changelog.json` 沒補；機台一鍵回報的狀態樣式與活動橫幅合併同活動卡片只做了預覽、沒進程式。
- **驗證**：Chrome（Playwright）在 390／820／1280px 截圖確認排版（擋網路、只有假的人數與更新時間，沒有真實卡片資料）；捲動收起只用手動加 `.bar-hidden` 測過（內容區底部 536→600px），沒有真實捲動或真機測試；`:has()` 需 iOS 15.4／Chrome 105 以上。

**v40.1（2026/12/19～12/20）：主導覽、多關鍵字搜尋、活動 Modal 捲動修正、改用 kadotw.app**：commit `df0c157`（導覽／搜尋／Modal／title）與 `86fa141`（網域）。**本條依 commit 訊息與程式碼整理，沒有逐項實測。**
- **主導覽**：取代右下角 `.events-link` FAB，兩頁共用 `<nav class="app-nav">`；≤991px 貼底分頁列、≥992px 左側 112px 側欄；4 個分頁（機台／活動／回報表單／關於 KADO）。規格見下方「主導覽（機台｜活動）：取代右下角 FAB」。順手新增 `images/logo-stacked.svg`、回到頂端按鈕改成藍色漸層 FAB。
- **多關鍵字搜尋**：`utils.js` 新增 `normalizeSearchText()`（NFKC＋小寫＋「臺」→「台」）與 `matchesSearch(keyword, fields)`（空格分隔、全部命中、每個關鍵字可落在不同欄位）；`main.js` 機台篩選與 `events.js` 活動篩選都改用它；筆數單位「個地點」→「筆」。
- **活動 Modal 捲動位置修正**：`openGroupFromKey()`／`closeEventDetailModal()` 原本都呼叫 `renderAll()`，會把 16＋40 分批渲染的列表重畫回第一批，內容變短、捲動位置被擠掉。改成只呼叫新的 `syncSelectedCards()`（切換月曆橫幅 `.selected`）；拼貼格／列表卡片沒有選取樣式所以不用處理；day-events-panel 的 `.selected` 仍由原本的手動清除處理。**以後別在開關 Modal 時呼叫 `renderAll()`。**
- **活動頁 title**：`api/events.js`、`api/event-share.js` 的 `TITLE` 改成 `KADO｜動漫快閃店·展覽·CAFÉ·特典活動情報`（取代 v39 的 `KADO!｜…`）。
- **網域 `kadotw.app`**：`sitemap.xml`、`robots.txt`、`app.html` JSON-LD、四支 API 的 `SITE_URL`、`scripts/worker.js` 的 `SITE_URL`、三份 docs 都已換；`counterapi.dev` namespace 與歷史更新日誌條目刻意不動。**⚠️ Worker 要從 `config/` 重新 `npx wrangler deploy`，否則 Origin 檢查還是舊網域，`kadotw.app` 的人數會停止增加（見 v38.1、v40）；是否已部署沒有確認（v41 已部署）。**
- **待辦**：（舊網域轉址、Search Console 新資源已在 v41 處理）`og.png` 等分享圖檢查；`docs/changelog.json` 仍沒補 v37.1 之後。
- **驗證**：Modal 修正只做了 `node --check`；導覽列、搜尋、網域切換都沒有實測。

**v40（2026/11/29）：訪客計數 KV 寫入額度預警（2026/11/24）的處理紀錄**：這條只整理那次對話的來龍去脈與取捨；程式改動（`c460c44`）已列在下方 v38.1 的「訪客計數 Worker」，規格見 spec.md「訪客計數 Worker 寫入限制」。**成因是我推論的，沒有用 Cloudflare 後台 KV Metrics 驗證；免費額度數字憑記憶，以官方 KV limits 頁為準。**
- **起因**：2026/11/24 凌晨 Gill 收到 Cloudflare 信「Workers KV 免費額度已用 50%」（超過會讓 KV API 回 429、Worker 內的 KV 操作失敗；UTC 00:00 重置，台灣時間 08:00）。信裡沒寫是哪一種操作。
- **推論**：每次載入頁面 Worker 做 1 次 `get` + 1 次 `put`，兩頁都載 `visitor.js`；免費版寫入約 1,000 次／天、讀取約 10 萬次／天，所以一定是寫入先到 50%（約 500 次載入）。可能來源：連日 perf 測試（Lighthouse／PageSpeed／手動重整每次都 +1）、SEO 調整後爬蟲重抓、一般流量。**這只是推論，沒有逐項確認。** 11/26 另有兩波約 1,200 次、幾乎全來自 HKG 節點的請求把額度用完（見 `scripts/worker.js` 註解），才又加了 `Origin` 檢查（`48aed99`）。
- **這次對話做的事**：①Worker：UA 像機器人／測速工具的請求只讀不寫；新增唯讀 `/?peek=1`（60 秒 `Cache-Control`）。②`visitor.js`：`localhost`／`127.0.0.1`／`[::1]` 自動加 `?peek=1`，本機測試不 +1。③11/24 約 04:41 從 `config/` 跑 `npx wrangler deploy` 部署 Worker（Version ID `0ad838ba-85ae-4b71-96ff-8dd0ab72bae5`）。④commit 訊息由我提供（英文條列），Gill 自己 push。
- **評估後否決**：「同一個瀏覽器一天只 +1」（`localStorage` 記 `kado_visit_day`，今天算過就改打 `?peek=1`）。我實作過一版，Gill 說比較喜歡原本「每次載入 +1」，所以在 commit 前還原，沒進 repo。代價：真人載入超過約 1,000 次／天還是會用完額度。「每 30 分鐘 +1」折衷也提過，沒採用。
- **不升級付費**：Gill 不想付費（Workers Paid 最低 $5／月）。免費版超額不會自動扣款，只是當天 KV 操作失敗到隔天重置。
- **額度用完時的影響**：Vercel 上的網站本體不受影響；`loadVisitorCount()` 的 `catch` 會把人數 banner 設成 `display:none`；`POST /report`（機台一鍵回報）要讀寫 KV，會失敗。
- **部署踩到的**：Worker 不隨 Vercel 走；要在 `config/` 資料夾跑 `npx wrangler deploy`（`wrangler.toml` 在這裡，`main = "../scripts/worker.js"`）。`wrangler login` 曾因 OAuth 等不到授權而逾時（瀏覽器沒趕上按允許），重跑一次並馬上授權就成功；備案是 Cloudflare API Token（環境變數 `CLOUDFLARE_API_TOKEN`，不要存進專案）。Discord webhook 密鑰存在 Cloudflare 上，重新部署不會清掉。
- **沒做／待辦**：真人流量長大再改 Durable Objects 或 D1（免費寫入額度大很多）；機器人辨識只靠 UA 字串，Lighthouse 會帶 `Chrome-Lighthouse` 標記是憑印象、沒實測；部署後沒有拿到「`curl …/?peek=1` 連打兩次人數不變」的驗證結果。
- **驗證**：兩個檔案都跑過 `node --check`（只驗語法）；`wrangler deploy` 回報部署成功。其餘沒有實測。

**v39（2026/11/27）：活動頁 title 調整**：只動文案、不影響畫面與功能。`events-app.html` 的 `<title>`、`api/events.js` 與 `api/event-share.js` 的 `TITLE` 常數，從 `動漫快閃店・展覽・CAFÉ・特典活動情報｜KADO！` 改成 `KADO!｜動漫快閃店・展覽・CAFÉ・特典活動情報`（品牌前置、`!` 半形）。三處要一起改。
- **待決定**：首頁是全形 `KADO！抽卡機在哪`，活動頁現在是半形 `KADO!`，標點不一致，要不要統一還沒定。
- **驗證**：只對照程式碼，沒有實測；上線後 view-source `/events` 確認 title。

- **v39 追加：活動頁／首頁載入效能再優化**（Lighthouse PageSpeed 逐項處理，細節見 spec.md「載入效能再優化（v39 追加）」）：活動 Sheet 在 `<head>` 預抓並 10 秒共用、前 2 張卡片 eager＋`fetchpriority=high`、拼貼改 IntersectionObserver 分批、卡片縮圖 480px、`aspect-ratio` 占位、`event-match.js` 快取＋索引、forced reflow 改 `ResizeObserver`／`matchMedia`、訪客計數與「最後更新」延後、iOS bottom sheet `max-height` 修正、SVG 屬性筆誤、`modulepreload`、Cloudinary `c_limit`、`back-to-top` 延到第一次 scroll；另含首頁預抓機台 Sheet、首頁與活動列表 16＋40 分批（`GRID_CHUNK = 40`）、HTML 殼層 Vercel CDN 短快取（`s-maxage=60`，代價是上線後最多約 60 秒才更新）、手機頂部列 fallback 211px；**第四輪（2026/11/24，`5063458`、`14f3f55`）**：活動頁頂部列同樣補 211px fallback、活動列表 16＋40 分批（`LIST_FIRST`／`LIST_CHUNK`）、強制重排改 `ResizeObserver` 重新觸發＋`scrollTop` 延後讀取（sentinel `-1`）、`back-to-top` 到第一次 scroll 才計算（細節、實測數字與已知限制見 spec.md 同節）；**第五輪（2026/11/24，`67203b1`、`919520e`）**：`main.js` 的活動時間戳／活動資料請求改成列表渲染完才發出、`api/index.js` 與 `api/events.js` 的 HTML 殼層都改 `s-maxage=60, stale-while-revalidate=600`，首頁 Lighthouse 手機 98／桌機 94；活動頁手機 68～74（卡在 HTML→JS→活動資料→渲染的 LCP 請求鏈，結構性、不是某段程式的問題，TBT／CLS 正常），桌機 82～91。
- **踩過的坑**：① 預抓回應若被第一個呼叫者消耗，後面會重複下載，所以要 10 秒共用；② LCP 圖其實是第二排卡片，只讓每欄第 1 張 eager 不夠，現為 2 張；③ inline script 讀 `innerWidth`／`getBoundingClientRect` 會造成 forced reflow，改用 `matchMedia`＋`ResizeObserver`；④ 曾為了縮字型誤把 `font-weight:500` 的字重拿掉（22 處在用），已還原——動字重前先 grep 使用處；⑤ iOS Safari 的 `vh` 比可視高度大，彈窗／bottom sheet 要用 `min(85vh, calc(100% - 72px))`。 ⑥ **JS 寫入的 CSS 變數，fallback 要放真實值、不要放 0**：手機頂部列是 `position: fixed`，內容的 `padding-top` 靠 `--top-bar-height`／`--events-top-bar-height`，變數在 `ResizeObserver` 回呼才寫入；fallback 是 0 時，首次繪製後整頁會下移約 211px（首頁 CLS 0.24、活動頁 0.257）。fallback 現為 211px（375px 寬實測），頂欄高度改動（加一列篩選、改字型）要同步改 `style.css` 一處、`events.css` 三處。 ⑦ **強制重排的慣用解法**：剛改 class／innerHTML 之後讀 `scrollTop`／`getBoundingClientRect`／`offsetParent` 會強制同步排版。本專案用三招：把讀取延後到第一次 scroll 事件（`lastScrollTop = -1` 當 sentinel，`handleScroll` 遇負值才補讀並 return）；用 `ResizeObserver` 的 `unobserve`→`observe` 重新觸發初始回呼再量；`MutationObserver` 在使用者還沒捲動前（`hasScrolled` 旗標）直接略過。`back-to-top.js` 首頁與活動頁共用，改它兩頁都要看。 ⑧ **列表／格狀分批之後**，別假設所有卡片都在 DOM 裡（目前都以 group key 查資料，沒有人用 DOM 查卡片）；機台資料載入後的 `renderAll()` 會把列表重畫回首批（已知限制，見 spec.md），動這段時要一併考慮捲動位置。 ⑨ **量 Lighthouse 前先暖 CDN 快取**：`/api/sheet` 是 `s-maxage=30, stale-while-revalidate=300`，閒置超過約 5 分鐘後第一個請求要回源 Google Sheet，LCP 會偏慢；同一輪桌機 78、手機 95 的差距推測是這個（未證實）。先開一次頁面，30 秒內連跑 2～3 次。 ⑩ **Lighthouse 有幾項是誤報或不可處理**：關鍵請求鏈裡的 `visitor-counter…workers.dev`（已在 `load` 後 idle 才發）、Google Fonts 約 101 KiB「未使用 CSS」（字型樣式表的 unicode-range 分段，瀏覽器只下載用到的）、`events.css` 約 10 KiB 未使用（多版型共用一檔）。 ⑪ **Lighthouse 手機分數是模擬值、雜訊很大**：同一頁 TBT 可在 290～790 ms 間跳；模擬 LCP 取決於請求鏈深度而非單一請求耗時。評估前先連跑 2～3 次；`/?view=map` 單獨不會開地圖（見 spec.md 已知限制），別拿它當地圖效能的量測。 ⑫ **在 Cowork 沙盒用 `device_bash` 跑 git**：預設不能刪檔，`git commit` 會留下 `.git/*.lock`、`tmp_obj_*`，後續 git 指令報 `File exists`；要先 `device_request_delete_permission` 再清掉。沙盒連不到 kadotw.vercel.app（403 not on allow list），線上行為要請 Gill 在瀏覽器確認。
- **v39 追加（二）：PageSpeed 第二輪**（細節見 spec.md「載入效能再優化（v39 追加，PageSpeed 第二輪）」）：gtag 延到第一次互動或 load 後 3 秒；Leaflet `defer`＋CSS 非阻塞、首頁不載 `events.css`（`.events-link` 搬到 `style.css`）、`<main>`；`fetchSheetCsv` 的 in-flight 共用；`.filter-bar:empty` 預留 36px、logo 明確寬高；`fitPanelWidth` 只在開啟面板時算；排序按鈕補無障礙名稱；外站圖片經 wsrv.nl 縮成 WebP（拼貼卡片 480；跳過 Cloudinary、Google Drive、`cdn.sounova.com`、GIF；失敗退回原圖；含還原被包過的網址；`IMAGE_PROXY = null` 一鍵關閉）。**多一層第三方依賴**，wsrv.nl 異常或封鎖新網域時要靠 fallback 與跳過清單。實測（活動頁）：效能 18→31、LCP 15.5→5.3 秒、CLS 0.593→0.282。待辦：活動頁 LCP 圖片仍 lazy、拼貼圖片未預留尺寸、sounova 大圖、TBT、對比度。
- **刻意沒做**：伺服器端 LCP preload、CSS 壓縮、Leaflet 延後載入、`cdn.sounova.com` 大圖處理；`docs/changelog.json` 目前補到 v37（v36.1 刻意不顯示），v37.1～v39 仍未補。
- **評估過但沒做（第四輪，各項數字與理由見 spec.md「評估過但沒做」）**：JS／CSS 壓縮（合計約 30 KiB，要加建置步驟，且要先確認 `api/*.js` 用 `fs` 讀 HTML 殼層不受影響）、Leaflet 延後載入（約 34.5 KiB，風險中低，分享連結仍須先載）、活動頁機台資料重複請求去重（`fetchSheetCsv` 加 10 秒共用，首頁也會受影響）、擋算繪 CSS 拆分內嵌、卡片縮圖再壓約 15 KiB、機台資料載入後的重畫改成只更新徽章。
- **驗證**：第一至三輪程式碼層面已對照，部署後需重跑 PageSpeed（桌機＋手機）並在 iPhone 實測 bottom sheet。第四輪已用內建瀏覽器 375px 手機尺寸實測：首頁 CLS 0.24→0、`/events?layout=list` CLS 0.33→0.001、列表首批 517 張→16 張；分批邏輯另以 jsdom 單獨驗證。**尚未做**：修正後的 Lighthouse（手機＋桌機）、iPhone 實機、列表在搜尋／篩選後的捲動行為實測。 第五輪已重跑首頁（手機 98／桌機 94）與活動頁各模式（見 spec.md 第五輪），但 **`919520e`（活動頁殼層快取）上線後的活動頁沒有重量**，`/api/sheet?tab=events` 是否壓縮也沒驗證（沙盒連不到網站）。

**v38.1（2026/11/27）：SEO 基礎設定、活動頁 SSR 清單、訪客計數寫入限制**：涵蓋 11/21～11/27 的 commit（`5b13649` 的 SEO 部分、`511841e`、`74a0d46`、`460ad80`、`836d85a`、`fea7daf`、`5063458`、`14f3f55`、`67203b1`、`919520e`、`c460c44`、`48aed99`）與尚未 commit 的活動頁 title 微調。**本條依 commit 訊息與程式碼整理，我沒有逐項實測**；各項的詳細規格見 `spec.md` 對應章節。
- **SEO／中繼資料**（`5b13649`，細節見 spec.md「SEO 與搜尋引擎中繼資料」）：①首頁與活動頁原本 `<title>`、description 完全相同（`events-app.html` 是從首頁複製的，會互搶關鍵字），現在各自獨立；OG 常數（`api/index.js`／`share.js`／`events.js`／`event-share.js` 的 `TITLE`／`DESCRIPTION`）與 HTML 同步，**改文案要兩邊一起改**。②canonical 由 `api/index.js`、`api/events.js` 在 `buildOgTags()` 注入（殼層是 `fs` 讀檔，靜態 HTML 裡沒有），一律指向不帶參數的 `/`、`/events`。③`api/share.js`、`api/event-share.js` 加 `noindex`（只有 OG＋JS 導轉，沒實質內容）；**不要用 `robots.txt` 的 `Disallow` 擋，爬蟲被擋就讀不到 `noindex`**。④首頁 JSON-LD `WebApplication`→`WebSite`＋`Organization`（沒有使用者評分資料，`WebApplication` 拿不到任何 rich result）。⑤兩頁加 `data-nosnippet`（訪客計數、`.header-right`、`.last-updated-list-row`）。⑥`sitemap.xml` 補 `/events`、`lastmod` 手動維護。⑦favicon 改圓形、補 PNG 備援與 `apple-touch-icon`。⑧`.vercelignore` 擴充，**但 `docs/changelog.json` 不能排除**（`changelog.js` 執行時 fetch）；有 `.vercelignore` 時 Vercel CLI 不會參考 `.gitignore`，所以 `.env*` 也列進去。
- **活動頁 title 微調（尚未 commit）**：`events-app.html`、`api/events.js`、`api/event-share.js` 的 title 從 `動漫快閃店・展覽・CAFÉ・特典活動情報｜KADO！` 改成 `KADO!｜動漫快閃店・展覽・CAFÉ・特典活動情報`（品牌前置、`!` 半形）。注意首頁是全形 `KADO！抽卡機在哪`，兩者標點不一致，是否統一待決定。
- **活動頁 SSR 清單**（`48aed99`，`api/events.js`）：每次 `/events` 回應都抓活動 CSV（`fetchEventRows()`，3 秒逾時），用 `buildSeoEventList()` 在 `#eventsCollageGrid` 塞一份 `.visually-hidden` 的「進行中與即將開始的動漫活動」清單（標題、類型、期間、地點；同標題＋期間合併；略過已結束；上限 `SEO_LIST_MAX = 300`；台灣時間判斷今天）。前端 `renderCollageGrid()` 第一次渲染會覆寫，所以畫面不變；抓取失敗退回只有 skeleton 的 HTML。**還沒做**：每個活動獨立網址、`Event` JSON-LD，所以單一活動名稱的長尾搜尋還是吃不到。
- **⚠️ HTML 殼層 CDN 快取**：`api/index.js`／`api/events.js` 改成 `s-maxage=60, stale-while-revalidate=600`（`max-age=0`，瀏覽器仍每次重新驗證），所以**改了 HTML 上線後，CDN 最多約 60 秒才更新**；快取鍵含 query，OG 與 `?event=` 分享圖不受影響。
- **訪客計數 Worker**（`c460c44`、`48aed99`）：機器人／測速工具、`?peek=1`、`Origin` 不是 `https://kadotw.vercel.app`、本機（`visitor.js` 自動加 `?peek=1`）都只讀不寫，一般訪客每次載入仍 +1；`wrangler.toml` 開 `[observability]`。**Worker 要另外 `wrangler deploy`（不隨 Vercel）；換自訂網域時 Worker 的 `SITE_URL` 要同步改，否則人數會停止增加。**
- **Discord 回報通知**（`511841e`）：回報按鈕 `data-character`／`data-edition` → payload → Worker 限制長度 → embed 顯示「作品」「系列」，同樣需要重新部署 Worker。
- **Search Console 狀態（2026/11/21，已不是最新）**：`/events` 顯示「Google 無法辨識的網址」（從沒被發現過，原本 sitemap 只列 `/`）；首頁已收錄（Google 有執行 JS，摘要取自本文而非 meta description，網站名稱顯示「Vercel」）；「要求建立索引」當天超過每日配額。
- **刻意沒做／待辦**：①提交 sitemap、對 `/events` 要求建立索引、view-source 確認 canonical／title／SSR 清單；②考慮自訂網域（網址寫死在四支 API 的 `SITE_URL`、`sitemap.xml`、`robots.txt`、`app.html` JSON-LD）；③活動頁 `Event` JSON-LD 與每活動獨立網址；④`docs/changelog.json` 沒補 v38／v38.1（使用者可見，要不要寫待決定）；⑤`.wrangler/cache/wrangler-account.json`（含 Cloudflare 帳號 ID 與名稱，非金鑰）已被 git 追蹤，建議 `git rm --cached` 並把 `.wrangler` 加進 `.gitignore`；⑥活動頁 description 結尾目前是「實境解謎，持續更新中！」，沒有「情報」二字，是否補上待確認。
- **驗證**：我只在本機執行過 `api/index.js`、`api/events.js` 的處理函式，確認 title／description／canonical 輸出正確；**其餘（效能改善幅度、SSR 清單、Worker 行為、CDN 快取）都沒有實測**。

**v38（2026/11/27）**：四件事——地圖底圖改版、Safari logo 黑框修正、捲軸樣式統一、手機捲到底 24px 留白修正。

**v38 · 地圖底圖改版**（`js/ui/basemap.js` 新增，`js/ui/map.js` 的 `initMap()` 改呼叫 `addBasemap(map)`；commit `5b13649`）：原本的 OSM 官方圖磚外觀雜亂，且前提是不花錢，所以改預設 CARTO Positron。
- **模式**：不帶參數／`?basemap=carto` ＝ CARTO Positron（冷藍濾鏡 `sepia(0.3) hue-rotate(170deg) saturate(0.8) brightness(0.97)` 只套在 `tilePane`）；`voyager` ＝ CARTO Voyager 原色；`osm` ＝ 原本的 OSM（網址改成不帶 `{s}` 的官方建議寫法）；`ofm` ＝ OpenFreeMap 向量底圖（maplibre-gl 4.7.1＋`@maplibre/maplibre-gl-leaflet` 0.0.22，暖米色色票 `PALETTE`、中文地名）。完整表格與參數見 spec.md「地圖底圖」。
- **底圖與標籤拆兩層**：`{style}_nolabels` ＋ `{style}_only_labels`，標籤放自訂 pane `labels`（`z-index: 450`、`pointer-events: none`）；縮放按鈕下方多一顆「字」`L.Control`，顯示／隱藏標籤並存 `localStorage['kado_map_labels']`。
- **踩過的坑**：① CARTO 現在**要求免費 API key**（直接打 `basemaps.cartocdn.com` 不帶 key 會被擋），key 寫在 `CARTO_KEY`，並在 CARTO 設 Referer 白名單 `kadotw.vercel.app`；欄位提示說明 `localhost`／`127.0.0.1` 要放另一把金鑰，所以本機預覽預設會被擋、自動退回 OSM。② 一開始用 `detectRetina` 載 2 倍圖，標籤文字被縮成一半大，改用 `{r}`（`@2x`）解決。③ `hue-rotate` 對灰色的 Positron 幾乎沒效果（灰色沒有色相），要先 `sepia` 才轉得出藍色；在彩色的 OSM 上則會變成粉紅海、紫色陸地。④ `@maplibre/maplibre-gl-leaflet` 0.1.x 只提供 ESM、需要 import map 並自帶一份 Leaflet，跟全域 `L` 不相容，所以固定用 0.0.22（UMD）。
- **失敗保護**：CARTO 圖磚在「尚未載入成功任何一張」時累積 4 次 `tileerror` 就移除兩層、「字」按鈕與濾鏡，改加 OSM；`ofm` 在沒有 WebGL／外掛載入失敗／`webglcontextlost` 時同樣退回 OSM。
- **刻意沒做／待辦**：CARTO 點陣圖磚的地名縮小到全台視角是英文、放大才中文（點陣圖磚無法改）；想全程中文地名要用 `?basemap=ofm`，但預設沒有採用它，是否改預設待決定。額度為非商業每月 500 萬次、商業每月 100 萬次，流量成長後要留意；若 `ofm` 日後要當預設，它是捐款維運、沒有 SLA。
- **驗證**：只用內建瀏覽器（Chromium 系）在本機 `127.0.0.1:5500` 看過（圖磚 24／24 載入成功、「字」按鈕開關有效、退回 OSM 有效、`ofm` 外觀正常）。**部署到 `kadotw.vercel.app` 後尚未實測**（白名單是否生效、有沒有出現「字」按鈕）；Safari、實體手機也沒測過。

**v38 · Safari logo 黑框修正**（`images/logo.svg`）：memoji 是 base64 內嵌的索引色 PNG（256 筆 `tRNS` 透明度），再經 `<pattern>`＋`<use>` 與 luminance `<mask>` 裁成圖釘形狀，Safari 會把透明區畫成黑色。修法：PNG 重新編碼成 RGBA、`<mask>` 換成等效 `<clipPath>`、`<image>` 直接放（不再經 `<pattern>`）；形狀與位置不變，檔案約 22KB→47KB。Safari 實機尚未確認，rsvg 轉繪與修正前一致。

**v38 · 捲軸樣式統一**：Gill 要求調整 scroll bar 樣式，依序處理了三處。這一部分只動 CSS（`css/style.css`、`css/events.css`），沒動 JS／HTML。三處共用同一套寫法：Chrome／Safari 用 `::-webkit-scrollbar*`，Firefox 用 `scrollbar-width: thin` ＋ `scrollbar-color: rgba(0,0,0,.22) transparent`；軌道一律 `transparent`、滑塊 `rgba(0,0,0,.22)` 圓角 `999px`、hover 加深到 `.4`。
- **活動詳情「相關機台」橫向卡片列（`.related-machines-list`）**：捲軸高度 2px，列底補 `padding-bottom: 2px` 讓捲軸跟卡片之間留一點空隙（一開始試 4px／8px，Gill 看過後調到 2px）。
- **篩選桌機 dropdown（`.filter-panel`）**：縣市面板超過 `max-height: 320px` 後會出現系統預設捲軸（約 15px 寬），吃掉內容寬度，原本一排 3 個縣市 chip 被擠成 2 排。改成 6px 細捲軸，並把 `padding-right` 從 20px 扣成 14px（捲軸寬度 6 ＋ 14 ＝ 原本右側的 20），有沒有捲軸內容可用寬度都一樣，排列不會變。注意：`.filter-panel` 是 `width: max-content; max-width: 320px`，之後改 padding／捲軸寬度時要連動，否則欄數會變。`.sort-panel` 是獨立元件，不受影響。
- **詳情彈窗（`.grid-modal-content`，首頁機台詳情與活動詳情共用）**：系統預設捲軸軌道是白色，在灰底（`--fill-gray6`）彈窗右側會露出一條白帶；軌道改透明、滑塊細 6px。
- **後續：改成全域規則（同一天，Gill 要求「scroll bar 不希望有明確的底色和邊框」）**：上面三處是逐一補，其他沒設的容器（活動頁月曆以外的捲動區、`.filter-sheet-body`、`.day-events-body`、`.collage-list-wrap`…）仍是瀏覽器預設的灰色軌道＋邊框。所以在 `css/style.css` 的 `* { margin:0 … }` reset 後面加一組全域規則：`* { scrollbar-width: thin; scrollbar-color: rgba(0,0,0,.22) transparent }` ＋ `*::-webkit-scrollbar`（6px）／`-track`（透明、`border:0`、`box-shadow:none`）／`-corner`／`-thumb`（`border:0`）／`-thumb:hover`，之後新容器不用再個別補。
- **⚠️ 坑：Chrome 121+ 有標準 `scrollbar-width`／`scrollbar-color` 時會忽略 `::-webkit-scrollbar*`**。加了全域 `*` 的標準屬性後，原本靠 `::-webkit-scrollbar` 隱藏／改色的地方會失效，所以各補一條標準屬性覆寫：`.map-scroll-wrapper`（`scrollbar-width: none`，原本是寬 0）、手機 `.filter-scroll`（`scrollbar-width: none`，原本是 `display: none`）、`#gridView`（`scrollbar-color: var(--blue) transparent`，保留藍色 4px 滑塊）。以後新增「要隱藏／改色」的捲軸，標準屬性與 `::-webkit-scrollbar` 都要寫。
- **月曆捲軸隱藏（`.events-day-grid`，`css/events.css`）**：Gill 看截圖覺得月曆「怪怪的」——卡片右邊多一條灰欄、捲軸掛在灰欄裡，上方白色星期列比下方卡片寬。根因：`.events-day-grid` 是月曆真正的捲動容器（見下方「月曆捲動重做」），傳統捲軸佔掉版面寬度，下方 `.events-weeks` 白卡比不會捲動的 `.events-weekday-row` 窄。改成隱藏捲軸（`scrollbar-width: none`＋`::-webkit-scrollbar { display: none }`），兩者寬度就一致；滾輪／觸控板／觸控照常捲動，**代價是月曆沒有捲軸指示**。替代方案（沒做）：讓星期列也預留同寬度捲軸欄位。
- **驗證**：只對照程式碼與使用者截圖，沒有用瀏覽器實測（縣市面板是否回到三欄、彈窗白帶是否消失、全域規則有沒有影響到其他捲動區、月曆寬度是否對齊，都要看實機）。macOS 若設成「自動隱藏捲軸」（觸控板預設），系統本來就是浮層捲軸、不佔寬度，上述問題只會在外接滑鼠／設定「永遠顯示」時出現。

**v38 · 手機捲到底 24px 留白修正**（只動 CSS：`css/style.css`、`css/events.css`）：手機上捲到底時最後一排卡片貼底、被遮住一部分。三處：
- **首頁列表 `#gridView`**（≤991px）：底部 padding 從 20px 改成 `calc(24px + env(safe-area-inset-bottom, 0px))`。注意 `app.html`／`events-app.html` 的 viewport meta 目前**沒有** `viewport-fit=cover`，`env()` 實際是 0，效果等於 24px；若是 iPhone home indicator／瀏覽器工具列造成的遮擋，需要另外補 `viewport-fit=cover`。
- **活動頁總覽·格狀 `.events-collage-grid`**：它是 flex 捲動容器，部分手機瀏覽器不一定把 flex 容器自己的 `padding-bottom` 算進可捲動範圍，所以容器改 `padding-bottom: 0`，24px 移到每個 `.collage-grid-col` 內。
- **活動頁總覽·列表 `.collage-list-wrap`**：`.collage-list-grid` 的 `padding-bottom` 改 0，改由捲動容器的 `::after`（`display:block; height:24px`）撐出 24px；容器 `[hidden]` 時整個 `display:none`，不受影響。
- **沒動的**：地圖模式 pin 列表 `.location-list`（本來就 `padding-bottom: 24px`）、月曆 `.events-day-grid`（本來就 24px）。
- **驗證**：只對照程式碼，**沒有在實體手機或瀏覽器實測**；列表模式原本的規則為什麼失效沒找到根因，`::after` 是較穩的寫法。

**Skeleton 載入占位（v36.1）**：把機台頁／活動頁原本「⏳ 載入中...」文字改成跟真實卡片結構一致的 skeleton。動到 `app.html`、`events-app.html`、`css/style.css`（`.sk`／`.sk-card`／`.sk-sr`／`.load-error`／`.load-retry-btn` 等共用樣式）、`css/events.css`（`.sk-collage`／`.sk-week` 等活動頁專用）、`js/core/main.js`、`js/ui/map.js`、`js/pages/events/events.js`、`js/core/events-data.js`。
- **為什麼 skeleton 寫在 HTML 裡、不是 JS 產生**：`main.js`／`grid.js` 是 ES module，會等 HTML 解析完才執行，JS 產生的 skeleton 至少慢一拍；寫在 HTML 首次繪製就看得到。同時 `#grid` 原本就有一行寫死的載入中文字、`renderGrid()` 一開始就 `innerHTML = ''` 整個清掉，直接換成 skeleton 不用加任何顯示／隱藏狀態。代價是 skeleton 標記跟真實卡片結構要各維護一份——所以卡片骨架沿用 `.loc-card-grid`／`.card-top`／`.card-actions`／`.loc-card` 這些真實 class，只另外定義色塊尺寸，卡片改版時要順便檢查。`sw.js` 已是自我卸載版本、沒有註冊任何 service worker，改 HTML 不用處理快取版本號。
- **拿掉 `loadFromSheet()` 的 JS 覆寫**：原本非靜默（初次載入）時會把 `#grid` 再塞一次「⏳ 載入資料中...」，JS 一跑 HTML 內嵌的 skeleton 就被蓋掉，所以那行拿掉。「載入失敗後按重試」要還原 skeleton 時，用 module 載入當下先存好的快照（`GRID_SKELETON_HTML`／`LIST_SKELETON_HTML`，這時 `#grid`／`#locationList` 還是 HTML 寫的 skeleton），不另外在 JS 重複一份標記；活動頁同理（`COLLAGE_SKELETON_HTML`／`LIST_SKELETON_HTML`，`events.js`）。
- **地圖側邊清單的 skeleton 保護**：使用者在資料回來前就先打開地圖時，`initMap()` 會用空資料呼叫 `renderMapLocations()`，`renderDesktopDefaultPanel()`／`renderMobileSheetContent()` 的空狀態分支原本會寫入「找不到符合的地點」（而且資料回來後不會補畫）。現在這兩處空狀態分支先檢查 `list.querySelector('.sk-card')`，有 skeleton 就不覆寫；`loadFromSheet()` 資料就緒後，若清單裡還留著 skeleton 才清掉並補畫一次 `renderMapLocations(currentFiltered)`——必須用「還有 skeleton」當條件，不能無條件補畫，不然每次背景自動刷新都會重設使用者正在看的地圖／面板狀態。
- **非 2xx 視為載入失敗**：機台 `loadFromSheet()`、活動 `loadEvents()` 都加了 `if (!response.ok) throw`。原本 Sheet 沒公開發布或暫時掛掉時回的是 4xx／5xx 的 HTML 錯誤頁，會被解析成「0 筆資料」——初次載入畫面變成「找不到符合的地點／活動」，背景刷新甚至會把使用者正在看的清單清空。
- **⚠️ 踩到的坑：`eventsLoaded` 不能拿來判斷「載入失敗」**：`loadEvents()` 失敗時只會 console.error 後回傳空陣列（不會 throw），第一版用 `!eventsLoaded` 判斷要不要顯示錯誤訊息，但資料「還在載入」時它也是 false——使用者在資料回來前切到月曆再切回總覽，`renderAll()` 會用空資料渲染，誤閃出「❌ 活動資料載入失敗」才被正常畫面取代（Gill 本機實測發現）。修正：`events-data.js` 新增 `eventsLoadFailed`（`loadEvents()` 開始時設 false、catch 時設 true），`collageEmptyHtml(kind)` 三種狀態分開——失敗＝錯誤訊息＋重新載入按鈕、還在載入＝回傳 skeleton 快照（`kind` 為 `'grid'`／`'list'` 決定用哪一份）、載入成功但沒結果＝「找不到符合篩選條件的活動」。
- **活動頁 skeleton 細節**：(1) 拼貼格狀欄數在 JS 量測後才知道，skeleton 用 CSS grid 近似——`repeat(auto-fill, minmax(max(330px, 25%), 1fr))`，25% 保證最多 4 欄，跟 `collageColumnCount()` 的上限一致，換成真資料時欄數可能差一欄，不影響功能。(2) 月曆 skeleton 放在 `#eventsDayGrid`（預設 `hidden`），平常載入看不到，只有網址帶 `?view=calendar` 或使用者在資料回來前就切到月曆才會出現；它在月曆第一次渲染前會一直留在 DOM，所以測試「`.sk` 是否清乾淨」時要排除這個隱藏容器。(3) 月曆橫幅色塊（`.sk-bar`）要用不透明底色，半透明會透出 `.events-weeks` 畫的直向格線。(4) `events-app.html` 底部 inline script 依網址 `?view=calendar`／`?layout=list` 先切換 skeleton 容器的 `hidden`，避免分享連結先閃預設拼貼格 skeleton。
- **驗證方式**：內建瀏覽器打不開本機檔案／localhost，所以把專案複製到雲端環境，用 Playwright 加上攔截 Google Sheet 請求的模擬 CSV 資料（可切換 hold／slow／ok／fail）截圖驗證：載入中、載入完成、失敗＋重試、資料回來前切換 view、`prefers-reduced-motion` 動畫停止。雲端環境載不到 Leaflet，所以真實地圖／標記沒測，只確認清單 skeleton 的顯示與替換邏輯。
- **刻意沒做**：地圖本身（Leaflet 自己會載圖磚）不做 skeleton；活動頁失敗後的重試用 `location.reload()`、沒有像機台頁一樣還原 skeleton 再重抓（`initEventsPage()` 是一整段 IIFE，要重跑得大改）；更新日誌彈窗的「載入中」文字沒動；`machines-data.js`（活動頁「相關機台」用）的 fetch 沒加 `response.ok` 檢查。

**載入加速（v36.1 追加）**：Gill 看完 skeleton 後覺得載入還是有點久，用 Network 面板量出機台 CSV（`gid=0`）一次 307 轉址就花 7.88 秒（重新整理後只剩 274 ms，是 Google 回應時間的偶發起伏，但整體載入仍要 4～5 秒）。動到 `api/sheet.js`（新增）、`js/shared/utils.js`、`js/core/main.js`、`js/core/events-data.js`、`js/core/machines-data.js`、`js/pages/events/events-header.js`。
- **原本的推論錯了一半**：一開始以為瓶頸是 `loadFromSheet()` 內「機台＋活動時間戳 → 再 `loadEvents()` 重抓一次活動」的兩輪序列請求，實測重複抓的那次活動 CSV 只花 264 ms，省下的有限；真正的大頭是 Google 公開 CSV 本身的回應時間，前端怎麼排請求都救不了，所以才加 CDN 快取中繼。
- **`api/sheet.js`**：`/api/sheet?tab=machines|events`，白名單 `TAB_GIDS`（不接受任意網址，避免變成開放式 proxy；gid 跟前端 `SHEET_CSV_URL`／`EVENTS_SHEET_CSV_URL` 各自獨立宣告，改分頁要兩邊同步）。回應 `Cache-Control: s-maxage=30, stale-while-revalidate=300`；失敗回 502＋`no-store`（失敗結果不能被快取，不然一次失敗卡 30 秒）。**取捨**：資料從 Sheet 修改到網站顯示最多晚約 30 秒～5 分鐘；之前加 `cache: 'no-store'` 是為了擋瀏覽器端快取的舊 CSV（排序看起來不對的問題），這次的快取在 Vercel 端、瀏覽器仍每次向 Vercel 確認，兩者不衝突。延遲嫌久就調小 `s-maxage`／`stale-while-revalidate`。（v44 起 `stale-while-revalidate` 是 3600）
- **`fetchSheetCsv()` 的 fallback 條件**：`res.ok` 且 `content-type` 含 `text/csv` 才採用中繼，其他一律退回直連 Google。要檢查 content-type 是因為本機 server（`python -m http.server` 等）對不存在的 `/api/sheet` 可能回 404 或 SPA fallback 的 200 HTML，只看 `res.ok` 會誤判成功。這讓本機開發、中繼掛掉、Vercel 冷啟動失敗都不會影響網站。`api/share.js` 等其他 serverless function 是伺服器端自己抓 Google，沒有改。
- **`loadFromSheet()` 渲染順序重排**：列表只等機台 CSV 就 `renderGrid()`；活動分頁的兩個請求（時間戳 `eventsTimestampPromise`、完整活動資料 `eventRowsPromise`）**v39 第五輪（`67203b1`）起改成列表渲染完才建立**（原本跟機台請求同時發出，會搶頻寬；這段說明下面的描述以此為準）；活動資料回來後在 `applyEventsData()` 補上 `loc.eventMatch`、拿掉【不連結活動】標記、活動較新時換掉「最後更新」文字（先用機台自己的時間顯示，所以 `setLastUpdated()` 會被呼叫兩次）。**順序不能反**：`matchMachineToEventRow()` 要靠 `loc.note` 裡的標記判斷手動排除，必須先比對再 `stripNoEventLinkTag()`。`loc.eventMatch` 只在點開詳情彈窗當下才讀，晚幾百毫秒補上不影響。**例外**：網址帶 `?id=` 的單一機台分享連結會在載入後立刻開彈窗，標題連結需要比對結果，所以這個情況（且非靜默刷新）會 `await eventsDataReady`，行為跟以前一樣。
- **驗證**：同樣用 Playwright＋模擬資料——中繼正常（請求只打 `/api/sheet`）、中繼 404（退回直連 Google）、活動回應延遲 3～4 秒（卡片仍在 0.3 秒內出現，「最後更新」先顯示機台時間、活動資料到了才換）、詳情彈窗標題連結在活動資料到達後存在、`?id=` 分享連結等活動資料才開彈窗。**真實的 Vercel 快取行為沒辦法在雲端環境測**，部署後要在 Network 面板看 `/api/sheet` 第二次載入的時間（預期幾十毫秒）。
- **刻意沒做**：瀏覽器端存上次資料、下次先畫舊的再背景更新（stale-while-revalidate 的客戶端版本，回訪使用者更快，但新資料回來時畫面會重排一次，跟之前「排序看起來不對」的問題有取捨）；活動頁（`events.js`）的載入順序沒動；`api/share.js` 等伺服器端函式沒改走中繼。

**機台狀態一鍵回報（「機台還在／不在了」，v36，前端／Worker 皆已 commit／部署上線）**：痛點是「使用者發現機台不在了但懶得填回報表單」，做成 grid modal／地圖詳情面板（桌機側邊欄／mobile bottom sheet）共用的兩顆小按鈕，點下去立刻送出、不用填任何欄位。動到 `js/shared/utils.js`（新增 `machineReportButtonsHtml()`／`submitMachineReport()`／`getMachineReportState()`／`machineReportedText()` 等）、`js/core/main.js`（grid modal 插入按鈕、既有 document click 委派監聽器新增 `[data-machine-report]` 分支）、`js/ui/map.js`（地圖詳情面板插入按鈕，只有非 compact 版本才有，跟其他 `.popup-actions` 內容一致）、`css/style.css`（`.popup-report-group`／`.popup-report-btn`／`.popup-report-done`）、`scripts/worker.js`（跟現有 visitor-counter 共用同一支 worker，新增 `POST /report`，KV key 前綴 `report:`，成功後打 Discord webhook 通知）、`config/wrangler.toml`（補上 `DISCORD_WEBHOOK_URL` 這個密鑰要用 `wrangler secret put` 設定的說明，沒有把值寫進檔案）。
- **按鈕比照「作品標籤點擊」既有慣例，用 `data-*` + 事件委派**，不是 inline onclick + window 掛載，理由跟 `filterByCharacter`／`trackGmapsClick` 那次一樣：機台名稱可能含特殊字元，字串拼接的 inline onclick 有拼斷風險，見上方「作品標籤點擊快速篩選」章節。
- **防重複回報**：本機用 `localStorage`（key `machineReport:${machineId}`）記錄最近一次回報的類型跟時間，`MACHINE_REPORT_DEDUPE_DAYS = 3` 天內同一瀏覽器對同一台機台不能再回報（不分「還在」／「不在了」），超過窗口自動視為沒回報過並清掉舊紀錄；`localStorage` 不可用（無痕模式等）時一律放行，不因此擋住按鈕。UI 是樂觀更新：點下去立刻把整組按鈕換成「已回報，謝謝」文字，不等 API 回應，背景 `fetch` 失敗也靜默吞掉——低風險小功能，失敗了使用者路過還會再報一次，不值得為此加重試/錯誤提示的複雜度。
- **資料流刻意極簡**：Worker 收到回報後只做兩件事——KV 累加該機台的 `still`／`gone` 次數（`report:${permId}`，2026/12/24 起改用永久ID，沒有才退回 `machineId`；舊 key 不搬移，累計從零開始），跟打一次 Discord webhook 通知；不落地成管理頁面、不寫回 Google Sheet（機台資料來源本來就是唯讀的已發布 CSV，前端寫不回去），事後靠 Discord 通知＋人工去 Sheet 改資料，維持現有「人工判斷、手動下架」的流程不變。之後如果 Discord 訊息量大、想要好好整理查歷史紀錄，可以再加一支 Apps Script Web App（部署方式比照專案已有的 `scripts/permanent-id.gs`）把每筆回報寫進 Sheet 新分頁，這次刻意沒做。
- **⚠️ 部署前置作業（我這邊做不到，需要 Gill 手動完成）**：這支 worker 沿用既有 `visitor-counter` 部署／`VISITOR_KV` binding，不用新建 KV namespace；但要重新 `wrangler deploy` 讓 `/report` 路徑生效，且要執行一次 `wrangler secret put DISCORD_WEBHOOK_URL`（貼上 Discord 頻道 webhook 網址）通知才會真的送出——這兩步沒做之前，按鈕點了會樂觀更新本機狀態、但 Worker 那邊收不到資料（`fetch` 404／或 KV 沒寫入），純前端行為（按鈕變成「已回報」）不受影響，只是回報實際上沒送達。
- **部署前置作業已完成**：Gill 已經跑過 `wrangler secret put DISCORD_WEBHOOK_URL`／`wrangler deploy`，`/report` 路徑跟 Discord 通知都手動測試過（`curl` 打 `/report` 回傳 `{"ok":true}`，Discord 頻道也收到通知），Worker 這端確認正常運作；前端已隨 v36 一併 commit／部署上線，網站上已經看得到按鈕。
- **系列欄位（`loc.edition`）只有 0 或 1 個值才顯示按鈕**（Gill 這次對話追加需求）：`utils.js` 新增 `hasSingleEdition(loc)`，用 `,`／`、` 分隔符判斷（比照 `scripts/worker.js` `pickShareImage()` 既有的多值分隔慣例），填了 2 個以上系列（多系列聯名）的機台完全不顯示回報按鈕／已回報文字；沒填欄位視為「不限定」一樣顯示，不是只有剛好填 1 個才算。理由：多系列聯名的機台，回報「不在了」語意不夠明確（不確定是整台機器還是其中一個系列的活動結束），先收斂在單一系列的機台上。
- **按鈕文字／確認文字兩輪微調**：按鈕預設狀態原本只用灰色細框＋灰字（只有 hover 才變色），在淺色背景上幾乎看不見，改成比照 `.type-badge.photocard` 「白底＋色框＋色字」語言、預設就顯色（後來 Gill 又要求拿掉白底，改回 `background: none` 透明背景，保留色框＋色字）；按鈕文字「這台還在／這台不在了」改成「機台還在／機台不在了」。
- **確認文字固定附上「回報表單」連結**：`machineReportedText()` 回傳值尾端固定加一句「如有更多資訊，歡迎填回報表單」，「回報表單」是 `<a target="_blank">`，網址跟 `app.html` 的 `.report-link` 同一份（各自獨立宣告，兩邊沒有共用的地方可以 import）。**這裡有一個討論過程**：一開始構想是「全站累計回報滿 3 次才跳提示」，Gill 一路確認到「全站累計、只跳一次、第 3 次觸發」之後，問了「web 有沒有 dialog 元件」，討論到用原生 `<dialog>` 還是比照站上既有 modal 視覺語言重刻一份，最後 Gill 決定**不要彈窗**、也不要為了「第 3 次」特別換一種文案，簡化成「不管第幾次回報，確認文字都固定同一版、都附回報表單連結」——所以最終沒有實作「累計次數」這套邏輯，單純的文字調整。
- **補上「回報表單」連結的 GA 追蹤**：這個連結是動態插入 DOM 的，原本 `main.js` 綁 `report_click` 的那段 `document.querySelectorAll('.report-link').forEach(...)` 是頁面載入當下才執行一次的靜態綁定，動態產生的元素接不到；改用 `data-report-form-link`／`data-source="machine_report_confirmation"` + 既有的 document click 委派監聽器（新增一段判斷，緊接在 gmaps 連結那段後面），送出同一個 `report_click` 事件、`source` 換成 `machine_report_confirmation`，跟現有 `home_page`／`events_page` 兩個 source 並列，方便 GA 後台分清楚三種來源。`docs/spec.md` 的 `report_click` 那列同步補上第三個 source 值，並新增 `machine_report`（按鈕本身的回報事件）那一列，這份新功能之前漏掉沒登記進事件表。
- **Discord 通知改用 embed 格式，補上更多細節**（Gill 這次對話追加需求：「回報到 discord 的資訊可以更細節一點嗎？」）：原本只送純文字（機台名稱＋狀態＋來源＋累計次數），改成 Discord embed，標題直接是可點擊連結（用跟「分享」按鈕同一套 `permId` 永久連結機制，點了直接跳回該機台在網站上的詳情頁），並補上「類型」「場地」兩個欄位，整張卡片依狀態變色（不在了＝紅、還在＝綠，色碼跟 `--fill-red`／`--fill-green` 一致）。動到 `js/shared/utils.js`（按鈕 `data-*` 新增 `data-perm-id`／`data-venue`／`data-machine-type`，`submitMachineReport()` 多收一個 `extra` 參數並一起送進 POST body）、`js/core/main.js`（`[data-machine-report]` 監聽器多讀這三個 dataset 欄位並轉送）、`scripts/worker.js`（`notifyDiscord()` 改組 embed 物件、`handleReport()` 多解析 `permId`／`venue`／`machineType` 三個欄位）。沒有 `permId` 時標題退回純文字（不是連結），沒有 `venue` 時「場地」欄位整個不顯示，保持 optional。Worker 已部署（`npx wrangler deploy`）並用 `curl` 手動測試過 `/report` 帶完整欄位跟不帶 `permId` 兩種情況，Discord 端收到的 embed 格式跟預期一致；前端這幾支檔案已跟機台狀態回報功能一起 commit／部署上線。**v38.1 再追加**「作品」「系列」兩個欄位（`character`／`edition`，有值才顯示，排在「場地」前），見上方「Discord 回報通知」條目。
- **v36 追加：三個 bug fix**（Gill 同一輪回報）：
  1. **剛進網站時 mobile 列表最上面那行「最後更新」被 `#topBar` 蓋住**：原因是 `initTopBarScroll()` 在資料回來前就量過一次 `#topBar` 高度（那時 filter-bar 還是空的），之後 `renderFilterBar()` 非同步塞進篩選 pill 把 `#topBar` 撐高，但 `--top-bar-height`（`#gridView` 的 padding-top 依據）沒更新。修法：`scroll.js` 新增 `export function updateTopBarHeightExternal()`（包一層內部的 `updateTopBarHeight()`），`main.js` `loadFromSheet()` 在 `renderFilterBar()` 之後補呼叫一次。
  2. **排序要重新整理才會變正確（初始順序錯）**：靜態讀 `sort.js`／`grid.js`／`sort-widget.js`／`main.js` 沒找到確定的程式錯誤（ES module live binding、排序穩定性、比較函式都正常），**沒有確認根因**。目前的修法是推測為 Google Sheet CSV 被瀏覽器快取到舊資料：`loadFromSheet()`、`machines-data.js`、`events-data.js`、`events-header.js` 的 CSV `fetch` 都加 `cache: 'no-store'`（v36.1 之後統一走 `utils.js` 的 `fetchSheetCsv()`，一樣保留 `no-store`）。若之後還發生，請記下發生時間再查。
  3. **Mobile 在機台頁與活動頁之間切換不要另開分頁**：`events.js` `relatedMachinesHtml()`（活動詳情「相關機台」卡片）原本一律 `target="_blank"`，改成 `isMobileFilterLayout() ? '' : ' target="_blank" rel="noopener"'`，只有桌機才開新分頁。上方「兩個跨頁連結的 `target` 刻意不同」那段已同步說明。**（v43.1 起桌機也改同頁跳轉。）**

**v35.3 GA4 埋碼盤點補漏**：對照 `docs/spec.md` 的 GA4 事件表跟實際程式碼逐一比對，找出幾處確實有互動但沒送事件的地方補上；純粹補追蹤，沒有動到任何使用者可見的行為／樣式。動到 `js/events.js`、`js/main.js`、`js/sort-widget.js`、`docs/spec.md`：
1. **`report_click` 沒在活動頁生效**：這個事件原本只綁在 `main.js`（`document.querySelectorAll('.report-link')...`），但 `events.html` 只載入 `events.js`，不載入 `main.js`，所以活動頁桌機／手機兩個「回報表單」連結點了完全不會送出事件——純粹是漏掉，不是刻意不追蹤。在 `events.js` 補一段一模一樣的綁定；順便讓兩邊都補上 `source` 參數（`home_page`／`events_page`）方便在 GA 後台分開看兩頁的回報表單點擊量。
2. **新增 `cross_page_nav_click`**：首頁 FAB（`#eventsLink` → 活動頁）跟活動頁 FAB／logo（`#gachaMapLink`／`.events-logo-link` → 首頁）是兩頁之間唯一的互通入口，先前完全沒有追蹤，看不出使用者是從哪個入口跨過去的。帶 `from_page`／`to_page`／`source`（fab/logo）／`device`；因為是同分頁導頁、點下去馬上就換頁，指定 `transport_type: 'beacon'`，避免事件在換頁過程中被中斷送不出去。
3. **新增 `event_note_link_click`**：活動詳情 Modal 裡「更多資訊：查看」這個外連（`eventDetailNoteRow()`，note 欄位網址）先前沒有事件，同一個區塊的 Google Maps 連結（`gmaps_click`）跟作品標籤（`character_tag_click`）都有，這個漏掉了。跟 `gmaps_click` 一樣掛在 `bindLocationSectionEvents()`，帶 `event_id`（該地點 A 欄 id）／`source`／`device`。
4. **新增 `events_filter_result`**：首頁有 `filter_result`（篩選後符合筆數），活動頁完全沒有對應事件，包含篩出「找不到符合篩選條件的活動」空狀態（`collageEmptyHtml()`）也沒被記錄。比照首頁用 800ms debounce，涵蓋類型／作品／縣市 pill 跟「今日活動」／「有抽卡 / 相卡機」兩顆快速篩選 pill，`result_count = 0` 就對應空狀態。
5. **新增 `search_no_result`／`events_search_no_result`**：`filter_result`／`events_filter_result` 兩邊原本都設計成「沒套用任何篩選時直接跳過」（純關鍵字搜尋、或初始狀態不記錄），這個設計是刻意的（避免雜訊），但副作用是「純搜尋搜不到任何機台／活動」這件事完全沒有留下任何 GA 紀錄。新增這兩個事件補這個缺口，門檻跟既有的 `search`／`events_search` 一致（≥ 2 字、800ms debounce）。
6. **新增 `share_result`／`events_share_result`**：`share_click`／`events_share_click` 只記錄「按下分享按鈕」這個動作本身，不管後面 `navigator.share()` 是被使用者取消、還是真的分享出去、或是退回複製連結，一律不會有第二個事件記錄結果。改成 `navigator.share()`／`clipboard.writeText()` 都接上 `.then()`／`.catch()`，補記 `shared`／`cancelled`（`AbortError`）／`copied`／`failed` 四種結果。
7. **`sort_change`／`geo_permission_result` 補上 `gaPrefix`**：`sort-widget.js` 裡這兩個事件先前是寫死的固定字串，沒有跟其他 `sort-widget.js` 事件（`sort_panel_open`／`sort_panel_close` 等）一樣套用 `gaPrefix`，導致首頁跟活動頁的排序／定位授權結果在 GA 後台混在同一個事件名稱裡分不開，只能再靠 page_location 自己篩。改成套 `gaPrefix`：首頁 `gaPrefix` 預設是 `'sort'`，事件名稱維持 `sort_change`／`geo_permission_result` 不變（相容既有 GA 資料）；活動頁 `gaPrefix` 是 `'events_sort'`，改名成 `events_sort_change`／`events_sort_geo_permission_result`。**⚠️ 這代表活動頁排序相關事件在 GA 裡會出現名稱斷點：v35.3 之前的活動頁排序資料留在舊的 `sort_change`／`geo_permission_result`，之後才會出現在新名稱底下，統計歷史趨勢時要注意這個切點。**

`docs/spec.md` 的 GA4 事件表（主表＋「活動行事曆專屬」表）已同步補上以上新事件；GA4 後台「自訂定義」跟 Notion「GA4 事件追蹤表」尚未登記，見 `spec.md` 該段待辦註記。

**⚠️ v35.2 月曆週次日期列 sticky 固定 ＋ 斷點統一與 events 頁 topbar 結構精簡 ＋ Icon 系統整理 ＋ 卡片格線 min-width 調整 ＋ 側邊欄卡片格線與詳情關閉鈕 sticky 化 ＋ 訪客 banner 顯示 bug 修正 ＋ 地圖聚合點清單／活動詳情 Modal／拼貼列表版面細部樣式修正 ＋ Lightbox／作品標籤點擊篩選共用化 ＋ 月曆左右留白斷點化／topbar 捲動例外／day-events-panel 斷點統一與視覺語言統一 ＋ 日期 hover 外匡上邊框二次修正／events-bar 左邊統一 12px 內縮／day-events-body 左右 padding 調整／全站關閉鈕 icon 統一 ＋ day-events-panel 卡片清單 ≤991px 改依寬度自動算欄數 ＋ 總覽·拼貼格狀可左右滑動 bug 修正**：
1. **月曆週次日期數字列（`.events-week-daynums`）捲動時改為 sticky 固定**（2026/09/11，補記——原本只更新了 Notion「設計迭代紀錄」v35.2，本機文件當時漏補）：某一週活動較多、展開「全部顯示」後 `.events-day-grid` 內部會捲動，這排日期數字（1、2、3...）原本只是該週最上面一列，捲動後跟著捲走，畫面上只剩外層固定的 `.events-weekday-row`（週幾：一二三四五六日），看不出目前捲到的是幾號。在 `.events-week-daynums` 加上 `position: sticky; top: 0; z-index: 2;`，讓每週的日期數字列在該週往下捲動時黏在捲動容器（`.events-day-grid`）頂端，捲到下一週時再自然換成下一週的日期列（sticky 標準行為，不需額外寫 JS），`z-index` 蓋過同一週往下捲的 `.events-week-bars`／`.events-week-hover-col`；已確認中間沒有祖先元素設 `overflow` 會擋到 sticky 生效。動到 `events.css`。
2. **全站手機／桌機切換斷點 900px／901px → 991px／992px**：`style.css`／`events.css` 對應的 media query、`js/scroll.js`／`js/events-scroll.js` 的 `MOBILE_BREAKPOINT`、`js/events.js`／`js/filters.js`／`js/map.js` 的 `matchMedia`，全部從 900px（`min-width:901px`）改成 991px（`min-width:992px`）；`events.css` 原本另一組獨立的 959px 斷點（`.events-filter-row` 換行、toolbar 全寬）一併併入 991px，不再是獨立數字。720px／721px（events 頁行事曆／卡片列版型切換用）跟 450px（窄螢幕 header 標題，見下方第 5 點）維持獨立，沒有一起改。
3. **排序按鈕（`.sort-btn`）視覺改版**：桌機樣式從純文字按鈕改成跟篩選 pill（`.filter-pill`）一致的白底圓角膠囊（`background`／`border-radius`／`padding` 對齊），991px 以下進一步收成 44×36px 純 icon 按鈕：文字 label（`.sort-label`）隱藏、原本的下拉 chevron 換成新增的排序 icon（`svg icon/sort_20dp_000000_FILL0_wght400_GRAD0_opsz20.svg`），`js/sort-widget.js` 的 render template 新增 `.sort-icon-mobile`，`style.css` 用 `display:none`／`display:inline-flex` 依斷點切換兩顆 icon，desktop 下拉 panel 開合行為未變動。
4. **events 頁 header／toolbar／searchbar 結構精簡到跟機台首頁完全對稱**：
   - 拿掉 `.events-topbar-controls` 外層 wrapper，`.toolbar`（原 `.events-search-row`，改成直接沿用首頁共用的 `.toolbar` class）、`.events-filter-row`、`.events-weekday-row` 現在都直接是 `#eventsTopBar` 的子元素，各自管自己的左右 padding／margin，不再靠外層 wrapper 統一撐開，結構比照 app 頁 `#topBar` 底下 `header`／`.toolbar`／`.filter-bar` 平行並列的模式。
   - 拿掉 `.quick-filter-group` wrapper，「今日活動」／「有抽卡 / 相卡機」兩顆快速篩選 pill 改成 `.filter-scroll` 的獨立子元素（跟類型／作品／縣市 pill 同層），`js/events.js` 的 `positionQuickFilterGroup()` 改成分別抓 `#eventsTimeFilterPill`／`#eventsMachineFilterPill` 各自搬移，不再靠 wrapper 一次搬；兩顆現在能吃到 `.filter-scroll` 的 `gap:12px`，跟其他 pill 間距一致。
   - `.events-filter-row` 撐開跟下一列距離的方式從 `margin-bottom` 改成 `padding-bottom`（比照 `.filter-bar` 的模式），基礎規則合併成 `padding: 0 16px 16px 16px`；拼貼列表模式／月曆導覽列顯示中這兩條依情境覆寫規則同步從 `margin-bottom` 改成 `padding-bottom`。
5. **`.filter-bar` 991px 以下 padding 對齊成 `0px 16px 16px 16px`**（原本左右不對稱是 `0px 16px 24px 24px`），並移除一條 `body:not(.map-view) .filter-bar { padding-bottom: 0 }` 的舊覆寫——這條原本是列表模式下故意把 `.filter-bar` 底部 padding 歸零、只靠 `#gridView` 自己的 `padding-top` 撐開間距，避免疊加過大；拿掉後列表模式的 `.filter-bar` 底部間距變成 padding-bottom（16px）＋ `#gridView` 的 padding-top（12px）＝28px，跟地圖模式一致吃到完整 padding。
6. **`.logo h1` 欄狀排列提前到 991px 以下生效**：原本只有 450px 以下（窄螢幕如 iPhone SE）才會把副標題「抽卡機在哪」獨立成一行、字級縮到 16px，現在 991px 以下就套用；原本 450px 專屬的區塊已刪除（涵蓋範圍被 991px 完全包含，留著會重複）。
7. **月曆橫幅（`.events-bar`）排序改成「剩餘天數優先」（行動導向，補記——原本只更新了 Notion「設計迭代紀錄」v35.2，本機文件當時漏補）**：`weekEventBars()` 新增 `daysUntilEnd(group, today)` helper，算「活動結束日 - 今天」還剩幾天（只看年/月/日，忽略時分秒），已結束的回傳 `Infinity` 排到最後面；排序 key 從原本的「開始欄位小的優先、同開始欄位橫跨天數多的優先」改成「剩餘天數少的（快結束的）優先」，剩餘天數相同才退回原本那組橫向排列規則當 tie-break。注意這個排序會直接餵給下面的貪婪打包演算法（`rowLastCol` 那段）決定塞進第幾列，所以跟原本「開始日早、跨天長優先」比起來，行動導向排序可能會讓同一週用到比較多列（打包效率變差，較容易需要點「全部顯示」）——這是刻意接受的取捨，換取「快沒了的活動優先被看到」。`renderWeekRow(week, today, weekKey, groups)` 呼叫 `weekEventBars()` 時新增傳入 `today`。動到 `js/events.js`。

8. **Icon 系統整理：修正幾處對不上規範的圖示、抽出跨檔案重複的 inline SVG 為共用常數**（`js/utils.js` 新增 `BTN_EXPAND_ICON_SVG`／`SHARE_BTN_ICON_SVG`／`CAROUSEL_CHEVRON_ICON_SVG` 三個常數）：
   - `app.html` 列表 view-toggle 按鈕未啟用（outline）狀態的 icon，原本是另一款舊版 `grid_view` 變體，換成正確的 `grid_view_20dp_000000_FILL0_wght400_GRAD0_opsz20`；啟用狀態的 icon 本來就正確，地圖 icon 兩顆也本來就正確，這次順便逐一核對過
   - 搜尋框清除（✕）按鈕圖示（`app.html`／`events-app.html` 共 4 處）從舊版 24×24 stroke 圓圈打叉字元圖示，換成 `cancel_20dp_000000_FILL1_wght400_GRAD0_opsz20`，尺寸從 16px 放大成 20px（跟其他 icon 統一）；放大鏡 search icon 本來就已經是 `search_20dp_000000_FILL0`，沒有動
   - `.btn-expand`（`grid.js`／`events.js` 各一處，逐字元重複貼了兩份 `expand_content_20dp_000000_FILL1` 的 inline SVG）、`.popup-share-btn`（`main.js`／`map.js`／`events.js` 三處，逐字元重複貼了三份 `share_20dp_000000_FILL0` 的 inline SVG，path 本身一直是對的，純粹是重複）都抽成 `utils.js` 共用常數，四個呼叫端改成 import 使用同一份字串，理由跟既有的 `MACHINE_TYPE_BADGE_ICON` 共用慣例一致——這幾個都是零依賴的純字串，不受「`events.js` 不能 import `main.js` 那條鏈」的限制
   - 新增 `CAROUSEL_CHEVRON_ICON_SVG`（`chevron_backward_20dp_000000_FILL0`，14px）取代 `.carousel-btn`（`main.js`／`map.js`／`grid.js`／`events.js` 四處）原本寫死的 unicode `‹`／`›` 字元；next 按鈕新增 `.carousel-btn-next` class，靠 CSS `transform: scaleX(-1)` 把同一顆 icon 鏡射成反方向，不用另外準備一顆 forward icon（`style.css` 的 `.carousel-btn` 移除原本給文字用的 `font-size`／`font-weight`，新增 `.carousel-chevron`／`.carousel-btn-next` 對應規則）
   - `.related-machines-nav-btn`（`events.js`，相關機台卡片列左右箭頭）原本用另一款不在 `svg icon` 資料夾裡的舊版「chevron_right」風格 SVG，改用跟 carousel 共用的同一顆 `CAROUSEL_CHEVRON_ICON_SVG`；因為這顆 icon 原生朝左，鏡射方向要反過來——`events.css` 從「prev 鏡射」改成「next 鏡射」（`.related-machines-nav-btn.next svg { transform: scaleX(-1); }`），拿掉原本 prev 按鈕上 inline 的 `style="transform:scaleX(-1)"`
   - `.events-nav-group`（`events-app.html`，月曆上/下個月按鈕）原本用 stroke 風格的 `<polyline>` icon（24×24 viewBox），換成同一顆 `chevron_backward` fill 風格 icon；這裡是寫死在 HTML 裡（不是 JS 動態產生），沒辦法直接 import `utils.js` 的常數，改成把同一段 path 字串直接貼進 HTML，下個月按鈕新增 `.events-nav-next` class 搭配 `events.css` 新增的鏡射規則
   - `app.html` 的 FAB（`#eventsLink`，連到活動頁）icon 從 `calendar_today` FILL1 換成 `local_activity_20dp_000000_FILL1`；`events-app.html` 的 FAB（`#gachaMapLink`，連到機台頁）核對後本來就已經是 `playing_cards_16dp_000000_FILL1`，沒有動
   - 這一輪也逐一核對過幾處「看起來像沒改過」的地方，確認都已經跟目標 icon 一致、不用動：`filter-widget.js`／`sort-widget.js` 的 `pill-chevron`（`arrow_drop_down` FILL1）、`sort-widget.js` 的 991px 以下 `.sort-icon-mobile`（`sort_20dp` FILL1）、`grid.js` 的 `.btn-gmaps`（`map_pin_heart` FILL0）、`events-app.html` 月曆按鈕的 `.calendar-icon-outline`/`.calendar-icon-fill`（`calendar_today` FILL0/FILL1）、`events.js` 的 `.events-multi-pill`／`.events-bar-multi-badge`（`map_pin_heart` FILL1）、`events-app.html` 總覽 icon（固定用 `list_20dp` FILL0，本來就沒有 active/inactive 切換）
   - 動到 `js/utils.js`／`js/main.js`／`js/map.js`／`js/grid.js`／`js/events.js`／`style.css`／`events.css`／`app.html`／`events-app.html`，共 9 個檔案

9. **`events-app.html` 補齊 `app.html` 原本就有的「訪客 banner 一開始保留固定高度」寫法，順帶修掉一個訪客數在活動頁永遠不會顯示的 bug，`#topBar` 滑動隱藏機制拿掉 `ResizeObserver`**：`app.html` 的 `#visitorBanner` 本來就是 inline `visibility:hidden`；`events-app.html` 當初複製貼上時留成 `display:none`，兩頁各自演化留下的不一致。**實際的 bug**：`js/visitor.js`（app／events 兩頁共用同一份腳本）抓到人數成功時只會把 `visibility` 切成 `visible`，從來沒有動過 `display`——`events-app.html` 行內的 `display:none` 優先度比 `.visitor-banner` class 的 `display:flex` 高、且不受 `visibility` 影響，導致這顆 banner 在活動頁不管 API 有沒有抓到人數都一直是 `display:none`，實際上永遠顯示不出來（只有失敗分支 `style.display='none'` 是「有效」的，成功分支形同虛設）。修法是把 `events-app.html` 也統一改成 `visibility:hidden`：CSS 預設的 `display:flex` 讓它從一開始就佔著版面空間，只是視覺上先隱形，不會在人數抓取成功那一刻才讓 `#topBar`/`#eventsTopBar` 高度跳動；`js/visitor.js` 本身邏輯不用改（成功切 `visibility`、失敗切 `display:none`，本來就是這樣寫）。連帶地，`js/scroll.js`（app 頁 `#topBar` 滑動隱藏機制）原本用 `ResizeObserver` 持續盯著 `#topBar` 尺寸變化，理由是「banner 非同步出現、螢幕旋轉」——banner 兩頁都保留固定高度後，這個持續監看的理由消失（KADO 也不需要處理裝置旋轉這種情境），拿掉 `ResizeObserver`，`updateTopBarHeight()` 改成只在初始化跟 `window resize`（手機/桌機斷點切換）時重算，之後如果又出現會動態改變 `#topBar` 高度的內容，再視情況加回。詳見下方「訪客計數 Banner」「#topBar 滑動隱藏」兩個章節的 v35.2 條目。動到 `events-app.html`／`js/scroll.js`（`app.html`／`js/visitor.js` 這次沒有實際改動，原本就是對的）。
10. **「最後更新」時間轉換/比較邏輯、抽卡機/相卡機 type-badge 圖示，搬進 `utils.js` 共用，拿掉跨檔案重複**：
    - `to24Hour()`／`parseUpdateDate()`／新增的 `buildLastUpdatedText(machineRaw, eventsRaw)`（把「比較兩欄時間戳、組出顯示文字」也一併收進共用函式，不只是搬底層轉換函式）搬進 `utils.js`；`js/main.js`（`loadFromSheet()`）跟 `js/events-header.js`（`loadLastUpdated()`）原本各自複製一份逐字元相同的邏輯，改成都 import 這一份，之後要調整比較規則只要改一處。詳見下方「最後更新元素」章節 v35.2 條目
    - `MACHINE_TYPE_BADGE_ICON`（圖示 SVG）跟新增的 `machineTypeClass(type)`（回傳 `gacha`/`photocard`）搬進 `utils.js`；原本同一段逐字元相同的抽卡機/相卡機 inline SVG 字串，各自獨立複製在 `grid.js`（1 處）／`main.js`（1 處）／`map.js`（3 處，含 marker 顏色 class，但 marker 圖示本身用的 `MARKER_ICON_SVG` 刻意不共用——那是屬性不同的 divIcon 專用版本，見「地圖 Marker 設計」）／`events.js`（原本自己也獨立宣告一份 `MACHINE_TYPE_BADGE_ICON` 常數），改成四個檔案都 import `utils.js` 這一份；順手在常數上方補了圖示來源註解（`抽卡機` → Material Symbols `playing_cards`、`相卡機` → `photo_camera`，皆 FILL1），對齊 `svg icon/` 資料夾裡實際下載的原始檔名。詳見下方「共用工具搬遷到 utils.js」章節新增條目
    - `js/main.js` 的 `openGridModal()` 原本 `getEndingBadge(loc.limited)` 在同一段模板字串裡被呼叫兩次（判斷式一次、內容組字串又一次），順手改成只算一次存進變數，跟 `grid.js`/`map.js` 既有寫法一致
    - 動到 `js/utils.js`／`js/main.js`／`js/events-header.js`／`js/grid.js`／`js/map.js`／`js/events.js`，共 6 個檔案

11. **機台首頁列表／events 頁「總覽·拼貼格狀」／「總覽·列表」三處卡片格線，min-width 統一調整為 330px**（Gill 這次是直接口頭指定數值，不是先觀察破版才回推）：
    - `style.css` 的 `.grid`（機台首頁列表模式容器，`js/grid.js` `renderGrid()` 用）：`grid-template-columns: repeat(auto-fill, minmax(300px, 1fr))` 改成 `minmax(330px, 1fr)`
    - `events.css` 的 `.collage-list-grid`（events 頁「總覽·列表」容器，沿用首頁 `.loc-card-grid` 同一套卡片語言，見「拼貼列表卡片沿用首頁 `.loc-card-grid`」章節）同步從 `minmax(300px, 1fr)` 改成 `minmax(330px, 1fr)`——這是跟 `.grid` 完全獨立的宣告，改其中一個不會自動同步到另一個，這次是兩處都手動各自改過
    - `events.css` 的 `.collage-card`（「總覽·拼貼格狀」卡片，見「拼貼格狀排版」章節，是跟上面「列表」不同的排版）原本完全沒有 `min-width`，寬度單純由 `.collage-grid-col`（`flex: 1 1 0`）動態分配；這次先試著直接加 `min-width: 614px`，上線一測發現破版（欄數還是固定斷點決定，4 欄 × 614px 遠超過容器寬度，卡片被撐爆造成橫向溢出），跟 Gill 確認後改成 330px，同時把下面這條欄數邏輯一起修正
    - 因為「拼貼格狀」卡片新增了 min-width，原本 `js/events.js` 的 `collageColumnCount()` 純靠螢幕寬度分四段固定斷點（420/720/1100px）給 1～4 欄的邏輯，會在欄數跟卡片最小寬度對不上時把卡片撐爆容器（見上一點的 614px 破版案例；即使改成 330px，桌機寬度只要 >1100px 就固定切 4 欄，在較窄的桌機視窗下仍可能不夠寬）——改成量測 `#eventsCollageGrid` 實際可用寬度，用「能塞下幾個卡片 min-width 欄」反推欄數（新增 `COLLAGE_CARD_MIN_WIDTH = 330`／`COLLAGE_MAX_COLS = 4` 兩個常數，`Math.floor(width / COLLAGE_CARD_MIN_WIDTH)`，下限 1 欄、上限維持原本的 4 欄），取代原本三個寫死的斷點數字；resize debounce（150ms）邏輯不變，欄數變動時才重新分欄重繪
    - 動到 `style.css`／`events.css`／`js/events.js`，共 3 個檔案

12. **地圖側邊欄／bottom sheet 卡片清單改成依寬度自動算欄數（CSS Grid），並修掉因此波及機台詳情面板的 bug**：`.location-list` 原本是普通 block 排版，卡片一律單欄堆疊，不管桌機側邊欄（固定 400px 寬）還是手機 bottom sheet（滿版寬）都一樣；改成 `display: grid; grid-template-columns: repeat(auto-fill, minmax(330px, 1fr)); gap: 20px;`（`min-width` 跟首頁 `.grid`／events 頁 `.collage-list-grid` 統一，見上方第 11 點），手機版橫向夠寬（平板、手機橫向）時會自動變多欄。**踩到的坑**：`#locationList` 這個容器是列表卡片跟機台詳情共用的同一個 DOM 節點——`buildDetailContentHtml()` 產生的詳情內容是好幾個獨立的 top-level 區塊（badge 列、`.modal-header`、`.modal-info-section`...），不是包在單一 `.loc-card` 裡，直接把 grid 套在 `.location-list` 上會連這些詳情區塊都被拆成多欄，版面跑掉。修法：grid 規則收進新增的 `.location-list.card-grid` 修飾 class，只在真的渲染「卡片清單」的地方（`openDesktopSidebar`／`renderDesktopDefaultPanel`／`renderMobileSheetContent` 列表分支）加上這個 class，渲染詳情內容或空清單提示文字時移除，讓它退回單欄 block 排版。動到 `style.css`／`js/map.js`。
13. **機台詳情面板的關閉鈕改為 sticky 固定，不再隨內容一起被捲走**：`buildDetailContentHtml()` 原本把 badge 列（作品／倒數）跟關閉鈕包在同一個 `flex` row 裡，整段都是 `#locationList` 捲動內容的一部分，內容一長，往下捲就會連關閉鈕都捲出視野。改法：badge 列（`.modal-badge-row.detail-badge-row`）維持原本 block 排版跟著內容捲動；關閉鈕另外包一層 `.detail-close-btn-wrap`（`position: sticky; top: 0; height: 0;`），`height: 0` 讓它不佔版面高度、不會把 badge 往下推，`sticky` 讓它捲動時黏在可捲動區塊（`.map-scroll-wrapper`）頂端；按鈕本身（`.popup-close-btn.detail-close-btn`）再用 `position: absolute; top: 0; right: 16px;` 相對這層 wrapper 定位到右上角，兩個 class 疊加是為了蓋過基礎 `.popup-close-btn` 的 `top:4px; right:4px`，不受兩條規則在檔案裡先後順序影響。外觀刻意不加圓底背景／陰影，維持跟 `.grid-modal-close` 一致的純圖示、透明底樣式。動到 `js/map.js`／`style.css`。

14. **地圖聚合點清單／活動詳情 Modal／拼貼列表版面留白間距／月曆多地點徽章，一批細部樣式修正（這次對話逐項討論確認後修正，非先觀察破版才回推）**：
    - `.cluster-popup-item.selected .cluster-popup-item-name` 補上 `font-weight: 700`，選中項目標題字重加粗，跟未選取項目做出區別
    - `.cluster-popup-item-name`／`.cluster-popup-item-sub` 補上 `overflow: hidden; text-overflow: ellipsis;`，`.cluster-popup-item-text` 補上 `min-width: 0`（flex item 預設 `min-width: auto` 會撐開容器、擋住 ellipsis 生效），文字過長時單行截斷顯示 `...`，不再撐破卡片版面
    - 活動詳情 Modal（`js/events.js` `openEventDetailModal()`）的 badge 列原本用 `events-detail-badge-row` 這個 class，但 `events.css` 沒有任何對應規則（純瀏覽器預設 `<div>`，沒有 padding／flex／margin），導致上下沒有留白，跟機台詳情面板（`map.js`，用共用的 `.modal-badge-row.detail-badge-row`）視覺不一致；改成沿用同一組共用 class（`display:flex; gap:4px; margin-bottom:12px`），對齊留白
    - `.character-chips-toggle`（活動詳情「+N 個作品」展開／收合按鈕）補上遺漏的 `font-family: 'Noto Sans TC', sans-serif;`——`<button>` 元素不會自動繼承 `body` 設的字型，站上其他按鈕都各自補了這行，這顆漏補，之前吃到瀏覽器預設系統字型跟其他按鈕不一致
    - `.events-bar-multi-badge`（月曆橫幅「N 地點」徽章）配色從跟著分類變色（`background: var(--bar-color); color: var(--fill-white);`，吃跟左側色條、`.events-bar-cat` 同一顆 `--bar-color` 變數）改成固定白底藍字（`background: var(--fill-white); color: var(--fill-blue);`），跟卡片版／詳情彈窗用的 `.events-multi-pill` 統一；`margin-left:auto` 靠右定位、`border-radius:9999px` 藥丸形、`flex-shrink:0` 等版型邏輯不變，只改配色
    - events 頁「總覽·列表」（`.collage-list-grid`）左右留白原本直接繼承外層 `.events-page-body` 固定 20px（不分斷點），改成 `.collage-list-wrap` 自己用「負 margin（`margin: 0 -20px`）抵銷外層固定 20px、再依斷點補回 `padding-left`／`padding-right`」的方式控制：桌機（>991px）20px、手機（≤991px）16px，跟機台首頁 `.toolbar`／`.filter-bar`／`#gridView` 同一套「桌機 20、手機 16」的慣例對齊；只局部影響「總覽·列表」，不動到「總覽·拼貼格狀」（`.events-collage-grid`，本來就左右貼邊不需要 padding，見下面一點）跟月曆檢視
    - 上方間距原本 `.collage-list-wrap` 跟 `.collage-list-grid` 各自都有一份 `padding-top: 8px`，桌機疊加成 16px（重複）；改成只由 `.collage-list-grid` 一處控制：桌機（>991px）8px、手機（≤991px）0px，斷點從原本的 720px 改成 991px（跟上面左右留白統一）；`.collage-list-wrap` 自己另一條跟 fixed top bar 高度補償相關的 `padding-top: calc(8px + var(--events-top-bar-height, 0px))`（≤991px，功能性，避免內容被固定在頂部的 bar 蓋住）維持不動，兩者是分開的機制
    - `.events-collage-grid`（「總覽·拼貼格狀」，本身已經是不分斷點都左右貼邊、不用 padding 的既有設計，這次沒改動這部分）在 ≤991px 的 `padding-top` 原本是 `var(--events-top-bar-height, 8px)`——只有 top bar 高度變數還沒量到時才 fallback 用 8px，量到之後就整個換成 top bar 高度、沒有額外視覺間距；改成 `calc(8px + var(--events-top-bar-height, 0px))`，補償高度之上固定再加 8px 視覺間距，跟 `.collage-list-wrap` 的邏輯一致；>991px 桌機沿用原本固定的 `padding-top: 8px` 不變（原本就有，不用改）
    - 動到 `style.css`／`events.css`／`js/events.js`，共 3 個檔案

15. **Lightbox 開關邏輯搬進 `utils.js` 共用；作品標籤點擊篩選（`filterByCharacter`）／Google Maps 點擊追蹤（`trackGmapsClick`）改用 `data-*` 屬性＋事件委派，拿掉 `window` 掛載**（這次對話討論「main.js／events.js 哪些元件真正共用」時，找出兩個可以進一步收斂的重複點，分兩輪改完）：
    - **Lightbox**：`utils.js` 新增 `createLightbox(overlayId, imgId)`，回傳 `{ open, close }`，把「設定 `img.src`、toggle overlay 的 `show` class」這段機台版／events 版逐字元重複的核心邏輯抽出來共用；`main.js`／`events.js` 各自呼叫 `createLightbox('lightbox','lightboxImg')`／`createLightbox('eventLightbox','eventLightboxImg')` 拿到各自獨立的物件，`openLightbox()`／`closeLightbox()`／`openEventLightbox()`／`closeEventLightbox()` 內部改呼叫 `lightbox.open()`／`lightbox.close()`。**只抽開關這一段**，GA 事件、`window.closeLightbox` 掛載（機台版）、`addEventListener` 綁定（events 版）都刻意留在各自檔案——這些跟兩頁本來就不同的「動態 HTML 呼叫 JS」綁定慣例綁在一起，不適合、也沒必要一起搬，詳見下方「圖片放大 Lightbox」章節的 v35.2 補記。
    - **`filterByCharacter`／`trackGmapsClick` 改用 `data-*` + 委派**：這兩個函式原本因為 `main.js`／`grid.js`／`map.js` 動態產生的 HTML 字串裡都要跨檔呼叫，掛在 `window` 上，由 inline `onclick="filterByCharacter('${loc.character.replace(/'/g,"\\'")}',...)"`／`onclick="trackGmapsClick(...)"` 呼叫。改法：`main.js`（grid modal）、`map.js`（地圖詳情面板）、`grid.js`（列表卡片）產生的作品按鈕／Google Maps 連結，全部改成純資料屬性——作品按鈕用 `data-character`／`data-machine-id`／`data-source`，gmaps 連結用 `data-gmaps-track`／`data-machine-id`／`data-source`，拿掉 inline `onclick`；`main.js` 既有處理 lightbox／grid carousel 的那個 document click 委派監聽器（見「Lightbox（grid）」段落）新增兩段判斷，比對 `.popup-character-link[data-character]` 呼叫 `filterByCharacter()`、比對 `[data-gmaps-track]` 呼叫 `trackGmapsClick()`（gmaps 連結本身是原生 `<a target="_blank">`，這裡只負責送 GA，不 `preventDefault`，連結照常開新分頁）；`trackGmapsClick`／`filterByCharacter` 改成 `export`，`window.trackGmapsClick = trackGmapsClick`／`window.filterByCharacter = filterByCharacter` 兩行拿掉。**順便解決的副作用**：原本 `character.replace(/'/g, "\\'")` 手動跳脫單引號、防止作品名稱含英文撇號時把 inline onclick 字串拼斷的風險，改成資料屬性後完全不存在——不是拼接 JS 程式碼字串，是單純的 HTML 屬性值。`map.js`／`grid.js` 不再需要 inline onclick，也就不用額外 `import` 這兩個函式，委派監聽器統一掛在 `main.js`、涵蓋整個 `document`，不管哪個模組產生的 HTML 都接得到。**`shareLocation`／`trackEventTitleClick`／`closeDetailPanel` 等其餘 inline onclick ＋ window 掛載的函式這次刻意沒有一起改**——評估過風險與效益後，這次只做範圍最小、驗證最容易的兩個函式；全站還有好幾處類似模式，之後如果要繼續收斂，建議整批一次規劃，不要分散著改，詳見下方「作品標籤點擊快速篩選」章節的 v35.2 補記。
    - 動到 `js/utils.js`／`js/main.js`／`js/map.js`／`js/grid.js`，共 4 個檔案

16. **月曆 `.events-day-grid`／`.events-weekday-row` 左右留白依斷點套用 16px／20px、捲動時排除 topbar 隱藏機制、日期 hover 外匡 z-index 修正**（這次對話逐項討論確認）：
    - `.events-day-grid`（月曆格線本身，含日期數字列跟 event bar，是有背景色／圓角的白底卡片，不是單純捲動容器）跟 `.events-weekday-row`（星期列：一二三四五六日）左右留白統一依斷點切換：≤991px 16px、>991px 20px，對齊 `.events-page-body`／`.filter-bar` 既有的「桌機 20、手機 16」慣例。**踩到的坑**：`.events-day-grid` 一開始用「外層負 margin 抵銷、自己補 padding」這招（跟「總覽·列表」`.collage-list-wrap` 同一套手法）試著改，結果背景色卡片看起來還是貼齊邊緣沒有留白——因為這招只對「本身沒有可視背景」的元素有效，padding 是畫在背景框「內側」，對於本身就是背景／卡片的元素，改 padding 只會讓內容往內縮、背景範圍不變，視覺上等於沒留白；改回直接用負 `margin-left`／`margin-right: -4px`（僅 ≤991px），讓背景卡片本身的邊界跟著內縮，才是正確做法。`.events-weekday-row` 則單純用 `margin: 0px 16px`（≤991px）／原本的 20px（>991px）控制。動到 `events.css`。
    - **月曆模式下，`#topBar` 捲動隱藏機制改成一律保持可見，不再跟手機版一樣滑動就收合**：原因是月曆內部（`.events-day-grid`）自己有獨立捲動，使用者往下捲月曆內容時，`js/events-scroll.js` 原本的手機版邏輯會把整個 topBar（含月曆導覽列）一起滑走，體驗上很奇怪；一開始考慮「整個 topbar 一律 fixed（不分模式）」，跟 Gill 討論後拍板「只有月曆模式」這個範圍最小的做法，非月曆模式（拼貼／列表）維持原本手機版滑動隱藏行為不變。改法：`js/events-scroll.js` 新增 `const ALWAYS_VISIBLE_TARGET_ID = 'eventsDayGrid'`，`handleScroll()` 判斷式從 `if (!isMobile())` 改成 `if (!isMobile() || el.id === ALWAYS_VISIBLE_TARGET_ID)`，捲動來源元素是月曆格線本身（`#eventsDayGrid`）時就直接視為「不隱藏」分支，不受 `isMobile()` 影響。動到 `js/events-scroll.js`。
    - **日期 hover 外匡（`.events-week-hover-col`）上邊框被 sticky 日期數字列蓋住**：`.events-week-daynums`（每週日期數字列，見上方第 1 點）為了 sticky 捲動正確顯示設了 `z-index: 2`，蓋過了同一格內、原本沒設 z-index（預設 0）的 hover 外匡（`box-shadow` 畫出的四邊外框），導致 hover 時只看得到左右下三邊、上邊被日期數字列的背景擋住。修法：`.events-week-hover-col` 補上 `z-index: 3`，蓋過 `.events-week-daynums` 的 `z-index: 2`。動到 `events.css`。

17. **day-events-panel（點擊日期展開的當日活動 drawer）批次調整：斷點統一、卡片視覺語言沿用 `.loc-card-grid`、排序對齊月曆、標題置中、`.selected` 狀態手動清除、桌機展開時的留白對齊**（這次對話逐項討論確認）：
    - **斷點從 720／721px 統一併入全站 991／992px**：`day-events-panel` 原本用自己一組獨立的 `@media (max-width: 720px)`／`(min-width: 721px)` 切換「桌機右側推開版面」跟「手機 bottom sheet」，跟全站已經統一過的 991／992px 斷點（見上方第 2 點）不一致；改成 `@media (min-width: 992px)`（桌機推開）／`@media (max-width: 991px)`（bottom sheet：`.day-events-overlay`／`.day-events-panel`／`.day-events-header`／`.day-events-title`／`.day-events-close`／`.day-events-body`）。同一輪順手拿掉另一條完全無關、但剛好也是 `@media (max-width: 720px)` 的舊規則（`.events-day-num-cell` padding／`.events-bar` 字級／`.events-week-toggle` 字級三條），這條在上一輪 v35.2（見第 2 點筆記）就已經注意到但當時判斷跟 day-events-panel 無關、刻意沒有一起動，這次 Gill 確認「一起拿掉」才清掉。動到 `events.css`。
    - **卡片改沿用機台首頁／events 頁「總覽·列表」共用的 `.loc-card-grid` 視覺語言**：原本 panel 卡片是獨立一套 `.events-card`／`.events-card-body`／`.events-card-pills`／`.events-card-title`／`.events-card-venue`／`.events-card-period` class，跟其他地方的卡片長得不一樣、也沒有已結束灰階／tag 資訊。改成沿用 `.loc-card-grid`（`type-badge`、已結束 `.is-ended` 灰階、角色／城市／場地 `.tag`），但**刻意不顯示「詳情」按鈕**（panel 本身點卡片就是開詳情 modal，不需要再一顆按鈕）。做法：從 `eventListCardHtml()`（「總覽·列表」用，含詳情按鈕）抽出共用的 `locCardTopHtml(group, { ended, badge })`（回傳 `.card-top` 內容：type-badge／multi-pill／機台徽章／即將結束或已結束徽章、`.card-name`、`.card-limited`、`.card-tags`），`eventListCardHtml()` 呼叫 `locCardTopHtml()` 後再自己接 `.card-actions`／「詳情」按鈕；panel 專用的 `eventGroupCardHtml(group)` 改成只呼叫 `locCardTopHtml()`、不接按鈕，包一層 `.loc-card-grid`（帶 `is-ended`／`selected` 修飾 class）。`openDayEventsPanel()` 的點擊委派選取器同步從 `.events-card` 改成 `.loc-card-grid`，並補上 `is-clickable` class。動到 `js/events.js`／`events.css`（刪掉整組 `.events-card` 系列 dead rule，只保留外層 wrapper `.events-card-list`，新增 `.events-card-list .loc-card-grid.selected` 選取樣式）。
    - **panel 卡片排列順序對齊月曆橫幅排序**：`eventsForDate(date)` 原本沒有明確排序（單純 filter），跟月曆 bar 的「剩餘天數優先」排序（見上方第 7 點 `daysUntilEnd()`）不一致，同一天在月曆上跟在 panel 清單裡可能順序不同，容易讓人誤會是兩份不同資料。改成 `eventsForDate()` 也用同一組排序 key（`daysUntilEnd(a, today) - daysUntilEnd(b, today)`，相同才退回開始欄位小的優先、同開始欄位橫跨天數多的優先），跟 `weekEventBars()` 共用同一套「行動導向」排序邏輯（單日情境下，貪婪列排包裝順序等同排序順序，兩處視覺一致）。動到 `js/events.js`。
    - **標題（`.day-events-title`）改為置中，桌機／手機共用同一套定位**：原本桌機／手機可能各自處理，改成 `.day-events-header` base 規則統一用 `display:flex; align-items:center; justify-content:center; position:relative;` 置中標題，`.day-events-close` 改用 `position:absolute; right:16px; top:50%; transform:translateY(-50%);` 相對 header 定位到右側（比照 `.filter-sheet-header` 既有的置中標題語言）；≤991px 的 media block 因此瘦身，只保留手機專屬的字級／padding／關閉鈕右側偏移微調，不再重複宣告 `justify-content`／`position:absolute` 這類已經搬進 base 規則的內容。動到 `events.css`。
    - **從 panel 點卡片開 modal、關閉 modal 後，panel 卡片的 `.selected`（藍色外匡）狀態沒有跟著消失**：day-events-panel 的卡片清單不是靠 `renderAll()` 整批重繪的（專案既有慣例，見 CLAUDE.md「手動 DOM 同步」相關章節），`.selected` class 是點擊當下手動加上去的，關閉 modal 的既有流程（`state.selectedGroupKey = null` 後呼叫 `renderAll()`）不會碰到這個手動加的 class，導致 modal 關閉後卡片外匡一直亮著。修法：`closeEventDetailModal()` 在清空 `selectedGroupKey`／`openModalState` 之後、呼叫 `renderAll()` 之前，手動查找 `#dayEventsBody` 底下所有 `.loc-card-grid.selected` 並移除 `selected` class。動到 `js/events.js`。
    - **桌機（>991px）panel 展開推開版面時，跟 `.events-weekday-row` 留 20px 間距，並修正兩輪連帶跑版**：panel 本身固定貼齊視窗右緣、`max-width:360px`，一開始讓 `.events-page-body`／`#eventsWeekdayRow`／`.events-nav-group` 三個要推開的元素都用同一個 `margin-right: 380px`（= panel 寬度 360px + 20px 間距）。**跑版 1**：`.events-page-body` 自己另外有一份固定 20px 的 `padding-right`，跟 380px margin 疊加，變成比 `.events-weekday-row` 多縮進 20px（Gill 發現「看起來多了一段間距，比 events-weekday-row 更內縮」）；修法：`.events-page-body` 的 `margin-right` 扣掉這份既有 20px，改成 `360px`（360+20=380，總留白仍然一致）。**跑版 2**：`.events-nav-group` 所在的 `.events-filter-row` 本身 `padding-right` 是 16px（不是 20px），沿用 380px margin 會比月曆邊緣多縮 16px（Gill 發現「events-nav-group 應該要和月曆邊邊對齊」）；修法：`.events-nav-group` 的 `margin-right` 扣掉這 16px，改成 `364px`（364+16=380）。三個元素各自「既有右側留白」不同（`#eventsWeekdayRow` 沒有額外 padding，全靠自己的 margin；`.events-page-body` 有 20px padding-right；`.events-nav-group` 所在的 `.events-filter-row` 有 16px padding-right），margin-right 都要各自扣掉那份既有留白，三者加總後右邊界才會真的對齊在同一條線上（距視窗右緣 380px）。動到 `events.css`。

18. **日期 hover 外匡上邊框二次修正（第 16 點 z-index:3 的修法不夠）、`.events-bar` 左邊統一 12px 內縮、`.day-events-body` 左右 padding 調整、全站關閉鈕 icon 統一**（這次對話逐項討論確認）：
    - **日期 hover 外匡（`.events-week-hover-col`）上邊框，補了 `z-index:3` 之後實測還是被蓋住**：上一輪（第 16 點）判斷是 `.events-week-daynums` 的 `z-index:2` 蓋過 hover 外匡，補上 `z-index:3` 理論上應該解決；但 Gill 實測後回報「還是只有左右下三邊，上面那條線不見了」。根因不是單純的 z-index 排序問題——`.events-week-daynums` 同時是 `position: sticky` 元素，瀏覽器對「sticky 元素自己的合成層（compositing layer）」不一定完全照 z-index 排序繪製，實測還是會蓋掉跟它重疊的上邊框那一段。修法：不再只靠 hover-col 這個獨立疊層蓋過 daynums，改成**在 `.events-day-num-cell` 自己身上（daynums 這個 sticky 元素的內部子元素，跟它同一個合成層，不會有跨層蓋掉的問題）另外補畫上／左／右三邊**——新增 `.events-day-num-cell.col-hover { box-shadow: inset 0 1.5px 0 0 var(--fill-blue), inset 1.5px 0 0 0 var(--fill-blue), inset -1.5px 0 0 0 var(--fill-blue); }`，跟 hover-col 提供的左右下三邊疊在一起（左右邊會重複疊一次同色線，不影響視覺），湊出完整的四邊外框；`js/events.js` 的 `onDayCellHoverEnter()`/`onDayCellHoverLeave()` 同步在該日期格子上加／拿掉 `col-hover` class。動到 `events.css`／`js/events.js`。
    - **`.events-bar` 左邊統一 12px 內縮，不再只有從週一（第 1 欄）開始的橫幅有這個效果**：`.events-week-bars`（橫幅所在的 grid 容器）原本靠自己的 `padding-left:12px` 讓「第 1 欄」開始的橫幅左邊有 12px 內縮、對齊上面日期數字的 12px padding；但第 2～7 欄的橫幅左邊界就是 grid 內部分隔線本身，沒有額外空間，會直接貼齊那條直向格線——Gill 舉例「假設 bar 從 5 號開始，bar 的左側會直接貼齊邊匡」。跟 Gill 確認後選擇「所有 bar 一律 12px 內縮」的做法：`.events-week-bars` 拿掉 `padding-left`（改為 0），`.events-bar` 統一補上 `margin-left: 12px`，不管從第幾欄開始都有一致的 12px 內縮。**副作用（刻意接受）**：同一列裡兩個相鄰的橫幅（例如一個橫幅週三結束、下一個橫幅週四緊接著開始）之間的間距會從原本單純的 8px grid gap，變成 8px + 12px = 20px（下一個橫幅不分是不是緊接著前一個都會吃到這個 margin），換取「每顆橫幅起始邊都跟日期數字對齊」的一致性。動到 `events.css`。
    - **`.day-events-body` 左右 padding 從 12px 改成 16px**（≤991px；上方／下方維持原本的 8px／24px 不變）。動到 `events.css`。
    - **全站關閉鈕圖示統一改用 `close_20dp_000000_FILL1_wght400_GRAD0_opsz20`**：盤點後發現全站關閉鈕圖示不一致——`.grid-modal-close`（機台首頁）跟 `js/map.js` 產生的兩顆 `.popup-close-btn`（地圖詳情面板／cluster popup）原本是裸 unicode `✕` 字元；`.filter-sheet-close`（篩選／排序 bottom sheet，兩頁各兩顆）、`.changelog-close`（更新日誌，兩頁各一顆）、`.day-events-close`（當日活動 drawer）、events 頁的 `.grid-modal-close`（活動詳情 Modal）則是另一款 stroke 風格的 X SVG（`24x24`／`20x20` viewBox，兩條 `<path>` 畫叉叉），兩種風格混雜、也都不是專案 Icon 系統採用的 Material Symbols 圖示。統一做法：`js/utils.js` 新增共用常數 `CLOSE_BTN_ICON_SVG`（`fill="#000000"` 已比照專案慣例改成 `fill="currentColor"`），`js/map.js` 的兩顆 `.popup-close-btn` 改 import 使用；`app.html`／`events-app.html` 裡寫死的靜態關閉鈕（`.filter-sheet-close`×4、`.grid-modal-close`×2、`.changelog-close`×2、`.day-events-close`×1，共 9 顆）沒辦法 import JS 常數，直接把同一段 path 字串貼進 HTML（比照 `.events-nav-group` 月曆導航按鈕的既有慣例）。全站合計 11 顆關閉鈕，圖示現在完全一致。動到 `js/utils.js`／`js/map.js`／`app.html`／`events-app.html`。

19. **day-events-panel 卡片清單改成依寬度自動算欄數，只套用在 ≤991px（手機 bottom sheet）**（這次對話 Gill 先確認現況、再指定範圍）：
    - Gill 詢問「day-events-panel 的 list，card min width 是 330 對吧？排列方式，裝置寬度能放下幾欄就放幾欄，懂嗎？」——盤點後發現 `.events-card-list`（`events.css`）當時是寫死 `grid-template-columns: 1fr` 單欄，並沒有套用跟首頁 `.grid`／events 頁「總覽·列表」`.collage-list-grid`／地圖側邊欄 `.location-list` 同一套 `repeat(auto-fill, minmax(330px, 1fr))`（見上方第 11、12 點）邏輯，回報現況後跟 Gill 確認是否要一併套用
    - Gill 指示「只要 apply 到 小於等於 991 時就好了」——因為 panel 本身桌機（>991px）固定貼齊視窗右緣、`max-width:360px`（見上方 `.day-events-panel` 規則），就算套用同一套 `minmax(330px,1fr)`，360px 寬度也頂多還是塞得下一欄，改了沒有實質視覺效果；改法是只在既有的 `@media (max-width: 991px)` 區塊（手機 bottom sheet 版型）裡新增一條覆寫規則，桌機（base 規則）維持原本 `1fr` 單欄不變
    - 動到 `events.css`
20. **確認全站 loc card hover 樣式一致性（純確認，無程式碼變動）**：Gill 詢問「目前 loc card 的 hover 皆是一樣的樣式嗎？app 頁的列表、map side bar、event 頁的列表、calendar panel」——盤點結果：app 頁列表（`.loc-card-grid`）跟 map 側邊欄／mobile bottom sheet（`.loc-card`）在 `style.css` 裡的 `:hover` 規則逐字元相同（`border-color` + `translateY(-2px)` + `box-shadow: inset 0 0 0 1px var(--fill-blue), 0 8px 24px rgba(0,102,255,0.16)`）；events 頁「總覽·列表」跟 day-events-panel（見上一點，v35.2 已改沿用 `.loc-card-grid`）都直接沿用同一顆 class，`events.css` 只疊加 `.selected`／`.is-ended` 修飾、沒有另外覆寫 `:hover`。四處目前完全統一，沒有發現不一致，這次沒有動到任何檔案
21. **fix：events 頁「總覽·拼貼格狀」（`#eventsCollageGrid`）可以左右滑動的 bug**：Gill 回報「event 的總覽 grid 不應該能左右滑動」。根因是 `.events-collage-grid` 只設了 `overflow-y: auto`，沒有明確設 `overflow-x`——CSS 規格規定一軸是 `auto`／`scroll`、另一軸沒明確指定（預設 `visible`）時，瀏覽器會把那一軸隱性當成 `auto` 處理，不是 `visible`，跟專案裡 `.filter-panel` 之前踩過的同一個坑（見「列表 view-btn icon bug 與其他細部樣式調整」章節）。配合 `.collage-grid-col` 用 `flex:1 1 0` 分欄、卡片本身又有 `min-width:330px`（見上方第 11 點），欄數計算（`collageColumnCount()`）在 resize debounce（150ms）還沒跑完、或量測時機跟實際 render 有落差時，欄位會短暫跟卡片最小寬度對不上，這個隱性 `auto` 就會冒出橫向捲軸、可以左右滑動。修法：`.events-collage-grid` 明確補上 `overflow-x: hidden`，不管欄位計算有沒有完全跟上，都只會裁切、不會出現橫向滑動。動到 `events.css`

第 1、7 點動到 `js/events.js`／`events.css`；第 2～6 點動到 `style.css`／`events.css`／`events-app.html`／`js/sort-widget.js`／`js/events.js`；第 8 點動到 `js/utils.js`／`js/main.js`／`js/map.js`／`js/grid.js`／`js/events.js`／`style.css`／`events.css`／`app.html`／`events-app.html`；第 9 點動到 `events-app.html`／`js/scroll.js`；第 10 點動到 `js/utils.js`／`js/main.js`／`js/events-header.js`／`js/grid.js`／`js/map.js`／`js/events.js`；第 11 點動到 `style.css`／`events.css`／`js/events.js`；第 12 點動到 `style.css`／`js/map.js`；第 13 點動到 `js/map.js`／`style.css`；第 14 點動到 `style.css`／`events.css`／`js/events.js`；第 15 點動到 `js/utils.js`／`js/main.js`／`js/map.js`／`js/grid.js`；第 16 點動到 `events.css`／`js/events-scroll.js`；第 17 點動到 `events.css`／`js/events.js`；第 18 點動到 `events.css`／`js/events.js`／`js/utils.js`／`js/map.js`／`app.html`／`events-app.html`；第 19 點動到 `events.css`；第 20 點無程式碼變動；第 21 點動到 `events.css`。十六輪合計 13 個獨立檔案（`events.css`／`js/events.js`／`js/utils.js`／`js/main.js`／`js/map.js`／`js/grid.js`／`style.css`／`events-app.html`／`app.html` 多輪都有動到，這輪沒有新增檔案類型）。


**v35.1 排序規則調整**：拿掉「結束日：遠到近」（`end_date_desc`，v30.2 上線），新增「開始日：近到遠」（`start_date_asc`）；機台首頁跟活動行事曆頁兩邊都改了（原本第一輪只改首頁，`events.html` 是後來追加的第二輪）。動到 `js/utils.js`（新增 `getStartDate()`）、`js/grid.js`（`sortLocations()` 的 `end_date_asc`／`start_date_asc` 兩個分支改成各自分三組固定優先權排序）、`js/sort.js`（`SORT_OPTIONS` 拿掉 `end_date_desc`、加入 `start_date_asc`）、`js/events.js`（`EVENTS_SORT_OPTIONS` 同步調整，`compareGroupsBySort()`／`collageGroups()` 改成用「離今天天數差絕對值」跟「已開始/尚未開始分組」的邏輯，規則跟首頁相通但是各自獨立的程式碼），共 4 個檔案。完整規則見下方「排序系統」（首頁）跟「拼貼排序」（events）兩個章節的 v35.1 條目；順手校正了「拼貼排序」章節一條跟實際程式碼對不上的舊敘述（誤寫成只有三個距離排序選項），詳見該章節開頭的說明。

**v33.4 追加的兩項改動**：v32／v32.1／v33／v33.1／v33.2／v33.3 都已經 commit 上線；v33.4（`events.html` 初始載入效能修正、活動搜尋結果分享連結，commit `f476f6e`）也已經 commit 上線。以下兩項是額外補在 v33.4 底下（跟 Notion「設計迭代紀錄」v33.4 段落一致），也已經 commit 上線：
1. **全站手機／桌機切換斷點 768px → 900px**：`isMobileFilterLayout()`／`isMobileMapLayout()`、`js/scroll.js`／`js/events-scroll.js` 的 `MOBILE_BREAKPOINT`、`js/filters.js`／`js/map.js`／`js/events.js` 的 `matchMedia`，以及 `style.css`／`events.css` 對應的 media query，全部從 768px（`min-width:769px`）改成 900px（`min-width:901px`）；已確認整個 repo（含 git 歷史）沒有出現過 796 這個數字。`events.css` 裡另一組獨立的 720px／721px 斷點（活動頁行事曆／卡片列版型切換用）刻意沒有一起改。動到 `style.css`／`events.css`／`js/scroll.js`／`js/events-scroll.js`／`js/filters.js`／`js/map.js`／`js/events.js`，共 7 個檔案
2. **點「作品」標籤快速篩選同作品所有機台／活動**：機台詳情彈窗（grid modal／地圖桌機側邊欄／mobile bottom sheet）、活動詳情 Modal 的「作品：xxx」欄位改成可點擊按鈕，點擊後把作品名稱塞進搜尋框篩出結果。地圖模式／月曆模式點擊後留在原本的檢視，不強制跳轉列表/總覽；grid modal（列表模式）點擊後關掉彈窗、切到列表 view。詳見下方「作品標籤點擊快速篩選」「活動詳情 Modal」兩個章節。動到 `js/main.js`／`js/map.js`／`js/events.js`／`style.css`，共 4 個檔案

**v34 追加的改動**：View Toggle 圖示 outline/fill 切換機制擴大套用、FAB 與部分卡片細節樣式調整、首頁機台列表／活動拼貼列表卡片整張可點擊展開詳情。動到 `app.html`／`events.html`／`style.css`／`events.css`／`js/events.js`／`js/grid.js`：
1. **View Toggle icon 補齊 outline/fill 切換**：原本只有 `app.html` 的地圖 icon（`#btnMap`）有 outline/fill 兩顆 SVG 依 active 狀態切換，這次比照擴大到 `app.html` 列表 icon（`#btnGrid`，改用 `grid_view` FILL1 icon）與 `events.html` 月曆 icon（`data-view="calendar"`，改用 `calendar_today` FILL1 icon），新增 `.grid-icon-fill`／`.calendar-icon-fill` 對應的 CSS 切換規則（寫法比照既有的 `.map-icon-fill`）。`events.html` 總覽 icon 尺寸也從 18px 統一調整為 20px。`#btnMap`／`.btn-gmaps` 本身圖示未變動（已確認與目標 SVG 完全一致）
2. **View Toggle 整體改為內容撐開（不再固定寬高）**：`.view-toggle`／`.view-btn` 移除固定寬高，改成以 padding 撐開（`.view-toggle` 外框 `padding: 4px`；`.view-btn` `padding: 8px 12px`），並補上 `white-space: nowrap` 修正中文文字在窄寬度下被拆成上下兩行顯示的問題。`events.html` 的 view toggle 共用同一份 CSS，樣式自動同步
3. **`.events-link`（app→events FAB）icon 換成 `calendar_today` FILL1**，並將背景改為 `linear-gradient(180deg, rgba(0, 102, 255, 0.4) 0%, #0066FF 100%)` + `backdrop-filter: blur(4px)`（含 hover 狀態）；hover 展開寬度改為由 icon + 文字內容撐開、四周 `padding: 16px`（原本是固定寬度），`.events-label` 的 `max-width` 放寬為 `156px`（避免裁切文字，同時保留可以動畫過渡的固定數值，不能設為 `none`）。events→app 方向的 `.events-link`（gacha 機台圖示）未變動
4. **`.loc-card:hover`／`.loc-card-grid:hover` box-shadow 統一為 `0 8px 24px var(--fill-blue-16)`**（原本 `.loc-card:hover` 用的是另一組寫死的顏色值，現在跟 `.loc-card-grid:hover` 一致）
5. **機台列表／活動拼貼列表卡片整張可點擊展開詳情**：首頁列表卡片（`js/grid.js` `renderGrid()`）跟活動行事曆頁拼貼列表卡片（`js/events.js` `eventListCardHtml()`／`renderCollageList()`）原本都是「卡片本身不能點，只有『詳情』按鈕可以點」，改成整張卡片都可以點擊展開詳情，`.btn-expand` 按鈕保留當作冗餘點擊目標（`stopPropagation()` 避免跟卡片的 click handler 重複觸發同一個動作）；首頁卡片額外排除 `.btn-gmaps`（在 Google Maps 查看）連結，點它仍是正常跳轉，不會被卡片的 click handler 攔截去開詳情彈窗。兩處都新增 `.is-clickable` class 只負責 `cursor: pointer`，視覺樣式（hover 陰影等）沿用既有的 `.loc-card-grid:hover`。詳見下方「拼貼列表卡片沿用首頁 `.loc-card-grid`」章節的說明。動到 `js/grid.js`／`js/events.js`／`style.css`
5. **`.cluster-popup-item .type-badge` 獨立樣式**：icon 尺寸 14px→16px、padding 2px→4px，並新增獨立的 `border-radius: 4px`（跟基礎 `.type-badge` 的 8px radius 分開）
6. **`.collage-card-media` 圓角邏輯（中途改過兩次，最終定案）**：最初補上 `border-radius: 0 0 8px 8px`（左下、右下圓角），後來一度改成不分排數統一四角 8px，最後定案：第二排以後（`.collage-grid-col .collage-card:not(:first-child)`）四角全部 8px，第一排維持跟卡片頂部貼齊的直角，只有第一排最左欄的左上角、最右欄的右上角（`.collage-grid-col:first-child .collage-card:first-child` / `.collage-grid-col:last-child .collage-card:first-child`）補上外側 8px 圓角，呼應整片拼貼牆最外側的圓角觀感；縮圖本身有 `overflow:hidden`，裡面的 `<img>` 會自動被裁成同樣的圓角
7. **修正 `js/events.js` 的 `machineTypeBadgesHtml()` 缺少 icon 的 bug**：比照 `js/grid.js`／`js/map.js`／`js/main.js` 補上抽卡機／相卡機 icon SVG，讓 `events.html` 的機台類型徽章與其他頁面一致
8. **`.card-badge-group` 新增 `flex-wrap: wrap`**：一排放不下時自動換到第二排，避免徽章擠壓或溢出
9. **月曆導航／day-events panel／events-card 等一批視覺細修**：`.events-nav-group`（月曆上/下個月按鈕）補上 hover 效果（灰底圓形＋icon 變藍，比照 `.day-events-close`/`.grid-modal-close`）；`events-month-label` 顯示格式從「2026年9月」改成補零的「yyyy/mm」；`.events-card`（當日活動 drawer 卡片）補齊跟 `.loc-card-grid` 一致的 hover 效果（原本只設 `border-color` 沒設 `border-style`，實際上沒有任何視覺變化）；`.day-events-body` 左右 padding 從 16px 改成 20px，手機版（≤720px）上方 padding 另外改成 8px；`.events-toolbar` 被迫換行到 `.filter-bar` 下一行的斷點從 900px 改成 959px（見下方「`.events-filter-row`」章節）；≤900px 且月曆檢視時 `.filter-scroll` 上方多留 4px；手機版（≤720px）`.day-events-panel` 的 header 改成比照 `.filter-sheet-header`（標題置中、字重降到 500、關閉鈕絕對定位在右側），並拿掉原本 header 頂部的 1px 藍色 border-top。詳見下方「Day events panel／月曆導航／events-card 視覺細修」章節。動到 `events.css`／`js/events.js`
10. **「相關機台」卡片徽章改用 icon、hover 外框、城市 tab 粗細、地址重複縣市修正**：`related-machine-item` 的 type-badge 從文字改成 `.cluster-popup-item` 同款純 icon 徽章、卡片內容排列從直排改橫排（badge 與名稱並排）；`related-machines-list` 補上 `align-items: stretch` 讓同一列卡片高度以最高的為準；hover 外框改用 `inset box-shadow`（蓋在既有 1px border 上）而不是往外擴散的 box-shadow，避免被 `.related-machines-list` 的 `overflow-x: auto`（隱含 `overflow-y: auto`）裁切掉上下兩側；`.events-city-tab.active` 補上 `font-weight: 500`；修掉活動詳情 Modal 地址欄位「縣市＋地址」重複顯示縣市的 bug（例如「臺北市臺北市中正區...」）。詳見下方「「相關機台」卡片徽章樣式與 hover 外框」章節。動到 `events.css`／`js/events.js`
11. **列表 view-btn icon 顯示 bug 修正／卡片 hover 再調整／filter-panel 防止橫向捲動／events 頁小型 icon 補充**：發現第 1 項新增 `grid-icon-outline`/`grid-icon-fill` 雙 SVG 時實際漏掉了 CSS 切換規則（只有地圖 icon 有對應規則），導致列表按鈕的 outline/fill 兩顆 icon 一直同時疊著顯示，跟啟用狀態無關；補上對應三條規則後修復。`.loc-card-grid`／`.loc-card` 的 hover 效果在第 4 項的基礎上經過幾輪調整，最終定案為 `box-shadow: inset 0 0 0 1px var(--fill-blue), 0 8px 24px rgba(0, 102, 255, 0.16)` + `transform: translateY(-2px)`（inset 邊框＋外陰影＋上移動畫）。`.filter-panel`（篩選桌機 dropdown）補上 `overflow-x: hidden`，避免極端情況下可左右滑動。`.collage-list-wrap`（events 拼貼列表真正的捲動容器）補上 `padding-top: 8px`，避免第一排卡片 hover 時的陰影／位移被自己的 `overflow-y: auto` 邊界裁掉。`.events-bar-title` 補上 `font-weight: 500`。`.events-multi-pill`（月曆橫幅／拼貼格狀卡片／拼貼列表卡片「N 地點」pill，三處共用）圖示換成 `map_pin_heart` FILL icon、統一尺寸為 16×16（原本三處尺寸不一致）；`.events-bar-multi-badge`（月曆橫幅角標）原本完全沒有 icon，補上同款 12×12 icon。詳見下方「Icon 系統」與「列表 view-btn icon bug 與其他細部樣式調整（追加）」兩個章節。動到 `style.css`／`events.css`／`js/events.js`
12. **手機點擊 tap-highlight 藍色閃爍修正／拼貼列表 `.events-filter-row` 底部間距獨立化／窄螢幕 logo 改兩行顯示**（依「8 Modal 藍色方塊閃現問題」chat 補上）：
    - 全站沒有設定 `-webkit-tap-highlight-color`，手機瀏覽器（WebKit 預設）點擊有 click 事件的卡片/按鈕到彈窗真正開啟前，會有一瞬間顯示半透明藍色高亮方塊、看起來像 bug；在 `style.css` 全域 `* { margin: 0; padding: 0; box-sizing: border-box; }` reset 規則補上 `-webkit-tap-highlight-color: transparent` 統一關掉
    - `.events-filter-row` 在 ≤900px 原本只有「月曆檢視」（`.events-toolbar` 換行時，見上方第 9 項的斷點調整）有專屬 `margin-bottom` 覆寫（12px），拼貼列表模式一直沒有獨立控制、吃的是基準值 20px；新增 `body:has(#eventsCollageListWrap:not([hidden])) .events-filter-row { margin-bottom: 16px; }`（放在 ≤900px 的 media query 裡），讓拼貼列表可以獨立調整，不影響月曆／拼貼格狀
    - 窄螢幕標題原本（`<412px`）是把副標題「抽卡機在哪」整個隱藏（`.logo h1 span { display: none; }`）只留「KADO！」；改成 `.logo h1` 設 `flex-direction: column` 直排兩行顯示，斷點順手調整為 `<450px`，兩行字級統一為 16px（跟原本主標題同大小，不做主副標題字級差異）
    - 動到 `style.css`／`events.css`

實際 deploy 前記得先確認 `git status` 的所有修改都是預期中的、再 `./push.sh`。

- 網站：https://kadotw.app/
- Repo：https://github.com/romiajoin/KADO
- Google Analytics：`G-1G91M8FLWQ`

---

## 技術架構

- 前端：純 HTML / CSS / JavaScript（ES Modules，見下方「檔案結構」）
- 地圖：Leaflet.js 1.9.4；底圖 v38 起預設 CARTO Positron（可切 OSM／CARTO Voyager／OpenFreeMap，見 v38 段落與 spec.md「地圖底圖」）
- 資料來源：Google Sheet 公開 CSV（`/pub?gid=0&single=true&output=csv`）
- 圖片：Cloudinary（不用 Google Drive，有 CORS 問題）
- 部署：Vercel（push 至 GitHub 後自動部署，約 1 分鐘生效）
- Serverless Function：`api/share.js`（v20 新增，分享連結 OG meta 用，見下方「分享連結 OG Meta」）；專案根目錄需要有 `package.json`（哪怕內容幾乎是空的）Vercel 才會建置 `/api`
- 字體：Chiron GoRound TC（400/500/700）、Space Mono（統計數字）
- 訪客計數：自架 Cloudflare Worker + KV（`visitor-counter.gillsponge-601.workers.dev`，page view 計數；v30 起取代原本的第三方 counterapi.dev，避免依賴的免費服務哪天被停用/改規則）
- PWA：**v31 起功能已移除**（見下方「PWA / 加到主畫面（v21 新增，v31 移除）」）。`manifest.json`／`icons/` 保留但未連結，`sw.js` 只剩自我卸載用途，不再有任何快取邏輯，也不再需要 bump 任何版本號

---

## 檔案結構（2026/07 拆分為 ES Modules）
> 這份清單停在 v37 前後；v44 新增的檔案（`404.html`、`css/event-page.css`、`api/_lib/`、`js/pages/event/`、`js/pages/place/` 等）以 `README.md` 的「檔案結構」為準。

```
app.html             # 首頁進入點（v30.9 起改名自 index.html，見「首頁 /?id= 動態 OG Meta」）
events.html          # 活動行事曆頁（v32 新增，獨立頁面，見「活動行事曆頁」章節）
style.css            # 首頁／行事曆頁共用樣式，留在根目錄
events.css           # 活動行事曆頁專屬樣式
js/
  main.js            # 核心協調：loadFromSheet／setView／applyFilters／回到前景自動刷新／下拉刷新（v31 起，原本在 pwa.js，PWA 移除時搬過來）
  map.js             # 地圖核心：Leaflet／marker／cluster popup／桌面側邊欄／mobile bottom sheet(最大的模組)
  basemap.js         # 地圖底圖切換（v38 新增）：CARTO Positron／Voyager／OSM／OpenFreeMap、地名開關、失敗退回 OSM；由 map.js 的 initMap() 呼叫 addBasemap(map)
  filters.js         # 首頁篩選狀態＋資料（buildFilterOptions），篩選畫面在 search-panel.js
  sort.js             # 首頁排序狀態串接（SORT_OPTIONS／sortState／userCoords），UI 渲染/開合/定位權限已抽到 sort-widget.js
  # v45 新增 search-panel.js、search-suggest.js（js/ui/）、inner-search.js（js/shared/）、兩頁各自的 search.js（js/pages/machines、js/pages/events），見最上方「v45」
  sort-widget.js      # 通用排序元件核心（按鈕／dropdown／bottom sheet／定位權限／GA），首頁 sort.js 與 events.js 各自建立實例共用（v?? 抽出）
  grid.js             # 列表卡片渲染 + 排序邏輯（sortLocations；getEndDate/getEndingBadge/driveUrlToImage/haversineKm 已搬到 utils.js）
  scroll.js           # #topBar（header/toolbar/filter-bar/訪客 banner）mobile 列表模式滑動隱藏/顯示（v26 新增）
  changelog.js        # 更新日誌讀取／渲染／modal-sheet 開關（v27 新增；v37 起彈窗上方多了「關於」區塊，並送 `about_link_click`）
  back-to-top.js      # 「回到頂端」浮動按鈕，首頁列表＋活動頁共用（v37 新增，見最上方 v37）
  utils.js            # 零依賴共用工具：isStandaloneMode／getDeviceType／TW_CITY_ORDER／getEndDate／getEndingBadge／driveUrlToImage／haversineKm（後四項 v32 從 grid.js／main.js／filters.js 搬來，理由是 events.js 也要用，見「活動行事曆頁」章節）
  visitor.js          # 訪客計數（零依賴）
  events.js           # 活動行事曆頁邏輯：月曆／總覽（拼貼格狀・列表）渲染、篩選/排序/搜尋串接、詳情 Modal、分享（v32 新增）
  events-data.js      # 活動資料層：fetch 活動分頁 CSV → 解析成 events.js 用的結構（v32 新增）
  events-header.js    # 行事曆頁專用：抓「最後更新」時間戳寫進 DOM，不 import main.js（v32 新增；v32.1 起同時比較機台/活動兩分頁時間戳，見「最後更新元素」）
  events-scroll.js    # 行事曆頁專用：手機版 #eventsTopBar 滑動隱藏，同時盯 3 種子模式的捲動容器（v32 新增）
api/share.js          # 不受影響,原本就是獨立檔案
api/sheet.js          # Google Sheet 公開 CSV 快取中繼（v36.1 追加，見最上方「載入加速」；前端 fetchSheetCsv() 優先打這支，失敗退回直連）
api/event-share.js    # 活動分享連結 OG meta（v33.1 新增，仿 api/share.js，見「分享（shareEvent()）」章節）
changelog.json        # 更新日誌內容（v27 新增，跟 manifest.json 同層）：date/version/text 三欄，text 可為字串或陣列（同天多筆）
permanent-id.gs       # 分享連結永久ID機制的 Apps Script（v30.4 新增，貼到 Google Sheet 端手動設定，
                       # 不在這個 repo 的 push.sh 流程裡，見「分享連結永久ID機制」）
```

**跨檔案依賴要注意**：這幾個模組之間互相 `import`，部分是循環依賴（例如 `main.js` 跟 `map.js` 互相 import 對方的東西）——這是刻意設計，函式宣告在 ES Modules 裡會在模組載入時就先掛好，不會因為互相 import 而抓不到，但**新增跨檔案呼叫時要留意這個限制**：
- 對方沒有 `export` 你要用的東西 → 模組圖直接連結失敗，全部 `<script type="module">` 拒絕執行（整站空白，不會有明確的畫面錯誤，只會在 console 看到 `does not provide an export named 'xxx'`）
- 共享的可變狀態（例如 `currentFiltered`、`allLocations`）**不能**在別的檔案直接重新賦值（`import` 進來的變數是唯讀的），只能讀取，或呼叫來源檔案提供的 setter（例如 `main.js` 的 `setCurrentFiltered()`）
- 物件內容的修改（例如 `filterState[key] = [...]`）不受這個限制，因為改的是物件屬性、不是重新指定整個變數

**改動前的檢查習慣**：改某個函式之前，先確認它現在在哪個檔案（可以直接 `grep -rn "function 函式名"` 8 個 js 檔案），不要預設還在 `main.js`；如果新增了跨檔案呼叫，記得幫來源檔案的宣告加 `export`，並在呼叫端補上對應的 `import`。

**實際踩過的坑（v28 / v28.1）**：
- **v28**：`main.js` import `filters.js` 時漏了 `FILTER_CONFIG` 跟 `filterState`，導致 `applyFilters()` 每次打字/點篩選就丟 `ReferenceError`——search 跟 filter 兩個功能會「靜默失效」，畫面上不報錯但完全不動作
- **v28**：`sort.js` 原本對 import 進來的 binding（`currentFiltered`）直接重新賦值，違反上面「不能重新賦值、只能呼叫 setter」的規則，丟 `TypeError`，導致排序重排、排序後捲回頂部、map 跟列表同步三件事一起壞掉；改成呼叫 `main.js` 的 `setCurrentFiltered()` 才修好
- **v28.1**：`filters.js` 的 `closeDesktopPanels` 忘了加 `export`，`sort.js` 那邊 `import` 語句寫了卻永遠拿不到這個函式，PC 排序按鈕點擊丟 `ReferenceError` 完全沒反應；這個問題比較隱蔽，因為 mobile 版排序不會走到這個函式，所以只有 PC 端會壞
- 這三個 bug 都是同一種模式：**匯出/匯入沒對齊**，症狀通常是「畫面上不報錯、功能就是不動」——遇到類似情況先檢查 console 有沒有 `does not provide an export named` 或 `is not defined`，比從頭排查邏輯快得多

---

## 部署

```bash
./push.sh "說明改了什麼"
```

換電腦後需重新設定 remote URL：
```bash
git remote set-url origin https://romiajoin:TOKEN@github.com/romiajoin/taiwan-gacha-map.git
```
Token 只顯示一次，外洩需立即到 GitHub Settings 撤銷並重新產生。

---

## 工作方式（重要）

- **改動前先確認**：說明要改什麼、怎麼改，等確認後再動手
- **出錯後不要亂猜**：收到推回訊號要先問清楚，不要自行繼續修改
- **只改指定範圍**：改 A 不要動 B，除非明確說要一起改
- **layout / 動畫 bug 要先看截圖**：光看程式碼很難診斷視覺問題
- **不要用 `sed -i` 處理含 SVG 的區塊**：會破壞 path data，改用 Python 或 str_replace
- **不要自行修改 `sw.js` 的 `CACHE_VERSION`**：改完程式碼後不要順手 bump 版本號，除非明確說要 bump——還沒要 commit/deploy 時 bump 版本號沒有意義

---

## 關鍵技術筆記

- Leaflet popup 內的 click 事件需用 capture mode：`addEventListener('click', handler, true)`
- 卡片展開使用單一 delegated listener 綁在 `#grid`，不要在每張卡片重複綁事件
- Google Sheets CSV 網址格式：`/pub?gid=0&single=true&output=csv`（不是一般分享連結）

### 地圖 Marker 設計（v20 重做）
- 取代原本寫死的 🎰 emoji icon，改用 `L.divIcon` 自訂圓形 marker：抽卡機橘色、相卡機綠色，圖示沿用 type-badge 同一套 SVG path（`MARKER_ICON_SVG`）
- **同座標分組**：`renderMapLocations()` 先依 `${lat},${lng}` 把資料分組，同一組只建立一個 marker，右上角疊加數量角標（`.marker-count`），避免同一商場多台機器完全重疊互相遮蓋
- 混合類型（同座標同時有抽卡機+相卡機）退回用藍色 `var(--fill-blue)`，避免顏色語意打架
- 選中狀態：`.card-marker.selected .marker-pin` 放大＋加深陰影，由 `highlightMarker(loc)` 統一控制
- `.sidebar`（mobile bottom sheet）`z-index` 為 `2000`，故意設得比 Leaflet 內建的 `.leaflet-top`/`.leaflet-bottom`（預設 `z-index: 1000`）高，避免展開時被 zoom/attribution 控制項蓋住

### 單一地點 vs Cluster：兩條完全不同的互動路徑
**單一地點（該座標只有一台機器）**
- 不綁 Leaflet popup，點擊 marker 直接：mobile 開 bottom sheet 顯示詳情（高度依內容決定，見下方「Mobile Map Bottom Sheet」），desktop 在側邊欄顯示完整詳情
- 內容統一由 `buildDetailContentHtml(loc, { compact })` 產生，`compact` 目前兩邊都固定傳 `false`（曾經想拿 `compact:true` 做精簡版摘要卡，後來需求改成「矮高度時一樣是完整內容，只是裁切/縮到內容實際高度」，這個參數留著但暫時沒在用）

**Cluster（同座標多台機器）**
- 不分裝置，一律用浮動 Leaflet popup（`bindClusterPopup()`）顯示清單，清單項目優先顯示 IP（`character`），店名跟大標題重複時隱藏次要文字
- **popup 內容一定要一次組完整字串綁進 `bindPopup()`**，不要先綁空內容、開啟後才用 JS 塞資料——Leaflet 是用 `bindPopup()` 當下的內容去量測 popup 寬度，事後才塞的內容不會被納入計算；如果事後又呼叫 `popup.update()` 想重新量測，反而會把 `_contentNode.innerHTML` 蓋回最初綁定的（空的）字串，把剛塞進去的清單洗掉
- popup 大標題邏輯：店名（`name`）都一樣 → 顯示店名；不一樣 → 退回顯示場地（`venue`）；場地也沒有 → 用地址（`addr`）
- 標題與 close 按鈕包在同一個 `display:flex; align-items:center; justify-content:space-between` 的 row 裡，`.popup-close-btn` 用 inline `position:static` 蓋掉預設的 `position:absolute`，兩者才會真的垂直置中對齊（`position:absolute;top:4px` 只是碰巧接近，不保證對齊）
- 選了清單項目後 popup 保持開著（兩個平台都是），mobile 開 sheet 顯示詳情、desktop 在側邊欄顯示完整詳情

**⚠️ `bindPopup()` 會自動註冊內建 click-to-toggle 監聽器，跟手動 `openPopup()` 會打架**
`Layer.bindPopup()` 第一次呼叫時，Leaflet 會自動幫該 layer 加上一個 `click` 監聽器（行為是「已開啟就關閉、沒開啟就打開」）。如果程式碼自己也在 `marker.on('click', ...)` 裡手動呼叫 `marker.openPopup()`，兩個監聽器會同時觸發：
- 第一次點擊：因為 `bindPopup()` 是在這次點擊事件處理過程中才呼叫的，Leaflet 內部監聽器陣列的長度是在 `fire()` 開始時就鎖定的，這次新加的監聽器「來不及」在本次事件觸發，所以只有手動呼叫的 `openPopup()` 生效，看起來正常
- 之後任何一次重新點擊同一個 marker：兩個監聽器都會觸發，手動呼叫先把 popup 打開，內建的 toggle 監聽器緊接著判斷「已經開啟了」把它關掉——結果是點擊「看起來沒反應」（其實是打開又立刻被關掉）
- **修法**：marker 建立當下就把 `bindPopup()` 綁好（不要等第一次點擊才延遲綁定），拿掉手動 `openPopup()` 呼叫，開合完全交給 Leaflet 內建行為處理

### Cluster Popup 定位補正（v18 沿用至今）
- Leaflet 原生 `autoPan` 在 `max-height` + `overflow-y: auto` 下量不準（CSS 套用前就計算高度），改用 `popupopen` + `requestAnimationFrame` 拿實際 render 後尺寸，再自行 `panBy` 補正——這段邏輯 v20 後只作用在 cluster popup 上（單一地點已經不走 Leaflet popup了）
- `autoPan: false` 於 `bindPopup` options
- 已知未解問題：手機版 cluster popup 打開後，跟下方 bottom sheet 有機率互相遮蓋，marker 位置太靠畫面下緣時要注意；v23 起點聚合 marker 會先把 sheet 收到 `peek`（見下方「Mobile Map Bottom Sheet」）大幅緩解了這個問題，但沒有做「扣掉 sheet 高度計算可視範圍」這種精確排除，極端情況仍可能發生

### 最後更新元素（三處）
> v45 起：`#listLastUpdated` 加回來（`#gridView` 內、`#grid` 上方，≤991px 顯示，位置同活動頁的 `#eventsListLastUpdated`）；v44 曾移除、改顯示頂列的 `#lastUpdated`。獨立頁由伺服器寫入（`api/_lib/last-updated.js`）；活動總覽的 `#eventsListLastUpdated` 不變。以下是之前的內容。
- `#lastUpdated` — PC header（`.header-info`，Space Mono 14px）
- `#listLastUpdated` — Mobile list mode，位於 `#gridView` 內、`#grid` 上方，隨卡片捲動
- `#mapLastUpdated` — Mobile map mode，位於 `.map-scroll-wrapper` 內、`location-list` 上方，隨列表捲動
- 三處由 JS `forEach` 統一更新，內容相同（12px / weight 400 / fill-black / text-align center）
- **v27 修正：24 小時制轉換**——Google Sheet 儲存格原始格式是 12 小時制（例如 `2026/7/14 下午 8:33:00`，AM/PM 跟時數之間可能有空白），新增 `to24Hour()` 轉換函式，順便拿掉秒數；轉換規則：下午且非 12 點 → +12 小時，上午 12 點 → 0 點（午夜），下午 12 點維持 12（正午）；格式跟預期不符就直接回傳原字串，不讓「最後更新」整個消失。這個修正同時緩解了另一個問題：`.report-link`/`.changelog-link` 因 `white-space: nowrap` 不會縮小換行，導致所有 flex-shrink 壓力集中在日期文字上，稍微縮小就整行跳去換行，換行後短的第二行在原本（幾乎沒縮小的）box 寬度裡留下大片空白——縮短顯示文字後大部分螢幕寬度不會再觸發這個問題
- **v32.1 新增：跨分頁比較**——Gill 提出「活動分頁（`events.html` 用，`gid=1540199365`）P 欄也會被更新，希望『最後更新』顯示兩個分頁裡較新的那個時間」。`js/main.js`（`loadFromSheet()`）跟 `js/events-header.js`（`loadLastUpdated()`）都改成：
  - `Promise.all` 同時 fetch 機台分頁（`SHEET_CSV_URL`）跟活動分頁（新增的 `EVENTS_SHEET_CSV_URL`，`gid=1540199365`，跟 `events-data.js` 是同一份 URL，各檔案各自重複定義一份，延續專案既有「各檔案自帶所需常數」慣例）；活動分頁那條 fetch 包 `.catch(() => null)`，失敗不影響機台清單／機台頁本身載入
  - 新增 `parseUpdateDate(raw)`：把 `to24Hour()` 用的同一種原始格式（`yyyy/M/d 上午|下午h:mm(:ss)?`）解析成真正的 `Date` 物件，供兩欄時間比大小（字串比較在月/日沒有補零時不可靠，例如 `"2026/7/9"` 字串會排在 `"2026/7/14"` 後面，必須轉成 `Date` 才能正確比較）
  - 比較邏輯：兩欄都能解析成 `Date` 時，活動分頁較新才切換顯示活動分頁那欄；機台分頁解析失敗（格式跑掉）但活動分頁能解析，才 fallback 用活動分頁；其餘情況（含兩者都解析失敗）一律沿用機台分頁 R 欄原始字串——維持 v32.1 之前的行為，不讓活動分頁的格式問題波及機台頁「最後更新」的既有可靠性
  - 活動分頁 P 欄（0-based index 15）目前只拿來比較時間，不解析成 `events-data.js` 那套完整活動資料結構，機台頁沒有理由拖進那條 chain
  - `CACHE_VERSION` 機制已在 v31 整個作廢（見「Service Worker 快取版本管理」v31 條目），這次改動不用 bump 任何東西
- **v35.2 修正：`to24Hour()`／`parseUpdateDate()` 跟上面這段「兩欄比較、組出顯示文字」的邏輯搬進 `utils.js`（新增 `buildLastUpdatedText(machineRaw, eventsRaw)`）**——這兩個函式原本是 `js/main.js`／`js/events-header.js` 各自複製一份逐字元相同的內容（`events-header.js` 不 import `main.js` 的理由見「為什麼是獨立頁面、獨立一批模組」，但這兩個函式本身零依賴、不摸 DOM，不受那個限制），改成兩邊都 import `utils.js` 這一份，之後要調整轉換格式或比較規則只要改一處。詳見「共用工具搬遷到 utils.js」章節

### Mobile Map Bottom Sheet（v20 重寫，v23 再次大改：改成內容驅動的共用三檔系統）
- Sidebar 從「固定顯示全部地點清單」改為 **marker 驅動**：`sheetLevel` 狀態機為 `'peek' | 'mid' | 'full' | 'content'`，`sheetLoc` 記錄目前顯示的那一筆（null 代表顯示列表）
- **三檔高度由列表跟詳情共用**（v23 改動核心，取代原本各自獨立的 `default`/`summary`/`full`）：
  - `peek`：裝置高 `0.12`（`SHEET_PEEK_RATIO`），只露出拉桿 + 卡片頂端一小截
  - `mid`：裝置高 `0.32`（`SHEET_MID_RATIO`）
  - `full`：動態計算，抓 `#filterBar` 的 `getBoundingClientRect().bottom + 8` 當上限，`window.innerHeight - 上限`，確保不會蓋住搜尋框/篩選器
- **預設狀態（`sheetLoc` 為 null）**：顯示可捲動的地點卡片列表（`buildSidebarListCardHtml` + `bindSidebarListCardEvents`，跟桌機、grid 共用同一套卡片渲染），取代 v20 版的提示文字
  - **v35.2 新增：卡片清單依寬度自動算欄數**（`.location-list.card-grid`，見「Desktop 地圖側邊欄」章節同一條筆記）；渲染詳情內容時移除 `card-grid`，避免 `buildDetailContentHtml()` 的多個 top-level 區塊被 grid 拆欄
  - **v35.2 新增：詳情內容的關閉鈕改為 sticky 固定**——原本跟 badge 列包在同一個 flex row 裡，整段都是 `#locationList` 捲動內容的一部分，內容長時關閉鈕會被捲出視野；改成 badge 列（`.detail-badge-row`）維持原本跟著內容捲動，關閉鈕包一層 `.detail-close-btn-wrap`（`position:sticky; top:0; height:0;`，`height:0` 不佔版面、不把 badge 往下推），按鈕本身用 `.popup-close-btn.detail-close-btn`（`position:absolute; top:0; right:16px`，兩個 class 疊加蓋過基礎 `.popup-close-btn` 的 `top:4px;right:4px`）相對 wrapper 定位到右上角；外觀不加圓底/陰影，比照 `.grid-modal-close` 的純圖示樣式
- **詳情內容依實際高度決定 sheet 高度**（`applyMobileDetailHeight(opts)`）：內容渲染後用雙層 `requestAnimationFrame` 量測 `#locationList.scrollHeight`（確保排版真的完成才量，同步量測拿到的數字不可靠），若量出的 `contentH + handleH < mid` 就縮到內容實際高度（`sheetLevel = 'content'`），撐得滿或更高就開在 `mid`（`sheetLevel = 'mid'`）；`contentH` 會用 `Math.max(..., peek 高度)` 設下限，避免量測異常時 sheet 塌到 0 或小到連拉桿都碰不到
- **`preferFull` 選項**（v24 新增）：`opts.preferFull = true` 時，若內容量落在 `mid`（需要使用者自己拖才能看完），改為貼合實際內容高度展開（不是撐死到 `full` 的固定高度，下面不會空白）；只有內容真的長到超過 `full` 的上限才封頂在 `full`（此時本來就得靠內部捲動看完）。v28 之前只有「從分享連結進來的地圖模式」這條路徑傳 `preferFull: true`，手動拖曳到 `full` 走的是另一條路徑、一律套固定高度，內容短時下方留白；v28 修正 `applySheetLevel()` 拖到 `'full'` 時也重用 `measureSheetContentHeight()`/`fitDetailToTarget()`（從原本的邏輯抽出來的共用函式），兩條路徑統一套用內容高度計算
- **拖曳上限依內容而定**：`sheetLevelsStack()` 單純回傳 `sheetLoc` 有值時的 `sheetDragLevels`（沒有值、顯示列表時固定回傳 `['peek','mid','full']`）；`sheetDragLevels` 由 `applyMobileDetailHeight()` 依內容高度指派——內容 `< mid` 為 `['peek','content']`，其餘情況為 `['peek','mid','full']`（`preferFull` 分支例外，見上方說明，會依 `fitDetailToTarget` 判斷結果動態指派其中一種）；`initBottomSheet()` 的 touchmove 上限固定拿 `levels[levels.length-1]`，不是寫死 `full`——短內容詳情這樣才不會被拖到貼齊 header、底下留一大片空白
- **層級記憶**（`sheetReturnLevel`）：從列表點卡片進入詳情時記住當下層級（`fromListLevel`），關閉時回到這一層；從 marker/cluster popup 進入詳情不會設定/清除這個記憶——這樣即使先從列表進入，之後又在 popup 裡切換到其他機台/其他聚合點，關閉時仍會回到最一開始的列表層級。真正會清掉這個記憶、回到 `peek` 的入口只有：直接從 marker/popup 開始（沒有列表歷史）、點地圖空白處、篩選/搜尋條件改變
- `closeDetailPanel(forcePeek)`：新增 `forcePeek` 參數，篩選/搜尋改變時傳 `true`，無條件回 `peek`；X 按鈕、原生 popup 關閉則不傳，走 `sheetReturnLevel || 'peek'` 的一般邏輯
- 點聚合 marker：sheet 收到 `peek` 顯示列表，讓地圖空間空出來給 popup（`sheetLoc` 清空但**不清 `sheetReturnLevel`**，因為這只是暫時收合去露出選單，不算真正關閉）；popup 開合仍完全交給 Leaflet 原生 click-toggle，這裡只負責收合 sheet
- 點地圖空白處（v23 新增，原本僅桌機支援）：`sheetLoc` 或有 popup 開著時才觸發收合，單純瀏覽列表時點空白處不會打斷使用者手動拉開的高度
- 關閉詳情、回到列表時，捲動到**最後選中**那張卡片的位置（`lastSelectedLocId`，`scrollIntoView({block:'start'})`，對齊頂部）；這個變數每次選中都會更新，所以在 popup 裡切換過機台，最後捲到的是最後看的那一台，不是最初點的那一台。v23 中途試過「精確還原點擊當下的 scrollTop」，發現這只是還原了「巧合而已，跟卡片是否顯眼無關」的舊畫面，改回捲到卡片頂部才是真正要的行為
- **搜尋自動展開**：`applyFilters()` 記住篩選/搜尋前的層級（`priorLevel`），若原本是 `peek` 且結果 > 0 筆就展開到 `mid`，原本已經是 `mid`/`full` 則維持不動；另外追蹤搜尋關鍵字「從無到有／從有到無」的轉折（`prevSearchKw`/`sheetLevelBeforeSearch`），清空搜尋時還原成**搜尋開始前**的層級，不是搜尋期間自動展開後的層級（兩者在清空當下可能是同一個值，會混淆判斷，所以要分開追蹤）
- Cluster marker 不走 sheet：不分裝置一律用浮動 Leaflet popup，見上方「單一地點 vs Cluster」段落
- `renderMapLocations()` 資料重新渲染（篩選條件改變）時，開頭就呼叫 `closeDetailPanel(true)`，避免內容跟新資料對不上；篩選結果為 0 筆時改顯示「找不到符合的地點 இдஇ」
- Mobile 地圖模式的搜尋框/篩選器跟列表模式共用 `.toolbar`
- `map.invalidateSize()` 統一在高度變動的各個函式尾端呼叫（delay 320ms 等 transition 結束）
- Grid view 時側邊欄整個隱藏（`body:not(.map-view) .sidebar { display: none }`）
- `initBottomSheet()` 仍有防重複初始化（`handle.dataset.sheetInit`）
- CSS 上 `.sidebar` 的 class 層級曾殘留一條 `height: 98px` 死規則（跟緊接在旁邊「高度改由 JS 動態計算」的註解互相矛盾），v23 清掉

### Desktop 地圖側邊欄（v20 新增，v23 預設內容改為真實列表）
- 固定寬 400px 常駐面板；**預設內容改為可捲動的地點卡片列表**（v23，取代原本的 `.sidebar-placeholder` 提示文字），跟手機版、grid 共用同一套卡片渲染（`buildSidebarListCardHtml`/`bindSidebarListCardEvents`）——側邊欄本身一直都在，只是內容在「列表」跟「完整詳情」之間切換
- 點單一地點 marker、側欄列表卡片，或 cluster marker 的浮動 popup 清單項目 → 側邊欄顯示完整詳情，popup 不會關閉
- **v35.2 新增：`.location-list` 卡片清單改依寬度自動算欄數**（`display:grid; grid-template-columns: repeat(auto-fill, minmax(330px, 1fr));`），桌機固定 400px 寬其實還是只會排出 1 欄，手機 bottom sheet 橫向夠寬時才會變多欄；因為 `#locationList` 卡片清單跟機台詳情共用同一個容器，grid 規則收進 `.card-grid` 修飾 class，只在渲染卡片清單時加上、渲染詳情時移除，避免詳情內容（`buildDetailContentHtml()` 產出的好幾個 top-level 區塊）被一起拆欄。詳見「Mobile Map Bottom Sheet」章節同一條 v35.2 筆記
- **v35.2 新增：詳情面板關閉鈕改為 sticky 固定**，不隨內容捲動——見下方「Mobile Map Bottom Sheet」章節同一條 v35.2 筆記（桌機／手機共用同一份 `buildDetailContentHtml()`，改動對兩邊同時生效）
- 收回：點側邊欄 X，或點地圖空白處（`map.on('click', ...)`，marker 點擊不會冒泡上去，不會誤觸發）→ 換回列表，並捲動到最後選中那張卡片的位置（對齊頂部）
- 點了不同的單一地點 marker 之後又點回前一個，如果中間發生過「popup 已開啟但沒有明確關閉」的情況（例如先點 cluster 再點單一地點），要記得在單一地點分支呼叫 `map.closePopup()`，不然殘留的 cluster popup 會卡在「已開啟」狀態，導致之後點回那個 cluster marker 沒反應（見上方 bindPopup 那段的根本原因，這裡是同一個問題的另一種觸發路徑，多一層防呆）

### 篩選系統（Filter Bar，v19 重構）
- 三個維度：機台類型（固定 `FILTER_CONFIG.fixedOptions`）、縣市（固定 `TW_CITY_ORDER` 22 縣市，不受資料是否存在影響，沒資料的縣市選了就是 0 筆）、作品（原稱「IP」，v33.2 起顯示文字改為「作品」，`key` 沿用 `ip`、GA `filter_type` 等既有分析參數值不變，動態從資料 `new Set()` 去重取得）
- `filterState = { type: [], city: [], ip: [] }`，每個維度都是多選陣列，`applyFilters()` 用「每個維度都符合（陣列為空視為不限制）」做 AND，維度內部是 OR
- **桌面版**：pill 點擊展開錨定 popover（`.filter-panel`，`position: absolute`），選項即時套用、不需確認按鈕
- **手機版**：改用共用的 bottom sheet（`#filterSheet`），依 `data-key` 動態填入對應類別的選項，不是每個類別各自一個 sheet DOM
- 清除篩選：v22 起改為單一 pill 各自清除——選取後 pill 右側 icon 從 chevron 換成清除（X）icon，`clearFilterKey(key)` 只清除該類別，不再有全域「清除篩選」按鈕/`clearAllFilters()`

**⚠️ flex-wrap 容器量不出「換行後的實際寬度」**
`width: fit-content` 或 `width: max-content` 搭配 `flex-wrap: wrap` 時，瀏覽器算「內容自然寬度」是**假裝不換行**去加總所有子元素寬度的（CSS 規格如此，不是 bug），結果通常遠超過 `max-width`，導致容器永遠卡滿上限，看不出換行後實際只用到多少寬度。無法只用 CSS 解決，做法是量測後用 JS 手動設定 `width`：
```js
// 換行後用 offsetTop 分組成一列一列，取最寬那一列的實際寬度
function fitOptionsWidth(container) {
  container.style.width = '';
  const rows = new Map();
  Array.from(container.children).forEach(item => {
    const top = item.offsetTop;
    (rows.get(top) || rows.set(top, []).get(top)).push(item);
  });
  let maxRowWidth = 0;
  rows.forEach(rowItems => {
    const left = Math.min(...rowItems.map(i => i.offsetLeft));
    const right = Math.max(...rowItems.map(i => i.offsetLeft + i.offsetWidth));
    maxRowWidth = Math.max(maxRowWidth, right - left);
  });
  if (maxRowWidth > 0) container.style.width = Math.ceil(maxRowWidth) + 'px';
}
```
量測時機也要注意：目標元素必須是**已經 `display: block`（看得見）** 才量得到正確的 `offsetTop`/`offsetWidth`，量 `display: none` 的元素全部都是 0。桌面面板預設隱藏，量測前要先暫時強制 `display: block`、量完再切回去（見 `fitPanelWidth()`）；手機 sheet 則是先加上 `.show` class 讓它顯示、才呼叫量測函式，順序顛倒就會量到 0。

**面板/sheet 疊層順序（v22 修正）**：手機版篩選/排序 sheet 原本 `z-index` 是 1100/1101，v20 把 mobile `.sidebar` 的 `z-index` 從 1000 提高到 2000（為了蓋過 Leaflet 內建控制項）之後，沒有同步調整篩選 sheet，導致地圖模式下打開篩選/排序會被 sidebar 蓋住——這個問題留在 code 裡整整兩個版本才發現。v22 把 `.filter-sheet-overlay`/`.filter-sheet`（篩選跟排序共用這組 class）的 `z-index` 提高到 2200/2201，蓋過 sidebar 也蓋過 A2HS banner（2100），確認排序/篩選是使用者當下主動觸發的 modal 互動，理論上該蓋過被動顯示的 banner。之後再新增任何 fixed 定位、疊在畫面上的 UI，記得先看這個檔案裡目前所有 `z-index` 的值，不要重複踩到同一個坑。

**作品排序提示文字（v20，原稱「IP 排序提示文字」，v33.2 隨標籤更名同步改稱）**：作品選項用 `localeCompare(a, b, 'zh-Hant')` 排序，實測對中英數混合資料的結果是「數字開頭 → 中文依首字筆畫遞增 → 英文開頭殿後」（不是隨機或照輸入順序，只是肉眼不容易看出規律）。與其重新設計排序邏輯或加搜尋框（评估過覺得現階段太早），改成在作品篩選面板上方加一句提示文字說明排序規則：「依「數字 → 筆畫 → 英文」排序，可滑動尋找」。桌面版 popover（`.filter-panel`）跟手機版 bottom sheet（`#filterSheet`，透過 `#filterSheetHint`）是兩套獨立 DOM，這句提示要兩邊各自補一次，不會共用。

### 排序系統（Sort，v22 新增，v35.1 拿掉 end_date_desc、新增 start_date_asc）
- 位於篩選 pill 列右側（`margin-left: 4px`，疊加 `.filter-bar` 原有的 `gap: 12px` 湊出 16px 間距），純文字＋chevron 樣式，跟 pill 外觀刻意做出區隔——排序永遠單選、沒有清除的概念，跟篩選的多選/可清除是不同的心智模型，用同一種 pill 樣式容易誤導使用者以為排序也能疊加
- `SORT_OPTIONS`（v35.1 起共四個選項）：`end_date_asc`（default）、`start_date_asc`、`distance_asc`、`distance_desc`；桌面版 `#sortPanel` dropdown、手機版共用 `.filter-sheet` 這組 bottom sheet DOM（跟篩選共用同一套元件與 class，`#sortSheetOverlay`/`#sortSheet`），兩者互斥——開排序會收篩選，開篩選會收排序，`toggleDesktopSortPanel()`/`toggleDesktopPanel()` 跟 `openMobileSortSheet()`/`openMobileFilterSheet()` 互相呼叫對方的 close function（**v30.2 曾新增 `end_date_desc`「結束日：遠到近」，v35.1 移除**，見下方 v35.1 條目）
- `sortLocations(arr)`：
  - `end_date_asc`：沿用 `limited` 欄位（`"2026/07/01～2026/07/20"` 格式，取「～」後半段當結束日，`getEndDate()`）比較——舊版曾經用 `getEnd()` 回傳固定 `9999/12/31` 當佔位值，這個寫法「近到遠」時剛好把無期限排最後，但如果曾經想加「遠到近」方向，同一個佔位值會讓無期限機台變成排最前面，邏輯是巧合對、不是設計對，v22 改成明確判斷 `null` 才是對的做法。**v35.1 起改成三組固定優先權**（不再只有「有/無期限」兩種狀態）：① 進行中（結束日 ≥ 今天）→ 依結束日離今天的天數差排，越快到排越前面；② 常態機（無 `limited`）→ 排在①之後，彼此用作品名稱（`character` 欄位，篩選面板上顯示為「作品」，v33.2 前稱「IP」）`localeCompare('zh-Hant')` 排序（跟篩選作品選項同一套規則）；③ 已過期未下架（有 `limited` 但結束日 < 今天）→ 排最後，優先權比常態機還低，組內一樣依離今天的天數差排（結束日越接近今天排越前面），理由是這種資料本身該更新卻還沒更新，不該讓它排到常態機前面誤導使用者。①③ 兩組實際上是同一條算式（`Math.abs(結束日 - 今天)` 由小到大），因為①全部是未來/今天、③全部是過去，天數差絕對值天然對應到各自語意上的「越接近今天排越前面」，不用分別寫兩套比較邏輯
  - `start_date_asc`（v35.1 新增）：新增 `getStartDate()`（`utils.js`，取「～」前半段當開始日，結構對稱 `getEndDate()`）。同樣分三組固定優先權：① 已開始（有 `limited` 且開始日 ≤ 今天）→ 依開始日新到舊排（越晚開始、離今天越近的排越前面，等於「最新上架」）；② 尚未開始（有 `limited` 但開始日 > 今天）→ 排在①之後，組內依開始日由近到遠排（越快開始的排越前面，等於「即將登場」）——**不能**併進①一起用同一條算式，跟結束日排序的①③不同，這裡①②兩組「離今天越近」的日期方向剛好相反（①是越近的過去、②是越近的未來），硬套同一條 `Math.abs()` 算式雖然數字上算得出來，但①②混在一起排的話會讓「已經開始很久」跟「還沒開始」的機台互相穿插，語意不對，所以先分組固定優先權、組內才各自用對應方向排；③ 常態機（無 `limited`）→ 排最後，用作品名稱排（跟結束日排序同一套慣例）
  - **設計上的取捨**：這個排序刻意沒有對應的「遠到近」方向（v35.1 移除的 `end_date_desc` 就是「結束日：遠到近」，`start_date_asc` 從頭就沒做「遠到近」）——「結束日最遠」「開始日最舊」這種排序沒有明確的使用情境（不像「快結束了」會讓人想趕快去、「最新上架」會讓人想去看新的），且 `end_date_desc` 上線後才發現「結束日遠到近，可能根本還沒開始」這種資料本身就會讓排序結果顯得矛盾（一個還看不到的機台被排到最前面），與其做兩個方向再各自修邏輯漏洞，不如只留一個有明確使用情境、邏輯乾淨的方向
  - `distance_asc`/`distance_desc`：Haversine 公式算直線距離（台灣範圍不需要更複雜的橢球模型），需要 `userCoords`（使用者座標）才能排，沒有座標時直接回傳原陣列不排序（防呆，理論上選這個選項前一定已經觸發過定位流程）
- **定位權限流程**：`requestUserLocation()` 包一層 Promise 呼叫 `navigator.geolocation.getCurrentPosition()`，`enableHighAccuracy: false`（找機台這種場景不需要，換取更快定位）、`maximumAge: 300000`（5 分鐘內快取位置可重用）；已知拒絕過的狀態存 `localStorage`（key: `geo_permission_denied`），下次點擊直接跳過 API 呼叫（因為 iOS Safari 拒絕過就不會再跳權限視窗，重複呼叫也沒用）
- **提示文案拆四種**（`GEO_ERROR_MESSAGES`），對應 `err.status`：已知拒絕過（本地判斷，不呼叫 API）／`denied`（本次拒絕）／`timeout`（逾時）／`unavailable`（裝置不支援或瀏覽器不支援 geolocation）——刻意不合併成一句「請確認定位權限」，因為逾時跟裝置不支援跟權限完全無關，合併文案會誤導使用者去翻手機設定
- 提示文字（`showSortHint()`）顯示位置：桌面 `#sortPanelHint`（dropdown 內、選項上方）、手機 `#sortSheetHint`（bottom sheet 內、選項上方），選單保持開啟不會自動收合，讓使用者看得到提示

### 裝置類型判斷：排版 vs 分析用途要分開
- `isMobileFilterLayout()`：`matchMedia('(max-width: 900px)')`（v33.4 起從 768px 改為 900px），純粹決定「篩選要顯示 dropdown 還是 bottom sheet」，跟裝置無關，縮小桌面視窗也會觸發 mobile 排版（這是刻意的，排版本來就該跟著視窗寬度走）
- `isMobileMapLayout()`：`matchMedia('(max-width: 900px)')`，決定地圖模式要顯示桌機常駐側欄還是手機 bottom sheet；v23 起跟 `isMobileFilterLayout()` 統一使用同一個斷點（原本地圖是 640px、篩選是 768px 兩組不同斷點，各自獨立判斷，v23 合併成一組，同時刪除所有 640px 相關的 CSS media query；v33.4 起這個共用斷點從 768px 改為 900px）
- `getDeviceType()`：`matchMedia('(pointer: coarse)')`，判斷輸入裝置是否為觸控；v24 起同時結合 `isStandaloneMode()` 判斷是否為已安裝的 PWA，回傳四種值：`mobile`/`mobile_pwa`/`desktop`/`desktop_pwa`，給 GA 事件的 `device` 參數用。用寬度判斷裝置類型在分析上不準（縮小桌面視窗會被誤記為 mobile），所以 GA 相關的 `device` 一律用這個，不要沿用 `isMobileFilterLayout()`/`isMobileMapLayout()`（**v31 起**：PWA 功能移除後不再主動導引安裝，新造訪理論上不會再產生 `mobile_pwa`/`desktop_pwa`，這兩個值只會在尚未被 `sw.js` 自我卸載清乾淨的舊安裝使用者身上短暫出現，函式本身沒有刪除，不影響既有邏輯）
- `isStandaloneMode()`（v24 新增）：`matchMedia('(display-mode: standalone)').matches || navigator.standalone === true`，是唯一的 standalone 判斷來源，`getDeviceType()` 呼叫這一個（v31 起 A2HS banner 的 `isStandalone()`／`pwa_launch_mode` 事件已隨 `js/pwa.js` 一起移除，不要再找這兩個）


- `#searchInput`（`.search-box-desktop`）：桌機列表模式，mobile 隱藏（`display: none`）
- `#searchInputMobile`（`.search-box-mobile`）：手機列表模式，`font-size: 16px` 防 iOS zoom，desktop 隱藏；**v20 起地圖模式也共用這一個**（原本 `body.map-view .toolbar {display:none}` 這條隱藏規則拿掉了）
- ~~`#mapSearchInput`~~：v20 已移除，連同 `#clearMapSearch`、`#mobileCountBadge` 一起刪掉，不要再找這幾個 id
- 兩個 input（`#searchInput`、`#searchInputMobile`）互相同步 value；`applyFilters()` 讀 `#searchInput` 的值
- 對應清除按鈕：`#clearSearch`、`#clearSearchMobile`，clear 時兩個 input 與按鈕一起清除

### Google Sheet 欄位（v30.4 大改：欄位重新排序 + 新增永久ID）
- A–R 共 18 欄：`id, type, name, limited, venue, city, addr, lat, lng, character, edition, perDraw, image, note, hours, shareImage, permId, lastUpdated`
- **跟舊版排序差異很大**，`limited`（期間限定）從原本 K 移到 D、`image`/`note`/`hours` 順序也重排過，改動 `parseCSVRow` 之後的欄位對照時務必逐一核對，不要憑舊版記憶推算
- `permId`（Q 欄，v30.4 新增）：**分享連結真正比對的依據**，取代原本用 A 欄流水號當識別碼的做法；新增資料時由 Apps Script（`permanent-id.gs`，見下方「分享連結永久ID機制」）自動產生，格式 `yyyyMMdd-HHmmss-列號`，一旦產生絕對不能手動修改或在該列刪除後重複使用給別的機台
- `lastUpdated` 讀取位置：`firstRow[17]`（R 欄，只有第一列——標題列下方那一列——會填這格）
- A 欄 `id` 現在**只是給管理者排序/整理用的流水號**，可以自由重新編號，不再是分享連結的依據；`main.js`/`map.js` 少數地方仍用它做 GA `machine_id`、DOM `data-machine-id`／marker 對照表的 key（跟分享連結無關，這些用途不受重新編號影響，因為只在單次頁面 session 內部使用，不需要跨時間穩定）

### 分享連結永久ID機制（v30.4 新增）
**問題根源**：早期分享連結（`?id=<A欄流水號>`）拿 A 欄當識別碼。A 欄同時也是管理者排序/整理用的欄位，只要活動下架被刪除、之後新增資料時剛好填到同一個編號，舊分享連結就會**沒有任何警告地**顯示成另一台機台的內容——`main.js`/`share.js` 的比對邏輯本身沒有 bug，單純是 A 欄的值不保證跨時間穩定對應同一台機台。

**解法**：新增 Q 欄 `permId`，這欄的值一旦產生就絕對不能改、不能在該列被刪除後拿去用在別的地方，跟 A 欄的排序用途完全脫鉤。

**實作**：
- `permanent-id.gs`（Google Apps Script，**不在這個 repo 的 `push.sh` 流程裡**，需要另外貼到 Google Sheet 的「擴充功能 → Apps Script」手動設定，設定步驟見檔案內註解）：
  - `onSheetEdit(e)`（installable trigger，`setupTrigger()` 建立）：偵測到有資料但 `permId` 欄還是空的列，自動補上 `yyyyMMdd-HHmmss-列號`格式的值；貼上多列資料時 `e.range` 涵蓋整個範圍，用迴圈逐列檢查，不會漏掉批次貼上的狀況
  - `backfillExistingRows()`：一次性函式，幫現有資料補齊 `permId`（新機制上線時要先手動執行一次）
  - 列號當保險尾綴：避免同一批次處理多列時，時間戳記秒級解析度剛好撞在同一秒
- **分享連結產生**（`shareLocation(permId, machineId, source)`，`main.js`）：URL 帶 `permId`；GA `machine_id` 仍用 A 欄的 `machineId`（維持跟 `card_click`/`trackGmapsClick` 等其他事件的 `machine_id` 格式一致，方便在 GA4 後台串同一台機台的完整互動路徑，不要因為這次改動讓它跟著切成永久ID格式）
- **分享連結解析（`main.js`，`?id=` 載入時）**：三段式判斷，**只有永久ID精準比對成功才自動開啟該機台詳情**：
  1. `exactTarget = allLocations.find(l => l.permId === urlId)` 命中 → 正常開啟（`openGridModal`/`openDesktopSidebar`/`openMobileSheetSummary`），送 `share_link_opened`
  2. 精準比對失敗，退回 `legacyTarget = allLocations.find(l => l.id === urlId)`（相容修正上線前產生的舊格式連結）命中 → **刻意不開啟任何內容**，安靜地正常顯示首頁，送 `share_link_legacy_fallback`——因為 A 欄的值可能事後被重新指派給別的機台，fallback 找到的那一列不保證是原本分享的那一台，寧可安靜地不顯示，也不要冒著顯示錯誤機台內容的風險
  3. 兩者都找不到 → 顯示「已下架」toast，送 `share_link_target_missing`
- **`api/share.js`（社群平台預覽圖）**：邏輯較寬鬆，**保留 A 欄 fallback 且會直接採用其結果**（永久ID優先比對，找不到才退回比對 A 欄，比對到就回傳對應的分享圖，不像 `main.js` 那樣刻意安靜處理）——這是刻意的不對稱設計：預覽縮圖顯示成別的機台的代價（使用者點進去之前，只是看到一張可能不準的縮圖）遠比「點進去後被誤導看到一個看似正常、其實是別台機台的完整詳情」小很多，而且使用者點進去後 `main.js` 那邊的三段式判斷會擋住錯誤內容的顯示，最壞情況只是連結「沒有生效」，不會誤導
- 這個機制**只保護修正上線後產生的新連結**；上線前已經流出去的舊連結，只能靠 fallback 機制盡量還原（機台還在且 A 欄沒被重新指派時能正常運作），沒辦法完全消除「A 欄被重新指派後舊連結失效」的風險

### 分享單一地點（v20 大改：新增動態 OG Meta；v30.4 改用永久ID）
- 分享出去的網址從 `?id=<id>` 改成 `/api/share?id=<id>`（一支 Vercel Serverless Function，見下方「分享連結 OG Meta」）；**v30.4 起 `<id>` 是 `permId`（永久ID），不是 A 欄流水號**，詳見上方「分享連結永久ID機制」
- v24 起：在地圖模式分享時，`shareLocation()` 額外帶上 `&view=map`；`api/share.js` 白名單轉發 `view=map`（其他 query 參數一律丟棄）；頁面載入後若偵測到 `?id=` + `view=map`，切換到地圖模式並直接展開該機台詳情（desktop: `openDesktopSidebar`，mobile: `openMobileSheetSummary({ preferFull: true })`），不走原本的 `openGridModal()`
- **`?id=` 只在初次載入時處理一次**（`!silent` guard）：背景刷新/下拉刷新重複呼叫 `loadFromSheet()` 不會重跑這段邏輯，避免使用者關閉詳情後背景刷新又把它彈回來
- 找不到對應機台（永久ID跟 A 欄流水號都比對不到，代表真的整列被刪除下架）時顯示 toast「這台機台的資訊已經下架囉」，並送出 `share_link_target_missing` GA 事件；只比對到 A 欄流水號（舊格式連結，機台可能還在但不確定是不是原本那一台）則安靜不顯示，送 `share_link_legacy_fallback`
- `showToast(msg)`：fixed 定位，bottom 80px，2 秒後自動消失

### 搜尋結果網址即時同步（v30.8 新增）
**不是一個「分享按鈕」，是網址列本身就是分享連結**：使用者搜尋或套用篩選時，網址列會即時同步更新（`history.replaceState`，不新增瀏覽紀錄、不觸發真正的頁面跳轉），複製網址列貼給別人，對方點開就會看到同樣的搜尋結果，不需要額外點擊任何東西產生連結。

**跟單一機台分享連結（見上方「分享連結永久ID機制」）是兩種獨立的分享類型，互斥**：`?id=` 存在時一律走單一機台那條路徑，完全不看 `q`/`type`/`city`/`ip` 這幾個參數；`?id=` 不存在時才檢查後面這組。

**URL 參數設計**：不新增 serverless function，直接用 query string 表達當下的搜尋 + 篩選狀態，指向網站本身（不像單一機台分享要繞過 `api/share.js` 換 OG 圖，因為搜尋結果沒有「這一筆專屬圖片」可換，用網站預設的 OG 圖即可）：
- `q`：搜尋關鍵字（`#searchInput` 的 value，原文不特別編碼，交給 `URLSearchParams` 處理）
- `type`／`city`／`ip`：對應 `FILTER_CONFIG` 三個維度目前選中的值，多選用逗號分隔（例如 `city=臺北市,新北市`），key 名稱直接沿用 `FILTER_CONFIG[].key`，不用額外對照表，之後篩選維度增減也不用同步改這裡
- `view`：沿用單一機台分享連結已經在用的同一個參數，`map` 代表分享當下是地圖模式，對方點開後會 `setView('map')`

**同步網址**（`syncSearchUrl()`，`js/main.js`）：只從 `applyFilters()` 呼叫，沒有任何關鍵字／篩選條件時網址會乾淨地回到 `pathname`（不留空的 `?`）。**刻意不放進 `setView()`**：`setView()` 在頁面初始化時（`setView('grid')` 早於 `loadFromSheet()` 解析網址參數）跟單一機台分享連結落地時（`?id=` 分支會呼叫 `setView('map')`，但不會呼叫 `applyFilters()`）都會被呼叫到，如果在 `setView()` 裡同步網址，會在網址列的 `?id=` 或原始查詢字串還沒被讀取前、或單一機台深連結落地後，就把它洗掉。`applyFilters()` 只在使用者真的搜尋/篩選，或還原搜尋分享連結時才會被呼叫，時機才安全。**刻意不帶排序狀態**：距離排序（`distance_asc`/`distance_desc`）依賴分享者當下的定位座標，帶到連結裡對方點開套用分享者的座標沒有意義；結束日排序理論上可以帶，但目前先不做，維持跟排序無關的單純度。

**還原連結**（`loadFromSheet()` 的 `?id=` 判斷 `else` 分支，`js/main.js`）：讀到 `q`/`type`/`city`/`ip` 任一參數就代表是搜尋結果連結，寫回兩個搜尋框 value、直接對 `filterState[cfg.key]` 賦值（`filterState` 物件屬性可以直接改，見上方「跨檔案依賴要注意」），呼叫 `renderFilterBar()` 重新畫 pill 選中狀態，再呼叫 `applyFilters()` 套用（這次呼叫會連帶觸發 `syncSearchUrl()`，把網址正規化成跟還原後狀態一致，屬於良性的冪等行為）。跟 `?id=` 判斷共用同一個 `!silent` guard，只在真正的初次載入處理一次。

**GA4 事件**：`search_url_restored`（帶著搜尋/篩選參數的網址被打開、狀態被還原的那一刻；`has_keyword`, `has_filter`, `view`(map/grid), `device`）；全新事件，尚未在 GA4 後台的「GA4 事件追蹤表」資料庫登記，也還沒在「自訂定義」註冊 `has_keyword`/`has_filter` 這兩個新參數（`view`/`device` 都是既有維度，不用重新註冊）。沒有對應的「點擊分享」事件，因為沒有分享按鈕可以點——分享動作本身（複製網址列）發生在瀏覽器層級，前端偵測不到。

**跟 `sw.js` 的關係**：只動到 `index.html`／`js/main.js`／`style.css`，`index.html` 在 `SHELL_ASSETS` 清單裡，`CACHE_VERSION` 從 `'v30.7'` bump 到 `'v30.8'`。

**v35 追加**：`app.html` 的 `#btnGrid`／`#btnMap` 這兩顆 view-toggle 按鈕的 `onclick`，從單純 `setView('grid')`/`setView('map')` 補上 `window.syncSearchUrl && window.syncSearchUrl();`；`js/main.js` 對應新增 `window.syncSearchUrl = syncSearchUrl;` 讓 inline `onclick` 能呼叫到（比照 `window.shareLocation` 既有的跨檔案呼叫慣例；`window.filterByCharacter` 這個對照對象本身 v35.2 起已經拿掉，改用 data-* + 事件委派，見「作品標籤點擊快速篩選」章節 v35.2 補記，這裡沿用原文不追溯修改，只補充現況）。純粹手動切換 grid／map 版面（沒有搜尋/篩選變動）過去不會同步網址，現在會——跟 `events.html` 這次同一輪加上的「總覽／月曆分頁籤也同步網址」是對稱的修正（見下方「搜尋結果分享連結：`eventsSyncSearchUrl()`」的 v35 段落）。

### 作品標籤點擊快速篩選（v33.4 追加）
grid modal（`main.js` `openGridModal()`）、地圖詳情面板（`map.js` `buildDetailContentHtml()`，桌機側邊欄／mobile bottom sheet 共用）的「作品：${loc.character}」這一行，從純文字改成 `<button class="popup-character-link">`（新增的 CSS class，`style.css`，虛線底線＋hover 變藍，視覺語言比照既有的 `.popup-title.event-title-link`，`events.html` 因為共用 `style.css` 也直接可用，見下方「活動詳情 Modal」）。

**`filterByCharacter(character, machineId, source)`（`main.js`，v35.2 前掛在 `window` 讓 `map.js` 動態產生的 HTML 也能呼叫，比照 `trackGmapsClick`／`shareLocation` 既有的跨檔案呼叫慣例；v35.2 起改法見下方補記）**：
- 把作品名稱塞進 `#searchInput`／`#searchInputMobile`，呼叫 `applyFilters()`（搜尋比對邏輯本來就吃 `loc.character`，不用新寫篩選規則，純粹是幫使用者代打字）
- **依目前是不是地圖模式（`document.body.classList.contains('map-view')`）決定要不要切換 view**，不是看 `source` 字串——列表模式（grid modal 觸發）關掉 modal、`setView('grid')`；地圖模式（`source==='map_detail_panel'` 時一定符合這個條件）刻意不切換 view，只呼叫 `window.closeDetailPanel(true)` 立刻收合詳情面板。`applyFilters()` 內部 `renderMapLocations()` 本來就會再呼叫一次 `closeDetailPanel(true)`（有 `closingDetailPanel` 防重入旗標擋著，兩次呼叫是安全的），先手動呼叫一次純粹是避免畫面在 `applyFilters()` 跑完之前，短暫還顯示著舊的詳情內容
- 地圖模式收合詳情後，桌機側邊欄／mobile bottom sheet 會自動改顯示篩選後的地點列表（`renderDesktopDefaultPanel()`／`sheetLoc` 為 `null` 時的 `renderMobileSheetContent()`），不用額外處理——維持「使用者本來就在地圖模式」的心智模型，不會被無預警推去列表 view
- ~~作品名稱塞進 inline `onclick` 屬性前先跳脫單引號，避免作品名稱本身含英文撇號（例如羅馬拼音）時把 `onclick` 字串弄斷~~——**v35.2 起這段跳脫邏輯已隨 inline onclick 一起拿掉**，見下方補記
- GA `character_tag_click`（全新事件）：`character`、`machine_id`、`source`(grid_modal/map_detail_panel)、`device`；尚未在 GA4 後台「自訂定義」註冊，也還沒登記進「GA4 事件追蹤表」Notion 資料庫

**v35.2 補記：`filterByCharacter`／`trackGmapsClick` 改用 `data-*` 屬性＋事件委派，拿掉 `window` 掛載**——這次對話討論「main.js／map.js／events.js 哪些綁定方式能不能共用」時，順著這個問題找到的兩個具體改動點。原本 `main.js`（grid modal）、`map.js`（地圖詳情面板，桌機側邊欄／mobile bottom sheet 共用同一個 `buildDetailContentHtml()`）、`grid.js`（列表卡片的 Google Maps 連結）都各自組出 inline `onclick="filterByCharacter(...)"`／`onclick="trackGmapsClick(...)"` 這種呼叫字串，改成純資料屬性——作品按鈕加 `data-character`／`data-machine-id`／`data-source`，gmaps 連結加 `data-gmaps-track`／`data-machine-id`／`data-source`；`main.js` 既有處理 lightbox／grid carousel 的那個 document click 委派監聽器（見「Lightbox（grid）」段落）新增兩段判斷，分別比對 `.popup-character-link[data-character]`／`[data-gmaps-track]` 呼叫對應函式（gmaps 連結本身是原生 `<a target="_blank">` 導頁，這裡只送 GA，不 `preventDefault`）；`filterByCharacter`／`trackGmapsClick` 改成 `export`，兩行 `window.X = X` 掛載拿掉。**副作用**：手動跳脫單引號那段邏輯不再需要——資料屬性不是拼接 JS 程式碼字串，作品名稱含撇號、雙引號等特殊字元都不會把綁定弄斷（相較 inline onclick 原本只跳脫了單引號，其他特殊字元其實仍有風險，這次一併排除）。`map.js`／`grid.js` 因為不再需要 inline onclick，這兩個函式也不用額外 `import` 進去，委派監聽器統一掛在 `main.js`、涵蓋整個 `document`，跨模組產生的 HTML 都接得到。**`shareLocation`／`trackEventTitleClick`／`closeDetailPanel` 等其餘 inline onclick＋window 掛載的函式這次刻意沒有一起改**，屬於範圍最小、風險可控的局部改動，全站還有多處同樣模式，之後如果要繼續收斂建議整批規劃、一次做完，不要分散著改。動到 `js/utils.js`（新增 `createLightbox`，跟這次改動同一輪）／`js/main.js`／`js/map.js`／`js/grid.js`，共 4 個檔案，詳見上方「共用工具搬遷到 utils.js」章節。

### 分享連結 OG Meta（v20 新增，`api/share.js`）
**為什麼需要**：LINE / Threads / Discord / Facebook 的爬蟲不會執行 JavaScript，只讀 HTML `<head>` 裡寫死的 `og:title`/`og:image`。原本分享連結直接指向 `index.html?id=xxx`，不管哪個機台，社群平台抓到的都是同一份寫死的預設 meta（網站 logo），縮圖永遠一樣。

**做法**：新增 `api/share.js`（Vercel Serverless Function，路徑用查詢字串 `?id=`，不是動態路由資料夾），流程：
1. 讀 `req.query.id`
2. 依機台動態換圖（**v28.3 新增，v30.4 改為 permId 優先比對**）：`getShareImageUrl(id)` 打 Sheet CSV，先比對 `permId`（Q 欄），找不到才退回比對第 0 欄 `id`（A 欄流水號，相容修正上線前的舊格式連結），命中就回傳第 15 欄（分享圖）的值；**找不到、該欄空白、或抓取 CSV 失敗，都 fallback 回固定的 `/og.png`**（不讓分享頁面因為這支輔助邏輯掛掉）。標題／描述固定：「KADO！抽卡機在哪」、「想找抽卡機 / 相卡機？到「KADO！抽卡機在哪」找找，快速掌握最新的機台資訊！」
3. `<script>location.replace('/?id=xxx')</script>` 把真人導回正常網站

**幾個容易踩的坑（都是這次實際炸過的）**：
- **不要用 `<meta http-equiv="refresh">` 做跳轉**：Facebook 的爬蟲會乖乖跟著 meta refresh 走，導致爬到跳轉後的首頁、抓到首頁的 meta 而不是我們寫的內容。只留 JS `location.replace()`，爬蟲不執行 JS 就不會跳走
- **`og:image:width` / `og:image:height` 一定要明確寫**，尤其 LINE 對這兩個標籤敏感，沒有時常常直接不顯示圖
- **動態路由資料夾 `api/share/[id].js` 這個寫法在這個專案上一直卡在 Vercel 路由規則裡 404**（`config.json` 裡的 `check:true` fallback 行為沒排除清楚，具體原因沒有完全查清楚），改用**查詢字串** `api/share.js?id=xxx` 之後就正常了，路由規則簡單很多、風險低很多。之後不要再改回動態路由資料夾這個寫法
- **專案一定要有 `package.json`**（哪怕內容幾乎是空的），不然 Vercel 會把整個專案當純靜態網站處理，完全不會建置 `/api` 底下的任何 serverless function，Functions 分頁永遠不會出現
- **`public/` 資料夾會讓 Vercel 誤判「這就是整個網站」**：如果 `index.html` 放在專案根目錄、`public/` 只是拿來放額外的靜態檔案（例如 `og.png`），Vercel 零設定判斷會把 `public/` 當成唯一輸出目錄，導致 `index.html` 完全消失、首頁變 404。必須到 Project Settings → Build and Deployment → Output Directory，手動 override 設成 `.`（代表專案根目錄）。**目前 `og.png` 已經搬到專案根目錄（不在 `public/` 裡）**，直接對應 `/og.png`，不要再放回 `public/`
- `vercel deploy --prebuilt --prod` 能跳過雲端建置、直接部署本機建置結果，除錯時很好用（能鎖定「是本機建置的問題還是雲端部署設定的問題」），但如果本機建置本身依賴的專案設定是錯的（例如上面 Output Directory 那個問題還沒修），會直接把錯的結果推上正式站，比正常的 GitHub 自動部署更危險——不需要深度除錯時盡量用 `git push` 走 GitHub 自動部署，不要習慣性用這個指令

**v35 新增：P 欄依 grid／map 分兩張分享圖**——過去 P 欄（`SHARE_IMAGE_COL`，index 15）只能填一張圖，`grid` 檢視跟 `map` 檢視分享同一台機台時看到的縮圖永遠一樣。v35 改成 `pickShareImage(raw, isMapView)`：P 欄可以用「,」或「、」分兩張圖，第一張給 grid 檢視分享用、第二張給 map 檢視分享用。**規則刻意保守**：一定要湊滿兩張才會分別套用；只填一張（不管有沒有帶分隔符號）或完全空白，一律視為「沒有專屬分享圖」，grid 用固定預設圖 `/og.png`、map 用新增的 `/map-og.png`，不會把單獨那一張誤套到另一個檢視。`api/share.js`（分享按鈕導轉頁）跟 `api/index.js`（`/` 直接帶 `?id=` 落地）各自獨立宣告同一套 `pickShareImage()`，跟這個專案「CommonJS serverless function 之間無法互相 import，重複一份」的既有慣例一致。

### 自動刷新 + 下拉刷新（v24 新增，v31 起與 PWA 脫鉤）
- **問題背景**：PWA standalone 模式沒有瀏覽器重整按鈕，使用者無法主動更新資料，只能 force quit 重開（這是當初新增這兩個功能的起因，但功能本身跟裝置有沒有安裝成 PWA 無關，一般瀏覽器分頁開著一樣會作用）
- **v31**：PWA 功能整體移除，這兩個功能從 `js/pwa.js` 搬進 `js/main.js`，邏輯完全沒變，純粹是檔案搬家
- **自動刷新**：監聽 `document.visibilitychange` 與 `window.focus`（focus 當 iOS/in-app browser 的備援），回到前景時若距上次成功抓取（`lastFetchTime`）超過 `REFRESH_THROTTLE_MS`（30 分鐘）才真的打 API；`loadFromSheet({ silent: true, trigger: 'auto' })`
- **下拉刷新**：touch 手勢掛在 `#gridView`（列表模式的捲動容器），`scrollTop === 0` + 往下拉超過 60px（`PULL_TRIGGER_PX`）放開才觸發；視覺上用 `.ptr-indicator` / `.ptr-spinner` 顯示進度（v43.2 起是 KADO 圖釘，不是轉圈）；`loadFromSheet({ silent: true, trigger: 'pull' })`，繞過節流（使用者主動操作不應被擋）
- **`silent` 模式**：不清空列表成「載入中」畫面，失敗時只用 toast 提示「更新失敗，請稍後再試」，不覆蓋使用者正在看的內容；初次載入不屬於 silent（`trigger: 'initial'`）
- **`!silent` guard on `?id=` handler**：`loadFromSheet()` 裡偵測分享連結的邏輯只在 `!silent` 時跑，避免背景刷新不斷把使用者已關掉的詳情彈窗重新彈出來
- **⚠️ v26.1 修正：spinner 卡住不轉、體感卡頓後直接收回**（bug 在 v26 期間發現並修好，但 v26 已經 push 上線、需要靠 `CACHE_VERSION` 再 bump 一次才能讓已快取的使用者拿到修好的檔案，詳見「Service Worker 快取版本管理」的 v26.1 條目）——根因是 `touchend` 觸發 loading 狀態時，`indicator.classList.add('loading')` 加上 CSS `animation: ptr-spin 0.7s linear infinite`（終點 `transform: rotate(360deg)`，沒寫 `from`）的**同一個 tick**，又呼叫 `setIndicatorHeight(PULL_TRIGGER_PX)` 把 spinner 的 inline `transform` 設成 `rotate(360deg)`——瀏覽器抓「animation 沒寫 from 時的隱含起點」是「動畫開始那一刻元素的當下計算值」，剛好也是 `360deg`，等於整段動畫是「從 360 度轉到 360 度」，視覺上完全不動；`loadFromSheet()` resolve 後 `.finally()` 拿掉 `.loading`、收回高度，體感就是「卡住不轉，然後直接收回」。修法：進入 loading 狀態時改成 `indicator.style.height = ...`（只設高度）+ `spinner.style.transform = ''`（清空殘留角度），讓 CSS animation 從乾淨的 `0deg` 起點開始轉，不呼叫會連帶設角度的 `setIndicatorHeight()`

### 排序後捲動重置（v24 新增）
- `applySortState()` 在 `renderGrid()` 之後，額外把 `#gridView`（列表模式）和 `.map-scroll-wrapper`（地圖模式側欄/sheet）的 `scrollTop` 重設為 0；排序＝重新給名次，捲動位置停在原地等於使用者看到的已經是不同排序下的名次，體驗上很混亂

### 無障礙 aria-label（v24 新增）
- 補上所有純圖示按鈕的 `aria-label`：`#btnGrid`/`#btnMap`（手機版文字被 CSS 隱藏）、`#clearSearch`/`#clearSearchMobile`、`.grid-modal-close`、兩個 `.popup-close-btn`（原本用裸 `✕` 字元）、三組情境的 carousel prev/next（各 2 個，共 6 個）
- 不影響任何邏輯或視覺；focus-visible 樣式留待後續補

### PWA / 加到主畫面（A2HS Banner，v21 新增，⚠️ v31 起功能已移除）

**⚠️ v31：這個功能已經整個移除，以下是移除前的歷史記錄，留著是為了之後如果想重新啟用，不用重新設計一次。實際程式碼已經不存在了，不要照著下面的描述去找檔案。**

**移除方式**（詳見「Service Worker 快取版本管理」v31 條目）：`js/pwa.js` 整個刪除；`app.html`／`events.html` 拿掉 `<link rel="manifest">`／`apple-touch-icon`／`theme-color`／`apple-mobile-web-app-*` meta／A2HS banner 的 HTML／CSS；`sw.js` 改寫成自我卸載版本。`manifest.json`／`icons/` 資料夾原封不動保留（只是沒有任何地方連結它們），復原時直接把連結加回去就好，不用重新產生圖示。

- 檔案結構：`manifest.json`、`sw.js` 都要放**專案根目錄**（不能放子資料夾），因為 service worker 的作用範圍是它所在路徑以下，`register('/sw.js')` 預期它在根目錄；圖示放 `icons/`，路徑寫死在 `manifest.json` 跟 `index.html` 兩處，改資料夾名稱要兩邊一起改
- Maskable icon 安全區檢查：用 PIL 抓非背景色像素的 bounding box，確認四邊 margin 都 ≥ 畫布寬度的 10%（512px 畫布要 ≥51px）就算落在安全區內；這個專案的 logo 本身留白已經足夠，maskable 版直接沿用一般版本，沒有額外重新排版
- SVG 轉 PNG 工具選擇：環境內建的 `convert`（ImageMagick）沒有 `rsvg-convert` delegate 會直接失敗；改用 `pip install cairosvg --break-system-packages`可行，但**濾鏡效果支援不完整**（`feGaussianBlur`/`feColorMatrix` 這類陰影效果會被忽略），如果 icon 有陰影一定要保留，改用 Figma 直接 export PNG（Figma 會完整算 filter），不要用 SVG 原始檔轉

**顯示邏輯：互動門檻制，不靠瀏覽器/固定延遲判斷**
- 累計「查看詳情」次數（grid 詳情按鈕 `card_click` + 地圖上點**單一**機台 marker，`locs.length === 1` 那個分支，cluster 點擊不算）達 `VIEW_THRESHOLD = 3`，用 `localStorage`（key: `a2hsCardViews`）跨造訪永久累計；或單次瀏覽停留超過 `DWELL_MS = 20000`（20 秒），兩者達成其一即觸發，用 `window.a2hsRecordCardView()` 這個掛在 `window` 上的函式讓外部（grid/marker 的 click handler）呼叫
- Android 的**顯示時機**已經改成自己的互動門檻判斷，但**實際安裝動作**技術上仍然一定要先拿到瀏覽器發出的 `beforeinstallprompt` 事件物件才能呼叫 `.prompt()`，這點無法繞過；如果互動門檻已達成但事件還沒來，`tryTrigger()` 會先跳過，事件一到（`beforeinstallprompt` handler 裡）會再呼叫一次 `tryTrigger()` 補顯示
- 關閉退避：`localStorage`（key: `a2hsDismiss`）記 `{count, lastDismissed}`，關過 3 次永久不顯示，否則每次關閉後要間隔 14 天才再顯示；用次數+時間戳而不是單純布林值，是因為 iOS Safari 的 ITP 機制在超過 7 天沒有主動互動時可能清掉 localStorage，用累加式設計即使某次記錄遺失，最壞情況也只是使用者多看到幾次，不會出現「怎麼一直跳出來」的體驗災難

**⚠️ 最容易踩的坑：DOM 元素定義順序晚於 script，`getElementById` 拿到 `null` 且完全沒有錯誤訊息**
`a2hs-banner` 的 HTML 一度被放在主要 `<script>` 標籤**之後**（跟 `share-toast` 一起）。inline `<script>` 沒有 `defer`，瀏覽器解析到那一行會馬上執行，這時候後面（在原始碼順序上）才出現的 `a2hsBanner` 這個元素根本還沒被解析出來，`document.getElementById('a2hsBanner')` 拿到 `null`。因為程式碼裡剛好有 `if (!banner) return` 這種防呆判斷，導致「安靜地失敗」——不會顯示、也不會噴任何 console 錯誤，肉眼完全看不出原因，只能照抓 bug 的方式一路查到「兩者在原始碼中的相對順序」才會發現。**修法**：所有會被 script 用 `getElementById` 抓取的 DOM 元素，HTML 一定要放在對應 `<script>` 標籤**之前**（或者把整段查詢包進 `DOMContentLoaded`/`window.onload` 回呼裡延後執行，但這個專案選擇前者，改動範圍比較小）。

**Bottom sheet 疊層**：`.a2hs-banner` 的 `z-index` 是 `2100`，故意設得比手機地圖模式的 `.sidebar`（`z-index: 2000`）高，banner 永遠蓋在最上面，不管 sheet 展開到哪一層；曾經嘗試過動態計算 sheet 高度、讓 banner 貼在 sheet 上緣正上方（掛 4 個同步點：`setView`/`applySheetLevel`/`touchmove`/`resize`），後來確認「直接蓋在最上面」的體驗可以接受，改回這個簡單很多的做法，動態同步的程式碼已經整個移除

**平板版型**：`@media (min-width: 768px)` 固定寬度 `400px`、水平置中（`left: 50%; transform: translateX(-50%)`）、`bottom: 12px`；Android 平板不用額外判斷 UA（本來就含 `android` 字樣會觸發），iPad 因為 iPadOS 13+ 預設偽裝成 Mac UA，`isIos` 判斷抓不到，維持現狀不特別處理（等於 iPad 目前不會顯示這個 banner）

### Service Worker 快取版本管理（v22 修正）
- **根因**：`CACHE_VERSION` 從 v21 引入 SW 之後一直卡在 `'v1'`，從未跟著 release 更新過。SW 的清快取邏輯是「版本號改變時，`activate` 才會清掉舊的 cache」，版本號沒動，`SHELL_CACHE` 裡的 `index.html` 等殼層資源就一直是第一次快取時的舊版本，改版後使用者要手動清瀏覽記錄才看得到最新內容
- **疊加問題**：`sw.js` 本身沒有設定 no-cache header，可能被瀏覽器一般 HTTP cache 卡住，導致連「偵測 SW 檔案內容是否變化」這個瀏覽器內建機制都沒被觸發
- **修法**：
  1. `CACHE_VERSION` 改成對齊 release 版號（`'v24'`），之後每次 release 只要動到 `SHELL_ASSETS` 清單裡的檔案（`index.html`、`manifest.json`、`favicon.svg`，或更新 Leaflet CDN 版本號）就要同步 bump，維持整數格式（`v25`、`v26`...），不用語意化版本
  2. 新增 `vercel.json`，對 `/sw.js`、`/`、`/index.html` 都設 `Cache-Control: no-cache, no-store, must-revalidate`，確保瀏覽器每次都重新抓這幾個檔案去比對，不會被一般 HTTP cache 擋掉 SW 的更新偵測
  3. 因為 `sw.js` 本身已經 no-cache，之後只調整 `fetch` handler 內部邏輯（不影響 `SHELL_ASSETS` 清單）而不動 `CACHE_VERSION` 也沒關係——瀏覽器會自己偵測到 `sw.js` 檔案 byte 不同、觸發新版安裝
- **2026/07 補充（`CACHE_VERSION` 跟對外版本號脫鉤）**：`CACHE_VERSION` 判斷要不要 bump，只看「這次改動有沒有動到 `SHELL_ASSETS` 清單裡任一檔案的 bytes」，跟這次改動在語意上算不算一個值得對外公布的版本（README/Notion 那個 v24、v25）無關——即使是純架構重構、沒有任何使用者可見的功能變化（例如 2026/07 從單一 `index.html` 拆成 ES Modules，`index.html` 內容本身變了），只要動到 `SHELL_ASSETS`，`CACHE_VERSION` 一樣要 bump，不然已安裝 PWA 的舊使用者會持續吃到快取住的舊殼層。這次剛好兩邊都遞增到同一個數字（`v25`）純屬巧合，不代表兩套編號以後永遠對得上——`CACHE_VERSION` 是機械式開關，Notion/README 的版本號才是語意判斷
- **v26**：`index.html`（`#topBar` wrapper 結構）、`style.css`、`js/main.js` 都改了，`index.html` 在 `SHELL_ASSETS` 清單裡，因此 bump；`style.css`／`js/main.js`／新增的 `js/scroll.js` 本來就不在 `SHELL_ASSETS`，靠 catch-all 的 `cacheFirst` 規則自然重抓，不受影響但仍受惠於這次 bump（`activate` 會整組清掉舊版 `SHELL_CACHE`，這些檔案也會一起變成 cache miss，強制重新打網路抓最新版本）
- **v26.1**：`v26` 已經 push 上線之後，才發現並修好 `js/pwa.js` 下拉刷新 spinner 的 bug（見「PWA 自動刷新 + 下拉刷新」）——這代表已經有使用者的 `cardradar-shell-v26` 快取住了有 bug 的舊版 `pwa.js`，即使把修好的檔案 push 上去，`CACHE_VERSION` 字串沒變、快取名稱沒變，`cache-first` 還是會命中舊快取，不會重新抓。這次沒有對應的新對外版號（README/Notion 仍算 v26 這個 release 的一部分），純粹需要一個「沒出現過的新字串」去觸發 `activate` 清快取，因此用 `'v26.1'`——再次印證 `CACHE_VERSION` 是機械式開關，只看「需不需要讓已快取的使用者重新抓檔案」，跟對外版本號語意上算不算一個新版本無關
- **v27**：更新日誌功能上線，動到 `index.html`／`style.css`／`js/main.js`（都在 `SHELL_ASSETS` 清單裡），`CACHE_VERSION` 從 `'v26.1'` 改為 `'v27'`；同時新增 `isChangelogRequest()` 判斷，讓 `changelog.json` 跟 Google Sheet 資料一樣走 network-first（原本會落入 catch-all 的 cache-first 殼層快取，導致之後只更新 `changelog.json` 內容、沒動到其他殼層檔案時，已安裝 PWA 的使用者看不到新增的更新日誌條目）
- **v28**：修正 search/filter/sort 連動失效、drag-to-full 高度異常三個 bug（見上方「跨檔案依賴要注意」的實際案例），動到 `main.js`／`sort.js`／`map.js`，`CACHE_VERSION` 從 `'v27'` bump 到 `'v28'`
- **v28.1**：`v28` 已經 push 上線之後，才發現 `closeDesktopPanels` 沒有從 `filters.js` export 出去，導致 PC 排序按鈕丟 `ReferenceError`；補上 `export`/`import` 後，`CACHE_VERSION` 從 `'v28'` 改為 `'v28.1'`，讓已經快取住舊版 `sort.js`/`filters.js` 的使用者能拿到修好的檔案
- **v28.2**：修好「內容 ≥ full 時，上滑拖曳卡在 mid 附近上不去 full」的問題，動到 `js/map.js`：(1) `touchend` 改成依放開瞬間實際量到的高度找最接近的一階，不再永遠只跳固定一階，長距離單次拖曳才能一次跨到 `full`；(2) 內容量測（`measureSheetContentHeight()`）改成先等內容裡的圖片 `load`/`error` 完才量 `scrollHeight`——`.popup-img` 沒有固定高度／`aspect-ratio`，圖片還沒載入完成前是 0px，量測沒等圖片就量會漏算圖片高度，把有圖片的長內容誤判成短內容，導致拖曳上限被鎖在太小的高度。`CACHE_VERSION` 從 `'v28.1'` 改為 `'v28.2'`
- **v28.3**：`api/share.js` 分享圖從固定 `/og.png` 改為依機台動態抓取，新增 `getShareImageUrl(id)`，依 `?id=` 到 Google Sheet CSV 找對應列第 15 欄（分享圖），找不到/空白/抓取失敗一律 fallback 回 `/og.png`；只動到 `api/share.js`（不在 `SHELL_ASSETS` 清單、是 serverless function 不受 SW 快取影響），`CACHE_VERSION` 未變動
- **v29**：網站更名為「KDAO！抽卡機在哪」、網域從 `cardradartw.vercel.app` 搬到 `kadotw.vercel.app`（舊網域設定 301 轉址保留舊分享連結）。動到 `index.html`（title、structured data、apple-mobile-web-app-title、A2HS banner 文案）、`manifest.json`、`api/share.js`（`SITE_URL`/`TITLE`/`DESCRIPTION`/`og:site_name`）、app icon 四個尺寸（同檔名覆蓋，`manifest.json`/`index.html` 路徑不用改）；`index.html` 在 `SHELL_ASSETS` 清單裡，`CACHE_VERSION` 從 `'v28.3'` bump 到 `'v29'`。`sitemap.xml`、`robots.txt` 網域同步更新；`counterapi.dev` 命名空間（`cardradartw`）與結構化資料 `alternateName`（`Card Radar TW`）刻意保留舊名字未跟著改——前者改了會讓累積訪客數歸零，後者是讓搜尋引擎知道舊站名也對應同一個網站
- **v30**：訪客計數改用自架 Cloudflare Worker + KV，取代第三方 `counterapi.dev`（見上方「訪客計數 Banner」）。新增 `worker.js`／`wrangler.toml`（不在 `SHELL_ASSETS`，獨立部署到 Cloudflare，不隨 Vercel 走）；動到 `visitor.js`（API 網址）、`sw.js`（`isNoCacheRequest` 判斷的網域），`CACHE_VERSION` 從 `'v29'` bump 到 `'v30'`，確保已快取住舊版 `visitor.js` 的使用者能拿到指向新 API 的版本。舊系統累積的訪客數（2000）用 Worker 的 `/reset` 端點手動接續，不從 0 重算
- **v30.1**：埋碼稽核發現 `map_marker_click` 文件記錄的參數（`machine_type`）跟程式碼實際送出的參數（`machine_count`）對不上，回去看程式碼才發現這個事件原本就沒送 `machine_type`——單一機台點擊時其實拿得到 `locs[0].type`，只是當初沒補上。修正 `js/map.js` 的 `marker.on('click', ...)`，補上 `machine_type: locs.length === 1 ? locs[0].type : null`，讓地圖上直接點機台圖示也能在 GA4 拆分抽卡機／相卡機的點擊數據；`machine_count` 保留（cluster 時仍可用來知道涵蓋幾台）。只動到 `js/map.js`，`CACHE_VERSION` 從 `'v30'` bump 到 `'v30.1'`
- **v30.2**：新增排序選項「結束日：遠到近」（`end_date_desc`）。動到 `js/sort.js`（`SORT_OPTIONS` 加入新選項）、`js/grid.js`（`sortLocations()` 改為依 `dir` 乘數決定方向；**無期限的常態機不管哪個方向都一律排最後**，不受 `dir` 影響，因為沒有結束日不等於「最遠」，是另一種狀態，兩個方向都不該把它排進日期區間裡）。`sort_change` 事件本身不用改程式碼就自動記錄新的 `sort_key` 值（`selectSortOption(key)` 沿用既有參數傳遞邏輯），但事件表裡列舉的 `sort_key` 可能值要記得同步補上 `end_date_desc`，不然回頭看報表會看到一個「文件沒寫過」的值感到困惑
- **v30.3**：埋碼健檢（已經一段時間沒新增埋碼、但功能持續在加，回頭抓 repo 全面比對「有互動但沒埋碼」的地方）發現三個缺口，補上：
  - `sort_panel_open`／`sort_panel_close`：排序面板/sheet 原本只追蹤「選了什麼」（`sort_change`），沒追蹤「打開來看但沒選」這個行為，跟篩選面板（有 `filter_panel_open`/`filter_panel_close`）不對稱。動到 `js/sort.js`（`closeDesktopSortPanel`/`closeMobileSortSheet` 改成吃 `method` 參數，只有真的傳了 method 字串才記錄，選排序導致的自動收合刻意不傳、避免跟 `sort_change` 重複記一次同個時間點）、`js/filters.js`（開篩選面板時關掉排序面板的呼叫點，標記 `switch_panel`）。**修正時順便抓到一個潛在 bug**：原本 `sortSheetClose`/`sortSheetOverlay` 的 `addEventListener` 直接把 `closeMobileSortSheet` 當 callback 傳進去，瀏覽器會把 click 的 `Event` 物件當第一個參數傳入；改成 `method` 參數後這樣寫會把 `Event` 物件誤當成 `method` 送進 GA4，已改成箭頭函式明確傳入 `method` 字串
  - `search_clear`：搜尋框清除（X）按鈕原本完全沒追蹤，跟篩選 pill 的清除 icon（有 `filter_clear`）不對稱。動到 `js/main.js`，`source` 沿用 `search_box_focus` 既有的 `desktop_toolbar`/`mobile_toolbar` 慣例
  - `grid_modal_close`：列表模式的機台詳情彈窗關閉原本完全沒追蹤，地圖模式的對應行為（`detail_panel_close`）卻有。動到 `js/main.js` 的 `closeGridModal(e)`，`method` 判斷邏輯直接比照 `changelog_close` 的既有寫法
  - 只動到 `js/sort.js`／`js/filters.js`／`js/main.js`，`CACHE_VERSION` 從 `'v30.2'` bump 到 `'v30.3'`
- 純資料更新（Google Sheet 內容變動）不受影響，本來就是走 `DATA_CACHE` 的 network-first
- **v30.4**：分享連結改用永久ID（`permId`，Q 欄），見上方「分享連結永久ID機制」。動到 `js/main.js`（`shareLocation()`/`?id=` 解析邏輯/parseCSVRow 欄位對照全部重排）、`js/map.js`（分享按鈕改帶 `permId`）、`api/share.js`（`getShareImageUrl()` 改用 `PERMANENT_ID_COL`）；`main.js`/`map.js` 在 `SHELL_ASSETS` catch-all 範圍內，`CACHE_VERSION` 從 `'v30.3'` bump 到 `'v30.4'`。`api/share.js` 本身不受 SW 快取影響（serverless function，`isNoCacheRequest` 排除），這部分改動不需要靠 bump 觸發更新
- **v30.5**：倒數 badge 擴及 grid modal／地圖詳情面板（見上方「倒數 Badge」）。動到 `js/main.js`／`js/map.js`，`CACHE_VERSION` 從 `'v30.4'` bump 到 `'v30.5'`
- **v30.6**：`v30.4` 上線後發現舊格式分享連結（A 欄流水號）被誤判成「已下架」——原本只比對 `permId`，沒有 fallback 機制，導致修正上線前產生、機台其實還在的舊連結全部顯示已下架 toast。補上三段式判斷（永久ID精準比對才自動開啟／A 欄 fallback 比對到但刻意不開啟／兩者都找不到才顯示已下架），新增 `share_link_legacy_fallback` GA 事件；`api/share.js` 也補上同樣的 fallback（但保留採用 fallback 結果，跟 `main.js` 刻意安靜處理不同，見上方「分享連結永久ID機制」的不對稱設計說明）。動到 `js/main.js`、`api/share.js`；`main.js` 在 `SHELL_ASSETS` catch-all 範圍內，`CACHE_VERSION` 從 `'v30.5'` bump 到 `'v30.6'`
- **v30.8**：搜尋結果的網址列即時同步，見上方「搜尋結果網址即時同步」章節。只動到 `js/main.js`（`syncSearchUrl()`／`applyFilters()` 內呼叫／`?id=` 判斷的 `else` 分支還原邏輯），不涉及任何新 UI 元素，`index.html`／`style.css` 沒有變動；`main.js` 在 `SHELL_ASSETS` catch-all 範圍內，`CACHE_VERSION` 從 `'v30.7'` bump 到 `'v30.8'`
- **v30.9**：修好 `v30.7` 引入的 `api/index.js`（首頁 `/` 動態 OG meta）其實從未真的生效過的 bug。**根因**：Vercel 的路由優先權是「同路徑的靜態檔案 > `vercel.json` 的 `rewrites`」；專案根目錄一直有一個 `index.html`，導致 `/` 這個請求永遠直接命中這份靜態檔案，`"/" -> "/api/index"` 的 rewrite 規則排不到，`api/index.js` 形同虛設——不管是 `/?id=` 分享連結還是 `v30.8` 的搜尋結果分享連結，社群平台爬蟲抓到的其實一直是完全沒有 `og:image` 的空殼（實測 `https://kadotw.vercel.app/` 完全沒有任何 `og:` 標籤，反而沒有撞名靜態檔案的 `/api/share` 是正常的，藉此定位到根因）。**修法**（Vercel 官方文件建議的標準解法：把撞名的靜態檔案或 function 其中一個改名）：
  - `index.html` → `app.html`（改名，讓 `/` 不再對應任何實體檔案，rewrite 才會真的接手）
  - `api/index.js`：`fs.readFileSync` 改讀 `app.html`
  - `events.html`：原本寫死的兩處 `href="index.html"` 改成 `href="/"`
  - `sw.js`：`SHELL_ASSETS` 移除已經不存在的 `/index.html`（不移除的話 `cache.addAll()` 會因為抓不到 404/redirect 而讓整個 SW 安裝失敗）
  - `vercel.json`：拿掉多餘的 `/index.html` header 規則（檔案已不存在），新增 `/index.html -> /` 的 301 redirect 相容舊的直接連結
  - `README.md`／`docs/spec.md` 同步更新
  - `main.js`／`app.html` 本身沒有變動，但 `sw.js`／`vercel.json` 都動了，屬於殼層層級的修正，`CACHE_VERSION` 從 `'v30.8'` bump 到 `'v30.9'`
- **v31：PWA 功能整體移除**（Gill 決定的產品方向調整，不是 bug 修正）。移除範圍：
  - `js/pwa.js` 整個刪除（A2HS 安裝提示 banner + Service Worker 註冊）
  - `app.html`／`events.html`：拿掉 `<link rel="manifest">`、`apple-touch-icon`、`theme-color`、`apple-mobile-web-app-*` meta
  - `app.html`：拿掉 A2HS banner 的 HTML；`style.css`：拿掉對應的整塊 CSS
  - `js/grid.js`／`js/map.js`：拿掉 3 處呼叫已不存在的 `window.a2hsRecordCardView` 的死代碼
  - **保留並搬家**：「回到前景自動刷新」「下拉刷新」這兩個跟安裝與否無關的功能，搬進 `js/main.js`（見「自動刷新 + 下拉刷新」章節）
  - **`sw.js` 沒有刪除，改寫成自我卸載版本**：已經安裝過 PWA 的舊使用者裝置上還留著舊版 `sw.js` 在背景運作，直接砍掉這個檔案的話，那些人的瀏覽器抓 `sw.js` 會拿到 404，既有的 SW 不會被自動卸載、會繼續套用舊的離線快取邏輯，永遠看不到新內容。新版 `sw.js` 的 `activate` 階段做的事：清空所有快取（`caches.keys()` 全部 `delete`）、呼叫 `self.registration.unregister()`、把當下開著的 client 視窗 `navigate` 一次讓它們立刻改用一般網路請求。已安裝使用者下次連網開啟 App 時會自動跑完這個流程、退回一般網頁模式
  - **`CACHE_VERSION` 機制隨之整個作廢**：新版 `sw.js` 已經沒有版本字串、沒有任何 `cache-first` 邏輯，「動到 `SHELL_ASSETS` 就要 bump」這條規則的存在理由（強迫瀏覽器重新抓被快取住的殼層檔案）不再成立。**之後任何新功能都不用再 bump 任何東西**——這不是「這次剛好不用 bump」，是這個機制已經永久消失了
  - **`manifest.json`／`icons/` 保留原檔案，只是拿掉連結**：不刪除，方便之後如果想重新啟用 PWA，直接把連結加回去即可，不用重新產生圖示
  - 動到 `app.html`／`events.html`／`style.css`／`js/main.js`／`js/grid.js`／`js/map.js`／`js/utils.js`／`sw.js`；`js/pwa.js` 刪除

### 倒數 Badge（v23 新增，v30.5 擴及詳情彈窗）
- `getEndingBadge(loc)`/`getEndDate(loc)`：解析 `limited` 欄位（`"2026/06/24～2026/07/12"` 格式，取「～」後半段）算出結束日，跟今天比較天數差
- 只在結束日 3 天內顯示：今天結束 → 「最後一天」，明天 → 「倒數 2 天」，後天 → 「倒數 3 天」；超過 3 天或沒有 `limited` 欄位都不顯示（回傳 null，呼叫端直接不渲染）
- **卡片**：顯示於 `.card-badge-row`，跟既有的 type-badge 同一個 flex row：type-badge 靠左、`.ending-badge` 靠右（`justify-content: space-between`）
- **詳情彈窗（v30.5 新增）**：grid modal（`main.js` `openGridModal()`）、地圖詳情面板（`map.js` `buildDetailContentHtml()`，桌機側邊欄／mobile bottom sheet／cluster popup 選項後的詳情三處共用同一個函式）都補上了，用新的 `.modal-badge-row`（`display:flex; gap:8px`，**不做** `space-between`）把 type-badge 跟 ending-badge 緊鄰排在一起——跟卡片版的「兩端對齊」是刻意不同的版型，因為 modal 裡沒有第三個元素需要撐開對齊；`main.js` 用 `.modal-type-badge` class 控制外層 margin（原本就有這個 class 但沒接上，這次順便接起來取代原本的 inline style），`map.js` 則是把 badge 群組包在 headerRow 內，跟關閉鈕維持原本的 `space-between`
- 背景 `#FFCF48`、黑字；中途討論過用紅色，最後定案黃色
- 動到 `main.js`／`map.js`，`CACHE_VERSION` 從 `'v30.4'` bump 到 `'v30.5'`（見「Service Worker 快取版本管理」）
- **v35.2 小修**：`js/main.js` 的 `openGridModal()` 原本在同一段模板字串裡 `getEndingBadge(loc.limited)` 被呼叫兩次（判斷式一次、組內容字串又一次），改成只算一次存進 `endingBadge` 變數，跟 `grid.js`／`map.js` 既有寫法一致

### Icon 系統
- 全站使用 Material Symbols inline SVG（從 Google Fonts 下載 SVG 檔，`fill="#000000"` 改為 `fill="currentColor"`）
- Type badge 使用 FILL1 版本（實心）
- Filter pill 的展開/收合用同一顆 `arrow_drop_down` icon + CSS `transform: rotate(180deg)` 切換，不是切換兩顆 icon（v18 以前的 filter chip 用兩顆 icon 切換 active 狀態，v19 改版後已不適用）
- 彈窗（地圖 popup / grid modal）資訊欄不使用 icon，純文字標籤
- **View Toggle 按鈕（v34）**：`app.html` 的地圖／列表 icon、`events.html` 的月曆 icon 都採「outline + fill 兩顆 SVG 疊放、依 `.view-btn.active` 用 CSS `display:none`/`block` 切換」的寫法（各自有 `xxx-icon-outline`／`xxx-icon-fill` 兩個 class），而不是用單一 SVG 換色。目前套用範圍：`.map-icon-outline`/`.map-icon-fill`（app 地圖）、`.grid-icon-outline`/`.grid-icon-fill`（app 列表）、`.calendar-icon-outline`/`.calendar-icon-fill`（events 月曆）。`events.html` 總覽 icon、`.events-link` FAB icon 是靜態單顆 SVG，沒有 outline/fill 切換需求
- **⚠️ v34 追加：`.grid-icon-outline`/`.grid-icon-fill` 一度只有 HTML 標記、沒有對應 CSS 規則**：新增這兩顆 class 時只複製了 `.map-icon-outline`/`.map-icon-fill` 的 SVG 標記，忘了複製對應的三條 CSS 切換規則（`.grid-icon-fill { display: none; }`／`.view-btn.active .grid-icon-outline { display: none; }`／`.view-btn.active .grid-icon-fill { display: block; }`），導致 `#btnGrid` 的兩顆 SVG 沒有預設隱藏其中一顆、不論啟用狀態都同時疊著顯示；補上對應規則後修復
- **`.events-multi-pill`／`.events-bar-multi-badge`「N 地點」圖示（v34 追加）**：原本用一般定位圖示（`location_on` 系列），且三個使用位置（月曆橫幅／拼貼格狀卡片／拼貼列表卡片）尺寸不一致；統一改用 `map_pin_heart` FILL icon（16×16），`.events-bar-multi-badge`（月曆橫幅角標）原本完全沒有 icon，補上同款 12×12 icon
- **抽卡機／相卡機 type-badge 圖示搬進 `utils.js`（v35.2）**：`MACHINE_TYPE_BADGE_ICON`（圖示 SVG）跟新增的 `machineTypeClass(type)`（回傳 `gacha`/`photocard`）原本是 `grid.js`／`main.js`／`map.js`（3 處）各自複製一份逐字元相同的 inline SVG 字串，`events.js` 也是獨立宣告一份同名常數，改成四個檔案都 import `utils.js` 這一份；順手補上圖示來源註解，`抽卡機` 對應 Material Symbols `playing_cards`、`相卡機` 對應 `photo_camera`（皆 FILL1），跟 `svg icon/` 資料夾裡實際下載的原始檔名對齊。`map.js` 裡地圖 marker 專用的 `MARKER_ICON_SVG`（`L.divIcon` 用，屬性跟一般 type-badge 不同，見「地圖 Marker 設計」）刻意不納入共用，只有顏色 class 判斷（`machineTypeClass`）一起統一。詳見「共用工具搬遷到 utils.js」章節
- **跨檔案重複的 inline SVG 抽成 `utils.js` 共用常數（v35.2）**：`BTN_EXPAND_ICON_SVG`（`.btn-expand`，`expand_content` FILL1，16px）、`SHARE_BTN_ICON_SVG`（`.popup-share-btn`，`share` FILL0，16px）、`CAROUSEL_CHEVRON_ICON_SVG`（`.carousel-btn`／`.related-machines-nav-btn`，`chevron_backward` FILL0，14px）。這幾顆圖示原本都是逐字元重複貼在多個檔案裡的 inline SVG 字串，改成 import 同一份共用常數，理由跟既有的 `MACHINE_TYPE_BADGE_ICON` 一致——純字串、零依賴，不受「`events.js` 不能 import `main.js` 那條鏈」的限制。方向性箭頭（carousel prev/next、相關機台卡片列、月曆上/下個月）統一只準備一顆朝左的 `chevron_backward`，反方向靠 CSS `transform: scaleX(-1)` 鏡射，不重複準備 forward icon；三處鏡射的是哪一個方向不一定相同（carousel 是鏡射 next、相關機台跟月曆導航也是鏡射 next，只是各自的預設朝向剛好一致，並非巧合以外的規則），改動前先看清楚原本 icon 的朝向再決定鏡射哪一顆。`events-app.html` 的 `.events-nav-group`（月曆上/下個月）因為是寫死在 HTML 裡、無法 import JS 常數，是把同一段 path 字串直接貼進 HTML，不是共用常數

### 列表 view-btn icon bug 與其他細部樣式調整（v34 追加）
- **`.loc-card-grid`／`.loc-card` hover 效果，經過幾輪調整才定案**：
  1. 起點（v34 前面幾批改動留下的狀態）：`border-color: var(--fill-blue); transform: translateY(-2px); box-shadow: 0 8px 24px var(--fill-blue-16);`
  2. 第一輪：改成 inset 邊框，`box-shadow: inset 0 0 0 2px var(--fill-blue)`，拿掉外陰影與 `transform`
  3. 第二輪：補回外陰影（`0px 8px 24px rgba(0, 102, 255, 0.16)`），變成 `box-shadow: inset 0 0 0 2px var(--fill-blue), 0 8px 24px rgba(0, 102, 255, 0.16)`
  4. 第三輪（最終定案）：補回 `transform: translateY(-2px)` 上移動畫，inset 邊框從 2px 改細成 1px；最終樣式：`box-shadow: inset 0 0 0 1px var(--fill-blue), 0 8px 24px rgba(0, 102, 255, 0.16); transform: translateY(-2px);`
  - `.loc-card:hover`（地圖模式側邊欄／mobile bottom sheet 地點清單卡片）同步套用一樣的最終效果
- **`.collage-list-wrap` 補 `padding-top`，避免拼貼列表第一排卡片 hover 效果被裁掉**：events 頁拼貼列表的捲動容器是巢狀兩層（見「拼貼列表獨立包一層 `.collage-list-wrap`」章節）——外層 `.events-page-body`（`padding-top: 8px`）＋內層 `.collage-list-wrap`（真正裁切卡片內容的那層，原本完全沒有 `padding-top`）；`.loc-card-grid:hover` 的 `translateY(-2px)` 位移＋外陰影會被內層自己的 `overflow-y: auto` 邊界裁掉一截，只有第一排卡片會出現這個現象。補上 `.collage-list-wrap { padding-top: 8px; }`；手機版（≤900px）原本已有補償固定頂部工具列高度的 `padding-top: var(--events-top-bar-height, 0px)`，改成 `calc(8px + var(--events-top-bar-height, 0px))`，兩者疊加不互相蓋掉
- **`.filter-panel`（篩選桌機 dropdown）補 `overflow-x: hidden`**：原本只設 `overflow-y: auto`，CSS 規格規定一軸是 `auto`/`scroll`、另一軸是預設的 `visible` 時，瀏覽器會把 `visible` 那軸隱性當成 `auto` 處理，導致極端情況下面板可以左右滑動；補上明確的 `overflow-x: hidden` 後只會上下捲動
- **`.events-bar-title`（月曆橫幅標題）補上 `font-weight: 500`**（原本沒設，繼承預設的 400）
- 動到 `style.css`／`events.css`／`js/events.js`

### GA4 自訂事件（v19 起，v21 新增 PWA / 加到主畫面相關事件，v22 新增排序/定位相關事件，v23 新增 sheet 自動展開／關閉方式追蹤，v24 新增 PWA 刷新/分享連結追蹤、getDeviceType 擴充為 PWA 感知，v31 起 PWA 相關事件停用）
| 事件名稱 | 觸發時機 | 參數 |
|---|---|---|
| `search_box_focus` | 點擊搜尋框（兩個 input 各自觸發） | `source`（desktop_toolbar/mobile_toolbar；v23 文件曾誤記 map 這個值，程式碼中實際不存在，v24 已修正）, `device` |
| `search` | 輸入關鍵字（debounce 800ms，共用 timer） | `search_term`, `device` |
| `filter_click` | 點擊篩選面板/sheet 裡的選項 | `filter_type`, `filter_value`, `filter_state`(on/off), `device` |
| `filter_panel_open` | 打開篩選 pill 的面板或 bottom sheet | `filter_type`, `device` |
| `filter_panel_close` | 使用者主動關閉面板/sheet（程式自動觸發的收合不算，見下方保護機制） | `filter_type`, `had_selection`, `device` |
| `filter_clear` | 點擊篩選 pill 上的清除（X）icon，且該類別當下有套用中的篩選（v22 起從全域「清除篩選」按鈕改為單一 pill 各自清除，`clearFilterKey(key)`） | `filter_type`, `device` |
| `filter_result` | `applyFilters()` 執行後（debounce 800ms，僅在有套用篩選時記錄） | `type`, `city`, `ip`（各自 join 成字串）, `result_count`, `device` |
| `view_toggle` | 切換列表 / 地圖（跳過初始化那次） | `view_mode`, `device` |
| `card_click` | 點擊機台卡片 | `machine_id`, `machine_name`, `machine_type`, `source`(map_sidebar_list/map_cluster_popup/grid), `device` |
| `map_marker_click`（v30.1 修正參數） | 直接點地圖上的機台圖示（跟透過清單點擊的 `card_click` 是不同路徑）；點到的可能是單一機台，也可能是多台機台聚合成的 cluster 圖示 | `machine_id`（cluster 時為 null）, `machine_type`（單一機台時才有值，cluster 時為 null，因為裡面可能混著抽卡機/相卡機沒有單一值）, `machine_count`（這次點擊涵蓋幾台機台，可用來篩出 `=== 1` 的單一機台點擊）, `device` |
| `gmaps_click` | 點擊「在 Google Maps 查看」連結 | `machine_id`, `source`(grid/map_popup/grid_modal/share_modal), `device` |
| `share_click` | 點擊分享按鈕（v24 補上 `device`；v23 文件曾誤記 source 含 map_popup，實際值是 map_detail_panel） | `machine_id`, `source`(grid_modal/share_modal/map_detail_panel), `device` |
| `lightbox_open` | 點圖放大 | `machine_id`, `device` |
| `carousel_nav` | 輪播圖 prev/next（刻意不帶 machine_id，避免同一人滑多張洗版；v24 補上 `device`） | `direction`(prev/next), `device` |
| `sheet_toggle` | 手機地圖模式手動拖拉 bottom sheet（切換地圖模式時的程式化重置不算；v24 補上 `device`） | `state`(v23 起為 peek/mid/full/content，取代原本的 open/peek), `device` |
| `sheet_auto_expand`（v23） | 搜尋/篩選出結果，`applyFilters()` 判斷 sheet 原本在 peek 就自動展開到 mid 的那一刻 | `device` |
| `detail_panel_close`（v23） | 使用者主動關閉詳情面板/sheet；`closeDetailPanel(forcePeek, method)` 的 `method` 參數決定觸發位置 | `method`(x_button/empty_map_tap/popup_native_close), `device` |
| `report_click` | 點擊回報表單連結（v24 補上 `device`） | `device` |
| `auto_refresh`（v24） | 回到前景後通過節流門檻（距上次抓取超過 30 分鐘）、真的觸發背景刷新 | `device` |
| `pull_to_refresh`（v24） | 列表模式下拉超過 60px 放開手指、真的觸發刷新 | `device` |
| `data_refresh_error`（v24） | 靜默刷新失敗（auto 或 pull 觸發，初次載入失敗走另一套流程，不算） | `trigger`(auto/pull), `device` |
| `share_link_opened`（v24；v30.4 起限定永久ID精準比對成功） | 分享連結的 `?id=` 精準比對到 `permId` | `machine_id`, `view`(map/grid), `device` |
| `search_url_restored`（v30.8） | 讀到 `?q=`/`?type=`/`?city=`/`?ip=` 任一參數並還原成搜尋/篩選狀態的那一刻（帶搜尋條件的網址被打開） | `has_keyword`, `has_filter`, `view`(map/grid), `device` |
| `share_link_legacy_fallback`（v30.6 新增） | 永久ID比對失敗，退回比對 A 欄流水號有找到列（舊格式連結，機台可能還在但無法確認是不是原本那一台）；此時**不會**自動開啟任何內容 | `machine_id`(連結裡的 A 欄值), `device` |
| `share_link_target_missing`（v24） | 分享連結的 `?id=` 永久ID跟 A 欄流水號都找不到對應機台（已下架/刪除） | `machine_id`, `device` |
| `a2hs_engagement_met`（v21，⚠️ v31 停用） | ~~累計查看詳情達 3 次，或單次停留超過 20 秒（兩者擇一）~~——PWA 移除後不再觸發，僅供查歷史資料 | `reason`(cumulative_views/dwell_time), `platform` |
| `a2hs_banner_shown`（v21，⚠️ v31 停用） | ~~加到主畫面 banner 實際顯示~~——PWA 移除後不再觸發，僅供查歷史資料 | `platform`(android/ios_safari/ios_in_app) |
| `a2hs_banner_dismissed`（v21，⚠️ v31 停用） | ~~使用者關閉 banner~~——PWA 移除後不再觸發，僅供查歷史資料 | `reason`(close_x/ack) |
| `a2hs_prompt_result`（v21，⚠️ v31 停用） | ~~Android 原生安裝視窗的使用者選擇~~——PWA 移除後不再觸發，僅供查歷史資料 | `outcome`(accepted/dismissed), `platform`(固定 android) |
| `pwa_installed`（v21，⚠️ v31 停用） | ~~`appinstalled` 觸發（PWA 安裝完成）~~——PWA 移除後不再觸發，僅供查歷史資料 | `platform`, `source`(a2hs_banner/native_browser_ui) |
| `pwa_launch_mode`（v21，⚠️ v31 停用） | ~~每次頁面載入判斷 standalone/browser 開啟~~——PWA 移除後不再觸發，僅供查歷史資料 | `mode`(standalone/browser) |
| `sort_change`（v22，v30.2 曾新增 `end_date_desc`，v35.1 移除、新增 `start_date_asc`） | 選擇排序方式並實際套用（距離排序需等定位成功才觸發，選了但定位失敗不算） | `sort_key`(end_date_asc/start_date_asc/distance_asc/distance_desc), `device` |
| `geo_permission_result`（v22） | 距離排序觸發 `navigator.geolocation` 定位請求後取得結果的當下 | `geo_result`(granted/denied/timeout/unavailable), `device` |
| `changelog_open`（v27） | 打開更新日誌 modal/sheet | `source`(header_desktop/header_mobile_list), `device` |
| `changelog_close`（v27） | 關閉更新日誌 modal/sheet | `method`(x_button/backdrop_click), `device` |
| `sort_panel_open`（v30.3） | 打開排序 dropdown（桌機）或 bottom sheet（手機） | `device` |
| `sort_panel_close`（v30.3） | 使用者主動關閉排序面板/sheet，且面板原本真的是開著的（`toggleDesktopSortPanel()`/`closeDesktopSortPanel(method)`/`closeMobileSortSheet(method)` 內部都會先檢查 `wasOpen`）；選了排序選項導致的自動收合**不算**，那個時間點已經有 `sort_change` 記錄，重複記一次沒有額外資訊 | `method`(toggle_button/outside_click/switch_panel/x_button/backdrop_click), `device` |
| `search_clear`（v30.3） | 點擊搜尋框的清除（X）按鈕；桌機/手機兩個輸入框各自的清除鈕都會觸發（因為兩邊 value 是同步的，清一邊等於兩邊都清空，但只算使用者實際點擊的那一顆按鈕） | `source`(desktop_toolbar/mobile_toolbar), `device` |
| `grid_modal_close`（v30.3，⚠️ 彈窗改成地點頁後不再送出） | 關閉列表模式的機台詳情彈窗（grid modal）；`method` 判斷邏輯比照 `changelog_close`：background 點擊時 `closeGridModal(event)` 有傳事件物件、X 按鈕 `closeGridModal()` 沒有傳 | `method`(x_button/backdrop_click), `device` |
| `character_tag_click`（v33.4 新增） | 點擊機台詳情彈窗（grid modal）／地圖詳情面板（桌機側邊欄／mobile bottom sheet）的「作品」標籤，篩出同作品所有機台 | `character`, `machine_id`, `source`(grid_modal/map_detail_panel), `device` |

**追蹤時的保護機制**（避免程式自動觸發的行為污染數據）：
- `filter_result` / `filter_clear`：沒有套用任何篩選時不記錄（純搜尋、初始狀態、清除已經是空的都不算）
- `filter_panel_close`：`clearAllFilters()` 導致的關閉、視窗 `resize` 導致的自動收合，都透過 `skipTracking` 參數明確跳過
- `sheet_toggle`：只在 `initBottomSheet()` 裡真正的拖拉手勢分支（`touchend`）觸發，且只在層級真的改變時才記錄；程式化的高度變動（`applySheetLevel()` 被搜尋展開、篩選重置、關閉詳情等邏輯呼叫）不埋事件，避免這些自動觸發污染數據
- `sheet_auto_expand`（v23）：只在「原本在 peek、且這次篩選/搜尋有結果」這個分支觸發；已經在 mid/full 時篩選/搜尋不會觸發（維持原本高度，也不記錄）
- `detail_panel_close`（v23）：`closeDetailPanel(forcePeek, method)` 只有在**沒有** `forcePeek`、**有** `method`、且 `sheetLoc` 非空（真的正在看某台機台詳情）時才記錄；篩選/搜尋改變觸發的 `forcePeek` 重置、或根本沒開任何東西時點空白處，都不算數，避免跟 `filter_result` 那類事件重複計數同一次操作
- `geo_permission_result`（v22）：只有實際呼叫 `navigator.geolocation.getCurrentPosition()` 才會觸發。已知拒絕過（`localStorage` 的 `geo_permission_denied`）之後直接顯示提示、不再呼叫 API，這種情況不會產生事件——這代表這個事件反映的是「呼叫嘗試次數」的授權率，不是「不重複使用者」的授權率，兩者會有落差
- 所有自訂參數（`filter_type`、`source`、`device`、`result_count` 等）要在 GA4 後台「管理 → 自訂定義 → 自訂維度」手動註冊，才能在標準報表/Explore 查詢；v23 新增的 `sheet_auto_expand`（無自訂參數，只有標準的 `device`）已註冊，`detail_panel_close` 的 `method`（維度名稱：「關閉方式」）**v30.3 稽核截圖確認已經註冊完成**，下方 v24 清單那條「尚未註冊」已過時，見 v30.3 章節更新

**v24 待完成清單**（GA4 後台「管理 → 自訂定義 → 自訂維度」）：
- ~~`method`（`detail_panel_close` 專用，v23 起）：全新參數，尚未在 GA4 後台註冊~~ → **已於 v30.3 確認註冊完成**（維度名稱「關閉方式」），見下方 v30.3 章節
- `view`（`share_link_opened` 專用）：全新參數，尚未在 GA4 後台註冊
- `trigger`（`data_refresh_error` 專用）：全新參數，尚未在 GA4 後台註冊
- `device` 維度說明文字待更新：v24 起值從 mobile/desktop 擴充為 mobile/mobile_pwa/desktop/desktop_pwa，GA4 後台自訂維度的說明文字需手動更新

**v27 待完成清單**：
- 「GA4 事件追蹤表」資料庫新增 `changelog_open`／`changelog_close` 兩筆記錄；`新增版本`跟`觸發位置`的 schema 選項裡還沒有「v27」跟「更新日誌 Modal/Sheet」，需要手動到資料庫設定裡加選項（工具權限沒有 `update-data-source`，沒法自動加）
- `Sheet 狀態`（`state`）說明文字待更新：目前後台還寫舊的 open/peek，應改為 peek/mid/full/content
- `觸發來源`（`source`）說明文字待更新：目前後台列出的 source 值有部分已過時（如 map_popup、map_list），需修正為實際值
- 「GA4事件追蹤表」資料庫（v27）：`changelog_open`/`changelog_close` 已新增記錄，但「新增版本」跟「觸發位置」schema 選項裡還沒有「v27」跟「更新日誌 Modal/Sheet」，需手動到資料庫設定裡加選項（工具權限沒有 `update-data-source`，無法自動加）

**v30.3 待完成清單**：
- `sort_panel_open`／`sort_panel_close`／`search_clear`／`grid_modal_close` 這四個新事件**沒有引入任何全新的參數名稱**——都是沿用既有的 `method`、`source`、`device`，不用新增自訂維度。截圖核對 GA4 後台「自訂定義」後確認：`method`（關閉方式）、`source`（觸發來源）、`device`（裝置類型）都已經註冊過，四個新事件不用等任何維度註冊就能在報表上查得到
- 但有 **3 個既有維度的「說明」欄位文字沒有跟著新值更新**，內容還停在舊版本，需要去 GA4 後台手動編輯：
  - **排序方式**（`sort_key`）：目前只寫 `end_date_asc/distance_asc/distance_desc`，缺 v30.2 新增、v35.1 已移除的 `end_date_desc`，也缺 v35.1 新增的 `start_date_asc`——回頭補charts說明文字時直接寫最終值（`end_date_asc/start_date_asc/distance_asc/distance_desc`），不用把已經移除的 `end_date_desc` 也列進去
  - **觸發來源**（`source`）：截圖看不到完整內容，但至少缺 `search_clear` 沿用的 `desktop_toolbar`/`mobile_toolbar`（這兩個值其實 `search_box_focus` 早就在用，只是說明欄位本來就沒寫全，之前沒發現）
  - **關閉方式**（`method`）：截圖顯示到 `x_button/backdrop_click/empty_map...` 就被截斷，缺 v30.3 新增的 `toggle_button`/`outside_click`/`switch_panel`
- 「GA4 事件追蹤表」資料庫需要新增這四筆記錄（工具權限沒有新增資料庫 row 的操作，需人工在 Notion 裡加）——**已於 v30.3 完成**，四筆都已新增

**v30.6 待完成清單**：
- `share_link_legacy_fallback` 沒有引入新的參數名稱（沿用既有的 `machine_id`、`device`），不用新增自訂維度，但「GA4 事件追蹤表」資料庫需要新增這筆記錄（工具權限沒有新增資料庫 row 的操作，需人工在 Notion 裡加）

**v30.8 待完成清單**：
- `search_url_restored` 這個全新事件需要到 GA4 後台「管理 → 自訂定義 → 自訂維度」註冊 `has_keyword`／`has_filter`（`view`/`device` 都是既有維度）
- 「GA4 事件追蹤表」資料庫需要新增這兩筆記錄（工具權限沒有新增資料庫 row 的操作，需人工在 Notion 裡加）

**⚠️ `addEventListener` 直接傳函式參照的坑**：`addEventListener('click', someFn)` 會把 `event` 物件當作 `someFn` 的第一個參數傳入。如果 `someFn` 的第一個參數是拿來控制邏輯用的（例如 `skipTracking`），會被 `event` 物件（永遠 truthy）誤判，導致邏輯整個相反卻不會報錯。要嘛改用箭頭函式包一層再傳（`addEventListener('click', () => someFn())`），要嘛該參數不要放在第一位。
- **v30.3 實例**：補 `sort_panel_close` 埋碼時，`closeMobileSortSheet` 從無參數改成吃 `method` 參數，而 `sortSheetClose`/`sortSheetOverlay` 原本的寫法正好是 `addEventListener('click', closeMobileSortSheet)` 這種直接傳函式參照的寫法——改參數簽章前就先抓到、順手改成箭頭函式，沒有實際踩雷上線，但差一點就是本文件警告的那個坑

**`data-machine-id` 屬性**：grid 卡片、地圖 popup、詳情 modal 的容器上都有這個屬性，`lightbox_open` 事件靠 `e.target.closest('[data-machine-id]')` 反查回是哪個機台，不用在每個開圖的地方各自傳一次 id。

### 圖片 URL 處理
- `driveUrlToImage(url)`：Google Drive 連結轉換為 `thumbnail?id=...&sz=w800`（`uc?export=view` 已被 Google 封鎖）
- Cloudinary 連結加上 `/upload/w_800,q_auto,f_auto/` 最佳化參數
- 建議優先使用 Cloudinary，Drive 直連長期不穩定

### 訪客計數 Banner
- 位置：`#topBar` 內、header 正上方，全寬，文字置中；v26 起併入 `#topBar`，mobile 列表模式下跟 header/toolbar/filter-bar 一起滑動隱藏/顯示（見下方「#topBar 滑動隱藏（v26 新增）」）
- **v30 起改用自架 Cloudflare Worker + KV**，取代原本的第三方 `counterapi.dev`（免費服務沒有 SLA，隨時可能停用/改規則，換成自己架的服務完全掌控在自己手上）
  - Worker 原始碼：`worker.js`；部署設定：`wrangler.toml`（KV binding `VISITOR_KV`）；不放在 `SHELL_ASSETS`，是獨立部署到 Cloudflare 的服務，不隨主站 Vercel 部署走
  - API：`GET https://visitor-counter.gillsponge-601.workers.dev/`（每次載入累加 KV 裡的數字 +1 並回傳目前值），`visitor.js` 負責呼叫並寫進 DOM
  - 手動改數字（例如接續舊系統累積的數字）：`GET /reset?value=N&secret=xxx`，`secret` 存在 Cloudflare Worker 的 Secret（`RESET_SECRET`），不寫死在程式碼或 git 裡；v30 上線時用這個端點把數字從 0 接續設回舊系統累積的 2000
- 計數方式：page view（非 unique visitor）；曾討論過要不要用 `localStorage` 旗標做「同一瀏覽器不重複計」，結論是不做——現有語意就是「次數」而非嚴謹去重，真要看 unique visitor 直接查 GA4 後台的「使用者數」即可，不必為了公開 banner 多背一套邏輯
- API 失敗時 banner 靜默隱藏，不影響其他功能
- **v35.2 修正：`events-app.html` 補齊 `app.html` 原本就有的固定高度寫法，順便修掉訪客數在活動頁永遠顯示不出來的 bug**——`app.html` 的 `#visitorBanner` 本來就是 inline `visibility:hidden`；`events-app.html` 複製貼上時留成 `display:none`。`js/visitor.js` 抓到人數成功時只會把 `visibility` 切成 `visible`，從沒動過 `display`：行內 `display:none` 優先度比 class 的 `display:flex` 高、也不受 `visibility` 影響，`events-app.html` 這顆 banner 因此不管 API 有沒有抓到人數都一直是 `display:none`，等於永遠顯示不出來（只有失敗分支 `style.display='none'` 有效果）。修法是把 `events-app.html` 也改成 `visibility:hidden`：CSS 預設的 `display:flex` 讓它從一開始就佔著版面空間，只是視覺上先隱形，不會在人數抓取成功那一刻才讓 `#topBar`/`#eventsTopBar` 高度跳動；`js/visitor.js` 邏輯本身不用改。這個改動連帶讓「#topBar 滑動隱藏」機制不再需要 `ResizeObserver` 持續監看，見下方該章節條目
- **⚠️ v22 修正：曾被 SW 誤快取導致數字凍結**——`sw.js` 的 `fetch` handler 裡，`isDataRequest`／`isImageRequest` 都判斷不到的請求會全部掉進最後的 catch-all，用 `cacheFirst(request, SHELL_CACHE)` 處理，counter API 也符合這個條件，導致第一次呼叫後就被快取住，之後每次 refresh 都拿到快取的舊回應，人數永遠不會增加。修法是新增 `isNoCacheRequest(url)`，符合的請求直接 `fetch(request)` 繞過快取，不進 `cacheFirst`；v30 換 Worker 後，判斷式裡的網域同步從 `api.counterapi.dev` 改成 `visitor-counter.gillsponge-601.workers.dev`

### #topBar 滑動隱藏（v26 新增）
- **範圍**：header + toolbar + `#filterBar` + 訪客計數 banner 包成 `#topBar` 一個 wrapper；只在 `max-width: 900px`（v33.4 前為 768px）**且** `body:not(.map-view)`（列表模式）生效——地圖模式下 `#topBar` 維持原本 static flow，`position`／高度完全不受影響，因為 `map.js` 的 mobile bottom sheet `full` 高度是動態貼齊 filter-bar 下緣算出來的（見「Mobile Map Bottom Sheet」），改動這個會牽一髮動全身
- **實作方式**：`#topBar` 在生效範圍內改 `position: fixed; top:0`，用 `transform: translateY(-100%)` 做隱藏，而不是 `max-height` 動畫——`max-height` 過渡時，畫面高度會先跟著實際內容走、直到動畫值低於內容高度才「突然」開始收合，觀感是「捲了一段才卡一下才開始消失」，`transform` 沒有這個問題
- **滑動判斷邏輯**（`js/scroll.js`，監聽 `#gridView` 的 `scroll`，不是 window scroll，因為捲動容器是 `#gridView` 本身）：
  - 往下滑：累積 delta 超過 `HIDE_THRESHOLD`（8px）才隱藏，避免手抖誤觸
  - 往上滑：delta 一有負值就立刻顯示，不設門檻（對應「哪怕滑一點點」的需求）
  - 捲動位置在 `TOP_SAFE_ZONE`（頂部 24px）內一律強制顯示，避免捲到頂端時因為零星 delta 抖動
- **`#gridView` 的 `padding-top`**：因為 `#topBar` 變成 `fixed`（脫離文件流），`#gridView` 要保留對應高度避免第一批卡片被蓋住，寫成 `calc(12px + var(--top-bar-height, 0px))`；`--top-bar-height` 這個 CSS variable 由 `js/scroll.js` 動態量測 `#topBar.getBoundingClientRect().height` 寫入，**不是寫死的數字**
  - **量測時機的坑（v35.2 修正）**：訪客計數 banner 原本是非同步出現的（`visitor.js` 抓到人數後才把 `display:none` 打開），如果只在 `resize` 時重新量測，banner 突然跳出來的那一瞬間高度會沒跟上、內容被蓋住一小段；當時改用 `ResizeObserver` 直接盯 `#topBar` 本身的尺寸變化解決。v35.2 起 banner 改成一開始就用 `visibility:hidden` 保留固定高度（見「訪客計數 Banner」章節），不再有「內容非同步出現、高度中途變動」的情況，`ResizeObserver` 因此拿掉，`updateTopBarHeight()` 改成只在 `initTopBarScroll()` 初始化跟 `window resize`（手機/桌機斷點切換）時重算；KADO 不需要處理裝置旋轉這種情境，這裡的 resize 監聽單純是給斷點切換用的。如果之後又出現會動態改變 `#topBar` 高度的內容，再視情況加回 `ResizeObserver`
- **`setView()` 切換時**：呼叫 `resetTopBarScrollState()`（`js/scroll.js` export），確保切到地圖模式或切回列表時 bar 狀態一定重置成可見、高度重新量測乾淨，不會殘留「切換前恰好處於隱藏狀態」的殘影
- **z-index**：`#topBar` 用 `250`，比 header 原本的 `200` 高一點但遠低於 filter/sort sheet（2200/2201）跟各種 modal（9999+），不會蓋過那些主動觸發的互動層，見「面板/sheet 疊層順序」段落，之後新增 fixed 定位元素記得先看這裡列的所有 z-index 值
- **mobile 列表模式間距（v26 調整）**：filter-bar 底部到第一張卡片的距離，從原本 `.filter-bar` 的 `padding-bottom: 12px` + `#gridView` 的 `padding-top: 12px` 疊加成 24px，改成只留 `#gridView` 自己的 12px——`body:not(.map-view) .filter-bar { padding-bottom: 0; }`，只在列表模式生效，地圖模式的 `.filter-bar` 維持原本 12px（`full` sheet 高度計算依賴這個值，不能動）
- **GA**：評估過不加新事件——這是捲動手勢驅動的連續 UI 動畫，跟現有事件（`view_toggle`、`card_click` 等）對應「明確使用者意圖」的性質不同，硬加會產生大量低價值事件，還會排擠 GA4 免費額度裡真正重要事件的採樣

### Header 順序（PC）
`最後更新時間 ｜ 回報表單 ｜ 更新日誌 　[列表][地圖]`（v27 起新增「更新日誌」）

- **窄螢幕修正（v32）**：`<412px`（例如 iPhone SE）header 右側多了活動入口圖示後標題沒地方喘息，`@media (max-width: 412px)` 把 `.logo h1 span`（副標題「抽卡機在哪」）隱藏，只留「KADO！」品牌字，避免標題被壓到換行或截斷
- mobile header 的 `padding` 從 `20px` 改成 `20px 20px 20px 12px`（左邊縮窄），配合新增的 FAB 騰出空間

### 更新日誌（v27 新增）
- `js/changelog.js`：讀取根目錄 `changelog.json`、渲染條目列表、開關 modal/sheet、觸發 GA event
- `changelog.json`（根目錄，跟 `manifest.json` 同層）：`date`/`version`/`text` 三欄，`text` 可為字串（單筆）或陣列（同天多筆，各自變成一個 bullet），`version` 純內部對照用、不顯示給使用者
- `index.html`：桌機 header 的「最後更新｜回報表單」後方新增「更新日誌」連結；手機列表模式上方同一排的 meta 資訊也同步加上；新增獨立的 `changelog-overlay`/`changelog-panel` 彈窗結構——刻意不共用既有的 `grid-modal`（機台詳情，寬度太窄）跟 `filter-sheet`（篩選排序 bottom sheet，多段拖曳太複雜），另起一套簡單版：桌機置中 modal（`max-width: 480px; max-height: 80vh`）、手機純 CSS media query 切成貼底單一高度 sheet（`max-height: 70vh`），不做拖曳/snap 手勢
- 標題下方加一行 `made by @yywggwyy` 署名（Space Mono，灰字）
- **z-index**：2300，蓋過 filter/sort sheet（2200/2201）（v31 起 A2HS banner 已移除，不再是排序考量之一）
- **⚠️ 開發時踩過的坑**：mobile 版原本只把 `.header-right .report-link` 跟 `.header-divider` 列入隱藏清單，沒把新的 `.changelog-link` 也列進去，導致桌機那顆連結在手機 header 上跟著跑出來、跟手機列表列的那顆重複——已補上隱藏規則
- `sw.js`：新增 `isChangelogRequest()` 判斷，讓 `changelog.json` 走 network-first（見「Service Worker 快取版本管理」v27 條目）
- GA4 事件：`changelog_open`（`source`: header_desktop/header_mobile_list，`device`）、`changelog_close`（`method`: x_button/backdrop_click，`device`）；GA4 後台「新增版本」跟「觸發位置」schema 選項還沒有「v27」跟「更新日誌 Modal/Sheet」，需手動到資料庫設定加選項（工具權限沒有 `update-data-source`，無法自動加）

---

## 活動行事曆頁（`events.html`，v32 新增，v33 起隨機台頁互相連結，v33.1 補上作品欄位／分享 OG 圖，v33.3 相關機台卡片列補左右箭頭，v33.4 初始載入效能修正＋搜尋結果分享連結）

跟 `app.html` 是完全獨立的頁面（同分頁導航過去，不是 overlay/modal），header logo／右下角 FAB 互相導覽。整理「非常駐機台」的實體活動（動漫快閃店、聯名展覽、簽名會、CAFÉ／餐廳聯名、特典活動），資料來自同一份 Google Sheet 的另一個分頁（欄位規格見上方「Google Sheet 欄位」章節旁的活動分頁說明，或 `spec.md`）。

### 為什麼是獨立頁面、獨立一批模組
`main.js` 頂層會連帶載入 `filters.js`／`sort.js`／`map.js`／`scroll.js`，這些模組初始化時都預期 `app.html` 才有的 DOM（例如 `#filterSheetOverlay`、`#sortSheetOverlay`）。若 `events.js` 直接 `import` 這條鏈，在 `events.html` 上執行會直接噴錯、整條 import chain 中斷，行事曆畫不出來。因此拆成完全獨立的一批檔案：`events.js`（頁面邏輯，不 import `main.js`）、`events-data.js`（資料層，fetch 活動分頁 CSV）、`events-header.js`（抓「最後更新」時間戳，不需要 `main.js` 整份協調邏輯；v32.1 起同時 fetch 機台分頁比較時間戳，見「最後更新元素」）、`events-scroll.js`（手機版頂部 bar 滑動隱藏，照抄 `scroll.js` 但要盯 3 種子模式的捲動容器）。

### 共用工具搬遷到 `utils.js`
以下邏輯原本各自定義在不同檔案，因為 `events.js` 也需要用、又不能拖進 `main.js`/`grid.js` 那條鏈，搬到零依賴的 `utils.js`，行為完全不變，`grid.js`/`main.js` 改成從 `utils.js` import 同一份：
- `TW_CITY_ORDER`（原在 `filters.js`）
- `getEndDate()`／`getEndingBadge()`（原在 `grid.js`）——`period` 欄位沿用跟 `limited` 一樣的 `"yyyy/MM/dd～yyyy/MM/dd"` 格式，直接複用同一套判斷，不重寫
- `driveUrlToImage()`（原在 `main.js`）
- `haversineKm()`（原在 `grid.js`）——拼貼模式距離排序取「一組活動裡離使用者最近的那個地點」也要用

**v35.2 新增兩組**（跟上面這批「events.js 也要用」的理由不同：這兩組是 `js/main.js` 跟 `js/events-header.js` 之間的重複，不是首頁 chain 跟 events.js 之間的重複，但一樣是零依賴的純邏輯，適合放進 `utils.js` 共用，不受「events.js 不能 import main.js」那條限制）：
- `to24Hour()`／`parseUpdateDate()`／`buildLastUpdatedText(machineRaw, eventsRaw)`（原各自在 `main.js`／`events-header.js`）——「最後更新」時間格式轉換跟兩欄比較、組出顯示文字的邏輯，詳見「最後更新元素」章節 v35.2 條目
- `MACHINE_TYPE_BADGE_ICON`／`machineTypeClass(type)`（原各自在 `grid.js`／`main.js`／`map.js`／`events.js`）——抽卡機/相卡機徽章圖示跟顏色 class 判斷，`map.js` 裡地圖 marker 專用的 `MARKER_ICON_SVG` 是屬性不同的另一組圖示，刻意不共用，詳見「Icon 系統」章節 v35.2 條目

**v35.2 再新增一組**（跟上面兩組理由相同，`main.js`／`events.js` 之間的重複，零依賴純 DOM 操作）：
- `createLightbox(overlayId, imgId)`（原各自在 `main.js`／`events.js`，回傳 `{ open, close }`）——Lightbox「設定 `img.src`、toggle overlay 的 `show` class」這段核心開關邏輯，兩邊各自呼叫一次拿獨立實例，只共用這一小段，呼叫端的 GA 事件與綁定方式（機台版 inline onclick＋`window` 掛載／events 版 `addEventListener`）刻意不一起搬，詳見「圖片放大 Lightbox」章節的 v35.2 補記

`grid.js` 開頭額外重新 `export { getEndingBadge }` 一次，是因為 `main.js` 既有 `import { getEndingBadge } from './grid.js'` 語句，這樣改動範圍只在 `grid.js`/`utils.js`，不用連帶改 `main.js` 的 import 來源。

### 共用 UI 元件抽出：`filter-widget.js` / `sort-widget.js`

> v45 起篩選改用 `js/ui/search-panel.js`，`filter-widget.js` 已刪除；`sort-widget.js` 照用。下面關於篩選的部分是歷史紀錄。
首頁的篩選/排序 pill＋桌機下拉面板＋手機 bottom sheet 這整套 UI 渲染／開合／換行後量寬／GA 事件邏輯，跟 `events.js` 的篩選/排序需求幾乎一模一樣，直接從 `filters.js`／`sort.js` 抽成兩個通用元件：
- `createFilterWidget({ config, getOptions, state, barEl, sheetOverlayId, ..., isMobileLayout, onChange, gaPrefix, onTogglePanel, onOpenSheet, onOutsideClose, onResizeClose })` — 「資料從哪來」「選完要做什麼」「選取的意義是什麼（未選=全部 or 未選=都不顯示）」「要不要跟排序面板互相關閉」全部透過參數/callback 注入，元件本身只管畫 UI、開合、量寬、送 GA
- `createSortWidget({ options, initialKey, sheetOverlayId, ..., isMobileLayout, onChange, gaPrefix, onTogglePanel, onOpenSheet, onOutsideClose, onResizeClose })` — 差異：排序選項是垂直清單不換行，不需要量寬機制；多一套定位權限流程（`geoPermissionDenied`／`requestUserLocation`／`GEO_ERROR_MESSAGES`），這塊是排序元件獨有

`filters.js`／`sort.js`（首頁）跟 `events.js`（行事曆頁）各自呼叫 `createXxxWidget()` 建立**自己的一份實例**，掛在各自的 DOM id 上，兩份實例互不相干；`sort-widget.js` 的 DOM id（`sortBtn`/`sortPanel`/...）是寫死字串，因為一個頁面只會有一個排序元件實例，不像篩選元件同一頁有機台/IP/縣市三組、需要 `data-key` 動態區隔。

首頁 `filters.js`／`sort.js` 現在只保留：首頁專屬的選項資料計算（`buildFilterOptions`）、跟 `main.js`/`grid.js`/`map.js` 的串接（`applyFilters`／`sortLocations`／`renderMapLocations`）、跟對方（篩選 ⇄ 排序）面板互相關閉的 hook。

### 資料分組：同一檔活動在多地點
Sheet 仍是「一列＝一個地點」，畫面渲染前用「標題＋期間」把同一檔活動的多個地點合併成一組（group）——月曆橫幅／當日活動清單／拼貼卡片／詳情 Modal 都吃 group。分組 key（`g0`/`g1`...）用 `ensureGroupKeyMap()` 在第一次用到時從**未經篩選**的 `allEvents` 算一次，不受篩選狀態影響（避免篩選切換時同一組的 key 對不起來），也不直接拿標題字串當 key（避免標題含逗號等字元打斷 `data-group-key` 屬性值）。這是務實做法，不用改 Sheet 結構；真的遇到「兩檔不同活動剛好同標題同期間」的巧合，建議加一欄專用的「活動群組ID」取代字串比對。

### 機台⇄活動自動比對（v33，`js/event-match.js`）
不新增 Google Sheet 欄位，機台「店名＋期間限定」對活動「標題＋期間」做正規化字串比對；`app.html`（`main.js`／`map.js`）跟 `events.html`（`events.js`）共用同一份 `js/event-match.js`，不各自複製一份——這條規則屬於單一事實來源很重要的類型，機台端判斷「這台有沒有活動」、活動端判斷「這個地點有哪些機台」，兩邊各自維護一份、改一邊忘記改另一邊，會出現互相矛盾的結果且不容易發現。

**`normalizeForMatch()`**：`String.normalize('NFKC')`（全形英數轉半形）+ 正規表示式去除空白／全形半形括號／常見標點，轉小寫。比對前雙方欄位都先跑這個函式，避免全半形或標點差異造成比對失敗。

**`matchMachineToEventRow(machine, eventRows)`**：
- `hasNoEventLinkTag(machine.note)` 為真直接回傳 `null`（見下方排除標記）
- 用正規化後的 `title`+`period` 篩出候選（`eventRows.filter(...)`）；候選 0 筆回傳 `null`，1 筆直接回傳該筆
- 候選 >1 筆（同一檔活動在多地點開）依序用「篩到剩一筆就採用」的邏輯縮小範圍，不是同時 AND 三個條件：
  1. `machine.city === ev.city`（縣市完全一致）
  2. `ev.venue.includes(machine.venue) || machine.venue.includes(ev.venue)`（場地子字串互相包含，兩邊填法不一定對稱，誰包含誰都算）
  3. `haversineKm()` 取最近的一筆（雙方都要有合法經緯度才會跑這段）
  - 三段都沒篩出唯一結果 → 回傳 `null`（寧可不標，不要標錯，貫穿整套邏輯的原則）

**`findRelatedMachines(eventRow, machines, groupLocations)`**：反向查詢用，`events.js` 呼叫時一定要傳完整 `group.locations`（不能只傳 `eventRow` 自己一筆），否則多地點活動裡，同標題同期間的機台會被每個地點都判定成相關——內部對每個候選機台重跑一次 `matchMachineToEventRow(m, groupLocations)` 做消歧，只留下 `match.id === eventRow.id` 的。

**手動排除標記**：`NO_EVENT_LINK_MARK = /[【\[]\s*不連結活動\s*[】\]]/`，機台備註欄位（N 欄）符合就永遠跳過自動比對，不管標題/期間多相似；`stripNoEventLinkTag()` 在顯示備註文字時把標記本身拿掉（全域版 regex `replace`），使用者看不到標記文字。

**渲染／埋碼串接**：
- `machineTitleHtml(loc, { className, source })`（`main.js`/`map.js` 共用渲染函式）：比對到活動時標題變成 `<a class="event-title-link">`，inline `onclick="trackEventTitleClick(...)"` 送 `event_title_click`（比照既有的 `trackGmapsClick` 寫法，掛在 `window` 上——因為 `main.js`／`map.js` 兩邊渲染出的 HTML 都要能呼叫到，函式本身只在 `main.js` 定義一份）
- `relatedMachinesHtml()`（`events.js`）：每張卡片加 `data-machine-id` 屬性，`bindLocationSectionEvents()` 內用 `addEventListener` 送 `related_machine_click`，寫在同函式既有的 `gmaps_click`／分享按鈕綁定旁邊，同一套綁定時機
- 兩個事件的參數細節見下方「GA4 事件（活動行事曆專屬）」

**兩個跨頁連結都同頁跳轉（v43.1 起）**：`machineTitleHtml()` 的機台標題連結（機台→活動）與 `relatedMachinesHtml()` 的相關機台卡片連結（活動→機台）都沒有 `target="_blank"`。v35.4～v43 之間桌機的相關機台是另開分頁，Gill 在 v43.1 要求改成同頁。

**已知限制**：兩檔不同活動剛好「標題完全一樣、期間也完全一樣」時，比對規則本身無法區分是巧合還是同一檔活動，目前沒有防呆機制（機率低，暫不處理）。

### 活動多作品／IP 支援（v34 新增）
活動的「作品（IP）」欄位（J 欄）原本假設一活動只有一個 IP，但實際上聯名快閃常常同時掛 2～10+ 個 IP，一路貫穿資料層、卡片、Modal、搜尋、篩選四處，這次改成陣列：

- **`js/events-data.js`（`loadEvents()`）**：J 欄原始字串用頓號「、」拆開（不是逗號——CSV 本身用逗號分隔欄位，`parseCSVRow` 雖然有處理引號內逗號，但頓號更不容易讓填表的人跟真正的欄位分隔搞混）：
  ```js
  const characters = String(cols[COL.character] || '').split('、').map((s) => s.trim()).filter(Boolean);
  ```
  回傳物件同時保留 `character: characters[0] || ''`（單數、給還沒逐一改用陣列的舊程式碼 fallback 用）跟 `characters`（完整陣列）。舊資料（單一 IP、沒有頓號）解析後 `characters` 是長度 1 的陣列；空值則是空陣列——所有用到的地方都要 `|| []` 防呆。
- **`js/events.js` `visibleEvents()`**：關鍵字搜尋跟 IP 篩選都改成看 `ev.characters` 整個陣列（`.some()`），篩選邏輯是「選中的 IP 清單裡，有任一個出現在這個活動的 `characters` 陣列」的 OR 邏輯（不是要求同時符合全部選中的 IP，符合一般多選篩選直覺）；`ipOptions()` 篩選選項來源也改成 `allEvents.flatMap((ev) => ev.characters || [])` 先攤平再去重。
- **活動詳情 Modal（`characterChipsHtml()`）**：跟原本單一 IP 一樣維持「文字＋底線連結」呈現，刻意不做成 pill——這裡是完整資訊頁，pill 色塊比較適合摘要性質的卡片，Modal 一排色塊反而顯得擁擠。`MODAL_CHARACTER_LIMIT = 4`：4 個以內全部攤開、用「、」連接；超過 4 個時只顯示前 4 個，其餘包進 `.character-chips-rest`（`[hidden]`）並補一個「+N 個作品」按鈕（`#eventDetailCharacterToggle`）可展開/收合。**收合狀態刻意不顯示任何省略符號**（曾經一度用「...」表示還有更多，後續依 Gill 指示移除，因為看起來像被截斷或出錯）——分隔用的「、」本身也用一個獨立 `<span id="eventDetailCharacterSep" hidden>` 包起來，預設 `hidden`，展開時 `hidden` 屬性連同 `.character-chips-rest` 一起打開，不用改 `textContent` 塞字串。每個作品名稱各自是一個 `.popup-character-link` 按鈕，各自綁定點擊事件（`bindLocationSectionEvents()`），點哪個就呼叫既有的 `filterEventsByCharacter()` 篩出同作品的所有活動（沿用「活動詳情 Modal 作品標籤點擊快速篩選」既有機制，不用重寫）。展開/收合這個互動本身新增 GA4 事件 `character_chips_toggle`（`expanded`, `event_id`, `source`, `device`），跟點作品名稱本身觸發的既有 `character_tag_click` 是兩個不同事件，職責不同（一個是「篩選」意圖、一個是「看更多」意圖）。
- **拼貼卡片（`eventListCardHtml()`／`characterTagsForCard()`）**：`CARD_CHARACTER_LIMIT = 1`，卡片固定只顯示 1 個代表作品 tag，其餘數量合併顯示成同一個 pill 裡的淡化「+N」文字（`.tag-more-text`，`font-size:14px; color:var(--fill-gray-64)`，沒有自己的底色/邊框，視覺上就是同一顆 tag pill 裡的次要文字），例如「美少女戰士 +4」——不是另外開一個 pill、也不是卡片外面另起一行文字。理由跟「固定顯示數量、不依內容長短動態調整」一致：同一個 grid 裡卡片高度要盡量對齊，IP 數量落差太大時全部展開會破壞版面。多地點活動先把每個地點的 `characters` 攤平去重（`[...new Set(group.locations.flatMap((l) => l.characters || []))]`，保留第一次出現的順序，也就是 Sheet 填寫順序決定誰排最前面）；若使用者當下有套用作品／IP 篩選（`eventsFilterState.ip` 非空），`characterTagsForCard()` 會把「命中篩選條件」的 IP 排到最前面當代表，卡片才能一眼對上「為什麼會出現在篩選結果裡」，不用點進 Modal 確認。
- **討論過程中的設計調整**：Modal 內作品呈現最初考慮做成 pill chip，後來依 Gill 指示改回文字連結；卡片摘要則相反方向，從「顯示 2 個 pill + 文字 +N」收斂成「1 個 pill + 合併在同個 pill 裡的 +N」；Modal 收合狀態的「...」後續確認整個移除，不用任何符號表示還有更多。

### 快速篩選 pill：今日活動／有抽卡 / 相卡機（v34 新增）
`events.html` 篩選列新增兩顆快速篩選按鈕：「今日活動」（`start <= 今天 <= end`，篩掉還沒開始／已結束的活動）跟「有抽卡 / 相卡機」（該活動透過既有的機台⇄活動自動比對 `findRelatedMachines()` 能找到至少一台相關機台）。討論時排除掉「進行中／未開始」這種時間篩選，因為活動本來就已經照時間排序在最前面，篩這個沒有實質意義。

- **視覺沿用 `.filter-pill`**：跟類型／作品／縣市三顆篩選 pill 共用同一套樣式，不是另外做一組 checkbox；純粹點擊 toggle active（再點一次＝取消），active 時顯示跟 `filter-widget.js` 同一套 `.pill-clear`（✕）清除圖示，圖示本身包在按鈕內（`.pill-icon`），點擊會直接觸發按鈕自己的 click（toggle off），不需要另外攔截事件。
- **DOM 位置**（v45 起兩顆直接寫在 `events-app.html` 的 `.events-quick`，不再用 JS 搬動，`positionQuickFilterGroup()`、`quickPillRefs` 已刪除，以下是歷史紀錄）：靜態 HTML 裡 `#eventsTimeFilterPill`／`#eventsMachineFilterPill` 這兩顆按鈕寫在 `events.html`（原本外面包了一層 `.quick-filter-group` wrapper，後來拿掉，改成各自獨立的按鈕，讓它們能吃到 `.filter-scroll` 的 `gap:12px`，跟其他 pill 間距一致），由 JS 的 `positionQuickFilterGroup()` 在初始化跟每次 `filterWidget.render()` 之後把這兩顆各自搬進 `#eventsFilterBar` 裡的 `.filter-scroll`（跟類型／作品／縣市 pill 同一個容器），夾在篩選 pill 跟排序按鈕（`.sort-group`）中間。**必須搬進 `.filter-scroll` 內、而不是當成它的 sibling**：`.filter-scroll` 才有 `overflow-x: auto`（≤991px 生效），搬到外面會導致這兩顆快速篩選 pill 在手機版無法跟類型／作品／縣市三顆 pill 一起左右滑動——這是實作過程中發現並修正的問題。`filterWidget.render()` 會整個清空重畫 `#eventsFilterBar`，所以每次重畫後都要再呼叫一次 `positionQuickFilterGroup()` 把這兩顆重新搬進去。
- **`[hidden]` 覆寫**：`.filter-pill` 本身設了 `display: inline-flex`，author stylesheet 的優先權蓋過瀏覽器預設的 `[hidden] { display: none }` UA 規則，所以要另外加 `#eventsTimeFilterPill[hidden] { display: none; }` 明確覆寫，才能讓 JS 設的 `hidden` 屬性真的生效——跟既有 `.character-chips-rest[hidden]` 是同一個坑。
- **只在總覽（拼貼）檢視顯示，月曆檢視隱藏**：總覽 view 六顆控制項全顯示（類型／作品／縣市／今日活動／有抽卡相卡機／排序）；月曆 view 只顯示四顆（類型／作品／縣市／有抽卡相卡機），「今日活動」pill 跟「排序」按鈕都隱藏——理由是月曆檢視本身就是照日期瀏覽，「今日活動」篩選在這個檢視下語意重複。隱藏邏輯在 `setView()` 裡，比照既有 `.sort-group` 的 `hidden` 切換方式處理。
- **篩選邏輯在月曆檢視刻意繞過**：雖然「今日活動」pill 在月曆檢視被隱藏，但 `eventsTimeFilter.ongoingOnly` 這個狀態本身不會被清掉——`visibleEvents()` 的篩選條件裡額外判斷 `state.view === 'calendar'` 就直接跳過這條時間篩選，這樣使用者在總覽選了「今日活動」之後切到月曆再切回總覽，原本的選擇會被保留，不會因為畫面上看不到 pill 就悄悄被重置。
- **GA4**：新增 `events_quick_filter_toggle`，見下方「GA4 事件（活動行事曆專屬）」。

### 「相關機台」卡片列左右箭頭（v33.3 新增）
`relatedMachinesHtml()` 的卡片列（`.related-machines-list`，橫向 `overflow-x: auto`）原本只能靠 trackpad 雙指滑動或觸控滑動操作，滑鼠使用者缺乏「這裡還有更多」的視覺提示，也沒有直覺的操作方式（Shift+滾輪很少人知道）。v33.3 加上左右箭頭按鈕解決這個發現性問題：

- **按鈕一律渲染在 DOM 裡**（`.related-machines-wrap` 內固定放 prev/next 兩顆 `<button>`），顯示與否交給 CSS／JS 判斷，不是動態插入 DOM。
- **`@media (pointer: fine)`**：排除手機／平板觸控裝置（本來滑動就很自然，不需要按鈕）。⚠️ 這個 media feature 沒辦法區分「滑鼠」跟「trackpad」——瀏覽器角度兩者都是 fine pointer——所以 trackpad 使用者也會看到按鈕，是可接受的多餘 UI，不影響原本的滑動操作。跟月曆 hover 外框（見「月曆橫幅列排版與 hover 外框」章節）用的 `(hover: hover)` 不是同一個 media feature，這裡刻意選 `pointer: fine`，因為重點是排除觸控輸入而不是排除「移過去不點」的手勢能力。
- **`initRelatedMachinesScroll(loc, source)`**（新函式，掛在 `bindLocationSectionEvents()` 裡，所以初次開 modal、切換城市 tab 都會重新判斷一次）：用 `scrollWidth > clientWidth` 判斷卡片列是否真的溢出，溢出才加 `.has-overflow` class 讓按鈕顯示；`scroll` 事件同步更新左右按鈕的 `disabled` 狀態（捲到底/捲到頭就 disable 該側，避免點了沒反應）。點擊用 `list.scrollBy({..., behavior: 'smooth'})` 一次捲兩張卡片的寬度（含 12px gap）。
- **GA4**：新增 `related_machines_nav_click`，參數沿用 `related_machine_click` 同一套命名（`event_id`/`source`/`device`），額外帶 `direction`(prev/next)。事件細節見下方「GA4 事件（活動行事曆專屬）」。

### 「相關機台」卡片列箭頭按鈕視覺重做（v34，本節依「7 月曆 events-page-body 間距」chat 重寫）
沿用 v33.3 加的按鈕邏輯（DOM 一律渲染、`pointer: fine` 排除觸控、`initRelatedMachinesScroll()` 判斷溢出跟 disabled 狀態），這次只換按鈕本身的視覺與 icon（跟下一節「「相關機台」卡片徽章樣式與 hover 外框」是不同改動：那節動的是卡片本身的 type-badge／hover 外框，這節動的是卡片列兩側的箭頭按鈕）：
- 改成毛玻璃圓形按鈕：半透明白底 `rgba(255,255,255,.8)` + `backdrop-filter: blur(4px)`、`0.5px solid rgba(28,28,30,.08)` 髮絲邊框，陰影從 `box-shadow` 換成 `filter: drop-shadow(0px 4px 12px rgba(28,28,28,.08))`（跟 Figma 規格一致；`drop-shadow` 不受 `border-radius`/`backdrop-filter` 裁切影響，`box-shadow` 在有 `backdrop-filter` 時容易被裁掉一角）
- 按鈕內圖示改用專案既有的 `svg icon/chevron_forward_20dp_000000_FILL.svg`（`fill="#000000"` 改 `fill="currentColor"`，比照專案 Icon 系統慣例），取代原本的 unicode `‹`/`›` 字元；prev 方向不另外準備反向 icon，直接用同一顆 forward icon 疊 `transform: scaleX(-1)` 鏡射
- `:disabled { opacity: .3 }` 是既有規則，沒有改動——prev 按鈕預設 disabled（卡片列預設捲到最左），視覺上會比 next 淡，是預期行為不是沒套到新樣式
- ⚠️ 這兩項改動（本節＋上面的間距修正）曾經在後續的並行編輯中被意外洗回舊版本（毛玻璃樣式/icon 變回白底方塊＋unicode 字元），本節重寫時已確認 `events.css`／`js/events.js` 目前確實套用這份樣式，如果之後又看起來「沒有毛玻璃」，先檢查是不是又被洗掉，而不是假設從沒實作過

### 「相關機台」卡片徽章樣式與 hover 外框（v34 新增）
`relatedMachinesHtml()` 卡片（`.related-machine-item`）原本是直排：文字型 `.type-badge`（跟機台頁卡片同款「抽卡機／相卡機」文字＋色框）疊在名稱上方。v34 改成跟 `.cluster-popup-item`（cluster popup 清單）同一套緊湊徽章語言：

- **type-badge 改純 icon**：JS 端從輸出 `${m.type}` 文字改成輸出 `MACHINE_TYPE_BADGE_ICON[m.type]`（既有的 16px SVG icon 常數，先前只有拼貼卡片的 `machineTypeBadgesHtml()` 在用），CSS 端 `.related-machine-item .type-badge` 從文字 badge 的 `padding: 4px 8px; font-size: 12px` 改成跟 `.cluster-popup-item .type-badge` 一致的 `padding: 4px; border-radius: 4px; align-self: center`，卡片變窄、辨識度改靠圖示顏色（`.gacha`／`.photocard` 既有配色不變）。
- **版面從直排改橫排**：`.related-machine-item` 的 `flex-direction` 從 `column` 改 `row`、`align-items: center`，badge 跟 `.related-machine-name` 並排、`gap: 8px`；卡片自身 padding 從 `12px 12px 12px` 改成 `8px 12px`（上下 8px／左右 12px，橫排後名稱行數變少，不需要原本直排預留的上下空間）。
- **卡片高度以最高的為準**：`.related-machines-list`（橫向捲動容器）補上 `align-items: stretch`（原本沒設，預設值其實也是 `stretch`，這裡顯式寫出來避免之後誤改）；配合 `.related-machine-item` 固定寬度 `flex: 0 0 144px`，同一列裡文字行數不同的卡片仍會拉齊高度。
- **hover 外框改用 `inset box-shadow`**：一開始用 `box-shadow: 0 0 0 1px var(--fill-blue)`（往外擴散），結果上下兩側被裁掉一小段、左右正常——原因是 `.related-machines-list` 設了 `overflow-x: auto`，CSS 規範規定只要一個軸的 `overflow` 不是 `visible`，另一軸沒明確指定時會被隱含當成 `auto`（不是 `visible`），所以垂直方向其實也在裁切；左右因為 `.related-machines-list` 有 `gap: 12px` 讓外擴的 1px 有地方去，上下容器本身沒有預留空間，外擴的 1px 直接被裁掉。改成 `box-shadow: inset 0 0 0 1px var(--fill-blue)`（往內擴散、疊在既有 1px border 上）後不會超出卡片本身的 border-box，自然不會被裁切，上下左右都完整。

### 初始載入效能：`loadMachines()` 不該卡住第一次渲染（v33.4 修正，commit `f476f6e`）
v33 上線時 `initEventsPage()` 是 `await Promise.all([loadEvents(), loadMachines().catch(() => [])])`——`loadMachines()`（`js/machines-data.js`，機台分頁**另一份** Google Sheet CSV）只給 `machineTypeBadgesHtml()`（卡片上的抽卡機／相卡機徽章）跟 `relatedMachinesHtml()`（詳情 Modal 的「相關機台」清單）用，跟活動列表本身能不能顯示完全無關，卻被綁進同一個 `Promise.all`，導致月曆／總覽第一次渲染要多等一份 Google Sheet 的公開發布 CSV（本身就有一段 redirect，單次抓取常見 1~2 秒以上）才會出現，實測初次可互動時間明顯變慢。

v33.4 拆開兩份等待：
- `initEventsPage()` 改成只 `await loadEvents()` 就跑 `filterWidget.render()`／`sortWidget.render()`／`renderAll()`，畫面立刻可互動
- `loadMachines().catch(() => [])` 改成背景 `.then()`：載完後只呼叫一次 `renderAll()` 補上卡片徽章／相關機台清單（會晚一兩秒浮現，不再擋住整頁）
- 新增模組層級變數 `openModalState = { group, idx, source } | null`，在開啟 Modal／切換城市 tab 時更新、關閉 Modal 時清空；`loadMachines()` 背景載入完成時，如果 `openModalState` 不是 `null`（代表使用者這時候已經開著活動詳情 Modal，例如透過 `?event=` 分享連結直接落地就自動開了 Modal），額外重新渲染一次 `#eventDetailLocationSlot` 補上「相關機台」，避免因為機台資料晚到而永遠空白
- `eventsLoaded`／`machinesLoaded` 都只是模組內的記憶體旗標，不會跨頁面重新整理保留——每次重新整理都是完全重抓兩份 sheet，這點跟 v33 之前一樣沒有改變，只是不再互相卡住彼此

### 搜尋結果分享連結：`eventsSyncSearchUrl()`（v33.4 新增，比照機台首頁 `syncSearchUrl()`，commit `f476f6e`）
機台首頁 `js/main.js` 的 `applyFilters()` 每次都會呼叫 `syncSearchUrl()`，把搜尋關鍵字／篩選條件／目前是地圖還是列表用 `history.replaceState` 寫回網址列，讓「複製網址列」本身就是分享連結。`events.html` 原本完全沒有這套機制（`?event=` 單一活動分享連結是唯一的分享方式），v33.4 補上對稱的版本：

- **`eventsSyncSearchUrl()`**：讀 `eventsSearchKeyword`（trim 後）、`eventsFilterState`（`category`／`ip`／`city`）、`state.view`，組成 `?q=`／`category`／`ip`／`city`／`view`（只有 `state.view === 'calendar'` 才寫 `view`，總覽是預設值不用寫，跟機台首頁「只有非預設的 `map` 才寫 `view`」同一個省略邏輯）寫回網址列
- **呼叫時機刻意跟機台首頁一致**：只從 `setEventsSearchKeyword()`（搜尋框輸入／清除）跟 `filterWidget` 的 `onChange`（篩選 pill 變動）呼叫，**不放進 `setView()`／`setCollageLayout()`**——純粹切換總覽／月曆／格狀／列表本身不會觸發網址同步，只有連帶搜尋/篩選變動時才會把當時的 `state.view` 一起打包寫進去。這跟機台首頁的 `syncSearchUrl()` 只從 `applyFilters()` 呼叫、不放進 `setView()` 是同一個理由：`setView()` 在頁面初始化跟 `?event=`／`?q=` 深連結還原流程裡都會被呼叫到，如果在裡面同步網址，會在網址列的分享參數還沒被讀取完就把它洗掉
- **還原邏輯**：`initEventsPage()` 的 `?event=` 解析新增 `else` 分支——沒有 `?event=` 才偵測 `?q=`／`category`／`ip`／`city`／`view=calendar`，直接寫欄位／`eventsFilterState`／呼叫 `filterWidget.render()` 重新畫 pill 選中狀態，**刻意不呼叫 `setEventsSearchKeyword()`**（那個函式會順便呼叫 `eventsSyncSearchUrl()` 把網址列洗回去，這裡篩選/view 都還沒還原完，太早同步會把其他參數蓋掉），全部欄位設定完才一次 `renderAll()`（或 `setView('calendar')`，內部本來就會呼叫 `renderAll()`）；還原完送 `events_search_url_restored` GA4 事件（`has_keyword`／`has_filter`／`view`／`device`）
- **兩種分享連結互斥**：跟機台首頁「`?id=` 優先於 `?q=`」同一個判斷順序，`?event=` 判斷優先，沒有 `?event=` 才輪到 `?q=`／篩選參數

**v35 追加：把「總覽拼貼格／列表版面」跟「day-events-panel 開著哪一天」也一起同步進網址**，補齊 v33.4 版本沒涵蓋到的兩種畫面狀態：
- `eventsSyncSearchUrl()` 新增兩個參數：`state.view === 'collage' && state.collageLayout === 'list'` 時寫 `layout=list`（總覽是拼貼格的預設值，不用另外標記）；`currentOpenDayKey`（新增的模組層級變數，記錄目前 day-events-panel 開著的是哪一天，沒開就是 `null`）非空時，轉成 ISO 格式（`dayKeyToIso()`，內部 dayKey 格式是「YYYY-M-D」，月份 0-indexed 不補零，對外一律轉成人看得懂的「YYYY-MM-DD」）寫 `day=`
- **總覽／月曆分頁籤（`#eventsViewTabs .view-btn`）跟拼貼格狀／列表切換鈕（`#eventsCollageLayoutToggle .collage-layout-btn`）的 click handler，從單純呼叫 `setView()`／`setCollageLayout()` 改成額外呼叫 `eventsSyncSearchUrl()`**——比照機台首頁 v35 同步做法（見上方「搜尋結果網址即時同步」），讓使用者手動切換版面本身也會即時反映到網址列，不用等到搜尋/篩選才同步。頁面初始化、`?event=`／搜尋結果分享連結還原時仍是直接呼叫 `setView()`/`setCollageLayout()`，不經過這個 click handler，不會太早把網址列洗掉，這點跟 v33.4 的既有設計一致
- `openDayEventsPanel(key)` 開始時設定 `currentOpenDayKey = key`，結尾呼叫 `eventsSyncSearchUrl()`；`closeDayEventsPanel()` 結尾清空 `currentOpenDayKey = null` 再呼叫一次 `eventsSyncSearchUrl()` 把 `day=` 從網址拿掉，不然重新整理會又自動彈開
- **還原邏輯**：`?event=` 分支新增「`layout=list` 時先 `setCollageLayout('list')` 再開彈窗」，背景版面才會跟分享者當初看到的一致；搜尋結果分支的進入條件從「有關鍵字/篩選/`view=calendar`」擴充成也接受 `layout=list` 或 `day=` 單獨存在，還原時依序 `setView('calendar')`（如果有）→ `setCollageLayout('list')`（如果有）→ `renderAll()` → 如果有 `day=` 就轉回內部 dayKey、把 `state.month` 校正到該月份（`clamp` 到 `MIN_MONTH`）、`renderAll()` 一次、再 `openDayEventsPanel(dayKey)` 展開面板
- 這一步是為了讓「月曆點日期展開 day-events-panel」跟「總覽切成列表版面」這兩個原本完全沒有分享機制的畫面狀態，也能靠網址列本身分享出去（詳見下方「分享（`shareEvent()`）」的 `from` 參數，這是同一輪改動的另一半）

### 月曆檢視 / 總覽（拼貼）檢視
- **月曆**：月份格線，有活動的日期顯示「橫幅」（`.events-bar`，色碼對應 `EVENT_CATEGORIES`），超過可視高度收進「+N 更多」。點橫幅或「當日活動」清單卡片開詳情 Modal。`MIN_MONTH`（2026/05）鎖住最早可翻到的月份，避免翻到早於資料建置起點的空月曆讓人誤以為系統壞了；預設仍開「當月」，不是鎖死顯示最早月份
- **總覽**（`state.view: 'collage'`，v32 起是預設 view；對外顯示文字刻意用「總覽」不用「列表」，因為內部還有格狀/列表次要切換，兩層都叫「列表」會混淆）：卡片拼貼排版，不受月份侷限，一次看到全部符合篩選的活動；已結束/尚未結束分兩組各自排序，分組固定不受排序影響。內部「格狀／列表」切換（v32）是兩顆各自獨立的圖示按鈕，不是循環按鈕
- 排序（結束日/距離）只在總覽有意義，UI 掛在跟篩選 pill 同一排的 `#eventsFilterBar`，`setView()` 切到月曆時把 `.sort-group` 設成 `hidden`

### `eventsFilterState`／搜尋關鍵字獨立於 `state` 物件之外（v32）
類型／IP／縣市篩選狀態、搜尋關鍵字都刻意不掛在 `events.js` 主要的 `state` 物件上，而是各自獨立宣告：`filter-widget.js` 的 `clearFilterKey()` 清除時是把整個 `state[key]` 重新指派一個新陣列（`state[key] = []`），不是原地 splice——如果掛在 `state.xxx` 上，清除後 `state` 裡的參照會跟 widget 內部用的物件對不上，「清除」按鈕會變成沒有實際效果，獨立成物件、渲染時直接讀這個，就不會有兩份參照要對齊的問題。選取語意跟首頁一致：未選＝顯示全部，選了才篩成只顯示那幾種，跟首頁 `main.js` 的 `applyFilters()` 是同一個判斷方式；city 的比對依據是每個地點自己的 `city` 欄位，同一檔活動只要有任一地點落在篩選縣市裡就會顯示。

### 月曆橫幅列排版與 hover 外框（v32）
月曆改成「橫幅事件條」樣式：每週一列，上面 7 天日期數字，下面接一整排橫幅（每個活動一條，寬度依它在這一週實際涵蓋的天數橫向延伸，只算月曆內顯示出來的天，不延伸到留白格），同一週日期重疊的活動分到不同 row 疊放，沒重疊的共用同一 row；超過 `MAX_VISIBLE_ROWS` 條時預設只顯示前幾條，底下出現「全部顯示」/「部分顯示」可展開/收合，每一週各自獨立記住展開狀態（`state.expandedWeeks`）。

滑鼠移到有活動的日期格子時，這一天的整欄（從日期數字格一路往下到當週橫幅區底部）會浮現藍色外框，讓使用者一眼看出這天對應到下面哪些橫幅。外框不能單純用格子本身的 border/box-shadow 做，因為日期數字列（`.events-week-daynums`）跟橫幅列（`.events-week-bars`）是兩個獨立的 CSS Grid、欄寬算法不一樣（前者只有 1px gap 無 padding，後者有 12px padding + 12px gap），兩者的「欄」在像素上對不齊。改用一個獨立的絕對定位圖層（`.events-week-hover-col`，每週一個）蓋在整週容器上，寬度／位置套用跟背景直向格線（見月曆格線那段的 `calc((100% + 1px) / 7)` 推導）同一套算法，才能跟畫面上原本看得到的直向格線完全對齊。欄位 index 直接用「格子在 `.events-week-daynums` 裡的第幾個 child」算，不用額外資料屬性。外框只在滑鼠裝置開（觸控裝置沒有「移過去但不點」這個手勢）。

### 拼貼格狀排版：JS 輪流分欄取代 CSS multi-column（v32，v35.2 欄數邏輯改為動態量測）
原本用純 CSS multi-column（`column-count`）排版，缺點是閱讀順序會變成「先填滿第一欄、再填第二欄」，不是使用者預期的「由左到右、由上到下」。改成 JS 依序把卡片「輪流」分配到各欄（卡片 0→欄0、1→欄1、2→欄2...、N→欄0...），欄位本身仍用 flex 直排、圖片原生比例決定卡片高度，維持無縫貼齊的瀑布流視覺；差別只在「哪張卡放進哪一欄」改成依序輪流，不是照欄位目前高度最短的去放，讀者由左到右掃過去看到的就是資料原本的排序（跟月曆一致：快結束的在前）。代價是同一「列」的卡片底部不會剛好切齊，但比讀取順序錯亂更能接受。

**v35.2**：`.collage-card` 補上 `min-width: 330px`（見「機台首頁列表／events 頁...卡片格線 min-width 統一調整為 330px」條目）之後，原本「欄數要跟 `events.css` 的 `.events-collage-grid` 對應斷點（1100px／720px／420px）保持一致」這套純靠螢幕寬度分段的固定斷點邏輯，會在欄數跟卡片最小寬度對不上時把卡片擠爆容器造成橫向溢出。`collageColumnCount()` 改成量測 `#eventsCollageGrid` 的 `clientWidth`，用 `Math.floor(width / COLLAGE_CARD_MIN_WIDTH)` 反推能塞下幾欄（`COLLAGE_CARD_MIN_WIDTH = 330`，上限 `COLLAGE_MAX_COLS = 4`、下限 1 欄），取代原本 420/720/1100 三個寫死的數字；resize debounce（150ms）判斷欄數是否變動、要不要重新分配重繪的邏輯不變，只是欄數本身的算法換了。之後如果又要調整卡片最小寬度，只要改 `events.css` 的 `.collage-card` 跟 `js/events.js` 的 `COLLAGE_CARD_MIN_WIDTH` 這兩處，不用再回頭找斷點數字。

### 拼貼排序（v32，v35.1 調整選項與方向邏輯）
拼貼排序沿用共用的 `sort-widget.js`。**⚠️ 本節標題原本記錄「只有三個選項，沒有距離：遠到近」，跟實際程式碼（`EVENTS_SORT_OPTIONS` 一直都有 `distance_desc`）不符**——回頭查不出這份文件跟程式碼是哪個時間點開始對不上，v35.1 這次順手校正成跟現況一致，之後如果又要調整距離排序方向數量，記得這裡也要同步改。

`EVENTS_SORT_OPTIONS`（v35.1 起）：`end_date_asc`（default）、`start_date_asc`、`distance_asc`、`distance_desc`，跟首頁 `js/sort.js` 的 `SORT_OPTIONS` 選項組合完全一致，但這是兩份獨立宣告、獨立維護的陣列（`events.js` 刻意不 import `js/sort.js`，理由見上方「為什麼是獨立頁面、獨立一批模組」），改一邊不會自動同步到另一邊。v35.1 比照首頁排序調整（見「排序系統」章節 v35.1 條目）拿掉 `end_date_desc`、新增 `start_date_asc`，理由跟規則兩邊相通，不重複寫一次。

排序結果不是直接決定畫面順序，是餵給總覽的「還沒結束」／「已結束」分組（`collageGroups()`，依 `group.end >= 今天` 分組）各自內部排序，分組本身固定不受排序影響——這個分組結構剛好跟首頁 v35.1 新增的「已過期排最後」概念殊途同歸，只是首頁是排序邏輯裡內建的規則，這裡是本來就存在、獨立於排序鍵之外的分組。`compareGroupsBySort(a, b, sortKey, userCoords, today)`：
- `distance_asc`/`distance_desc`：取每個 group 裡離使用者最近的地點算距離，沒有座標時 `groupDistanceKm()` 回傳 `Infinity`
- `end_date_asc`：組內用「離今天天數差絕對值」排序（`Math.abs(end - today)`）——`ongoing` 分組全部是未來/今天，效果等同「越快結束排越前面」；`ended` 分組全部是過去，效果等同「越接近今天結束的排越前面」，同一條算式通用兩種分組，跟首頁「結束日：近到遠」拆三組後組 1／組 3 共用同一條算式是同一個道理（這裡因為 ongoing/ended 分組本來就存在，不用再另外拆）
- `start_date_asc`（v35.1 新增）：已開始（`start <= 今天`）優先權高於尚未開始（`start > 今天`），已開始組內依開始日新到舊（離今天最近排最前），尚未開始組內依開始日由近到遠（越快開始排最前）；`ended` 分組裡的 group 必定已經開始過，天然全部落在「已開始」這一支，不會意外混進「尚未開始」
- `today` 由 `collageGroups()` 算好後傳入，`compareGroupsBySort()` 本身不重算，避免 ongoing/ended 分組跟排序方向各自用一份「今天」在極端情況（例如跨過午夜）算出不一致的結果

### 篩選 ⇄ 排序面板互相關閉：同檔案內用 closure 處理宣告順序（v32）
`events.js` 建立 filterWidget 時就要參照稍後才宣告的 sortWidget（互相關閉 hook），靠的是箭頭函式的 closure（等到真的被呼叫時 sortWidget 早就指派好了）——跟 CLAUDE.md「跨檔案依賴要注意」提過的「函式宣告會在模組載入時先掛好」是同一種順序不敏感的寫法，只是這次是同一個檔案內的 const closure，不是跨檔案 import。

### 總覽切到月曆時，當日活動 drawer 要跟著收起（v32）
`setView()` 切到「總覽」時，如果當日活動 drawer（`#dayEventsOverlay`）還開著要跟著收起——它是 non-modal 的，使用者切視圖不會先關掉它，drawer 內容又是特定某一天的活動，留著蓋在總覽上面沒有意義；只在真的開著時才呼叫收起，避免每次切換視圖都多送一次 `events_day_more_close` GA 事件。

### 「當日活動」清單（drawer）：non-modal 設計（v32）
桌機是「往左推」的 non-modal drawer——月曆本身仍可互動、不鎖背景捲動（鎖了使用者就翻不了月/點不了其他天，跟 non-modal 的初衷矛盾），overlay 用 `pointer-events: none`；手機才是貼底 modal sheet，鎖 body 捲動。點清單卡片開詳情 Modal 後 drawer **不會**自動關閉（同一天常有多場活動，看完一場很可能想接著看下一場，逼使用者關 Modal 再重新點日期太麻煩），改成手動同步卡片的 `.selected` class，不整份重繪、不重新綁 listener。詳情 Modal 的 z-index（9999）本來就蓋過 drawer（2250），不需要處理疊層。`closeDayEventsPanel()` 的 `method` 參數用 `methodOverride` 區分「使用者關閉」跟「`setView()` 切到總覽時程式自動收起」（v32），避免污染 GA。

**關閉活動詳情 Modal 時不能無條件清空 body 捲動鎖定**：手機版 drawer 開著時本來就鎖了 `body` 捲動（`.day-events-open` class + inline `overflow:hidden`），點卡片開詳情不會自動收合 drawer，所以關閉詳情 Modal 時如果直接清空鎖定，會變成「drawer 還開著、背景卻能捲動」；`closeEventDetailModal()` 只在 drawer 沒開（或桌機版本來就沒鎖）時才清空鎖定。

Drawer 頂部要跟月曆頂部切齊，量的是 `.events-page-body` 的 `getBoundingClientRect().top`（頁面本身不整頁捲動，這個 top 值等於 header + 訪客 banner 目前實際佔用的高度），寫進 CSS variable `--events-header-h`；訪客 banner 非同步出現，用 `ResizeObserver` 盯 header/banner 本身尺寸變化，不用為每個成因各自補監聽（跟首頁 `--top-bar-height` 是同一個坑、同一種修法）。

### 活動詳情 Modal
視覺沿用機台詳情彈窗（`.grid-modal-overlay`／`.grid-modal-box`／`.popup-*`），id 換一組（`#eventDetailOverlay`/`#eventDetailContent`）避免撞名，這裡沒有 import `main.js`，是獨立一份。已結束的活動顯示「已結束」badge（沿用倒數 badge 外形只換顏色）優先於倒數 badge。同一組涵蓋不只一個地點時顯示城市頁籤（`cityTabsHtml`），切頁籤只換 `#eventDetailLocationSlot` 內容，不整份重繪。「更多資訊」對應表單 L 欄（原欄位名叫「備註」，內容已改成連結），固定顯示「查看 →」文字。K 欄圖片可逗號分隔多張，統一轉陣列（`eventImages()`）供縮圖（`eventThumbUrl()`，只取第一張）與詳情輪播共用。圖片外層包一層 `.popup-img-wrap`（灰底、12px padding、圓角），跟機台 modal 同外觀，不讓圖片直接鋪滿寬度貼齊 modal 邊緣。多圖輪播沿用跟機台 modal 同一套 `.carousel` 元件與事件委派模式（掛在 `document`，因為 modal 內容是動態塞進去的 `innerHTML`）。**v33.1 新增**：`locationSectionHtml()` 的地點資訊區塊補上「作品：${loc.character}」這一行，跟其他欄位（場地／地址／營業時間）同一套「有值才渲染」寫法，放在場地之前；欄位本身是既有的 `character`（J 欄，events-data.js 的 `COL.character`），先前只用在拼貼卡片/篩選/搜尋，詳情 Modal 一直沒有顯示，這次補上。**v34 新增**：J 欄改支援同一活動填多個作品／IP（頓號「、」分隔），這裡的顯示也從單一 `character` 改成完整的 `characters` 陣列清單，見下方「活動多作品／IP 支援（v34 新增）」。

**v33.1 新增：圖片放大 Lightbox**——單張圖／輪播圖的 `<img>`（`eventDetailImageHtml()`）都補上 `data-lightbox` 屬性（輪播切換圖片的 `data-carousel-action` 監聽器裡同步更新這個屬性，不然放大出來的還是第一張），點擊開啟共用的 `.lightbox`（`events.html` 新增 `#eventLightbox`/`#eventLightboxImg`，跟機台版 `#lightbox`/`#lightboxImg` 換一組 id 避免撞名；`.lightbox` 樣式沿用 `style.css` 共用的那份，z-index 99999 蓋過詳情 Modal 的 9999，不用額外調整）。**跟機台版的綁定方式刻意不同**：機台的 `openLightbox`/`closeLightbox` 宣告在 `main.js` 裡，靠 `app.html` 寫死的 `onclick="closeLightbox()"` 呼叫，所以 `main.js` 特地把它們掛到 `window`（見「🌐 掛到 window」那段）；`events.js` 從頭到尾沒有這套 window 掛載慣例（所有 overlay 的開關都是 JS `addEventListener` 綁的，例如 `#eventDetailOverlay`/`#dayEventsOverlay`），這裡延續同樣的寫法，用 `document.getElementById('eventLightbox').addEventListener('click', closeEventLightbox)` 跟一個 `[data-lightbox]` 的 `document` 委派點擊監聽器，不新增任何 `window.X = X` 綁定，行為結果跟機台版一致。新增 `events_lightbox_open` GA 事件（`event_id` 取 `state.selectedGroupKey` 對應的 group、`device`），對應機台版的 `lightbox_open`。

**v35.2 補記：核心開關邏輯搬進 `utils.js` 共用，綁定方式仍刻意保持不同**——`openLightbox`/`closeLightbox`（機台版）跟 `openEventLightbox`/`closeEventLightbox`（這裡）原本各自把「設定 `img.src`、toggle overlay 的 `show` class」這兩行完全重複的邏輯各寫一份，抽成 `utils.js` 的 `createLightbox(overlayId, imgId)`（回傳 `{ open, close }`），兩邊各自呼叫一次拿獨立實例，只共用這一小段純 DOM 操作。**上一段講的綁定方式差異（機台走 inline onclick＋`window` 掛載，這裡走 `addEventListener`）完全沒變**——這兩件事是分開的層次：核心開關邏輯可以共用，但「誰來呼叫、怎麼呼叫」還是各自頁面既有慣例決定，沒有理由因為底層共用了就強迫綁定方式也要統一，詳見「共用工具搬遷到 utils.js」章節的 v35.2 條目。

### 活動詳情 Modal 作品標籤點擊快速篩選（v33.4 追加）
比照機台版（見上方「作品標籤點擊快速篩選」），`locationSectionHtml()` 的「作品：${loc.character}」行改成 `<button id="eventDetailCharacterLink" class="popup-character-link">`（沿用同一顆 CSS class，`style.css` 兩頁共用樣式，不用另外定義）。

**跟機台版的綁定方式刻意不同**：`events.js` 從頭到尾沒有 `window.X = X` 這套掛載慣例（見上方「圖片放大 Lightbox」段落的說明），這裡延續同樣寫法——`bindLocationSectionEvents()`（每次開 Modal／切城市 tab 都會重新綁一次，跟 `eventDetailGmaps`／`eventDetailShare` 同一批）補上這顆按鈕的 `addEventListener('click', ...)`，不是 inline `onclick`。

**`filterEventsByCharacter(character, eventId, source)`（`events.js`）**：
- 關掉活動詳情 Modal（`closeEventDetailModal()`），呼叫既有的 `setEventsSearchKeyword(character)`（本來就會 `renderAll()` + `eventsSyncSearchUrl()`，不用重寫篩選邏輯）
- **刻意不強制切換月曆／總覽檢視**——點擊當下在月曆就留在月曆（篩選後月曆只剩符合的橫幅），在總覽就留在總覽，比照機台版地圖模式留在地圖的邏輯，不會把使用者推去另一個檢視。最初版本曾經無條件切去總覽（理由是月曆一次只看得到一個月、篩選結果可能分散在好幾個月份），後來依 Gill 指示改成不切換
- GA `character_tag_click`：沿用跟機台版同一個事件名稱（跟 `search_box_focus`／`search_clear` 這兩個事件在兩頁共用同名、只靠 `source` 分辨是同一個做法），參數改用 `event_id`（比照 `related_machine_click`／`related_machines_nav_click` 已經在用的欄位名，不是 `machine_id`）：`character`, `event_id`, `source`, `device`；全新事件，尚未在 GA4 後台「自訂定義」註冊，也還沒登記進「GA4 事件追蹤表」Notion 資料庫

### 分享連結永久ID機制（活動版，v33.2 新增）
比照機台「分享連結永久ID機制」（見上方機台章節），活動分頁新增 O 欄「永久ID」（`permId`），格式與產生方式相同——`permanent-id.gs` 的 `SHEET_CONFIGS` 陣列已擴充成同時支援兩個分頁各自的 `checkCol`/`permIdCol`/`headerRow` 設定：
```js
const SHEET_CONFIGS = [
  { name: '抽卡 / 相卡', checkCol: 3, permIdCol: 17, headerRow: 1 },
  { name: '活動',       checkCol: 3, permIdCol: 15, headerRow: 2 },
];
```
問題根源跟機台一致：`?event=` 原本直接帶地點 A 欄流水號，A 欄同時是管理者排序/整理用的欄位，活動下架被刪除、之後新增資料剛好填到同一個編號時，舊分享連結會沒有任何警告地顯示成另一個活動地點的內容——`js/events.js`／`api/event-share.js` 的比對邏輯本身沒有 bug，單純是 A 欄的值不保證跨時間穩定對應同一個地點。

**實作**：
- `js/events-data.js`：`COL` 對照新增 `permId: 14`（O 欄），`loadEvents()` 回傳物件補上 `permId: cols[COL.permId] || ''`
- `js/event-match.js`：`eventUrl(eventRow)` 從帶 `eventRow.id` 改成帶 `eventRow.permId`——機台詳情標題連到對應活動這條路徑（見下方「機台⇄活動自動比對」）也要用到穩定連結，不是只有 `shareEvent()` 按鈕
- `js/events.js`：`shareEvent()` 產生的網址帶 `primary.permId`（不是 `primary.id`）；`?event=` 解析改成**三段式判斷**（完全比照機台 `?id=` 的解析邏輯，見 `js/main.js`）：
  1. `permId` 精準比對成功 → 正常開啟對應活動詳情＋城市頁籤，送 `events_share_link_opened`
  2. 精準比對失敗、退回比對到 A 欄流水號有找到列（舊格式連結，機台可能還在但無法確認是不是原本那個地點）→ 刻意不開啟任何內容，安靜地正常顯示行事曆頁，送新事件 `events_share_link_legacy_fallback`
  3. 兩者都找不到 → 顯示「這個活動的資訊已經下架囉」toast，送 `events_share_link_target_missing`
- GA 的 `event_id` 參數維持使用 A 欄流水號（不是永久ID），跟其他 `events_*` 事件的 `event_id` 格式保持一致，方便在 GA4 後台串同一組活動的完整互動路徑，不因這次改動而切格式
- `api/event-share.js`：`getShareInfo(id)` 的比對邏輯從 `parsed.find(cols => cols[0] === id)`（A 欄）改成比對 `PERMANENT_ID_COL`（O 欄，index 14）；**跟機台 `api/share.js` 目前版本（v30.7 起）一致，不保留 A 欄 fallback**——比對不到永久ID就直接 fallback 回預設圖 `event-og.png`，不嘗試退回比對 A 欄
- 這個機制只保護修正上線後產生的新連結；上線前已經流出去的舊連結，靠 `events.js` 端的 A 欄 fallback 盡量還原（安靜不顯示，至少不會誤導成別的活動），`api/event-share.js` 端沒有對應 fallback（社群平台預覽縮圖比對不到就退回通用預設圖，代價比機台端小很多，見機台「分享連結永久ID機制」章節裡「不對稱設計」的說明，這裡沿用同樣的取捨）

### 分享（`shareEvent()`）
`?event=<地點永久ID>` 網址（**v33.2 起改用 O 欄永久ID，取代原本的 A 欄流水號**；多地點時固定帶第一個地點的 permId）本身在載入時讀取還原的邏輯見上方「分享連結永久ID機制（活動版）」的三段式判斷，這裡不重複說明。

**v33.1 新增：動態 OG 分享圖**——`shareEvent()` 產生的網址從原本直接指向 `events.html?event=xxx` 改成指向新的 `/api/event-share?id=xxx`（**v33.2 起 `id` 為地點永久ID**，v33.1 上線時暫用 A 欄流水號，這次補上永久ID機制後改過來）。`api/event-share.js` 是機台 `api/share.js` 的活動版對照組，同樣是給不執行 JS 的社群平台爬蟲讀 `og:image` 用，真人點擊會被 `location.replace()` 立刻導回 `events.html?event=xxx`：
- 圖片分兩種：活動分頁 **N 欄「分享圖」**（Cloudinary 網址，選填，v33.1 新增此欄），指定了就用；沒填、找不到對應 id、或抓表失敗，一律 fallback 回專案根目錄新增的活動專屬預設圖 `event-og.png`（2400×1260，OG 標籤仍宣告 1200×630，跟機台 `/og.png` 是同一套慣例：2x 圖檔、宣告 1x 尺寸）
- 標題／描述固定為行事曆頁專屬文案（不像圖片那樣依活動動態換），跟機台 `api/share.js` 的做法一致——不管分享哪個活動，卡片標題/描述都一樣，只有圖片會變
- **v33.2 起不保留 A 欄 fallback**（見上方「分享連結永久ID機制（活動版）」）：比對到永久ID（或抓表失敗、保守當作可能有效）就帶 `?event=` 導回活動頁；確定找不到、或根本沒帶 id，導回 `events.html` 首頁（不帶參數）

**v35 大改：N 欄從一張圖擴充成依「從哪裡點開分享」分四張圖，且新增 `api/events.js` 讓搜尋結果分享連結也有預覽圖**——起因是原本 `events.html` 是靜態檔案，`/events.html?q=...` 這種「搜尋結果」分享連結完全沒有走過 `api/event-share.js`，社群平台爬蟲抓到的一直是完全沒有 `og:image` 的空殼，跟機台端 v30.9 修過的問題是同一個根因（Vercel「同路徑靜態檔案優先於 rewrite」的路由規則）。

**修法完全比照機台 `app.html`／`api/index.js` 那一套**：
- SPA 殼層檔案改名成 `events-app.html`（原本的 `events.html` 刪掉，內容原封不動搬過去），讓 `/events.html` 不再對應任何實體檔案
- `vercel.json` 新增一條 rewrite：`{ "source": "/events.html", "destination": "/api/events" }`
  - **v37.1 更新**：對外網址去掉 `.html`——rewrite 來源改成 `/events`，另加 redirect `/events.html → /events`（301、保留 query）；站內連結與 `api/event-share.js`／`api/events.js` 的網址都改成 `/events`。詳見上方 v37.1 條目。
- 新增 `api/events.js`：跟 `api/index.js` 是同一套做法的活動版對照組——不是導轉頁，回傳的就是真正的 `events-app.html` 內容本身，只是動態把 `og:title`/`og:image` 等標籤塞進 `<head>`，真人訪客看到的頁面內容跟 `js/events.js` 讀取 URL 參數的邏輯完全不受影響
- **沒有 `?event=`（一般訪客／搜尋結果／純切換版面）時，依目前是哪一種「純預設狀態」決定要用哪張預設圖**（`pickPageDefaultImage(query)`），優先權：`day`（day-events-panel）> `view=calendar`（月曆）> `layout=list`（總覽·列表）> 其餘情況（總覽·拼貼格，也是完全沒帶參數時的最終 fallback）。四張預設圖：總覽·拼貼格用既有的 `event-og.png`，另外新增 `events-list-og.png`（總覽·列表）／`events-calendar-og.png`（月曆）／`events-day-og.png`（day-events-panel），上線時三張暫時先放跟 `event-og.png` 相同的暫用檔案，之後有正式設計圖時直接覆蓋對應檔名即可，不用再動程式

**單一活動的分享圖（N 欄）也從一張擴充成依分享入口分四張**——`pickShareImage(raw, from)`：N 欄用「,」或「、」分四張圖，依 `shareEvent()` 是從哪裡點開分享的（見 `js/events.js` 的 `FROM_BY_SOURCE` 對照表：`events_collage_grid`→`grid`、`events_collage_list`→`list`、`calendar_bar`→`bar`、`events_day_panel`→`card`）分別對應：
1. 第一張＝總覽·拼貼格卡片
2. 第二張＝總覽·列表卡片
3. 第三張＝月曆的 events-bar
4. 第四張＝月曆 day-events-panel 裡的 events-card

跟機台 P 欄同一個保守規則：一定要湊滿四張才會分別套用；沒湊滿四張（完全空白、或只填了一兩三張）都視為「這個情境沒有專屬圖」，直接退回對應情境的預設圖，不會誤把其中一張套到別的情境。`api/events.js`（直接落地）跟 `api/event-share.js`（分享按鈕導轉頁）各自獨立宣告同一套 `pickShareImage()`／`SHARE_IMAGE_FALLBACK_BY_FROM`／`SHARE_IMAGE_INDEX_BY_FROM`，環境不同無法互相 import。

**`shareEvent()` 新增 `from` 參數，分享連結額外帶上背景版面參數**：`shareEvent(group, source)` 依 `source` 透過 `FROM_BY_SOURCE` 算出 `from`，網址從 `/api/event-share?id=xxx` 改成 `/api/event-share?id=xxx&from=grid|list|bar|card`。`api/event-share.js` 用白名單只認這四個值（其餘一律當成 `grid`，不把任意 query 原封轉發），除了選圖之外，`backgroundParamsFor(from)` 也依 `from` 決定真人點進來後導去的背景版面要帶什麼參數：`grid` 不用額外參數（總覽·拼貼格本來就是預設值）、`list` 帶 `&layout=list`、`bar`／`card` 帶 `&view=calendar`——這兩個參數沿用上面「搜尋結果分享連結」v35 新增的網址同步機制，`events-app.html` 落地後 `initEventsPage()` 的還原邏輯會自動處理，不用再另外寫一套。

### FAB：首頁 ⇄ 行事曆頁互通（v32）
兩邊各自放一顆 `.events-link`（共用 `events.css` 的樣式），手機/桌機統一是畫面右下角常駐 FAB，桌機 hover 展開成膠囊顯示文字。

**⚠️ v32 修正的坑：`will-change: transform` 會替 `position: fixed` 子孫元素建立新的 containing block**
FAB 原本放在 `#topBar`／`#eventsTopBar`（滑動隱藏用的 wrapper）裡面。這個 wrapper 手機版的滑動隱藏動畫用 `will-change: transform`；瀏覽器對「有 `will-change: transform`」的元素跟「真的套用了 transform」一視同仁，都會替內部 `position: fixed` 的子孫元素建立新的 containing block——這代表 FAB 的 `fixed` 定位變成「相對這個祖先元素」而不是「相對視窗」，肉眼看到的症狀是 FAB 沒有貼在視窗右下角，而是貼在 `#topBar` 右下角，並隨 `#topBar` 的 `translateY` 隱藏/顯示動畫一起飄走。**修法**：把 FAB 移出 `#topBar`／`#eventsTopBar`，變成 `body` 的直接子元素，恢復單純的「相對視窗 `position: fixed`」。之後任何新增的 fixed 定位 UI，如果放在有 `will-change`/`transform` 的容器裡出現「明明是 fixed 卻沒有貼齊視窗」的怪現象，先往這個方向查。

### 手機版頂部工具列滑動隱藏（`events-scroll.js`，v32）
邏輯照抄 `scroll.js` 的 `#topBar` 版本（往下滑累積超過 `HIDE_THRESHOLD` 才隱藏、往上滑立刻顯示、`TOP_SAFE_ZONE` 內強制顯示）。差異：`events.html` 沒有「地圖/列表」兩種模式各自的捲動容器，而是「月曆／拼貼格狀／拼貼列表」三種子模式各自獨立的捲動容器（`#eventsDayGrid`／`#eventsCollageGrid`／`#eventsCollageListWrap`，同一時間只有一個可見、真的在捲動），所以同時掛在三個容器上，各自用 `Map` 追蹤自己的 `{ lastScrollTop, downAccum }`，不共用單一變數，避免切換子模式時把另一個容器殘留的捲動狀態誤判成一次大幅度滑動。`resetEventsTopBarScrollState()` 在 `setView()`／`setCollageLayout()` 切換任一子模式時都要呼叫，確保 bar 狀態乾淨。

**`#eventsTopBar` 的實際範圍與踩過的坑（v32）**：`#eventsTopBar` 包住訪客 banner／header／搜尋列／`.events-filter-row`（篩選 pill + 月曆導航/拼貼排列切換）／星期列，五者一起隨滑動隱藏/顯示；`.events-page-body` 底下真正捲動的是「月曆／拼貼格狀／拼貼列表」三種子模式各自的容器（`#eventsDayGrid`／`#eventsCollageGrid`／`.collage-list-wrap`），不是 `.events-page-body` 本身。星期列一開始沒有跟著搬進 `#eventsTopBar`，留在 `.events-page-body` 裡靠 `padding-top` 補償高度——結果 `.events-page-body` 不是真正的捲動容器，這段 `padding-top` 永遠不會消失，滑動隱藏 `#eventsTopBar` 後畫面頂端留下一塊固定不消失的空白色塊，修法是把星期列也搬進 `#eventsTopBar`、`padding-top` 補償改吃在三個真正會捲動的子容器上。

**⚠️ 這個 `padding-top` 補償規則第一次修正時沒生效的坑**：三個子容器各自散落著好幾條 `@media(max-width:720px)` 的 `padding-top` 舊規則，跟新規則的 selector specificity 完全一樣，CSS 只能靠「寫在檔案更後面」的規則覆蓋前面的——第一次補丁寫的位置比大部分舊規則早，`.events-collage-grid` 因此被舊規則蓋掉、完全沒生效，`.collage-list-wrap` 剛好沒有同名舊規則卡在後面所以矇對；後來確認要把新規則移到檔案最後面才真的對三個容器都生效。**之後在 `events.css` 加任何「本來就有同名舊規則、只是要覆寫」的規則，先確認新規則寫在檔案裡的位置夠後面，不要只看 selector 對不對就以為一定生效。**

### `.events-page-body` 殘留 padding-top 造成星期列與月曆格線間多 8px 空隙（v34 修正，本節依「7 月曆 events-page-body 間距」chat 重寫）
星期列搬進 `#eventsTopBar` 之後（見上一段），`.events-page-body` 理論上不該再需要自己的 `padding-top` 補償——月曆／拼貼格狀／拼貼列表三個真正的捲動子容器（`.events-day-grid`／`.events-collage-grid`／`.collage-list-wrap`）各自都已經帶了自己的 `padding-top: 8px`。但 `.events-page-body` 本身還留著一份同樣 8px 的 `padding-top`，是搬遷當時沒清乾淨的殘留，效果是月曆檢視下星期列跟日期格線之間多出一段看起來像 bug 的 8px 空隙（兩層 8px 疊加）。v34 修正：把 `.events-page-body` 的 `padding-top` 改成 0（保留左右 `padding: 0 20px`），並在該規則上方加註解說明 top padding 已經個別交給三個子容器自己負責，不該再放回 `.events-page-body` 這層。

### 月曆捲動重做：放棄「星期列 sticky + 整頁捲動」（v32）
舊版讓月曆整頁（`.events-page-body`）自己捲動、星期列用 `position: sticky` 貼在頂端；實測不管桌機還是手機，快速滑動時都會看到已經捲過去的日期列殘影疊到星期列上面。試過 `translateZ(0)` 強制合成圖層、`clip-path` 換掉 `overflow:hidden` 兩個方向都修不好，錄影確認問題出在 sticky 本身跟整頁捲動的節奏對不齊，不是圓角或圖層的問題。改成月曆本身是固定高度的元件：`.events-layout`／`.events-calendar-col` 都是 `flex: 1; min-height: 0` 一路把剩餘高度往下傳，星期列跟工具列維持一般文件流的自然高度（`flex-shrink: 0`，本來就不會被捲動經過，完全不需要 sticky），真正捲動的只有月曆格線本身（`.events-day-grid`，自己 `overflow-y: auto`），滑動完全不會碰到 sticky 機制，殘影問題不會再出現。`.events-page-body` 自己保留的 `overflow-y: auto` 只是保險（理論上不會觸發），不是主要捲動來源。

### 月曆卡片高度：flex:1 → flex:0 1 auto（v32.1 修正）
**問題**：Gill 回報「月曆沒有活動時，最底部那一 row 應該顯示預設的高度（和其他 row 一樣），而不是無限延伸到底部」——實測在篩選出 0 筆活動的月份最明顯（例如篩到一個完全沒有活動的縣市），月曆最後一週會被拉出一大段跟其他週高度完全不成比例的空白，看起來像 bug。

**根因**：`.events-day-grid`（月曆真正的捲動容器）原本是 `flex: 1`，等同 `flex: 1 1 0%`——關鍵在 `flex-basis: 0%`：瀏覽器分配高度時完全不看內容實際多高，一律從 0 開始撐滿 `.events-calendar-col` 剩下的所有可視高度。內容（週列）不夠多時，這個框依然會被撐到跟版面剩餘空間一樣高，多出來的空白留在框「裡面」；疊加上直向格線背景畫在整個 `.events-day-grid` 上、`.events-week-row:last-child` 又刻意拿掉了下框線，空白區跟最後一週之間沒有任何視覺分界，看起來就像最後一週本身無限延伸到卡片底部。

**修法**（`events.css` + `js/events.js`）：
- `js/events.js` 的 `renderEventsCalendar()`：渲染出來的週列不再直接塞進 `#eventsDayGrid`，改包一層 `<div class="events-weeks">`，`.events-weeks` 才是真正裝週列內容的容器
- `events.css` 新增 `.events-weeks { flex-shrink: 0; padding-bottom: 20px; background-image: repeating-linear-gradient(...); }`：把直向格線背景跟原本「捲到底留 20px」的 `padding-bottom` 都搬到這一層——`flex-shrink: 0` 讓這層永遠維持自然內容高度，格線只會畫到實際週列的高度為止，不會延伸到卡片以外
- `.events-day-grid` 的 `flex: 1` 改成 `flex: 0 1 auto`（grow:0／shrink:1／basis:auto）：`basis:auto` 讓框的「預設大小」直接等於 `.events-weeks` 的實際內容高度，`grow:0` 代表內容不夠高時不會被硬撐大，卡片自然收到跟內容一樣高，多出來的空間變成 `.events-calendar-col` 的留白（在白色卡片邊框「外面」，不是卡片內部的空白）；保留 `flex-shrink:1` + 既有的 `min-height:0`，內容真的超過可視高度時（月份週數多、展開全部橫幅…），這個框還是會被壓縮到剩餘可視空間、靠 `overflow-y:auto` 內部捲動，不影響「`.events-day-grid` 是唯一真正捲動來源」的設計（見上方「月曆捲動重做」）
- 順手拿掉 `.events-week-row:last-child { border-bottom: none; }`，讓最後一週跟其他週一樣保留下框線——即使極端情況下卡片底部仍留一點空白（例如 flex-shrink 壓縮到剩餘空間但還沒完全貼齊），也有清楚的框線跟內容分界，不會再誤判成「這一列」的一部分

**驗證方式**：`flex: 1`（`flex-basis: 0%`）vs `flex: 0 1 auto`（`flex-basis: auto`）是純粹的 CSS flexbox 基礎行為差異，不依賴資料狀態；本機起 dev server 開 `events.html`，月曆篩到 0 筆活動的縣市/月份，量測 `.events-day-grid` 高度應該緊貼 `.events-weeks` 的實際內容高度（週列高度總和 + 20px padding-bottom，手機版還要再加 `--events-top-bar-height` 這份合法的頂部留白），跟卡片可視高度只會差 1px 內的邊框誤差。

### `.events-filter-row`：篩選列 ⇄ 月曆導航 ⇄ 拼貼排列切換共用同一列（v32）
`.filter-bar`（篩選 pill）、`.events-toolbar`（月曆上/下個月導航）、`.events-collage-toolbar`（拼貼排列切換）合併成同一列 `.events-filter-row`，彼此垂直置中；`.events-toolbar`／`.events-collage-toolbar` 互斥顯示（依 `state.view` 用 `[hidden]` 切換），視覺上是同一個「靠右」的位置，同一時間只會出現其中一個。`.events-toolbar`／`.events-collage-toolbar` 都用 `flex-shrink: 0`（不能設 `flex:1`/stretch，不然會把對方的位置搶走或把整列擠爆），靠 `.filter-bar` 的 `flex:1` 把它們推到最右邊。

手機（月曆模式下，桌機那種「跟 filter-bar 同一列、靠右」在窄螢幕會被 pill 群組的橫向捲動擠到看不見，改成讓 `.events-filter-row` 在 ≤900px（v33.4 前為 768px）允許換行（`flex-wrap: wrap`）。`.events-toolbar` 真正被迫吃滿 `width: 100%`（強制換到下一行）的斷點是 ≤959px——單一行放不下一個佔滿整列寬度的 item，會自動被擠到下一行，效果等同「另起一行」但不用真的搬動 DOM；900～959px 這段區間 `.events-toolbar` 仍維持跟 `.filter-bar` 同一行（`.filter-bar` 的 `flex:1` 會先收縮讓出空間），只有窄到 959px 以下才真的換行，比原本統一用 900px 的版本多留了一點「同一行」的空間（**v34 追加調整**：原本 900px 就會強制換行，這次拆成兩個斷點）。換行後用 `:has()` 偵測（`.events-filter-row:has(> .events-toolbar:not([hidden]))`）把 `.events-filter-row` 原本給 pill 列準備的 `margin-bottom: 20px` 縮成 `12px`，避免換行後工具列跟月曆之間顯得太鬆；`:not([hidden])` 是為了排除拼貼模式（`.events-toolbar` 被隱藏、`.events-collage-toolbar` 顯示）不受這次調整影響，維持原本 20px。**v34 追加**：≤900px 且月曆檢視（同樣用 `.events-filter-row:has(> .events-toolbar:not([hidden]))` 判斷）時，`.filter-scroll`（類型／作品／縣市 pill 的捲動容器）上方多留 `margin-top: 4px`，讓換行後的第二行跟第一行的 pill 列不要貼太緊。

### 拼貼列表獨立包一層 `.collage-list-wrap`，避免被重繪洗掉（v32）
手機列表排列模式專用的「最後更新｜回報表單｜更新日誌」列，要跟卡片一起被捲走（不是固定在頂部），不能直接塞進 `#eventsCollageList` 裡面——那個容器的 `innerHTML` 每次篩選/排序/資料重新載入都被 `renderCollageList()` 整段覆寫，塞在裡面會被洗掉。改成外面包一層 `.collage-list-wrap`（真正的捲動容器，`overflow-y: auto` 搬到這裡），這一排固定當第一個 child、`#eventsCollageList`（純卡片格線）當第二個 child，兩者一起被 wrap 捲動，grid 重新渲染不會動到這排；`hidden` 屬性也是切在 `.collage-list-wrap` 這一層（`applyCollageContainers()`），不是切在內層的 `#eventsCollageList`。

### 拼貼「當日活動」drawer 開合動畫對齊（v32）
`.events-page-body` 的 `margin-right`（drawer 開啟時把月曆「往左推」）補上 `transition`，時間曲線刻意跟 `.day-events-panel` 本身的滑入 transition 對齊，兩邊視覺上像同一塊東西在移動，不是各自獨立的兩個動畫。

### Day events panel／月曆導航／events-card 視覺細修（v34）
一批針對月曆導航跟「當日活動」drawer 的小型視覺調整，跟功能邏輯無關：

- **`.events-nav-group`（月曆上/下個月按鈕）補上 hover 效果**：原本沒有任何 hover 狀態，新增 `border-radius: 50%` + hover 時 `background: var(--fill-gray6); color: var(--fill-blue)`，比照 `.day-events-close`/`.grid-modal-close` 等既有 icon button 的 hover 語言
- **`events-month-label` 顯示格式改為 yyyy/mm**：從「2026年9月」改成補零的「yyyy/mm」（例：`2026/09`），`renderEventsCalendar()` 用 `String(state.month.getMonth() + 1).padStart(2, '0')` 補零
- **`.events-card`（當日活動 drawer 卡片列表）補齊 hover 效果**：原本只設了 `.events-card:hover { border-color: var(--fill-blue); }`，但沒設 `border-style`/`border-width`，實際上沒有任何視覺變化；補上 `border: 1px solid transparent` + `transform: translateY(-2px)` + `box-shadow: inset 0 0 0 0.5px var(--fill-blue), 0 8px 24px rgba(0,102,255,0.16)`，比照 `.loc-card-grid:hover`
- **`.day-events-body` padding 調整**：左右 padding 從 16px 改成 20px；手機版（≤720px）額外把上方 padding 改成 8px（桌機維持原本的 4px）
- **`.day-events-panel` 手機版（≤720px）header 改比照 `.filter-sheet-header`**：標題從靠左置中改置中對齊、字重從 700 降到 500、關閉鈕從跟標題同排改成絕對定位在右側垂直置中（`position:absolute; right:20px; top:50%; transform:translateY(-50%)`），跟篩選/排序的手機 bottom sheet 用同一套 header 語言；同時拿掉原本 header 頂部的 `border-top: 1px solid var(--fill-blue)`（原本用來區隔 sheet 跟上方遮罩，改用置中標題的樣式後這條線顯得多餘）
- `.events-toolbar` 換行斷點（900px → 959px）跟 `.filter-scroll` 月曆模式間距（+4px）見上方「`.events-filter-row`」章節

### GA4 事件（活動行事曆專屬，追加於上方主表之後）
| 事件名稱 | 觸發時機 | 參數 |
|---|---|---|
| `events_page_view` | 頁面載入完成 | `device` |
| `events_view_switch` | 切換「總覽／月曆」 | `view`, `device` |
| `events_collage_layout_switch` | 總覽內切換「格狀／列表」 | `layout`, `device` |
| `events_month_nav`（新增） | 點月曆「上一月／下一月」導航按鈕 | `direction`(prev/next), `device` |
| `events_week_expand`（新增） | 點某週橫幅清單的「全部顯示／部分顯示」切換按鈕 | `week_key`, `action`(expand/collapse), `device` |
| `events_day_more_open` | 打開「當日活動」清單 drawer | `date_key`, `count`, `device` |
| `events_day_more_close` | 關閉 drawer | `method`(x_button/backdrop_click/view_switch), `device` |
| `events_detail_open` | 打開活動詳情 Modal | `event_id`(該組所有地點 id 用 `+` join), `location_count`, `source`, `device` |
| `events_detail_close` | 關閉活動詳情 Modal | `method`(backdrop_click/x_button), `device` |
| `events_city_tab_switch` | 詳情 Modal／活動頁切換地點頁籤 | `event_id`, `perm_id`, `source`, `device` |
| `events_carousel_nav` | 詳情 Modal 輪播圖切換 | `direction`, `device` |
| `events_lightbox_open`（v33.1 新增） | 詳情 Modal 內點圖放大（`data-lightbox`） | `event_id`, `device` |
| `related_machines_nav_click`（v33.3 新增） | 詳情 Modal「相關機台」卡片列左右箭頭按鈕，捲動卡片列 | `direction`(prev/next), `event_id`, `source`, `device` |
| `character_tag_click`（v33.4 新增，沿用跟機台版同一事件名稱） | 活動詳情 Modal 內點「作品」標籤，篩出同作品所有活動 | `character`, `event_id`, `source`, `device` |
| `character_chips_toggle`（v34 新增） | 活動詳情 Modal 內「+N 個作品」展開／收合按鈕（跟點作品名稱本身的 `character_tag_click` 是不同事件） | `expanded`(true/false), `event_id`, `source`, `device` |
| `events_quick_filter_toggle`（v34 新增） | 「今日活動」／「有抽卡 / 相卡機」快速篩選 pill 點擊 toggle | `filter_type`(ongoing_only/has_related_machine), `filter_state`(on/off), `device` |
| `events_share_click` | 點擊分享按鈕 | `event_id`, `source`, `device` |
| `events_share_link_opened` | `?event=` 永久ID精準比對成功，自動開啟對應活動詳情（v33 上線，v33.2 改用永久ID） | `event_id`（A 欄流水號）, `device` |
| `events_share_link_legacy_fallback`（v33.2 新增） | 永久ID比對失敗，退回比對到 A 欄流水號有找到列（舊格式連結）；此時刻意不開啟任何內容 | `event_id`（連結裡的 A 欄值）, `device` |
| `events_share_link_target_missing` | 永久ID、A 欄流水號都找不到對應地點，顯示「已下架」toast（v33 上線） | `event_id`, `device` |
| `events_search` | 搜尋框輸入（debounce 800ms，關鍵字長度 ≥2 才記） | `search_term`, `device` |
| `events_search_url_restored`（v33.4 新增） | 讀到 `?q=`／篩選參數／`view=calendar` 任一參數並還原成搜尋/篩選狀態的那一刻（帶搜尋條件的網址被打開，`?event=` 分享連結的 else 分支） | `has_keyword`, `has_filter`, `view`(calendar/collage), `device` |
| `gmaps_click` | 詳情 Modal／活動頁點 Google Maps | `event_id`, `perm_id`, `source`, `device` |
| `search_box_focus` / `search_clear` | 搜尋框聚焦/清除（沿用首頁事件名稱） | `source`(events_desktop_toolbar/events_mobile_toolbar), `device` |
| `filter_click`／`filter_clear`／`filter_panel_open`／`filter_panel_close`（`gaPrefix: 'events_filter'`） | 篩選 pill/面板互動（`filter-widget.js` 內部送出，事件名稱前綴由呼叫方決定，這裡實際送出的名稱是 `events_filter_click` 等） | 同首頁對應事件 |
| `sort_panel_open`／`sort_panel_close`／`sort_change`／`geo_permission_result`（`gaPrefix: 'events_sort'`） | 排序面板互動（`sort-widget.js` 內部送出，實際事件名稱是 `events_sort_panel_open` 等） | 同首頁對應事件 |

**待辦**：`events_search_url_restored`（v33.4 新增）尚未到 GA4 後台「自訂定義」註冊 `has_keyword`／`has_filter`（`view`/`device` 都是既有維度），也還沒登記進「GA4 事件追蹤表」Notion 資料庫。 `character_tag_click`（v33.4 追加）也尚未到 GA4 後台「自訂定義」註冊，也還沒登記進「GA4 事件追蹤表」Notion 資料庫；`character`／`event_id`／`source`／`device` 四個參數裡只有 `character` 是全新參數，其餘三個都是既有維度（`event_id`／`source`／`device` 前面各事件已經在用），理論上只差把事件名稱本身跟 `character` 這個新參數登記進去。以上其餘全新事件（含 `events_month_nav`／`events_week_expand`／v33.1 新增的 `events_lightbox_open`）尚未到 GA4 後台「自訂定義」註冊自訂維度／參數說明文字；`events_lightbox_open` 沿用既有的 `event_id`／`device` 維度，不用額外註冊新參數。v33.3 新增的 `related_machines_nav_click` 同理：`direction`／`event_id`／`source`／`device` 四個參數都是既有維度（`direction` 已因 `events_carousel_nav`／`events_month_nav`／`carousel_nav` 等事件註冊過），理論上不用額外註冊新維度，但事件本身（`related_machines_nav_click` 這個事件名稱）還是要在 GA4 後台跟「GA4 事件追蹤表」Notion 資料庫各登記一次；另外**`event_title_click`／`related_machine_click`（v33 上線）這兩個事件本身也尚未登記進 Notion 資料庫**，是既有缺口不是這次新增的，一併提醒。`events_share_link_opened`／`events_share_link_legacy_fallback`／`events_share_link_target_missing` 三個事件已於 v33.2 補登記進「GA4 事件追蹤表」Notion 資料庫（`events_share_link_legacy_fallback` 是這次新增的事件，另兩個是 v33 就已上線但先前漏登記的既有事件，這次一併補登記並把內容更新成三段式判斷的最新行為；`page_id`／流程見下方「外部工具筆記」）；資料庫「新增版本」欄位 schema 選項已補上 v33／v33.2，三筆記錄的版本欄位也都設定完成（`events_share_link_opened`／`events_share_link_target_missing` 標 v33，`events_share_link_legacy_fallback` 標 v33.2）。 `character_chips_toggle`（v34 新增）尚未到 GA4 後台「自訂定義」註冊全新參數 `expanded`，也還沒登記進「GA4 事件追蹤表」Notion 資料庫；`event_id`／`source`／`device` 都是既有維度不用重新註冊。 `events_quick_filter_toggle`（v34 新增）同理尚未到 GA4 後台「自訂定義」註冊 `filter_type`／`filter_state` 這兩個全新參數，也還沒登記進「GA4 事件追蹤表」Notion 資料庫；`device` 是既有維度不用重新註冊。

### 活動分類色碼（EVENT_CATEGORIES，events.css）
`events-data.js` 的 `EVENT_CATEGORIES` 直接在程式碼裡寫死 hex 值，對應 Google Sheet 活動分頁 B 欄（類型）的字串值必須完全一致：POP-UP `#2BADB9`、展覽 `#0066FF`、其他 `#1B813D`、CAFÉ／餐廳 `#BE185D`、特典 `#7C3AED`。這組色碼同時被月曆橫幅左側色條（`.events-bar::before`）、分類 badge（`.events-bar-cat`／`.events-detail-type-badge`，靠 `--bar-color` 這個 CSS 變數帶進來）、拼貼卡片跟詳情 Modal 共用，改色只要動 `events-data.js` 一處。**v33.2 修正**：本節先前記錄的色碼（POP-UP `#EA580C`、其他 `#FFCF48`、CAFÉ／餐廳 `#16A34A`）跟實際程式碼對不上，這次核對 `js/events-data.js` 後更正為實際值（`spec.md` 同步修正）。

### FAB（`.events-link`）幾個容易忽略的 CSS 細節
- **`gap: 0` 不是 `6px`**：收合狀態下 `.events-label` 雖然靠 `max-width:0` 視覺上沒有寬度，但 flex `gap` 是「item 之間」的間距，不看 item 本身是不是 0 寬——圓形按鈕裡只要還有兩個 flex item（icon + label），就會多插入一段看不見的間距，`justify-content:center` 會把「icon + 這段空隙」一起置中，icon 本身被往左推大約半個 gap，肉眼看起來偏心。改成收合時 `gap:0`，只在 hover 展開成膠囊時才透過 `@media (hover:hover) and (min-width:901px)`（v33.4 前為 `min-width:769px`）的規則加回 `gap:6px`（多加這個 `min-width` 是為了避免觸控筆電這類 `hover:hover` 為真但螢幕窄的裝置，在手機排版下誤展開成長條膠囊）。
- **`body.map-view .events-link` 的顯示規則（v33.2 改成依斷點區分，原本是不分裝置一律 `display:none`）**：
  ```css
  @media (max-width: 900px) {
    body.map-view .events-link { display: none; }
  }
  @media (min-width: 901px) {
    body.map-view .events-link { z-index: 1100; }
  }
  ```
  ≤900px（手機／平板，跟全站篩選/地圖版面同一個斷點；v33.4 前為 768px）：地圖模式隱藏 FAB——這個斷點下桌機側邊欄變成貼底 fixed 全寬 bottom sheet，FAB 固定右下角常跟 Leaflet 內建控制項或展開的 bottom sheet 內容卡在一起；地圖模式本身也已經有明確的返回列表視圖入口（view-toggle），不缺這顆固定入口。≥901px（桌機；v33.4 前為 769px）：**v33.2 起改回保留顯示**——桌機側邊欄是常駐在畫面左側的 400px 面板，不會跟右下角的 FAB 互相遮擋；額外把 `z-index` 從平常的 500 拉高到 `1100`，蓋過同樣疊在右下角、Leaflet 預設 `z-index: 1000` 的 attribution 控制項（見上方「地圖 Marker 設計」章節提過的 Leaflet 預設 z-index）。`events.html` 沒有地圖／列表模式的差異，這條規則對它不生效。

### `.filter-bar` 選擇器範圍修正（events.css，v40 重構遺留的死規則）
`.events-filter-row .filter-bar { background:none; padding:0; }` 這條規則原本寫的是 `.events-calendar-col .filter-bar`，是 v40 重構（搜尋列／filter-row／星期列從 `.events-calendar-col` 搬進 `#eventsTopBar`／`.events-topbar-controls`）之前的舊選擇器。重構後 `#eventsFilterBar` 已經不在 `.events-calendar-col` 底下了，這條規則變成完全比對不到任何東西的死規則——安靜地失效、不報錯、肉眼也看不出差異，直到實測才發現：`filter-bar` 自己的左右 20px padding 疊加在外層 `.events-topbar-controls` 的 20px padding 上面，手機版第一個 pill 距離視窗左緣變成 40px（20+20），不是預期的 20px。改成 `.events-filter-row .filter-bar`，比對到現在實際包著 `#eventsFilterBar` 的容器，覆寫才真的生效。**教訓**：DOM 結構搬遷（v40 這類把區塊移進新 wrapper 的重構）之後，記得檢查原本綁在舊祖先選擇器上的規則有沒有變成死規則——CSS 對比對不到的選擇器不會有任何警告。（後續更新：`.events-topbar-controls` 這層 wrapper 後來整個拿掉了，`.toolbar`／`.events-filter-row`／`.events-weekday-row` 現在直接是 `#eventsTopBar` 的子元素，各自管自己的左右 padding／margin，比照 app 頁 `#topBar` 底下 `.toolbar`／`.filter-bar` 平行、各自獨立的結構，不再需要額外的分組 wrapper。）

### 月曆直向格線的數學推導（events.css，v32／v38.3 修正）
月曆整個容器（`.events-day-grid`）背景用 `repeating-linear-gradient` 畫 7 等分直線，取代只在某一週或某個區塊補格線的做法——用 `background-image`（不是疊一層 element）的好處是繪製順序在子元素內容之下，日期格子、活動橫幅的底色會蓋住線，只有真正空白的地方才透出來，不會有「一條線硬生生切過一個橫跨多天的活動橫幅」的畫面。

**v38.3 修正週期算法**：原本週期直接用 `calc(100% / 7)`，沒扣掉 `.events-week-daynums` 那個真實 grid 用掉的 6 條 1px gap，算出來的週期比真正的「一欄 + 一條縫」寬了大約 5px，且越右邊的線累積誤差越多。月曆全版寬（~960px+）時 5px 幾乎看不出來，但「當日活動」drawer 往左推、月曆欄位變窄之後，同樣 5px 的絕對誤差佔每一欄的比例變大很多，才會看起來「格線歪掉、往左偏移」——不是推版面本身的 bug，是這條背景假格線本來就跟真實 grid 欄寬對不齊，只是變窄後才被看見。推導：真實欄寬 `c = (100% - 6px) / 7`（7 欄 6 條 1px gap），一欄+一條縫的週期 `P = c + 1px = (100% + 1px) / 7`，改成 `repeating-linear-gradient` 的 4 個 `calc()` 分子要一起改，不能只改其中一個。滑鼠 hover 整欄外框（`.events-week-hover-col`，見「月曆橫幅列排版與 hover 外框」段落）的 `left`／`width` 是 JS 用同一套算法算的 inline style，跟這裡的背景格線共用同一個推導，兩邊要一起改。

### 橫幅色條與分類 badge 的 CSS 技巧
- **`.events-bar::before` 用偽元素畫左側色條，不用 `border-left`**：原本用 `border-left: 4px solid` 畫色條，圓角會完全跟著 `.events-bar` 本身的 `border-radius` 走——CSS Backgrounds §5.5 規定同一邊兩個角半徑加總超過該邊長度時瀏覽器會等比縮小，色條只有 4px 寬，算出來的圓角被壓得極小、幾乎看不出來，跟淡色底框的圓角視覺上不像同一組設計。改成獨立偽元素後，色條自己的 `border-radius`（8px，跟外層 bar 同一個數字）不受外層 box 尺寸牽連，兩端會是完整看得出來的圓角。
- **`--bar-color` 沒餵到會整條宣告失效，不是掉回預設色**：`.events-bar-cat`／`.events-detail-type-badge` 的 `border`／`color` 都吃 `var(--bar-color)`，這個變數必須設在該元素自己身上或繼承自外層祖先——沒有這個變數，`var()` 解析直接失敗，整條宣告作廢，不是掉回某個預設色，視覺上會變成沒有框線、文字退回瀏覽器預設黑色。月曆橫幅（`barHtml()`）是設在外層 `.events-bar` 上讓子元素繼承；當日活動 drawer 卡片（`eventGroupCardHtml()`）沒有這層外層元素，直接設在 `.events-bar-cat` 自己身上（`style="--bar-color:${color}"`）。之後新增用到 `.events-bar-cat`／`.events-detail-type-badge` 的地方，一定要記得餵這個變數。

### 拼貼列表 grid 列高崩塌 bug（events.css，v34.1）
`.collage-list-grid` 資料筆數一多（events 目前實測 200+ 筆），`grid-auto-rows: auto` 算出來的列高會被壓成幾乎 0px，卡片整張被 `.loc-card-grid` 的 `overflow:hidden` 裁成一條細線。根因是這個容器過去自己是 `flex:1; min-height:0` 的 flex item，本身高度被撐成「容器剩餘空間」這種明確值（不是自然高度），列數又遠超過這個高度；瀏覽器算 `auto` 列高退回去看每個格子項目的「自動最小尺寸」，而 `.loc-card-grid` 剛好設了 `overflow:hidden`（給 16px 圓角用）——CSS 規格規定 `overflow` 非 `visible` 的元素這個自動最小尺寸算 0，三個條件疊在一起，列高就被壓到接近 0。修法：把 `flex:1`／`min-height:0`／`overflow-y:auto` 搬到外層新增的 `.collage-list-wrap`，`.collage-list-grid` 自己變回自然高度（跟首頁 `.grid` 在 `#gridView` 裡的情況一致，本來就不會踩到這個問題），`grid-auto-rows: min-content` 留著當保險不拆掉。

### 拼貼「當日活動」drawer 往左推的實作機制（補充「拼貼「當日活動」drawer 開合動畫對齊」）
drawer 開啟時只有星期列（`#eventsWeekdayRow`）跟月曆導航（`.events-nav-group`）要跟著月曆格線往左縮，header／搜尋列／篩選列要維持全寬——不能整個 `#eventsTopBar` 套 `margin-right`（那樣會連 header 都一起縮）。做法是只在這兩個子元素自己身上加 `margin-right: 360px`（`body.day-events-open` 且桌機寬度時）：`#eventsWeekdayRow` 是 `#eventsTopBar` 裡一個普通 block 元素（`width:auto`），加 `margin-right` 只會讓它自己變窄，不影響同一容器裡的其他兄弟元素；`.events-nav-group` 則是 `.events-toolbar`（`flex-shrink:0`，寬度貼齊內容含這個 margin）裡唯一的 flex item，效果是 `.events-toolbar` 整體寬度不變（右邊界仍在 `#eventsTopBar` 右緣），但 `.events-nav-group` 的可視內容（按鈕＋月份標籤）在框內往左移動 360px，視覺上跟月曆格線／星期列對齊，不用去動 `.events-toolbar`／`.events-filter-row` 本身（那樣會連 `.filter-bar`／篩選 pill 一起被牽動）。

### 其他 UI 細節設計理由
- **城市切換 tab（`.events-city-tabs`）不共用篩選 pill 的 class**：視覺上跟 `.filter-pill` 同一套「藥丸形、active 實心藍底白字」語言，但獨立一份 class（不共用 `.filter-pill`），因為篩選 pill 的行為（開合面板／清除）跟這裡單純的「切換顯示內容」不一樣，共用容易互相牽動。**v34**：`.events-city-tab.active` 補上 `font-weight: 500`，被選取的城市在視覺上更明顯跟未選取的區分開來（之前 active／未 active 只有底色跟文字顏色不同，字重一樣）。
- **當日活動 drawer 卡片改單欄（`.events-card-list`，v39.1）**：這份清單只用在 400px 寬的 drawer 裡，兩欄會讓每張卡片窄到 180px 左右，標題/地點容易換行擠壓，單欄比較好讀；drawer 卡片同時拿掉了縮圖（v38.1），只剩文字內容，一次要看好幾張、寬度有限，純文字掃視速度更快。
- **「已結束」用降低整張卡片透明度，不加灰階濾鏡**：`.collage-card.is-ended`／`.loc-card-grid.is-ended` 只降 `opacity` 到 0.6，圖片保留原色，比灰階濾鏡更柔和——卡片數量多時拼貼牆不會有一半整片變灰。兩種卡片語言共用同一顆 `.is-ended` class，數值也要一致，不然切換排列方式時「已結束」深淺會不一樣。


### `buildGroups()` 合併多地點活動時取最寬日期範圍（events.js）
理論上同一組（標題＋期間相同）的多個地點，`start`／`end` 應該完全一致，但仍寫成「取涵蓋範圍最大的一份」（`if (ev.start < group.start) group.start = ev.start`／`if (ev.end > group.end) group.end = ev.end`），防呆萬一表單裡兩個地點日期填得不完全一樣，篩選／月曆判斷仍以最寬的範圍為準，不會因為其中一列填錯幾天就整組消失或提早結束。

### `findGroupByKey()` 刻意查 `allEvents`（未篩選）而不是 `visibleGroups()`
詳情 Modal／分享連結還原用的查找都吃**未經篩選**的全量資料，理由跟 `ensureGroupKeyMap()` 一樣：如果改查目前篩選後的 `visibleGroups()`，使用者篩選條件剛好不含這組活動的分類時，點開一個已經開著的詳情 Modal 或分享連結進來會找不到對應的 group，變成無法開啟。

### 月曆橫幅排列演算法：`weekEventBars()`（events.js）
每一週橫幅的擺放分兩步：先算每個 group 在這一週實際涵蓋的欄位範圍（`colStart`／`colSpan`，只算這一週裡真的有顯示日期的欄，不延伸到留白格），再排序決定處理順序，最後用 `rowLastCol` 陣列（記錄每個 row 目前佔用到的最後一欄）做簡單的區間排程：找第一個「目前佔用範圍在這個 bar 開始欄位之前」的 row 放進去，找不到就開新 row。

**v35.2 改成「剩餘天數優先」**：排序 key 改成 `daysUntilEnd(group, today)`（活動距離結束還剩幾天，已結束回傳 `Infinity` 排最後）由小到大排，同樣剩餘天數才退回原本那組橫向排列規則（開始欄位小的優先、同開始欄位時橫跨天數多的優先）當 tie-break。這是 Gill 明確要的「行動導向」排序——快結束的活動要優先被看到，提醒使用者「這個快沒了要趕快去」；代價是這個排序不再照開始欄位排，餵給下面貪婪打包演算法時，可能沒辦法拿到列數最少的最佳排法（一個橫跨多天的長活動可能因為剩餘天數比較多，被一個快結束的短活動擠到後面、掉到下一列），是刻意接受的取捨。

### 月曆渲染效能修正：`visibleGroups()` 避免重複計算（v34 修正）
開發「有抽卡 / 相卡機」快速篩選時，Gill 發現月曆檢視下點擊這顆篩選 pill 反應明顯變慢，一度懷疑是本機開發伺服器（live server）的問題、正式上線後會恢復正常——實際排查後確認**不是**，是純粹的前端 JS 計算量問題，部署到正式站也會一樣慢：`renderEventsCalendar()` 底下 `renderWeekRow()` 每週呼叫一次，週內每個日期格又各自呼叫 `eventsForDate(date)`（內部呼叫 `visibleGroups()` 重跑一次完整的 `visibleEvents()` 篩選鏈），`weekEventBars()` 也獨立再呼叫一次 `visibleGroups()`——一個月的月曆下來，`visibleGroups()`／`visibleEvents()` 被重複計算約 40～50 次；「有抽卡 / 相卡機」篩選啟用時，每次重算還要對每個活動各自呼叫 `findRelatedMachines()` 跟全部機台比對一次，成本又再被放大一輪。

修正方式：把 `visibleGroups()` 提升到 `renderEventsCalendar()` 裡只算一次，透過參數往下傳——`renderWeekRow(week, today, weekKey, groups)`、`weekEventBars(week, groups)` 都改吃這個已經算好的 `groups`，日期格改用 `groups.filter((g) => isWithin(date, g))` 從既有結果篩選，不再各自重新呼叫 `visibleGroups()`。`eventsForDate()` 本身沒有動，因為它在非熱路徑的 `openDayEventsPanel()` 還有用到，只是不再被 `renderWeekRow()` 熱路徑呼叫。

### `.events-week-hover-col` 疊在橫幅「上層」是靠 DOM 順序，不是 z-index
`renderWeekRow()` 刻意把 `.events-week-hover-col` 這個絕對定位圖層放在 `.events-week-bars` **之後**：兩者都是 `position` 非 `static`、`z-index` 都是 `auto` 的元素，同一個堆疊層級（stacking context）裡沒有設 `z-index` 時，堆疊順序完全照 DOM 順序決定，後出現的畫在上面。這樣 hover 外框才會蓋在橫幅色塊「上層」，滑鼠移過去能看到完整一圈框線，不會被橫幅擋住切成一段一段。之後如果要調整這幾個元素的疊放順序，記得這裡沒有用 `z-index` 控制，改 DOM 順序就會直接影響視覺結果。

### 觸控裝置刻意不綁 hover 監聽（`isDesktopPointer()`，events.js）
日期格子的 `mouseenter`／`mouseleave`（整欄外框效果）只在 `isDesktopPointer()`（`hover:hover` 且 `pointer:fine`）為真時才綁定，觸控裝置完全不綁，不是綁了但沒效果——因為部分瀏覽器會在 `tap` 時補一次「幽靈」`mouseenter` 事件，觸控裝置上硬綁這組事件會有不一致的行為（外框忽現忽不現），乾脆整組跳過。

### 拼貼列表卡片沿用首頁 `.loc-card-grid`，不是另一套卡片語言（`eventListCardHtml()`，events.js）
拼貼「列表」排列（跟「格狀」是完全不同的卡片語言）直接沿用首頁地點列表卡片的完整 class 組合（`.loc-card-grid`／`.card-top`／`.card-badge-row`／`.type-badge`／`.ending-badge`／`.card-name`／`.card-limited`／`.card-tags`／`.tag`／`.card-actions`／`.btn-expand`，全部定義在 `style.css`，兩個頁面都有載入），連互動邏輯都比照首頁 `grid.js` 的 `renderGrid()`：整張卡片都可以點擊展開詳情，「詳情」按鈕是冗餘的點擊目標（v34 之前是卡片本身不能點、只有「詳情」按鈕可以點，見上方 v34 說明）；卡片上不放縮圖（首頁列表卡片本身也沒有圖，圖只在「詳情」彈窗裡）、不放「在 Google Maps 查看」連結（只留在詳情 Modal 裡，那裡本來就有，多地點時還能切城市 tab 各自查看，卡片這層不需要重複一份）。首頁的 `.type-badge` 只有 `.gacha`／`.photocard` 兩種寫死的顏色，這裡活動類型有五種（`EVENT_CATEGORIES`），改用 inline style 帶入對應色碼，視覺上仍是同一顆「白底、色框、色字」的 badge，只是顏色來源不同。多地點活動的 tag 只列縣市（不重複的城市各一顆），不顯示場地；單一地點才顯示場地——因為多地點時「場地」這個欄位每個地點都不一樣，不適合放在合併後的單一卡片上。

### `syncEventsPanelOffset()`：drawer 頂部對齊錨點依檢視模式切換（events.js）
「當日活動」drawer 頂部要跟月曆頂部切齊，量的原本一直是 `.events-page-body`（真正在捲動的月曆格線容器）的 `getBoundingClientRect().top`。v32 把星期列（`#eventsWeekdayRow`）搬進 `#eventsTopBar` 之後，星期列已經不算在 `.events-page-body` 裡面，如果還是只量 `.events-page-body` 的頂部，drawer 頂部會比「星期列＋格線」這一整塊月曆卡片的視覺頂部低一截（矮了一個星期列的高度），跟月曆對不齊。修法是依目前是不是月曆檢視動態換錨點：月曆檢視時（星期列沒有 `hidden`）改成量星期列自己的頂部，讓 drawer 跟整張月曆卡片（星期列+格線）齊高；拼貼檢視星期列本來就是 `hidden`，這時沒有「月曆」可以對齊，維持原本量 `.events-page-body` 頂部的行為。跟首頁 `--top-bar-height` 是同一種坑（訪客 banner 非同步出現、高度晚一步變化），同樣改用 `ResizeObserver` 盯 `header`／`.visitor-banner`／`#eventsWeekdayRow` 本身的尺寸變化，不用為每個成因各自補監聽。

### 活動詳情 Modal 城市頁籤：哪些欄位共用、哪些因地點而異（`locationSectionHtml()`，events.js）
同一組有多個地點（例如台北／高雄同時開）時，標題／圖片／分類／期間只畫一份（合併後在最外層），只有場地、地址、營業時間、更多資訊連結、Google Maps 連結這幾項因地點而異，改放進城市 tab 切換的內容區塊（`#eventDetailLocationSlot`）裡，切 tab 只換這個 slot 的內容，不整份重繪 Modal——跟月曆橫幅、卡片是同一套「合併共通欄位，只有真的因地點而異的內容才分開」的設計原則。

**v34：地址欄位不重複顯示縣市**：`locationSectionHtml()` 組地址字串原本無條件寫成 `` `${loc.city}${loc.addr}` ``，但 Google Sheet 部分列的 `addr`（地址欄）本身就已經帶縣市開頭（例如「臺北市中正區正守里市民大道三段2號」），疊加 `loc.city`（「臺北市」）後 Modal 會顯示成「臺北市臺北市中正區...」。改成防禦性判斷：`loc.addr` 已經以 `loc.city` 開頭時就直接用 `loc.addr`，否則才補上 `loc.city`；不管資料源那一列的 `addr` 欄有沒有帶縣市開頭都能正確顯示，不用回頭清資料。


---

## 外部工具筆記

**Notion**
- fetch：用完整 URL（含 `?source=copy_link`）
- update：用裸 UUID `372feb89-ce7e-811c-9a4e-fac174a5691f` 作為 `page_id`（「台灣抽卡機地圖 — 設計迭代紀錄」主頁）
- 插入內容：用 `old_str`/`new_str` 鎖定標題文字作為錨點
- 「GA4 事件追蹤表」資料庫（v33.2 記錄）：`data-source url` 為 `collection://ae0f94e1-cee0-4a1c-a072-3045c60d105d`，database page 為 `3660da53-8fea-4922-9177-d1e065d5c2f7`；每個 GA4 事件是這個 data source 底下的一個 page，schema 欄位含「事件名稱」（title）／「新增版本」（select）／「觸發位置」（multi_select）／「分類」（select）／「參數」／「觸發時機」／「分析用途」／「已知限制」／「GA4 自訂維度已註冊」（checkbox）；新增/更新事件記錄時查這個 URL，不用每次重新 search

**Figma**
- `get_design_context` 用 `fileKey: 2ZsVk3lz1VafzFInqbj8Ug`
- `nodeId` 用 `-` 分隔（例如 `658-472`），不是 `%3A`
- 操作前先切換到正確 page，再 append nodes

---

## 文件位置

| 文件 | 說明 |
|------|------|
| `README.md` | 功能介紹、技術架構、欄位規格 |
| `spec.md` | 完整功能規格與設計規格 |
| Notion | 設計迭代紀錄（V1 起） |

### 主導覽（機台｜活動）：取代右下角 FAB
- 移除兩頁右下角的 `.events-link` FAB（含 `style.css` 內整段樣式），改成各頁一個 `<nav class="app-nav">`，同樣必須是 `body` 直接子元素（`#topBar` 手機版有 `will-change: transform`，放進去 `fixed` 會相對它定位，理由同上方「FAB：首頁 ⇄ 行事曆頁互通」）。
- ≤991px（手機＋平板直向）：貼底整條分頁列，高度 `--bottom-nav-h`（64px＋safe-area）。`body` 加 `padding-bottom` 讓內容區縮到分頁列上方；地圖模式 `.sidebar`（bottom sheet）改成 `bottom: var(--bottom-nav-h)`，`js/ui/map.js` 的 `levelHeightPx('full')` 扣掉分頁列高度；回到頂端按鈕同樣抬高。因此地圖模式現在也看得到「活動」入口（原本 FAB 在手機地圖模式是隱藏的）。
- ≥992px（桌機＋平板橫向）：左側 112px 欄（`--side-nav-w`），`body` 加 `padding-left`（分頁尺寸、間距見 v40.2）。欄內的 logo、回報表單、關於 KADO、最後更新都是 header 內既有元素，用 `position: fixed` 搬進欄內（所以 `#lastUpdated`、`#changelogLinkDesktop`、`.report-link` 的 JS 綁定都沒動）；回報表單／關於兩個連結多了桌機專用的 `.rail-icon`，手機版隱藏。header 在桌機只剩列表／地圖（總覽／月曆）切換鈕。
- 分頁連結保留舊 id：首頁的「活動」是 `#eventsLink`、活動頁的「機台」是 `#gachaMapLink`，GA `cross_page_nav_click`（`source: 'fab'`）照舊送出，不需改 JS。目前頁面的分頁用 `aria-current="page"` 標示並停用點擊。
- 圖示：機台＝`playing_cards`、活動＝`local_activity`，v40.2 起改 Material Symbols Rounded、未選 outlined／選中 filled（`.ic-o`／`.ic-f` 兩個 `<path>`）；回報表單＝`description`、關於 KADO＝`info`（只有 outlined）。
- 手機分頁列的回報表單／關於 KADO、滑動收起、`body` 預留 padding 釋放等細節見上方 v40.2 條目。
