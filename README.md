<div align="center">

<img src="docs/logo.png" width="96" alt="喵简" />

# 喵简

**把经历写成让人记住的简历**

纯前端的简历编辑与 A4 排版工具：真实分页预览、所见即所得编辑、一键导出可打印的矢量 PDF。

**在线预览：<https://vincewx.github.io/miaojian/dist/#/>**

[简体中文](README.md) | [繁體中文](README.zh-TW.md) | [English](README.en.md) | [日本語](README.ja.md)

![Vue](https://img.shields.io/badge/Vue-3.5-42b883?logo=vue.js&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-6-646cff?logo=vite&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-111111)

</div>

---

## 这是什么

写简历最耗时的不是内容，而是排版：改一个字整页重排，换个设备行宽又变了，导出的 PDF 和屏幕上看到的永远对不上。

喵简解决的就是这件事——**预览里的每一页，就是导出后的每一页**。

- 不需要注册、不需要后端，数据留在你自己的浏览器里
- 分页由真实的 DOM 测量驱动，列表项不会被拦腰截断，标题不会孤悬在页底
- 导出的是矢量 PDF（文字可选中、链接可点），也可以导出高清 PNG
- 构建产物是**单个 HTML 文件**，双击即可离线运行，可以直接发给别人用

## 截图

| 首页 | 编辑器 |
| --- | --- |
| <img src="docs/screenshots/home.png" alt="首页" /> | <img src="docs/screenshots/editor.png" alt="编辑器" /> |

| 暗色主题 | 模板 |
| --- | --- |
| <img src="docs/screenshots/editor-dark.png" alt="暗色主题" /> | <img src="docs/screenshots/templates.png" alt="模板" /> |

| 关于（3D 工牌） | 定价 |
| --- | --- |
| <img src="docs/screenshots/about.png" alt="关于" /> | <img src="docs/screenshots/pricing.png" alt="定价" /> |

## 功能特性

**排版**

- 真实 A4 分页：850px 设计稿整页映射到 A4，打印与预览完全一致
- 密度三档：紧凑（约 7.5pt 正文，目标 2 页）/ 标准（约 9pt）/ 宽松
- 列表项整体不跨页、标题不孤悬；支持「整章禁止跨页」「从此处分页」
- 3 套主题配色 + 10 个推荐色 + 自定义颜色，5 套系统字体栈
- 页面设置：页边距、行高、间距、页眉页脚开关

**编辑**

- 模块树：模块 → 子项，点父模块看内容列表，点子项只编辑这一项
- TipTap 富文本：加粗 / 斜体 / 下划线 / 文字颜色 / 字号 / 链接 / 列表 / 对齐 / 插图 / 清除格式
- 图标：内置 177 个开源 SVG（Lucide + Simple Icons），支持搜索分页，也可粘贴自定义 SVG
- 模块支持拖拽排序、显隐开关、删除确认
- 四个板块可收起、可拖拽调宽，宽度与折叠状态会被记住
- 「点选定位」开关：点击预览里的任意内容，自动跳到对应模块与编辑块并高亮
- 撤销 / 重做、自动保存、多份简历管理（复制 / 重命名 / 删除）

**导出**

- PDF：走浏览器打印面板，矢量文字、链接可点，纸张精确 A4
- 图片：逐页 PNG（3 倍分辨率）或整张长图
- JSON：导入 / 导出简历数据，方便备份与迁移

**AI**

- OpenAI 兼容接口，内置 6 个厂商预设（OpenAI / DeepSeek / 通义千问 / Moonshot / 硅基流动 / OpenRouter）
- 四个动作：AI 生成 / AI 优化 / AI 润色 / 精炼内容，提示词可自行修改并保存
- 支持测试连接；未配置时点击 AI 按钮会提示并弹出配置窗

**站点**

- 落地页、模板画廊、定价、更新日志、关于（three.js 可拖拽 3D 工牌）
- 亮 / 暗双主题，切换带水波纹过渡
- 简体中文 / 繁體中文 / English 三语界面
- 液态玻璃导航（滚动后收成胶囊）、点阵背景、文字压力动效、左侧锚点导航、回到顶部

## 快速开始

不想装环境？直接打开在线版即可：**<https://vincewx.github.io/miaojian/dist/#/>**

环境要求：Node.js >= 18，pnpm >= 9

```bash
# 安装依赖
pnpm install

# 开发模式（http://127.0.0.1:5173）
pnpm dev

# 类型检查
pnpm typecheck

# 构建单文件产物 dist/index.html
pnpm build
```

构建完成后，`dist/index.html` 是一个自包含的 HTML 文件（约 3.8 MB，gzip 后约 1.6 MB），双击即可在浏览器里离线使用。

## 使用指南

### 存储的两种模式

| 模式 | 数据位置 | 说明 |
| --- | --- | --- |
| 开发模式（`pnpm dev`） | 项目里的 `data/*.json` | 通过 Vite 插件提供的 `/__resume` 接口直接读写磁盘 |
| 单文件产物 | 浏览器 localStorage | 构建时把 `data/*.json` 内嵌为初始数据，之后的修改只存在本机 |

两种模式对外接口完全一致（见 `src/utils/storage.ts`）。要接入自己的后端，替换该文件里的几个函数即可。

### 导出 PDF

点击工具栏「下载 → 导出 PDF」，会先弹出一个引导，确认后打开系统打印面板：

- 目标打印机选「另存为 PDF」
- 边距保持默认
- 取消勾选「页眉和页脚」
- 勾选「背景图形」

### 配置 AI

编辑器工具栏「AI 配置」→ 填 Base URL / API Key / 模型 / 温度，或点厂商预设一键填入 → 「测试连接」确认可用后保存。四个动作的提示词在同一窗口里修改。

API Key 只保存在你自己的浏览器里，请求由浏览器直接发往你配置的接口，不经过任何中间服务器。

### 新增简历

- 工具栏「管理 → 复制当前简历」，然后在左侧面板修改
- 或者在 `data/` 目录下新建一个 JSON 文件（开发模式下刷新即可看到）
- 或者用「下载 → 导出 JSON」备份后，再「导入」恢复

## 项目结构

```
miaojian/
├── index.html                      # 入口 HTML
├── package.json                    # 依赖与脚本
├── vite.config.ts                  # Vite 配置：单文件打包 + 开发期 data 读写接口
├── tsconfig.json
├── LICENSE                         # MIT
├── data/                           # 简历数据（开发模式读写；构建时内嵌为种子）
│   ├── lofisu.json                 # 示例简历
│   └── 我的简历.json
├── public/
│   └── favicon.ico
├── docs/                           # README 配图
│   ├── logo.png
│   └── screenshots/
├── scripts/
│   ├── gen-logo.mjs                # 由源图生成多尺寸 LOGO 与 favicon.ico
│   ├── gen-lanyard-assets.mjs      # 生成 3D 工牌贴图（卡面 / 卡背 / 挂绳）
│   ├── verify.mjs                  # 渲染与导出回归
│   ├── verify-print.mjs            # 打印版式回归
│   └── verify-editor.mjs           # 编辑器功能回归
└── src/
    ├── main.ts                     # 应用入口
    ├── App.vue                     # 站点外壳：导航 / 页脚 / 启动页 / 主题
    ├── router.ts                   # hash 路由（file:// 下也能切换页面）
    ├── version.ts                  # 版本号与更新日志数据（首页徽标共用）
    ├── assets/
    │   ├── avatar/                 # 关于页头像
    │   ├── icons/                  # 177 个开源 SVG（general / brand）
    │   ├── lanyard/                # 工牌贴图
    │   └── logo/                   # 8 个尺寸的 LOGO
    ├── components/
    │   ├── editor/                 # 编辑器：模块树、各类编辑器、富文本、图标选择、AI 配置
    │   ├── resume/                 # 简历渲染：页面、原子块、行内富文本、标签、图标、缩略图
    │   └── site/                   # 站点：导航、页脚、动效组件、3D 工牌、卡牌
    ├── composables/
    │   ├── usePagination.ts        # 测量 + 分页
    │   ├── useResumeStore.ts       # 简历状态、自动保存、撤销重做
    │   ├── useTheme.ts             # 主题切换（水波纹）
    │   └── useReveal.ts            # 滚动入场与视差
    ├── i18n/index.ts               # 简体中文 / 繁體中文 / English
    ├── pages/                      # 首页、模板、编辑器、定价、更新日志、关于、AI 配置
    ├── styles/                     # 站点 / 编辑器 / 简历 / 打印 四套样式
    ├── templates/index.ts          # 模板注册表
    ├── theme/themes.ts             # 主题、密度档位、字体、版式几何计算
    ├── types/resume.ts             # 数据模型
    └── utils/
        ├── atoms.ts                # 简历 → 原子块
        ├── paginate.ts             # 流式分页算法
        ├── export.ts               # PDF / PNG 导出
        ├── storage.ts              # 存储双模（文件 / localStorage）
        ├── ai.ts                   # AI 配置与调用
        ├── icons.ts, iconAssets.ts # 图标解析与资源清单
        └── inline.ts, factory.ts, bus.ts
```

## 技术栈

| 领域 | 选型 |
| --- | --- |
| 框架 | Vue 3.5（`<script setup>`）+ TypeScript |
| 构建 | Vite 6 + `vite-plugin-singlefile`（单文件产物） |
| 路由 | Vue Router 4（hash 模式） |
| 组件库 | Naive UI（NSplit、NDrawer、NSkeleton、NDropdown 等） |
| 富文本 | TipTap 3 |
| 3D | three.js（关于页工牌，verlet 挂绳物理） |
| 图像 | html2canvas（PNG 导出） |
| 图标 | Lucide + Simple Icons（ISC / CC0 许可） |

## 扩展指南

- **新增模板**：在 `src/templates/index.ts` 的 `TEMPLATES` 里加一项（`style` 决定版式，`build` 生成带占位内容的空白简历）
- **新增主题**：在 `src/theme/themes.ts` 的 `THEMES` 里加一项
- **新增图标**：把 SVG 放进 `src/assets/icons/general/` 或 `brand/`，并在 `src/utils/iconAssets.ts` 登记
- **新增语言**：在 `src/i18n/index.ts` 里补一套文案，并加入语言切换选项

## 验证脚本

`scripts/verify*.mjs` 用无头 Chrome 做回归（渲染、分页、导出、编辑器交互）：

```bash
pnpm dev                # 先启动开发服务
node scripts/verify.mjs
```

脚本里的 Chrome 路径写死为 Windows 默认安装位置，换环境需要改 `executablePath`。

## 已知限制

- 目前只有 1 套模板（阿酥风格 · 高密度技术简历），模板体系已就绪，加模板只需加一项配置
- 多语言只覆盖外壳（导航、落地页、工具栏、模块树、帮助面板、页脚），表单内部的字段名仍是中文
- AI 不内置任何密钥，需要自行配置接口；未配置时相关按钮会引导去配置
- 导出 PDF 依赖浏览器打印面板，无法在脚本里完全静默完成
- 编辑器以桌面端体验为主，移动端提供「模块 / 编辑 / 预览」三个页签
- 单文件产物约 3.8 MB，主要来自 three.js 与 TipTap

## 许可证

[MIT](LICENSE) © 2026 VinceWx

图标资源来自 [Lucide](https://lucide.dev/)（ISC）与 [Simple Icons](https://simpleicons.org/)（CC0），各自保留原有许可。
