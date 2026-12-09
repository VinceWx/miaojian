<div align="center">

<img src="docs/logo.png" width="96" alt="喵簡" />

# 喵簡（MiaoJian）

**経歴を、記憶に残る履歴書にする**

フロントエンドだけで動く履歴書エディタと A4 組版ツール。実際のページ分割プレビュー、WYSIWYG 編集、印刷できるベクター PDF へのワンクリック書き出し。

**オンライン版：<https://vincewx.github.io/miaojian/dist/#/>**

[简体中文](README.md) | [繁體中文](README.zh-TW.md) | [English](README.en.md) | [日本語](README.ja.md)

![Vue](https://img.shields.io/badge/Vue-3.5-42b883?logo=vue.js&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-6-646cff?logo=vite&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-111111)

</div>

---

## これは何か

履歴書を書くときに一番時間がかかるのは内容ではなく、レイアウトです。1 文字直すとページ全体が組み直され、端末が変われば行幅が変わり、書き出した PDF は画面で見えたものと必ずずれます。

喵簡が解決するのはそこです。**プレビューで見える 1 ページが、そのまま書き出した 1 ページになります。**

- 登録不要、バックエンド不要。データは自分のブラウザの中だけに保存されます
- ページ分割は実際の DOM 計測に基づくため、箇条書きが途中で切れたり、見出しがページ末尾に孤立したりしません
- 書き出しはベクター PDF（文字選択可、リンククリック可）。高解像度 PNG にも対応
- ビルド成果物は **HTML ファイル 1 つ**。ダブルクリックでオフライン動作し、そのまま他人に渡せます

## スクリーンショット

| ホーム | エディタ |
| --- | --- |
| <img src="docs/screenshots/home.png" alt="ホーム" /> | <img src="docs/screenshots/editor.png" alt="エディタ" /> |

| ダークテーマ | テンプレート |
| --- | --- |
| <img src="docs/screenshots/editor-dark.png" alt="ダークテーマ" /> | <img src="docs/screenshots/templates.png" alt="テンプレート" /> |

| 概要（3D 社員証） | 料金 |
| --- | --- |
| <img src="docs/screenshots/about.png" alt="概要" /> | <img src="docs/screenshots/pricing.png" alt="料金" /> |

## 主な機能

**組版**

- 実寸 A4 ページ分割：850px のデザインキャンバスを A4 全体に対応付け、印刷とプレビューが完全に一致
- 密度 3 段階：コンパクト（本文 約 7.5pt、2 ページ目安）/ 標準（約 9pt）/ ゆったり
- 箇条書きはページをまたがず、見出しは孤立しない。「章を分割しない」「ここから改ページ」にも対応
- テーマ 3 種 + おすすめ色 10 個 + カスタム色、フォント 5 種（システムフォント）
- ページ設定：余白、行間、間隔、ヘッダー・フッターの ON/OFF

**編集**

- モジュールツリー：モジュール → 子項目。親を選ぶと内容一覧、子を選ぶと その項目だけを編集
- TipTap リッチテキスト：太字 / 斜体 / 下線 / 文字色 / 文字サイズ / リンク / リスト / 配置 / 画像挿入 / 書式クリア
- アイコン：オープンソース SVG を 177 個同梱（Lucide + Simple Icons）。検索・ページ送り対応、カスタム SVG の貼り付けも可
- モジュールのドラッグ並び替え、表示/非表示スイッチ、削除確認
- 4 つのペインは折りたたみとドラッグでの幅調整が可能。状態は保存されます
- 「クリックで移動」スイッチ：プレビューの任意の内容をクリックすると、対応するモジュールと編集ブロックへ移動してハイライト
- 元に戻す / やり直し、自動保存、複数履歴書の管理（複製 / 名前変更 / 削除）

**書き出し**

- PDF：ブラウザの印刷パネル経由。ベクター文字、クリック可能なリンク、正確な A4 サイズ
- 画像：ページごとの PNG（3 倍解像度）または 1 枚の長尺画像
- JSON：履歴書データの読み込み / 書き出し（バックアップや移行に便利）

**AI**

- OpenAI 互換 API。プロバイダのプリセットを 6 種同梱（OpenAI / DeepSeek / 通義千問 / Moonshot / SiliconFlow / OpenRouter）
- 4 つのアクション：生成 / 最適化 / 推敲 / 要約。プロンプトは編集して保存できます
- 接続テストに対応。未設定のまま AI ボタンを押すと、案内して設定ダイアログを開きます

**サイト**

- ランディングページ、テンプレート一覧、料金、更新履歴、概要（three.js によるドラッグ可能な 3D 社員証）
- ライト / ダークの 2 テーマ、切り替えは波紋アニメーション
- 簡体字中国語 / 繁体字中国語 / 英語の 3 言語 UI
- 液体ガラスのナビゲーション（スクロールでカプセル化）、ドット背景、文字圧力アニメーション、サイドのアンカーナビ、TOP へ戻るボタン

## はじめに

環境構築なしで今すぐ試せます：**<https://vincewx.github.io/miaojian/dist/#/>**

必要な環境：Node.js >= 18、pnpm >= 9

```bash
# 依存関係をインストール
pnpm install

# 開発サーバー（http://127.0.0.1:5173）
pnpm dev

# 型チェック
pnpm typecheck

# 単一ファイルの成果物 dist/index.html をビルド
pnpm build
```

ビルド後、`dist/index.html` は自己完結型の HTML ファイル（約 3.8 MB、gzip 後 約 1.6 MB）になります。ダブルクリックするだけでオフラインで使えます。

## 使い方

### 保存の 2 つのモード

| モード | データの保存先 | 説明 |
| --- | --- | --- |
| 開発モード（`pnpm dev`） | プロジェクト内の `data/*.json` | Vite プラグインの `/__resume` エンドポイントでディスクを直接読み書き |
| 単一ファイル成果物 | ブラウザの localStorage | ビルド時に `data/*.json` を初期データとして埋め込み、以降の編集は端末内にのみ保存 |

どちらのモードも外部インターフェースは同じです（`src/utils/storage.ts` を参照）。独自のバックエンドにつなぐ場合は、このファイルの関数を差し替えてください。

### PDF の書き出し

ツールバーの「ダウンロード → PDF を書き出し」を押すと、案内が表示されたあとシステムの印刷パネルが開きます。

- 出力先は「PDF として保存」
- 余白は既定値のまま
- 「ヘッダーとフッター」のチェックを外す
- 「背景のグラフィック」にチェックを入れる

### AI の設定

ツールバーの「AI 設定」→ Base URL / API Key / モデル / 温度を入力、またはプロバイダのプリセットを選ぶ → 「接続テスト」で確認して保存。4 つのアクションのプロンプトも同じダイアログで編集できます。

API キーは自分のブラウザにのみ保存され、リクエストはブラウザから設定したエンドポイントへ直接送られます。中間のサーバーは経由しません。

### 履歴書を追加する

- ツールバーの「管理 → 現在の履歴書を複製」→ 左のパネルで編集
- または `data/` に JSON ファイルを新規作成（開発モードでは再読み込みで表示されます）
- または「ダウンロード → JSON を書き出し」でバックアップし、「読み込み」で復元

## プロジェクト構成

```
miaojian/
├── index.html                      # エントリ HTML
├── package.json                    # 依存関係とスクリプト
├── vite.config.ts                  # Vite 設定：単一ファイルビルド + 開発時の data 読み書き API
├── tsconfig.json
├── LICENSE                         # MIT
├── data/                           # 履歴書データ（開発時に読み書き、ビルド時に初期データとして埋め込み）
│   ├── lofisu.json                 # サンプル履歴書
│   └── 我的简历.json
├── public/
│   └── favicon.ico
├── docs/                           # README 用画像
│   ├── logo.png
│   └── screenshots/
├── scripts/
│   ├── gen-logo.mjs                # 元画像から複数サイズの LOGO と favicon.ico を生成
│   ├── gen-lanyard-assets.mjs      # 3D 社員証のテクスチャ（表面 / 裏面 / ストラップ）を生成
│   ├── verify.mjs                  # レンダリングと書き出しの回帰テスト
│   ├── verify-print.mjs            # 印刷レイアウトの回帰テスト
│   └── verify-editor.mjs           # エディタ操作の回帰テスト
└── src/
    ├── main.ts                     # アプリのエントリ
    ├── App.vue                     # サイト外殻：ナビ / フッター / スプラッシュ / テーマ
    ├── router.ts                   # hash ルーター（file:// でもページ遷移可能）
    ├── version.ts                  # バージョン番号と更新履歴データ（ホームのバッジと共有）
    ├── assets/
    │   ├── avatar/                 # 概要ページのアバター
    │   ├── icons/                  # オープンソース SVG 177 個（general / brand）
    │   ├── lanyard/                # 社員証のテクスチャ
    │   └── logo/                   # 8 サイズの LOGO
    ├── components/
    │   ├── editor/                 # エディタ：モジュールツリー、各種の編集器、リッチテキスト、アイコン選択、AI 設定
    │   ├── resume/                 # 履歴書描画：ページ、アトム、インラインリッチテキスト、タグ、アイコン、サムネイル
    │   └── site/                   # サイト：ナビ、フッター、アニメーション部品、3D 社員証、プロフィールカード
    ├── composables/
    │   ├── usePagination.ts        # 計測 + ページ分割
    │   ├── useResumeStore.ts       # 履歴書の状態、自動保存、元に戻す/やり直し
    │   ├── useTheme.ts             # テーマ切り替え（波紋）
    │   └── useReveal.ts            # スクロール登場と視差
    ├── i18n/index.ts               # 簡体字中国語 / 繁体字中国語 / 英語
    ├── pages/                      # ホーム、テンプレート、エディタ、料金、更新履歴、概要、AI 設定
    ├── styles/                     # サイト / エディタ / 履歴書 / 印刷 の 4 つのスタイル
    ├── templates/index.ts          # テンプレート登録簿
    ├── theme/themes.ts             # テーマ、密度プリセット、フォント、版面ジオメトリ計算
    ├── types/resume.ts             # データモデル
    └── utils/
        ├── atoms.ts                # 履歴書 → アトム
        ├── paginate.ts             # ストリーミングページ分割アルゴリズム
        ├── export.ts               # PDF / PNG 書き出し
        ├── storage.ts              # 保存の 2 モード（ファイル / localStorage）
        ├── ai.ts                   # AI の設定と呼び出し
        ├── icons.ts, iconAssets.ts # アイコン解決とリソース一覧
        └── inline.ts, factory.ts, bus.ts
```

## 技術スタック

| 領域 | 採用 |
| --- | --- |
| フレームワーク | Vue 3.5（`<script setup>`）+ TypeScript |
| ビルド | Vite 6 + `vite-plugin-singlefile`（単一ファイル出力） |
| ルーター | Vue Router 4（hash モード） |
| UI ライブラリ | Naive UI（NSplit、NDrawer、NSkeleton、NDropdown など） |
| リッチテキスト | TipTap 3 |
| 3D | three.js（概要ページの社員証、verlet によるストラップ物理） |
| 画像処理 | html2canvas（PNG 書き出し） |
| アイコン | Lucide + Simple Icons（ISC / CC0） |

## 拡張方法

- **テンプレート追加**：`src/templates/index.ts` の `TEMPLATES` に 1 項目追加（`style` が版面、`build` がプレースホルダー入りの白紙履歴書を生成）
- **テーマ追加**：`src/theme/themes.ts` の `THEMES` に 1 項目追加
- **アイコン追加**：SVG を `src/assets/icons/general/` または `brand/` に置き、`src/utils/iconAssets.ts` に登録
- **言語追加**：`src/i18n/index.ts` に文言セットを足し、言語切り替えの選択肢に追加

## 検証スクリプト

`scripts/verify*.mjs` はヘッドレス Chrome で回帰テストを行います（描画、ページ分割、書き出し、エディタ操作）。

```bash
pnpm dev                # 先に開発サーバーを起動
node scripts/verify.mjs
```

スクリプト内の Chrome のパスは Windows の既定インストール先に固定されています。別環境では `executablePath` を変更してください。

## 既知の制限

- テンプレートは現状 1 種のみ（高密度な技術職向け）。仕組みは整っているので、追加は設定 1 項目で済みます
- 多言語対応は外殻（ナビ、ランディング、ツールバー、モジュールツリー、ヘルプパネル、フッター）のみで、フォーム内部の項目名は中国語のままで
- AI のキーは同梱していません。自分でエンドポイントを設定する必要があります（未設定時は設定画面へ誘導されます）
- PDF 書き出しはブラウザの印刷パネルに依存するため、スクリプトで完全に無音化することはできません
- エディタはデスクトップ前提の設計です。モバイルは「モジュール / 編集 / プレビュー」の 3 タブ構成
- 単一ファイル成果物は約 3.8 MB。主に three.js と TipTap が占めています

## ライセンス

[MIT](LICENSE) © 2026 VinceWx

アイコン素材は [Lucide](https://lucide.dev/)（ISC）と [Simple Icons](https://simpleicons.org/)（CC0）に由来し、それぞれ元のライセンスに従います。
