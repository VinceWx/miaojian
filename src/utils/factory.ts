import type { Block, ExpItem, ListItem, Resume, Section, SectionChild, StyleConfig } from '../types/resume'
import { DEFAULT_STYLE, applyDensity } from '../theme/themes'
import { mdToHtml } from './inline'

let seq = 0
export function uid(prefix = 'id'): string {
  seq++
  return `${prefix}_${Date.now().toString(36)}_${seq.toString(36)}${Math.random().toString(36).slice(2, 6)}`
}

export function nowIso(): string {
  return new Date().toISOString()
}

/** 空简历骨架 */
export function createEmptyResume(name = '未命名简历'): Resume {
  const section: Section = {
    id: uid('sec'),
    title: '经历',
    children: [
      {
        id: uid('exp'),
        kind: 'exp',
        header: {
          chips: [
            { id: uid('chip'), type: 'brand', text: '公司', color: '#2f5597', icon: { key: 'briefcase' } },
            { id: uid('chip'), type: 'tag', text: '岗位', tone: 'gray' },
            { id: uid('chip'), type: 'text', text: '— 2025.1 - 2025.6' }
          ]
        },
        blocks: [
          {
            id: uid('blk'),
            type: 'blockTitle',
            text: '项目名称',
            link: null
          },
          {
            id: uid('blk'),
            type: 'list',
            items: [
              {
                id: uid('li'),
                text: mdToHtml('**背景：**在这里写项目背景。'),
                children: [
                  { id: uid('li'), text: mdToHtml('**我的职责：**在这里写你做了什么。'), children: [] }
                ]
              }
            ]
          }
        ]
      }
    ]
  }

  return {
    id: uid('resume'),
    name,
    updatedAt: nowIso(),
    style: { ...DEFAULT_STYLE, overrides: {} },
    header: {
      title: name,
      rows: [
        { id: uid('row'), icon: { key: 'phone' }, text: '138-0000-0000' },
        { id: uid('row'), icon: { key: 'email' }, text: 'you@example.com' },
        { id: uid('row'), icon: { key: 'github' }, link: { text: 'github.com/you', url: 'https://github.com/you' }, text: '' }
      ]
    },
    sections: [section]
  }
}

/* ------------------------------------------------------------------ *
 * 归一化：补全缺失字段与 id，保证导入的 JSON / 手写 JSON 都能安全渲染
 * ------------------------------------------------------------------ */

function normalizeListItem(raw: any): ListItem {
  return {
    id: raw?.id || uid('li'),
    text: mdToHtml(typeof raw?.text === 'string' ? raw.text : ''),
    children: Array.isArray(raw?.children) ? raw.children.map(normalizeListItem) : [],
    noBreak: !!raw?.noBreak,
    pageBreakBefore: !!raw?.pageBreakBefore
  }
}

function normalizeBlock(raw: any): Block {
  const type = raw?.type
  const base = {
    id: raw?.id || uid('blk'),
    noBreak: !!raw?.noBreak,
    pageBreakBefore: !!raw?.pageBreakBefore
  }
  if (type === 'blockTitle') {
    return { ...base, type: 'blockTitle', text: mdToHtml(raw?.text ?? ''), link: raw?.link ?? null }
  }
  if (type === 'paragraph') {
    return { ...base, type: 'paragraph', text: mdToHtml(raw?.text ?? '') }
  }
  return {
    ...base,
    type: 'list',
    items: Array.isArray(raw?.items) ? raw.items.map(normalizeListItem) : []
  }
}

function normalizeChild(raw: any): SectionChild {
  if (raw?.kind === 'exp' || raw?.header) {
    const exp: ExpItem = {
      id: raw?.id || uid('exp'),
      kind: 'exp',
      header: { chips: Array.isArray(raw?.header?.chips) ? raw.header.chips.map((c: any) => ({ ...c, id: c?.id || uid('chip') })) : [] },
      blocks: Array.isArray(raw?.blocks) ? raw.blocks.map(normalizeBlock) : [],
      noBreak: !!raw?.noBreak,
      pageBreakBefore: !!raw?.pageBreakBefore
    }
    return exp
  }
  return normalizeBlock(raw)
}

export function normalizeResume(raw: any): Resume {
  // 旧数据没有 density 字段：迁移到新的默认密度档位（紧凑）
  const rawStyle = raw?.style ?? {}
  const migrated =
    rawStyle.density === undefined
      ? applyDensity({ ...DEFAULT_STYLE, ...rawStyle, overrides: { ...(rawStyle.overrides ?? {}) } }, 'compact')
      : null

  const style: StyleConfig = migrated ?? {
    ...DEFAULT_STYLE,
    ...rawStyle,
    overrides: { ...(rawStyle.overrides ?? {}) }
  }

  return {
    id: raw?.id || uid('resume'),
    name: raw?.name ?? '未命名简历',
    updatedAt: raw?.updatedAt ?? nowIso(),
    style,
    header: {
      title: raw?.header?.title ?? raw?.name ?? '未命名简历',
      rows: Array.isArray(raw?.header?.rows)
        ? raw.header.rows.map((r: any) => ({
            id: r?.id || uid('row'),
            icon: r?.icon ?? { key: 'none' },
            link: r?.link ?? null,
            text: r?.text ?? ''
          }))
        : []
    },
    sections: Array.isArray(raw?.sections)
      ? raw.sections.map((s: any) => ({
          id: s?.id || uid('sec'),
          title: s?.title ?? '',
          hidden: !!s?.hidden,
          children: Array.isArray(s?.children) ? s.children.map(normalizeChild) : [],
          noBreak: !!s?.noBreak,
          pageBreakBefore: !!s?.pageBreakBefore
        }))
      : []
  }
}

/** 深拷贝 */
export function cloneResume(r: Resume): Resume {
  return JSON.parse(JSON.stringify(r)) as Resume
}
