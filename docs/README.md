# KADO!抽卡機在哪

社群共建的台灣 IP 抽卡機 / 快閃活動查詢網站，資料由管理者維護於 Google Sheet，網站自動讀取並顯示。

**🔗 [查看網站](https://kadotw.app/)**  
**最後更新：** 2026/12/25（**v45**（2026/12/25，搜尋、篩選、排序重做：打字出現建議、三顆篩選 pill 合成一顆「篩選」面板（手機、平板是底部 sheet）、排序改名並顯示距離；全站頂列統一 48px；內頁與 404 也能搜尋和篩選；手機、平板的機台列表上方顯示最後更新；GA4 埋碼補漏；未 commit）；**v44**（2026/12/23～12/24，活動、作品、縣市、機台地點、機台作品都有自己的頁面，可以被 Google 收錄；動態 sitemap、404 頁、麵包屑；列表模式的機台彈窗改成地點頁；網站改名「KADO！動漫活動・抽卡機」；按鈕、資訊列、圖片切換、間距統一；commit `1686e62`，已上線）；**v43.3**（2026/12/24，GA4 埋碼盤點：新頁面與 404 補事件、修正會誤導的數字、加上頁面類型與分享來源、機台回報改用永久ID 累計、清掉沒用到的程式；commit `1686e62`）；**v43.2**（2026/12/24，KADO logo 載入動畫：開場畫面、手機下拉刷新、第一次打開地圖；資料回來前不顯示筆數；commit `1686e62`）；**v43.1**（2026/12/23，活動頁「相關機台」同分頁開併卡彈窗並選好該台，commit `0b0c570`；次日改由地點頁取代）；**v43**（2026/12/21～12/22 介面細修與一個活動頁 bug：活動頁手機頂列改 grid（≤991px）；首頁卡片與機台 Modal 同場地併卡（多作品標籤列／chip 切換）；頁面底色改白、搜尋／pill／排序鈕用 `--fill-gray6`、月曆底色 `--calendar-bg`；全站關閉鈕統一 32px 灰底圓；桌機地圖詳情關閉鈕搬出捲動容器；當日活動面板標題列毛玻璃；修正網址帶參數載入活動頁（如 `?view=calendar`）時「今日活動」「抽卡／相卡機」pill 與排序鈕消失；全部只在工作目錄、未 commit、未在真機驗證）；**v42**（2026/12/20～12/21 手機地圖改版（≤991px，新檔 `js/ui/map-mobile.js`，桌機與手機列表模式不變）：改成「精簡頂列＋底部卡片輪播＋摘要 sheet」——輪播是可見範圍內的地點（同座標多台併一張、依距離排序、最多 30 張），點卡片開摘要 sheet（左右滑換台、handle 下方位置圓點、往上拉展開完整資訊、往下拉收回、Android 返回鍵先收 sheet），舊的 peek／mid／full 三段式 bottom sheet 移除；進地圖時依定位權限自動定位，或在還沒問過時顯示詢問小卡；12/21 追加質感更新（浮在地圖上的元素改毛玻璃、陰影改藍灰色調、標記漸層／叢集光暈／選中標記脈動光環）、「字」與定位鈕併成一組移到左上角；新增 GA 事件 `map_carousel_swipe`、`map_venue_open`、`map_venue_close`、`map_sheet_step`、`map_locate`、`map_locate_prompt`；已 commit（版面改版 `dd2b0a9`、12/21 追加 `43077a7`），**沒有真機實測**；細節見 CLAUDE.md v42）；前一版 **v41**（2026/12/19～12/20 自訂網域 `kadotw.app` 上線的落地紀錄：Cloudflare Registrar 購買、Cloudflare DNS 以 CNAME（DNS only）指向 Vercel、Vercel 設為 Production，`www.kadotw.app` 與三個舊 `*.vercel.app` 網址 308 轉址到 `kadotw.app`；訪客計數 Worker 已重新 `wrangler deploy`、CARTO API key 的 Referer 白名單補上 `kadotw.app`、Search Console 新增 `kadotw.app` 網域資源並提交 sitemap；程式碼的網址替換在 v40.1，這次沒有新的功能變更；Search Console「變更地址」已按、新 sitemap 狀態已變「成功」（12/25 使用者回報）；細節見 CLAUDE.md v41）；前一版 **v40.2**（2026/12/18～12/19 主導覽細節調整：桌機側欄 4 個分頁成同一組（每顆 72×72、間距 16px、選中藍字＋淺藍底），圖示統一改 Material Symbols Rounded（未選 outlined／選中 filled），「最後更新」放側欄底部拆成三行置中；手機／平板直向選中分頁不再有淺藍底，回報表單與關於 KADO 也搬進底部分頁列（列表底部那行只剩最後更新）；列表模式分頁列收起時 body 預留 padding 一起釋放（修掉下方灰底）；回到頂端按鈕改成藍色漸層 FAB＋Rounded 箭頭；細節見 CLAUDE.md v40.2）；前一版 **v40.1**（2026/12/19～12/20 主導覽取代右下角活動 FAB：手機＋平板直向改貼底分頁列、桌機＋平板橫向改左側 112px 側欄，4 個分頁（機台／活動／回報表單／關於 KADO），列表模式往下滑時跟頂部列一起隱藏、地圖模式一律顯示；搜尋支援多關鍵字（空格分隔、全部命中）且「台」「臺」通用，筆數單位改「筆」；修正活動頁點開／關閉詳情 Modal 時背景列表捲動位置跑掉（不再呼叫 `renderAll()` 重畫分批渲染的列表）；活動頁 title 改為 `KADO｜動漫快閃店·展覽·CAFÉ·特典活動情報`；網站改用自訂網域 `kadotw.app`，Worker 的 `SITE_URL` 改了要重新 `wrangler deploy`；細節見 CLAUDE.md v40.1）；前一版 **v40**（2026/11/29 訪客計數 KV 寫入額度預警（2026/11/24 收到 Cloudflare 免費額度 50% 通知）的處理紀錄：確認每次載入頁面就是一次 KV 寫入；機器人／測速工具、本機測試改只讀不寫，Worker 已重新部署（程式改動在 v38.1 條目，這次補上成因推論、取捨與部署步驟）；評估過「同一瀏覽器一天只 +1」但依 Gill 偏好還原，維持每次載入 +1；不升級付費；這次只整理文件、沒有新的程式變更；其他 v40 項目（活動頁頂部列重構等）見 spec.md「手機版頂部工具列滑動隱藏」、CLAUDE.md「`.filter-bar` 選擇器範圍修正」，沒有一併整理進這一行）；前一版 **v39**（2026/11/27 活動頁 title 調整：`events-app.html`、`api/events.js`、`api/event-share.js` 的 title 由 `動漫快閃店・展覽・CAFÉ・特典活動情報｜KADO！` 改成 `KADO!｜動漫快閃店・展覽・CAFÉ・特典活動情報`，品牌前置、`!` 半形；只動文案，畫面與功能沒變；**v39 追加：活動頁／首頁載入效能再優化**：`<head>` 提早預抓活動 Sheet 並在 10 秒內共用同一份回應（不再重複下載）、`modulepreload`／`preconnect`、活動拼貼前 2 張卡片改 eager＋`fetchpriority=high`（LCP）、拼貼分批渲染改用 IntersectionObserver、卡片縮圖 480px（Cloudinary `c_limit`／wsrv.nl 帶寬度）、卡片圖 `aspect-ratio` 占位（CLS）、`event-match.js` 正規化快取＋機台索引、forced reflow 修正（活動頁與首頁頂部工具列改 `ResizeObserver`＋`matchMedia`）、訪客計數與「最後更新」延後到 load／idle、iOS bottom sheet／彈窗 `max-height` 修正（header 不再被狀態列遮住）、活動頁 SVG 屬性筆誤修正；第二輪：gtag 延後、Leaflet `defer`、首頁不載 `events.css`、請求去重、外站圖片 wsrv.nl 縮圖、CLS／forced reflow／排序按鈕無障礙修正；首頁預抓機台 Sheet、首頁與活動列表 16＋40 分批渲染、HTML 殼層 Vercel CDN 短快取（`s-maxage=60`）、手機頂部列高度 fallback 211px；第四輪（2026/11/24，`5063458`、`14f3f55`）：活動頁頂部列同樣補 211px fallback（`/events` CLS 0.33→0.001、首頁 0.24→0）、活動列表版面 16＋40 分批（首批 517 張→16 張）、強制重排改 `ResizeObserver` 重新觸發＋`scrollTop` 延後讀取、`back-to-top` 到第一次 scroll 才計算）；第五輪（2026/11/24，`67203b1`、`919520e`）：首頁列表渲染完才抓活動 Sheet（不跟機台 CSV 搶頻寬）、首頁與活動頁 HTML 殼層都走 CDN 短快取，並逐頁跑過 Lighthouse 驗證與取捨評估（首頁手機 98／桌機 94；細節、數字與沒做的項目見 spec.md「載入效能再優化（v39 追加）」）；前一版 **v38.1**（2026/11/27 SEO 基礎設定：首頁與活動頁各自的 title／description（原本兩頁完全相同）、canonical、分享轉址頁 noindex、JSON-LD 改成 WebSite＋Organization、`data-nosnippet`、sitemap 補 `/events`、圓形 favicon；活動頁回應裡伺服器端輸出一份視覺隱藏的活動清單，爬蟲不用執行 JS 也讀得到；訪客計數 Worker 不再對機器人與非正式站來源寫入 KV；機台回報的 Discord 通知多顯示作品與系列）；前一版 **v38**（2026/11/27 地圖底圖改版：預設改用 CARTO Positron 冷藍底圖，地圖左上新增「字」按鈕可顯示／隱藏地名，網址加 `?basemap=` 可切換 OSM／Voyager／OpenFreeMap，CARTO 圖磚載入失敗會自動退回 OSM；修正 Safari 上 header logo 的 memoji 出現黑框；捲軸樣式統一：相關機台卡片列、篩選 dropdown、詳情彈窗的捲軸改成細、圓角、透明軌道，修掉縣市篩選因捲軸吃掉寬度而變兩欄、詳情彈窗右側白帶的問題；手機捲到底留白修正：首頁列表與活動頁總覽（格狀／列表）捲到底固定留 24px，最後一排卡片不再被遮住，這兩部分只動 CSS）；前一版 **v37.1**（2026/11/09 活動頁網址去掉 `.html`：對外網址改成 `/events`，舊的 `/events.html` 以 301 轉址過去並保留 query；只動網址與導向，畫面與功能沒變；`/app.html`、`/events-app.html` 也一併轉址）；前一版 **v37**（2026/11/03） 品牌 logo 全面換新：header 改用單一 SVG（藍色地圖 pin＋memoji 探出圈外＋KADO 字標），桌機 44px／手機 36px 高，標題 `<h1>` 改為視覺隱藏（保留給螢幕閱讀器與搜尋引擎）；favicon、`apple-touch-icon`、PWA 圖示（192／512／maskable）同步換成黃底＋pin 的新圖（檔名不變）；「更新日誌」連結改名「關於 KADO」，彈窗上方新增網站簡介與聯絡方式（Email／Threads，新增 GA4 事件 `about_link_click`），下方才是更新日誌；首頁列表與活動頁新增「回到頂端」浮動按鈕（`js/shared/back-to-top.js`，新增 GA4 事件 `back_to_top_click`）；活動頁多地點活動在同一縣市有 2 個以上場地時，標籤改用場地名（如「信義店」「台北店」）取代重複的縣市；**v36.1** 載入中改用 skeleton 骨架占位：機台首頁列表、地圖側邊欄／手機 bottom sheet 清單、活動頁（總覽拼貼格狀／列表／月曆）原本的「⏳ 載入中...」文字，改成跟真實卡片結構一致的灰色 shimmer 色塊，標記直接寫在 `app.html`／`events-app.html`，首屏就能看到、不用等 JS；支援 `prefers-reduced-motion`；資料載入失敗時改顯示明確的錯誤訊息＋「重新載入」按鈕（機台頁重試會還原 skeleton 再重抓、活動頁重新整理頁面）；Sheet 回 4xx／5xx 時改視為載入失敗（原本會被當成 0 筆資料）；活動頁區分「還在載入」跟「載入失敗」兩種狀態；同版追加載入加速：新增 `api/sheet.js` Google Sheet CSV 快取中繼（Vercel CDN `s-maxage=30, stale-while-revalidate=300`，只開放機台／活動兩個分頁），前端改由 `fetchSheetCsv()` 優先走 `/api/sheet`、失敗或回傳非 CSV 時自動退回直連 Google；機台頁列表改為只等機台 CSV 就先渲染，活動請求跟機台請求並行發出、在背景補上機台↔活動比對與「最後更新」時間（`?id=` 分享連結仍等活動資料）；**v36** 新增機台狀態一鍵回報：機台詳情彈窗／地圖詳情面板新增「機台還在」／「機台不在了」按鈕，點一下就送出、不用填表單，同一瀏覽器對同一台機台 3 天內限回報一次，多系列聯名機台不顯示；後端新增 Cloudflare Worker `POST /report`，回報次數累加進 KV，並發 Discord embed 通知（標題可點擊直接連回機台頁面，附類型／場地欄位、依狀態變色）；機台資料本身不會自動變動，仍是人工判斷後手動改 Sheet；**v35.3** GA4 埋碼盤點補漏：補上活動頁漏掉的 `report_click`，新增 `cross_page_nav_click`／`event_note_link_click`／`events_filter_result`／`search_no_result`／`events_search_no_result`／`share_result`／`events_share_result`，純補追蹤不影響使用者可見行為；**v35.2** 月曆週次日期數字列捲動時改為 sticky 固定、月曆橫幅排序改成「剩餘天數優先」（行動導向）、全站手機/桌機切換斷點 900px→991px、排序按鈕改為跟篩選 pill 一致的白底圓角樣式（手機版收成純 icon 按鈕）、events-app.html 結構精簡到跟首頁對稱、Icon 系統整理（修正列表 view-toggle 未啟用 icon 與搜尋框清除按鈕圖示錯誤，跨檔案重複 inline SVG 抽成共用常數）；**v35.1** 排序選項調整：拿掉「結束日：遠到近」，新增「開始日：近到遠」；**v35**，機台/活動分享圖改支援依檢視/入口分開填多張圖、events.html 改名 events-app.html 新增 api/events.js 讓活動搜尋結果分享連結也有預覽圖、總覽拼貼列表版面與月曆 day-events-panel 補上網址同步；v33.4，events.html 初始載入效能修正、活動情報頁支援分享搜尋結果；追加全站手機/桌機切換斷點從 768px 改為 900px、點「作品」標籤快速篩選同作品機台/活動；v34 追加活動支援同一活動填多個作品／IP 聯名（搜尋/篩選/詳情彈窗/卡片皆支援）、活動情報頁新增「今日活動」／「有抽卡 / 相卡機」快速篩選 pill＋月曆渲染效能修正；另追加 View Toggle 圖示 outline/fill 切換擴大套用＋改為內容撐開不再固定寬高、FAB icon 換成月曆圖示並改用漸層背景＋hover 改內容撐開、機台/活動卡片徽章樣式細部調整；拼貼卡片圓角邏輯再修正、月曆上/下月按鈕補上 hover、月份標籤格式改為 yyyy/mm、當日活動卡片 hover 效果補齊、day-events panel 手機版 header 改比照篩選 sheet 樣式、首頁機台列表／活動情報頁拼貼列表卡片改成整張卡片可點擊展開詳情（原本只有「詳情」按鈕可以點）等多項排版細修；相關機台卡片徽章改用圖示樣式＋hover 外框修正、城市頁籤選取字重加粗、修正地址欄位重複顯示縣市的 bug；**再追加**：修正列表 view-btn 一次顯示兩顆 icon 的 bug（漏補 CSS 切換規則）、`.loc-card-grid`／`.loc-card` hover 效果調整為 inset 邊框＋外陰影＋上移動畫、`.filter-panel` 補上 `overflow-x: hidden` 防止橫向捲動、`.collage-list-wrap` 補上 `padding-top` 避免第一排卡片 hover 陰影被裁掉、`.events-bar-title` 字重調整、`.events-multi-pill`／`.events-bar-multi-badge` 補上／統一 `map_pin_heart` icon；**追加**：月曆星期列與日期格之間多餘的 8px 間距修正、活動詳情「相關機台」卡片列左右箭頭按鈕改為毛玻璃圓形樣式＋換用專案既有 chevron icon；**再追加**：修正手機點擊卡片/按鈕時藍色 tap-highlight 閃爍的問題、活動情報頁拼貼列表底部間距獨立調整、窄螢幕 header 標題改成兩行顯示（不再隱藏副標題）；**v35.2**：月曆檢視某週活動較多、展開全部顯示後，週次日期數字列捲動時改為 sticky 固定在頂端；月曆橫幅（events-bar）排序改成「剩餘天數優先」（快結束的活動排最前面，行動導向），同剩餘天數才退回原本開始日/跨天長度排列；全站手機/桌機切換斷點從 900px 改為 991px（含活動情報頁一個獨立的 959px 斷點一併對齊）；排序按鈕改成跟篩選 pill 一致的白底圓角樣式，手機版進一步收成純 icon 按鈕；活動情報頁 header／搜尋列／篩選列的排版結構精簡到跟首頁完全對稱（拿掉兩層多餘的包裝容器）；篩選列底部間距的寫法與數值跟首頁對齊；窄螢幕 header 標題兩行顯示的斷點提前生效；**Icon 系統整理**：修正列表 view-toggle 未啟用 icon、搜尋框清除按鈕 icon 用錯圖示的問題，並把跨檔案重複貼的幾顆 inline SVG（詳情展開、分享、輪播/相關機台/月曆導航方向箭頭）抽成共用常數，FAB icon 也一併校正；**再追加**：訪客計數 banner 改成一開始就保留固定高度（避免人數抓取成功那一刻讓頂部工具列高度跳動），連帶拿掉首頁頂部工具列滑動隱藏機制原本用的 `ResizeObserver`；「最後更新」時間轉換/比較邏輯、抽卡機/相卡機徽章圖示，原本首頁跟活動頁、多個檔案各自複製一份逐字元相同的程式碼，統一搬進共用的 `utils.js`，並補上圖示的 Material Symbols 來源檔名註解；**再追加**：機台首頁列表／events 頁「總覽·拼貼格狀」／「總覽·列表」三處卡片格線 min-width 統一調整為 330px（原本分別是 300px／無設定），「總覽·拼貼格狀」卡片新增 min-width 後，原本 events.js 純靠螢幕寬度分固定斷點（420/720/1100px）決定欄數的邏輯會把卡片擠爆容器造成破版，改成動態量測容器寬度反推欄數；**再追加**：地圖側邊欄／手機 bottom sheet 機台清單改成依寬度自動算欄數（跟上面卡片格線 330px 統一），並修掉一個會連機台詳情內容都被拆成多欄的排版 bug；機台詳情面板的關閉鈕改為捲動時固定在右上角，不再隨內容一起被捲走，外觀比照列表詳情彈窗的關閉鈕；修掉活動情報頁訪客計數 banner 一直不會顯示的 bug（複製貼上時漏改一個 CSS 屬性，導致抓到人數也不會顯示出來）；**再追加**：地圖聚合點清單選中項目標題字重加粗、過長文字截斷顯示省略號；活動詳情彈窗補上跟機台詳情一致的 badge 列上下留白、「+N 個作品」展開鈕補上遺漏的字型設定；月曆橫幅多地點徽章配色從跟著分類變色改成固定白底藍字；活動情報頁「總覽·列表」左右留白跟上方間距改成跟首頁一致的桌機/手機兩組數值、月曆多地點徽章上方間距補上遺漏的固定間距；**再追加**：圖片放大 Lightbox 的核心開關邏輯搬進共用的 `utils.js`（`createLightbox()`），首頁跟活動情報頁各自呼叫、不再各自複製一份幾乎一樣的程式碼；作品標籤點擊篩選、「在 Google Maps 查看」點擊追蹤，改用資料屬性＋事件委派取代 inline onclick／`window` 掛載，順便拿掉原本手動跳脫單引號防止作品名稱弄斷連結的風險；**再追加**：月曆 `.events-day-grid`／`.events-weekday-row` 左右留白依斷點套用 16px／20px、月曆模式捲動時 topbar 改成一律保持可見（不再跟手機版一樣滑動收合）、日期 hover 外匡上邊框被 sticky 日期數字列蓋住的 z-index 問題修正；day-events-panel（點日期展開的當日活動清單）批次調整：斷點從 720/721px 併入全站 991/992px、卡片改沿用 `.loc-card-grid` 視覺語言（已結束灰階＋tag，不顯示詳情按鈕）、排列順序對齊月曆橫幅的剩餘天數排序、標題改置中、從 panel 開活動詳情再關閉後 `.selected` 藍色外匡狀態會正確清除、桌機展開時跟月曆邊緣的 20px 間距對齊修正；**再追加**：日期 hover 外匡上邊框問題二次修正（z-index 不夠，改成在日期格子自己身上補畫三邊）、`.events-bar` 左邊統一 12px 內縮（不再只有第 1 欄的橫幅有效果）、`.day-events-body` 左右 padding 從 12px 調整為 16px、全站關閉鈕圖示統一改用 Material Symbols close icon（原本混雜 unicode ✕ 字元跟另一款 stroke 風格 SVG）；**再追加**：day-events-panel（當日活動 drawer）卡片清單改成依寬度自動算欄數，只套用在 ≤991px 手機 bottom sheet（跟首頁列表／events 總覽列表／地圖側邊欄同一套 330px min-width 邏輯），桌機因為 panel 本身固定 360px 寬沒有實質效果，維持單欄；修正 events 頁「總覽·拼貼格狀」可以左右滑動的 bug（`overflow-y` 有設但 `overflow-x` 沒設時會被瀏覽器隱性當成 `auto`，補上明確的 `overflow-x: hidden`）；見下方說明）

---

## 功能

- 🔍 搜尋 IP 角色、地點名稱、縣市
- 🔽 依機台類型、縣市、作品 篩選（多選，v45 起合成一張「篩選」面板，手機、平板是底部 sheet；篩選類別原稱「IP」，v33.2 起改稱「作品」，內部 key／GA 參數值不變）
- ⏰ 即將結束的期間限定活動顯示倒數天數 badge（3 天內）
- 📍 點地標查看詳細資訊（場地、IP、彈數、一抽張數、期間限定、圖片），作品（IP）標籤可點擊快速篩選出同作品所有機台（v33.4 新增）；地圖/列表切換 icon 依選取狀態切換 outline／實心兩種樣式（v34 新增，追加修正過一次 outline/fill 同時顯示的 bug）；列表模式整張卡片都可點擊開啟詳情（v34 新增，原本只有「詳情」按鈕可以點）；卡片 hover 效果統一為 inset 邊框＋外陰影＋上移動畫（v34 追加調整）
- 🖼️ 支援多張圖片輪播，點擊放大
- 🗺️ 互動地圖，顯示全台抽卡機與 IP 快閃活動地點，自訂彩色圖示 + 同地點多機自動聚合
- 📱 手機版響應式設計（地圖全螢幕；v42 起地圖模式改成精簡頂列＋底部卡片輪播＋摘要 sheet，見下一項）；點擊卡片/按鈕不再出現瞬間藍色高亮閃爍；窄螢幕標題改成「KADO！」＋副標題兩行顯示（原本副標題會被隱藏）
- 🗺️ 手機地圖改版（v42，≤991px）：底部卡片輪播列出符合篩選的全部地點（同座標多台併成一張、依離畫面中心的距離排序、可無限往後滑，結束前 3 天內的卡片標「倒數 N 天」，左右滑換選中機台、地圖一律跟著移到那台），點卡片開摘要 sheet（期間、場地、地址、作品、系列、一抽張數、營業時間、備註、Google Maps 連結、分享、機台狀態回報；有圖片才有「查看圖片」，往上拉或按鈕展開；左右滑換台、handle 下方圓點提示位置、往下拉收回，關閉鈕固定在右上，Android 返回鍵先收 sheet）；進地圖時瀏覽器已允許定位就直接定位，還沒問過則顯示詢問小卡；浮在地圖上的元素用毛玻璃、陰影改藍灰色調、標記漸層與選中脈動光環，「字」與定位鈕併成一組放左上角；桌機地圖與手機列表模式不變
- 🔎 搜尋、篩選、排序重做（v45）：打字就出現作品、縣市、地點、活動的建議和筆數；類型、作品、縣市合成一張「篩選」面板，可以同時選好幾部作品；排序改成「快結束／最新開始／離我最近」，選離我最近會在卡片上顯示距離；機台頁和活動頁互相提示另一邊有幾筆
- 📐 頂列統一（v45）：所有頁面、所有裝置的搜尋框和按鈕同一個高度與位置；單一活動、地點、作品、縣市頁與 404 也能直接搜尋和篩選；手機、平板的「最後更新」從頂列移到機台列表、活動列表的卡片上方，「關於 KADO」裡也有
- 📄 獨立頁面（v44）：每檔活動（`/events/<永久ID>`）、活動作品與縣市（`/events/ip/…`、`/events/city/…`）、每家店（`/places/<店名>`）、每部作品的機台（`/places/ip/<作品>`）都有自己的網址，可以分享，也能被 Google 搜尋到；找不到的網址有 404 頁。點機台卡片、活動總覽卡片直接進頁面，按上一頁會回到原本的位置
- 🔎 SEO（v44）：動態 sitemap、活動與麵包屑結構化資料、新的標題與描述；搜尋支援作品別名（海賊王、漫威、鋼鍊…）
- ✨ 介面統一（v44）：手機機台列表的「最後更新」移到頂列、卡片間距與左右留白一致、每一頁都有回到頂端按鈕、桌機滑過 logo 會彈跳、「幾台」改寫成「幾部作品」（細節見 spec.md「v44」）
- 🎨 介面細修（v43）：活動頁手機頂列改 grid、首頁同場地多作品併成一張卡（Modal 可切換作品）、頁面底色改白與月曆底色、全站關閉鈕統一 32px 灰底圓、當日活動面板標題列毛玻璃；修正網址帶參數載入活動頁時「今日活動／抽卡・相卡機」pill 與排序鈕消失的 bug（細節見 CLAUDE.md「v43」）
- 📊 GA4 埋碼盤點（v43.3）：活動／地點／作品頁與 404 補上事件，載入失敗、程式錯誤、機台回報失敗都會記錄；分享連結帶來源標記，看得出有多少人從分享點進來；GA 只在 `kadotw.app` 載入，本機測試不會混進正式數據（細節見 spec.md「GA4 事件」）
- 📊 GA4 埋碼補漏（v45）：記錄點了哪一個搜尋建議、哪一筆「最近搜過」；從內頁或 404 搜尋、到活動總覽卻沒有結果時也會記；修正 3 個會誤導的數字（細節見 spec.md「v45」的 GA4 事件）
- 🎬 KADO 載入動畫（v43.2）：剛進網站時顯示全白底的 KADO 彈跳開場（同一個分頁只出現一次，最多 3 秒）；手機下拉刷新與第一次打開地圖時顯示彈跳的圖釘；資料回來前不再顯示「0 筆」「0 個活動」；裝置設定減少動態效果時改成緩慢淡入淡出
- 🔗 活動頁「相關機台」（v43.1）：手機、桌機都在同分頁打開機台彈窗，同場地多台時自動選好點的那一台。之後 `1686e62`（2026/12/24，地點頁）已取代這個做法：相關機台改連 `/places/<permId>`，列表模式的 `/?id=` 也轉到地點頁。
- 🗺️ 一鍵導航至 Google Maps
- 📅 依期間限定結束日／開始日排序（近到遠），或授權定位後依「離我最近／最遠」排序（v35.1 起拿掉「結束日：遠到近」、新增「開始日：近到遠」）
- 🔗 分享單一地點連結，社群平台（LINE / Threads / Discord）預覽卡片有專屬標題與縮圖
- 👣 顯示累計訪客人數
- 🔄 回到前景自動刷新資料（節流 30 分鐘），列表模式支援下拉手動刷新
- 🔗 分享單一地點連結，社群平台（LINE / Threads / Discord）預覽卡片有專屬標題與縮圖；地圖模式分享的連結，收到方點開後會直接回到地圖模式並展開該機台詳情；分享圖可依「列表」／「地圖」檢視各自指定不同縮圖（v35 新增）
- 🔍🔗 搜尋或篩選機台時，網址列會即時同步當下的條件，複製網址列就能分享這個搜尋結果，對方點開會直接看到同樣的結果，不用另外點分享按鈕（v30.8 新增）；手動切換列表／地圖檢視本身也會即時同步網址（v35 新增）
- 📋 回報表單，讓社群協助新增地點或回報錯誤
- ✅ 機台狀態一鍵回報（v36 新增）：機台詳情彈窗／地圖詳情面板新增「機台還在」／「機台不在了」按鈕，點一下立即送出、不用填表單（同一瀏覽器對同一台機台 3 天內限回報一次；多系列聯名機台不顯示），回報會累計進後端並發 Discord 通知，方便管理者掌握機台下架狀況（通知卡片含機台名稱連結、狀態、類型、來源、累計次數，有值時另顯示作品、系列、場地；作品與系列為 v38.1 新增）
- 🐛 v36 追加三個 bug fix：mobile 列表最上方「最後更新」不再被固定頂欄蓋住；Google Sheet 資料 fetch 加 `cache: 'no-store'`（修「排序要重新整理才正確」，屬推測性修法、未確認根因）；mobile 在活動詳情點「相關機台」不再另開分頁（桌機維持新分頁）
- ⏳ Skeleton 載入占位（v36.1 新增）：資料還沒回來時，機台列表、地圖側邊清單、活動頁（拼貼格狀／列表／月曆）顯示跟真實卡片結構一致的灰色骨架動畫，取代原本的「載入中」文字；載入失敗時顯示錯誤訊息與「重新載入」按鈕
- ⚡ 載入加速（v36.1 追加）：機台／活動資料改經自己網域的 `/api/sheet`（Vercel CDN 快取）取得，不再每次都直接等 Google Sheet 公開 CSV（實測回應時間 0.3 秒～8 秒以上不等）；中繼失敗會自動退回直連；機台列表只等機台資料就先顯示，活動比對在背景補上
- 🗒️ 關於 KADO／更新日誌（v37 起連結由「更新日誌」改名「關於 KADO」）：彈窗上方是網站簡介與聯絡方式（Email、Threads），下方才是歷次版本更新日誌；桌機 header／手機列表模式皆有連結
- 🔎 SEO 基礎設定（v38.1）：首頁與活動頁各有獨立的 title／description；`/`、`/events` 加 canonical；`/api/share`、`/api/event-share` 轉址頁加 `noindex`；首頁 JSON-LD 改 WebSite＋Organization；訪客計數、header 按鈕等純介面文字加 `data-nosnippet`，避免出現在搜尋摘要；`sitemap.xml` 補 `/events`；favicon 改圓形並補 PNG 備援與 `apple-touch-icon`（細節見 spec.md「SEO 與搜尋引擎中繼資料」）
- 🕷️ 活動頁伺服器端清單（v38.1）：`/events` 回應內附一份視覺隱藏的「進行中與即將開始的動漫活動」清單（標題、類型、期間、地點），爬蟲不用執行 JS 就讀得到，使用者看到的畫面不變（見 spec.md「活動頁伺服器端渲染清單」）
- ⚡ 載入效能再優化（v39）：活動 Sheet 於 `<head>` 預抓並 10 秒內共用、前 2 張卡片 eager＋高優先、拼貼 IntersectionObserver 分批、卡片縮圖 480px、`aspect-ratio` 占位、機台比對快取、forced reflow 改 `ResizeObserver`／`matchMedia`、訪客計數與「最後更新」延後、iOS bottom sheet 高度修正；首頁預抓機台 Sheet、首頁與活動列表 16＋40 分批、HTML 殼層 CDN 短快取（60 秒）；第四輪：頂部列高度 fallback（CLS 大幅下降）、活動列表分批渲染（首批 16 張）、強制重排修正；第五輪：首頁列表渲染完才抓活動 Sheet、活動頁 HTML 殼層也走 CDN 短快取（60 秒），首頁 Lighthouse 手機 98／桌機 94
- ⚡ 載入效能再優化二（v39 追加）：gtag 延後到第一次互動、Leaflet `defer`＋CSS 非阻塞、首頁不再載入 `events.css`、機台／活動 CSV 請求去重、外站圖片經 wsrv.nl 縮圖、篩選列預留高度與 logo 明確寬高減少 CLS、篩選面板寬度只在開啟時計算、排序按鈕補無障礙名稱（見 spec.md「載入效能再優化（v39 追加，PageSpeed 第二輪）」）
- 🧭 主導覽（v40.1）：取代右下角活動 FAB，手機／平板直向為貼底分頁列、桌機／平板橫向為左側 112px 側欄，4 個分頁（機台、活動、回報表單、關於 KADO）；兩頁共用 `<nav class="app-nav">`
- 🧭 主導覽細節（v40.2）：桌機側欄 4 個分頁同一組、Rounded 圖示（未選 outlined／選中 filled）；手機／平板直向回報表單與關於 KADO 也在底部分頁列，列表模式往下滑時分頁列跟頂部列一起收起（含 body 預留 padding）
- 🔎 多關鍵字搜尋（v40.1）：空格分隔的關鍵字要全部命中，「台」「臺」通用、忽略大小寫與全半形（`utils.js` 的 `matchesSearch()`）；筆數單位改「筆」
- 🩹 活動詳情 Modal 捲動位置（v40.1）：開關 Modal 不再重畫列表，背景捲動位置與已載入卡片保持原狀
- 🌐 自訂網域（v40.1／v41）：改用 `kadotw.app`（Cloudflare 購買與 DNS、Vercel 部署）；舊 `*.vercel.app` 網址與 `www` 以 308 轉址過來；訪客計數 Worker 的 `SITE_URL` 同步改，改了要重新 `wrangler deploy`（v41 已部署）；CARTO API key 的 Referer 白名單要包含 `kadotw.app`，否則地圖退回 OSM
- 🔢 訪客計數寫入限制（v38.1）：機器人／測速工具、非正式站來源、本機測試只讀不寫，節省 Cloudflare KV 每日寫入額度（Worker 需另外 `wrangler deploy`）；v40 補充：維持每次載入 +1（評估過「同一瀏覽器一天只 +1」但不採用）；額度用完時人數 banner 會自動隱藏、機台一鍵回報會失敗，成因推論與部署步驟見 CLAUDE.md v40
- 🗺️ 地圖底圖改版（v38）：預設改用 CARTO Positron 點陣圖磚（淺灰白、套冷藍色調，放大後不刺眼），縮放按鈕下方的「字」按鈕可顯示／隱藏地名（記住選擇）；網址加 `?basemap=osm｜voyager｜ofm` 可臨時切換成原本的 OSM、CARTO Voyager（有顏色）、OpenFreeMap（向量底圖、全中文地名）；CARTO 圖磚載入失敗（金鑰被擋、額度用完、網域沒進白名單）會自動退回 OSM，不會留下空白地圖
- 🩹 Safari logo 修正（v38）：header logo 內的 memoji 在 Safari 會被黑框蓋住，已修正（細節見 spec.md「Header logo」）
- 🧵 捲軸樣式統一（v38）：全站捲軸改成細（6px）圓角淡灰滑塊＋透明軌道、無邊框（`css/style.css` 全域規則），相關機台卡片列維持橫向 2px；`.filter-panel` 右 padding 扣掉捲軸寬度，縣市 chip 維持三欄；活動頁月曆捲軸隱藏（避免捲軸佔寬度讓月曆卡片比星期列窄），仍可滾輪／觸控捲動
- 📱 手機捲到底留白（v38）：首頁列表、活動頁總覽（格狀／列表）捲到底固定留 24px，最後一排卡片不再貼底被遮（細節見 spec.md「捲到底留白」）
- 🔗 活動頁網址簡化（v37.1）：`/events.html` 改成 `/events`，舊連結會自動轉址、參數保留；`/app.html`、`/events-app.html` 也會轉址到 `/`、`/events`
- ⬆️ 回到頂端按鈕（v37 新增）：首頁列表與活動頁（月曆／總覽）往下捲超過 400px 後，畫面底部中間浮現圓形按鈕，點一下平滑捲回最上方；桌機 hover 時展開成「回到頂部」，地圖模式不顯示
- 🎨 全新 logo（v37）：header 改用單一 SVG（藍色地圖 pin＋探出圈外的 memoji＋KADO 字標），favicon 與 App 圖示同步換新
- 🗓️ **全新「活動行事曆」頁面**（`events.html`，v32 新增）：整理全台動漫快閃店／聯名展覽／簽名會／CAFÉ 聯名／特典活動等實體活動
  - 月曆檢視（依日期瀏覽，同一天多場活動可展開清單）／總覽檢視（拼貼卡片，格狀或列表排列可切換）雙模式
  - 依「類型／IP／縣市」篩選、關鍵字搜尋、依「結束日／距離」排序（跟首頁篩選/排序 UI 共用同一套元件，見 `CLAUDE.md`）
  - 活動詳情彈窗：同一檔活動在多城市開時可切換城市頁籤、支援多圖輪播、點擊放大（v33.1 新增）、一鍵分享（v33.1 起分享連結有動態專屬預覽縮圖，見下方「活動分享連結」）；「相關機台」橫向卡片列（v33 新增，反查同地點有哪些機台）v33.3 起補上左右箭頭按鈕，方便沒有 trackpad 的滑鼠使用者捲動；作品欄位同樣可點擊快速篩選出同作品所有活動，留在點擊當下的月曆或總覽檢視（v33.4 新增）
  - 同一檔活動在同一縣市有 2 個以上場地時（例如 animate 信義店＋台北店），地點標籤與城市頁籤改顯示場地名（「信義店」「台北店」），不再出現兩個重複的「台北」（v37 新增）
  - 🔍🔗 搜尋或篩選活動時，網址列會即時同步當下的條件，複製網址列就能分享搜尋結果（v33.4 新增，比照首頁機台頁的搜尋分享連結）；總覽切成列表版面、月曆點日期展開當天活動清單，這兩種畫面狀態也補上網址同步與還原（v35 新增）
  - 🔗 分享連結不再只有一張固定縮圖：依分享按鈕是從總覽拼貼格／總覽列表／月曆／當日活動清單哪裡點開，各自可指定不同的分享圖（v35 新增）
  - 🖼️ 搜尋結果分享連結終於也有預覽圖了：`events.html` 改名為 `events-app.html`，新增 `api/events.js` 動態產生 OG 標籤，跟首頁 `app.html`／`api/index.js` 是同一套做法（v35 修正）
  - ⚡ 初始載入效能修正（v33.4）：頁面不再等機台資料抓完才顯示活動內容，機台徽章／相關機台清單改成背景載入完再補畫
  - 首頁與行事曆頁互通：畫面右下角常駐一顆 FAB（floating action button）可一鍵互相切換；FAB icon 改用 `calendar_today` 圖示、背景改為藍色漸層＋毛玻璃效果，hover 展開改成依文字內容自動撐開寬度（v34 新增）
  - 五種活動類型各有固定識別色（POP-UP 橘／展覽 藍／其他 黃／CAFÉ・餐廳 綠／特典 紫），月曆橫幅、分類標籤、卡片、詳情彈窗皆共用同一組色碼
  - 🩹 月曆版面修正（v32.1）：篩選出 0 筆活動時，月曆最後一週會恢復跟其他週一樣的預設高度，不會再出現卡片異常延伸留白的問題
  - 🔽 「今日活動」／「有抽卡 / 相卡機」快速篩選 pill（v34 新增）：跟類型／作品／縣市篩選同排、同樣式，總覽檢視顯示，月曆檢視只保留「有抽卡 / 相卡機」
  - ⚡ 月曆渲染效能修正（v34）：月曆檢視下切換篩選變快，整個月只計算一次篩選結果，不再每週、每天各自重算
  - 🩹 細部樣式修正（v34 追加）：`.filter-panel` 補上 `overflow-x: hidden` 避免篩選面板可左右滑動；`.collage-list-wrap`（拼貼列表捲動容器）補上 `padding-top`，避免第一排卡片 hover 陰影被自己的捲動邊界裁掉；`.events-bar-title` 字重調整為 500；月曆橫幅／拼貼卡片「N 地點」提示（`.events-multi-pill`／`.events-bar-multi-badge`）圖示換成／補上 `map_pin_heart` icon 並統一尺寸；拼貼列表模式的 `.events-filter-row` 底部間距獨立出來調整為 16px，不再跟月曆檢視共用同一組數值

---

## 技術架構

| 項目 | 工具 |
|------|------|
| 前端 | 純 HTML / CSS / JavaScript（ES Modules，見下方檔案結構） |
| 地圖套件 | Leaflet.js 1.9.4；底圖預設 CARTO Positron 點陣圖磚（免費金鑰，v38 起），可切 OSM／CARTO Voyager／OpenFreeMap，見 spec.md「地圖底圖」 |
| 資料來源 | Google Sheet（發布為公開 CSV） |
| 圖片託管 | Cloudinary |
| 網站託管 | Vercel（免費） |
| Serverless Function | `api/share.js`／`api/index.js`（機台分享連結與首頁 OG meta，`api/index.js` v30.7 新增）、`api/event-share.js`／`api/events.js`（活動分享連結與行事曆頁 OG meta，`api/event-share.js` v33.1 新增，`api/events.js` v35 新增）、`api/sheet.js`（Google Sheet CSV 快取中繼，v36.1 追加）、`api/event.js`／`api/topic.js`／`api/place.js`（活動、作品、縣市、機台地點與作品頁，v44 新增）、`api/sitemap.js`（動態 sitemap，v44 新增），共 9 支，皆 Vercel 免費方案內（上限 12 支） |
| PWA | 已於 v31 移除；`sw.js` 保留自我卸載用途（清乾淨舊安裝使用者的離線快取），詳見 `CLAUDE.md` |
| 字體 | Chiron GoRound TC（400/500/700）、Space Mono（統計數字）|
| 訪客計數 | 自架 Cloudflare Worker + KV（`scripts/worker.js`） |
| 機台狀態回報通知 | 同一支 Cloudflare Worker 新增 `POST /report`（v36 新增），回報次數累加進 KV、並發 Discord webhook embed 通知（v38.1 起多顯示作品、系列欄位） |
| 數據分析 | Google Analytics 4（GA4） |

**不需要資料庫、不需要 API 金鑰。** 有九支極輕量的 serverless function：`api/share.js`／`api/index.js`／`api/event-share.js`／`api/events.js` 純粹是為了讓機台與活動的分享連結、以及直接分享 `/?id=`／`/events.html?...` 網址時，在 LINE/Threads 等平台都能顯示正確的預覽卡片；`api/sheet.js`（v36.1 追加）是 Google Sheet 公開 CSV 的快取中繼，讓前端不用每次都等 Google 的回應；`api/event.js`／`api/topic.js`／`api/place.js`／`api/sitemap.js`（v44）用同一份試算表輸出各個獨立頁面與 sitemap。都不涉及任何使用者資料或資料庫。

### 檔案結構

```
app.html                  # 首頁進入點（SPA 殼層，刻意不叫 index.html——見下方 rewrite 說明）
events-app.html           # 活動行事曆頁進入點（v32 新增，獨立頁面，不共用 app.html 的 JS 模組鏈；v35 起改名自 events.html，理由跟 app.html 一樣——見下方 rewrite 說明）
404.html                  # 找不到頁面（v44 新增；伺服器輸出的 404 也用這份，只換文字）
css/
  style.css               # 首頁／行事曆頁共用的全站樣式（header、卡片、彈窗等共用元件）
  events.css              # 活動行事曆頁專屬樣式（月曆格線、拼貼卡片、FAB 等）
  event-page.css          # 獨立頁面（活動、作品、縣市、地點、404）的樣式（v44 新增）
js/
  core/                   # 資料層／跨頁協調邏輯
    main.js               # 首頁：資料載入／view 切換／篩選＋排序協調／回到前景自動刷新／下拉刷新
    events-data.js        # 活動資料層：讀取 Google Sheet「活動」分頁 CSV
    machines-data.js      # 活動頁專用的機台資料層（只供「相關機台」反查用，v33 新增）
    event-match.js        # 機台⇄活動自動比對邏輯（v33 新增）
  pages/
    machines/             # 首頁專屬（渲染/開合邏輯已抽到 js/ui/ 的共用元件）
      filters.js          # 首頁篩選狀態與資料串接
      search.js           # 首頁的搜尋建議、篩選面板、無結果時的按鈕（v45 新增）
      sort.js              # 首頁排序狀態串接
      scroll.js            # mobile 列表模式：頂部工具列滑動隱藏/顯示（v26 新增）
      return-state.js      # 從地點頁按上一頁回來時，接回原本的排序與位置（v44 新增）
    events/                # 活動行事曆頁專屬
      events.js            # 月曆／總覽（拼貼格狀・列表）渲染、篩選/排序/搜尋串接、詳情彈窗、分享
      search.js            # 活動頁的搜尋建議、篩選面板、無結果時的按鈕（v45 新增）
      events-header.js     # 行事曆頁專用：只負責抓「最後更新」時間戳並寫進 DOM，不載入 main.js
      events-scroll.js     # 行事曆頁專用：手機版頂部工具列滑動隱藏/顯示（比照 scroll.js，但要同時盯 3 種子模式的捲動容器）
    event/                 # 獨立頁面的互動（v44 新增）：event-page.js（活動頁）、topic-page.js（活動作品／縣市頁）
    place/                 # 同上：place-page.js（機台地點頁）、work-page.js（機台作品頁）
    not-found.js           # 404 頁的「最近的動漫活動」（v44 新增）
  ui/                      # 首頁／行事曆頁共用的 UI 元件
    grid.js                # 列表卡片渲染 + 排序邏輯
    map.js                 # 地圖／marker／桌機側邊欄（v42 起手機版 UI 交給 map-mobile.js，三段式 bottom sheet 已移除）
    map-mobile.js          # 手機地圖（≤991px）：底部卡片輪播、同地點標頭、摘要 sheet、定位與詢問小卡、「字」／定位鈕（v42 新增）
    basemap.js             # 地圖底圖切換：CARTO Positron（預設）／Voyager／OSM／OpenFreeMap、地名開關、失敗退回 OSM（v38 新增，由 map.js 的 initMap() 呼叫）
    search-panel.js        # 搜尋建議＋篩選面板，機台頁、活動頁、內頁共用（v45 新增）
    search-suggest.js      # 搜尋建議要列什麼、另一頁有幾筆，三邊共用（v45 新增）
    sort-widget.js         # 通用排序 UI 元件（按鈕／dropdown／bottom sheet + 定位權限）
  shared/                  # 零依賴共用工具，兩頁都會用到
    utils.js               # 裝置判斷、縣市清單、倒數 badge、圖片網址轉換、距離計算、最後更新時間轉換與比較、抽卡機/相卡機徽章圖示、Lightbox 開關邏輯、機台狀態一鍵回報（v36 新增）、Google Sheet CSV 抓取 `fetchSheetCsv()`（v36.1 追加）等
    changelog.js           # 更新日誌讀取／渲染／modal-sheet 開關（v27 新增；v37 起彈窗上方多了「關於」區塊，並送 `about_link_click`）
    inner-search.js        # 內頁與 404 頂列的搜尋和篩選，點到才載入（v45 新增）
    page-links.js          # 活動／地點／作品頁與 404 共用的 GA 事件：主導覽、站內連結、找不到頁面（v43.3 新增）
    back-to-top.js         # 「回到頂端」浮動按鈕（v37 新增；v44 起全站共用）
    gallery.js             # 多張圖片切換，活動頁與地點頁共用（v44 新增）
    logo-hover.js          # 桌機滑過 logo 的彈跳動畫（v44 新增）
    work-aliases.js        # 作品別名，搜尋與機台作品頁共用（v44 新增；伺服器也會讀，格式見檔案開頭）
    visitor.js             # 訪客計數
api/
  share.js                 # 機台分享連結 OG meta 用的 serverless function
  index.js                 # 首頁動態 OG meta 用的 serverless function（v30.7 新增，透過 vercel.json rewrite 攔截 /；讀取 app.html 塞入 og 標籤後回傳）
  event-share.js           # 活動分享連結 OG meta 用的 serverless function（v33.1 新增；v35 起依分享入口分四種分享圖）
  events.js                # events-app.html 動態 OG meta 用的 serverless function（v35 新增，透過 vercel.json rewrite 攔截 /events.html；讀取 events-app.html 塞入 og 標籤後回傳）
  sheet.js                 # Google Sheet 公開 CSV 快取中繼（v36.1 追加；`/api/sheet?tab=machines|events`，Vercel CDN s-maxage=30＋stale-while-revalidate=3600，前端失敗會退回直連 Google）
  event.js                 # 單一活動頁 /events/<永久ID>（v44 新增）
  topic.js                 # 活動作品頁 /events/ip/…、縣市頁 /events/city/…（v44 新增）
  place.js                 # 機台地點頁 /places/<店名>、機台作品頁 /places/ip/…（v44 新增）
  sitemap.js               # 動態 /sitemap.xml（v44 新增）
  _lib/                    # 上面幾支共用的程式：資料、分組與網址規則、頁面外框（v44 新增，不算 function）
scripts/
  worker.js                # 訪客計數 + 機台狀態回報 Cloudflare Worker 原始碼（v30 新增，獨立部署到 Cloudflare，不隨 Vercel 走；v36 新增 POST /report）
  permanent-id.gs          # 分享連結永久ID機制的 Apps Script（v30.4 新增，貼到 Google Sheet 端手動設定，不在這個 repo 的 push.sh 流程裡，見「分享連結永久ID機制」）
config/
  wrangler.toml            # 上述 Worker 的部署設定（KV binding、Worker 名稱、DISCORD_WEBHOOK_URL 密鑰說明）
  manifest.json            # PWA 已於 v31 移除，這份留著未刪，供之後想重新啟用時參考
docs/
  changelog.json           # 更新日誌內容（v27 新增，跟 app.html 同層讀取）
sw.js                      # 已於 v31 移除 PWA 功能；保留自我卸載用途（清乾淨舊安裝使用者的離線快取）
vercel.json                # rewrite／header 設定（/ → api/index、/events → api/events、/events.html → /events 轉址 等）
```

> v45 起篩選的 UI 改由 `search-panel.js` 負責，下面提到的 `filter-widget.js` 已刪除。
>
> `filters.js`／`sort.js` 目前是「串接首頁 DOM 用的薄層」，實際的 UI 渲染／開合／量寬／GA 事件都在 `filter-widget.js`／`sort-widget.js` 這兩個通用元件裡，`events.js` 建立自己的另一份實例共用同一套邏輯。細節與抽出來的理由見 `CLAUDE.md`。

---

## Google Sheet 欄位規格

> **v30.4 起欄位順序大幅調整**（期間限定從 K 移到 D），且新增 P/Q/R 三欄；程式碼相關細節（`parseCSVRow` 欄位對照、永久ID機制原理）見 `CLAUDE.md`。

| 欄 | 欄位 | 說明 | 必填 |
|----|------|------|------|
| A | id | 流水號，僅供 Sheet 內部排序/管理，不再是分享連結的依據（手動填入，勿用公式） | ✅ |
| B | 類型 | 機台類型（抽卡機 / 相卡機） | ✅ |
| C | 店名 | 活動或地點名稱 | ✅ |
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
| N | 備註 | 補充說明 | ❌ |
| O | 營業時間 | 如：週一至週日 11:00–22:00 | ❌ |
| P | 分享圖 | 社群平台分享預覽用的專屬縮圖，Cloudinary 網址（v28 新增）。**v35 起可用「,」或「、」分兩張圖**：第一張給列表檢視分享用、第二張給地圖檢視分享用，只填一張或空白則各自退回固定預設圖 | ❌ |
| Q | 永久ID | 分享連結真正比對的依據，新增資料時由 Apps Script（`permanent-id.gs`）自動產生，一旦產生絕對不能手動修改或重複使用（v30.4 新增） | 系統自動填入 |
| R | 最後更新時間 | 只有第一列（標題列下方那一列）會填。**v32.1 起**：網站會同時抓活動分頁 P 欄的時間戳一起比較，兩者取較新的一個顯示（見下方「活動行事曆分頁」） | 僅第一列 |

> 緯度經度可以用 Google Maps 點地點後取得。
> 欄位為空時，對應資訊不顯示，不影響版面。

### 活動行事曆分頁（`events-app.html` 用，另一個分頁）

活動行事曆頁讀的是同一份 Google Sheet 裡**另一個分頁**（不是上面機台那張），欄位順序：`id, 類型, 活動標題, 期間限定, 場地, 縣市, 地址, 緯度, 經度, 作品(IP), 圖片, 更多資訊連結, 營業時間`（**v34 新增**：J 欄「作品(IP)」若同一活動有多個 IP 聯名，用頓號「、」分隔，例：`美少女戰士、光之美少女`；網站會拆成陣列供 Modal 顯示、搜尋、篩選使用，見 `js/core/events-data.js` 的 `characters`）（A～M 共 13 欄；**O 欄「永久ID」v33.2 新增啟用**，比照機台 Q 欄，分享連結真正比對的依據，由 Apps Script（`permanent-id.gs`）自動產生，一旦產生絕對不能手動修改或重複使用，見下方「活動分享連結」；**N 欄「分享圖」v33.1 新增啟用**，社群平台分享預覽用的專屬縮圖，Cloudinary 網址，選填，沒填則分享連結顯示對應情境的預設圖（見下方「活動分享連結」）；**v35 起可用「,」或「、」分四張圖**，依分享按鈕是從總覽拼貼格／總覽列表／月曆／當日活動清單哪裡點開分別對應，沒湊滿四張一律退回預設圖；**P 欄「最後更新時間」v32.1 起啟用**，網站會跟機台分頁 R 欄比較，取較新的一個顯示，寫入方式與 R 欄相同——只有第一列會填）。類型欄（B 欄）的值必須完全對應 `js/core/events-data.js` 的 `EVENT_CATEGORIES`（目前是 POP-UP／展覽／其他／CAFÉ・餐廳／特典活動），改了其中一邊要兩邊同步改，否則舊資料會退回灰色分類、篩選也篩不出來。同一檔活動在多個縣市開時，每個地點各自填一列，網站會依「標題＋期間」自動合併成同一組顯示。詳細欄位對照與分組機制見 `CLAUDE.md`／`spec.md`。

#### 活動分享連結（`api/event-share.js`，v33.1 新增；v33.2 改用永久ID；v35 依分享入口分四種分享圖）

> v44 起活動彈窗與活動頁都改成分享活動頁網址 `/events/<永久ID>`；下面這支只留給以前分享出去的連結。

活動詳情 Modal 的分享按鈕（`shareEvent()`）產生的網址走 `/api/event-share?id=<地點永久ID>&from=<grid|list|bar|card>`（**v33.2 起改用 O 欄永久ID**，取代原本的 A 欄流水號，理由跟機台的 `permId` 機制完全一樣：A 欄可以被管理者自由重新編號，編號被別的活動地點頂替後舊連結會連到錯的內容；**v35 起新增 `from`**，依分享按鈕是總覽拼貼格／總覽列表／月曆 events-bar／當日活動清單哪一種入口點開的），讓社群平台爬蟲能讀到對應的 `og:image`：N 欄「分享圖」湊滿四張就依 `from` 各自對應一張，沒湊滿、找不到、或抓表失敗都 fallback 回對應情境的預設圖（總覽拼貼格用 `event-og.png`，另外三種情境各有自己的預設圖）。`api/event-share.js` 只認永久ID，**不像機台 `api/share.js` 那樣保留 A 欄 fallback**（比照機台目前版本已拿掉 A 欄 fallback 的做法）。真人點擊會被立刻導回 `events-app.html?event=<永久ID>`（依 `from` 額外帶上 `&layout=list` 或 `&view=calendar`，讓背景版面跟分享者當初看到的一致），使用體驗不變。

`events-app.html` 載入時解析 `?event=` 也比照機台 `?id=` 的三段式判斷：永久ID精準比對成功才自動開啟活動詳情；比對失敗、退回比對到 A 欄流水號（舊格式連結）則安靜不顯示任何內容（因為無法確認 A 欄是不是還指向原本那個地點）；兩者都找不到才顯示「已下架」toast。三種結果對應三個 GA4 事件：`events_share_link_opened`／`events_share_link_legacy_fallback`／`events_share_link_target_missing`，詳見 `CLAUDE.md`／`spec.md`。

**v35 新增：搜尋結果分享連結也有預覽圖了**——`events.html` 過去是靜態檔案，`/events.html?q=...` 這類搜尋結果分享連結完全沒有 `og:image`；改法比照首頁 `app.html`／`api/index.js`：SPA 殼層改名 `events-app.html`，`vercel.json` 新增 `/events.html → /api/events` 的 rewrite，新增 `api/events.js` 動態產生 OG 標籤但回傳的仍是完整的 `events-app.html` 內容，不是導轉頁。

---

## 資料更新流程

1. 在 Google Sheet 新增或編輯資料（機台資料、活動資料分別在各自的分頁）
2. 網站重新整理後自動讀取，不需修改程式碼

### 新增圖片
1. 上傳圖片到 Cloudinary
2. 複製圖片網址
3. 貼到 Google Sheet M 欄（多張用逗號分隔）

### 程式碼更新
```bash
./push.sh "說明改了什麼"
```

push 至 GitHub 後 Vercel 自動重新部署，約 1 分鐘生效。

---

## 回報表單

社群回報新地點或資訊有誤：https://forms.gle/1yDKadx89DoesrSj7

---

## 設計文件

[查看完整設計迭代紀錄 →](https://www.notion.so/372feb89ce7e811c9a4efac174a5691f?source=copy_link)
