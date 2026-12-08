import type { StyleConfig, ThemeOverrides } from '../types/resume'

/* ------------------------------------------------------------------ *
 * 页面几何（设计稿坐标系）
 *
 * 页面固定 850px 宽（与原版一致），高度按 A4 比例推导。
 * 打印/导出时整页等比缩放到 A4 物理尺寸，因此所有版式参数都在
 * "设计稿 px" 坐标系里定义，缩放只发生在最外层。
 * ------------------------------------------------------------------ */

export const PAGE_WIDTH = 850
export const PAGE_HEIGHT = Math.round((PAGE_WIDTH * 297) / 210) // 1202

/** 设计稿中 1mm 对应多少 px（850px ↔ 210mm） */
export const MM_TO_DESIGN_PX = PAGE_WIDTH / 210

/** 打印缩放系数：A4 宽 210mm = 793.7 CSS px（96dpi） */
export const PRINT_SCALE = 793.7 / PAGE_WIDTH // ≈ 0.9338

/** 可选正文字体族（全部使用系统字体栈，不内嵌字体文件） */
export const FONT_FAMILIES: { key: string; label: string; stack: string }[] = [
  { key: 'system', label: '系统默认（微软雅黑 / 苹方）', stack: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif' },
  { key: 'hei', label: '黑体（SimHei / 苹方）', stack: '"PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", SimHei, sans-serif' },
  { key: 'song', label: '宋体（SimSun / 宋体-简）', stack: '"Songti SC", SimSun, "Noto Serif CJK SC", serif' },
  { key: 'kai', label: '楷体（KaiTi）', stack: 'KaiTi, "Kaiti SC", STKaiti, serif' },
  { key: 'mono', label: '等宽（Consolas / 等宽黑体）', stack: 'Consolas, Monaco, "Noto Sans Mono CJK SC", monospace' }
]

export const DEFAULT_STYLE: StyleConfig = {
  themeId: 'asu',
  density: 'compact',
  fontFamily: 'system',
  fontSize: 14,
  lineHeight: 1.75,
  gapScale: 1,
  contentPaddingX: 23,
  safeMarginMm: 8,
  headerHeight: 30,
  footerHeight: 22,
  showHeader: true,
  showFooter: true,
  bodyPaddingTop: 14,
  bodyPaddingBottom: 6,
  firstPageExtraTop: 18,
  overrides: {}
}

/** 密度档位：一键切换整套版式参数 */
export const DENSITY_PRESETS: Record<
  StyleConfig['density'],
  { label: string; desc: string; patch: Partial<StyleConfig> }
> = {
  compact: {
    label: '紧凑',
    desc: '约 7.5pt 正文，目标 2 页，适合内容多的技术简历',
    patch: {
      fontSize: 11,
      lineHeight: 1.42,
      gapScale: 0.4,
      contentPaddingX: 8,
      safeMarginMm: 5,
      headerHeight: 0,
      footerHeight: 14,
      showHeader: false,
      showFooter: true,
      bodyPaddingTop: 4,
      bodyPaddingBottom: 0,
      firstPageExtraTop: 6
    }
  },
  standard: {
    label: '标准',
    desc: '约 9pt 正文，2-3 页，兼顾信息量与可读性',
    patch: {
      fontSize: 12,
      lineHeight: 1.6,
      gapScale: 0.7,
      contentPaddingX: 16,
      safeMarginMm: 8,
      headerHeight: 26,
      footerHeight: 18,
      showHeader: true,
      showFooter: true,
      bodyPaddingTop: 10,
      bodyPaddingBottom: 4,
      firstPageExtraTop: 12
    }
  },
  relaxed: {
    label: '宽松',
    desc: '约 10pt 正文，适合内容少、想突出留白的简历',
    patch: {
      fontSize: 14,
      lineHeight: 1.75,
      gapScale: 1,
      contentPaddingX: 23,
      safeMarginMm: 8,
      headerHeight: 30,
      footerHeight: 22,
      showHeader: true,
      showFooter: true,
      bodyPaddingTop: 14,
      bodyPaddingBottom: 6,
      firstPageExtraTop: 18
    }
  }
}

/** 应用密度档位（保留主题与自定义覆盖） */
export function applyDensity(style: StyleConfig, density: StyleConfig['density']): StyleConfig {
  return { ...style, ...DENSITY_PRESETS[density].patch, density }
}

export interface ThemeDef {
  id: string
  name: string
  desc: string
  overrides: ThemeOverrides
}

/**
 * 主题：只覆盖"配色 / 符号 / 圆角"等风格变量。
 * 字号、行距、边距属于版式参数，由 StyleConfig 控制，不放主题里。
 */
export const THEMES: ThemeDef[] = [
  {
    id: 'asu',
    name: '阿酥原版',
    desc: '复刻原版：章节蓝 #2f5597 + 标题红 #a51a1a',
    overrides: {
      colorText: '#333333',
      colorText2: '#444444',
      colorStrong: '#111111',
      colorAccent: '#2f5597',
      colorTitle: '#a51a1a',
      colorLink: '#2f5597',
      colorCode: '#d63384',
      colorCodeBg: '#f4f5f7',
      colorTagText: '#555555',
      colorTagBg: '#f1f3f5',
      colorTagBlueText: '#2f5597',
      colorTagBlueBg: '#eef2f9',
      colorBlockTitleBg: '#f8f9fa',
      colorRule: '#eeeeee',
      colorMuted: '#666666',
      bulletLevel1: '•',
      bulletLevel2: '○',
      bulletLevel3: '-',
      radius: 4
    }
  },
  {
    id: 'ink',
    name: '墨黑极简',
    desc: '黑白灰配色，适合传统行业投递',
    overrides: {
      colorText: '#2b2b2b',
      colorText2: '#3a3a3a',
      colorStrong: '#000000',
      colorAccent: '#1f1f1f',
      colorTitle: '#1f1f1f',
      colorLink: '#1f1f1f',
      colorCode: '#1f1f1f',
      colorCodeBg: '#f0f0f0',
      colorTagText: '#444444',
      colorTagBg: '#f0f0f0',
      colorTagBlueText: '#1f1f1f',
      colorTagBlueBg: '#eeeeee',
      colorBlockTitleBg: '#f5f5f5',
      colorRule: '#e0e0e0',
      colorMuted: '#777777',
      bulletLevel1: '•',
      bulletLevel2: '◦',
      bulletLevel3: '–',
      radius: 2
    }
  },
  {
    id: 'pine',
    name: '松青',
    desc: '墨绿主色，稳重大方',
    overrides: {
      colorText: '#2f3a36',
      colorText2: '#3d4a45',
      colorStrong: '#12201b',
      colorAccent: '#1f6f5c',
      colorTitle: '#1f6f5c',
      colorLink: '#1f6f5c',
      colorCode: '#b04a2f',
      colorCodeBg: '#f1f5f3',
      colorTagText: '#4b5a55',
      colorTagBg: '#eef2f0',
      colorTagBlueText: '#1f6f5c',
      colorTagBlueBg: '#e8f2ee',
      colorBlockTitleBg: '#f4f8f6',
      colorRule: '#e3e8e6',
      colorMuted: '#6b7a75',
      bulletLevel1: '▪',
      bulletLevel2: '▫',
      bulletLevel3: '–',
      radius: 4
    }
  }
]

export function getTheme(id: string): ThemeDef {
  return THEMES.find((t) => t.id === id) ?? THEMES[0]
}

/** 合并主题默认值与用户覆盖 */
export function resolveTheme(style: StyleConfig): Required<ThemeOverrides> {
  const base = getTheme(style.themeId).overrides
  const merged = { ...base, ...(style.overrides ?? {}) }
  return merged as Required<ThemeOverrides>
}

/* ------------------------------------------------------------------ *
 * 由版式参数推导出的几何量
 * ------------------------------------------------------------------ */

export interface PageGeometry {
  safeMargin: number
  contentWidth: number
  /** 不含页眉页脚的正文区可用高度（页眉存在时） */
  bodyHeight: number
  /** 首页正文区可用高度（首页无页眉） */
  firstPageBodyHeight: number
  contentLeft: number
  headerTop: number
  footerTop: number
  bodyTop: number
}

export function computeGeometry(style: StyleConfig): PageGeometry {
  const safeMargin = Math.round(style.safeMarginMm * MM_TO_DESIGN_PX)
  const contentLeft = safeMargin + style.contentPaddingX
  const contentWidth = PAGE_WIDTH - contentLeft * 2

  const headerH = style.showHeader ? style.headerHeight : 0
  const footerH = style.showFooter ? style.footerHeight : 0

  const innerHeight = PAGE_HEIGHT - safeMargin * 2
  const bodyHeight =
    innerHeight - headerH - footerH - style.bodyPaddingTop - style.bodyPaddingBottom
  const firstPageBodyHeight = bodyHeight + headerH

  return {
    safeMargin,
    contentWidth,
    bodyHeight,
    firstPageBodyHeight,
    contentLeft,
    headerTop: safeMargin,
    footerTop: PAGE_HEIGHT - safeMargin - footerH,
    bodyTop: safeMargin + headerH + style.bodyPaddingTop
  }
}

/** 把版式 + 主题转成 CSS 变量（挂在页面根节点上） */
export function styleToCssVars(style: StyleConfig): Record<string, string> {
  const t = resolveTheme(style)
  const geo = computeGeometry(style)
  return {
    '--r-fs': `${style.fontSize}px`,
    '--r-font': (FONT_FAMILIES.find((f) => f.key === style.fontFamily) ?? FONT_FAMILIES[0]).stack,
    '--r-font-size': `${style.fontSize}px`,
    '--r-line-height': String(style.lineHeight),
    '--r-gap': String(style.gapScale ?? 1),
    '--r-page-w': `${PAGE_WIDTH}px`,
    '--r-page-h': `${PAGE_HEIGHT}px`,
    '--r-safe': `${geo.safeMargin}px`,
    '--r-content-left': `${geo.contentLeft}px`,
    '--r-content-w': `${geo.contentWidth}px`,
    '--r-header-h': `${style.headerHeight}px`,
    '--r-footer-h': `${style.footerHeight}px`,
    '--r-footer-top': `${geo.footerTop}px`,
    '--r-body-top': `${geo.bodyTop}px`,
    '--r-body-pad-top': `${style.bodyPaddingTop}px`,
    '--r-body-pad-bottom': `${style.bodyPaddingBottom}px`,
    '--r-first-extra-top': `${style.firstPageExtraTop}px`,

    '--r-color-text': t.colorText,
    '--r-color-text2': t.colorText2,
    '--r-color-strong': t.colorStrong,
    '--r-color-accent': t.colorAccent,
    '--r-color-title': t.colorTitle,
    '--r-color-link': t.colorLink,
    '--r-color-code': t.colorCode,
    '--r-color-code-bg': t.colorCodeBg,
    '--r-color-tag-text': t.colorTagText,
    '--r-color-tag-bg': t.colorTagBg,
    '--r-color-tag-blue-text': t.colorTagBlueText,
    '--r-color-tag-blue-bg': t.colorTagBlueBg,
    '--r-color-blocktitle-bg': t.colorBlockTitleBg,
    '--r-color-rule': t.colorRule,
    '--r-color-muted': t.colorMuted,
    '--r-bullet-1': t.bulletLevel1,
    '--r-bullet-2': t.bulletLevel2,
    '--r-bullet-3': t.bulletLevel3,
    '--r-radius': `${t.radius}px`
  }
}

/** 缩放相关的字号：所有以 px 写的字号都按 fontSize 基准等比推导 */
export function fontScale(style: StyleConfig): number {
  return style.fontSize / 14
}
