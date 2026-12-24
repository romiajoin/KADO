// work-aliases.js — 作品的別名：搜尋別名也找得到（機台頁、活動頁），機台作品頁（/places/ip/…）的標題與網址也會用到。
// 左邊要跟試算表「作品」欄的寫法完全一樣；右邊放大家會用、但不包含在正式名稱裡的說法（「咒術」已經包含在「咒術迴戰」裡，不用列）。
// 伺服器端（api/_lib/works.js）會把大括號裡的內容當成 JSON 讀取，所以一律用雙引號，裡面不要寫註解，最後一筆後面不要加逗號。
export const WORK_ALIASES = {
  "ONE PIECE": ["海賊王", "航海王"],
  "HUNTER×HUNTER": ["獵人"],
  "Marvel": ["漫威"],
  "鏈鋸人": ["電鋸人", "Chainsaw Man"],
  "鋼之鍊金術師": ["鋼鍊"],
  "家庭教師HITMAN REBORN!": ["家教"],
  "我的英雄學院": ["我英"],
  "關於我轉生變成史萊姆這檔事": ["轉生史萊姆"],
  "名偵探光之美少女": ["光美", "PreCure"],
  "少女樂團 吶喊吧": ["Girls Band Cry", "GBC"],
  "膽大黨": ["Dandadan"],
  "戀上換裝娃娃": ["更衣人偶墜入愛河"],
  "數碼寶貝": ["數碼暴龍", "Digimon"],
  "加速世界": ["Accel World"],
  "來自深淵": ["Made in Abyss"],
  "排球少年！！": ["Haikyu"],
  "Re:從零開始的異世界生活": ["Re:Zero"],
  "世界計畫": ["Project Sekai", "PJSK"],
  "BanG Dream!": ["邦邦"],
  "初音未來": ["Hatsune Miku"],
  "蜘蛛人": ["Spider-Man"],
  "小熊維尼": ["Winnie the Pooh"],
  "小小兵": ["Minions"],
  "奧特曼": ["超人力霸王", "鹹蛋超人", "Ultraman"],
  "吉伊卡哇": ["Chiikawa"],
  "寶可夢": ["神奇寶貝", "Pokemon"],
  "新世紀福音戰士": ["EVA"],
  "女神異聞錄": ["Persona"],
  "文豪Stray Dogs": ["文豪野犬"],
  "Snoopy": ["史努比"],
  "MOOMIN": ["嚕嚕米"],
  "Hello Kitty": ["凱蒂貓"],
  "Fate/Grand Order": ["FGO"],
  "Final Fantasy": ["太空戰士"],
  "貓貓蟲咖波": ["Capoo"],
  "薩爾達傳說": ["Zelda"],
  "哈利波特": ["Harry Potter"]
};

// names：作品名稱陣列 → 這些作品的所有別名
export const aliasesOf = (names) => names.flatMap((name) => WORK_ALIASES[name] || []);
