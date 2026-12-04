# 買點 — Apple 全系列購買時機資訊站

替台灣消費者回答「現在買這台 Apple 產品，划不划算？」。每個系列只看最新一代，依
「台灣開賣至今天數 ÷ 歷代平均更新天數」加上下一代訊號自動判定，可由編輯覆寫並公開理由。

## 開發

```bash
npm install
npm run dev     # http://localhost:3000
npm run build
```

## 結構

- 分類與產品線一律照 Apple 台灣官網（apple.com/tw）的頂部導覽與各分類頁的產品導覽列，順序也一致：
  - Mac：MacBook Neo、MacBook Air、MacBook Pro、iMac、Mac mini、Mac Studio、Studio Display、Studio Display XDR
  - iPad：iPad Pro、iPad Air、iPad、iPad mini
  - iPhone：iPhone Duo、iPhone 18 Pro／Pro Max、iPhone Air、iPhone 17、iPhone 17e
  - Watch：Series 12、Ultra 4、SE 3（Nike、Hermès 為款式，不另列）
  - Vision：Apple Vision Pro
  - AirPods：AirPods 5、AirPods Pro 3、AirPods Max 2
  - TV 和家庭：Apple TV 4K、HomePod、HomePod mini
  - 配件：AirTag
  官網增減產品時，`PRODUCTS` 的項目與順序要跟著改。
  - `priceTW`：Apple 台灣官網一般售價（非教育價），包含 `from` 起價、`config` 起價規格、`variants` 主要版本、`url` 官網購買頁、`checked` 查價日。價格取自官網購買頁內嵌的商品資料（curl 抓 HTML，搜尋 `"prices"` 或 `NT$`），不用媒體或通路價。官網調價時要同步更新。
  - `priceHistory`：台灣官網起價變化紀錄（本站 2026-10-03 起）。每筆 `{ date, price, label, kind, vs? }`；`kind` 為 `start`（開始記錄）、`adjust`（官網調價，與前一筆比）、`newgen`（新一代，與上一代比；比較對象不同時用 `vs` 指定，例如 PROLED 14 吋 M5 Pro 比上一代非 OLED 14 吋 M5 Pro）、`basis`（比較基準改變，不算漲跌）。起價變動或新一代上市時，在陣列尾端新增一筆，舊紀錄不改。新一代的上市價與上一代上市價一律取自 Apple 台灣新聞稿（`source` 附連結）；上市後到 2026-10-03 之間發生、確切日期不明的調價用 `dateNote` 標示，不顯示在首頁卡片。查不到台灣官方價格的不補（例如 Pro Display XDR）。
  - **每個系列只列最新一代**：Apple 仍在販售的舊款（例如 iPhone 16）不列；新一代在台灣開賣後，就取代原本那一條。
- `lib/products.ts` — 產品資料（上市日、歷代平均、上一代、下一代訊號、覆寫）。改這裡就會改判定。
  - `releasedTW`／`history` 填台灣開賣日，也就是台灣第一天能正式購買的日期，預購不算。因 NCC 延後上市的 Mac／iPad，以台灣官網開放訂購日為準。不可填美國日期。
  - `avgDays` 一律用美國首發日計算。台灣常延後上市，用台灣日期會讓週期失真。
  - `next.expected` 必須是 `YYYY-MM-DD` 或 `null`；只有推估月份時，填該月中旬並在 `note` 註明「推估」。
  - 訊號 `signals` 必須附真實可查的來源與報導日期。
  - `summary` 會顯示在「小心／先別買／即將開賣」卡片的徽章旁，要寫成一般讀者看得懂的一句話，不要寫內部用語。
  - **新款已發表、台灣尚未開賣**時，一定要填 `announced`，包含 `name`、全球發表日 `date`、`twRelease`（未公布填 `null`）、`source`、`url`。填了之後判定自動變成「即將開賣」，卡片和產品頁上方會顯示「新款已發表：○○ 已於 MM/DD 發表 · 台灣尚未發售」，讓訪客知道已經有新款。台灣開賣後，把新款移進 `releasedTW`／`prev`／`history`，並刪掉 `announced`。
- `lib/verdict.ts` — 判定規則（企劃書 4.2）與天數計算；頁面每小時重算（ISR）。`pendingTW()` 判斷有沒有已發表、台灣尚未開賣的新款。
- **中英雙語**：中文版在 `/`、`/updates`、`/product/<slug>`；英文版同一頁加上 `/en` 前綴（`/en`、`/en/updates`、`/en/product/<slug>`）。內容都以台灣為準（Apple 台灣官網價、台灣開賣日），英文版是同一份資料的翻譯。
  - 路由用兩組 route group，各有自己的 root layout（`<html lang>` 不同）：`app/(zh)/…` 是中文版，`app/(en)/en/…` 是英文版。兩邊的 `page.tsx` 只是薄薄一層，實際頁面在 `components/pages/HomePage.tsx`、`ProductPage.tsx`、`UpdatesPage.tsx`，用 `locale` 參數切換語言。
  - `lib/i18n.ts` — `tr(locale, 中文)` 查英文、`localize(product, locale)` 把整筆產品資料換成英文、`href(locale, 路徑)` 加 `/en` 前綴、日期格式（`shortDate`、`longDate`、`md`、`ym`）。查不到翻譯時退回中文，不會壞頁。
  - `lib/i18n/en.json` — 資料內容（`lib/products.ts`、`lib/events.ts` 裡所有中文字串）的「中文原文 → 英文」對照表；`lib/i18n/ui.ts` — 介面文字（按鈕、標題、判定名稱、分類名）的對照表。
  - **資料只改中文那份**：`lib/products.ts`／`lib/events.ts` 仍是唯一來源；新增或修改中文字串後，要在 `lib/i18n/en.json` 補上同一句的英文（key 必須和中文一字不差）。
  - `scripts/pricecheck.py` — 每日檢查用：抓每條 `priceTW.url` 的官網購買頁，確認起價與主要版本價格都還在頁面上（`python3 scripts/pricecheck.py`）。
  - `scripts/check-en.mjs`（`npm run check:en`）— 列出還沒有英文的中文字串（資料與介面都查），有缺漏時 exit 1；`--json` 會輸出缺漏清單方便補翻。
  - `components/LangSwitch.tsx` — 頁首右上角與頁尾的「EN／中文」切換，連到另一種語言的同一頁。英文版頁首選單較長，隱藏選單小圖示並縮小間距（`.lang-en`）。
  - 每頁的 metadata 都有 `alternates.languages`（hreflang），`app/sitemap.ts` 列出兩種語言並互相標示；分享預覽圖兩種語言各一套（`lib/og-pages.tsx`）。
- `components/pages/HomePage.tsx`（`app/(zh)/page.tsx`、`app/(en)/en/page.tsx`）— 首頁：全系列最新一代卡片，可依分類切換。
- `components/Name.tsx` — 產品名稱排版：括號內（如「（M5 Pro／Max）」）不在字中間斷行；只在括號前或「／」後換行。顯示產品名稱的地方一律用 `<Name text={…} />`。
- `components/CategoryNav.tsx` — 分類切換（client component）：頂部選單與首頁分類列都連到 `/?cat=<分類>`（英文版 `/en?cat=<分類>`），首頁只顯示該分類的卡片（`.grid[data-filter]` 以 CSS 隱藏其他分類）。分類鍵沿用 `CATEGORY_LABEL`：iphone／ipad／mac／wear／home；不帶 `cat` 即為全部。
- `app/sitemap.ts`、`app/robots.ts` — 網站地圖與 robots（網址一律 `https://applenews.me`）。
- `app/(zh)/opengraph-image.tsx`、`app/(zh)/product/[slug]/opengraph-image.tsx`（英文版在 `app/(en)/en/…`）、`lib/og-pages.tsx`、`lib/og.tsx` — 分享預覽圖（1200×630）：產品頁含剪影、判定徽章與一句結論；中文字型從 Google Fonts 只抓用到的字。
- `lib/price.ts` — 由 `priceHistory` 算出每次變化的金額與百分比（`priceChanges`）、卡片用的「比上一代」（`genChange`，最近一次新一代上市價比較）與近 60 天官網調價（`recentChange`）與「+NT$1,000（+4.4%）」格式化。產品頁側欄顯示完整「起價變化」，首頁卡片顯示近 60 天的變化（漲紅、跌綠、不變灰）。
- `components/pages/UpdatesPage.tsx`（`app/(zh)/updates`、`app/(en)/en/updates`）— 「最近消息」頁：彙整所有產品線的 signals，依日期新到舊排列，同一則消息影響多條產品線時合併顯示；首頁發表倒數與頁尾有連結；同時列出台灣官網價格變化（「價」標記：舊價 → 新價、金額與百分比、比較對象、來源），資料取自 `priceHistory` 中有確切日期、且不早於最早一則消息的紀錄，上市後日期不明的調價不列入。頁首有「全部／價格變化／消息」篩選，用隱藏的 radio 加 CSS 切換（不需要 JavaScript，頁面仍是靜態產生），按鈕上顯示各類筆數；只看價格時沒有價格變化的日期整天隱藏。專用網址：`/updates#price` 只看價格變化、`/updates#news` 只看消息（`components/UpdatesFilterSync.tsx` 開頁時依網址勾選篩選，點按鈕時同步改網址，不會捲動頁面；其他或空白 # 顯示全部）。
- `lib/events.ts` — 即將到來的 Apple 發表會（日期、官方確認或媒體報導、來源、相關產品線）；過了日期自動從首頁消失。每日檢查時一併維護。
- `components/EventStrip.tsx` — 首頁「即將到來的發表」倒數區塊，連到相關產品頁。
- `components/pages/ProductPage.tsx`（`app/(zh)/product/[slug]`、`app/(en)/en/product/[slug]`）— 產品頁：判定、週期、Apple 台灣官網價（連到官網購買頁）、下一代訊號、規格建議、歷代上市時間；側欄「起價變化」底下有「看所有產品的價格變化 →」連到 `/updates#price`（用一般 `<a>` 整頁載入，打開時在頁首、已套用只看價格篩選）。
- `components/Icons.tsx` — 內嵌 SVG 圖示、`CATEGORY_ICON`（分類圖示）與自繪產品剪影（首頁卡片與產品頁的產品圖）。
- 產品圖：一律用 `components/Icons.tsx` 的 `DeviceIcon` 自繪線條剪影（`lib/products.ts` 每筆的 `icon`），全站統一風格。不用照片，也不用 Apple 官方產品照或 logo。新增產品線時，若沒有合適的剪影，就在 `DeviceIcon` 新增一個 kind。

台灣價格只放 Apple 台灣官網售價（`priceTW`）；通路價、降價曲線、電信方案不做。規格建議等尚未接資料的欄位以 `[ ]` 佔位。

## 部署

- Vercel 專案：`applenews-site`（team `virus11456s-projects`），已連上 GitHub `virus11456/applenews`（production branch `main`），push `main` 即自動部署，不需手動觸發。
- 正式網址：`https://applenews.me`；`www.applenews.me` 308 轉址到 apex；`applenews-five.vercel.app`、`applenews-site.vercel.app` 也指向同一專案。
- GitHub repo：`https://github.com/virus11456/applenews`（`main` 分支）。
- 英文版與中文版同一個專案、同一次部署：`https://applenews.me/en`。
- 舊專案 `applenews`（未接 Git、需手動部署）已於 2026-10-08 刪除，網域全部移到 `applenews-site`。

## 更新紀錄

- 2026-10-03：初版上線。首頁 12 條產品線（每系列最新一代）判定卡、產品頁、判定規則、SVG 圖示；首次部署到 Vercel。

- 2026-10-03：每張卡與產品頁首屏加入 Unsplash 照片（12 張），頁尾與產品頁標註出處。

- 2026-10-03：照片改走 `images.unsplash.com` CDN（原 `/download` 網址被機器人驗證擋，訪客看不到圖）；Studio Display 原圖其實是舊款 iMac，換成 Amanz 的 Studio Display 照（`l7JJMyHBKBU`）；12 張攝影師全部補齊並校正（AirTag 為 Onur Binay）。repo 推上 GitHub，並經 Vercel API 從 GitHub `main` 部署到 Production（`dpl_7Y2vQ51K8ECKobhbv3va4t8z8P5d`）。

- 2026-10-02：Vision Pro 改為台灣已販售。依 Apple 台灣新聞稿校正日期：M5 版 2025-11-28、第一代 2024-12-17（原本誤填美國日期）。歷代平均改用全球節奏 628 天，判定由「台灣尚未販售」變為「觀望」。

- 2026-10-02：全面查證 12 項產品（依據 Apple 台灣新聞稿與台灣、國際科技媒體）。
  - 多筆 `releasedTW`／`history` 原本誤用美國日期或預購日，已改為台灣開賣日。
  - `avgDays` 統一改用美國首發日重算。
  - 名稱補上晶片或代別，例如 iPad Air（M4）、MacBook Air（M5）、MacBook Pro（M5 Pro／Max）、Mac mini（M6／M5 Pro）。MacBook Pro 歷代補上 M5 基本款。
  - 下一代訊號修正：iPad Air M5、MacBook Air M6、MacBook Pro M6 基本款、Vision Pro 開發縮減、HomePod 不在 10/13 發表、Apple TV 訊號日期改為 9/30。
  - 刪除無來源的降價推論，以及已結束的 BTS 優惠說法。

- 2026-10-02：新增「新款已發表、台灣尚未發售」標示（`announced` 欄位）。卡片與產品頁顯示新款名稱、發表日與台灣狀態，判定自動改為「即將開賣」。週期圖註明平均天數以美國首發日計算。截至今天，12 條產品線都沒有已發表但台灣未開賣的新款。

- 2026-10-03：移除全部 Unsplash 照片，因為各張風格不一致。首頁卡片與產品頁改用統一的自繪剪影，頁尾改為註明「產品圖為本站自繪示意圖」。另新增 AirPods Pro、Watch Ultra、HomePod mini、Mac Studio、XDR 顯示器的剪影，供之後新增產品線使用。

- 2026-10-03：新增分類切換。頂部選單（iPhone／iPad／Mac／穿戴／居家與配件）與首頁產品列表上方的分類列都可以點選，點了之後只顯示該分類，選中的項目會反白。網址為 `/?cat=mac` 這類形式，可直接分享。手機版分類列可橫向捲動，選中的項目會自動捲到畫面內。

- 2026-10-03：新增 5 條產品線，共 17 條。資料皆經查證並附來源。
  - AirPods Pro 3（台灣 2025-10-31）
  - Apple Watch Ultra 4（2026-09-18）
  - Mac Studio（M5 Max／M5 Ultra，2026-09-22）
  - Studio Display XDR（2026-03-20，上一代為 Pro Display XDR）
  - HomePod mini（第一代 2020-11-16，傳 10/13 出第 2 代）

- 2026-10-03：確定產品圖全面改用自繪剪影（先前誤解為改回照片，`73feb5d` 已再還原）。17 條產品線都使用 `DeviceIcon`，新增的 5 條各有專屬剪影：mac-studio、watch-ultra、airpods-pro、display-xdr、homepod-mini。

- 2026-10-03：手機（iPhone 375／390）、iPad（直 820／橫 1180）、電腦（1440）排版全面檢查並修正，所有頁面都沒有橫向溢出。
  - 產品名稱不再在括號中間斷行（新增 `Name` 元件）。
  - 產品頁日期不再拆成兩行。
  - 卡片狀態說明在窄卡片時改到徽章下方。
  - 分類列改為自動換行，不再需要橫向滑動。
  - 多行標題的圖示對齊第一行。
  - 「產品週期」的標籤在 900px 以下改到長條上方。
  - 標題使用 `halt` 收窄全形標點。
- 2026-10-03：新建 Vercel 專案 `applenews-site` 並連上 GitHub，push `main` 即自動部署。

- 2026-10-03：卡片文字改成白話，避免誤會。
  - 徽章旁的說明：「可以買／觀望」顯示判定理由，例如「剛更新，離下一代最遠」；「小心／先別買／即將開賣」顯示該產品的一句話結論 `summary`。
  - 不再顯示「尚無訊號」「編輯覆寫」這類字。
  - 「下一代預期」沒有可靠消息時整行不顯示。

- 2026-10-03：週期進度數字改為照實顯示，可以超過 100%，例如 Apple TV 為 149%；進度條最多畫滿。超過平均時加註「已超過平均週期 N 天」。首代產品（如 HomePod mini）不再顯示 0%，改為「首代」，並註明無法計算週期。程式見 `lib/verdict.ts` 的 `pct`（進度條寬度）、`pctLabel`（顯示數字）、`overdueDays`。

- 2026-10-03：iPhone 拆成 5 條產品線，共 21 條。
  - iPhone 17（數字版，台灣 2025-09-19）：判定「小心」。iPhone 18 據 Bloomberg 報導延到 2027 年上半年。
  - iPhone 18 Pro、iPhone 18 Pro Max（台灣 2026-09-18）。
  - iPhone Air（第一代，2025-09-19）：Air 2 傳 2027 年上半年推出。
  - iPhone Duo：首款折疊 iPhone，9/9 發表，台灣首波，10/16 晚上 8 點預購、10/23 開賣，用 `announced` 標示。
  - 新增剪影：phone-max、phone-air、phone-fold。
  - 尚未開賣的產品，卡片改顯示「未開賣」「預計開賣」，不顯示週期進度。第一代產品的徽章說明改用 `summary`。

- 2026-10-03：分類與產品線改為完全照 Apple 台灣官網，共 8 類 29 條。
  - 8 類：Mac、iPad、iPhone、Watch、Vision、AirPods、TV 和家庭、配件。
  - 新增 9 條，皆附台灣與美國歷代日期查證：MacBook Neo、iMac（M4）、iPad Pro（M5）、iPad（A16）、iPad mini（A17 Pro）、iPhone 17e、iPhone 16、Apple Watch SE 3、AirPods Max 2。
  - iPhone 18 Pro 與 Pro Max 依官網合併為一條。
  - 卡片新增「歷代上市」時間軸：每一代的上市年月與間隔月數，原本的「上一代」併入其中。
  - 頂部選單改為 1240px 以上才顯示，較窄時用分類列切換。

- 2026-10-03：移除標題括號的負邊距。iPhone Safari 會用 `halt` 把全形括號縮窄，再加上負邊距會讓括號蓋住前一個字，例如顯示成「iPad Ai(M4)」。

- 2026-10-03：每個系列只列最新一代，移除仍在販售的舊款 iPhone 16，現在共 28 條。逐條檢查其餘產品線，皆為各自系列的最新一代。

- 2026-10-03：台灣價格改為只列 Apple 台灣官網售價。
  - 28 條產品線全部填入起價與主要版本價格，2026-10-03 直接取自官網購買頁。
  - 卡片顯示「官網價 NT$… 起」；產品頁顯示起價、主要版本，以及「到 Apple 台灣官網購買」按鈕。
  - 拿掉通路價格表、降價曲線、電信方案這三個佔位區塊。
  - 備註：Vision Pro 官網現價為 NT$129,900 起（256GB），高於發表時的 NT$119,900。

- 2026-10-04：每日檢查。官網 28 條產品線的清單與價格都沒有變動。MacBook Pro 新增 Bloomberg 10/1 訊號：OLED 觸控螢幕高階款（M5 Pro／Max，14、16 吋）最快 10 月、可能 11 月推出；結論改為「不管買哪一款都建議先等等」。

- 2026-10-31：修正分享預覽圖建置失敗：Vercel 建置時 Google Fonts 偶爾下載失敗，原本會傳空字型清單導致整個部署失敗；改為重試三次，仍失敗就用 next/og 內建字型。
- 2026-12-04：每日檢查。Mac Studio、Studio Display XDR：MacRumors 12/3 報導部分 M5 Pro／Max／Ultra Mac 接 120Hz 以上外接螢幕捲動卡頓（M6 不受影響，Apple 調查中，可暫改 60Hz），兩條 reasons 加上提醒；順手把過期的「至今不到兩週」「週期進度不到一成」改成不會過期的寫法。iPhone 20 Pro 鈦金屬傳聞（鈦粉訂單增加）屬推測，未新增。中英文同步。官網產品線與 28 條價格都沒有變動。
- 2026-12-03：每日檢查。iPhone Duo：Bloomberg 12/2（MacRumors 轉述）報導內螢幕維修零件短缺，直營店缺料時可能改換新機或需等待，reasons 補上（順手刪掉多餘的逗號）。iPhone 18 Pro：韓國爆料者 yeux1122（Naver）稱 2027 年 Pro 做不到全無邊框、保留縮小的動態島，新增 C 級訊號。中英文同步。官網產品線與 28 條價格都沒有變動。
- 2026-12-02：每日檢查。iPhone 17：微博爆料者「定焦數碼」（MacRumors 12/1 轉述）稱 iPhone 18 搭 A20＋9GB 記憶體但製程與做工降級、向 18e 看齊，新增 C 級訊號。iPhone 17e：Sonny Dickson 模型機顯示 18e 可能首次加入動態島（16e、17e 都曾傳過未實現），新增 C 級訊號。中英文同步。另把價格檢查腳本存進 repo（`scripts/pricecheck.py`），避免暫存區被清掉。官網產品線與 28 條價格都沒有變動。
- 2026-12-01：每日檢查。Apple 11/30 推出 (RED) 紅色版（MacRumors 11/30），台灣官網已上架 AirPods Max 2 與 HomePod mini 2 紅色版、價格與一般版相同；兩條 reasons 從「可能推出、台灣未知」改為已上架。HomePod mini 2：HomePod 軟體 27.3 測試版開放 Siri AI 測試、正式版預計 12 月（MacRumors 11/30），reasons 更新。中英文同步更新（`npm run check:en` 缺 0 個）。官網產品線與 28 條價格都沒有變動。
- 2026-11-30：新增英文版（applenews.me/en）。全站頁面（首頁、產品頁、最近消息、分享預覽圖、網站地圖）都有英文；內容仍以台灣為準。資料只維護中文一份，英文用 `lib/i18n/en.json` 對照表翻譯（目前 377 句資料、約 100 句介面全部有英文），`npm run check:en` 檢查漏翻；每頁有 EN／中文切換與 hreflang。路由改成 `app/(zh)` 與 `app/(en)/en` 兩組，頁面內容搬到 `components/pages/`。
- 2026-11-29：每日檢查。iPhone Duo：MacRumors 11/28 報導維修零件到位後，Apple 對內螢幕裂痕改為先維修、修不好才換新（原本直接換整支），reasons 同步改寫。官網產品線與 28 條價格都沒有變動。
- 2026-11-28：每日檢查。iPhone 17、iPhone 17e：微博爆料者「定焦數碼」（MacRumors 11/27 轉述）稱 iPhone 18／18e 量產延到元旦前後，Gurman 仍說 2027 年 2–3 月推出、上市初期可能缺貨，各新增一則 C 級訊號，預估日期不變。11/27 無變動。官網產品線與 28 條價格都沒有變動。
- 2026-11-26：每日檢查。MacBook Air：Gurman（Power On 11/25，MacRumors 轉述）稱大改款（可能 OLED）要到 2027 年底或 2028 年，明年初 M6 版外觀不變，新增 B 級訊號。官網產品線與 28 條價格都沒有變動。
- 2026-11-25：每日檢查。Engadget 設計圖（MacRumors 11/24 轉述，單一供應鏈來源）：iPhone 18e 改 iPad Pro 風格鏡頭模組（仍單鏡頭）、iPhone Air 2 並排雙鏡頭且鏡頭凸起加厚，iPhone 17e、iPhone Air 各新增 C 級訊號。紅色版產品清單更新為 AirPods Max 2、HomePod mini 2 與兩款配件，已在 11/24 加註，不再更動。官網產品線與 28 條價格都沒有變動。
- 2026-11-24：每日檢查。Gurman（Bloomberg，MacRumors 11/23 轉述）報導 12/1 前後可能推出 HomePod mini 2 與 AirPods Max 2 的 (PRODUCT)RED 紅色版，只換顏色；兩條在 reasons 加註（不列為下一代訊號，避免誤解為新款）。官網產品線與 28 條價格都沒有變動。
- 2026-11-23：每日檢查。Gurman（Bloomberg Power On 11/22，MacRumors 轉述）：2027 年 2–3 月第一波推出 iPhone 18、iPhone 18e、入門 iPad、MacBook Neo、MacBook Air（M6），iPhone Air 2、iPad Air、iPad Pro 為稍晚的第二波；8 條產品各新增一則 B 級訊號（同一段文字，最近消息頁合併顯示），預估日期不變。11/21 的檢查延遲送達、與 11/22 合併執行，兩天皆無變動。官網產品線與 28 條價格都沒有變動。
- 2026-11-20：每日檢查。iMac：韓國 The Elec（MacRumors 11/19 轉述）稱 Apple 考慮延後或取消原傳 2029–2030 年的 OLED iMac，新增 C 級訊號（iMac 第一則訊號，下一代時程仍未定）。Apple 黑色星期五禮品卡活動（11/27–30）報導未列台灣，未寫入。官網產品線與 28 條價格都沒有變動。
- 2026-11-19：每日檢查。韓國 ETNews（MacRumors 11/18 轉述）：iPhone 18 與 iPhone Air 2 面板 12 月底到 1 月初量產、推估 2027 年 3 月推出，Air 2 沿用第一代螢幕規格；iPhone 17、iPhone Air 各新增 B 級訊號並更新 reasons。iPhone Duo：數碼閒聊站稱 Duo 2 工程機仍為側邊 Touch ID、螢幕尺寸不變，新增 C 級訊號。iPhone 20 Pro 鈦金屬邊框傳聞為工程機階段，未新增。官網產品線與 28 條價格都沒有變動。
- 2026-11-17：每日檢查。依 Gurman 11/15 的 2027 新品清單（MacRumors 11/16 整理）：iPhone 18 Pro 新增 B 級訊號（20 週年 Pro 換 A21 Pro、四邊曲面玻璃、iPhone X 以來最大改款）並在 reasons 提醒可考慮等待；MacBook Air 新增 B 級訊號（清單含 M6 版）；Apple Watch 新增 C 級訊號（Series 13 改錶帶連接方式，未具名爆料）。iPhone Duo 相機解鎖仍在 iOS 27.3 測試版，正式推出再寫入。官網產品線與 28 條價格都沒有變動。
- 2026-11-16：每日檢查。iPhone Duo：Gurman（Bloomberg，MacRumors 11/15 轉述）稱之後的 Duo 會加入 Face ID、動作按鈕、望遠鏡頭並更輕薄，但 Face ID 可能延到 Duo 3；新增 B 級訊號，next 說明與 summary 同步改寫。官網產品線與 28 條價格都沒有變動。
- 2026-11-14：每日檢查。iPhone Duo：reasons 加入 CNET 摺疊測試結果（MacRumors 11/13：超過 45 萬次仍可使用、約 39 萬次後轉軸變鬆）。HomePod mini 2：MacRumors 11/13 報導 27.2.1 更新仍未開放 Siri AI、Apple 未給時程，reasons 補上。TV 與家庭頁已不再顯示「預訂」，確認 Apple TV 4K 11/13 開賣。Gurman 再提 iPhone 18／18e 2027 春季推出，與既有訊號一致，未新增。官網產品線與 28 條價格都沒有變動。
- 2026-11-13：每日檢查。Apple TV 4K（第 4 代）今天在台灣開賣：台灣官網購買頁標示「11 月 13 日開始發售」，與 releasedTW 一致，判定自動轉為開賣後的結果；summary／reasons 從「已開放預購、11/13 開賣」改寫成開賣後的說法。官網產品線與 28 條價格都沒有變動。
- 2026-11-11：每日檢查。iPad Air：DigiTimes（MacRumors 11/10 轉述）報導兩種尺寸 2027 年上半年改 OLED、三星顯示器為主要供應商，與 Gurman 11/1 時程一致，新增 B 級訊號並更新 reasons。官網產品線與 28 條價格都沒有變動。
- 2026-11-10：每日檢查。iPhone 17e：微博爆料者「定焦數碼」（MacRumors 11/9 轉述）稱 iPhone 18e 改 6.3 吋螢幕、4,430 mAh 電池，與數碼閒聊站說法矛盾，新增 C 級訊號並在 reasons 註明未證實；「週期進度約五成」改成不會過期的寫法。HomePod mini 2：MacRumors 11/9 報導當 Mac 預設喇叭時連線不穩、Apple 未回應，reasons 加上購買提醒。官網產品線與 28 條價格都沒有變動。
- 2026-11-07：每日檢查。iPhone 18 Pro：微博爆料者 Instant Digital（MacRumors 11/6 轉述）稱 2027 年下半年的 iPhone 拿掉動作按鈕、功能併入相機控制鍵，新增 C 級訊號。台灣官網 Mac、iPad 頁已不再顯示「預訂」，確認 MacBook Pro、iMac、iPad mini 11/6 開賣。官網產品線與 28 條價格都沒有變動；Apple TV 4K 仍是預購（11/13 開賣）。
- 2026-11-06：每日檢查。MacBook Pro（PROLED XDR／M6 基本款）、iMac（M6）、iPad mini（A20 Pro）今天在台灣開賣：台灣官網購買頁標示「11 月 6 日開始發售」，與 releasedTW 一致，判定自動轉為「可以買」；summary／reasons 從「已開放預購、11/6 開賣」改寫成開賣後的說法。HomePod mini 2（10/30 已開賣）的 summary 同樣改寫。官網產品線與 28 條價格都沒有變動；Apple TV 4K 仍是預購（11/13 開賣）。
- 2026-11-05：每日檢查。iPhone 18 Pro：微博爆料者「數碼閒聊站」（9to5Mac 11/4 轉述）稱明年 Pro 改四邊曲面螢幕但仍保留挖孔（動態島），新增 C 級訊號；順手修正 summary／reasons 過期的「至今約兩週」「還有約 11 個月」，改成不會隨時間過期的寫法；Apple Watch Series 12、Ultra 4、AirPods 的「至今約兩週」也一併改掉。MacBook Pro 觸控／非觸控合併、MacBook Neo 2 出貨預測為既有消息的延伸，未新增。官網產品線與 28 條價格都沒有變動。
- 2026-11-04：每日檢查。iPhone 17：微博爆料者「數碼閒聊站」（MacRumors 11/3 轉述）稱 iPhone 18 電池比 iPhone 17 大、售價可能調漲，2027 年上半年與 iPhone 18e、iPhone Air 2 一起推出；新增 C 級訊號並在 reasons 註明單一來源、漲價幅度與地區不明。官網產品線與 28 條價格都沒有變動。
- 2026-11-03：每日檢查。MacBook Pro：Gurman（Bloomberg Power On 11/1，9to5Mac 轉述）稱 2027 年推出改用新薄型設計的 M7 基本款與第二代觸控版（M7 Pro／Max），新增 B 級訊號，next 說明與 reasons 改為「2027 年」（各次報導時間點不一，不再寫死年底）。iPhone Duo：Apple 執行長 Ternus 11/2 財報後受訪（Reuters／MacRumors）稱仍缺貨、無法預估何時供需平衡，內螢幕問題退回比例很小並提供換新，新增 A 級訊號並更新 reasons。官網產品線與 28 條價格都沒有變動。
- 2026-11-02：每日檢查。Gurman（Bloomberg Power On，MacRumors 11/1 轉述）：Apple 計畫 2027 年上半年推出新款 iPad Air（改 OLED）、iPad Pro（加均熱板）與入門 iPad；三條各加一則 B 級訊號並更新 reasons，預估日期不變。官網產品線與 28 條價格都沒有變動；HomeView 台灣官網仍未上架，不列。
- 2026-10-31：產品頁「起價變化」底下加上「看所有產品的價格變化 →」，連到最近消息頁的只看價格變化（/updates#price）。
- 2026-10-31：「最近消息」篩選加上專用網址：applenews.me/updates#price 打開就只看價格變化，#news 只看消息；點篩選按鈕時網址會跟著變，可以直接複製分享。
- 2026-10-31：「最近消息」頁加入篩選：全部／價格變化／消息，按鈕顯示筆數（目前 56／24／32）。手機上漲跌金額改為不斷行，避免「價格不變」被拆成兩行。
- 2026-10-31：「最近消息」頁加入台灣官網價格變化：新一代上市價與官網調價會和消息一起依日期排列，標「價」，顯示舊價 → 新價、漲跌金額與百分比、比較對象與來源連結（目前 24 筆）。上市後日期不明的調價不列入，避免看起來像最近才變。
- 2026-10-31：產品頁側欄官網價下方新增「比上一代」醒目區塊（金額與百分比，附「以上市價比較」說明；首代標示「首代，無上一代」）。
- 2026-10-31：首頁卡片新增「比上一代」一列（新一代上市價比上一代的金額與百分比，首代標「首代，無上一代」）；原「價格變化」改名「最近調價」，只顯示近 60 天的官網調價。
- 2026-10-31：起價變化補上 20 款「新一代比上一代」：上市價皆取自 Apple 台灣新聞稿並附來源連結。漲：Mac mini +50.3%、Mac Studio +25.0%、Studio Display +15.3%、iPhone 18 Pro +12.5%、Apple Watch Series 12 +7.8%、Ultra 4 +3.7%、MacBook Air +2.9%；降：iPad −20.1%、HomePod −6.1%、iPad Pro −5.7%、AirPods Max −2.7%；不變：iPad Air、iPhone 17、iPhone 17e、Watch SE、Vision Pro、AirPods、AirPods Pro、AirTag。另標出上市後的官網調價（日期不明）：MacBook Air、iPad Pro、iPad Air、iPad、iPhone 17、iPhone 17e、Vision Pro、HomePod。Studio Display XDR 的上一代 Pro Display XDR 查無台灣官方價；iPhone Duo、iPhone Air 為首代。
- 2026-10-31：新增「起價變化」：28 條產品加上 `priceHistory`（依 git 紀錄回填 10/03 起的實際變動），產品頁顯示每次變化的金額與百分比、比較對象，首頁卡片顯示近 60 天變化。目前有變化的：MacBook Neo +NT$1,000（+4.4%，官網調價）、iPad mini +NT$3,000（+15.1%）、Apple TV 4K +NT$3,000（+43.5%）、HomePod mini +NT$800（+20.1%）、MacBook Pro PROLED +NT$13,000（+15.3%，比非 OLED M5 Pro）、iMac 與 M6 MacBook Pro 基本款價格不變。
- 2026-10-31：每日檢查。MacBook Pro（PROLED XDR）在台灣官網上架獨立購買頁（buy-mac/macbook-pro-proled-xdr），價格與新聞稿一致；priceTW 改指向該頁、起價改為 PROLED 14 吋 M5 Pro NT$97,900（M6 基本款 NT$64,900 寫在 summary／reasons）。iPhone Duo reasons 更新：Apple 已承認少數內螢幕裂痕並通知直營店維修或換新（MacRumors 10/30）。其他價格無變動。
- 2026-10-29：每日檢查。Apple 10/28 發表配備 PROLED XDR（串聯式 OLED 觸控）顯示器的 MacBook Pro：MacBook Pro 改為新一代並填 announced（台灣 10/30 預購、11/6 開賣），官網價依 Apple 台灣新聞稿：PROLED 14 吋 M5 Pro NT$97,900、16 吋 NT$114,900、14 吋 M5 Max NT$152,900，起價仍為 M6 14 吋 NT$64,900；avgDays 依美國首發日重算（274 天）；下一代改為 M7 Pro／Max（2027 年底，B）。其他價格無變動。
- 2026-10-28：每日檢查。Apple 10/27 發表 M6 14 吋 MacBook Pro 與 M6 iMac（台灣 10/29 凌晨 1:10 預購、11/6 開賣）。iMac 改為新一代並填 announced，官網價 NT$49,900／57,900，avgDays 依美國首發日重算（665 天）；MacBook Pro 官網起價改為 M6 14 吋 NT$64,900、新增 A 級訊號、改寫 summary／reasons（OLED 高階款仍待 10/28）。MacBook Neo 台灣官網調漲 NT$1,000（NT$23,900／26,900）。10/28 倒數只留 MacBook Pro。MacBook Neo 新增 Gurman 10/27 訊號：第二代 2027 上半年。其他價格無變動。
- 2026-10-27：每日檢查。Apple 10/26 提前發表 iPad mini（A20 Pro、8.5 吋 OLED）：iPad mini 改為新一代並填 announced（台灣 10/29 凌晨 1:10 預購、11/6 開賣），官網價改為 NT$22,900 起（台灣官網已不再列出舊款），history 與 avgDays 依美國首發日重算（930 天）；10/28 倒數移除 iPad mini。HomePod mini 2 reasons 補上 Apple 10/26 宣布 Siri AI 繁體中文年底前推出。其他 27 條價格無變動。
- 2026-10-26：每日檢查。官網產品線與 28 條價格都沒有變動。iPhone Duo reasons 新增提醒：首批用戶回報螢幕沿折痕裂開，iFixit 拆解發現灰塵進入轉軸可能造成損傷（MacRumors／9to5Mac 10/25）。
- 2026-10-23：每日檢查。官網產品線與 28 條價格都沒有變動。iPhone Duo 今天台灣開賣（判定自動轉為一般判定）；新增下一代訊號：Gurman 10/22 稱 iPhone Duo 2 原型機測試螢幕下 Face ID、預計明年秋天，並考慮加大內螢幕；summary 改寫。
- 2026-10-22：每日檢查。官網產品線與 28 條價格都沒有變動。iPhone Duo reasons 更新：Apple 向 MacRumors 證實台灣直營店開賣日不提供現場購買，需線上預約取貨時段（MacRumors 10/21）。
- 2026-10-20：每日檢查。官網產品線與 28 條價格都沒有變動。Apple（Joswiak）10/19 預告下週「Pro and Tell」發表，媒體 10/28 受邀體驗：MacBook Pro、iMac、iPad mini 下一代預期日改為 2026-10-28 並升為 A 級、改寫 summary／reasons；首頁倒數改為 10/28「官方確認」。iPhone Duo reasons 改為台灣官網「現僅供線上預訂、每人限購兩部」與日韓不提供現場購買。
- 2026-10-18：每日檢查。官網產品線與 28 條價格都沒有變動。iPhone Duo reasons 修正：拿掉「開賣日到直營店碰運氣」，改為 MacRumors 10/17 報導美國直營店開賣日很可能沒有現場現貨。
- 2026-10-17：每日檢查。官網產品線與 28 條價格都沒有變動。iPhone Duo summary／reasons 補上供貨狀況：Apple 向 FT 表示預購需求「非常驚人」，美國官網出貨已排到 2027 年 1 月（MacRumors 10/16）。
- 2026-10-16：每日檢查。官網產品線與 28 條價格都沒有變動。Bloomberg 10/15：Apple 邀媒體參加 10/28 發表體驗、新 MacBook Pro 可能 11/6 美國開賣、OLED MacBook Pro 的 M7 要到 2027 年底（MacBook Pro、iMac 新增訊號，10/27 倒數說明更新）；iPad mini 新增 A 級訊號（Apple 法國法規網站出現新聰穎雙面夾 A3632）。
- 2026-10-14：每日檢查。Apple 10/13 發表 Apple TV 4K（第 4 代）與 HomePod mini 2：兩條改為新一代並填 announced（台灣 10/15 預購；Apple TV 11/13、HomePod mini 10/30 開賣），官網價改為 NT$9,900、NT$4,790（台灣官網已不再列出舊款），history 與 avgDays 依美國首發日重算（Apple TV 1113 天、HomePod mini 2174 天）。HomeView 台灣未開賣、不列。HomePod（大）新增 C 級訊號。其他 26 條價格無變動。
- 2026-10-13：每日檢查。官網產品線與 28 條價格都沒有變動。10/27 發表倒數說明補上 Bloomberg 10/12 報導：洛杉磯兩天媒體體驗活動、無直播。
- 2026-10-12：每日檢查。官網產品線與 28 條價格都沒有變動。新增 Bloomberg（Gurman）10/10–11 訊號：Apple TV 4K（A19）與 HomePod mini（S10）10/30 美國開賣；OLED iPad mini 會明顯漲價（iPad mini reasons 同步補充）；入門 iPad 延到 2027 年初；iPad Air 2027 年改 OLED；M7 入門 MacBook Pro 2027 春季換新設計。10/13 發表倒數說明補上 10/30 開賣。
- 2026-10-09：新增「最近消息」頁（/updates），彙整所有產品線的下一代消息與來源，並加入 sitemap。
- 2026-10-09：Google 搜尋與分享：新增 sitemap.xml、robots.txt、每頁 canonical 網址；新增分享預覽圖（貼到 LINE／FB 會顯示產品剪影、判定與結論）。
- 2026-10-09：首頁新增「即將到來的發表」倒數：10/13「Welcome home」（官方確認：Apple TV 4K、HomePod mini）、10/27 Mac 與 iPad mini（Bloomberg 報導：MacBook Pro、iMac、iPad mini）。
- 2026-10-09：移除尚未實作功能的宣稱：首頁與產品頁的訂閱／LINE 區塊、頁首「訂閱提醒」、產品頁「NCC 認證監看中」、假的「判定紀錄」（改成歷代上市時間表）、頁尾無作用連結；判定說明改為實際的每日檢查方式；無訊號時改顯示「目前沒有關於下一代的可靠消息」；頁尾價格說明改為以 Apple 台灣官網為準。
- 2026-10-09：每日檢查。官網產品線與 28 條價格都沒有變動。Apple 官方預告 10/13「Welcome home」家庭產品發表：Apple TV 4K、HomePod mini 新增 A 級訊號（HomePod mini 下一代升為 A 級）。Bloomberg 10/8 報導 OLED 觸控 MacBook Pro、M6 MacBook Pro、OLED iPad mini、M6 iMac 約 10/27 發表：三條預期日改為 2026-10-27 並改寫 summary／reasons。
- 2026-10-08：每日檢查，官網產品線、價格與新聞皆無變動。刪除舊 Vercel 專案 `applenews`，`applenews.me`、`www.applenews.me`（308 轉址）、`applenews-five.vercel.app` 移到 `applenews-site`，之後 push `main` 即自動上線。
- 2026-10-07：每日檢查。官網產品線與 28 條價格都沒有變動。HomePod mini 新增訊號（海外官網出貨拉長到 8 週、部分顏色缺貨）；Apple TV 4K 新增四顆 HomePod 環繞音效程式碼；MacBook Pro 新增 macOS 27.2 Dock 長按觸控動畫。
- 2026-10-06：每日檢查。官網產品線與 28 條價格都沒有變動。Apple TV 4K 新增 A 級訊號（tvOS 27.2 beta 3 出現 Apple Intelligence 設定）；MacBook Pro 新增 C 級訊號（macOS 27.2 beta 3 觸控手勢程式碼，也可能只是 Sidecar）。
- 2026-10-05：每日檢查。官網產品線與 28 條價格都沒有變動（Mac 頁導覽把兩款顯示器合併成「顯示器」入口，兩款仍在販售）。Apple TV 4K、HomePod mini 新增 Bloomberg 10/4 訊號：Apple 計畫 10/13 舉辦發表活動。

## 維護約定

每次改動（功能、資料、部署方式）都同步更新本 README 的「結構」「部署」「更新紀錄」。

中英同步：每次改 `lib/products.ts`／`lib/events.ts` 的中文，都要在 `lib/i18n/en.json` 補上對應英文；改了頁面文字要補 `lib/i18n/ui.ts`。commit 前跑 `npm run check:en`，必須顯示缺 0 個。
