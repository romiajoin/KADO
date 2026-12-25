# KADO!抽卡機在哪 — 規格文件

**網站網址：** https://kadotw.app/  
**GitHub Repo：** https://github.com/romiajoin/taiwan-gacha-map  
**最後更新：** 2026/12/25（**v45**（2026/12/25，搜尋、篩選、排序重做：打字出現建議、三顆篩選 pill 合成一顆「篩選」面板（手機、平板是底部 sheet）、排序改名並顯示距離；全站頂列統一 48px；內頁與 404 也能搜尋和篩選；手機、平板的機台列表上方顯示最後更新；GA4 埋碼補漏；未 commit）；**v44**（2026/12/23～12/24，活動、作品、縣市、機台地點、機台作品都有自己的頁面，可以被 Google 收錄；動態 sitemap、404 頁、麵包屑；列表模式的機台彈窗改成地點頁；網站改名「KADO！動漫活動・抽卡機」；按鈕、資訊列、圖片切換、間距統一；commit `1686e62`，已上線）；**v43.3**（2026/12/24，GA4 埋碼盤點：新頁面與 404 補事件、修正會誤導的數字、加上頁面類型與分享來源、機台回報改用永久ID 累計、清掉沒用到的程式；commit `1686e62`）；**v43.2**（2026/12/24，KADO logo 載入動畫：開場畫面、手機下拉刷新、第一次打開地圖；資料回來前不顯示筆數；commit `1686e62`）；**v43.1**（2026/12/23，活動頁「相關機台」同分頁開併卡彈窗並選好該台，commit `0b0c570`；次日改由地點頁取代）；**v43**（2026/12/21～12/22 介面細修與一個活動頁 bug：活動頁手機頂列改 grid（≤991px）；首頁卡片與機台 Modal 同場地併卡（多作品標籤列／chip 切換）；頁面底色改白、搜尋／pill／排序鈕用 `--fill-gray6`、月曆底色 `--calendar-bg`；全站關閉鈕統一 32px 灰底圓；桌機地圖詳情關閉鈕搬出捲動容器；當日活動面板標題列毛玻璃；修正網址帶參數載入活動頁（如 `?view=calendar`）時「今日活動」「抽卡／相卡機」pill 與排序鈕消失；全部只在工作目錄、未 commit、未在真機驗證）；**v42**（2026/12/20～12/21 手機地圖改版（≤991px，新檔 `js/ui/map-mobile.js`，桌機與手機列表模式不變）：改成「精簡頂列＋底部卡片輪播＋摘要 sheet」——輪播是可見範圍內的地點（同座標多台併一張、依距離排序、最多 30 張），點卡片開摘要 sheet（左右滑換台、handle 下方位置圓點、往上拉展開完整資訊、往下拉收回、Android 返回鍵先收 sheet），舊的 peek／mid／full 三段式 bottom sheet 移除；進地圖時依定位權限自動定位，或在還沒問過時顯示詢問小卡；12/21 追加質感更新（浮在地圖上的元素改毛玻璃、陰影改藍灰色調、標記漸層／叢集光暈／選中標記脈動光環）、「字」與定位鈕併成一組移到左上角；新增 GA 事件 `map_carousel_swipe`、`map_venue_open`、`map_venue_close`、`map_sheet_step`、`map_locate`、`map_locate_prompt`；已 commit（版面改版 `dd2b0a9`、12/21 追加 `43077a7`），**沒有真機實測**；細節見 CLAUDE.md v42）；前一版 **v41**（2026/12/19～12/20 自訂網域 `kadotw.app` 上線的落地紀錄：Cloudflare Registrar 購買、Cloudflare DNS 以 CNAME（DNS only）指向 Vercel、Vercel 設為 Production，`www.kadotw.app` 與三個舊 `*.vercel.app` 網址 308 轉址到 `kadotw.app`；訪客計數 Worker 已重新 `wrangler deploy`、CARTO API key 的 Referer 白名單補上 `kadotw.app`、Search Console 新增 `kadotw.app` 網域資源並提交 sitemap；程式碼的網址替換在 v40.1，這次沒有新的功能變更；Search Console「變更地址」已按、新 sitemap 狀態已變「成功」（12/25 使用者回報）；細節見 CLAUDE.md v41）；前一版 **v40.2**（2026/12/18～12/19 主導覽細節調整：桌機側欄 4 個分頁成同一組（每顆 72×72、間距 16px、選中藍字＋淺藍底），圖示統一改 Material Symbols Rounded（未選 outlined／選中 filled），「最後更新」放側欄底部拆成三行置中；手機／平板直向選中分頁不再有淺藍底，回報表單與關於 KADO 也搬進底部分頁列（列表底部那行只剩最後更新）；列表模式分頁列收起時 body 預留 padding 一起釋放（修掉下方灰底）；回到頂端按鈕改成藍色漸層 FAB＋Rounded 箭頭；細節見 CLAUDE.md v40.2）；前一版 **v40.1**（2026/12/19～12/20 主導覽取代右下角活動 FAB：手機＋平板直向改貼底分頁列、桌機＋平板橫向改左側 112px 側欄，4 個分頁（機台／活動／回報表單／關於 KADO），列表模式往下滑時跟頂部列一起隱藏、地圖模式一律顯示；搜尋支援多關鍵字（空格分隔、全部命中）且「台」「臺」通用，筆數單位改「筆」；修正活動頁點開／關閉詳情 Modal 時背景列表捲動位置跑掉（不再呼叫 `renderAll()` 重畫分批渲染的列表）；活動頁 title 改為 `KADO｜動漫快閃店·展覽·CAFÉ·特典活動情報`；網站改用自訂網域 `kadotw.app`，Worker 的 `SITE_URL` 改了要重新 `wrangler deploy`；細節見 CLAUDE.md v40.1）；前一版 **v40**（2026/11/29 訪客計數 KV 寫入額度預警（2026/11/24 收到 Cloudflare 免費額度 50% 通知）的處理紀錄：確認每次載入頁面就是一次 KV 寫入；機器人／測速工具、本機測試改只讀不寫，Worker 已重新部署（程式改動在 v38.1 條目，這次補上成因推論、取捨與部署步驟）；評估過「同一瀏覽器一天只 +1」但依 Gill 偏好還原，維持每次載入 +1；不升級付費；這次只整理文件、沒有新的程式變更；其他 v40 項目（活動頁頂部列重構等）見 spec.md「手機版頂部工具列滑動隱藏」、CLAUDE.md「`.filter-bar` 選擇器範圍修正」，沒有一併整理進這一行）；前一版 **v39**（2026/11/27 活動頁 title 調整：`events-app.html`、`api/events.js`、`api/event-share.js` 的 title 由 `動漫快閃店・展覽・CAFÉ・特典活動情報｜KADO！` 改成 `KADO!｜動漫快閃店・展覽・CAFÉ・特典活動情報`，品牌前置、`!` 半形；只動文案，畫面與功能沒變；**v39 追加：活動頁／首頁載入效能再優化**：`<head>` 提早預抓活動 Sheet 並在 10 秒內共用同一份回應（不再重複下載）、`modulepreload`／`preconnect`、活動拼貼前 2 張卡片改 eager＋`fetchpriority=high`（LCP）、拼貼分批渲染改用 IntersectionObserver、卡片縮圖 480px（Cloudinary `c_limit`／wsrv.nl 帶寬度）、卡片圖 `aspect-ratio` 占位（CLS）、`event-match.js` 正規化快取＋機台索引、forced reflow 修正（活動頁與首頁頂部工具列改 `ResizeObserver`＋`matchMedia`）、訪客計數與「最後更新」延後到 load／idle、iOS bottom sheet／彈窗 `max-height` 修正（header 不再被狀態列遮住）、活動頁 SVG 屬性筆誤修正；第二輪：gtag 延後、Leaflet `defer`、首頁不載 `events.css`、請求去重、外站圖片 wsrv.nl 縮圖、CLS／forced reflow／排序按鈕無障礙修正；首頁預抓機台 Sheet、首頁與活動列表 16＋40 分批渲染、HTML 殼層 Vercel CDN 短快取（`s-maxage=60`）、手機頂部列高度 fallback 211px；第四輪（2026/11/24，`5063458`、`14f3f55`）：活動頁頂部列同樣補 211px fallback（`/events` CLS 0.33→0.001、首頁 0.24→0）、活動列表版面 16＋40 分批（首批 517 張→16 張）、強制重排改 `ResizeObserver` 重新觸發＋`scrollTop` 延後讀取、`back-to-top` 到第一次 scroll 才計算）；第五輪（2026/11/24，`67203b1`、`919520e`）：首頁列表渲染完才抓活動 Sheet（不跟機台 CSV 搶頻寬）、首頁與活動頁 HTML 殼層都走 CDN 短快取，並逐頁跑過 Lighthouse 驗證與取捨評估（首頁手機 98／桌機 94；細節、數字與沒做的項目見 spec.md「載入效能再優化（v39 追加）」）；前一版 **v38.1**（2026/11/27 SEO 基礎設定：首頁與活動頁各自的 title／description（原本兩頁完全相同）、canonical、分享轉址頁 noindex、JSON-LD 改成 WebSite＋Organization、`data-nosnippet`、sitemap 補 `/events`、圓形 favicon；活動頁回應裡伺服器端輸出一份視覺隱藏的活動清單，爬蟲不用執行 JS 也讀得到；訪客計數 Worker 不再對機器人與非正式站來源寫入 KV；機台回報的 Discord 通知多顯示作品與系列）；前一版 **v38**（2026/11/27 地圖底圖改版，見「地圖底圖」章節；Safari logo 黑框修正，見「Header logo」；捲軸樣式統一，只動 CSS，見「捲軸樣式」章節；手機捲到底 24px 留白修正，見「捲到底留白」章節）；前一版 **v37.1**（2026/11/09 活動頁網址去掉 `.html`：對外網址改成 `/events`，舊的 `/events.html` 以 301 轉址過去並保留 query；只動網址與導向，畫面與功能沒變；`/app.html`、`/events-app.html` 也一併轉址）；前一版 **v37**（2026/11/03） 品牌 logo 全面換新：header 改用單一 SVG（藍色地圖 pin＋memoji 探出圈外＋KADO 字標），桌機 44px／手機 36px 高，標題 `<h1>` 改為視覺隱藏（保留給螢幕閱讀器與搜尋引擎）；favicon、`apple-touch-icon`、PWA 圖示（192／512／maskable）同步換成黃底＋pin 的新圖（檔名不變）；「更新日誌」連結改名「關於 KADO」，彈窗上方新增網站簡介與聯絡方式（Email／Threads，新增 GA4 事件 `about_link_click`），下方才是更新日誌；首頁列表與活動頁新增「回到頂端」浮動按鈕（`js/shared/back-to-top.js`，新增 GA4 事件 `back_to_top_click`）；活動頁多地點活動在同一縣市有 2 個以上場地時，標籤改用場地名（如「信義店」「台北店」）取代重複的縣市；**v36.1** 載入中改用 skeleton 骨架占位：機台首頁列表、地圖側邊欄／手機 bottom sheet 清單、活動頁（總覽拼貼格狀／列表／月曆）原本的「⏳ 載入中...」文字，改成跟真實卡片結構一致的灰色 shimmer 色塊，標記直接寫在 `app.html`／`events-app.html`，首屏就能看到、不用等 JS；支援 `prefers-reduced-motion`；資料載入失敗時改顯示明確的錯誤訊息＋「重新載入」按鈕（機台頁重試會還原 skeleton 再重抓、活動頁重新整理頁面）；Sheet 回 4xx／5xx 時改視為載入失敗（原本會被當成 0 筆資料）；活動頁區分「還在載入」跟「載入失敗」兩種狀態；同版追加載入加速：新增 `api/sheet.js` Google Sheet CSV 快取中繼（Vercel CDN `s-maxage=30, stale-while-revalidate=300`，只開放機台／活動兩個分頁），前端改由 `fetchSheetCsv()` 優先走 `/api/sheet`、失敗或回傳非 CSV 時自動退回直連 Google；機台頁列表改為只等機台 CSV 就先渲染，活動請求跟機台請求並行發出、在背景補上機台↔活動比對與「最後更新」時間（`?id=` 分享連結仍等活動資料）；v36 機台狀態一鍵回報：機台詳情彈窗／地圖詳情面板新增「機台還在」／「機台不在了」按鈕，點擊即送出、不用填表單，同一瀏覽器對同一台機台 3 天內只能回報一次；系列欄位填了 2 個以上系列（多系列聯名）的機台不顯示；回報後的確認文字固定附上回報表單連結；後端新增 Cloudflare Worker `POST /report`，回報次數累加進 KV 並發 Discord 通知，機台資料本身不會自動變動，仍由人工判斷後手動改 Sheet；**再追加**：Discord 通知改用 embed 格式，標題可點擊直接連到機台永久連結（`permId`），並補上「類型」／「場地」欄位、依狀態變色（不在了紅／還在綠）；v35.3 GA4 埋碼盤點：補上活動頁漏掉的 `report_click`、新增 `cross_page_nav_click`／`event_note_link_click`／`events_filter_result`／`search_no_result`／`events_search_no_result`／`share_result`／`events_share_result`，`sort_change`／`geo_permission_result` 補上 `gaPrefix` 讓活動頁改名為 `events_sort_change`／`events_sort_geo_permission_result`，純補追蹤不影響任何使用者可見行為；v35.2 月曆週次日期數字列捲動時改為 sticky 固定、月曆橫幅排序改成「剩餘天數優先」（行動導向）、全站手機/桌機切換斷點 900px→991px、排序按鈕改為跟篩選 pill 一致的白底圓角樣式（手機版收成純 icon 按鈕）、events.html header／搜尋列／篩選列結構精簡到跟首頁完全對稱（拿掉 `.events-topbar-controls`／`.quick-filter-group` 兩層多餘 wrapper，篩選列間距統一改用 padding-bottom）；Icon 系統整理：修正列表 view-toggle 未啟用 icon 與搜尋框清除按鈕圖示錯誤、FAB icon 校正，並把跨檔案重複的詳情展開／分享／方向箭頭 inline SVG 抽成 `utils.js` 共用常數；v35 事件/搜尋結果分享預覽圖全面補強：機台 P 欄／活動 N 欄改支援依檢視/入口分開填多張分享圖、events.html 改名 events-app.html 新增 api/events.js 讓活動搜尋結果分享連結終於有預覽圖、總覽拼貼列表版面與月曆 day-events-panel 也補上網址同步與分享；v33.4；v32/v32.1 活動行事曆頁、v33 機台⇄活動自動比對、v33.1 活動詳情作品欄位＋分享動態 OG 圖、v33.2 活動分享連結永久ID／全站篩選「IP」更名「作品」／桌機地圖模式恢復顯示 FAB、v33.3 相關機台卡片列左右箭頭、v33.4 events.html 初始載入效能修正＋活動搜尋結果分享連結已上線；v33.4 追加全站手機/桌機切換斷點 768px→900px、點「作品」標籤快速篩選同作品機台/活動；v34 活動新增支援多個作品／IP 聯名顯示與搜尋篩選、新增「今日活動」／「有抽卡 / 相卡機」快速篩選 pill、月曆渲染效能修正、拼貼卡片圓角邏輯再修正、月曆導航按鈕補上 hover、月份標籤改 yyyy/mm、day-events panel 手機版 header 比照篩選 sheet、首頁機台列表／活動拼貼列表卡片整張可點擊展開詳情等多項視覺細修；再追加修正手機點擊藍色 tap-highlight 閃爍、拼貼列表 `.events-filter-row` 底部間距獨立化、窄螢幕 logo 改兩行顯示；**再追加**：訪客計數 banner 改成一開始就用 `visibility:hidden` 保留固定高度（避免人數抓取成功那一刻讓頂部工具列高度跳動），連帶拿掉首頁頂部工具列滑動隱藏機制原本用的 `ResizeObserver`；「最後更新」時間轉換/比較邏輯、抽卡機/相卡機徽章圖示，原本首頁跟活動頁多個檔案各自複製一份逐字元相同的程式碼，統一搬進共用的 `utils.js`，並補上圖示的 Material Symbols 來源檔名註解；**再追加**：機台首頁列表／events 頁「總覽·拼貼格狀」／「總覽·列表」三處卡片格線 min-width 統一調整為 330px，「總覽·拼貼格狀」欄數邏輯改為動態量測容器寬度反推，取代原本固定斷點；地圖側邊欄／手機 bottom sheet 機台清單改成依寬度自動算欄數（跟卡片格線 330px 統一），並修掉會連機台詳情內容都被拆成多欄的排版 bug；機台詳情面板的關閉鈕改為 sticky 固定不隨內容捲動，外觀比照 grid modal 關閉鈕；修掉活動情報頁訪客計數 banner 一直不會顯示的 bug；**再追加**：圖片放大 Lightbox 核心開關邏輯搬進共用的 `utils.js`（`createLightbox()`），首頁與活動情報頁各自呼叫、不再各自複製一份重複邏輯；作品標籤點擊篩選（`filterByCharacter`）／Google Maps 點擊追蹤（`trackGmapsClick`）改用資料屬性＋事件委派取代 inline onclick／`window` 掛載，一併排除原本手動跳脫單引號才能防止作品名稱弄斷連結的風險；**再追加**：月曆 `.events-day-grid`／`.events-weekday-row` 左右留白依斷點套用 16px／20px、月曆模式捲動時 topbar 改成一律保持可見（不再跟手機版一樣滑動收合）、日期 hover 外匡上邊框被 sticky 日期數字列蓋住的 z-index 問題修正；day-events-panel（點日期展開的當日活動清單）批次調整：斷點從 720/721px 併入全站 991/992px、卡片改沿用 `.loc-card-grid` 視覺語言（已結束灰階＋tag，不顯示詳情按鈕）、排列順序對齊月曆橫幅的剩餘天數排序、標題改置中、從 panel 開活動詳情再關閉後 `.selected` 藍色外匡狀態會正確清除、桌機展開時跟月曆邊緣的 20px 間距對齊修正；**再追加**：日期 hover 外匡上邊框問題二次修正（z-index 不夠，改成在日期格子自己身上補畫三邊）、`.events-bar` 左邊統一 12px 內縮（不再只有第 1 欄的橫幅有效果）、`.day-events-body` 左右 padding 從 12px 調整為 16px、全站關閉鈕圖示統一改用 Material Symbols close icon（原本混雜 unicode ✕ 字元跟另一款 stroke 風格 SVG）；**再追加**：day-events-panel 卡片清單改成依寬度自動算欄數，只套用在 ≤991px（跟首頁／events 總覽列表／地圖側邊欄同一套 330px min-width 邏輯，桌機因 panel 固定 360px 寬沒有實質效果維持單欄）；**再追加**：修正 events 頁「總覽·拼貼格狀」可以左右滑動的 bug（`.events-collage-grid` 只設 `overflow-y` 沒設 `overflow-x` 時會被瀏覽器隱性當成 `auto`，補上明確的 `overflow-x: hidden`）)

---

## 專案概述

社群共建的台灣抽卡機 / IP 快閃活動查詢網站，資料由管理者維護於 Google Sheet，網站自動讀取並顯示。

---

## 技術架構

| 項目 | 工具 |
|------|------|
| 前端 | 純 HTML / CSS / JavaScript（ES Modules，檔案結構見 README.md） |
| 地圖套件 | Leaflet.js 1.9.4；底圖預設 CARTO Positron 點陣圖磚（免費金鑰，v38 起），可切 OSM／CARTO Voyager／OpenFreeMap，見「地圖底圖」 |
| 資料來源 | Google Sheet（發布為公開 CSV）；v36.1 起前端優先經 `api/sheet.js` 快取中繼取得，失敗退回直連 |
| 圖片託管 | Cloudinary |
| 網站託管 | Vercel（免費） |
| PWA | 已於 v31 移除；`sw.js` 保留自我卸載用途，見下方「PWA / 加到主畫面」 |
| 字體 | Chiron GoRound TC（400/500/700）、Space Mono（統計數字）|
| 訪客計數 | 自架 Cloudflare Worker + KV |
| 數據分析 | Google Analytics 4（GA4） |

**不需要後端、不需要資料庫、不需要 API 金鑰。**

---

## Google Sheet 欄位規格

| 欄 | 欄位 | 說明 | 必填 |
|----|------|------|------|
| A | id | 流水號，僅供 Sheet 內部排序/管理，不再是分享連結的依據（手動填入，勿用公式） | ✅ |
| B | 類型 | 機台類型（抽卡機 / 相卡機） | ✅ |
| C | 店名 | 活動或地點名稱；屬於某檔期間限定活動時直接填該活動的標題，是「機台⇄活動自動比對」的比對依據之一（v33，見下方「機台⇄活動自動比對」） | ✅ |
| D | 期間限定 | 活動日期（如：2026/05/29～2026/07/23） | ❌ |
| E | 場地 | 所在建築或商場（如：三創生活 7F） | ❌ |
| F | 縣市 | 縣市名稱（如：台北市） | ❌ |
| G | 地址 | 詳細地址（含縣市） | ✅ |
| H | 緯度 | 數字，用於地圖定位 | ✅ |
| I | 經度 | 數字，用於地圖定位 | ✅ |
| J | 作品 | 熱門角色或 IP 名稱 | ❌ |
| K | 系列 | 如：第一彈,第二彈 | ❌ |
| L | 價格與張數 | 如：50元/2張 | ❌ |
| M | 圖片 | Cloudinary 網址（多張用逗號分隔） | ❌ |
| N | 備註 | 補充說明；填入 `【不連結活動】`／`[不連結活動]` 可讓這台機台永遠不被自動比對到活動（v33，見下方「機台⇄活動自動比對」），顯示時會拿掉這段標記文字 | ❌ |
| O | 營業時間 | 如：週一至週日 11:00–22:00 | ❌ |
| P | 分享圖 | 社群平台分享預覽用的專屬縮圖，Cloudinary 網址（v28 新增）。**v35 起可用「,」或「、」分兩張圖**：第一張給 grid 檢視分享用、第二張給 map 檢視分享用；只填一張或空白則 grid／map 分別退回固定預設圖（見下方「分享連結 OG Meta」） | ❌ |
| Q | 永久ID | 分享連結真正比對的依據，新增資料時由 Apps Script（`permanent-id.gs`）自動產生，一旦產生絕對不能手動修改或重複使用（v30.4 新增） | 系統自動填入 |
| R | 最後更新時間 | 只有第一列（標題列下方那一列）會填。**v32.1 起**：同時跟活動分頁 P 欄的時間戳比較，取較新的一個顯示 | 僅第一列 |

> 緯度經度可以用 Google Maps 點地點後取得。  
> 欄位為空時，對應資訊不顯示，不影響版面。
> **v30.4 起欄位順序大幅調整**（期間限定從 K 移到 D），且新增 P/Q/R 三欄；程式碼相關細節（`parseCSVRow` 欄位對照、永久ID機制原理）見 `CLAUDE.md`。

### 活動行事曆分頁（events.html 用，另開一個分頁）

| 欄 | 欄位 | 說明 |
|----|------|------|
| A | id | 流水號 |
| B | 類型 | 對應 `EVENT_CATEGORIES`：POP-UP／展覽／其他／CAFÉ・餐廳／特典活動，字串需完全一致，Google 表單下拉選單要同步維護 |
| C | 活動標題 | 跟機台分頁「店名」欄搭配「期間限定」，是「機台⇄活動自動比對」的比對依據（v33，見下方「機台⇄活動自動比對」） |
| D | 期間限定 | 格式同機台分頁的 `limited`（`yyyy/MM/dd～yyyy/MM/dd`） |
| E | 場地 | |
| F | 縣市 | |
| G | 地址 | |
| H / I | 緯度 / 經度 | |
| J | 作品（IP） | 同一活動有多個 IP 聯名時用頓號「、」分隔（例：`美少女戰士、光之美少女`），不要用逗號（CSV 分隔符號）；網站會拆成 `characters` 陣列（v34 新增，見下方「活動多作品／IP 支援」） |
| K | 圖片 | Cloudinary／Drive 網址，多張用逗號分隔 |
| L | 更多資訊 | 連結，詳情彈窗固定顯示「查看 →」 |
| M | 營業時間 | |
| N | 分享圖 | 社群平台分享預覽用的專屬縮圖，Cloudinary 網址，選填（v33.1 新增啟用）。**v35 起可用「,」或「、」分四張圖**，依分享按鈕是從哪裡點開的分別對應：第一張＝總覽·拼貼格卡片、第二張＝總覽·列表卡片、第三張＝月曆 events-bar、第四張＝月曆 day-events-panel 的 events-card；沒湊滿四張一律退回對應情境的預設圖（見下方「分享連結 OG Meta（活動版）」） |
| O | 永久ID | 分享連結真正比對的依據，比照機台 Q 欄，由 Apps Script（`permanent-id.gs`）自動產生，一旦產生絕對不能手動修改或重複使用（v33.2 新增啟用，見下方「分享連結永久ID機制（活動版）」） |
| P | 最後更新時間 | 只有第一列會填。**v32.1 起啟用**：跟機台分頁 R 欄比較，取較新的一個顯示（見下方「最後更新資訊」） |

> 同一檔活動在多個城市開時，每個地點各自填一列；網站依「標題＋期間」自動合併成同一組（見下方「活動行事曆」章節的「分組」說明）。

---

## 功能規格

### 訪客計數 Banner
- 位置：header 正上方，全寬橫幅
- 文字：「已經有 N 人來找過抽卡機」，置中顯示
- 數字樣式：Space Mono Bold
- 顏色：`--fill-blue`（文字與數字）、`--fill-blue-8`（背景）
- 資料來源：自架 Cloudflare Worker + KV（`visitor-counter.gillsponge-601.workers.dev`），page view 計數（每次載入 +1）；v30 起取代原本的第三方 counterapi.dev
- API 失敗時靜默隱藏，不影響其他功能
- v38.1 起：Worker 對機器人／測速工具、非正式站來源只回傳目前人數、不再 +1，詳見下方「訪客計數 Worker 寫入限制（v38.1）」
- v22 修正：曾被 Service Worker 誤快取導致數字凍結（`sw.js` catch-all 規則把 counter API 也當成殼層資源快取），改為指定該請求繞過快取、每次都真的打網路，詳見 `CLAUDE.md`
- v26 起：mobile 列表模式下併入頂部工具列，跟 header/toolbar/filter-bar 一起滑動隱藏/顯示，見下方「列表模式（Grid View）」
- v35.2 修正：`app.html` 本來就是 inline `visibility:hidden`；`events-app.html` 複製貼上時留成 `display:none`，導致一個實際的顯示 bug——`js/visitor.js` 抓到人數後只會切 `visibility`、從不動 `display`，`events-app.html` 的行內 `display:none` 蓋過 class 的 `display:flex` 且不受 `visibility` 影響，這顆 banner 在活動頁其實永遠顯示不出來。修法是兩邊統一改成 `visibility:hidden`，一開始就保留固定高度佔位（只是視覺上先隱形），抓到人數後才切回 `visibility:visible`；同時也修掉了先前「banner 非同步出現時讓頂部工具列高度跳動」的問題，連帶讓頂部工具列滑動隱藏機制不再需要 `ResizeObserver` 持續監看高度變化（改成只在初始化跟 resize 斷點切換時重算），詳見 `CLAUDE.md`

### Header
- 右側由左至右：最後更新時間 ｜ 回報表單 ｜ 關於 KADO 　[列表][地圖]（v27 新增「更新日誌」連結，v37 起連結文字改為「關於 KADO」，樣式與行為不變）
- 回報表單：灰色文字（`--fill-gray`），hover 變藍，`target="_blank"` 開新分頁
- 關於 KADO：灰色文字（`--fill-gray`），hover 變藍（v27 新增，v37 起連結文字由「更新日誌」改為「關於 KADO」，樣式與回報表單一致）
- View Toggle：991px 以下隱藏文字標籤，只顯示 icon；padding 調整為 `8px 10px`（v33.4 前為 768px，v35.2 起共用斷點再從 900px 改為 991px）
- 手機版列表模式：header 右側只留 icon toggle，「回報表單／關於 KADO」連結改放在列表上方同一排 meta 資訊裡（跟最後更新時間同一行）
- **View Toggle 尺寸／icon（v34 重做）**：`.view-toggle`／`.view-btn` 改成不設固定寬高，改由 padding 撐開內容（外框 `padding: 4px`，按鈕 `padding: 8px 12px`），並加上 `white-space: nowrap` 避免中文標籤在窄寬度下被拆成上下兩行；列表 icon（`#btnGrid`）比照地圖 icon（`#btnMap`）做法，補上 outline／fill 兩顆 SVG 依 active 狀態切換（`.grid-icon-outline`/`.grid-icon-fill`），fill 版用 Material Symbols `grid_view` FILL1。`events.html` 的 view toggle 共用同一份 `style.css`，樣式與尺寸自動同步；月曆 icon（`data-view="calendar"`）也比照補上 outline/fill 兩顆 SVG（`calendar_today` FILL1），總覽 icon 尺寸統一調整為 20px
- **⚠️ v34 追加：`#btnGrid` 曾經一次顯示兩顆 icon 的 bug**：上一條補上 `.grid-icon-outline`/`.grid-icon-fill` 時，只複製了地圖 icon 的 SVG 標記，漏了對應的三條 CSS 切換規則（`.grid-icon-fill { display: none; }`／`.view-btn.active .grid-icon-outline { display: none; }`／`.view-btn.active .grid-icon-fill { display: block; }`），導致列表按鈕的 outline/fill 兩顆 icon 不論啟用狀態都一直同時疊著顯示；補上對應規則後修復
- **Header logo（v37 重做）**：`<img class="logo-icon" src="images/logo.svg" width="216" height="64" alt="">`，單一 SVG（viewBox 216×64：藍色地圖 pin、探出圈外的 memoji、右側 KADO 字標，閃電切進 K），**不再含「抽卡機在哪」字樣**。CSS 只設高度、寬度 `auto` 依 216:64 比例算：≥992px 高 44px（約 148.5px 寬）、≤991px 高 36px（約 121.5px 寬）（`.logo-icon` 在 `css/style.css` 一般規則與 `@media (max-width: 991px)` 區塊各一條）。`<h1>KADO！抽卡機在哪</h1>` 保留但加 `.visually-hidden`（clip 隱藏、不用 `display:none`，螢幕閱讀器與搜尋引擎仍讀得到），所以 logo 圖的 `alt` 設為空字串避免重複朗讀；`events-app.html` 的 `.events-logo-link`（`aria-label="回到 KADO 首頁"`）結構相同。內嵌 memoji 點陣圖從 400×360 縮到 240×216 並量化成 256 色（`logo.svg` 約 178KB → 22KB，3x 螢幕下肉眼無差別）。
- **Header logo 的 Safari 黑框修正（v38）**：`images/logo.svg` 內的 memoji 是 base64 嵌入的 PNG，原本是 8-bit 索引色（palette，256 筆 `tRNS` 透明度）、再經 `<pattern>`＋`<use>` 並套 luminance `<mask>` 裁成圖釘形狀；Safari 在這個組合下會把透明區畫成黑色（約一半像素是全透明）。修法：PNG 重新編碼成 RGBA、`<mask>` 換成等效的 `<clipPath>`（兩個白色形狀＝上半矩形＋圓形，不變）、`<image>` 直接放不再經 `<pattern>`。圖釘形狀與位置不變，檔案由約 22KB 變約 47KB。**驗證**：rsvg 轉繪與修正前一致；Safari 實機尚未確認（只在 Chromium 系內建瀏覽器看過）。
- **窄螢幕 logo 改兩行顯示（v34 追加，v35.2 提前生效斷點；v37 起已不適用——logo 改為單一 SVG 圖，`.logo h1` 的字體樣式與 991px 以下的直排規則都已刪除，見上一條）**：v34 原本斷點是 `<450px`（原本是 `<412px`）時，標題原本用 `.logo h1 span { display: none; }` 把副標題「抽卡機在哪」整個隱藏、只留「KADO！」；改成 `.logo h1` 設 `flex-direction: column` 直排兩行顯示，「KADO！」與副標題字級統一為 16px（不做主副標題字級差異）。**v35.2 起**這個欄狀排列提前到跟全站手機/桌機斷點統一的 `<991px` 就生效（不用再等到 450px 這麼窄），原本 450px 專屬的獨立區塊已刪除（涵蓋範圍已被 991px 完全包含）

### 列表 view-btn icon bug 與其他細部樣式調整（v34 追加）
- **`.loc-card-grid`／`.loc-card` hover 效果，經過幾輪調整才定案**：起點是 `border-color: var(--fill-blue); transform: translateY(-2px); box-shadow: 0 8px 24px var(--fill-blue-16);`；第一輪改成 inset 邊框（`box-shadow: inset 0 0 0 2px var(--fill-blue)`，拿掉外陰影與 `transform`）；第二輪補回外陰影（`0px 8px 24px rgba(0, 102, 255, 0.16)`）；第三輪（最終定案）補回 `transform: translateY(-2px)` 上移動畫、inset 邊框從 2px 改細成 1px。最終樣式：`box-shadow: inset 0 0 0 1px var(--fill-blue), 0 8px 24px rgba(0, 102, 255, 0.16); transform: translateY(-2px);`；`.loc-card:hover`（地圖模式側邊欄／mobile bottom sheet 地點清單卡片）同步套用
- **`.collage-list-wrap` 補 `padding-top`**：events 頁拼貼列表真正裁切卡片內容的是巢狀捲動容器的內層 `.collage-list-wrap`（不是外層 `.events-page-body`），原本完全沒有 `padding-top`，第一排卡片 hover 時的位移／陰影會被自己的 `overflow-y: auto` 邊界裁掉一截；補上 `padding-top: 8px`（手機版疊加原本補償固定頂部工具列高度的值，改成 `calc(8px + var(--events-top-bar-height, 0px))`）
- **`.filter-panel` 補 `overflow-x: hidden`**：修掉篩選桌機 dropdown 極端情況下可以左右滑動的問題（`overflow-y: auto` 沒明確指定 `overflow-x` 時會被隱含當成 `auto`）
- `.events-bar-title`（月曆橫幅標題）補上 `font-weight: 500`
- **`.events-multi-pill`／`.events-bar-multi-badge` icon 換成 `map_pin_heart`**：前者三處（月曆橫幅／拼貼格狀卡片／拼貼列表卡片）尺寸統一為 16×16；後者原本完全沒有 icon，補上同款 12×12 icon。**v35.2 追加**：`.events-bar-multi-badge`（月曆橫幅「N 地點」徽章）配色從跟著分類變色（`background: var(--bar-color); color: var(--fill-white);`，吃跟左側色條、`.events-bar-cat` 同一顆 `--bar-color` 變數）改成固定白底藍字（`background: var(--fill-white); color: var(--fill-blue);`），跟 `.events-multi-pill` 統一；`margin-left:auto` 靠右定位、藥丸形等版型邏輯不變，只改配色
- **手機點擊卡片/按鈕時藍色 tap-highlight 閃爍修正（v34 追加）**：全站沒有設定 `-webkit-tap-highlight-color`，WebKit 手機瀏覽器預設會在點擊有 click 事件的元素到彈窗真正開啟前，短暫顯示半透明藍色高亮方塊；在 `style.css` 全域 `* { margin: 0; padding: 0; box-sizing: border-box; }` reset 規則補上 `-webkit-tap-highlight-color: transparent` 統一關閉
- 動到 `style.css`／`events.css`／`js/events.js`

### 更新日誌（v27 新增）
- **進入點**：桌機 header「最後更新｜回報表單」右側新增「更新日誌」連結；手機列表模式同一排 meta 資訊也同步加上（開發時發現 mobile 隱藏清單漏了新連結，已修正，詳見 `CLAUDE.md`）
- **資料來源**：根目錄 `changelog.json`（跟 `manifest.json` 同層），欄位為 `date`/`version`/`text` 三欄；`text` 可為單一字串，也可為陣列（同一天多筆更新，各自變成一個 bullet）；`version` 僅供內部對照，不顯示給使用者
- **顯示方式**：不共用既有的 `grid-modal`（機台詳情，寬度太窄）或 `filter-sheet`（篩選排序 bottom sheet，多段拖曳手勢太複雜），另起一套簡單版：
  - 桌機：置中 modal，`max-width: 480px; max-height: 80vh`
  - 手機：純 CSS media query 切成貼底單一高度 sheet，`max-height: 70vh`，**不做**拖曳/snap 手勢
- 標題下方有一行署名「made by @yywggwyy」（Space Mono，灰字）
- **z-index**：2300，蓋過篩選/排序 sheet（2200/2201）（v31 起 A2HS banner 已移除，不再是這個排序考量的一部分）
- **快取策略**：`changelog.json` 走 network-first（跟 Google Sheet 資料一樣），不落入殼層 cache-first 規則，確保只更新內容不動殼層檔案時，已安裝 PWA 的使用者也能看到新條目
- GA4 事件：`changelog_open`／`changelog_close`，詳見下方事件表

### 關於 KADO 區塊（v37 新增）
- **改名**：header／手機列表 meta 的連結文字、彈窗標題 `.changelog-title` 由「更新日誌」改為「關於 KADO」；`#changelogLinkDesktop`／`#changelogLinkMobile`／`#changelogOverlay` 的 id 與 `changelog_open`／`changelog_close` 事件都沒改。
- **彈窗結構**：`.changelog-body` 改成三段——`.about-section`（灰底 `--fill-gray-8`、圓角 12px、`padding: 16px`、`margin-top: 4px`——與 header 之間的 4px 間距加在區塊外面，不是卡片的 padding，`.about-intro` 網站簡介＋`.about-desc` 聯絡方式）→ `.changelog-section-title`「更新日誌」（上方有分隔線）→ `#changelogBody`。**`id="changelogBody"` 從外層 `.changelog-body` 移到內層的 div**，`changelog.js` 仍往 `#changelogBody` 渲染，載入中的「⏳」文字也在裡面。
- **聯絡連結**：Email（`mailto:`）、Threads @kadonogill，用 `data-about-link="email|threads"` 標記。`changelog.js` 在 `#changelogOverlay` 上用事件委派（`e.target.closest('[data-about-link]')`）送 GA4 `about_link_click`，連結是原生 `<a>`，只送事件、不攔截點擊。兩頁介紹句相同，聯絡句措辭不同（`app.html`：「歡迎發信至…或也可透過…聯繫我」；`events-app.html`：「歡迎聯繫…或也可在…找到我」）。
- `docs/changelog.json` 的格式沒變；v36、v37 已在 2026/11/09 補上（v36.1 沒有使用者看得到的功能，刻意不顯示），v37.1～v39 還沒補。`changelog.js` 開頭註解要求每次上版補一筆。

### 回到頂端按鈕（v37 新增，`js/shared/back-to-top.js`）
> v44 起全站每一頁都有；獨立頁（`body.event-page`）是整頁捲動，容器用 `document.scrollingElement`。
- 兩頁各自在 `</body>` 前用 `<script type="module" src="js/shared/back-to-top.js">` 載入，只 import `utils.js` 的 `getDeviceType`。
- **不能用 `window.scrollY`**：首頁列表與活動頁的捲動都發生在內層容器。`TARGET_SELECTORS = ['#gridView', '#eventsDayGrid', '#eventsCollageGrid', '#eventsCollageListWrap', '.events-page-body']`；`scrolledTargets()` 取「目前看得到（`offsetParent !== null`）且 `scrollTop > 400`」的容器，任何一個符合就顯示按鈕。`scroll` 事件不冒泡，所以在 `document` 上用 capture 一次接住、只處理 targets 內的容器。
- **地圖模式（`body.map-view`）一律隱藏**。切換檢視時容器的 `hidden`／`class`／`style` 與 body 的 class 會變，用 `MutationObserver` 加 `resize` 重新判斷。
- **點擊**：對所有「目前符合條件」的容器 `scrollTo({ top: 0 })`；`prefers-reduced-motion: reduce` 時 `behavior: 'auto'`，否則 `smooth`；送 GA4 `back_to_top_click`。
- **樣式 `.back-to-top`**：`position: fixed; left: 50%; bottom: 24px`（置中，離右下角 FAB 夠遠、不易誤觸），高 44px 圓形（`min-width: 44px`）、白底、`z-index: 900`（低於 modal／filter sheet 的 2200 以上）；`.show` 時淡入。`(hover: hover) and (min-width: 992px)` 下 hover 會展開成「箭頭＋回到頂部」（`.back-to-top-label` 的 `max-width` 0 → 96px），觸控裝置維持純圓形。

### Favicon／App 圖示（v37 換新）
- `images/favicon.svg`：64×64 viewBox，圓角矩形（rx 14）黃色漸層（`#FFE9A3` → `#FFCF48`）底、中央放 pin；pin 底下的地面陰影已拿掉（縮小後會變成髒點）。
- `icons/apple-touch-icon.png`（180，滿版方形，iOS 自行裁角）、`icons/icon-192.png`／`icon-512.png`（`purpose: any`，圓角方形）、`icons/icon-maskable-512.png`（滿版，pin 高度約 54% 畫布、放在安全區內）。**檔名都沒變**，`config/manifest.json` 與 `<link rel="icon">` 不用改。
- 瀏覽器會快取舊 favicon，上線後看到舊圖時強制重新整理。
- **v38.1 改圓形**：Google 搜尋結果把 favicon 放進圓形框，原本的圓角矩形（`rx="14"`）四角透明，看起來比圓框小一圈。`images/favicon.svg` 的底改成 `<circle cx="32" cy="32" r="32">`，內容群組縮成 72%（`translate(8.96 8.96) scale(0.72)`）。瀏覽器分頁圖示也會跟著變圓。
- **v38.1 head 設定**（`app.html`／`events-app.html`）：`rel="icon"` 一份 SVG（`/images/favicon.svg`）加一份 PNG 備援（`/icons/icon-192.png`），另補 `rel="apple-touch-icon"`（`/icons/apple-touch-icon.png`）；路徑改成 `/` 開頭的絕對路徑。注意 PNG 備援仍是圓角方形，Google 在兩者之間自己挑，不保證用到圓形 SVG。

### 地圖底圖（v38 新增，`js/ui/basemap.js`）

`initMap()` 不再寫死 OSM 圖磚，改呼叫 `addBasemap(map)`。**預設 CARTO Positron**，用網址參數 `?basemap=` 臨時切換：

| 網址 | 底圖 | 說明 |
|---|---|---|
| 不帶參數 / `?basemap=carto` | CARTO Positron（`light`）點陣圖磚 | 淺灰白，套冷藍濾鏡：`sepia(0.3) hue-rotate(170deg) saturate(0.8) brightness(0.97)`（只套在底圖 pane） |
| `?basemap=voyager` | CARTO Voyager 點陣圖磚 | 有顏色、資訊較多，不套濾鏡（原色） |
| `?basemap=osm` | OpenStreetMap 官方點陣圖磚 | v38 前的樣子；網址改成官方建議的 `https://tile.openstreetmap.org/{z}/{x}/{y}.png`（不帶 `{s}` 子網域） |
| `?basemap=ofm` | OpenFreeMap 向量圖磚 | 免金鑰、不限流量；用 maplibre-gl 4.7.1＋`@maplibre/maplibre-gl-leaflet` 0.0.22（UMD，從 unpkg 載入、共用全域 `L`），載入後依圖層 id 改成暖米色色票（`PALETTE`），文字優先 `name:zh-Hant`／`name:zh`／`name`；標記、popup、事件仍是原本的 Leaflet |

- **CARTO 圖磚**：`https://basemaps.cartocdn.com/rastertiles/{light|voyager}_nolabels/{z}/{x}/{y}{r}.png?key=…` 與 `..._only_labels`；`{r}` 在高解析螢幕會變 `@2x`。**不要改用 `detectRetina`**：它會改載下一級縮放的圖，標籤文字被縮成一半大。底圖與標籤分成兩層，標籤放自訂 pane `labels`（`z-index: 450`、`pointer-events: none`，介於底圖 200 與標記 600 之間），標籤層不套濾鏡，文字才不會變色。
- **「字」按鈕**：縮放按鈕下方（`L.Control`，`topleft`），顯示／隱藏標籤層，選擇存在 `localStorage['kado_map_labels']`（`'0'`＝隱藏）。只有 `carto`／`voyager` 模式有這顆按鈕；看不到它代表現在是 OSM（沒帶參數卻看到 OSM＝CARTO 失敗已退回）。
- **金鑰**：寫在 `js/ui/basemap.js` 的 `CARTO_KEY`（前端金鑰本來就公開，不是機密）；留空時 carto／voyager 直接退回 OSM。金鑰在 CARTO 設有「Referer 白名單」，只允許 `kadotw.app`（欄位格式：只填主機名稱，不要 scheme／路徑／埠號，最多一個萬用字元；**`localhost`／`127.0.0.1` 要放在另一把金鑰**，所以本機預覽預設會被擋、退回 OSM）。Referer 只擋一般盜用，可被偽造。
- **額度與條款**：CARTO 免費額度為非商業每月 500 萬次圖磚請求、商業每月 100 萬次，必須保留 CARTO 與 OpenStreetMap 標示（已放在圖磚 `attribution`）。以 CARTO 當下條款為準。
- **失敗退回 OSM**：CARTO 底圖在「還沒有任何圖磚載入成功」時累積 4 次 `tileerror` 就移除兩層圖磚與「字」按鈕、清掉濾鏡、改加 OSM，Console 會有 `[basemap] CARTO 圖磚載入失敗…`。`ofm` 模式在沒有 WebGL、外掛載入失敗、或 `webglcontextlost`（手機記憶體吃緊）時同樣退回 OSM。
- **已知限制**：CARTO 點陣圖磚的地名縮小到全台視角時是**英文**（例如 Taichung），放大到城市層級才是中文，點陣圖磚改不了；要全程中文地名請用 `?basemap=ofm`。

### 捲軸樣式（v38 新增）

統一的細捲軸風格：軌道透明、無邊框、滑塊淡灰（`rgba(0,0,0,.22)`，hover `.4`）、圓角 999px；Chrome／Safari 用 `::-webkit-scrollbar*`，Firefox 用 `scrollbar-width: thin`＋`scrollbar-color`。

**全域規則**（`css/style.css` 的 `*` reset 後面，兩頁都載入）：`*` 設 `scrollbar-width: thin; scrollbar-color: rgba(0,0,0,.22) transparent`，並補 `*::-webkit-scrollbar`（6px）／`-track`（透明、`border: 0`）／`-corner`／`-thumb`／`-thumb:hover`。沒有自訂捲軸的容器（月曆以外的活動頁捲動區、`.filter-sheet-body`、`.day-events-body`、`.collage-list-wrap` 等）因此一律吃到這一套，不再出現瀏覽器預設的灰色軌道與邊框。**注意**：Chrome 121+ 只要元素有標準的 `scrollbar-width`／`scrollbar-color`，就會忽略 `::-webkit-scrollbar*`，所以要隱藏或改色的捲軸必須用標準屬性覆寫（見下表「不套用的」與月曆）。

| 位置 | 方向／粗細 | 備註 |
|---|---|---|
| 活動詳情「相關機台」卡片列 `.related-machines-list` | 橫向 2px | 列底 `padding-bottom: 2px` 與卡片留空隙 |
| 篩選桌機 dropdown `.filter-panel` | 直向 6px | `padding-right` 20→14px 抵掉捲軸寬度，內容寬度不變（縣市維持 3 欄）；`.sort-panel` 不受影響 |
| 詳情彈窗內容 `.grid-modal-content` | 直向 6px | 軌道透明，避免灰底彈窗右側出現白帶；首頁機台詳情與活動詳情共用 |

不套用全域樣式的（各自刻意的設計，都另外寫了標準屬性覆寫）：

- `#gridView`：4px 藍色滑塊（`scrollbar-width: thin; scrollbar-color: var(--blue) transparent`）。
- `.map-scroll-wrapper`：不顯示（`scrollbar-width: none`，另保留 `::-webkit-scrollbar { width: 0 }`）。
- `.filter-scroll`（手機篩選 pill 橫向捲動）：隱藏（`scrollbar-width: none`）。
- **月曆 `.events-day-grid`**：隱藏（`css/events.css`，`scrollbar-width: none`＋`::-webkit-scrollbar { display: none }`）。原因：它是月曆真正的捲動容器，傳統（非 overlay）捲軸會佔掉版面寬度，下方白色卡片（`.events-weeks`）因此比上方不會捲動的 `.events-weekday-row` 窄一截，右邊多出一條灰欄、捲軸掛在灰欄裡，兩者對不齊。隱藏後滾輪／觸控板／觸控仍可捲動，只是沒有捲軸指示。若要保留指示，替代做法是讓星期列也預留同寬度的捲軸欄位，會多一條細灰欄。

### 捲到底留白（v38 新增）

手機上捲到底時，最後一排卡片距離畫面底部固定留 24px，不被遮住。各畫面的做法：

| 畫面 | 做法 |
|---|---|
| 首頁列表 `#gridView`（≤991px） | `padding-bottom: calc(24px + env(safe-area-inset-bottom, 0px))`（viewport 未設 `viewport-fit=cover`，safe-area 目前為 0） |
| 活動頁總覽·格狀 `.events-collage-grid` | 容器 `padding-bottom: 0`，24px 放在每個 `.collage-grid-col`（flex 捲動容器自己的 end padding 在部分手機瀏覽器不一定算進可捲動範圍） |
| 活動頁總覽·列表 `.collage-list-wrap` | `.collage-list-grid` 的 `padding-bottom: 0`，改由 `.collage-list-wrap::after`（`display:block; height:24px`）撐出 |
| 地圖模式 pin 列表 `.location-list`、月曆 `.events-day-grid` | 本來就 24px，沒動 |

尚未在實體手機實測；若仍被遮，可能是瀏覽器底部工具列／home indicator，需補 `viewport-fit=cover`。

### SEO 與搜尋引擎中繼資料（v38.1 新增）

| 項目 | 內容 |
|---|---|
| 首頁 | `<title>` `KADO！台灣抽卡機、相卡機在哪`；description `全台動漫抽卡機、相卡機地圖：查哪裡有機台、有哪些作品，可用縣市、作品、店名搜尋，並提供地址、圖片與期間限定資訊，持續更新中！`（v44） |
| 活動頁 | `<title>` `KADO！台灣動漫快閃店・主題餐廳 / 咖啡廳・特典活動・展覽`；description `全台動漫活動整理：快閃店、展覽、主題餐廳、特典活動、聯名活動、演唱會等，可用作品、縣市、日期查詢，並提供地址與活動期間，持續更新中！`（v44）。單一活動、作品、縣市、地點頁的標題與描述依內容自動產生 |
| OG／Twitter | `api/index.js`、`api/share.js`、`api/events.js`、`api/event-share.js` 各自的 `TITLE`／`DESCRIPTION` 常數與對應頁面的 `<title>`／description 保持一致（首頁與機台分享用首頁那組、活動頁與活動分享用活動頁那組）；**改文案要 HTML 與 API 常數一起改**。`og:site_name` 固定 `KADO！動漫活動・抽卡機`（v44 改名） |
| canonical | 由 `api/index.js`、`api/events.js` 的 `buildOgTags()` 在回應時注入 `<link rel="canonical">`：`https://kadotw.app/` 與 `https://kadotw.app/events`，不帶參數（`?q=` 等都指回這兩個）；v44 起 `/events?event=<永久ID>` 的 canonical 指向那檔活動的獨立頁，`/?id=` 列表模式直接轉到地點頁。獨立頁各有自己的 canonical。殼層是 `fs` 讀 `app.html`／`events-app.html` 後替換 `</head>`，所以靜態檔案裡看不到 canonical |
| noindex | `api/share.js`、`api/event-share.js`（只回傳 OG 標籤與 JS 導轉的頁面）加 `<meta name="robots" content="noindex">`。**不要**改用 `robots.txt` 的 `Disallow` 擋，爬蟲被擋就讀不到 `noindex` |
| JSON-LD | 僅 `app.html`：`@graph` 內 `WebSite`＋`Organization`（`logo` 為 `/icons/icon-512.png`、`sameAs` 為 Threads）。原本的 `WebApplication` 已移除（沒有評分資料，不符合 Google 軟體應用 rich result 條件），`alternateName: "Card Radar TW"` 與 `offers` 一併拿掉。v44 起單一活動頁有 `Event`（特典活動、聯名活動與沒有地址的活動不輸出），活動頁、作品頁、縣市頁、地點頁都有 `BreadcrumbList` |
| `data-nosnippet` | 兩頁的 `#visitorBanner`、`.header-right`、`.last-updated-list-row`：避免訪客計數、最後更新、回報表單、關於 KADO、列表／地圖切換等介面文字被 Google 拿去當搜尋摘要（Google 摘要是從本文挑的，不一定採用 meta description，這只是降低雜訊） |
| sitemap／robots | v44 起 `/sitemap.xml` 由 `api/sitemap.js` 動態產生：首頁、活動總覽、進行中與即將開始的活動頁，以及符合收錄條件的作品頁、縣市頁、地點頁、機台作品頁（2026/12/24 約 315 個），快取 1 小時；不寫 `lastmod`。根目錄不能再放靜態 `sitemap.xml`，Vercel 會優先回傳靜態檔。`robots.txt` 沒動（`Allow: /`＋Sitemap 位置） |
| `.vercelignore` | 排除 `docs/*.md`、`scripts/`、`config/`、`Claude outputs/`、`*.bak`、`*.restore`、`.env*`、`.wrangler`、`.DS_Store`（另外原有 `CLAUDE.md`／`spec.md`／`push.sh`／`README.md`）。**`docs/changelog.json` 必須保留**：`js/shared/changelog.js` 執行時會 `fetch('docs/changelog.json')`。有 `.vercelignore` 時 Vercel CLI 不會再參考 `.gitignore` |

- **為什麼 `/events` 沒被收錄（2026/11/21 在 Search Console 看到的狀態）**：網址檢查顯示「Google 無法辨識的網址」——沒偵測到任何 sitemap 與參照網頁，也就是從沒被發現過（原本 sitemap 只列 `/`）。首頁已被收錄，搜尋結果顯示 Google 有執行 JS、摘要取自本文，網站名稱顯示成「Vercel」（尚無網站名稱訊號，`WebSite` JSON-LD 部署後可能改善，不保證）。
- **待辦**：部署後提交 sitemap、對 `/events` 按「要求建立索引」（當天已超過每日配額，隔天再按）；`<head>` 的 title 與 canonical 要實際 view-source 確認；考慮換自訂網域（`SITE_URL` 寫死在 `api/index.js`、`api/events.js`、`api/share.js`、`api/event-share.js`，另外 `sitemap.xml`、`robots.txt`、`app.html` JSON-LD 也有網址）。

### 活動頁伺服器端渲染清單（v38.1 新增，`api/events.js`）

- **目的**：活動頁內容原本全靠前端抓 Google Sheet 後渲染，爬蟲拿到的原始 HTML 只有 skeleton。
- **做法**：`/events` 每次回應都向 Sheet 抓活動 CSV（`fetchEventRows()`，3 秒逾時，同一份資料也拿來決定 `?event=` 的分享圖），再用 `buildSeoEventList(rows)` 組出 `<section class="visually-hidden"><h2>進行中與即將開始的動漫活動</h2><ul>…</ul></section>` 塞進 `#eventsCollageGrid`，每筆含標題、類型、期間、地點。
- **規則**：同標題＋同期間的多地點活動合併成一筆（跟 `events.js` 的 `groupKey()` 一致）；已結束的略過（以台灣時間的今天判斷，`todayNumTaipei()`，因為 function 跑在 UTC）；最多 `SEO_LIST_MAX = 300` 筆；內容經 `escapeHtml()`。
- **使用者看到的不變**：用 `.visually-hidden`（同 `<h1>` 做法）視覺隱藏，不影響版面；前端 `renderCollageGrid()` 第一次渲染會整個覆寫 `#eventsCollageGrid`。
- **失敗保護**：Sheet 抓取失敗或逾時，退回原本只有 skeleton 的 HTML。
- **快取**：`Cache-Control: public, max-age=0, must-revalidate, s-maxage=60, stale-while-revalidate=600`（見「載入效能再優化（v39 追加）」）。
- **v44 起**：清單的每一筆都連到自己的活動頁，搜尋引擎不執行 JS 也找得到；活動獨立網址與 `Event` 結構化資料已完成。
- **驗證**：依 commit 內容與程式碼整理，**部署後要自己 view-source `/events` 確認有 `<h2>進行中與即將開始的動漫活動</h2>`**，並用 Search Console「測試線上網址」看 Google 看到的 HTML。

### 載入效能再優化（v39 追加）

- **資料預抓**：`events-app.html` `<head>` 內 `window.__sheetPrefetch = { events: fetch('/api/sheet?tab=events', { cache: 'no-store' }) }`，並記 `__sheetPrefetchAt`；`utils.js` 的 `fetchSheetCsvOnce` 在 10 秒內重用該回應（避免被第一個呼叫者消耗後重複下載）。另加 `modulepreload`（events／utils／events-data／machines-data／event-match／filter-widget／sort-widget／events-scroll）與 `preconnect res.cloudinary.com`。
- **LCP／圖片**：`collageCardHtml(group, priority)`，每欄前 `COLLAGE_EAGER_PER_COL = 2` 張 eager＋`fetchpriority="high"`；其餘 lazy。卡片縮圖 `CARD_THUMB_WIDTH = 480`，`driveUrlToImage(url, width)` 對 Drive 用 `sz=w{width}`、Cloudinary 用 `c_limit,w_{width},q_auto,f_auto`、其他走 wsrv.nl `w=`。`.collage-card-media img { aspect-ratio: auto 4 / 3 }` 防 CLS。
- **分批渲染**：`renderCollageGrid` 首批每欄 `COLLAGE_FIRST_PER_COL = 4`，之後以 IntersectionObserver（`root: grid`、`rootMargin: 0 0 1200px 0`）每次補 `COLLAGE_CHUNK_PER_COL = 6`，並有 idle 備援與 `collageRenderToken` 防舊渲染；點擊改事件委派（`grid.dataset.clickBound`）。
- **比對效能**：`event-match.js` 的 `normalizeForMatch` 加 Map 快取，`machineIndexFor(machines)` 以 WeakMap 建「標題＋期間」索引，`findRelatedMachines` 只掃候選池（已用 90 組案例驗證結果等同）。
- **Forced reflow**：活動頁頂部工具列高度改由 inline `ResizeObserver` 寫 `--events-top-bar-height`（≤991px 用 `matchMedia`，不讀 `innerWidth`／`getBoundingClientRect`）；`events-scroll.js` 不再直接讀 `scrollTop` 或量測；首頁 `scroll.js` 同樣改 `ResizeObserver`（unobserve／observe 重新觸發）。
- **延後非關鍵請求**：`visitor.js` 的訪客計數於 load 後 idle 才抓；`events-header.js` 的「最後更新」經 `scheduleLastUpdated()` 延後。
- **iOS 版面**：手機 `.day-events-panel`、`.changelog-panel` 的 `max-height` 改 `min(85vh, calc(100% - 72px))`，`.grid-modal-box` 為 `min(90vh, 100%)`，避免 `vh` 大於 Safari 可視高度時 header 被狀態列遮住。
- **其他**：修正 `events-app.html` 兩顆 SVG 的 `width`／`height` 屬性筆誤；字重 500 曾被誤移除（全站有 22 處使用）已還原為 `wght@400;500;700`。
- **首頁（原記在 v38.1，現併入此處）**：首頁 `<head>` 預抓 `/api/sheet?tab=machines`（只抓機台，不跟活動 CSV 搶頻寬）；列表先 16 張、之後每次 `GRID_CHUNK = 40` 張，用 IntersectionObserver 在接近底部時補（原本一次約 475 張），卡片 markup 與 click 抽成 `buildGridCard()`，重繪用 render token 取消排隊批次；列表先渲染完才抓活動 timestamp 與完整活動 CSV（約 69 KiB），`?id=` 分享連結仍等活動資料才開詳情；活動頁列表版面同樣 16＋40（原本約 500 張、8,800 個節點），每卡 click 改容器事件委派。
- **CLS：頂部列高度 fallback（第四輪，`5063458`、`14f3f55`）**：手機的 `#topBar`／`#eventsTopBar` 是 `position: fixed`，內容靠 CSS 變數補 `padding-top`。變數由 JS 的 `ResizeObserver` 回呼寫入，**第一次繪製時還沒有值**，原本 fallback 是 0px，所以內容先貼在頂端、量完才整頁下移約 211px（首頁 `#grid` 位移 0.238；活動頁 `collage-grid-col` 由 y=8 移到 y=219，位移 0.257）。修法是把 fallback 改成實測高度 211px（375px 寬）：`css/style.css` 的 `body:not(.map-view) #gridView`（`calc(8px + var(--top-bar-height, 211px))`）；`css/events.css` 的 `.events-day-grid`（`var(--events-top-bar-height, 211px)`）、`.events-collage-grid`、`.collage-list-wrap`（`calc(8px + var(--events-top-bar-height, 211px))`）。這些規則都在 `max-width: 991px` 區塊內，桌機不受影響。**限制**：211px 是 375px 寬量到的值，不同寬度頂欄若換行會差幾 px，`ResizeObserver` 回呼會校正，但會有很小的位移；頂欄加一列篩選或改字型後，要重量並同步更新這個數字（`style.css` 一處、`events.css` 三處）。
- **強制重排（第四輪）**：
  - `js/pages/machines/scroll.js`：`resetTopBarScrollState()` 不再讀 `gridView.scrollTop`，改設 `lastScrollTop = -1`，`handleScroll()` 開頭遇到負值才補讀並直接 return（第一個 scroll 事件只記位置，不做隱藏／顯示判斷）；`updateTopBarHeight()` 以 `unobserve`→`observe` 讓 `ResizeObserver` 重新觸發初始回呼，在排版完成後才量，沒有 `ResizeObserver` 才退回直接量測。
  - `js/pages/events/events-scroll.js`：`resetEventsTopBarScrollState()` 改呼叫 `requestTopBarMeasure()`（用模組變數 `topBarRO` 做 `unobserve`→`observe`），各 tracker 的 `lastScrollTop` 設 -1，`handleScroll()` 同樣補讀。原本 reset 在 `setView()` 剛切換 class 後同步量 `getBoundingClientRect()`，Lighthouse 手機版約 423 ms。
  - `js/shared/back-to-top.js`（首頁與活動頁共用）：加 `hasScrolled` 旗標，第一次捲動之前 `update()` 直接 return。`MutationObserver` 在初始化期間每次 class／hidden／style 變動都會呼叫它，讀 `offsetParent`／`scrollTop` 會強制重排（手機 302 ms、桌機 679 ms）；此時所有容器的 `scrollTop` 必為 0、按鈕一定隱藏，略過不影響行為。
- **活動頁列表分批（`renderCollageList`，`js/pages/events/events.js`）**：`LIST_FIRST = 16`、`LIST_CHUNK = 40`；`listRenderToken` 讓重新渲染（搜尋／篩選／排序）時取消舊批次；`listObserver` 是 IntersectionObserver（`root: #eventsCollageListWrap`、`rootMargin: 0 0 1200px 0`，只觀察目前最後一張卡片），不支援時以 `scheduleIdle` 備援；卡片少於 16 張不建立 observer；點擊事件委派在 `#eventsCollageList`（`dataset.clickBound`），`.is-clickable` 每批插入後補上；點卡片與點「詳情」按鈕都只觸發一次 `openGroupFromKey(key, 'events_collage_list')`（來源標記不變）。其他程式碼沒有用 DOM 查列表卡片，都以 group key 查資料，所以未渲染的卡片不影響功能。分批邏輯另以 jsdom 單獨驗證過（首批 16、補批 56→96→100、重新渲染會取消舊批次、空結果顯示空狀態）。
- **實測數字（第四輪，取自 Gill 提供的 Lighthouse 報告＋內建瀏覽器 375px 手機尺寸量測）**：修正前，首頁 CLS 0.24（`#grid` 0.238＋header 連結 0.002）；`/events` CLS 0.33（頂欄 fallback 0.257＋圖片載入撐高 0.073）；`/events?layout=list` 一次畫 517 張卡片、約 8,800 個 DOM 節點，Lighthouse 手機版 Style & Layout 1,924 ms、主執行緒 3.3 秒、LCP 元素算繪延遲 2,700 ms。修正後（2026/11/28 線上量測）：首頁 CLS 0、首批 16 張卡片（約 304 個節點）、機台資料請求約 48 ms 就發出；`/events?layout=list` CLS 0.001、首批 16 張卡片（268 個節點）。**修正後沒有重跑 Lighthouse，LCP／TBT／分數的變化沒有數字。**
- **已知限制（第四輪）**：
  - 機台資料載入後，`events.js` 的 `loadMachines().then(renderAll)` 會把列表／拼貼重畫回首批（列表 16 張）；使用者若在機台資料到達前（慢網路約 2～3 秒）已經往下捲，列表變短、捲動位置會被截回去。拼貼格狀本來就有同樣問題。建議之後改成只更新徽章，或重畫時保留已渲染的張數。
  - 活動頁會對 `/api/sheet?tab=machines` 發兩次請求（`events-header.js` 在 idle 時抓「最後更新」、`loadMachines()` 抓比對資料），因為 `fetchSheetCsv` 只合併「同時進行中」的請求；實測兩次相隔約 600 ms，各下載約 22 KiB。
  - Lighthouse 分數會浮動：`api/sheet.js` 的 CDN 快取是 `s-maxage=30, stale-while-revalidate=300`，閒置超過約 5 分鐘後的第一個請求要回源 Google Sheet（程式註解寫 0.3～8 秒）。2026/11/24 同一輪報告桌機 78、手機 95，推測是這個原因（**未證實**）。重測請先開一次頁面暖快取，再在 30 秒內連跑 2～3 次。
  - `/?view=map` 單獨使用不會開地圖：`main.js` 只在帶 `q` 或篩選參數時才處理 `view=map`（`?id=` 分享連結走另一條路）。內建瀏覽器實測 `/?view=map` 仍是列表。這是現行行為，不是這次改動造成。
  - Lighthouse 誤報、不需處理：關鍵請求鏈裡最長的 `visitor-counter…workers.dev`（2～3 秒）是 `load` 之後 idle 才發的請求，不擋算繪；「減少無用的 CSS」裡 Google Fonts 約 101 KiB 是字型樣式表列出所有 unicode-range 分段，瀏覽器只下載用到的字型檔；`events.css` 約 10 KiB「未使用」是因為月曆、彈窗、列表共用同一個檔案；`preconnect` 的「未使用」提示在檢測時機下不一定準確。
- **CDN 快取**：`api/index.js`、`api/events.js` 的 `Cache-Control` 從 `no-cache, no-store` 改成 `public, max-age=0, must-revalidate, s-maxage=60, stale-while-revalidate=600`；瀏覽器每次重新驗證，只有 Vercel CDN 快取 HTML 殼層，快取鍵含完整網址（含 query），`?event=`／搜尋參數的 OG 標籤仍正確。**代價**：HTML 改動上線後 CDN 最多約 60 秒才全面更新。
- **驗證**：第一至三輪以 commit 訊息與程式碼整理，沒有重新跑 Lighthouse／PageSpeed，各項實際改善幅度沒有數字；第四輪（CLS、強制重排、列表分批）有實測，見上方「實測數字」。
- **第五輪（2026/11/24，`67203b1`、`919520e`）**：
  - `67203b1`（首頁）：`js/ui/grid.js` 的 `renderGrid()` 改成首批 `GRID_FIRST = 16` 張、之後每批 `GRID_CHUNK = 40`（IntersectionObserver，`root: #gridView`、`rootMargin: 0 0 1200px 0`，不支援時 `scheduleIdle` 備援），重繪用 `gridRenderToken` 取消排隊批次，卡片 markup 與 click 抽成 `buildGridCard()`；`js/core/main.js` 的 `loadFromSheet()` 把 `eventsTimestampPromise`／`eventRowsPromise` 搬到 `renderGrid`／`buildFilterOptions`／`renderFilterBar` 之後才建立（`applyEventsData()` 與 `?id=` 等活動資料的邏輯不變）；`api/index.js` 的 `Cache-Control` 改成 `public, max-age=0, must-revalidate, s-maxage=60, stale-while-revalidate=600`。
  - `919520e`（活動頁）：`api/events.js` 的 `Cache-Control` 同樣從 `no-cache, no-store, must-revalidate` 改成上述值。**這支回傳的是 HTML 殼層（`events-app.html`＋OG 標籤＋SSR 清單），不是活動資料**；活動資料走 `/api/sheet?tab=events`，原本就有 `s-maxage=30`。快取鍵含完整網址（含 query），所以 `?event=`、`?q=`、`?view=calendar&day=…` 各自快取、OG 標籤不會互相污染；順帶讓帶 `?event=` 的分享連結與 SSR 清單的 Sheet 抓取 60 秒內只發生一次。代價同上：HTML 改動上線後最多約 60 秒才更新。
  - **Lighthouse 實測（2026/11/24，Gill 提供的報告，手機／桌機）**：首頁 `/` 98／94（第五輪後）；`/?view=map` 76／93（判斷是雜訊或冷快取，同頁 TBT 曾在 290～790 ms 間跳動，建議連跑 2～3 次）；活動頁 `/events` 74／82、`?layout=list` 73／90、`?view=calendar` 70／91、`?view=calendar&day=2026-11-01` 68／88。**活動頁這組數字是在 `919520e` 之前量的，快取上線後沒有重量。**
  - **為什麼活動頁手機只有 68～74**：TBT、CLS 都正常，是 LCP 被請求鏈拖住——手機 Lighthouse 是模擬慢速 4G（Moto G Power），LCP 看的是 HTML → JS 模組 → 活動資料（約 69 KiB）→ 渲染 → 圖片（月曆模式是文字，LCP 約 9.5～10.8 秒、沒有圖）這條鏈的深度，不是哪一支程式寫壞。LCP 計分是非線性的，這個區間省幾百毫秒分數幾乎不動。
  - **月曆模式手機的強制重排約 100～200 ms**（`events.js` 約 1078／652／1084 行、`events-scroll.js` 約 31 行，另有一段報告沒指出來源的約 153 ms）；**沒有處理**，影響不大。
  - **沒驗證的**：`/api/sheet?tab=events` 有沒有壓縮（`Content-Encoding`）——雲端沙盒連不到 kadotw.app，要在瀏覽器 Network 面板看 Response Headers。Vercel 通常會自動壓縮。
- **未做**：`api/events.js` 伺服器端 LCP 圖片 preload、CSS 壓縮／內聯（無 build step）、Leaflet 延後載入（分享連結風險）、`cdn.sounova.com` 大圖（需確認 Cloudinary fetch 或改 Sheet 圖片）。
- **評估過但沒做（2026/11/24 逐項看 PageSpeed 報告）**：
  - **JS／CSS 壓縮**：報告估計首頁 JS 約 19.5 KiB（`main.js` 7.3、`map.js` 7.1、`utils.js` 5.2）、活動頁 JS 約 14 KiB（`events.js` 8.7、`utils.js` 5.2）、CSS 約 10 KiB（`events.css` 5.7、`style.css` 4.0），都是傳輸大小的估計值。目前沒有建置步驟，要在部署時加 esbuild 逐檔壓縮（不合併、保持 import 結構），並先確認 `api/*.js` 用 `fs` 讀 `app.html`／`events-app.html` 不受影響。
  - **Leaflet 延後載入**：未使用 JS 約 34.5 KiB（`leaflet.js` 傳輸 41.4 KiB）。`initMap()` 本來就只在第一次切到地圖時呼叫（`main.js` 的 `setView`），結構上可行；但 `L.` 散在 `map.js`、`basemap.js` 十幾處，分享連結（`?id=`、搜尋參數）一進頁就要用地圖，仍得先載完。評估風險中低，收益只有沒點地圖的使用者。若要做，建議在「地圖」按鈕 `pointerdown` 或 `load` 後 idle 預載，避免第一次切地圖等待。
  - **活動頁 LCP 圖片在初始 HTML 找不到**（卡片由 JS 渲染）：只能在 `api/events.js` 伺服器端放 `<link rel="preload" as="image">`，需要伺服器端讀 Sheet，屬架構級改動。
  - **擋住算繪的 CSS**：手機 `events.css` 約 450 ms、`style.css` 約 150 ms；要拆出首屏 CSS 內嵌，效益約數十～數百 ms，未做。
  - **卡片縮圖再省約 15 KiB**：調整 wsrv.nl 的品質與寬度參數即可，影響小，未做。
  - **`fetchSheetCsv` 10 秒內共用回應**（解決上述機台資料重複請求）：檔案首頁也在用，未做。
  - **第五輪（2026/11/24）逐頁看完 Lighthouse 後，還是沒做的**：`events.css` 拆出首屏 CSS 內嵌（手機約 300～450 ms，有 FOUC 風險，收益小）、圖片參數微調、JS／CSS 壓縮（要加建置步驟）、`preconnect` 調整（「未使用」是 crossorigin 判定問題）、Leaflet 延後載入（我曾高估它對 TBT 的影響；`/?view=map` 單獨不會開地圖，TBT 差異是雜訊）、月曆強制重排。Google Fonts 約 101 KiB「未使用 CSS」是誤報。

### 載入效能再優化（v39 追加，PageSpeed 第二輪）

- gtag.js 不再 `async` 直接載入，改在第一次 `pointerdown`／`keydown`／`scroll`／`touchstart` 或 `load` 後 3 秒才注入（`dataLayer`、`gtag('config')` 仍立即執行；`app.html`、`events-app.html` 同步）
- Leaflet JS 改 `defer`、CSS 用 `media="print" onload` 非阻塞載入（含 `<noscript>`），並 `preconnect` unpkg；首頁 `app.html` 不再載入 `events.css`（原本放在裡面的 `.events-link` FAB 規則搬到 `css/style.css`）；`<div class="content">` 改 `<main class="content">`
- `fetchSheetCsv()` 以 `inflightSheetFetches` 讓同一分頁同時發出的相同請求共用一個 promise（回傳 `res.clone()`，完成後清除）
- CLS：`.filter-bar:empty::before` 預留 36px（篩選列資料載入前是空的，會把內容推下 38px）；`.logo-icon` 加明確寬高（桌機 44×148.5、手機 36×121.5）
- forced reflow：`filter-widget.js` 的 `fitPanelWidth()` 不再在 `render()` 對每個面板呼叫，改成只在 `toggleDesktopPanel()` 打開面板時算一次
- 無障礙：排序按鈕 `#sortBtn`（手機是純 icon）補 `<span class="visually-hidden">排序</span>`
- 外站圖片經 wsrv.nl 縮成 WebP；Cloudinary、Google Drive、`cdn.sounova.com`（被 wsrv.nl 封鎖）、GIF 跳過；失敗退回原圖；Sheet 貼到已被 wsrv.nl 包過的網址會先還原（細節見「外站圖片縮圖代理」）
- PageSpeed 實測（活動頁，代理上線後）：效能 18→31、LCP 15.5→5.3 秒、TBT 1,650→1,200 ms、CLS 0.593→0.282、傳輸量 40,553→15,287 KiB（取自 Gill 提供的報告）
- **未解／待辦**：活動頁 LCP 圖片目前 `loading="lazy"` 且沒有 `fetchpriority`（資源載入延遲約 1.8 秒），要改成首排 eager 還沒做；活動頁拼貼圖片尚未預留尺寸（CLS 仍 0.28）；`cdn.sounova.com` 圖片（約 3 MB）被代理封鎖；TBT 仍約 1.1～1.2 秒；`events.css`（180 ms）與 `style.css` 仍阻塞算繪；對比度（a11y）不足仍未解（顏色調整已還原）；Gill 決定先不做 `content-visibility: auto`、CSS／JS 壓縮、Leaflet 點開地圖才載入、字型自架

### 外站圖片縮圖代理（v39 新增，`js/shared/utils.js` 的 `driveUrlToImage()`）

- 外站圖片（Sheet 存的仍是原網址）經 `https://wsrv.nl/` 縮成 800 寬 WebP（q75、不放大）；拼貼卡片傳 `width` 參數用 480，詳情彈窗與 lightbox 維持 800。
- **跳過代理**：Cloudinary（另在轉換網址加 `c_limit`，小圖不放大）、Google Drive、`cdn.sounova.com`（被 wsrv.nl 以政策封鎖，回 400）、GIF。
- 代理圖載入失敗時，會退回原網址重試一次；Sheet 裡如果貼的是已經被 wsrv.nl 包過的網址，會還原成原網址再處理。
- **一鍵關閉**：把 `IMAGE_PROXY` 改成 `null`，全部回到原圖直連。`app.html`／`events-app.html` 另有 wsrv.nl 的 preconnect。
- **風險**：圖片多一層第三方服務，wsrv.nl 掛掉或封鎖新網域時要靠上面的 fallback 與跳過清單處理。

### 訪客計數 Worker 寫入限制（v38.1 新增，`scripts/worker.js`、`js/shared/visitor.js`）

為了不讓 Cloudflare Workers KV 每日寫入額度被無效流量用掉：

- **機器人／測速工具只讀不寫**：User-Agent 符合 `bot|crawl|spider|slurp|lighthouse|pagespeed|gtmetrix|headless|prerender|monitor` 的請求仍拿到目前人數，但不 +1。
- **`/?peek=1`**：手動唯讀查詢，回應帶 60 秒 `Cache-Control`；`visitor.js` 在 `localhost`、`127.0.0.1`、`[::1]` 時自動加 `?peek=1`，本機測試不會增加人數。
- **Origin 檢查**：請求的 `Origin` 不是 `https://kadotw.app`（直接打 Worker 網址的腳本、Vercel 預覽部署、區網 IP 測試）也只讀不寫。一般訪客每次載入仍 +1。
- **Workers Logs**：`config/wrangler.toml` 加 `[observability]`，可在 Cloudflare 後台看每個請求的 User-Agent／Origin／IP，用來追之後的流量暴增。
- **⚠️ 部署**：Worker 不隨 Vercel 走，`scripts/worker.js` 與 `wrangler.toml` 的改動要手動 `wrangler deploy` 才會生效。
- **副作用**：換自訂網域後，Worker 內的 `SITE_URL` 必須同步改，否則所有訪客都會被當成非正式站來源、人數不再增加。
- **v40 補充：額度與取捨**（成因推論與對話紀錄見 CLAUDE.md v40；下列免費額度數字憑記憶，以 Cloudflare 官方 KV limits 頁為準）
  - 每次載入頁面 = 1 次 `get` + 1 次 `put`（`app.html`、`events-app.html` 都載 `visitor.js`）。KV 免費版寫入約 1,000 次／天、讀取約 10 萬次／天，每天 UTC 00:00（台灣 08:00）重置，所以瓶頸是寫入，約一天 1,000 次真人載入。
  - 維持「每次載入 +1」，**不做**「同一瀏覽器一天只 +1」（`localStorage` 記日期、算過就改打 `?peek=1`）：曾實作一版，依 Gill 偏好在 commit 前還原。真人流量超過上限時的選項（都沒做）：「每 30 分鐘 +1」折衷、改用 Durable Objects 或 D1。
  - 額度用完時：KV API 回 429；`visitor.js` 的 `catch` 把人數 banner 設成 `display:none`；`POST /report`（機台一鍵回報）要讀寫 KV，會失敗；Vercel 上的網站本體不受影響；免費版不會自動扣款，隔天重置。
  - 部署：`cd config && npx wrangler deploy`（`wrangler.toml` 在 `config/`，`main = "../scripts/worker.js"`）。`wrangler login` 逾時就重跑並馬上授權，或改設環境變數 `CLOUDFLARE_API_TOKEN`（不要存進專案）。驗證：`curl "https://visitor-counter.gillsponge-601.workers.dev/?peek=1"` 連打兩次，`count` 應該一樣。

### 機台回報 Discord 通知補作品與系列（v38.1 新增）

回報按鈕多帶 `data-character`／`data-edition`，`submitMachineReport` 的 payload 一併送出；Worker `handleReport` 解析並限制長度，Discord embed 在有值時多顯示「作品」「系列」欄位。同樣需要重新 `wrangler deploy` 才會生效。

### GA4 自訂事件追蹤
> 帶 `machine_id` 的事件自 2026/12/24 起多帶 `perm_id`，表內不逐一列出，見下方「伺服器輸出的頁面與 404」的全站規則。

| 事件名稱 | 觸發時機 | 參數 |
|---|---|---|
| `search_box_focus` | 點擊搜尋框 | `source`（desktop_toolbar/mobile_toolbar）, `device` |
| `search` | 輸入關鍵字（debounce 800ms） | `search_term`, `device` |
| `filter_click` | 點擊篩選面板/sheet 裡的選項 | `filter_type`, `filter_value`, `filter_state`, `device` |
| `filter_panel_open` / `filter_panel_close`（v45 起 close 不再送出） | 打開/主動關閉篩選面板或 sheet | `filter_type`, `had_selection`（close 才有）, `device` |
| `filter_clear` | 點擊篩選 pill 上的清除（X）icon，且該類別當下有套用中的篩選（v22 起從全域清除按鈕改為單一 pill 各自清除） | `filter_type`, `device` |
| `filter_result` | 篩選結果更新（debounce 800ms） | `type`, `city`, `ip`, `result_count`, `device` |
| `view_toggle` | 切換列表 / 地圖 | `view_mode`, `device` |
| `card_click` | 點擊機台卡片 | `machine_id`, `machine_name`, `machine_type`, `source`（v23 起補上 `device`；`source` 新增 `map_sidebar_list`，v23 前桌機側欄無列表可點，這條路徑是死的） |
| `map_marker_click` | 直接點地圖圖示 | `machine_id`, `machine_type`（v30.1 新增，單一機台才有值）, `machine_count`, `device` |
| `gmaps_click` | 點擊 Google Maps 連結 | `machine_id`, `source`, `device` |
| `share_click` | 點擊分享按鈕（v24 補上 `device`） | `machine_id`, `source`（grid_modal/share_modal/map_detail_panel）, `device` |
| `lightbox_open` | 點圖放大 | `machine_id`, `device` |
| `carousel_nav` | 輪播圖切換（v24 補上 `device`） | `direction`, `device` |
| `sheet_toggle` | 手機地圖模式摘要 sheet 展開／收合（v24 補上 `device`；v42 重做後 `state` 只剩 `summary`／`full`） | `state`, `device` |
| `sheet_auto_expand`（v23，**v42 起移除、不再送出**） | 搜尋/篩選出結果，sheet 從 peek 自動展開到 mid（三段式 sheet 已移除） | `device` |
| `map_carousel_swipe`（v42） | 手機地圖底部輪播左右滑換卡 | `mode`（`browse`／`venue`）, `device` |
| `map_venue_open`（v42） | 點同座標多台的卡片，進入地點輪播 | `machine_count`, `source`, `device` |
| `map_venue_close`（v42） | 離開地點輪播（✕ 或其他方式） | `method`, `device` |
| `map_sheet_step`（v42） | 摘要 sheet 切到上一台／下一台（目前只有左右滑，上一台／下一台按鈕 12/21 已拿掉，`method` 實際只會是 `swipe`） | `machine_id`, `perm_id`（切過去的那台，2026/12/24 起）, `direction`（`prev`／`next`）, `method`（`swipe`／`button`）, `device` |
| `map_locate`（v42） | 手機地圖定位結果 | `result`（`granted`／`denied`／`unavailable`／`timeout`）, `trigger`（`button`／`auto`／`prompt`）, `device` |
| `map_locate_prompt`（v42） | 定位詢問小卡 | `action`（`shown`／`accept`／`skip`）, `device` |
| `detail_panel_close`（v23） | 使用者主動關閉詳情面板/sheet（篩選/搜尋改變觸發的重置不算） | `method`（`x_button`/`empty_map_tap`/`popup_native_close`）, `device` |
| `report_click` | 點擊回報表單連結（v24 補上 `device`；埋碼補漏後首頁／活動頁都會送，用 `source` 區分；機台狀態一鍵回報功能上線後新增 `machine_report_confirmation` 這個 source，回報確認文字裡的「回報表單」連結點擊也算進來） | `source`（home_page/events_page/machine_report_confirmation）, `device` |
| `machine_report`（v36 機台狀態一鍵回報） | 機台詳情彈窗／地圖詳情面板「機台還在／不在了」按鈕點擊，樂觀更新、不等 API 回應就送 | `machine_id`, `report_type`（still/gone）, `source`（grid_modal/map_detail_panel）, `device` |
| `auto_refresh`（v24） | 回到前景後，通過節流門檻（距上次抓取超過 30 分鐘）、真的觸發背景刷新 | `device` |
| `pull_to_refresh`（v24） | 列表模式下拉手勢超過觸發門檻（60px）放開 | `device` |
| `data_refresh_error`（v24） | 靜默刷新失敗（auto 或 pull 觸發的刷新，初次載入失敗不算） | `trigger`（auto/pull）, `device` |
| `share_link_opened`（v24；v30.4 起限定永久ID精準比對成功） | 分享連結的 `?id=` 精準比對到永久ID | `machine_id`, `view`（map/grid）, `device` |
| `share_link_legacy_fallback`（v30.6） | 永久ID比對失敗，退回比對 A 欄流水號有找到（舊格式連結），此時不自動開啟任何內容 | `machine_id`, `device` |
| `share_link_target_missing`（v24） | 分享連結的 `?id=` 永久ID跟 A 欄流水號都找不到對應機台（已下架/刪除） | `machine_id`, `device` |
| `a2hs_engagement_met`（v21，⚠️ v31 停用） | ~~累計查看詳情達 3 次，或單次停留超過 20 秒~~——不再觸發 | `reason`, `platform` |
| `a2hs_banner_shown`（v21，⚠️ v31 停用） | ~~加到主畫面 banner 顯示~~——不再觸發 | `platform` |
| `a2hs_banner_dismissed`（v21，⚠️ v31 停用） | ~~關閉加到主畫面 banner~~——不再觸發 | `reason` |
| `a2hs_prompt_result`（v21，⚠️ v31 停用） | ~~Android 原生安裝視窗的使用者選擇~~——不再觸發 | `outcome`, `platform` |
| `pwa_installed`（v21，⚠️ v31 停用） | ~~PWA 安裝完成~~——不再觸發 | `platform`, `source` |
| `pwa_launch_mode`（v21，⚠️ v31 停用） | ~~每次載入判斷 standalone/browser 開啟~~——不再觸發 | `mode` |
| `sort_change` | 選擇排序方式並實際套用（v22）；活動頁改名為 `events_sort_change`（套 `gaPrefix`，見「GA4 事件（活動行事曆專屬）」） | `sort_key`, `device` |
| `geo_permission_result` | 距離排序觸發定位請求後取得結果（v22）；活動頁改名為 `events_sort_geo_permission_result` | `geo_result`, `device` |
| `changelog_open`（v27） | 打開更新日誌 modal/sheet | `source`（header_desktop/header_mobile_list）, `device` |
| `changelog_close`（v27） | 關閉更新日誌 modal/sheet | `method`（x_button/backdrop_click）, `device` |
| `about_link_click`（v37） | 關於 KADO 區塊裡的聯絡連結被點擊（原生 `<a>`，只送事件不攔截；首頁與活動頁共用同一事件名） | `type`（email/threads）, `device` |
| `back_to_top_click`（v37） | 點「回到頂端」浮動按鈕（首頁與活動頁共用同一事件名） | `device` |
| `sort_panel_open`（v30.3） | 打開排序 dropdown（桌機）或 bottom sheet（手機） | `device` |
| `sort_panel_close`（v30.3） | 使用者主動關閉排序面板/sheet（選了排序選項導致的自動收合不算，見 `CLAUDE.md`） | `method`（toggle_button/outside_click/switch_panel/x_button/backdrop_click）, `device` |
| `search_clear`（v30.3） | 點擊搜尋框的清除（X）按鈕 | `source`（desktop_toolbar/mobile_toolbar）, `device` |
| `grid_modal_close`（v30.3，⚠️ 彈窗改成地點頁後不再送出） | 關閉列表模式的機台詳情彈窗 | `method`（x_button/backdrop_click）, `device` |
| `search_url_restored`（v30.8） | 帶著搜尋/篩選參數（`?q=`/`?type=`/`?city=`/`?ip=`）的網址被打開、狀態被還原的那一刻 | `has_keyword`, `has_filter`, `view`（map/grid）, `device` |
| `character_tag_click`（v33.4） | 點擊詳情彈窗/面板的「作品」標籤，快速篩出同作品所有機台 | `character`, `machine_id`, `source`（grid_modal/map_detail_panel）, `device` |
| `cross_page_nav_click`（埋碼補漏） | 首頁點 FAB 前往活動情報頁（活動頁 → 首頁的 FAB／logo 也用同一事件，見活動專屬表）；用 `transport_type: 'beacon'` 避免換頁時事件被中斷 | `from_page`（home/events）, `to_page`（events/home）, `source`（fab/logo）, `device` |
| `share_result`（埋碼補漏） | 分享的實際結果（`share_click` 只代表按下按鈕） | `machine_id`, `source`, `result`（shared/cancelled/copied/failed）, `device` |
| `search_no_result`（埋碼補漏） | 關鍵字（≥2 字）搜尋不到任何機台，debounce 800ms；補上 `filter_result` 在沒套篩選時刻意跳過所造成的缺口 | `search_term`, `has_filter`, `device` |

詳細觸發規則與防誤觸機制見 `CLAUDE.md`。

### GA4 事件（伺服器輸出的頁面與 404，v43.3 埋碼盤點）
適用 `/events/<ID>`（`event_page`）、`/events/ip|city/<名稱>`（`topic_page`）、`/places/<店名>`（`place_page`）、`/places/ip/<作品>`（`work_page`）、404（`not_found_page`）、503（`error_page`）。括號內是頁面代號，寫在 `<body data-page>`，也是 `source`／`from_page` 的值。共用事件在 `js/shared/page-links.js`，其餘在各頁自己的 js。

| 事件名稱 | 觸發時機 | 參數 |
|---|---|---|
| `content_link_click`（新增） | 點站內內容連結；各頁已有專屬事件的連結不重複送 | `section`（event_card/topic_tags/nearby_places/intro_city/view_all/not_found_links）, `link_path`, `source`, `device` |
| `cross_page_nav_click` | 點主導覽「機台／活動」或 logo（沿用既有事件） | `from_page`（頁面代號）, `to_page`（home/events）, `source`（fab/logo）, `device` |
| `page_not_found`（新增） | 404 頁載入 | `missing_type`（page/event/events_ip/events_city/place/work）, `missing_path`, `device` |
| `data_load_error`（新增） | 使用者看到「資料載入失敗」：首頁、活動總覽初次載入失敗，或伺服器抓不到試算表的 503 頁 | `source`（home_page/events_page/error_page）, `error_message`（只有首頁）, `device` |
| `event_note_link_click`／`character_tag_click` | 活動頁點「更多資訊：查看」／作品名稱 | `event_id`, `perm_id`（只有前者，點的地點）／`character`, `source`, `device` |
| `modal_work_switch`／`modal_works_nav_click` | 地點頁切換機台／左右箭頭（沿用原彈窗的名稱） | `machine_id`, `perm_id`, `direction`（後者）, `source`, `device` |
| `place_link_click` | 地圖詳情點「查看完整頁面」 | `machine_id`, `perm_id`, `source`, `device` |
| `topic_show_all`／`topic_machines_click` | 作品／縣市頁「顯示其他」展開收合／連到機台的卡片 | `count`, `expanded`（前者）, `source`, `device` |
| `work_place_click`／`work_city_jump`／`work_view_click`／`work_events_click` | 機台作品頁點地點卡片／縣市錨點／「在地圖上查看」「篩選與排序」／活動卡片 | `place`／`city`／`view`／無, `source`, `device` |
| `machine_report_error`（新增） | 機台回報沒送到 Worker（斷網或伺服器錯誤）；使用者畫面仍顯示已回報 | `machine_id`, `perm_id`, `report_type`, `source`, `error_message`, `device` |
| `data_load_retry`（新增） | 載入失敗後按「重新載入」 | `source`（home_page/events_page）, `device` |
| `js_error`（新增，全站） | 自己網域的程式出錯或 js 檔載入失敗；同一則不重複、每頁最多 3 筆 | `error_message`, `error_file`（路徑:行號，或 promise） |
| `basemap_fallback`（新增） | 首頁地圖的 CARTO 圖磚全部失敗、退回 OSM。突然變多時檢查 CARTO 額度與金鑰白名單 | `from`（carto）, `device` |

**全站規則（2026/12/24）**
- **`content_group`（頁面類型）**：寫在每頁的 `gtag('config')`，該頁所有事件都會帶，值就是頁面代號；首頁是 `home_page`、活動總覽是 `events_page`。GA4 內建維度「內容群組」，不用註冊。
- **程式自動切換不算使用者操作**：初始化或網址參數還原時，`setView()`／`setCollageLayout()` 要傳 `{ auto: true }`，不送 `view_toggle`／`events_view_switch`／`events_collage_layout_switch`。這天以前的數字包含用連結打開的次數。
- **`entry`（怎麼進來的）**：`share`（帶 `utm_source=share`）／`internal`（站內點過來、上一頁、重新整理）／`other`。帶在 `share_link_*`、`search_url_restored`、`events_share_link_*`、`events_search_url_restored`；`events_day_more_open` 另有 `click`（點日期）。**看分享成效只算 `entry = share`**，這天以前的數字混有站內點擊。值在 `utils.js` 的 `VISIT_ENTRY`。活動彈窗的 `source: share_link` 只代表「由網址打開」，不等於分享。
- **關閉方式修正**：當日活動面板按 ✕ 送 `x_button`（原本是 `other`）；點作品標籤關掉活動彈窗送 `character_tag`（原本是 `x_button`）。
- **`perm_id`**：帶單一機台 `machine_id` 的事件都多帶永久ID。`machine_id` 是 A 欄流水號、會重新編號，跨時間比較請用 `perm_id`。作品頁的 `gmaps_click` 只有 `place`（一張卡可能有多台）。`share_link_legacy_fallback`／`share_link_target_missing` 找不到確定的機台，也不帶 `perm_id`。
- **活動地點不再放進 `machine_id`**：活動的 `gmaps_click`／`events_city_tab_switch` 改送 `event_id`＋`perm_id`（地點永久ID）。這天以前的 `machine_id` 混有活動編號。
- **分享來源**：分享網址帶 `utm_source=share`、`utm_medium`（place_page/event_page/events_modal/map/list/events_old_link）。`api/share.js`／`api/event-share.js` 導頁時加上，`api/place.js`／`api/event.js` 轉址用 `keepUtm()` 保留；canonical 與 og:url 不帶。
- **gtag 載入**：第一次互動，或 load 後瀏覽器閒置時（最多再等 1 秒）；原本是 3 秒，太早換頁會整批遺失。只在 `kadotw.app` 載入，本機與預覽網址不送；換網域要改 `app.html`、`events-app.html`、`404.html`、`api/_lib/page.js` 四處。
- **待辦（GA4 後台）**：①資料串流 → 加強型評估 → 網頁瀏覽 → 進階設定，關閉「根據瀏覽器記錄事件的網頁變更」：搜尋會 `replaceState` 改網址，實測每次搜尋多送一筆 `page_view`；②註冊自訂維度 `perm_id`／`section`／`link_path`／`missing_type`／`missing_path`／`error_message`／`error_file`／`entry`／`from`／`place`；③Notion「GA4 事件追蹤表」：已更新（2026/12/25），含 v43.3 的新事件、v37～v43 漏登記的 10 個，以及受影響舊事件的補記。

### 分享單一地點（v30.4 起改用永久ID）
- URL 格式：`kadotw.app/api/share?id=<permId>`（v20 改為經過 serverless function，見下方「分享連結 OG Meta」；**v30.4 起 `<id>` 是永久ID，不是 A 欄流水號**，原因與機制見 `CLAUDE.md`「分享連結永久ID機制」）；v24 起在地圖模式分享時額外帶上 `&view=map`
- 地圖 popup、詳情側邊欄/sheet、grid modal 各有一個分享按鈕
- 手機：`navigator.share()` 跳出原生分享選單
- 桌機：`clipboard.writeText()` + toast 提示「已複製連結！」
- **v44 起**：列表模式的分享連結改導到地點頁 `/places/<permId>`（會轉到那間店並選到那一台），標題顯示店名；地點頁自己的分享鈕分享的是地點頁網址；地圖模式不變。下面兩點是 v44 前的行為，現在只適用地圖模式。
- 真人點擊分享連結後會先短暫經過 `/api/share`，立刻被導回 `/?id=<permId>`（地圖模式分享的連結則是 `/?id=<permId>&view=map`），資料載入後偵測參數，view=map 時切換到地圖模式並直接展開該機台詳情（桌機側欄 / 手機 bottom sheet 以 preferFull 模式展開，高度貼合內容）；無 view 參數時行為同原本，自動開對應地點的 grid modal
- **三段式判斷**（v30.6）：永久ID精準比對成功才自動開啟詳情；比對失敗但 A 欄流水號比對到（修正上線前的舊格式連結，機台可能還在但不確定是不是原本那一台）則安靜不顯示任何內容；兩者都找不到才顯示 toast「這台機台的資訊已經下架囉」

### 分享連結 OG Meta（v20 新增，v28.3 改為動態換圖，v30.4 改用永久ID優先比對，v30.7 拿掉 A 欄 fallback）
> v44 起：標題改成「〈店名〉 抽卡機 / 相卡機」（找不到機台時用首頁標題），描述與首頁相同；預設圖改成 `/images/og.jpg`、`/images/map-og.jpg`（舊 `.png` 網址會轉過去）；列表模式導到地點頁。下面是之前的內容，與此不同的以這段為準。
- 社群平台（LINE / Threads / Discord / Facebook）的爬蟲不執行 JavaScript，只讀 `<head>` 裡的 `og:title`/`og:image`，所以分享連結改指向一支 serverless function（`api/share.js`）：
  - 標題：「kado！抽卡機在哪」
  - 描述：「想找抽卡機 / 相卡機？到「kado！抽卡機在哪」找找，快速掌握最新的機台資訊！」
  - 圖片：**依機台動態換圖（v28.3 起）**——依 `?id=` 到 Google Sheet CSV 找對應機台的專屬分享圖欄位，**v30.4 起優先比對永久ID**；**v30.7 起拿掉「找不到才退回比對 A 欄流水號」的 fallback，統一只認永久ID**——找不到該 id（含舊格式 A 欄連結）、欄位空白、或抓取失敗，都 fallback 回固定的 `/og.png`（1200×630）
- **導回目標（v30.7 調整）**：永久ID比對成功、或 Sheet 一時抓取失敗無法確定時，導去 `/?id=<id>`（地圖分享額外帶 `&view=map`）；確定找不到對應機台時改導去首頁 `/`，不再嘗試導去可能對應到別台機器的機台頁
- 真人訪客會被 JS `location.replace()` 導回正常網站；**不用** `<meta http-equiv="refresh">`（Facebook 爬蟲會跟著跳走，抓到跳轉後頁面的 meta 而不是我們寫的內容）
- 部署上需要專案根目錄有 `package.json`、`og.png` 放在根目錄（不是 `public/`），細節見 `CLAUDE.md`
- **v35 新增：依「grid 檢視」／「map 檢視」分開換圖**——P 欄可以用「,」或「、」分兩張圖，第一張給 grid 分享用、第二張給 map 分享用；一定要湊滿兩張才會分別套用，只填一張或完全空白，grid 一律退回 `/og.png`、map 一律退回新增的 `/map-og.png`，不會誤把單獨那一張套到另一個檢視。`api/share.js`（分享按鈕）跟 `api/index.js`（`/?id=` 直接落地）都套用同一套規則

### 首頁 /?id= 動態 OG Meta（v30.7 新增，`api/index.js`）
- 先前只有走 `/api/share?id=xxx` 才有依機台換圖的 OG 標籤；若使用者把（真人點擊分享連結後跳轉到的）`/?id=xxx` 網址列直接複製再分享一次，爬蟲抓到的是純靜態頁面，完全沒有 OG 標籤
- 透過 `vercel.json` 的 rewrite 把 `/` 導去新增的 `api/index.js` 處理：依 `id` 查永久ID對應的分享圖，動態塞進 SPA 殼層的 `<head>` 再回傳完整 SPA 內容（不是導轉頁），`js/main.js` 讀取 URL 參數顯示機台的邏輯不受影響
- 只有帶 `id` 時才會打 Google Sheet，一般首頁流量不受影響
- `sw.js` 同步調整：`/` 帶 `id` 參數的請求視為 no-cache（內容依 Sheet 資料動態變化，不能被殼層快取卡住舊版縮圖）
- **⚠️ 這支自 v30.7 上線後其實從未真的生效過，直到 v30.9 才修好**：Vercel 的路由優先權是「同路徑的靜態檔案 > `vercel.json` 的 rewrites」；當時專案根目錄的 SPA 殼層仍叫 `index.html`，`/` 這個請求會直接命中這個靜態檔案，`"/" -> "/api/index"` 的 rewrite 規則永遠排不到、`api/index.js` 形同虛設——不管是 `/?id=` 分享連結，還是後面 v30.8 的「搜尋結果分享連結」，社群平台爬蟲抓到的其實一直是完全沒有 og:image 的空殼。修法：把 SPA 殼層檔案改名成 `app.html`（`api/index.js` 改讀這個檔名），讓 `/` 不再對應任何實體檔案，rewrite 才會真的接手；`events.html` 裡原本寫死的 `href="index.html"` 一併改成 `href="/"`，`sw.js` 的 `SHELL_ASSETS` 移除已經不存在的 `/index.html`（否則 `cache.addAll()` 會因為抓不到而讓整個 SW 安裝失敗），`vercel.json` 新增 `/index.html -> /` 的 301 redirect 相容舊的直接連結

### 搜尋結果網址即時同步（v30.8 新增）
- **不是分享按鈕，是網址列本身就是分享連結**：使用者搜尋或套用篩選時，網址列即時同步更新（`history.replaceState`，不新增瀏覽紀錄、不觸發真正的頁面跳轉），複製網址列貼給別人，對方點開就會看到同樣的搜尋結果，不需要額外點擊任何東西產生連結
- **URL 格式**：`?q=關鍵字&type=..&city=..&ip=..&view=map`——`q` 是搜尋關鍵字；`type`/`city`/`ip` 對應三個篩選維度目前選中的值，多選用逗號分隔（如 `city=臺北市,新北市`）；`view=map` 沿用單一機台分享連結已在用的同一個參數，代表分享當下是地圖模式
- **跟單一機台分享連結（`?id=`）是兩種獨立、互斥的機制**：`?id=` 存在時一律走單一機台那條路徑，完全不看 `q`/`type`/`city`/`ip`；`?id=` 不存在時才檢查這組參數
- **不涉及 serverless function**：直接指回網站本身，用網站預設的 OG 圖，不像單一機台分享需要動態換圖（搜尋結果沒有「這一筆專屬圖片」可換）
- **刻意不含排序狀態**：距離排序依賴分享者當下的定位座標，帶進連結對收件人沒有意義
- **v35 追加**：`app.html` 的 grid／map view-toggle 按鈕點擊時，除了 `setView()` 也直接呼叫一次網址同步（`window.syncSearchUrl`），單純手動切換版面（沒有搜尋/篩選變動）現在也會即時反映到網址列，不用等使用者去搜尋或篩選才更新
- 落地時（帶著上述參數開啟網址）會還原搜尋框內容與篩選 pill 選中狀態，並依 `view` 參數切換列表/地圖模式

### PWA / 加到主畫面（v21 新增，v31 移除）
**已於 v31 移除**：不再支援加到主畫面／離線快取／安裝提示 banner。移除原因與細節見 `CLAUDE.md`「PWA / 加到主畫面」章節（保留完整歷史記錄，方便之後想重新啟用時參考）。`manifest.json`／`icons/` 資料夾原檔案保留但未連結；`sw.js` 改寫成自我卸載版本，讓已經安裝過的舊使用者下次連網時自動清乾淨、退回一般網頁模式。

### 自動刷新 + 下拉刷新（v24 新增，v31 起與 PWA 脫鉤）
這兩個功能原本因為「PWA standalone 模式沒有瀏覽器重整按鈕」而生，但功能本身跟裝置是否安裝成 PWA 無關，一般瀏覽器分頁開著一樣作用；v31 PWA 功能移除時保留，程式碼從 `js/pwa.js` 搬進 `js/main.js`，邏輯未變。
- **自動刷新**：回到前景（`visibilitychange`/`focus`）時，若距上次成功抓取超過 30 分鐘（`REFRESH_THROTTLE_MS`），靜默刷新資料（不清空列表、失敗只顯示 toast）；節流是為了避免短時間切來切去連打 API
- **下拉刷新**：列表模式（`#gridView`）捲到頂端時，往下拉超過 60px 放開即觸發刷新；繞過節流（使用者主動操作，應無條件給最新資料）；地圖模式不支援（手勢衝突）；v43.2 起指示圖改成 KADO 圖釘

### 地圖（23.6N, 121.0E），預設縮放層級 8
- 地標圖示（v20 重做）：自訂圓形 `L.divIcon`，抽卡機橘色、相卡機綠色，圖示沿用 type-badge 同一套 SVG；不再是 🎰 emoji
- 同座標多台機器共用一個 marker，右上角顯示數量角標
- 點單一地點 marker → **不會**跳出 Leaflet popup，改成 mobile 開摘要 sheet（v42 前是 bottom sheet）、desktop 在側邊欄顯示詳情
- 點同座標多機（cluster）marker → 跳出浮動 Leaflet popup 顯示清單，選其中一項才顯示完整詳情（僅桌機；v42 起手機改成輪播只留這個地點，不再綁 popup）
- 桌機版 popup（僅 cluster 會用到）`max-height` 依內容撐開，`maxWidth: 420`

### 彈窗（cluster popup、地圖側邊欄/sheet 詳情、列表模式詳情彈窗）
內容一致，顯示以下資訊（有資料才顯示）：
1. 店名（粗體標題，右上角固定 ✕ 關閉按鈕）
   - **badge 群組（v30.5 新增倒數 badge）**：type-badge（抽卡機/相卡機）跟倒數 badge（即將結束才顯示，見下方「倒數 Badge」）用 `.modal-badge-row` 緊鄰排在一起（`gap:8px`，不做兩端對齊）
   - **地圖側邊欄／bottom sheet 詳情的關閉鈕改為 sticky 固定（v35.2）**：原本跟 badge 群組包在同一個 `space-between` flex row 裡，整段都是捲動內容的一部分，內容長時關閉鈕會被捲出視野；改成 badge 群組維持原本排版跟著內容捲動，關閉鈕自己包一層 `height:0` 的 sticky wrapper 固定貼在可捲動區塊右上角（`top:0; right:16px`），不佔版面空間也不會把 badge 往下推。外觀不加背景／陰影，跟列表模式 grid modal 的關閉鈕（`.grid-modal-close`）一致的純圖示樣式。grid modal（列表模式詳情彈窗）本身不會捲動整段內容（`.grid-modal-content` 內部自己 `overflow-y:auto`、關閉鈕在 `.grid-modal-box` 上用 `position:absolute` 常駐），不受這個改動影響，維持原本行為
2. 期間限定（圓角框）
3. 資訊欄（純文字標籤，無 icon）：場地、地址、IP、彈數、一抽張數、營業時間、備註
4. 前往 Google Maps 查看 →（藍色連結）
5. 圖片（width: 100%，height: auto，依原始比例顯示；多張支援輪播）
6. **IP 標籤可點擊快速篩選（v33.4 新增）**：作品（IP）文字改成可點擊按鈕（`.popup-character-link`，虛線底線＋hover 變藍），點擊後把該作品名稱帶入搜尋框、篩出所有同作品機台；grid modal（列表模式）觸發時關閉彈窗並切到列表 view，地圖詳情面板（桌機側邊欄／mobile bottom sheet）觸發時留在地圖模式，只換成篩選後的地點列表，不強制跳轉視圖。GA4：`character_tag_click`

cluster popup（同座標多機清單）另外有一層：先顯示「目前有 N 部作品」（v44 前是「N 台機器」）與清單，清單項目優先顯示 IP、店名相同時隱藏重複的次要文字，選了其中一項才會顯示上面這份完整內容。**v35.2 追加**：清單項目（`.cluster-popup-item`）被選中時標題（`.cluster-popup-item-name`）補上 `font-weight: 700` 加粗區別；標題／次要文字（`.cluster-popup-item-name`／`.cluster-popup-item-sub`）都補上 `overflow: hidden; text-overflow: ellipsis;`，並在其 flex 容器 `.cluster-popup-item-text` 補上 `min-width: 0`（flex item 預設 `min-width: auto` 會擋住 ellipsis 生效），文字過長時單行截斷顯示 `...`，不再撐破卡片版面。

### 列表模式（Grid View）
> v44 起點卡片進機台地點頁 `/places/<店名>`，列表模式的詳情彈窗已移除，見下方「v44」。
- 格狀排版（手機 1 欄、桌機響應式多欄）
- 卡片半透明背景 `rgba(235,235,245,0.16)`，hover 顯示黃色邊框
- Tags：白色文字 + 白色邊框 + 半透明背景
- 「詳情」按鈕：青色實心 `#00c2a8`，黑色文字，↗ 圖示；**v34 起整張卡片都可點擊開啟彈窗**（原本只有這顆按鈕可以點），按鈕保留當冗餘點擊目標，「在 Google Maps 查看」連結另外排除、點擊仍正常跳轉不受影響
- **mobile 頂部工具列滑動隱藏（v26 新增）**：header + toolbar + filter-bar + 訪客計數 banner（`#topBar`）在手機列表模式下往下滑隱藏、往上滑（哪怕滑一點點）立刻出現，捲到頂端附近一律保持顯示；只在列表模式生效，地圖模式的工具列維持原本 static，不會跟著滑動
- **filter-bar 到第一張卡片的間距（v26 調整，v35.2 拿掉舊覆寫）**：v26 起 mobile 列表模式下曾經是靠 `body:not(.map-view) .filter-bar { padding-bottom: 0 }` 把 `.filter-bar` 自身 padding-bottom 強制歸零、只吃 `#gridView` 自己的 `padding-top: 12px`。v35.2 起拿掉這條覆寫，並把 `.filter-bar` 991px 以下的 padding 對齊成左右下都 16px（`0px 16px 16px 16px`，原本左右不對稱是 `0px 16px 24px 24px`）；列表模式現在跟地圖模式一致，吃到完整的 `.filter-bar` padding-bottom（16px）＋ `#gridView` 的 padding-top（12px）＝28px
- **卡片格線 min-width 300px→330px（v35.2）**：`.grid`（`#gridView` 底下的卡片容器）`grid-template-columns: repeat(auto-fill, minmax(300px, 1fr))` 改成 `minmax(330px, 1fr)`；events 頁「總覽·列表」的 `.collage-list-grid` 沿用同一套 `.loc-card-grid` 卡片語言，是獨立宣告，這次也同步改成 330px（見下方「總覽（拼貼）檢視」）

### 地圖模式詳情面板（v20 重做，v23 大幅改版）
**桌面版**
- 固定寬 400px，**常駐顯示**，不是點了才出現
- 預設內容改為**可捲動的地點卡片列表**（v23 起，取代原本的提示文字），跟列表模式共用同一套卡片渲染
- 點單一地點 marker、側欄列表卡片，或 cluster popup 清單裡的項目 → 顯示該筆完整詳情
- 收回：點面板上的 X，或點地圖空白處 → 換回列表（面板本身不會消失/隱藏），並捲動到最後選中那張卡片的位置（對齊頂部）
- 切走列表模式再切回地圖模式，維持原本選中的詳情不變

**手機版（bottom sheet，v23 重寫，共用系統取代原本的固定高度）**
> ⚠️ **v42 起已被下方「手機版（v42）」取代**：peek／mid／full 三段式 bottom sheet 已從程式移除（`map.js` 的 `sheetLevel`、`applySheetLevel` 等都刪了），以下保留當歷史紀錄。
- 高度分三檔，**列表跟詳情共用同一套**：`peek`（裝置高 0.12，只露出拉桿 + 卡片頂端一小截）、`mid`（裝置高 0.32）、`full`（貼齊上方篩選列下緣，動態計算，不會蓋住搜尋框/篩選器）
- 預設狀態（沒選任何地點）改為**可捲動的地點卡片列表**（取代原本的提示文字），跟桌機、列表模式共用同一套卡片渲染
- 詳情內容依實際高度決定 sheet 高度：內容撐不滿 `mid` 就縮到內容實際高度（不留空白），此時拖曳上限也是內容高度、不是 `full`，避免內容很短卻能拖出一大片空白；內容撐得滿或更高就開在 `mid`，可再手動拖到 `full` 捲動看完
  - v28 修正：這套「依內容高度調整」原本只有分享連結進來（`preferFull`）那條路徑會套用，使用者手動拖曳到 `full` 一律用固定高度，內容較短時下方會留白；修正後手動拖到 `full` 同樣套用內容高度計算，詳見 `CLAUDE.md`
  - v28.2 修正：內容 ≥ `full` 時，上滑拖曳卡在 `mid` 附近上不去 `full`——`touchend` 改成依放開瞬間實際高度找最近一階（不再固定只跳一階），內容量測也改成先等內容裡的圖片載入完才量高度（未載入的 `<img>` 是 0px，導致有圖片的長內容被誤判成短內容），詳見 `CLAUDE.md`
- 從列表點卡片進入詳情，關閉後回到選中前的那個層級；從地圖 marker 或 cluster popup 進入詳情，關閉後一律回到 `peek`——即使在 popup 裡切換到別的機台、別的聚合點，只要最一開始是從列表進來的，這個記憶都會保留到真正關閉那一刻
- 點聚合 marker 時，sheet 先收到 `peek`，讓地圖空間空出來顯示 popup；點地圖空白處也會收合 sheet（僅限有詳情或 popup 開著時，單純瀏覽列表不受影響）
- 關閉詳情、回到列表時，捲動到最後選中那張卡片的位置（對齊頂部），不是回到列表頂端，也不是還原成點擊當下原本捲到哪裡
- 搜尋/篩選出結果時，若 sheet 目前收在 `peek`，自動展開到 `mid` 方便直接看結果；使用者若已經手動拉開到 `mid`/`full`，不會被強制改動；清空搜尋時還原成搜尋前的層級，而非搜尋期間自動展開後的層級
- 搜尋框/篩選器跟列表模式共用同一組元件，不再有地圖模式專屬的搜尋框

**手機版（v42，≤991px，`js/ui/map-mobile.js`，桌機與手機列表模式不變）**
- **版面**：精簡頂列（logo 只露 pin、搜尋框、列表鈕／篩選 pill、筆數；地圖模式隱藏排序鈕（訪客 banner 照常顯示在最上面），地圖往上延伸 16px 藏在頂列後面；列表模式的地圖／格狀切換鈕與地圖模式相同，都是 44px 白色圓鈕）＋底部卡片輪播（`#mmCarousel`）＋摘要 sheet（`#mmSheet`）；縮放鈕隱藏（雙指縮放），「字」與定位鈕併成同一組固定在左上角（`#mapView .leaflet-top.leaflet-left`，`top: 28px; left: 16px`，單一外框、中間分隔線）。
- **輪播**：符合篩選的**全部**地點（不限地圖可見範圍），同座標多台併成一張（跟地圖上共用一個 pin 對齊），依離可見區中心的距離排序，一次放 30 張（`MAX_CARDS`），滑到剩 6 張（`LOAD_AHEAD`）再接下一批，沒有「還有 N 台」那張；左右滑換選中卡片時地圖一律平移到那個 pin；卡片的類型徽章後面在結束前 3 天內會標「倒數 N 天／最後一天」（同地點多台併成的卡取最快結束的那台）；使用者自己拖／縮放地圖才重排（程式移動用 `ignoreMoveUntil` 擋掉，收到 `touchstart`／`wheel` 立刻解除）。點單一 pin＝該台排第一；點同座標多台的 pin 或卡片＝輪播只留這個地點，上方出現地點標頭（「目前有 N 台機器」、✕ 回到全部機台；導航鈕以 `SHOW_VENUE_NAV` 旗標先隱藏）。
- **摘要 sheet**：點卡片開啟，由上到下是類型／倒數／距離標籤、標題、資訊區（期間限定標籤、場地、地址、作品、系列、一抽張數、營業時間、備註，沒有的欄位不顯示）、「前往 Google Maps 查看 →」連結與「分享」鈕、機台狀態回報、「查看圖片」鈕；**只有照片收在展開區**，沒有圖片就沒有「查看圖片」鈕、也不能往上拉展開；往上拉或按鈕展開，往下拉收合、再往下收回；關閉鈕固定在 sheet 右上；展開高度上限＝地圖區高度扣 28px（CSS `.mm-sheet` 的 `max-height` 與 JS `expandedHeight()` 要一起改）；左右滑切到上一台／下一台（卡片列表裡相鄰的那一張）；handle 下方有最多 5 顆**位置圓點**（目前這台放大成深色，窗口兩端還有更多時縮小，不能點）。第一次看到摘要時會出現一次「‹ 左右滑可看下一台 ›」提示（`localStorage['mm_swipe_hint_seen']`）。開 sheet 時 `history.pushState`，Android 返回鍵先收 sheet。分享連結 `?id=…&view=map` 直接開那一台並展開。
- **定位**（`maybeAutoLocate()`，這次載入第一次打開手機地圖時做一次）：用 `navigator.permissions.query` 查權限——已允許就直接定位並放大到所在地；`prompt`（還沒問過）顯示**詢問小卡**（`#mmLocatePrompt`，「使用我的位置」才請求，「略過」記 `localStorage['geo_prompt_skipped']`）；拒絕過（`geo_permission_denied`）或查不到權限就維持全台視角、不主動問。使用者已動過地圖、點過 pin／卡片、或分享連結開的某一台時，自動定位只補藍點和距離、不搶地圖。需要 HTTPS 或 `localhost`。
- **視覺**：浮在地圖上的元素（地點標頭、輪播卡片含選中的、詢問小卡、控制鈕）用毛玻璃（`backdrop-filter: blur(16px) saturate(1.4)`，底色約 80% 白）；頂列、分頁列、橫幅維持實心；陰影用藍灰色調（`rgba(30,50,90,…)`）；標記上亮下暗漸層、多台標記同色光暈、選中標記脈動光環（`prefers-reduced-motion` 時停掉）。
- **已知限制／沒做**：沒有依縮放層級的 pin 聚合（全台視角 pin 重疊會點錯）；結束日沒有篩選（只有卡片與摘要卡的倒數標籤）；輪播卡片沒有進場動畫（預覽過後不採用）；尚未在真機與 iOS Safari 實測。

### v45 搜尋、篩選、排序重做與頂列統一（2026/12/25，未 commit、未上線；改程式的注意事項見 CLAUDE.md「v45」）

**搜尋**
- **打字就出現建議**：分成作品、縣市、機台／類型、地點／活動，每一項寫出筆數。點作品、縣市、類型會把字填進搜尋框；點地點、活動直接進那一頁（地圖模式的地點留在地圖上）。
- **可以搜什麼**：機台多了機台類型（打「相卡機」找得到），活動多了活動類型。機台頁搜尋框的提示文字從「作品、縣市、場地...」改成「作品、店名、縣市...」。
- **比對**：建議裡的英文從單字開頭比對；靠別名找到的，旁邊用灰字寫出別名。注音還沒選字時不更新，國字一出現就更新。
- **最近搜過**：點了搜尋框、還沒打字時顯示，存在瀏覽器（`kado_recent_machines`、`kado_recent_events`），最多 5 筆，可以一鍵清除。只記送出過的搜尋（按 Enter、點建議、點「看 N 筆」），打到一半的不記。沒有搜過就不顯示。
- **另一頁也有結果**：機台頁顯示「活動 N 個 →」、活動頁顯示「機台 N 筆 →」，帶著搜尋字、作品、縣市過去。沒有搜尋或篩選、另一頁沒有結果時不顯示。
- **≤991px**：搜尋框留在頂列，建議從搜尋框下方蓋住列表，放大鏡變成返回鈕；「看 N 筆」固定在鍵盤上方。

**篩選**
- 三顆 pill 合併成一顆「篩選」，打開是一張面板：桌機左邊類型／機台與縣市、右邊作品；≤991px 是底部 sheet（高 88%，鍵盤打開時撐到接近全高；✕ 或點黑底關閉），手機單欄，平板同桌機分左右兩欄，作品都是 2 欄。
- 底部 sheet 的細節（手機、平板共用）：高度固定，不跟著作品數變；圓角、黑底、標題比照排序的 sheet，左右留白 20px；鍵盤打開時離頂端 24px，「看 N 筆」停在鍵盤上方。關掉只是收起來，不會回到搜尋建議，內頁也不會換頁。
- 都可以多選，點了馬上算出「看 N 筆」；作品照筆數多到少排（原本照數字、筆畫、英文），上方可以「在作品裡找」；選了會變 0 筆的選項變灰。
- 縣市只列出有資料的，不再固定列出 22 個；順序照舊。
- 有搜尋字時，作品只列出相關的，並提示「正在搜尋「…」，只列出相關的作品」。
- 按鈕會寫出選了什麼（「篩選：臺北市、展覽」），✕ 清除全部；手機只有圖示，有條件時變藍。
- 選項樣式全裝置一致：上下 6px、左右 12px、字和筆數間距 6px、14px、全圓角。

**沒有結果時**：白底按鈕並排，依序是另一頁的結果、拿掉擋住的那一類（「看「柯南」的 11 筆機台」）、清掉搜尋。按鈕上的筆數就是點下去會看到的筆數。

**排序**
- 三個選項：**快結束**（預設）、**最新開始**、**離我最近**；拿掉「距離遠到近」。
- 選「離我最近」時，卡片上顯示距離（「242 m」「1.2 km」），活動有多個地點時算最近的那個。
- 每次選都直接問瀏覽器定位；仍被封鎖才顯示「請至瀏覽器設定開啟定位權限」。
- ≥640px 是按鈕下方的小選單；手機從底部彈出，白底、標題靠左、選項 44px。
- 手機、平板的地圖沒有排序（卡片固定照離畫面中心的距離）；桌機地圖保留，左邊清單照它排。

**頂列（全站同一套，第一排都是 48px，`--bar-h`）**

| | 第一排 | 第二排起 |
|---|---|---|
| 機台、活動（桌機） | 搜尋框 360px、篩選、排序，切換鈕靠右 | 筆數、快速篩選、另一頁連結 |
| 機台（≤991px） | 頭像、搜尋框、篩選、切換鈕 | 筆數、另一頁連結、排序（地圖沒有排序） |
| 活動（平板） | 頭像、搜尋框、篩選、月曆 | 筆數、快速篩選、機台連結、排序、排列切換，同一排 |
| 活動（手機） | 頭像、搜尋框、篩選、月曆 | 第二排快速篩選、排序；第三排筆數、機台連結、排列切換 |
| 月曆（手機） | 同上 | 第二排筆數、抽卡／相卡機、機台連結；第三排月份 |
| 內頁、404 | 搜尋框、篩選；平板保留 KADO logo，手機只留頭像 | 無 |

- 斷點：手機 ≤639px、平板 640～991px、桌機 ≥992px。篩選、排序在手機只有圖示，平板有文字（活動頁 640～719px 的排序只有圖示）。
- 按鈕之間 8px。寬度不夠時活動頁的機台連結先省掉圖示，≤359px 不顯示。
- 「最後更新」：≤991px 的頂列拿掉，改放在「關於 KADO」標題下面，每一頁都有；機台列表、活動列表另外在卡片上方置中顯示一行，隨卡片捲動，兩頁位置相同（貼著頂列，離卡片 16px）；地圖模式不顯示。

**內頁與 404 的搜尋、篩選**（單一活動、活動作品、縣市、機台地點、機台作品、404）
- 跟機台頁、活動頁同一套建議和篩選面板；機台類的內頁找機台，活動類的內頁與 404 找活動。
- 打字或選條件時背景的內容不變，按 Enter、點建議或「看 N 筆」才換到機台頁／活動頁，條件都帶過去；沒送出就關掉，選到一半的條件會清掉。
- 點到搜尋框或篩選才下載資料，平常開內頁不會多下載。

**GA4 事件**

| 事件名稱 | 觸發時機 | 參數 |
|---|---|---|
| `search_suggest_click`（新增） | 點搜尋建議 | `suggest_type`（ip/city/type/category/place/event）, `suggest_value`（點的那一項）, `search_term`（點之前打的字）, `device` |
| `search_recent_click`（新增） | 點「最近搜過」 | `search_term`, `device` |
| `data_load_error` | 內頁與 404 的搜尋、篩選載入失敗（沿用既有事件），每頁最多一次 | `source`（新增 `inner_search`）, `page`, `error_message`, `device` |
| `events_search_no_result`／`events_filter_result` | 帶搜尋、篩選的網址打開活動總覽時也會送（從內頁或 404 搜尋就會走到這裡），規則同首頁 | 不變 |
| `search_empty_action`（新增） | 沒有結果時點按鈕 | `action`, `device` |
| `cross_page_nav_click` | 點「活動 N 個 →」「機台 N 筆 →」或建議裡的另一頁連結（沿用既有事件） | `from_page`, `to_page`, `source`（新增 `result_link`、`search_panel`）, `device` |
| `filter_panel_open`／`events_filter_panel_open` | 打開篩選面板；三顆合成一顆，`filter_type` 固定是 `all` | `filter_type`, `device` |
| `filter_clear`／`events_filter_clear` | 清除篩選；全部清除時 `filter_type` 是 `all` | `filter_type`, `source`, `device` |
| `filter_panel_close`／`events_filter_panel_close` | **不再送出** | |

- 內頁送出的搜尋、篩選事件多帶 `page`（頁面代號），事件名稱照機台類／活動類分別沿用。
- `sort_change`／`events_sort_change` 的 `sort_key` 不會再有 `distance_desc`。
- 數字修正：按清除或 Esc 後游標自動回到搜尋框，不送 `search_box_focus`；機台頁重複按目前的檢視，不送 `view_toggle`；用 `?event=` 連結打開彈窗後放大圖片，`events_lightbox_open` 會帶 `event_id`。
- 上線後要在 GA4 註冊的自訂維度：`suggest_type`、`suggest_value`、`action`、`page`。

**一起修正的問題**
- 桌機地圖搜尋或篩選到 0 筆時，原本會放上全部圖釘，現在不放、顯示找不到；手機地圖 0 筆時不再停在載入動畫。
- 有搜尋或篩選時，背景刷新、下拉刷新不會再把列表變回全部。
- 只切到地圖、沒有其他條件（`?view=map`）時，重新整理會留在地圖。
- 總覽開著「今日活動」切到月曆，月曆不會再只剩今天的活動。
- 拒絕過定位的人，之後打開權限就能用「離我最近」。
- 活動列表的「最後更新」載入後，卡片不會再往下跳約 17px（先空出一行的高度，機台列表也一樣）。

**其他**：內頁內容區上方的留白改成 12px（`.ev-main`）。

**已知限制**：KADO 在手機上應該只有直式，但目前沒有鎖住，手機瀏覽器轉橫時篩選 sheet 能看到的作品很少；手機面板打開時按系統返回鍵會離開這一頁；作品名稱在機台、活動兩個分頁寫法不同時對不起來；沒有用真機鍵盤、iOS Safari 測過。

### v44 獨立頁面、SEO 與介面統一（2026/12/23～12/24，commit `1686e62`，已上線；改程式的注意事項見 CLAUDE.md「v44」）

**新增的頁面**（都由伺服器輸出，不用等 JS 就有完整內容）

| 頁面 | 網址 | 內容 | 給 Google 收錄的條件 |
|------|------|------|------|
| 活動頁 | `/events/<永久ID>` | 圖片、日期、場地、地址、作品、更多資訊、Google Maps、分享、相關機台；多地點用分頁切換；下方最多 6 檔「更多動漫活動」與作品／縣市標籤 | 都可以；已結束的仍能開啟，但不列入 sitemap |
| 活動作品頁 | `/events/ip/<作品>` | 進行中與即將開始、已結束兩區（先顯示 12／6 檔，其餘按鈕展開），有機台時多一張連到機台作品頁的卡片 | 累計 3 檔活動以上 |
| 活動縣市頁 | `/events/city/<縣市>` | 同上；機台卡片連到列表並套用縣市篩選 | 累計 3 檔活動以上 |
| 機台地點頁 | `/places/<店名>` | 一家店一頁：店家資訊、「目前有 N 部作品」切換鈕、選到那台的系列／價格張數／圖片／回報按鈕、10 公里內最多 8 個附近的地點 | 2 筆機台以上 |
| 機台作品頁 | `/places/ip/<作品>` | 這部作品在哪些店，依縣市分組；說明裡的縣市可以點，跳到那一區；「在地圖上查看」「篩選與排序」 | 3 個地點以上 |
| 404 頁 | 其他網址 | 「看機台」「看活動」與最近的動漫活動 | 不收錄 |

- **網址規則**：名稱的寫法不同（臺／台、大小寫、全半形）、作品別名（海賊王 → ONE PIECE）會轉到正式網址；多地點活動用其他地點的 ID 進來，會轉到同一頁並選到那個地點。
- **找不到與暫時抓不到**：找不到內容回 404；試算表抓不到回 503「資料暫時無法載入」。
- **機台地點頁的排版**：手機是兩張卡片（店家資訊、作品）；≥720px 是一張卡片，左邊選到的機台圖片與資訊（捲動時停在畫面上），右邊店家資訊與所有作品。店名屬於某檔活動時，點店名進活動頁。
- **入口**：機台列表卡片 → 地點頁（原本的彈窗已移除）；活動總覽卡片 → 活動頁；月曆點活動仍開彈窗；地圖詳情多「查看完整頁面」。按上一頁會回到原本的位置與排序。
- **作品別名**（`js/shared/work-aliases.js`）：搜「海賊王」「漫威」「鋼鍊」等別名也找得到，機台頁、活動頁都適用。

**SEO**
- 動態 `sitemap.xml`、麵包屑（`BreadcrumbList`，畫面上不顯示）、活動頁 `Event` 結構化資料、首頁與活動頁新的標題與描述，現況見上方「SEO 與搜尋引擎中繼資料」。
- 分享圖從 PNG（最大 2.7MB）換成約 62KB 的 JPG，舊網址會轉過去。

**介面**
- **機台列表頂列（≤991px）**：「最後更新」移到 logo 與地圖按鈕中間，靠右兩行，灰色 12px；活動總覽維持在卡片上方。
- **間距**：卡片間距等於左右 padding（≤991px 16px、≥992px 20px）。獨立頁 ≥992px 的 `.ev-main` 上 12px、左右 28px。
- **回到頂端按鈕**：全站每一頁都有，桌機對齊右側內容區置中；獨立頁捲到底時，按鈕與最後一排標籤間距 16px。
- **logo 滑過動畫**：≥992px 滑鼠移到 logo 會播放跟開場一樣的彈跳。
- **圖片切換**：箭頭貼近圖片邊緣（4px）、張數在右上角，活動頁、地點頁、地圖詳情一致。
- **毛玻璃頂列**：獨立頁與桌機的列表、地圖、活動總覽，內容從頂列後面捲過。
- **按鈕與搜尋框**：搜尋框、篩選、排序按鈕統一白底＋細灰框（取代 v43 的 `--fill-gray6` 灰底），輸入時藍框；藍框按鈕（詳情、分享、重新載入）滑過時底色加深。
- **機台作品頁的卡片標籤**：沿用機台列表的卡片，藍框標籤放系列；系列只有一個時跟場地排同一列，兩個以上自己一列、可以左右滑。
- **地點頁沒有圖片的機台**：≥720px 顯示「尚無圖片」，手機直接省略。
- **卡片標題是真正的連結**：列表、總覽的店名與活動名可以用鍵盤選取，也可以按住 Cmd／Ctrl 另開分頁。
- **窄螢幕**：螢幕寬度小於 330px＋左右留白時，列表卡片會跟著縮，不會超出畫面。
- **數量的寫法**：試算表一列是「某家店的某部作品」，不等於一台機器，所以地點頁、地圖寫「N 部作品」；列表的「N 筆」與地圖圖釘上的數字是筆數。活動總覽只算進行中與即將開始的活動。
- **Google Maps 連結**：不再重複縣市。

**效能**：獨立頁的「最後更新」由伺服器寫進網頁，不用再下載試算表（每頁少約 85～108KB，壓縮後）。

**已知限制**：第一個打開某一頁的人要等試算表（約 1.4～1.9 秒），之後有快取；永久ID 空白的機台不會出現在地點頁與作品頁；沒有座標的機台（全台超商 ibon 那類）不會出現在任何地方。

### v43.3 GA4 埋碼盤點（2026/12/24，commit `1686e62`；事件與參數見上方「GA4 事件（伺服器輸出的頁面與 404）」，注意事項見 CLAUDE.md「v43.3」）
- **補上的追蹤**：活動、地點、作品、縣市頁的站內連結與主導覽；404；資料載入失敗與重試；機台回報送出失敗；程式錯誤；底圖退回 OSM。
- **分享連結**：分享出去的網址多一段 `utm_source=share&utm_medium=…`，開啟後的畫面不變。
- **機台回報**：Worker 改用永久ID 累計「還在／不在」次數，沒有永久ID 才退回 A 欄流水號；舊的累計不搬移。
- **使用者看得到的變化**：只有分享網址變長，其他畫面與操作不變。
- **已知限制**：只用雲端 Chromium＋假資料測過，沒有真機，也沒有在 GA 後台確認收到的資料。

### v43.2 KADO 載入動畫（2026/12/24，commit `1686e62`；細節見 CLAUDE.md「v43.2」）

| 位置 | 動畫 | 何時出現 | 何時收掉 |
|------|------|----------|----------|
| 開場畫面（機台首頁、活動總覽頁） | 全白底＋KADO 彈跳（`images/loading-bounce.svg`） | 剛進網站，同一個分頁只有一次；站內換頁、重新整理都不出現 | 資料回來或載入失敗時淡出；最多 3 秒，之後露出骨架卡片 |
| 手機下拉刷新 | 圖釘（`images/loading-pin.svg`） | 下拉時靜止、隨距離放大；放開後彈跳 | 資料更新完 |
| 地圖 | 圖釘（同上），只蓋住地圖區 | 每次載入網頁後第一次打開地圖 | 底圖載完淡出；最多 4 秒 |

- **避免閃一下**：開場的 logo 晚 0.3 秒才出現，出現後至少停 0.6 秒；地圖的圖釘晚 0.2 秒出現。
- **筆數**：資料回來前隱藏「N 筆」「N 個活動」，位置保留；載入失敗時不顯示。
- **減少動態效果**：`prefers-reduced-motion: reduce` 時，彈跳改成緩慢淡入淡出。
- **已知限制**：未在真機與 iOS Safari 實測；伺服器輸出的頁面（活動頁、地點頁、作品頁等）沒有開場畫面。

### v43.1 活動頁「相關機台」跳轉（2026/12/23，commit `0b0c570`）
- 點活動彈窗的相關機台 → 同分頁到 `/?id=<permId>`（列表模式），開機台彈窗；手機、桌機行為相同。
- 同場地有多台時，彈窗帶作品切換列（`groupLocations()`），預設選中點的那一台；機台 `?id=` 分享連結走同一段，行為一致。
- 之後 `1686e62`（2026/12/24，地點頁）已取代這個做法：相關機台改連 `/places/<permId>`，列表模式的 `/?id=` 也轉到地點頁。

### v43 介面細修（2026/12/21～12/22，未 commit、未真機驗證；細節與踩坑見 CLAUDE.md「v43」）
- **活動頁手機頂列（≤991px）**：`#eventsTopBar` 為 grid，logo pin／搜尋框／另一個檢視的圓鈕在第 2 列，pill＋筆數第 3 列（月曆模式筆數移到導覽同一列），第 4 列為排序＋排列切換（總覽）或月份導覽（月曆），第 5 列星期列。
- **同場地併卡**：首頁列表同場地（場地名＋期間限定＋地點）多作品併成一張卡，卡片底部橫向作品標籤列；機台 Modal 用 chip 切換作品，滑鼠裝置有左右箭頭。
- **色彩**：頁面底色白；搜尋框、未選中 pill、排序鈕 `--fill-gray6`；月曆與當日活動面板 `--calendar-bg`；當日活動面板標題列毛玻璃。
- **關閉鈕**：全站（篩選 sheet、彈窗、機台 Modal、更新紀錄、當日活動面板）統一 32px、`--fill-gray-8` 圓形底；手機地圖 `.mm-icon-btn` 同尺寸。桌機地圖詳情關閉鈕固定在 sidebar（`#detailCloseBtn`），不隨詳情內容捲動。
- **活動頁快速篩選 pill 修正**：網址帶參數載入時，「今日活動」「抽卡 / 相卡機」與排序鈕不再被第二次 `filterWidget.render()` 清掉；月曆檢視仍只隱藏「今日活動」，「抽卡 / 相卡機」兩個檢視都顯示。

### 篩選
> v45 起三顆 pill 合成一顆「篩選」面板，見上方「v45」。以下的 pill、dropdown、bottom sheet 是歷史紀錄；多選、交集、縣市順序的規則不變，縣市改成只列出有資料的。
- 三個篩選維度，各自一個 dropdown pill：機台類型、縣市、IP，均為多選
- **桌面版**：點 pill 在下方展開錨定 popover 面板，選項為 chip，點擊即時套用（無需確認按鈕）；已選 1 項時 pill 直接顯示該值全名，選 2 項以上顯示「類別 (n)」
- **手機版**：改用 bottom sheet（標題「{類別}篩選」+ 右上角關閉鈕），header 固定不隨選項列表捲動；選項區塊整包置中、內部每列靠左對齊
- 縣市選項固定顯示全部 22 個（`TW_CITY_ORDER` 自訂順序），不受目前資料是否涵蓋該縣市影響；IP、機台類型選項則是動態去重
- IP 選項上方有一行排序說明：「依「數字 → 筆畫 → 英文」排序，可滑動尋找」（v20 新增，排序邏輯本身沒變，只是補上說明文字）
- 篩選 pill 選取後（`.active`）右側 icon 從 chevron 換成清除（X）icon，點擊只清除該 pill 所屬類別的篩選值（v22 起改為單一 pill 各自清除，不再有全域「清除篩選」按鈕）
- 篩選與搜尋同時作用（交集）
- 篩選結果為 0 筆時，地圖模式的詳情面板會顯示「找不到符合的地點」（v20 補回，改版時一度遺漏）
- 類型 Badge 顯示於：列表卡片左上角、詳情 Modal、地圖 Popup（樣式與篩選 UI 無關，維持原本設計）
  - 抽卡機：背景 `#00c2a8`，黑字，`border-radius: 4px`，icon：Material Symbols playing_cards（FILL1）
  - 相卡機：背景 `#ffcf48`，黑字，`border-radius: 4px`，icon：Material Symbols photo_camera（FILL1）

### 倒數 Badge（v23 新增，v30.5 擴及詳情彈窗）
- 顯示於列表卡片，跟類型 badge 同一個 row（`.card-badge-row`），類型 badge 靠左、倒數 badge 靠右
- **v30.5 起，grid modal、地圖側邊欄/sheet 詳情、cluster popup 選項後的詳情也會顯示**（跟卡片版共用同一個判斷函式，版型改用 `.modal-badge-row` 緊鄰排列，不做兩端對齊，見上方「彈窗」段落）
- 只在期間限定活動結束日 3 天內顯示：今天結束顯示「最後一天」，明天結束顯示「倒數 2 天」，後天結束顯示「倒數 3 天」；超過 3 天，或機台沒有期間限定日期，都不顯示
- 背景 `#FFCF48`，黑字

### 排序（v22 新增）
> v45 起選項是「快結束／最新開始／離我最近」，拿掉「距離遠到近」，每次都重新詢問定位，見上方「v45」。無期限機台排最後、距離算法不變。
- 位於篩選 pill 列右側，與 pill 間隔 16px，純文字＋chevron（無 pill 外框），單選
- **視覺改版（v35.2）**：桌機樣式改成跟篩選 pill 一致的白底圓角膠囊；991px 以下收成純 icon 按鈕（文字 label 隱藏，換成排序 icon），與事件頁共用同一顆 `sort-widget.js` 元件
- **桌面版**：點擊展開錨定 dropdown；**手機版**：文字換行為兩行（類別／方向），點擊開 bottom sheet；兩者互斥，開一個會自動收合另一個以及篩選面板/sheet
- 四個選項：結束日期近到遠（default）、結束日期遠到近（v30.3 新增）、距離近到遠、距離遠到近
- **結束日期排序**：有結束日期的機台依方向排序，無期限的常態機不管哪個方向都一律排最後（沒有結束日不算「最遠」，是另一種狀態），彼此之間依 IP 名稱（`localeCompare('zh-Hant')`）排序
- **距離排序**：Haversine 公式計算直線距離，需先取得使用者定位（`navigator.geolocation`）；已拒絕過的授權狀態存 `localStorage`（`geo_permission_denied`），之後不會再重複觸發瀏覽器權限彈窗，直接顯示提示文字
- 定位失敗時依原因顯示不同提示：已知拒絕過／本次拒絕／逾時／裝置不支援，四種文案分開，避免使用者誤判問題出在哪

### 搜尋
> v45 起打字會出現建議，內頁與 404 也有，見上方「v45」。
- 搜尋框可搜尋：店名、地址、縣市、IP 角色、場地
- 即時過濾，不需按 Enter
- 地圖模式（不分手機/桌機）：搜尋框跟列表模式共用同一組元件跟位置，不再有地圖模式專屬的搜尋框（v20 移除）
- 列表模式手機版：`#searchInputMobile`（`.search-box-mobile`，`font-size: 16px` 防 iOS zoom）
- 列表模式桌機版：`#searchInput`（`.search-box-desktop`）

### 最後更新資訊
> v45 起 ≤991px 的頂列不顯示「最後更新」，改放在「關於 KADO」標題下面，每一頁都有；機台列表、活動列表另外在卡片上方置中顯示一行，隨卡片捲動。
- PC header：`#lastUpdated`（`.header-info`，Space Mono 14px，fill-black）
- Mobile list mode：v44 起同一個 `#lastUpdated` 顯示在頂列 logo 與地圖按鈕中間，靠右兩行（12px、灰色）；原本卡片上方的 `#listLastUpdated` 移除；v45 改回卡片上方（`#listLastUpdated`），位置同活動列表。活動總覽的 `#eventsListLastUpdated` 維持在卡片上方
- 獨立頁（v44）：由伺服器寫進 HTML，只有桌機側欄顯示
- ~~Mobile map mode `#mapLastUpdated`~~：v20 移除（地圖模式詳情面板改版後，這排資訊沒有合適的位置放，整個拿掉了）
- **v27 修正：24 小時制**——Google Sheet 儲存格原始格式是 12 小時制（例如 `2026/7/14 下午 8:33:00`），新增 `to24Hour()` 轉換函式並拿掉秒數；格式跟預期不符就直接回傳原字串，不讓「最後更新」整行消失。這個修正同時緩解了 `.report-link`/`.changelog-link` 因 `white-space: nowrap` 不縮小換行、壓力集中在日期文字上導致提早換行留白的問題，詳見 `CLAUDE.md`
- **v32.1 新增：跨分頁比較**——`js/main.js`（`app.html`）、`js/events-header.js`（`events.html`）都改成同時 fetch 機台分頁（R 欄）跟活動分頁（P 欄）兩個時間戳，各自轉成可比較的 `Date`（`parseUpdateDate()`），取較新的一個顯示。任一格格式不符、或活動分頁 fetch 失敗，都 fallback 回只信任機台分頁 R 欄（跟 v32.1 之前行為一致），不會讓「最後更新」整個消失；`events-header.js` 原本就不 import `main.js`（見「為什麼是獨立頁面」），這裡是各自重複一份同樣的比較邏輯，延續專案既有「各檔案自帶所需常數/邏輯」慣例，詳見 `CLAUDE.md`

### v36 追加：三個 bug fix
- **Mobile 最後更新列被蓋住**：filter-bar 非同步填入後 `#topBar` 變高，但 `--top-bar-height` 停在初次量測值；`scroll.js` 匯出 `updateTopBarHeightExternal()`，`main.js` `loadFromSheet()` 在 `renderFilterBar()` 後補量一次。
- **排序初始順序錯、重整才對**：未確認根因；推測為 Sheet CSV 被瀏覽器快取，CSV fetch 一律 `cache: 'no-store'`。
- **不另開分頁**：活動詳情「相關機台」連結原本桌機（`!isMobileFilterLayout()`）另開分頁，v43.1 起手機、桌機一律同頁跳轉。

### Skeleton 載入占位（v36.1 新增）
- **範圍**：機台首頁列表（`#grid`）、地圖模式桌機側邊欄／手機 bottom sheet 清單（`#locationList`）、活動頁「總覽·拼貼格狀」（`#eventsCollageGrid`）／「總覽·列表」（`#eventsCollageList`）／月曆（`#eventsDayGrid`）。地圖本身（Leaflet 圖磚）不做 skeleton，v43.2 起改用圖釘動畫。
- **標記位置**：直接寫在 `app.html`／`events-app.html` 裡（不是 JS 產生），首次繪製就看得到；真實內容渲染時 `innerHTML` 整段覆蓋，不需要額外的顯示／隱藏狀態。
- **視覺**：`.sk` 灰色圓角色塊（`--fill-gray-8` 底＋白色 shimmer 漸層掃過，1.4s 循環）；`prefers-reduced-motion: reduce` 時停止動畫；每組 skeleton 內含一個 `.sk-sr` 視覺隱藏的「載入中…」文字（`role="status"`）供螢幕閱讀器使用，卡片本身 `aria-hidden`。
- **卡片骨架沿用真實卡片的 class**（`.loc-card-grid`／`.card-top`／`.card-actions`／`.loc-card`／`.collage-card-body`），取得相同 padding／gap，只另外定義色塊尺寸（`.sk-badge`／`.sk-title`／`.sk-sub`／`.sk-tag`／`.sk-link`／`.sk-btn`），讓換成真資料時版面跳動最小。卡片改版時 skeleton 要一併檢查。
- **數量**：機台列表 8 張、地圖清單 5 張、活動拼貼 8 張、活動列表 6 張、月曆 5 週。拼貼格狀欄數在 JS 量測後才知道，skeleton 用 CSS grid 近似（每欄至少 330px、最多 4 欄）。
- **活動頁依網址先顯示對應版型**：`events-app.html` 底部一小段 inline script，讀 `?view=calendar`／`?layout=list` 先切換 skeleton 容器的 `hidden`，避免分享連結先閃一下預設拼貼格 skeleton；資料回來後 `renderAll()`／`setView()` 會接手 hidden 狀態。
- **載入失敗**：機台頁 `loadFromSheet()` 非靜默模式失敗時 `showLoadError()` 顯示「❌ 資料載入失敗」＋「重新載入」按鈕；重試時還原 module 載入當下存好的 skeleton 快照（`GRID_SKELETON_HTML`／`LIST_SKELETON_HTML`）再重抓。活動頁失敗時顯示同樣樣式的錯誤，按鈕直接 `location.reload()`。背景／下拉刷新失敗維持原本的 toast，不清空清單。
- **非 2xx 視為失敗**：機台 `loadFromSheet()`、活動 `loadEvents()` 都加了 `response.ok` 檢查；原本 Sheet 沒公開發布或暫時掛掉時回的 HTML 錯誤頁會被當成「0 筆資料」。
- **活動頁「載入中」vs「載入失敗」**：`events-data.js` 新增 `eventsLoadFailed`（只在 `loadEvents()` 丟出例外時為 true）；`eventsLoaded` 為 false 但沒失敗＝還在載入，`collageEmptyHtml(kind)` 回傳 skeleton 快照，不是「找不到符合篩選條件的活動」也不是錯誤訊息。

### 資料載入加速（v36.1 追加）
- **動機**：實測直連 Google Sheet 公開 CSV 回應時間從 0.3 秒到 8 秒以上都有（含一次 307 轉址），初次載入快慢完全取決於 Google 當下狀況。
- **`api/sheet.js` 快取中繼**：`/api/sheet?tab=machines|events`（白名單分頁，其他值回 400），伺服器端抓 Google Sheet CSV 後回傳，`Cache-Control: s-maxage=30, stale-while-revalidate=3600`（v44 前是 300）——30 秒內直接吃 Vercel CDN 快取；過期後 1 小時內先回舊的、背景更新，很久沒人來時，第一個人可能看到最多約 1 小時前的資料。抓取失敗回 502 且 `no-store`，不快取失敗結果。
- **`fetchSheetCsv(tab, googleUrl)`（`js/shared/utils.js`）**：先打 `/api/sheet`，`res.ok` 且 `content-type` 含 `text/csv` 才採用，否則（失敗、本機 server 沒有 `/api`、回傳 SPA fallback 的 HTML）退回直連 Google（原本的 `cache: 'no-store'` 行為）；中繼掛掉不影響網站。`main.js`／`events-data.js`／`machines-data.js`／`events-header.js` 都改用它。
- **機台頁渲染順序**：`loadFromSheet()` 先只等機台 CSV 就 `renderGrid()`；活動分頁的兩個請求（「最後更新」時間戳、`loadEvents()` 完整活動資料）**v39 第五輪（`67203b1`）起改成列表渲染完才發出**（原本跟機台請求同時發出，會跟機台 CSV 搶頻寬；活動 CSV 約 69 KiB）。活動資料回來後才補上 `loc.eventMatch`（詳情彈窗標題連結點擊當下才讀）、拿掉備註的【不連結活動】標記（要先比對再拿掉）、活動分頁較新時換掉「最後更新」文字（先顯示機台分頁自己的時間）。`?id=` 單一機台分享連結會立刻開詳情彈窗，這個情況仍等活動資料載完。

### 地點數量顯示
- Toolbar：`74 個地點`（數字青色 `#00c2a8`，20px bold；「個地點」文字同為 20px regular）
- 地圖手機版列表區右側

---

## 活動行事曆（`events.html`，v32 新增，v33 起隨機台頁互相連結，v33.1 補作品欄位／分享 OG 圖，v33.3 相關機台卡片列補左右箭頭，v33.4 初始載入效能修正＋搜尋結果分享連結，已上線；v34 拼貼列表卡片整張可點擊）

跟 `app.html` 是完全獨立的頁面（不是同頁的 overlay/modal），透過 header／右下角 FAB 互相導覽。目的是整理「非常駐機台」的實體活動：動漫快閃店、聯名展覽、簽名會、CAFÉ／餐廳聯名、特典活動。資料讀取同一份 Google Sheet 的另一個分頁（見上方「活動行事曆分頁」欄位規格）。

### 為什麼是獨立頁面、獨立一批 JS 檔案
`app.html` 的 `main.js` 頂層會連帶載入 `filters.js`／`sort.js`／`map.js`／`scroll.js`，這些模組的初始化都預期 `app.html` 才有的 DOM（例如 `#filterSheetOverlay`、`#sortSheetOverlay`），直接在 `events.html` 上執行會噴錯、整條 import chain 中斷。因此：
- `events.js` 不 import `main.js`，改成獨立掛載自己的一套渲染邏輯
- 兩邊都要用到的零依賴邏輯（縣市清單、倒數 badge、圖片網址轉換、距離計算）搬到 `utils.js`（見下方「共用工具搬遷」），讓兩邊各自 `import` 不互相牽連
- 「最後更新」時間戳只需要抓一個值，不需要 `main.js` 整份資料協調邏輯，獨立寫成小檔案 `events-header.js`
- 篩選／排序 UI 的渲染／開合／量寬/定位權限/GA 事件邏輯抽成通用元件 `filter-widget.js`／`sort-widget.js`，`filters.js`／`sort.js`（首頁）跟 `events.js`（行事曆頁）各自建立一份實例掛自己的 DOM／callback，不重複刻兩套幾乎一樣的實作

### 共用工具搬遷（`js/utils.js`）
原本定義在 `grid.js`／`main.js` 的以下邏輯搬到零依賴的 `utils.js`，因為 `events.js` 也需要用，行為完全不變：
- `TW_CITY_ORDER`（縣市固定排序清單，原在 `filters.js`）
- `getEndDate()`／`getEndingBadge()`（倒數 badge 判斷，原在 `grid.js`）——`events.js` 的活動 `period` 欄位沿用跟機台 `limited` 一樣的格式，直接複用同一套判斷
- `driveUrlToImage()`（Drive／Cloudinary 網址轉縮圖，原在 `main.js`）
- `haversineKm()`（兩點距離公式，原在 `grid.js`）——行事曆拼貼模式的距離排序取「一組活動裡離使用者最近的那個地點」也需要

**v35.2 新增兩組**（原因不同：這兩組是首頁 `main.js` 跟行事曆頁 `events-header.js`／`events.js`／`grid.js`／`map.js` 之間各自複製，不是首頁 chain 跟 events.js 之間的重複，但一樣是零依賴純邏輯，適合搬進 `utils.js`）：
- `to24Hour()`／`parseUpdateDate()`／`buildLastUpdatedText(machineRaw, eventsRaw)`（原各自在 `main.js`／`events-header.js`）——「最後更新」時間格式轉換、兩欄時間戳比較、組出顯示文字
- `MACHINE_TYPE_BADGE_ICON`／`machineTypeClass(type)`（原各自在 `grid.js`／`main.js`／`map.js`／`events.js`）——抽卡機/相卡機徽章圖示與顏色 class 判斷；圖示常數上補了來源註解（`抽卡機` 對應 Material Symbols `playing_cards`、`相卡機` 對應 `photo_camera`，皆 FILL1）；地圖 marker 專用的 `MARKER_ICON_SVG`（屬性不同的 `L.divIcon` 版本）刻意不共用

**v35.2 再新增**：
- `createLightbox(overlayId, imgId)`（原各自在 `main.js`／`events.js`，回傳 `{ open, close }`）——Lightbox「設定 `img.src`、toggle overlay 的 `show` class」這段核心開關邏輯，兩邊各自呼叫一次拿獨立實例；呼叫端的 GA 事件與綁定方式（機台版 inline onclick＋`window` 掛載／events 版 `addEventListener`）刻意不一起搬，只共用這一小段純 DOM 操作，見下方「圖片放大 Lightbox」章節說明

`grid.js`／`main.js` 改成從 `utils.js` `import` 同一份，`grid.js` 為了不動 `main.js` 既有的 `import { getEndingBadge } from './grid.js'` 語句，額外重新 `export` 一次轉出去。

### 分組：同一檔活動在多地點
資料表仍是「一列＝一個地點」；畫面渲染前用「標題＋期間」把同一檔活動的多個地點合併成一組（group），月曆橫幅／當日活動清單／拼貼卡片／詳情 Modal 都吃 group，不逐列各自畫。分組 key 用 `groupKeyMap`（`g0`、`g1`...）在第一次用到時從**未經篩選**的 `allEvents` 算一次，避免篩選切換時同一組的 key 對不起來，也避免標題含逗號等字元打斷 `data-group-key` 屬性值。這是務實做法，不用改 Google Sheet 結構；如果之後真的出現「兩檔不同活動剛好同標題同期間」的巧合，建議加一欄專用的「活動群組ID」取代字串比對。同一組裡多個地點的 `start`／`end` 理論上應該一致，但合併時仍取涵蓋範圍最大的一份，防呆表單裡地點日期填得不完全一樣的情況。

- **同縣市多場地時，標籤改用場地名（v37 新增）**：多地點活動的地點標籤原本一律用縣市（`city`），同一檔活動在同一縣市有 2 個以上場地時（例如 animate 信義店＋台北店都在台北）會變成兩個重複的「台北」。`locationLabels(group)`（`events.js`）改成：某縣市在這個 group 出現 ≥2 次、且該列有場地欄（E 欄）時，改用場地名當標籤，並把同縣市場地開頭共同的詞去掉、只留差異（「animate 台北店」「animate 信義店」→「台北店」「信義店」，至少保留最後一個詞）；場地欄空白就退回縣市，不會出現空標籤。`uniqueLocationLabels(group)` 負責去重，並回傳分隔符號：全是縣市用「・」，只要有任何標籤是場地名就用「、」。套用位置：拼貼卡片 `collageCardHtml()` 的地點文字、`locCardTopHtml()` 的 city tag、詳情 Modal 的城市頁籤 `cityTabsHtml()`；詳情頁的「場地：」欄仍顯示完整 E 欄，不縮寫。

### 機台⇄活動自動比對（v33，`js/event-match.js`）
不新增 Google Sheet 欄位——靠機台分頁「店名＋期間限定」跟活動分頁「活動標題＋期間限定」兩組既有欄位字串比對。比對邏輯是 `app.html`（`main.js`／`map.js`）跟 `events.html`（`events.js`）共用的獨立檔案 `js/event-match.js`，兩邊頁面各自 `import`，不是各自複製一份——這條規則屬於「單一事實來源」很重要的類型，機台端判斷「這台有沒有活動」、活動端判斷「這個地點有哪些機台」如果各自維護一份、其中一邊改了規則忘記同步，會出現「機台說有活動、活動卻找不到這台機台」的矛盾且不容易發現。

**比對規則（`matchMachineToEventRow()`）**：
1. **正規化**（`normalizeForMatch()`）：`String.normalize('NFKC')`（全形英數字轉半形）＋ 去除空白／括號／標點（全形半形都算），轉小寫。機台「店名＋期間限定」、活動「標題＋期間」都先正規化再比對，避免全半形或標點差異造成比對失敗。
2. 正規化後標題＋期間完全一致的活動地點列，都算候選；候選為 0 → 沒有比對到，回傳 `null`。
3. **候選超過一筆時（同一檔活動在多城市開）依序縮小範圍**，不是同時比對多個條件：
   - 先比縣市（機台 F 欄 vs 活動地點 F 欄）完全一致，篩到剩一筆就採用；
   - 縣市篩不出唯一結果，再比場地（機台 E 欄 vs 活動地點 E 欄）是否有子字串相符（任一邊包含對方都算）；
   - 場地也篩不出唯一結果，改用經緯度算最近距離（`haversineKm()`），取最近的一筆；
   - 三段都篩不出唯一結果，或機台沒有有效經緯度 → 回傳 `null`。**寧可不標活動標籤，不要標錯**，是這套比對邏輯貫穿全程的原則。
4. **手動排除標記**：機台分頁「備註」欄（N 欄）填入 `【不連結活動】` 或半形 `[不連結活動]`（全形/半形括號都吃）的機台，永遠不會被自動比對到任何活動，不管標題/期間多相似；顯示備註文字時用 `stripNoEventLinkTag()` 拿掉這段標記本身，使用者看不到標記文字。

**比對結果用在兩個地方**：
- **`app.html`（機台端）**：機台詳情標題（列表模式 grid modal、地圖詳情面板/側欄，`machineTitleHtml()`）比對到活動時，標題本身變成連去 `events.html?event=<地點id>` 的連結（GA4：`event_title_click`）；列表卡片／地圖 popup 版面窄，刻意不顯示這個連結，避免更擠。
- **`events.html`（活動端）**：活動詳情 Modal 每個城市頁籤底下的「相關機台」區塊（`findRelatedMachines()`／`relatedMachinesHtml()`）反向查詢「這個地點有哪些機台」，點機台卡片到 `/places/<permId>`（地點頁，選到該台；v43.1 以前是 `?id=<permId>`）（GA4：`related_machine_click`）。反查時會把整組 `group.locations` 一起傳給 `matchMachineToEventRow()` 重新消歧一次，不能只憑「同標題同期間」就把整組底下所有機台都算某一地點的相關機台——同一檔活動在多地點開時，不同地點擺的機台不一定一樣。

**兩個跨頁連結都同頁跳轉**（v43.1 起）：機台端標題連結（機台→活動）與活動端相關機台卡片連結（活動→機台）都沒有 `target="_blank"`，可用瀏覽器上一頁退回。

**已知限制**：兩檔不同活動剛好「標題完全一樣、期間也完全一樣」時無法區分（機率低，目前沒有防呆機制，比對規則本身無法判斷這是巧合還是同一檔活動）。

### 「相關機台」卡片列左右箭頭（v33.3 新增）
卡片列（`.related-machines-list`）原本只能靠 trackpad／觸控滑動操作，滑鼠使用者沒有明顯的操作提示。v33.3 加上左右箭頭按鈕：按鈕固定渲染在 DOM 裡，用 `@media (pointer: fine)` 排除觸控裝置（無法區分滑鼠跟 trackpad，trackpad 使用者也會看到按鈕，屬可接受的多餘 UI），並用 JS（`initRelatedMachinesScroll()`）判斷卡片列是否真的溢出（`scrollWidth > clientWidth`）才顯示，捲到底/捲到頭時對應按鈕 disable。新增 GA4 事件 `related_machines_nav_click`（見下方「GA4 事件」）。 v34 起改為毛玻璃圓形按鈕（半透明白底＋`backdrop-filter: blur(4px)`＋髮絲邊框，陰影用 `filter: drop-shadow(...)` 取代 `box-shadow`），icon 換成專案既有的 `chevron_forward_20dp_000000_FILL.svg`（prev 用 CSS `scaleX(-1)` 鏡射同一顆 icon，不另外準備反向 icon），互動邏輯（溢出偵測、disabled 狀態）不變（本句依「7 月曆 events-page-body 間距」chat 重寫）。

### 「相關機台」卡片徽章樣式與 hover 外框（v34 新增）
`.related-machine-item` 的 type-badge 從文字（「抽卡機」／「相卡機」）改成純 icon，比照 `.cluster-popup-item` 的緊湊徽章樣式（4px padding、4px border-radius）；卡片版面從直排（badge 疊名稱上方）改橫排（badge 與名稱並排，8px 間距），padding 改為上下 8px、左右 12px；卡片列（`.related-machines-list`）補上 `align-items: stretch`，同一列卡片高度以最高的為準；hover 外框改用 `inset box-shadow`（往內擴散、疊在既有 border 上），避免被卡片列的橫向捲動裁切上下兩側。

### 初始載入效能修正（v33.4）
v33 把 `initEventsPage()` 改成 `await Promise.all([loadEvents(), loadMachines()])`，`loadMachines()`（`js/machines-data.js`，機台分頁另一份 Google Sheet CSV）原本只給卡片「抽卡機／相卡機」徽章（`machineTypeBadgesHtml()`）跟「相關機台」清單（`relatedMachinesHtml()`）用，卻被綁進同一個 `Promise.all`，導致月曆／總覽的第一次渲染要多等一份完全不影響活動列表本身能不能顯示的 sheet，實測初次可互動時間明顯變慢。v33.4 修正：
- `initEventsPage()` 改成只 `await loadEvents()` 就先跑 `filterWidget.render()`／`renderAll()`，讓畫面立刻可互動
- `loadMachines()` 改成背景載入（`.then()` 而非 `await`），載完後再呼叫一次 `renderAll()` 補上徽章與相關機台清單；機台 Sheet 掛掉時 `.catch(() => [])` 吞掉錯誤，不影響活動資料本身
- 新增模組層級變數 `openModalState` 追蹤目前開著哪個活動詳情 Modal（`group`／城市 tab `idx`／`source`），機台資料晚到時如果 Modal 已經開著（例如剛好透過 `?event=` 分享連結落地就直接開了 Modal），額外補畫一次目前這個 location tab 的內容，讓「相關機台」不會因為晚到而永遠空白；Modal 關閉時清空這個變數

### 月曆渲染效能修正（v34 修正）
開發「有抽卡 / 相卡機」快速篩選時發現，月曆檢視下點擊這顆篩選反應明顯變慢；排查後確認是純前端計算量問題（跟本機開發伺服器或正式環境無關，部署上線後行為一樣）：月曆每一週的橫幅排列與每個日期格內容各自獨立重新計算一次篩選結果，一個月下來篩選邏輯被重複執行約 40～50 次，機台篩選啟用時每次重算還要對每個活動各自比對相關機台，成本被再放大一輪。修正為整個月曆只計算一次篩選結果，各週橫幅與日期格共用同一份計算結果，不再各自重算。

### 月曆檢視
- 月份格線 + 每天一格；有活動的日期以「橫幅」（`.events-bar`，淡色底 + 左側色條，色碼對應分類）顯示，同一格內超過可視高度的活動收進「+N 更多」
- 點日期格內橫幅、或「+N 更多」開啟的當日活動清單（drawer）裡的卡片 → 開啟該活動詳情 Modal；月曆上對應橫幅同步套用 `selected` 樣式
- 桌機／手機的「當日活動」清單是 **non-modal** drawer（v38.1）：桌機往左推、月曆本身仍可互動不鎖背景捲動；手機貼底 sheet 才鎖 body 捲動。點清單卡片開詳情 Modal 後 drawer **不會**自動關閉（同一天常有多場活動，看完一場很可能想接著看下一場）
- 資料從 2026/05 才開始建置，`MIN_MONTH` 鎖住最早可翻到的月份，避免翻到更早的空月曆讓人以為系統壞了；預設仍開啟「當月」，不是鎖死顯示 2026/05
- 滑鼠移到有活動的日期格子時，該天整欄（從日期數字到當週橫幅區底部）浮現藍色外框，對應出這天涵蓋哪些橫幅；僅在滑鼠裝置生效，觸控裝置沒有這個 hover 手勢
- **月曆卡片高度修正（v32.1）**：月曆容器改成依實際內容高度顯示（`flex:1` → `flex:0 1 auto`），內容不夠多時（例如篩選出 0 筆活動）卡片會收到跟內容一樣高，不會再把最後一週撐出一大段跟其他週不成比例的空白；內容真的超過可視高度時仍照舊在框內捲動，行為不變。技術細節見 `CLAUDE.md`「月曆卡片高度：flex:1 → flex:0 1 auto」
- **星期列與日期格間距修正（v34，本節依「7 月曆 events-page-body 間距」chat 重寫）**：`.events-page-body` 殘留的 `padding-top: 8px` 移除，避免跟月曆格線自己的 `padding-top` 疊加成多餘的 8px 空隙——月曆／拼貼格狀／拼貼列表三個真正的捲動子容器都已經各自帶了自己的 8px `padding-top`，`.events-page-body` 不該再重複補一次
- **週次日期數字列捲動時改為 sticky 固定（v35.2）**：某一週活動較多、展開「全部顯示」後 `.events-day-grid` 內部會捲動，日期數字列（`.events-week-daynums`）原本只是該週最上面一列，捲動後會跟著捲走，只剩外層固定的星期列（一二三四五六日）看得到，看不出目前捲到的是幾號；改成 `position: sticky; top: 0`，讓每週的日期數字列在該週往下捲動時黏在 `.events-day-grid` 頂端，捲到下一週再自然換成下一週的日期列
- **`.events-day-grid`／`.events-weekday-row` 左右留白依斷點套用 16px／20px（v35.2 追加）**：≤991px 16px、>991px 20px，對齊 `.events-page-body`／`.filter-bar` 既有的「桌機 20、手機 16」慣例。**注意**：`.events-day-grid` 本身是有背景色／圓角的白底卡片，不是單純捲動容器，改左右留白不能只靠 padding（padding 畫在背景框內側，只會讓內容往內縮、背景範圍不變，視覺上等於沒留白）——要用直接的負 `margin-left`／`margin-right: -4px`（僅 ≤991px）才會讓背景卡片本身的邊界跟著內縮；`.events-weekday-row` 則單純用 `margin: 0px 16px`（≤991px）／原本的 20px（>991px）控制
- **日期 hover 外匡上邊框被 sticky 日期數字列蓋住的 z-index 修正（v35.2，後續發現不夠、再補二次修法）**：`.events-week-daynums`（上一點的 sticky 日期數字列）設了 `z-index: 2`，蓋過了同一格內原本沒設 z-index 的 hover 外匡（`.events-week-hover-col`，用 `box-shadow` 畫出的四邊外框），導致 hover 時只看得到左右下三邊、上邊被日期數字列背景擋住；第一輪修法是 `.events-week-hover-col` 補上 `z-index: 3`，蓋過 `.events-week-daynums` 的 `z-index: 2`。**實測後發現這樣還不夠**：`.events-week-daynums` 同時是 `position: sticky` 元素，瀏覽器對 sticky 元素自己的合成層不一定完全照 z-index 排序繪製，上邊框那一段還是會被蓋住。二次修法改成不靠 z-index 硬蓋，在 `.events-day-num-cell` 自己身上（daynums 這個 sticky 元素的內部子元素，跟它同一個合成層）另外補畫上／左／右三邊：新增 `.events-day-num-cell.col-hover { box-shadow: inset 0 1.5px 0 0 var(--fill-blue), inset 1.5px 0 0 0 var(--fill-blue), inset -1.5px 0 0 0 var(--fill-blue); }`，`js/events.js` 的 `onDayCellHoverEnter()`/`onDayCellHoverLeave()` 同步加／拿掉這個 class，跟 hover-col 原本提供的左右下三邊疊在一起（左右邊重複疊一次同色線，不影響視覺）湊出完整四邊外框
- **橫幅排序改成「剩餘天數優先」（v35.2，行動導向）**：`.events-bar` 原本排序是「開始日早的優先、同開始日跨天數長的優先」（純粹為了打包效率、列數最少），改成「距離結束剩餘天數少的（快結束的）優先排最前面」，提醒使用者「這個快沒了要趕快去」；剩餘天數相同才退回原本的橫向排列規則。代價是同一週有時會比之前多用到一兩列（打包效率變差），是刻意接受的取捨，詳見 `CLAUDE.md`「月曆橫幅排列演算法」
- **`.events-bar` 左邊統一 12px 內縮（v35.2 追加）**：原本只有從週一（第 1 欄）開始的橫幅左邊有 12px 內縮（靠 `.events-week-bars` 的 `padding-left:12px`），對齊上面日期數字的 12px padding；第 2～7 欄開始的橫幅左邊界就是 grid 內部分隔線本身，會直接貼齊那條直向格線，沒有內縮。改成 `.events-week-bars` 拿掉 `padding-left`（改為 0）、`.events-bar` 統一補上 `margin-left: 12px`，不管從第幾欄開始都有一致的 12px 內縮。副作用：同一列裡兩個相鄰橫幅之間的間距會從單純的 8px grid gap 變成 8px+12px=20px，是刻意接受的取捨

### 總覽（拼貼）檢視（v33 新增，對外顯示文字為「總覽」）
- 卡片式、依圖片拼貼排版，不受月份侷限，一次看到全部符合篩選條件的活動；已結束／尚未結束的活動分兩組各自排序（分組本身固定不受排序影響）
- 內部另有「格狀／列表」次要切換（v34 新增，兩顆各自獨立的圖示按鈕，不是循環按鈕、也不是分段控制項）：格狀是預設的瀑布流拼貼卡片，列表是單欄、無縮圖的精簡卡片，沿用首頁列表卡片同一套整張卡片可點擊展開詳情的互動（v34 新增，原本只有「詳情」按鈕可以點）
- 排序（結束日／距離）只在總覽檢視有意義，月曆檢視按日期排列沒有「排序方式」這個概念；排序 UI 掛在跟篩選 pill 同一排的 `#eventsFilterBar`，切到月曆時隱藏
- **排序按鈕視覺改版（v35.2）**：桌機樣式從純文字＋chevron 改成跟篩選 pill 一致的白底圓角膠囊；991px 以下進一步收成純 icon 按鈕（文字 label 隱藏，換成排序 icon），下拉/bottom sheet 開合行為不變；機台首頁跟事件頁共用同一顆 `sort-widget.js` 元件，兩邊同步套用
- 距離排序取「一組活動裡離使用者最近的那個地點」，只提供「近到遠」，不提供「遠到近」（實用性低，先不做）
- **拼貼格狀卡片 min-width（v35.2）**：`.collage-card` 新增 `min-width: 330px`（原本沒有 min-width，寬度單純由欄位動態分配）；曾經先試過 614px，上線一測發現欄數邏輯沒跟著調整、卡片被撐爆容器造成破版，跟 Gill 確認後改成 330px。連帶把 `js/events.js` 的 `collageColumnCount()` 從純靠螢幕寬度分固定斷點（420/720/1100px）給 1～4 欄，改成量測 `#eventsCollageGrid` 實際寬度、用「能塞下幾個卡片 min-width 欄」動態反推欄數，避免欄數跟卡片最小寬度對不上時再度破版；events 頁「總覽·列表」的 `.collage-list-grid` min-width 同步從 300px 改成 330px（見上方「列表模式（Grid View）」）
- **fix：`.events-collage-grid` 可以左右滑動（v35.2 追加）**：`.events-collage-grid` 只設了 `overflow-y: auto`，沒有明確設 `overflow-x`——CSS 規格規定一軸是 `auto`／`scroll`、另一軸沒明確指定（預設 `visible`）時，瀏覽器會把那一軸隱性當成 `auto` 處理，不是 `visible`，跟專案裡 `.filter-panel` 之前踩過的同一個坑（見「列表 view-btn icon bug 與其他細部樣式調整」章節）。配合 `.collage-grid-col` 用 `flex:1 1 0` 分欄、卡片本身又有 `min-width:330px`，欄數計算（`collageColumnCount()`）在 resize debounce（150ms）還沒跑完、或量測時機跟實際 render 有落差時，欄位會短暫跟卡片最小寬度對不上，這個隱性 `auto` 就會冒出橫向捲軸、可以左右滑動。修法：`.events-collage-grid` 明確補上 `overflow-x: hidden`，不管欄位計算有沒有完全跟上，都只會裁切、不會出現橫向滑動
- **「總覽·列表」左右留白與上方間距改用獨立斷點控制（v35.2）**：左右留白原本直接繼承外層 `.events-page-body` 固定 20px（不分斷點），改成 `.collage-list-wrap` 自己用「負 margin（`margin: 0 -20px`）抵銷外層固定 20px、再依斷點補回 `padding-left`／`padding-right`」的方式控制：桌機（>991px）20px、手機（≤991px）16px，跟機台首頁 `.toolbar`／`.filter-bar`／`#gridView` 同一套「桌機 20、手機 16」的慣例對齊；不影響「總覽·拼貼格狀」（本來就左右貼邊不需要 padding）跟月曆檢視。上方間距原本 `.collage-list-wrap` 跟 `.collage-list-grid` 各自都有 `padding-top: 8px`，桌機疊加成 16px；改成只由 `.collage-list-grid` 一處控制（桌機 8px、手機 0px），斷點從原本的 720px 改成 991px；`.collage-list-wrap` 另一條跟 fixed top bar 高度補償相關的 `padding-top`（≤991px，功能性）維持不動。連帶把 `.events-collage-grid`（總覽·拼貼格狀）在 ≤991px 的 `padding-top` 從 `var(--events-top-bar-height, 8px)`（top bar 高度量到後就沒有額外視覺間距）改成 `calc(8px + var(--events-top-bar-height, 0px))`，補償高度之上固定再加 8px，跟 `.collage-list-wrap` 邏輯一致；>991px 桌機沿用原本固定的 8px 不變

### 篩選 / 搜尋
> v45 起類型、作品、縣市合成一顆「篩選」面板，搜尋也比對類型，見上方「v45」；今日活動、抽卡 / 相卡機維持獨立按鈕。
- 三個維度：類型（固定為 `EVENT_CATEGORIES` 的 5 個分類標籤）、作品（原稱「IP」，v33.2 起顯示文字改為「作品」，`key` 沿用 `ip`、GA `filter_type` 等既有分析參數值不變，動態去重，排序邏輯跟首頁一致）、縣市（固定 `TW_CITY_ORDER`）；跟首頁共用同一套 `filter-widget.js`，UI 與 GA 事件命名前綴改成 `events_filter`
- 選取語意跟首頁一致：未選＝顯示全部，選了才篩成只顯示那幾種（曾經是「預設全選、取消代表不顯示」，是一次特意調整過的行為變更）
- 縣市篩選比對的是「地點」的縣市，不是整組活動——同一檔活動在多城市開時，只要有任一地點落在篩選縣市內就會顯示
- 搜尋框（v37）元件沿用 `app.html` 的 `.search-box`，比對欄位：活動標題／IP／縣市／場地

### 快速篩選 pill：今日活動／有抽卡 / 相卡機（v34 新增）
篩選列（跟類型／作品／縣市 pill 同一排）新增兩顆快速篩選按鈕：
- **今日活動**：只顯示 `start <= 今天 <= end` 的活動（篩掉還沒開始／已結束的）；只做「今天有的活動」這一種時間篩選，因為活動列表本來就已依時間排序在最前面，做「進行中／未開始」這種篩選沒有實質意義
- **有抽卡 / 相卡機**：只顯示能透過機台⇄活動自動比對（`findRelatedMachines()`，見上方「機台⇄活動自動比對」）找到至少一台相關機台的活動

視覺沿用既有的 `.filter-pill` 樣式（跟類型／作品／縣市三顆篩選 pill 共用），不是 checkbox；點擊 toggle active／再點取消，active 時顯示跟 `filter-widget.js` 同一套清除（✕）圖示。DOM 上跟類型／作品／縣市 pill 同樣放在可橫向捲動的容器內，手機（≤991px）會跟著一起左右滑動。**v35.2 起**這兩顆按鈕拿掉了外層原本的 `.quick-filter-group` wrapper，改成 `.filter-scroll` 的兩個獨立子元素（`js/events.js` 的 `positionQuickFilterGroup()` 改成分別搬移），能吃到 `.filter-scroll` 統一的 `gap:12px`，跟其他 pill 間距完全一致（拿掉 wrapper 前這兩顆之間只有 HTML 換行留白撐出的間距，不是正式的 12px）。

**檢視範圍差異**：總覽（拼貼）檢視顯示全部六顆控制項（類型／作品／縣市／今日活動／有抽卡相卡機／排序）；月曆檢視只顯示四顆（類型／作品／縣市／有抽卡相卡機），「今日活動」與「排序」都隱藏——月曆本身就是照日期瀏覽，「今日活動」篩選在這個檢視下語意重複。「今日活動」的選取狀態在月曆檢視隱藏時不會被清空，篩選條件本身也在月曆檢視下暫時不生效，切回總覽會恢復原本的選取跟篩選效果。

GA4 新增 `events_quick_filter_toggle`，見下方「GA4 事件（活動行事曆專屬）」。

### 活動多作品／IP 支援（v34 新增）
單一活動（一個地點）過去只能填一個作品／IP，但實際上快閃聯名活動常常同時掛 2～10+ 個 IP。這次改動讓 Sheet J 欄可以填多個、網站各處都吃得到完整清單：

- **資料層**：`js/events-data.js` 的 `loadEvents()` 把 J 欄原始字串用頓號「、」拆成 `characters` 陣列（trim 後過濾空字串）；`character`（單數，取 `characters[0]`）保留下來給還沒逐一改用陣列的舊程式碼相容用。沒填、或只有一個作品的舊資料，`characters` 分別是空陣列 `[]`／長度 1 的陣列，完全相容不用搬移既有資料。
- **搜尋／篩選**（`visibleEvents()`）：關鍵字比對與 IP 篩選都改成看 `ev.characters` 整個陣列（`.some()`），不再只看第一個值；篩選是「選中的 IP 清單裡，只要命中陣列中任一個就算」的 OR 邏輯，跟一般多選篩選的直覺一致。篩選選項來源 `ipOptions()` 也改成先攤平（`flatMap`）所有活動的 `characters` 再去重排序。
- **活動詳情 Modal**（`characterChipsHtml()`，見上方「活動詳情 Modal」）：維持跟原本單一作品一樣的「文字＋底線連結」呈現，不做成 pill／色塊（Modal 是完整資訊頁，滿版 pill 反而顯得擁擠）。4 個以內全部攤開、用「、」連接；超過 4 個則收合超出的部分，補一個「+N 個作品」按鈕可展開/收合——**收合時不顯示任何省略符號（刻意不用「...」）**，展開後才補上「、」分隔，這個分隔符號本身也是可切換顯示/隱藏的元素。每個作品名稱各自可點擊，點哪個就用 `filterEventsByCharacter()` 篩出同作品的所有活動（機制沿用既有的「作品標籤點擊快速篩選」，見上方章節）。新增 GA4 事件 `character_chips_toggle`（展開/收合這個動作本身，見下方「GA4 事件」），跟點擊作品名稱本身觸發的 `character_tag_click` 是兩個不同事件。
- **拼貼卡片**（`eventListCardHtml()`／`characterTagsForCard()`）：卡片是列表預覽性質，固定只顯示 1 個代表作品 tag，其餘數量合併顯示成同一個 pill 裡淡化的「+N」文字（例如「美少女戰士 +4」），不是另外開一個 pill 或獨立文字——理由是同一個 grid 裡卡片高度要盡量一致，展開全部作品會讓卡片高度落差很大破壞版面對齊。多地點活動先把所有地點的 `characters` 攤平去重（依 Sheet 填寫順序，第一次出現的排前面）；若使用者當下有套用作品／IP 篩選，優先把「命中篩選的那個作品」排到代表位置，讓卡片一眼就能對上「為什麼會出現在篩選結果裡」，不用點進 Modal 確認。
- **討論過程中的設計調整**：Modal 內作品呈現最初考慮做成 pill chip，後來依 Gill 指示改回文字連結（維持跟其他欄位一致的視覺語言，避免 Modal 出現一排色塊）；卡片摘要則相反方向，從「顯示 2 個 pill + 文字 +N」收斂成「1 個 pill + 合併在同個 pill 裡的 +N」，理由是卡片本來就是摘要性質的預覽，不需要跟 Modal 一樣力求資訊完整；Modal 收合狀態原本用「...」表示還有更多，後續確認改成不顯示任何符號。

### 搜尋結果分享連結（v33.4 新增，比照機台首頁）
比照 `app.html`／`js/main.js` 的 `syncSearchUrl()`，讓網址列本身就是「目前搜尋結果」的分享連結：
- 新增 `eventsSyncSearchUrl()`：搜尋框輸入（`setEventsSearchKeyword()`）或篩選 pill（類型／作品／縣市，`filterWidget` 的 `onChange`）變動時呼叫，用 `history.replaceState`（不新增瀏覽紀錄）把 `?q=關鍵字&category=..&ip=..&city=..&view=calendar` 寫回網址列；`view` 只有在月曆檢視才寫（總覽是預設值，同首頁地圖／列表的處理方式），純粹切換總覽／月曆本身不會觸發同步——只有連帶搜尋/篩選變動時才會把當時的檢視模式一起寫進去
- `initEventsPage()` 的 `?event=` 分享連結解析新增 else 分支：沒有 `?event=` 就改偵測 `?q=`／`category`／`ip`／`city`／`view=calendar` 這些參數，比照機台 `?q=` 搜尋結果還原邏輯照樣還原關鍵字、篩選 pill 選中狀態、切到月曆檢視，並送出 `events_search_url_restored` GA4 事件（見下方「GA4 事件」）
- 兩種分享連結互斥：`?event=` 單一活動分享連結優先判斷，沒有才輪到 `?q=` 搜尋結果分享連結
- **v35 追加：總覽拼貼格／列表版面、月曆 day-events-panel 這兩種原本沒有分享機制的畫面狀態，也補上網址同步**：
  - 總覽切到「列表」版面時網址帶 `&layout=list`（拼貼格是預設值不用標記）；月曆點日期展開 day-events-panel 時網址帶 `&day=YYYY-MM-DD`，收起面板後這個參數會自動從網址移除
  - 總覽／月曆分頁籤、拼貼格狀／列表切換鈕點擊時，除了切換畫面也會直接同步一次網址（不用等使用者搜尋/篩選），跟機台首頁 v35 的 grid/map 按鈕同步是對稱的修正
  - 帶著 `layout=list` 或 `day=` 開啟的網址，會依序還原版面／月份／day-events-panel 開啟狀態

### 活動詳情 Modal
> v44 起只有月曆（與 `?event=` 連結）會開這個彈窗；總覽的卡片直接進活動頁 `/events/<永久ID>`。
- 視覺沿用機台詳情彈窗（`.grid-modal-overlay`／`.grid-modal-box`／`.popup-*`），id 換一組（`#eventDetailOverlay`）避免撞名，`events.js` 沒有載入 `main.js`，是獨立一份
- 已結束的活動顯示「已結束」badge（沿用倒數 badge 外形只換顏色），優先於倒數 badge；否則依 `getEndingBadge()` 判斷顯示倒數
- 同一組涵蓋不只一個地點時顯示城市頁籤，切換頁籤只換內容區塊，不整份重繪 Modal——只有場地／地址／營業時間／更多資訊／Google Maps 連結這幾項因地點而異才分開，標題／圖片／分類／期間合併只畫一份（**v34 修正**：地址欄位改成防禦性拼接，`loc.addr` 已包含 `loc.city` 開頭時不再重複補一次縣市，修掉「臺北市臺北市中正區...」這類重複顯示）
- 「更多資訊」對應表單 L 欄，固定顯示「查看 →」文字連結
- 圖片：K 欄可逗號分隔多張，統一轉成陣列供縮圖（只取第一張）與詳情輪播共用
- **作品（IP，J 欄，v33.1 新增顯示）**：有填才顯示「作品：xxx」，放在場地資訊之前；欄位本身沿用既有的 `character`，先前只用在拼貼卡片/篩選/搜尋，詳情 Modal 一直沒有顯示，v33.1 補上；**v33.4 新增**：這行文字改成可點擊按鈕（比照機台版 `.popup-character-link`），點擊後關掉 Modal、把作品名稱帶入搜尋框篩出同作品所有活動，刻意不強制切換月曆／總覽檢視，點擊當下在哪個檢視就留在哪個檢視。GA4：`character_tag_click`（沿用機台版事件名稱，`event_id` 取代 `machine_id`）
- **圖片放大 Lightbox（v33.1 新增）**：單張圖／輪播圖的 `<img>` 都補上 `data-lightbox` 屬性（輪播切換時同步更新），點擊開啟共用的 `.lightbox`（`style.css` 跟機台版共用同一份樣式與 z-index 99999，蓋過詳情 Modal 的 9999），點背景或按 Escape 關閉；跟機台版的差異只在綁定方式——機台走 inline `onclick` + `window.closeLightbox` 掛載，這裡沒有這套 window 掛載慣例，改用跟 `events.js` 其他 overlay 一致的 `addEventListener`，行為結果相同；新增 `events_lightbox_open` GA 事件（`event_id`／`device`，對應機台版的 `lightbox_open`）。**v35.2 起核心開關邏輯（設定 `img.src`、toggle `show` class）搬進 `utils.js` 的 `createLightbox()` 共用，兩邊各自呼叫拿獨立實例；上述綁定方式的差異完全不受影響，刻意維持不同**
- **badge 列 class 對齊機台版（v35.2 修正）**：Modal 頂部 badge 列原本用獨立的 `events-detail-badge-row` class，但 `events.css` 沒有對應規則（純瀏覽器預設 `<div>`，沒有 padding／flex／margin），跟機台詳情面板（沿用共用的 `.modal-badge-row.detail-badge-row`）視覺不一致、上下沒有留白；改成沿用同一組共用 class 對齊留白
- **「+N 個作品」展開鈕字型修正（v35.2）**：`.character-chips-toggle`（`<button>`）漏補 `font-family: 'Noto Sans TC', sans-serif;`——`<button>` 元素不會自動繼承 `body` 設的字型，這顆之前吃到瀏覽器預設系統字型，跟其他按鈕不一致，這次補上

### 分享連結永久ID機制（活動版，v33.2 新增）
- 比照機台「分享連結永久ID機制」（見上方機台章節），活動分頁新增 O 欄「永久ID」，格式與產生方式相同（`permanent-id.gs` 的 `SHEET_CONFIGS` 已擴充支援機台／活動兩個分頁各自的欄位設定），一旦產生絕對不能手動修改或在該列刪除後重複使用
- 問題根源跟機台一致：`?event=` 原本直接帶地點 A 欄流水號，A 欄同時是管理者排序/整理用的欄位，活動下架被刪除、之後新增資料剛好填到同一個編號時，舊分享連結會沒有任何警告地顯示成另一個活動地點的內容
- **`events.html` 載入時解析 `?event=` 的三段式判斷**（完全比照機台 `?id=` 的解析邏輯）：
  1. `permId` 精準比對成功 → 正常開啟對應活動詳情＋城市頁籤，送 `events_share_link_opened`
  2. 精準比對失敗、退回比對到 A 欄流水號有找到列（舊格式連結，機台可能還在但無法確認是不是原本那個地點）→ 刻意不開啟任何內容，安靜地正常顯示行事曆頁，送 `events_share_link_legacy_fallback`
  3. 兩者都找不到 → 顯示「這個活動的資訊已經下架囉」toast，送 `events_share_link_target_missing`
- GA 的 `event_id` 參數維持使用 A 欄流水號（不是永久ID），跟其他 `events_*` 事件的 `event_id` 格式保持一致，方便在 GA4 後台串同一組活動的完整互動路徑

### 分享（`shareEvent()`）
> v44 起分享的是活動頁網址 `/events/<永久ID>`；`/api/event-share` 只留給以前分享出去的連結。
- 產生 `?event=<地點永久ID>` 網址（**v33.2 起改用 O 欄永久ID，取代 A 欄流水號**；多地點時固定帶第一個地點），載入時讀取這個參數還原畫面的邏輯見上方「分享連結永久ID機制（活動版）」
- 手機 `navigator.share()`、桌機複製網址 + toast，跟機台分享互動一致
- **v33.1 新增：網址改走 `/api/event-share?id=xxx`**，讓分享連結有動態 OG 分享圖，見下方「分享連結 OG Meta（活動版）」；**v33.2 起這個 `id` 是永久ID**

### 分享連結 OG Meta（活動版，v33.1 新增，v33.2 改用永久ID，v35 大改，`api/event-share.js`／`api/events.js`）
- 是機台「分享連結 OG Meta」（`api/share.js`）的活動版對照組，同樣是因為社群平台爬蟲不執行 JS、只讀 `<head>` 裡寫死的 `og:title`/`og:image`
- **v33.2 起依 `?id=`（地點永久ID）**到活動分頁 CSV 找對應列，**不像機台 `api/share.js` 那樣保留 A 欄 fallback**——只認永久ID，比對不到就直接 fallback 回預設圖，不嘗試比對 A 欄
- **v35 起圖片改依「分享按鈕從哪裡點開」分四種**：N 欄可用「,」或「、」分四張圖，依序對應總覽·拼貼格卡片／總覽·列表卡片／月曆 events-bar／月曆 day-events-panel 的 events-card；一定要湊滿四張才分別套用，沒湊滿一律退回該情境的預設圖：總覽·拼貼格與根目錄找不到列時的最終 fallback 都是 `event-og.png`（2400×1260，OG 標籤宣告 1200×630），另外新增 `events-list-og.png`（總覽·列表）／`events-calendar-og.png`（月曆）／`events-day-og.png`（day-events-panel）三張預設圖
- 標題／描述固定為行事曆頁專屬文案，不依活動動態換（跟機台版一致，只有圖片會變）
- 導回目標：比對到永久ID、或抓表失敗（保守當作可能有效）都導去 `/events?event=<永久ID>`（v37.1 起；v35～v37 是 `/events.html?event=<永久ID>`），並依分享入口額外帶上背景版面參數（`list`→`&layout=list`、`bar`／`card`→`&view=calendar`，`grid` 不用額外參數），對方點開後看到的背景版面會跟分享者當初一致；確定找不到、或根本沒帶 id，導回 `/events.html`（不帶參數）
- 真人訪客一樣被 JS `location.replace()` 導回正常網站，不用 `<meta http-equiv="refresh">`

### 活動頁網址（v37.1 起去掉 `.html`）
- 對外網址是 `/events`（首頁維持 `/`）。`vercel.json`：rewrite `/events → /api/events`；redirect `/events.html → /events`（`permanent: true`，Vercel 轉址會保留 query string，舊的 `/events.html?event=…`、`?q=…` 分享連結仍可用）。
- 站內連結一律用 root-absolute 的 `/events`：`app.html` 的 FAB（`#eventsLink`）、`event-match.js` 的 `eventUrl()`（`/events?event=<永久ID>`）、`api/event-share.js` 的導回目標、`api/events.js` 的 `og:url`。
- 殼層檔案不對外：`/app.html → /`、`/events-app.html → /events` 也是 301 轉址（兩支 API 用 `fs` 讀檔，不受影響）。
- 實體檔案仍是 `events-app.html`、serverless function 仍是 `api/events.js`，檔名沒變（原因見下一節 v35 的路由優先權說明）。

### 活動搜尋結果分享連結預覽圖（v35 新增，`api/events.js`）
- **根因**：`events.html` 過去是靜態檔案，`/events.html?q=...` 這種「搜尋結果」分享連結完全沒有走過 `/api/event-share`，社群平台爬蟲抓到的一直是完全沒有 `og:image` 的空殼，跟機台端 v30.9 修過的問題是同一個 Vercel 路由根因（同路徑靜態檔案優先於 rewrite）
- **修法比照機台 `app.html`／`api/index.js`**：SPA 殼層改名為 `events-app.html`（原 `events.html` 刪除），`vercel.json` 新增 `/events.html → /api/events` 的 rewrite，新增的 `api/events.js` 回傳真正的 `events-app.html` 內容、動態把 OG 標籤塞進 `<head>`，真人訪客看到的內容與 `js/events.js` 讀取 URL 參數的邏輯完全不受影響
- 沒有 `?event=`（一般訪客／搜尋結果／純切換版面）時，依目前是哪種「純預設狀態」決定用哪張預設圖，優先權：`day=` > `view=calendar` > `layout=list` > 其餘情況（總覽·拼貼格）

### FAB（首頁 ⇄ 行事曆頁互通，v32 改版，v33.2 調整地圖模式顯示範圍，v34 調整 icon／背景／hover 展開方式）
- 兩邊各自放一顆 `.events-link`／`.gacha-map-link`（共用 `events.css` 的 `.events-link` class），手機／桌機統一是畫面右下角常駐 FAB，桌機 hover 展開成膠囊、顯示文字
- **v34（app→events 方向）**：icon 換成 Material Symbols `calendar_today` FILL1；背景改為 `linear-gradient(180deg, rgba(0, 102, 255, 0.4) 0%, #0066FF 100%)` + `backdrop-filter: blur(4px)`（含 hover 狀態）；hover 展開寬度改為由 icon + 文字內容撐開（`width: auto; padding: 16px`，取代原本的固定寬度），`.events-label` 的 `max-width` 放寬為 `156px`（避免裁切文字，同時保留可過渡動畫的固定數值，`max-width` 轉場不能用 `none`）。events→app 方向的 `.events-link`（gacha 機台圖示）未變動
- **v32 修正**：FAB 原本放在 `#topBar`／`#eventsTopBar`（滑動隱藏用的 wrapper）裡面，手機版該 wrapper 的滑動隱藏動畫用 `will-change: transform`；`will-change: transform` 效果等同真的套用 transform，會替內部 `position: fixed` 的子孫元素建立新的 containing block，導致 FAB 沒有真的貼在視窗右下角，而是貼在 `#topBar` 這個祖先元素的右下角，並隨 `#topBar` 的 `translateY` 隱藏/顯示動畫一起飄走。修法：把 FAB 移出 `#topBar`／`#eventsTopBar`，變成 `body` 的直接子元素，恢復單純的「相對視窗 `position: fixed`」
- **`app.html` 地圖模式下的顯示規則（v33.2 調整為斷點區分，原本是不分裝置一律 `display:none`）**：
  - `max-width: 991px`（手機／平板，跟全站篩選/地圖版面同一個斷點；v33.4 前為 768px，v35.2 起再從 900px 改為 991px）：地圖模式隱藏 FAB——這個斷點下側邊欄變成貼底 fixed 全寬 bottom sheet，容易跟 FAB 互相卡住，且地圖模式本身已有明確的返回列表視圖入口（view-toggle），不缺這顆固定入口
  - `min-width: 992px`（桌機；v33.4 前為 769px，v35.2 起再從 901px 改為 992px）：地圖模式**保留顯示** FAB——桌機側邊欄是常駐在左側的 400px 面板，不會跟右下角的 FAB 互相遮擋；額外把 `.events-link` 的 `z-index` 從平常的 500 拉高到 `1100`，避免跟同樣疊在右下角、Leaflet 預設 `z-index: 1000` 的 attribution 控制項互相蓋住
  - `events.html` 沒有地圖／列表模式的差異，這條規則對它不生效

### 卡片／徽章細部樣式調整（v34）
- `.loc-card:hover`／`.loc-card-grid:hover`（機台卡片，地圖側欄清單／格狀列表共用）box-shadow 統一為 `0 8px 24px var(--fill-blue-16)`（原本 `.loc-card:hover` 用另一組寫死的顏色值，現在跟 `.loc-card-grid:hover` 一致）
- `.cluster-popup-item .type-badge`（地圖聚合點彈出的機台清單裡的類型徽章）：icon 尺寸 14px→16px、padding 2px→4px，並新增獨立 `border-radius: 4px`（跟基礎 `.type-badge` 的 8px radius 分開設定）
- `.collage-card-media`（events.html 拼貼卡片圖片）圓角邏輯中途改過兩次，最終定案：第二排以後（`.collage-grid-col .collage-card:not(:first-child)`）四角全部 8px；第一排維持跟卡片頂部貼齊的直角，只有第一排最左欄左上角、最右欄右上角補上外側 8px 圓角，呼應整片拼貼牆最外側的圓角觀感（依賴既有 `overflow: hidden` 裁切內部 `<img>`）
- 修正 `js/events.js` 的 `machineTypeBadgesHtml()` 缺少 icon 的 bug：比照 `js/grid.js`／`js/map.js`／`js/main.js` 補上抽卡機／相卡機 icon SVG，讓 `events.html` 拼貼卡片上的機台類型徽章跟其他頁面一致（有 icon）
- `.card-badge-group`（events.html 拼貼卡片的徽章列，類型／多地點／機台類型徽章）新增 `flex-wrap: wrap`：一排放不下時自動換到第二排

### Day events panel／月曆導航／events-card 視覺細修（v34）
- `.events-nav-group`（月曆上/下個月按鈕）補上 hover 效果：灰底圓形＋icon 變藍，比照 `.day-events-close`/`.grid-modal-close` 等既有 icon button
- `events-month-label` 顯示格式從「2026年9月」改成補零的「yyyy/mm」（例：`2026/09`）
- `.events-card`（當日活動 drawer 卡片列表）補齊跟 `.loc-card-grid` 一致的 hover 效果（原本只設 `border-color`、沒設 `border-style`，實際上沒有任何視覺變化）
- `.day-events-body` 左右 padding 從 16px 改成 20px；手機版（≤720px，v35.2 起併入 ≤991px）上方 padding 另外改成 8px；**v35.2 再追加**：≤991px 這個斷點下左右 padding 再從 12px 調整為 16px（`padding: 8px 16px 24px 16px`），跟桌機版（>991px，`padding: 8px 12px 24px 12px`，左右 12px）刻意不同值
- `.events-toolbar`（月曆導航）被迫換行到 `.filter-bar` 下一行的斷點原本是 959px、`.events-filter-row` 本身允許換行的斷點（`flex-wrap: wrap`）是 900px，中間 900～959px 這段區間 `.events-toolbar` 仍維持跟 `.filter-bar` 同一行；**v35.2 起**兩個斷點一起併入 991px（不再是兩個不同數字），中間那段「同一行但月曆導覽已經換行」的過渡區間也一併消失
- ≤991px 且月曆檢視時，`.filter-scroll`（類型／作品／縣市 pill 的捲動容器）上方多留 4px（v35.2 起斷點從 900px 對齊為 991px）
- **拼貼列表 `.events-filter-row` 底部間距獨立化（v34 追加，v35.2 改寫法）**：原本 ≤900px 只有月曆檢視換行時有專屬 `margin-bottom` 覆寫（12px），拼貼列表模式一直沒有獨立控制、吃的是基準值 20px；v34 新增 `body:has(#eventsCollageListWrap:not([hidden])) .events-filter-row { margin-bottom: 16px; }`，跟月曆檢視的覆寫互不相干、各自獨立控制。**v35.2**：`.events-filter-row` 撐開跟下一列距離的方式整個從 `margin-bottom` 改成 `padding-bottom`（比照 `.filter-bar` 的模式），基礎規則合併成 `padding: 0 16px 16px 16px`；上述兩條依情境覆寫規則同步改成 `padding-bottom`（拼貼列表模式 16px、月曆導覽列顯示中 12px），數值沒變，只是統一成跟 `.filter-bar` 一致的寫法
- **`.events-topbar-controls` wrapper 拿掉（v35.2）**：events.html 的搜尋列、篩選列、星期列原本統一包在 `.events-topbar-controls` 這層 wrapper 底下、由它統一管左右 padding；v35.2 拿掉這層，改成 `.toolbar`（原 `.events-search-row`，改用跟首頁共用的 `.toolbar` class）／`.events-filter-row`／`.events-weekday-row` 各自獨立管自己的 padding／margin，結構比照首頁 `#topBar` 底下 `header`／`.toolbar`／`.filter-bar` 平行並列、互不巢狀的模式
- 手機版（≤720px）`.day-events-panel` 的 header 改成比照 `.filter-sheet-header`：標題置中、字重從 700 降到 500、關閉鈕改成絕對定位在右側垂直置中，並拿掉原本 header 頂部的 1px 藍色 border-top
- **斷點從 720／721px 統一併入全站 991／992px（v35.2 追加）**：`day-events-panel` 原本用自己一組獨立的 `@media (max-width: 720px)`／`(min-width: 721px)` 切換「桌機右側推開版面」跟「手機 bottom sheet」，改成 `@media (min-width: 992px)`（桌機推開）／`@media (max-width: 991px)`（bottom sheet）；上一點提到的手機版 header 樣式規則也隨之搬到 ≤991px 區塊，並改成跟桌機共用同一份置中標題基礎規則（見下一點），不再各自宣告。同一輪順手拿掉另一條完全無關、但剛好也是 `@media (max-width: 720px)` 的舊規則（`.events-day-num-cell` padding／`.events-bar` 字級／`.events-week-toggle` 字級）
- **卡片改沿用機台首頁／events 頁「總覽·列表」共用的 `.loc-card-grid` 視覺語言（v35.2 追加）**：原本 panel 卡片是獨立一套 `.events-card` 系列 class，長得跟其他地方的卡片不一樣、也沒有已結束灰階／tag 資訊；改成沿用 `.loc-card-grid`（type-badge、已結束 `.is-ended` 灰階、角色／城市／場地 tag），但刻意不顯示「詳情」按鈕（panel 點卡片本身就是開詳情 modal，不需要再一顆按鈕）。從 `eventListCardHtml()` 抽出共用的 `locCardTopHtml(group, { ended, badge })`，panel 專用的 `eventGroupCardHtml()` 只呼叫這個函式、不接按鈕；`.events-card` 系列 dead rule 整組刪除，只留外層 wrapper `.events-card-list`
- **panel 卡片排列順序對齊月曆橫幅排序（v35.2 追加）**：`eventsForDate(date)` 原本沒有明確排序，跟月曆 `.events-bar` 的「剩餘天數優先」排序（見上方「橫幅排序改成剩餘天數優先」）不一致，同一天在月曆上跟在 panel 清單裡可能順序不同；改成 `eventsForDate()` 也用同一組排序 key（`daysUntilEnd()` 由小到大，相同才退回開始欄位小的優先、同開始欄位橫跨天數多的優先），單日情境下貪婪列排包裝順序等同排序順序，兩處視覺一致
- **標題改為置中，桌機／手機共用同一套定位（v35.2 追加）**：`.day-events-header` base 規則統一用 `display:flex; align-items:center; justify-content:center; position:relative;` 置中標題，`.day-events-close` 改用 `position:absolute; right:16px; top:50%; transform:translateY(-50%);` 相對 header 定位到右側（比照 `.filter-sheet-header` 既有的置中標題語言）；≤991px 只保留手機專屬的字級／padding／關閉鈕右側偏移微調
- **從 panel 點卡片開 modal、關閉後 `.selected` 狀態沒有跟著清除的修正（v35.2 追加）**：day-events-panel 的卡片清單不是靠 `renderAll()` 整批重繪的，`.selected` class 是點擊當下手動加上去的，關閉 modal 的既有流程不會碰到這個手動加的 class；修法是 `closeEventDetailModal()` 在清空狀態、呼叫 `renderAll()` 之前，手動查找 `#dayEventsBody` 底下所有 `.loc-card-grid.selected` 並移除 `selected` class
- **桌機（>991px）panel 展開時跟 `.events-weekday-row` 留 20px 間距（v35.2 追加）**：panel 固定貼齊視窗右緣、`max-width:360px`，`.events-page-body`／`#eventsWeekdayRow`／`.events-nav-group` 三個要推開的元素各自用不同的 `margin-right`（分別是 `360px`／`380px`／`364px`），因為三者「原本既有的右側留白」不同（`.events-page-body` 自己有 20px `padding-right`；`.events-nav-group` 所在的 `.events-filter-row` 有 16px `padding-right`；`#eventsWeekdayRow` 沒有額外 padding），margin-right 各自扣掉那份既有留白後，三者右邊界才會真的對齊在同一條線上（距視窗右緣 380px = panel 寬度 360px + 20px 間距），詳見 `CLAUDE.md`
- **卡片清單改成依寬度自動算欄數，只套用在 ≤991px（v35.2 追加）**：`.events-card-list` 原本不分斷點一律寫死 `grid-template-columns: 1fr` 單欄，跟首頁 `.grid`／events 頁「總覽·列表」`.collage-list-grid`／地圖側邊欄 `.location-list` 那套 `repeat(auto-fill, minmax(330px, 1fr))`（見上方「卡片格線 min-width 300px→330px」）不一致；只在既有的 `@media (max-width: 991px)` 區塊（手機 bottom sheet 版型）新增一條覆寫規則改成 `repeat(auto-fill, minmax(330px, 1fr))`，桌機（>991px，base 規則）維持 `1fr` 單欄——因為 panel 本身桌機固定貼齊視窗右緣、`max-width:360px`，就算套用同一套 min-width 邏輯也頂多還是塞得下一欄，改了沒有實質視覺效果，刻意只在手機斷點生效

### 主導覽與多關鍵字搜尋（v40.1）
- **主導覽**：兩頁共用 `<nav class="app-nav">`（`body` 直接子元素），取代右下角 FAB（上方「FAB」章節為 v32～v40 的歷史描述）。≤991px 貼底分頁列（高度 `--bottom-nav-h` = 64px＋safe-area）；≥992px 左側 112px 欄（`--side-nav-w`），含直式 logo、4 個分頁、「最後更新」。分頁：機台、活動、回報表單、關於 KADO。
- **捲動行為**：見下方「主導覽細節（v40.2）」的「滑動收起」；地圖模式 bottom sheet 與 full 高度扣掉分頁列高度。
- **舊 hook 保留**：`#eventsLink`、`#gachaMapLink`、`.report-link`、`#changelogLinkMobile`／`#changelogLinkDesktop`，GA 事件與「關於 KADO」彈窗不受影響。
- **搜尋**：`utils.js` 的 `matchesSearch(keyword, fields)`——NFKC 正規化、忽略大小寫、「臺」視為「台」；空格分隔的關鍵字全部命中（AND），每個關鍵字可落在不同欄位。機台（`main.js`）與活動（`events.js`）篩選共用；筆數單位為「筆」。
- **活動詳情 Modal**：開／關不呼叫 `renderAll()`，只用 `syncSelectedCards()` 切換月曆橫幅 `.selected`，避免分批渲染的列表被重畫回第一批而讓捲動位置跑掉。
### 主導覽細節（v40.2）
- **桌機側欄（≥992px）**：寬 112px（`--side-nav-w`）。上方直式 logo（`images/logo-stacked.svg`，72px 寬，距頂 `--banner-h`＋20px）；機台、活動、回報表單、關於 KADO 是同一組分頁，每顆 72×72、圖示在上文字在下（字 14px、字重 400）、垂直間距 16px；回報表單／關於 KADO 仍是 `.header-right` 內的元素，以 `position: fixed` 疊進側欄（`.report-link` 距頂 `--banner-h`＋288px、`.changelog-link` ＋376px）。選中分頁：藍字＋粗體＋`--fill-blue-8` 淺藍底；側欄底色 `--fill-gray6`。
- **圖示**：Material Symbols Rounded 內嵌 SVG（viewBox `0 -960 960 960`）；每個分頁兩個 `<path>`，`.ic-o`（outlined，未選）與 `.ic-f`（filled，選中），由 `[aria-current="page"]` 切換；回報表單／關於 KADO 只有 outlined。
- **「最後更新」**：桌機放在側欄底部（距底 20px）、拆成「最後更新／日期／時間」三行置中且不顯示冒號；`utils.js` 的 `renderLastUpdated(el, text)` 把「最後更新：日期 時間」拆成 `lu-label`、`lu-colon`、`lu-date`、`lu-time` 四個 span（`main.js`、`events-header.js` 呼叫），其他元素或「社群共建 · 持續更新」仍用 `textContent`。
- **頂部列（桌機）**：`.top-bar` 為 CSS grid（`auto minmax(0,1fr) auto auto`）；訪客人數 banner 維持整條最上方（`--banner-h`，`visitor.js` 載入失敗時設為 0px）；第 2 列為搜尋框（距頂 20px）、筆數（距搜尋框 16px）、列表／地圖切換（與搜尋框垂直置中）；列表模式 `#gridView` 上方 padding 4px。
- **手機／平板直向（≤991px）**：4 個分頁都在底部分頁列（字 12px、`flex:1`）；選中分頁只變藍字、無底色；回報表單用 `.report-link`、關於 KADO 用 `#changelogLinkMobile`（`.app-nav-extra`，桌機隱藏）；列表底部那行只剩「最後更新」。
- **滑動收起**：列表模式（`body:not(.map-view)`）當 `.top-bar.bar-hidden` 時，分頁列 `translateY(100%)`、`body` 的 `padding-bottom` 歸零（0.25s 過渡）、回到頂端按鈕 `bottom` 降為 16px＋safe-area；地圖模式分頁列常駐。依賴 `:has()`（iOS 15.4／Chrome 105 以上），更舊的瀏覽器分頁列常駐。
- **回到頂端按鈕**：藍色漸層（`rgba(0,102,255,.4)`→`#0066FF`）＋`backdrop-filter: blur(4px)`＋藍色陰影，高 52px，hover（桌機）展開；箭頭為 Material Symbols Rounded `arrow_upward`；仍置中、距底 24px。

### 自訂網域部署（v41）
- **網域與 DNS**：`kadotw.app` 在 Cloudflare Registrar 購買（續約約 US$14.20／年、自動續約開啟、到期 2027/12/19）；DNS 在 Cloudflare：`@` 為 CNAME 指向 Vercel 專案頁顯示的值（`…vercel-dns-017.com`），**Proxy 關閉（DNS only，灰雲）**；`www` 另有一筆 CNAME。
- **Vercel Domains**：`kadotw.app` 為 Production（不勾「Redirect apex domains to www」，主網址不帶 www）；`www.kadotw.app`、`kadotw.vercel.app`、`cardradartw.vercel.app`、`taiwan-gacha-map.vercel.app` 皆 308 永久轉址到 `kadotw.app`。**Vercel 不允許轉址串連**：要先把另外兩個舊網址改成直接轉到 `kadotw.app`，最後才改 `kadotw.vercel.app`。
- **站外設定要跟著網域**：①訪客計數 Worker 只計算 `Origin` 等於 `SITE_URL` 的請求，改網址後要從 `config/` 跑 `npx wrangler deploy`（Vercel 不會部署 Worker）；②CARTO API key（Restrictions: Websites）的 Referer 白名單要有 `kadotw.app`，否則地圖圖磚失敗、自動退回 OSM；③Search Console 用「網域」類型資源，提交 sitemap 要輸入完整網址 `https://kadotw.app/sitemap.xml`；④GA4（`G-NGGBNKBJB9`）不綁網域，程式不用改。
- **已確認（12/25 使用者回報）**：Search Console「變更地址」已按、新 sitemap 已變成「成功」。
- **沒確認**：新訪客人數是否 +1、`/events` 的 canonical 與分享圖是否都是新網域。

### 手機版頂部工具列滑動隱藏（`events-scroll.js`，v40）
- 邏輯照抄首頁 `scroll.js` 的 `#topBar` 版本（往下滑累積超過門檻才隱藏、往上滑立刻顯示、頂部安全區強制顯示），差異在 `events.html` 沒有「地圖／列表」兩種模式各自的捲動容器，而是「月曆／拼貼格狀／拼貼列表」三種子模式各自獨立的捲動容器（`#eventsDayGrid`／`#eventsCollageGrid`／`#eventsCollageListWrap`，同一時間只有一個可見），因此同時掛在三個容器上，各自用 `Map` 追蹤自己的 `scrollTop`，不共用單一變數，避免切換子模式時把另一個容器的捲動狀態誤判成一次大幅度滑動
- 切換月曆／拼貼／格狀／列表任一子模式時都要重置滑動隱藏狀態，確保 bar 一定可見
- **月曆模式下改成一律保持可見，不套用捲動隱藏（v35.2 追加）**：月曆內部（`#eventsDayGrid`）自己有獨立捲動，往下捲月曆內容時，原本手機版邏輯會把整個 topBar（含月曆導覽列）一起滑走，體驗奇怪；新增 `const ALWAYS_VISIBLE_TARGET_ID = 'eventsDayGrid'`，`handleScroll()` 判斷式從 `if (!isMobile())` 改成 `if (!isMobile() || el.id === ALWAYS_VISIBLE_TARGET_ID)`，捲動來源是月曆格線本身時直接視為「不隱藏」，不受 `isMobile()` 影響；非月曆模式（拼貼／列表）維持原本手機版滑動隱藏行為不變

### GA4 事件（活動行事曆專屬，追加於下方主表）
| 事件名稱 | 觸發時機 | 參數 |
|---|---|---|
| `events_page_view` | 行事曆頁載入完成 | `device` |
| `events_view_switch` | 切換「總覽／月曆」 | `view`, `device` |
| `events_collage_layout_switch` | 總覽內切換「格狀／列表」 | `layout`, `device` |
| `events_month_nav`（新增） | 點月曆「上一月／下一月」導航按鈕 | `direction`(prev/next), `device` |
| `events_week_expand`（新增） | 點某週橫幅清單的「全部顯示／部分顯示」切換按鈕 | `week_key`, `action`(expand/collapse), `device` |
| `events_day_more_open` / `events_day_more_close` | 打開/關閉「當日活動」清單 drawer | `date_key`, `count`(open)／`method`(close), `device` |
| `events_detail_open` / `events_detail_close` | 打開/關閉活動詳情 Modal | `event_id`, `location_count`(open)／`method`(close), `source`, `device` |
| `events_city_tab_switch` | 詳情 Modal／活動頁切換地點頁籤 | `event_id`, `perm_id`, `source`, `device` |
| `events_carousel_nav` | 詳情 Modal 輪播圖切換 | `direction`, `device` |
| `events_lightbox_open`（v33.1 新增） | 詳情 Modal 內點圖放大 | `event_id`, `device` |
| `related_machines_nav_click`（v33.3 新增） | 詳情 Modal「相關機台」卡片列左右箭頭按鈕 | `direction`(prev/next), `event_id`, `source`, `device` |
| `events_share_click` | 點擊分享按鈕 | `event_id`, `source`, `device` |
| `events_share_link_opened` | `?event=` 永久ID精準比對成功，自動開啟對應活動詳情 | `event_id`, `device` |
| `events_share_link_legacy_fallback`（v33.2 新增） | 永久ID比對失敗，退回比對到 A 欄流水號有找到列（舊格式連結）；此時刻意不開啟任何內容 | `event_id`（連結裡的 A 欄值）, `device` |
| `events_share_link_target_missing` | 永久ID、A 欄流水號都找不到對應地點，顯示「已下架」toast | `event_id`, `device` |
| `events_search` | 搜尋框輸入（debounce 800ms） | `search_term`, `device` |
| `events_search_url_restored`（v33.4 新增） | 讀到 `?q=`／篩選參數／`view=calendar` 並還原成搜尋/篩選狀態的那一刻 | `has_keyword`, `has_filter`, `view`(calendar/collage), `device` |
| `events_filter_*`／`events_sort_*` | 篩選/排序面板開關與選取（沿用 `filter-widget.js`／`sort-widget.js` 的 `filter_click`／`filter_clear`／`filter_panel_open`／`filter_panel_close`／`sort_panel_open`／`sort_panel_close`／`sort_change`／`geo_permission_result` 事件核心，只是 `gaPrefix` 換成 `events_filter`／`events_sort`） | 同首頁對應事件的參數 |
| `search_box_focus` / `search_clear` | 搜尋框聚焦/清除（沿用首頁事件名稱，`source` 改用 `events_desktop_toolbar`／`events_mobile_toolbar`） | `source`, `device` |
| `character_tag_click`（v33.4 新增，沿用機台版事件名） | 詳情 Modal 內點「作品」標籤，篩出同作品所有活動 | `character`, `event_id`, `source`, `device` |
| `character_chips_toggle`（v34 新增） | 詳情 Modal 內「+N 個作品」展開／收合按鈕 | `expanded`(true/false), `event_id`, `source`, `device` |
| `events_quick_filter_toggle`（v34 新增） | 「今日活動」／「有抽卡 / 相卡機」快速篩選 pill 點擊 toggle | `filter_type`(ongoing_only/has_related_machine), `filter_state`(on/off), `device` |
| `events_filter_result`（埋碼補漏） | 套用任何篩選（類型／作品／縣市 pill、今日活動、有抽卡/相卡機）後的符合筆數，debounce 800ms；`result_count = 0` 即使用者看到「找不到符合篩選條件的活動」空狀態 | `category`, `ip`, `city`, `ongoing_only`(on/off), `has_related_machine`(on/off), `result_count`, `device` |
| `events_search_no_result`（埋碼補漏） | 關鍵字（≥2 字）搜尋不到任何活動 | `search_term`, `has_filter`, `device` |
| `event_note_link_click`（埋碼補漏） | 詳情 Modal「更多資訊：查看」外連（note 欄網址） | `event_id`（該地點 A 欄 id）, `source`, `device` |
| `events_share_result`（埋碼補漏） | 分享的實際結果（`events_share_click` 只代表按下按鈕） | `event_id`, `source`, `result`(shared/cancelled/copied/failed), `device` |
| `cross_page_nav_click`（埋碼補漏） | 活動頁點 FAB／左上角 logo 回首頁 | `from_page`(events), `to_page`(home), `source`(fab/logo), `device` |
| `report_click`（埋碼補漏） | 活動頁回報表單連結（桌機／手機各一；活動頁不載入 `main.js`，所以由 `events.js` 自己綁） | `source`(events_page), `device` |
| `events_sort_change`／`events_sort_geo_permission_result`（埋碼補漏） | 活動頁排序套用／定位授權結果，原本跟首頁共用 `sort_change`／`geo_permission_result` 而分不出頁面，改成套 `gaPrefix`（`sort-widget.js`，首頁 `gaPrefix='sort'` 事件名不變） | 同首頁 `sort_change`／`geo_permission_result` |
| `gmaps_click` | 詳情 Modal／活動頁點 Google Maps | `event_id`, `perm_id`, `source`, `device` |

**待辦（埋碼補漏批次）**：`cross_page_nav_click`／`share_result`／`events_share_result`／`search_no_result`／`events_search_no_result`／`events_filter_result`／`event_note_link_click`／`events_sort_change`／`events_sort_geo_permission_result` 尚未登記進 GA4 後台與「GA4 事件追蹤表」Notion 資料庫；新參數 `from_page`／`to_page`／`result`／`has_filter`／`ongoing_only`／`has_related_machine`／`category`／`city` 需要到「自訂定義」註冊（`source`／`event_id`／`machine_id`／`search_term`／`result_count`／`ip`／`device` 是既有維度）。⚠️ 活動頁的排序事件改名後，GA 裡活動頁的 `sort_change`／`geo_permission_result` 歷史資料會停在舊名稱，之後看活動頁排序要看 `events_sort_change`。

**待辦**：以上全新事件（含 `events_month_nav`／`events_week_expand`／v33.1 新增的 `events_lightbox_open`）尚未到 GA4 後台「自訂定義」註冊自訂維度／參數說明文字；`events_lightbox_open` 用的 `event_id`／`device` 是既有維度，不用額外註冊新參數，只差把事件名稱本身登記進去。`events_share_link_opened`／`events_share_link_legacy_fallback`／`events_share_link_target_missing` 三個事件已於 v33.2 補登記進「GA4 事件追蹤表」Notion 資料庫（`events_share_link_legacy_fallback` 為 v33.2 新增事件，另兩個是 v33 就已上線但先前漏登記的既有事件，一併補上並更新內容為三段式判斷）；資料庫「新增版本」欄位 schema 選項已補上 v33／v33.2，三筆記錄的版本欄位也都設定完成。`character_chips_toggle`（v34 新增）尚未到 GA4 後台「自訂定義」註冊 `expanded` 這個全新參數，也還沒登記進「GA4 事件追蹤表」Notion 資料庫；`event_id`／`source`／`device` 都是既有維度不用重新註冊。 `events_quick_filter_toggle`（v34 新增）同理尚未到 GA4 後台「自訂定義」註冊 `filter_type`／`filter_state` 這兩個全新參數，也還沒登記進「GA4 事件追蹤表」Notion 資料庫；`device` 是既有維度不用重新註冊。

---

## RWD（響應式設計）

| 裝置 | 版面 |
|------|------|
| 桌機（>991px） | Header + Toolbar + 主內容區（Grid 或 Map+Sidebar 並排） |
| 手機（≤991px） | Header + 主內容區（地圖全螢幕 + 底部卡片輪播／摘要 sheet，v42） |

> v23 起地圖版面與篩選版面的斷點統一為同一個值（原本分別是 640px / 768px 兩組不同斷點，已合併）；v33.4 起這個共用斷點從 768px 改為 900px；**v35.2 起再從 900px 改為 991px**（`style.css`／`events.css` media query、`js/scroll.js`／`js/events-scroll.js` 的 `MOBILE_BREAKPOINT`、`js/events.js`／`js/filters.js`／`js/map.js` 的 `matchMedia` 全部同步調整），events.html 原本另一組獨立的 959px 斷點（篩選列換行、toolbar 全寬）一併併入 991px、不再是獨立數字；events 頁行事曆／卡片列版型切換的 720px 斷點與窄螢幕 header 標題兩行顯示的斷點（v35.2 起提前到 991px 以下生效，原 450px 專屬區塊已刪除）維持獨立，未合併。

### 手機版地圖模式
> ⚠️ v42 起重做：下面的 peek／mid／full 三段式 bottom sheet 已移除，現行行為見上方「手機版（v42）」。以下是 v41 以前的描述，保留當歷史紀錄。

- Toolbar（搜尋框）跟列表模式共用，不再隱藏（v20 起地圖模式也會顯示）
- Filter bar（機台類型 / 縣市 / IP dropdown pill）顯示於地圖上方，pill 列可橫向捲動，清除篩選固定不隨捲動
- 篩選/排序面板改為 bottom sheet 呈現，`z-index: 2200`/`2201`，蓋過下方的 sidebar bottom sheet（`z-index: 2000`）；v22 修正前兩者疊層順序相反，篩選/排序 sheet 曾被地圖 sidebar 蓋住，見 `CLAUDE.md`
- 地圖：`flex: 1` 佔滿整個內容區高度
- 詳情面板（bottom sheet）：`position: fixed; bottom: 0`，疊在地圖上方，`z-index: 2000`（蓋過 Leaflet 內建控制項）
  - **`peek`**（裝置高 0.12）：預設狀態，顯示可捲動的地點卡片列表，只露出拉桿 + 卡片頂端一小截
  - **`mid`**（裝置高 0.32）：往上拖一段，可看到好幾張卡片；詳情內容若撐不滿 mid 也會停在這個高度以下、縮到內容實際高度
  - **`full`**（動態計算，貼齊上方篩選列下緣）：繼續往上拖到底，捲動看完剩餘內容；內容撐不滿 mid 的短詳情沒有這一檔，拖到底就停在內容本身的高度
  - 內部結構由上至下：
    1. `.sheet-handle`（drag handle pill，觸控熱區上下各 16px padding）
    2. `.map-scroll-wrapper`（`flex: 1; overflow-y: auto`）
       - `.location-list`（依狀態顯示地點列表或完整詳情，動態塞入 innerHTML；**v35.2 起**顯示卡片清單時加上 `.card-grid` 修飾 class，`display:grid; grid-template-columns:repeat(auto-fill, minmax(330px,1fr))`，橫向夠寬時自動變多欄，顯示詳情內容時移除這個 class 退回單欄，避免詳情內容的多個區塊被一起拆欄）

---

## 設計規格

| 項目 | 值 |
|------|-----|
| 背景深色 | `#1C1C1E` |
| 次背景 | `#2C2C2E` |
| 卡片背景 | `#3A3A3C` |
| 文字色 | `#f0eeff` |
| 灰色文字 | `#8892b0` |
| 主色（黃） | `#ffcf48` |
| 強調色（青） | `#00c2a8` |
| 粉紅（舊 accent） | `#ff4d8d` |

### Header
- 背景：`#1C1C1E`（無底線）
- Logo：圓形圖片 32px
- 標題字重：700
- 最後更新文字：白色

### Toolbar
- 背景：`rgba(60,60,67,0.08)`（`--fill-gray-8`）
- 搜尋框（PC）：`flex: 1`（佔滿寬度）、`border-radius: 9999px`、半透明灰底
- 搜尋框（Mobile map sidebar）：`.map-search-row` 獨立元件，`border-radius: 999px`，count badge 在 pill 外
- 搜尋 icon：Material Symbols search SVG
- 清除按鈕：Material Symbols cancel（FILL1）SVG，有輸入時顯示
- Placeholder 顏色：`rgba(60,60,67,0.64)`（`--fill-gray-64`）
- 搜尋框修復 webkit autofill 藍底（inset box-shadow 覆蓋）

### View Toggle
- 啟用狀態背景：`#00c2a8`

### Icon 系統（v35.2 整理）
全站圖示統一用 Material Symbols inline SVG（`fill="#000000"` 改 `fill="currentColor"`）。v35.2 這輪核對修正：
- 列表 view-toggle 未啟用（outline）icon 換成正確的 `grid_view` FILL0；搜尋框清除（✕）按鈕換成 `cancel` FILL1（原本是舊版 stroke 圓圈打叉字元圖示），尺寸 16px→20px 跟全站統一
- 幾處逐字元重複貼在多個檔案裡的 inline SVG，抽成 `js/utils.js` 共用常數：`BTN_EXPAND_ICON_SVG`（詳情展開按鈕，`expand_content` FILL1）、`SHARE_BTN_ICON_SVG`（分享按鈕，`share` FILL0）、`CAROUSEL_CHEVRON_ICON_SVG`（輪播/相關機台卡片列/月曆上下月導航共用的方向箭頭，`chevron_backward` FILL0）；方向性箭頭只準備一顆朝左的 icon，反方向靠 CSS `scaleX(-1)` 鏡射，不重複準備 forward icon
- FAB icon 校正：`app.html`（連到活動頁）從 `calendar_today` 換成 `local_activity` FILL1；`events-app.html`（連到機台頁）核對後本來就是 `playing_cards` FILL1，沒有動
- **全站關閉鈕統一改用 `close_20dp_000000_FILL1_wght400_GRAD0_opsz20`（v35.2 追加）**：盤點後發現全站關閉鈕圖示不一致——`.grid-modal-close`（機台首頁）跟 `js/map.js` 產生的兩顆 `.popup-close-btn`（地圖詳情面板／cluster popup）原本是裸 unicode `✕` 字元；`.filter-sheet-close`（篩選／排序 bottom sheet）、`.changelog-close`（更新日誌）、`.day-events-close`（當日活動 drawer）、events 頁的 `.grid-modal-close`（活動詳情 Modal）則是另一款 stroke 風格 X SVG。統一新增 `js/utils.js` 的 `CLOSE_BTN_ICON_SVG` 共用常數供 `js/map.js` 使用，`app.html`／`events-app.html` 裡寫死的靜態關閉鈕（共 9 顆）直接把同一段 path 字串貼進 HTML；全站合計 11 顆關閉鈕圖示現在完全一致
- 詳細清單與各檔案改動見 `CLAUDE.md`「Icon 系統」章節

### 活動分類色碼（`EVENT_CATEGORIES`，events.html 專用）

| 分類 | 色碼 |
|------|------|
| POP-UP | `#2BADB9` |
| 展覽 | `#0066FF` |
| 其他 | `#1B813D` |
| CAFÉ／餐廳 | `#BE185D` |
| 特典 | `#7C3AED` |

> 對應 Google Sheet 活動分頁 B 欄（類型）的字串值，兩邊改動要同步；色碼寫死在 `js/events-data.js`，月曆橫幅、分類 badge、拼貼卡片、詳情 Modal 共用同一組，改色只要動一處。**v33.2 修正**：本表先前記錄的色碼（POP-UP `#EA580C`、其他 `#FFCF48`、CAFÉ／餐廳 `#16A34A`）跟 `js/events-data.js` 實際的 `EVENT_CATEGORIES` 對不上，這次核對程式碼後更正為實際值。

---

## 資料更新流程

1. 管理者在 Google Sheet 新增/編輯資料
2. 網站重新整理後自動讀取最新資料

### 新增圖片流程
1. 上傳圖片到 Cloudinary
2. 複製圖片網址
3. 貼到 Google Sheet K 欄（多張用逗號分隔）

---

## 程式碼更新流程

```bash
./push.sh "說明改了什麼"
```

push 至 GitHub 後 Vercel 自動重新部署，約 1 分鐘生效。

---

## 回報表單

社群回報新地點或資訊有誤：https://forms.gle/1yDKadx89DoesrSj7

---

## 待開發功能（未來規劃）

- 期間限定快速篩選
- 距離篩選（例如「5km 內」，v22 討論過先做排序、篩選半徑之後再議）
- 地點狀態標示（營業中 / 已結束）
- ~~自訂網域~~（v40.1 已改用 `kadotw.app`）
