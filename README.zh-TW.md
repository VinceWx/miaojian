<div align="center">

<img src="docs/logo.png" width="96" alt="喵簡" />

# 喵簡

**把經歷寫成讓人記住的簡歷**

純前端的簡歷編輯與 A4 排版工具：真實分頁預覽、所見即所得編輯、一鍵匯出可列印的向量 PDF。

**線上預覽：<https://vincewx.github.io/miaojian/dist/#/>**

[简体中文](README.md) | [繁體中文](README.zh-TW.md) | [English](README.en.md) | [日本語](README.ja.md)

![Vue](https://img.shields.io/badge/Vue-3.5-42b883?logo=vue.js&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-6-646cff?logo=vite&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-111111)

</div>

---

## 這是什麼

寫簡歷最耗時的不是內容，而是排版：改一個字整頁重排，換個裝置行寬又變了，匯出的 PDF 和螢幕上看到的永遠對不上。

喵簡解決的就是這件事——**預覽裡的每一頁，就是匯出後的每一頁**。

- 不需要註冊、不需要後端，資料留在你自己的瀏覽器裡
- 分頁由真實的 DOM 測量驅動，列表項不會被攔腰截斷，標題不會孤懸在頁底
- 匯出的是向量 PDF（文字可選取、連結可點），也可以匯出高解析 PNG
- 建置產物是**單一 HTML 檔案**，雙擊即可離線執行，可以直接發給別人用

## 截圖

| 首頁 | 編輯器 |
| --- | --- |
| <img src="docs/screenshots/home.png" alt="首頁" /> | <img src="docs/screenshots/editor.png" alt="編輯器" /> |

| 深色主題 | 模板 |
| --- | --- |
| <img src="docs/screenshots/editor-dark.png" alt="深色主題" /> | <img src="docs/screenshots/templates.png" alt="模板" /> |

| 關於（3D 識別證） | 定價 |
| --- | --- |
| <img src="docs/screenshots/about.png" alt="關於" /> | <img src="docs/screenshots/pricing.png" alt="定價" /> |

## 功能特性

**排版**

- 真實 A4 分頁：850px 設計稿整頁映射到 A4，列印與預覽完全一致
- 密度三檔：緊湊（約 7.5pt 內文，目標 2 頁）/ 標準（約 9pt）/ 寬鬆
- 列表項整體不跨頁、標題不孤懸；支援「整章禁止跨頁」「從此處分頁」
- 3 套主題配色 + 10 個推薦色 + 自訂顏色，5 套系統字型
- 頁面設定：頁邊距、行高、間距、頁首頁尾開關

**編輯**

- 模組樹：模組 → 子項，點父模組看內容列表，點子項只編輯這一項
- TipTap 富文本：粗體 / 斜體 / 底線 / 文字顏色 / 字級 / 連結 / 列表 / 對齊 / 插圖 / 清除格式
- 圖示：內建 177 個開源 SVG（Lucide + Simple Icons），支援搜尋分頁，也可貼上自訂 SVG
- 模組支援拖曳排序、顯示隱藏開關、刪除確認
- 四個板塊可收合、可拖曳調整寬度，寬度與折疊狀態會被記住
- 「點選定位」開關：點擊預覽裡的任意內容，自動跳到對應模組與編輯區塊並高亮
- 復原 / 重做、自動儲存、多份簡歷管理（複製 / 重新命名 / 刪除）

**匯出**

- PDF：走瀏覽器列印面板，向量文字、連結可點，紙張精確 A4
- 圖片：逐頁 PNG（3 倍解析度）或整張長圖
- JSON：匯入 / 匯出簡歷資料，方便備份與搬移

**AI**

- OpenAI 相容介面，內建 6 個廠商預設（OpenAI / DeepSeek / 通義千問 / Moonshot / 矽基流動 / OpenRouter）
- 四個動作：AI 生成 / AI 最佳化 / AI 潤色 / 精煉內容，提示詞可自行修改並儲存
- 支援測試連線；未設定時點擊 AI 按鈕會提示並彈出設定視窗

**網站**

- 落地頁、模板畫廊、定價、更新日誌、關於（three.js 可拖曳 3D 識別證）
- 亮 / 暗雙主題，切換帶水波紋過渡
- 簡體中文 / 繁體中文 / English 三語介面
- 液態玻璃導覽列（捲動後收成膠囊）、點陣背景、文字壓力動效、左側錨點導覽、回到頂部

## 快速開始

不想裝環境？直接開啟線上版即可：**<https://vincewx.github.io/miaojian/dist/#/>**

環境需求：Node.js >= 18，pnpm >= 9

```bash
# 安裝相依套件
pnpm install

# 開發模式（http://127.0.0.1:5173）
pnpm dev

# 型別檢查
pnpm typecheck

# 建置單一檔案產物 dist/index.html
pnpm build
```

建置完成後，`dist/index.html` 是一個自包含的 HTML 檔案（約 3.8 MB，gzip 後約 1.6 MB），雙擊即可在瀏覽器裡離線使用。

## 使用指南

### 儲存的兩種模式

| 模式 | 資料位置 | 說明 |
| --- | --- | --- |
| 開發模式（`pnpm dev`） | 專案裡的 `data/*.json` | 透過 Vite 插件提供的 `/__resume` 介面直接讀寫磁碟 |
| 單一檔案產物 | 瀏覽器 localStorage | 建置時把 `data/*.json` 內嵌為初始資料，之後的修改只存在本機 |

兩種模式對外介面完全一致（見 `src/utils/storage.ts`）。要接入自己的後端，替換該檔案裡的幾個函式即可。

### 匯出 PDF

點擊工具列「下載 → 匯出 PDF」，會先彈出一個引導，確認後開啟系統列印面板：

- 目標印表機選「另存為 PDF」
- 邊界保持預設
- 取消勾選「頁首及頁尾」
- 勾選「背景圖形」

### 設定 AI

編輯器工具列「AI 設定」→ 填 Base URL / API Key / 模型 / 溫度，或點廠商預設一鍵帶入 → 「測試連線」確認可用後儲存。四個動作的提示詞在同一視窗裡修改。

API Key 只儲存在你自己的瀏覽器裡，請求由瀏覽器直接發往你設定的介面，不經過任何中間伺服器。

### 新增簡歷

- 工具列「管理 → 複製目前簡歷」，然後在左側面板修改
- 或者在 `data/` 目錄下新建一個 JSON 檔案（開發模式下重新整理即可看到）
- 或者用「下載 → 匯出 JSON」備份後，再「匯入」還原

## 專案結構

```
miaojian/
├── index.html                      # 入口 HTML
├── package.json                    # 相依套件與腳本
├── vite.config.ts                  # Vite 設定：單一檔案打包 + 開發期 data 讀寫介面
├── tsconfig.json
├── LICENSE                         # MIT
├── data/                           # 簡歷資料（開發模式讀寫；建置時內嵌為種子）
│   ├── lofisu.json                 # 範例簡歷
│   └── 我的简历.json
├── public/
│   └── favicon.ico
├── docs/                           # README 配圖
│   ├── logo.png
│   └── screenshots/
├── scripts/
│   ├── gen-logo.mjs                # 由源圖產生多尺寸 LOGO 與 favicon.ico
│   ├── gen-lanyard-assets.mjs      # 產生 3D 識別證貼圖（正面 / 背面 / 掛繩）
│   ├── verify.mjs                  # 算繪與匯出回歸
│   ├── verify-print.mjs            # 列印版面回歸
│   └── verify-editor.mjs           # 編輯器功能回歸
└── src/
    ├── main.ts                     # 應用程式入口
    ├── App.vue                     # 網站外殼：導覽列 / 頁尾 / 啟動頁 / 主題
    ├── router.ts                   # hash 路由（file:// 下也能切換頁面）
    ├── version.ts                  # 版本號與更新日誌資料（首頁徽標共用）
    ├── assets/
    │   ├── avatar/                 # 關於頁頭像
    │   ├── icons/                  # 177 個開源 SVG（general / brand）
    │   ├── lanyard/                # 識別證貼圖
    │   └── logo/                   # 8 個尺寸的 LOGO
    ├── components/
    │   ├── editor/                 # 編輯器：模組樹、各類編輯器、富文本、圖示選擇、AI 設定
    │   ├── resume/                 # 簡歷算繪：頁面、原子區塊、行內富文本、標籤、圖示、縮圖
    │   └── site/                   # 網站：導覽列、頁尾、動效元件、3D 識別證、卡牌
    ├── composables/
    │   ├── usePagination.ts        # 測量 + 分頁
    │   ├── useResumeStore.ts       # 簡歷狀態、自動儲存、復原重做
    │   ├── useTheme.ts             # 主題切換（水波紋）
    │   └── useReveal.ts            # 捲動入場與視差
    ├── i18n/index.ts               # 簡體中文 / 繁體中文 / English
    ├── pages/                      # 首頁、模板、編輯器、定價、更新日誌、關於、AI 設定
    ├── styles/                     # 網站 / 編輯器 / 簡歷 / 列印 四套樣式
    ├── templates/index.ts          # 模板註冊表
    ├── theme/themes.ts             # 主題、密度檔位、字型、版面幾何計算
    ├── types/resume.ts             # 資料模型
    └── utils/
        ├── atoms.ts                # 簡歷 → 原子區塊
        ├── paginate.ts             # 串流分頁演算法
        ├── export.ts               # PDF / PNG 匯出
        ├── storage.ts              # 儲存雙模（檔案 / localStorage）
        ├── ai.ts                   # AI 設定與呼叫
        ├── icons.ts, iconAssets.ts # 圖示解析與資源清單
        └── inline.ts, factory.ts, bus.ts
```

## 技術棧

| 領域 | 選型 |
| --- | --- |
| 框架 | Vue 3.5（`<script setup>`）+ TypeScript |
| 建置 | Vite 6 + `vite-plugin-singlefile`（單一檔案產物） |
| 路由 | Vue Router 4（hash 模式） |
| 元件庫 | Naive UI（NSplit、NDrawer、NSkeleton、NDropdown 等） |
| 富文本 | TipTap 3 |
| 3D | three.js（關於頁識別證，verlet 掛繩物理） |
| 影像 | html2canvas（PNG 匯出） |
| 圖示 | Lucide + Simple Icons（ISC / CC0 授權） |

## 擴充指南

- **新增模板**：在 `src/templates/index.ts` 的 `TEMPLATES` 裡加一項（`style` 決定版面，`build` 產生帶佔位內容的空白簡歷）
- **新增主題**：在 `src/theme/themes.ts` 的 `THEMES` 裡加一項
- **新增圖示**：把 SVG 放進 `src/assets/icons/general/` 或 `brand/`，並在 `src/utils/iconAssets.ts` 登記
- **新增語言**：在 `src/i18n/index.ts` 裡補一套文案，並加入語言切換選項

## 驗證腳本

`scripts/verify*.mjs` 用無頭 Chrome 做回歸（算繪、分頁、匯出、編輯器互動）：

```bash
pnpm dev                # 先啟動開發服務
node scripts/verify.mjs
```

腳本裡的 Chrome 路徑寫死為 Windows 預設安裝位置，換環境需要改 `executablePath`。

## 已知限制

- 目前只有 1 套模板（阿酥風格 · 高密度技術簡歷），模板體系已就緒，加模板只需加一項設定
- 多語言只覆蓋外殼（導覽列、落地頁、工具列、模組樹、說明面板、頁尾），表單內部的欄位名稱仍是中文
- AI 不內建任何金鑰，需要自行設定介面；未設定時相關按鈕會引導去設定
- 匯出 PDF 依賴瀏覽器列印面板，無法在腳本裡完全靜默完成
- 編輯器以桌面端體驗為主，行動端提供「模組 / 編輯 / 預覽」三個分頁
- 單一檔案產物約 3.8 MB，主要來自 three.js 與 TipTap

## 授權條款

[MIT](LICENSE) © 2026 VinceWx

圖示資源來自 [Lucide](https://lucide.dev/)（ISC）與 [Simple Icons](https://simpleicons.org/)（CC0），各自保留原有授權。
