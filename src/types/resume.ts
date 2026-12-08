/* ------------------------------------------------------------------ *
 * 简历数据模型
 * 结构：简历 → 章节 → 经历条目 / 块 → 列表项（可嵌套）→ 行内 mini-markdown
 * ------------------------------------------------------------------ */

/** 图标引用：内置图标库的 key，或自定义 SVG 代码 */
export interface IconRef {
  key: string
  /** 自定义 SVG 源码（当 key === 'custom' 时生效） */
  svg?: string
}

/** 头部信息行：图标 + 可选链接 + 文本 */
export interface InfoRow {
  id: string
  icon: IconRef
  link?: { text: string; url: string } | null
  text: string
}

export interface ResumeHeader {
  /** 红色大标题 */
  title: string
  rows: InfoRow[]
}

/** 条目头部的各种"零件" */
export type HeaderChip =
  | { id: string; type: 'brand'; text: string; color: string; icon: IconRef }
  | { id: string; type: 'tag'; text: string; tone: 'gray' | 'blue' }
  | { id: string; type: 'link'; text: string; url: string }
  | { id: string; type: 'badge'; left: string; right: string }
  | { id: string; type: 'text'; text: string }

export interface ExpHeader {
  chips: HeaderChip[]
}

export interface ListItem {
  id: string
  /** 行内 mini-markdown：**加粗** `代码` [文字](url) */
  text: string
  children: ListItem[]
  /** 禁止跨页：该列表项（含子项）整体保持在同一页 */
  noBreak?: boolean
  /** 强制分页：从该列表项开始新的一页 */
  pageBreakBefore?: boolean
}

export interface BlockBase {
  id: string
  /** 禁止跨页：整块保持在同一页 */
  noBreak?: boolean
  /** 强制分页：从该块开始新的一页 */
  pageBreakBefore?: boolean
}

export interface ListBlock extends BlockBase {
  type: 'list'
  items: ListItem[]
}

export interface BlockTitleBlock extends BlockBase {
  type: 'blockTitle'
  text: string
  link?: { text: string; url: string } | null
}

export interface ParagraphBlock extends BlockBase {
  type: 'paragraph'
  text: string
}

export type Block = ListBlock | BlockTitleBlock | ParagraphBlock

/** 经历条目：头部零件 + 若干块 */
export interface ExpItem {
  id: string
  kind: 'exp'
  header: ExpHeader
  blocks: Block[]
  noBreak?: boolean
  pageBreakBefore?: boolean
}

export type SectionChild = ExpItem | Block

export interface Section {
  id: string
  title: string
  /** 模块显隐：隐藏后不参与渲染与分页 */
  hidden?: boolean
  children: SectionChild[]
  noBreak?: boolean
  pageBreakBefore?: boolean
}

/** 主题变量覆盖（留空则使用主题默认值） */
export interface ThemeOverrides {
  colorText?: string
  colorText2?: string
  colorStrong?: string
  colorAccent?: string
  colorTitle?: string
  colorLink?: string
  colorCode?: string
  colorCodeBg?: string
  colorTagText?: string
  colorTagBg?: string
  colorTagBlueText?: string
  colorTagBlueBg?: string
  colorBlockTitleBg?: string
  colorRule?: string
  colorMuted?: string
  bulletLevel1?: string
  bulletLevel2?: string
  bulletLevel3?: string
  radius?: number
}

/** 版式参数（设计稿坐标系：页面宽 850px） */
export interface StyleConfig {
  themeId: string
  /** 密度档位：紧凑（默认，目标 2 页）/ 标准 / 宽松 */
  density: 'compact' | 'standard' | 'relaxed'
  /** 正文字体族 key（见 theme/themes.ts 的 FONT_FAMILIES） */
  fontFamily: string
  /** 正文字号 px */
  fontSize: number
  /** 正文行高倍数 */
  lineHeight: number
  /** 块间距缩放系数（1 = 原版间距，越小越紧凑） */
  gapScale: number
  /** 正文左右内边距（设计稿 px）。内容宽 = 页面宽 - 2*安全边距 - 2*contentPaddingX */
  contentPaddingX: number
  /** 打印安全边距 mm */
  safeMarginMm: number
  /** 页眉高度（设计稿 px） */
  headerHeight: number
  /** 页脚高度（设计稿 px） */
  footerHeight: number
  /** 是否显示页眉（首页始终不显示） */
  showHeader: boolean
  /** 是否显示页脚页码 */
  showFooter: boolean
  /** 正文区上内边距（设计稿 px） */
  bodyPaddingTop: number
  /** 正文区下内边距（设计稿 px） */
  bodyPaddingBottom: number
  /** 首页额外上留白（设计稿 px） */
  firstPageExtraTop: number
  overrides: ThemeOverrides
}

export interface Resume {
  id: string
  /** 管理用名称（也是 data/*.json 文件名来源与页眉标题） */
  name: string
  updatedAt: string
  style: StyleConfig
  header: ResumeHeader
  sections: Section[]
}

/** 简历列表项（用于多简历管理） */
export interface ResumeMeta {
  file: string
  name: string
  updatedAt: string
}

/* ------------------------------------------------------------------ *
 * 分页用：扁平化 atom 模型
 * ------------------------------------------------------------------ */

export type AtomKind = 'resumeHeader' | 'sectionTitle' | 'expHeader' | 'blockTitle' | 'listItem' | 'paragraph'

export interface Atom {
  id: string
  kind: AtomKind
  /** 列表项层级 1/2/3 */
  level?: 1 | 2 | 3
  /** 左侧缩进 px（祖先层级累加） */
  indent: number
  text: string
  link?: { text: string; url: string } | null
  chips?: HeaderChip[]
  /** 简历头部信息行（仅 resumeHeader 使用） */
  rows?: InfoRow[]
  marginTop: number
  marginBottom: number
  /** 必须与下一个 atom 同页 */
  keepWithNext: boolean
  /** 若自身高度 <= 该值，则必须与下一个 atom 同页（用于"我的职责："这类短标签行） */
  keepWithNextIfShort?: number
  /** 强制从新页开始 */
  pageBreakBefore: boolean
  /** 所属的"禁止跨页"分组 id（同组 atom 必须同页） */
  groupId?: string
  /** 定位用：所属块 id */
  blockId?: string
  /** 超高拆分时使用：子 atom */
  childrenAtoms?: Atom[]
  /** 溯源信息（用于从预览跳回编辑器） */
  path?: { sectionId: string; expId?: string; blockId?: string; itemId?: string }
}

export interface Page {
  index: number
  atoms: Atom[]
  /** 该页正文区实际占用高度 */
  usedHeight: number
  /** 页底留白高度 */
  slack: number
}

export interface PaginationResult {
  pages: Page[]
  /** 溢出页面的 atom id（单个 atom 高于整页正文区） */
  overflowAtomIds: string[]
  /** 标记了"禁止跨页"但因高于一页而被迫拆开的分组 id */
  brokenGroupIds: string[]
  bodyHeight: number
  contentWidth: number
}
