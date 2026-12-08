import { computed, ref } from 'vue'

export type Locale = 'zh-CN' | 'zh-TW' | 'en'

const KEY = 'jianli:locale'

const messages: Record<Locale, Record<string, string>> = {
  'zh-CN': {
    'nav.home': '首页',
    'nav.templates': '模板',
    'nav.editor': '编辑器',
    'nav.pricing': '定价',
    'nav.changelog': '更新日志',
    'nav.about': '关于',
    'nav.start': '开始制作',
    'nav.lang': '切换语言',
    'brand': '喵简',

    'hero.chip': '喵简 v1',
    'hero.greet': 'Hi 喵简',
    'hero.title1': '把经历写成',
    'hero.title2': '让人记住的简历',
    'hero.side': '真实 A4 分页预览、富文本与 Markdown 编辑、图标与 SVG、AI 润色，一键导出矢量 PDF 与高清图片。',
    'hero.browse': '浏览模板',
    'hero.start': '直接开始编辑',
    'hero.term.title': '终端',
    'hero.preset.title': '密度',
    'hero.preset.compact': '紧凑',
    'hero.preset.standard': '标准',
    'hero.preset.relaxed': '宽松',

    'sec.features': '它能做什么',
    'sec.features.desc': '从排版到导出，把做简历这件事做扎实。',
    'sec.steps': '四步做完一份简历',
    'sec.cta': '现在就试试',
    'sec.cta.desc': '不需要注册，数据保存在你自己的浏览器里。',
    'cta.enter': '进入编辑器',

    'f.paging': '真实 A4 分页',
    'f.paging.d': '预览里看到的就是导出结果，切口位置实时可见，列表项不会被拦腰截断。',
    'f.density': '密度三档',
    'f.density.d': '紧凑 / 标准 / 宽松一键切换，默认紧凑档两页装下大量项目细节。',
    'f.editor': '富文本 + Markdown',
    'f.editor.d': '工具栏加粗、标红、调字号，也可以切到 Markdown 源码直接改。',
    'f.icon': '图标与 SVG',
    'f.icon.d': '内置开源图标库，支持粘贴自定义 SVG，公司标签与社交链接都能配图标。',
    'f.ai': 'AI 助手',
    'f.ai.d': '用自己的 API Key，生成、优化、润色、精炼四类动作，提示词可改。',
    'f.export': '矢量导出',
    'f.export.d': 'PDF 走原生打印，文字可选中、链接可点；图片支持逐页或长图，三倍高清。',

    's.pick': '挑模板',
    's.pick.d': '从模板库选一个起点',
    's.fill': '填内容',
    's.fill.d': '左侧编辑，右侧实时预览',
    's.tune': '调版式',
    's.tune.d': '密度、皮肤、字体随时调',
    's.export': '导出',
    's.export.d': 'PDF 或高清图片，直接投递',

    'stat.pages': '默认篇幅',
    'stat.density': '密度可调',
    'stat.icons': '内置图标',
    'stat.ai': 'AI 动作',

    'ed.back': '返回首页',
    'ed.manage': '管理',
    'ed.undo': '撤销',
    'ed.redo': '重做',
    'ed.page': '页面设置',
    'ed.font': '字体/语言',
    'ed.skin': '皮肤设置',
    'ed.template': '更换模板',
    'ed.saved': '已保存到本地',
    'ed.saving': '保存中…',
    'ed.ai': 'AI 配置',
    'ed.share': '分享',
    'ed.mail': '发邮箱',
    'ed.download': '下载',
    'ed.guest': '免登录',
    'ed.clickJump': '点选定位',
    'ed.clickJumpTip': '开启后，点击预览里的任意内容会自动跳到对应的模块与编辑区并高亮选中；关闭后只在预览里高亮，不会打断你当前的编辑位置。',
    'ed.modules': '模块',
    'ed.preview': '简历预览',
    'ed.basic': '基本信息',
    'ed.addModule': '新增模块',
    'ed.hint': '点右侧预览里的内容会自动定位到对应块',
    'ed.loading': '加载中…',
    'ed.pageOf': '第 {n} / {total} 页',
    'ed.slack': '页底留白 {n}px',
    'ed.empty': '在左侧选择一个模块开始编辑',
    'ed.confirmDelete': '确定删除这个模块？',
    'ed.confirmDelete.desc': '删除后内容无法恢复（可用撤销找回）。',
    'ed.delete': '删除',
    'ed.cancel': '取消',

    'as.title': '助手与帮助',
    'as.ai': 'AI 功能助手',
    'as.hint': '优化、代写与诊断，一站式提升竞争力',
    'as.optimize': '一键优化简历',
    'as.write': 'AI 代写经历',
    'as.diagnose': '深度诊断简历',
    'as.human': '人工优化',
    'as.faq': '常见问题',
    'as.faqCount': '共 {n} 个',

    'footer.copy': '版权归 Vince 所有'
  },
  'zh-TW': {
    'nav.home': '首頁',
    'nav.templates': '模板',
    'nav.editor': '編輯器',
    'nav.pricing': '定價',
    'nav.changelog': '更新日誌',
    'nav.about': '關於',
    'nav.start': '開始製作',
    'nav.lang': '切換語言',
    'brand': '喵簡',

    'hero.chip': '喵簡 v1',
    'hero.greet': 'Hi 喵簡',
    'hero.title1': '把經歷寫成',
    'hero.title2': '讓人記住的簡歷',
    'hero.side': '真實 A4 分頁預覽、富文本與 Markdown 編輯、圖示與 SVG、AI 潤色，一鍵匯出向量 PDF 與高解析圖片。',
    'hero.browse': '瀏覽模板',
    'hero.start': '直接開始編輯',
    'hero.term.title': '終端',
    'hero.preset.title': '密度',
    'hero.preset.compact': '緊湊',
    'hero.preset.standard': '標準',
    'hero.preset.relaxed': '寬鬆',

    'sec.features': '它能做什麼',
    'sec.features.desc': '從排版到匯出，把做簡歷這件事做紮實。',
    'sec.steps': '四步做完一份簡歷',
    'sec.cta': '現在就試試',
    'sec.cta.desc': '不需要註冊，資料儲存在你自己的瀏覽器裡。',
    'cta.enter': '進入編輯器',

    'f.paging': '真實 A4 分頁',
    'f.paging.d': '預覽裡看到的就是匯出結果，切口位置即時可見，列表項不會被攔腰截斷。',
    'f.density': '密度三檔',
    'f.density.d': '緊湊 / 標準 / 寬鬆一鍵切換，預設緊湊檔兩頁裝下大量專案細節。',
    'f.editor': '富文本 + Markdown',
    'f.editor.d': '工具列加粗、標紅、調字號，也可以切到 Markdown 原始碼直接改。',
    'f.icon': '圖示與 SVG',
    'f.icon.d': '內建開源圖示庫，支援貼上自訂 SVG，公司標籤與社群連結都能配圖示。',
    'f.ai': 'AI 助手',
    'f.ai.d': '用自己的 API Key，生成、最佳化、潤色、精煉四類動作，提示詞可改。',
    'f.export': '向量匯出',
    'f.export.d': 'PDF 走原生列印，文字可選取、連結可點；圖片支援逐頁或長圖，三倍高解析。',

    's.pick': '挑模板',
    's.pick.d': '從模板庫選一個起點',
    's.fill': '填內容',
    's.fill.d': '左側編輯，右側即時預覽',
    's.tune': '調版式',
    's.tune.d': '密度、面板、字體隨時調',
    's.export': '匯出',
    's.export.d': 'PDF 或高解析圖片，直接投遞',

    'stat.pages': '預設篇幅',
    'stat.density': '密度可調',
    'stat.icons': '內建圖示',
    'stat.ai': 'AI 動作',

    'ed.back': '返回首頁',
    'ed.manage': '管理',
    'ed.undo': '撤銷',
    'ed.redo': '重做',
    'ed.page': '頁面設定',
    'ed.font': '字體/語言',
    'ed.skin': '面板設定',
    'ed.template': '更換模板',
    'ed.saved': '已儲存到本機',
    'ed.saving': '儲存中…',
    'ed.ai': 'AI 設定',
    'ed.share': '分享',
    'ed.mail': '發郵箱',
    'ed.download': '下載',
    'ed.guest': '免登入',
    'ed.clickJump': '點選定位',
    'ed.clickJumpTip': '開啟後，點擊預覽裡的任意內容會自動跳到對應的模組與編輯區並高亮選中；關閉後只在預覽裡高亮，不會打斷你目前的編輯位置。',
    'ed.modules': '模組',
    'ed.preview': '簡歷預覽',
    'ed.basic': '基本資訊',
    'ed.addModule': '新增模組',
    'ed.hint': '點右側預覽裡的內容會自動定位到對應區塊',
    'ed.loading': '載入中…',
    'ed.pageOf': '第 {n} / {total} 頁',
    'ed.slack': '頁底留白 {n}px',
    'ed.empty': '在左側選擇一個模組開始編輯',
    'ed.confirmDelete': '確定刪除這個模組？',
    'ed.confirmDelete.desc': '刪除後內容無法復原（可用撤銷找回）。',
    'ed.delete': '刪除',
    'ed.cancel': '取消',

    'as.title': '助手與說明',
    'as.ai': 'AI 功能助手',
    'as.hint': '最佳化、代寫與診斷，一站式提升競爭力',
    'as.optimize': '一鍵最佳化簡歷',
    'as.write': 'AI 代寫經歷',
    'as.diagnose': '深度診斷簡歷',
    'as.human': '人工最佳化',
    'as.faq': '常見問題',
    'as.faqCount': '共 {n} 個',

    'footer.copy': '版權歸 Vince 所有'
  },
  en: {
    'nav.home': 'Home',
    'nav.templates': 'Templates',
    'nav.editor': 'Editor',
    'nav.pricing': 'Pricing',
    'nav.changelog': 'Changelog',
    'nav.about': 'About',
    'nav.start': 'Start now',
    'nav.lang': 'Language',
    'brand': 'MiaoJian',

    'hero.chip': 'MiaoJian v1',
    'hero.greet': 'Hi MiaoJian',
    'hero.title1': 'Turn your story',
    'hero.title2': 'into a resume people remember',
    'hero.side': 'True A4 pagination, rich text and Markdown editing, icons and SVG, AI polishing, one-click vector PDF and HD image export.',
    'hero.browse': 'Browse templates',
    'hero.start': 'Open the editor',
    'hero.term.title': 'Terminal',
    'hero.preset.title': 'Density',
    'hero.preset.compact': 'Compact',
    'hero.preset.standard': 'Standard',
    'hero.preset.relaxed': 'Relaxed',

    'sec.features': 'What it does',
    'sec.features.desc': 'From layout to export, done properly.',
    'sec.steps': 'Four steps to a finished resume',
    'sec.cta': 'Try it now',
    'sec.cta.desc': 'No sign-up. Your data stays in your own browser.',
    'cta.enter': 'Open the editor',

    'f.paging': 'True A4 pagination',
    'f.paging.d': 'What you preview is what you export. Page breaks are visible and list items are never cut in half.',
    'f.density': 'Three density levels',
    'f.density.d': 'Compact / Standard / Relaxed. Compact fits two pages of dense project detail by default.',
    'f.editor': 'Rich text + Markdown',
    'f.editor.d': 'Bold, colour and font size from the toolbar, or switch to Markdown source.',
    'f.icon': 'Icons and SVG',
    'f.icon.d': 'Built-in open-source icon set, plus paste your own SVG for company tags and links.',
    'f.ai': 'AI assistant',
    'f.ai.d': 'Use your own API key for generate, optimize, polish and refine. Prompts are editable.',
    'f.export': 'Vector export',
    'f.export.d': 'PDF via native printing with selectable text and clickable links; images per page or as one long shot at 3x.',

    's.pick': 'Pick a template',
    's.pick.d': 'Start from the template gallery',
    's.fill': 'Fill it in',
    's.fill.d': 'Edit on the left, live preview on the right',
    's.tune': 'Tune the layout',
    's.tune.d': 'Density, skin and fonts anytime',
    's.export': 'Export',
    's.export.d': 'PDF or HD images, ready to send',

    'stat.pages': 'default length',
    'stat.density': 'density levels',
    'stat.icons': 'built-in icons',
    'stat.ai': 'AI actions',

    'ed.back': 'Back to home',
    'ed.manage': 'Manage',
    'ed.undo': 'Undo',
    'ed.redo': 'Redo',
    'ed.page': 'Page',
    'ed.font': 'Font / language',
    'ed.skin': 'Skin',
    'ed.template': 'Templates',
    'ed.saved': 'Saved locally',
    'ed.saving': 'Saving…',
    'ed.ai': 'AI setup',
    'ed.share': 'Share',
    'ed.mail': 'Email',
    'ed.download': 'Download',
    'ed.guest': 'No login',
    'ed.clickJump': 'Click to locate',
    'ed.clickJumpTip': 'When on, clicking any content in the preview jumps to the matching module and editor block and highlights it. When off, the preview is only highlighted and your editing position stays put.',
    'ed.modules': 'Modules',
    'ed.preview': 'Preview',
    'ed.basic': 'Basics',
    'ed.addModule': 'New module',
    'ed.hint': 'Click anything in the preview to jump to its block',
    'ed.loading': 'Loading…',
    'ed.pageOf': 'Page {n} / {total}',
    'ed.slack': '{n}px slack',
    'ed.empty': 'Pick a module on the left to start editing',
    'ed.confirmDelete': 'Delete this module?',
    'ed.confirmDelete.desc': 'This cannot be undone except with Undo.',
    'ed.delete': 'Delete',
    'ed.cancel': 'Cancel',

    'as.title': 'Assistant & help',
    'as.ai': 'AI assistant',
    'as.hint': 'Optimize, write and diagnose in one place',
    'as.optimize': 'Optimize resume',
    'as.write': 'Write experience',
    'as.diagnose': 'Diagnose resume',
    'as.human': 'Human review',
    'as.faq': 'FAQ',
    'as.faqCount': '{n} items',

    'footer.copy': 'All rights reserved by Vince'
  }
}

const locale = ref<Locale>('zh-CN')

function load(): Locale {
  try {
    const saved = localStorage.getItem(KEY) as Locale | null
    if (saved && saved in messages) return saved
  } catch {
    /* ignore */
  }
  return 'zh-CN'
}

export function useI18n() {
  function setLocale(l: Locale) {
    locale.value = l
    try {
      localStorage.setItem(KEY, l)
    } catch {
      /* ignore */
    }
    document.documentElement.setAttribute('lang', l)
  }

  function t(key: string, vars?: Record<string, string | number>): string {
    let s = messages[locale.value][key] ?? messages['zh-CN'][key] ?? key
    if (vars) for (const [k, v] of Object.entries(vars)) s = s.replace(`{${k}}`, String(v))
    return s
  }

  const localeOptions = [
    { label: '简体中文', value: 'zh-CN' as Locale },
    { label: '繁體中文', value: 'zh-TW' as Locale },
    { label: 'English', value: 'en' as Locale }
  ]

  return { locale, t, setLocale, localeOptions, init: () => setLocale(load()) }
}
