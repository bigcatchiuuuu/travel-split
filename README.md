# 旅費分帳

一起記旅費、自動換算台幣並分帳的網頁 App。可加到手機主畫面，離線也能記帳。

## 1. 設定 Firebase（同步用）

1. 到 https://console.firebase.google.com 建立專案（不需要 Google Analytics）。
2. **Authentication** → 開始使用 → 登入方式 → 啟用「**匿名**」。
3. **Firestore Database** → 建立資料庫 → 選離你近的地區（例如 `asia-east1` 台灣）→ 正式版模式。
4. Firestore 的「**規則**」分頁 → 貼上 `firestore.rules` 的全部內容 → 發布。
5. 專案設定 → 你的應用程式 → 新增網頁應用程式（`</>`）→ 複製 `firebaseConfig`，貼到 `config.js`。

`config.js` 裡的值是公開的識別資訊，可以放上網；資料由規則保護。沒有設定時，App 仍可單機使用。

## 2. 放上 GitHub Pages

儲存庫 Settings → Pages → Source 選「Deploy from a branch」→ `main` / `(root)` → Save。
免費方案的儲存庫要設為公開（Public）才能用 Pages。

## 3. 安裝到手機

- iPhone：用 Safari 開啟 → 分享 → 加入主畫面。
- Android：用 Chrome 開啟 → 選單 → 安裝應用程式。

iPhone 主畫面上的 App 和 Safari 資料是分開的：安裝後請在 App 裡「貼上邀請連結」加入旅程。

## 4. 拍收據（選用）

使用 Firebase AI Logic（Gemini Developer API 免費方案）與 App Check。

1. Firebase 主控台 → AI Logic → 開始使用 → 選 **Gemini Developer API**。
2. 建立 reCAPTCHA Enterprise **網站**金鑰，網域填 `<帳號>.github.io`，不要勾選核取方塊驗證。
3. Firebase 主控台 → App Check → 應用程式 → 用該金鑰註冊網頁應用程式。
4. 把網站金鑰填進 `config.js` 的 `siteKey`。

照片會傳給 Google 判讀；免費方案的內容可能被 Google 用來改善產品。

## 注意

- 拿到邀請連結的人都能看、改、刪這趟旅程的花費，請勿公開張貼。
- 只有建立旅程的那台裝置能永久刪除整趟旅程。
- 換手機前，先把旅程的邀請連結傳給自己，或下載備份。
- 修改程式後，把 `sw.js` 的 `CACHE` 版本號加一。
