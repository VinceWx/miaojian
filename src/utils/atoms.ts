import type { Atom, Block, ExpItem, ListItem, Resume, Section, SectionChild } from '../types/resume'

/* ------------------------------------------------------------------ *
 * 简历 → 扁平 atom 序列
 *
 * 分页的最小单位是 atom：一个列表项 / 一个标题 / 一个段落。
 * 原版的列表缩进完全由各级 li 的 padding-left 累加构成（ul 本身 padding: 0），
 * 因此可以安全地把嵌套结构拍平成"带缩进的一维序列"，
 * 测量与分页都在这个一维序列上进行。
 * ------------------------------------------------------------------ */

/** 各级 li 自身的左内边距（与 resume.css 保持一致） */
const LEVEL_PADDING: Record<1 | 2 | 3, number> = { 1: 18, 2: 18, 3: 16 }
/** 各级 li 的下外边距 */
const LEVEL_MARGIN_BOTTOM: Record<1 | 2 | 3, number> = { 1: 8, 2: 6, 3: 4 }
/** 嵌套 ul 的上外边距（只作用于该 ul 的第一个 li） */
const NESTED_UL_MARGIN_TOP: Record<2 | 3, number> = { 2: 6, 3: 4 }

function indentOf(level: 1 | 2 | 3): number {
  let sum = 0
  for (let l = 1; l < level; l++) sum += LEVEL_PADDING[l as 1 | 2 | 3]
  return sum
}

function isExp(child: SectionChild): child is ExpItem {
  return (child as ExpItem).kind === 'exp'
}

interface Ctx {
  sectionId: string
  expId?: string
  blockId?: string
}

function listItemAtoms(item: ListItem, depth: number, first: boolean, ctx: Ctx, groupId?: string): Atom {
  const level = Math.min(depth + 1, 3) as 1 | 2 | 3
  const ownGroup = item.noBreak ? `li:${item.id}` : undefined
  const gid = ownGroup ?? groupId

  const atom: Atom = {
    id: `atom:${item.id}`,
    kind: 'listItem',
    level,
    indent: indentOf(level),
    text: item.text,
    marginTop: first && depth > 0 ? NESTED_UL_MARGIN_TOP[level as 2 | 3] ?? 0 : 0,
    marginBottom: LEVEL_MARGIN_BOTTOM[level],
    keepWithNext: false,
    keepWithNextIfShort: item.children.length > 0 ? 56 : undefined,
    pageBreakBefore: !!item.pageBreakBefore,
    groupId: gid,
    blockId: ctx.blockId,
    path: { ...ctx, itemId: item.id }
  }

  const children: Atom[] = []
  item.children.forEach((child, i) => {
    children.push(listItemAtoms(child, depth + 1, i === 0, ctx, gid))
  })
  if (children.length) atom.childrenAtoms = children
  return atom
}

function blockAtoms(block: Block, ctx: Ctx): Atom[] {
  const gid = block.noBreak ? `blk:${block.id}` : undefined
  const base = { blockId: block.id }

  if (block.type === 'blockTitle') {
    return [
      {
        id: `atom:${block.id}`,
        kind: 'blockTitle',
        indent: 0,
        text: block.text,
        link: block.link ?? null,
        marginTop: 15,
        marginBottom: 10,
        keepWithNext: true,
        pageBreakBefore: !!block.pageBreakBefore,
        groupId: gid,
        ...base,
        path: { ...ctx, blockId: block.id }
      }
    ]
  }

  if (block.type === 'paragraph') {
    return [
      {
        id: `atom:${block.id}`,
        kind: 'paragraph',
        indent: 0,
        text: block.text,
        marginTop: 0,
        marginBottom: 8,
        keepWithNext: false,
        pageBreakBefore: !!block.pageBreakBefore,
        groupId: gid,
        ...base,
        path: { ...ctx, blockId: block.id }
      }
    ]
  }

  // list
  const out: Atom[] = []
  block.items.forEach((item, i) => {
    const atoms = listItemAtoms(item, 0, i === 0, { ...ctx, blockId: block.id }, gid)
    out.push(atoms)
    // 首个列表项承载整块的"强制分页"标记
    if (i === 0 && block.pageBreakBefore) atoms.pageBreakBefore = true
  })
  return out
}

function sectionAtoms(section: Section): Atom[] {
  const out: Atom[] = []
  const secGroup = section.noBreak ? `sec:${section.id}` : undefined

  out.push({
    id: `atom:sec:${section.id}`,
    kind: 'sectionTitle',
    indent: 0,
    text: section.title,
    marginTop: 30,
    marginBottom: 15,
    keepWithNext: true,
    pageBreakBefore: !!section.pageBreakBefore,
    groupId: secGroup,
    path: { sectionId: section.id }
  })

  section.children.forEach((child, idx) => {
    if (isExp(child)) {
      const expGroup = child.noBreak ? `exp:${child.id}` : undefined
      out.push({
        id: `atom:exph:${child.id}`,
        kind: 'expHeader',
        indent: 0,
        text: '',
        chips: child.header.chips,
        marginTop: idx === 0 ? 0 : 25,
        marginBottom: 12,
        keepWithNext: true,
        pageBreakBefore: !!child.pageBreakBefore,
        groupId: expGroup,
        path: { sectionId: section.id, expId: child.id }
      })
      child.blocks.forEach((block) => {
        const atoms = blockAtoms(block, { sectionId: section.id, expId: child.id, blockId: block.id })
        if (expGroup) atoms.forEach((a) => (a.groupId = a.groupId ?? expGroup))
        out.push(...atoms)
      })
    } else {
      out.push(...blockAtoms(child, { sectionId: section.id, blockId: child.id }))
    }
  })

  return out
}

export function flattenResume(resume: Resume): Atom[] {
  const out: Atom[] = []

  out.push({
    id: 'atom:resume-header',
    kind: 'resumeHeader',
    indent: 0,
    text: resume.header.title,
    rows: resume.header.rows,
    marginTop: 0,
    marginBottom: 0,
    keepWithNext: false,
    pageBreakBefore: false
  })

  resume.sections
    .filter((section) => !section.hidden)
    .forEach((section) => out.push(...sectionAtoms(section)))
  return out
}

/** atom 总数（含可能被拆分出来的子 atom），用于校验 */
export function countAtoms(atoms: Atom[]): number {
  let n = 0
  const walk = (list: Atom[]) => {
    for (const a of list) {
      n++
      if (a.childrenAtoms?.length) walk(a.childrenAtoms)
    }
  }
  walk(atoms)
  return n
}
