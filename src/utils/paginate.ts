import type { Atom, Page, PaginationResult } from '../types/resume'

export interface AtomHeights {
  /** 含子项的整体高度 */
  whole: Map<string, number>
  /** 仅自身文本的高度 */
  own: Map<string, number>
}

interface Piece {
  atom: Atom
  height: number
}

/**
 * 分组：把必须同页的 atom 串成一个"单元"。
 *  - keepWithNext：标题与其后第一个 atom 同页
 *  - keepWithNextIfShort：短标签行（如"我的职责："）与其后第一个 atom 同页
 *  - groupId：手动标记的"禁止跨页"分组
 *  - pageBreakBefore：强制另起一页
 */
function buildUnits(pieces: Piece[]): Piece[][] {
  const units: Piece[][] = []
  let cur: Piece[] = []

  for (let i = 0; i < pieces.length; i++) {
    const p = pieces[i]
    const next = pieces[i + 1]

    if (cur.length && p.atom.pageBreakBefore) {
      units.push(cur)
      cur = []
    }
    cur.push(p)

    const sameGroup = !!(p.atom.groupId && next && next.atom.groupId === p.atom.groupId)
    const keep =
      p.atom.keepWithNext ||
      (p.atom.keepWithNextIfShort !== undefined && p.height <= p.atom.keepWithNextIfShort)

    if (!(keep || sameGroup)) {
      units.push(cur)
      cur = []
    }
  }
  if (cur.length) units.push(cur)
  return units
}

const sum = (unit: Piece[]) => unit.reduce((s, p) => s + p.height, 0)

/**
 * 流式分页
 *
 * 与"整块装箱"不同：放不下时优先把带子项的列表项在子项边界拆开，
 * 让内容继续填充当前页，避免整块推到下一页造成大片留白。
 * 手动标记了「禁止跨页」的块不会在当前页拆分，只有连空页都放不下时才被迫拆。
 */
export function paginate(
  atoms: Atom[],
  heights: AtomHeights,
  opts: { bodyHeight: number; firstPageBodyHeight: number }
): PaginationResult {
  const broken = new Set<string>()
  const overflowAtomIds: string[] = []
  const pages: Page[] = []
  let cur: Piece[] = []
  let used = 0

  const bodyOf = (i: number) => (i === 0 ? opts.firstPageBodyHeight : opts.bodyHeight)

  const pushPage = () => {
    if (!cur.length) return
    const idx = pages.length
    const body = bodyOf(idx)
    pages.push({
      index: idx,
      atoms: cur.map((p) => p.atom),
      usedHeight: used,
      slack: Math.max(0, body - used)
    })
    cur = []
    used = 0
  }

  const place = (unit: Piece[]) => {
    cur.push(...unit)
    used += sum(unit)
  }

  const toPieces = (list: Atom[]): Piece[] =>
    list.map((atom) => ({ atom, height: heights.whole.get(atom.id) ?? 0 }))

  /** 把一个带子项的 atom 拆成「自身文本 + 子项」，返回新的单元序列 */
  const splitAtom = (p: Piece): Piece[][] => {
    const atom = p.atom
    if (atom.groupId) broken.add(atom.groupId)
    const own: Atom = {
      ...atom,
      childrenAtoms: undefined,
      marginBottom: 0,
      keepWithNext: true,
      keepWithNextIfShort: undefined,
      groupId: undefined
    }
    const ownPiece: Piece = { atom: own, height: heights.own.get(atom.id) ?? 0 }
    const childPieces = toPieces(atom.childrenAtoms ?? [])
    return buildUnits([ownPiece, ...childPieces])
  }

  let queue = buildUnits(toPieces(atoms))
  let guard = 0

  while (queue.length && guard++ < 20000) {
    const unit = queue.shift()!
    const h = sum(unit)
    let lim = bodyOf(pages.length)

    if (unit[0].atom.pageBreakBefore && cur.length) {
      pushPage()
      lim = bodyOf(pages.length)
    }

    // 放得下：直接放
    if (used + h <= lim) {
      place(unit)
      continue
    }

    const single = unit.length === 1 ? unit[0] : null
    const canSplit = !!single && !!single.atom.childrenAtoms?.length

    // 当前页还有内容时：能拆就拆（提高填充率），不能拆才换页
    if (cur.length) {
      if (canSplit && !single!.atom.groupId) {
        queue.unshift(...splitAtom(single!))
        continue
      }
      pushPage()
      lim = bodyOf(pages.length)
      if (used + h <= lim) {
        place(unit)
        continue
      }
    }

    // 空页都放不下
    if (canSplit) {
      queue.unshift(...splitAtom(single!))
      continue
    }

    if (unit.length > 1) {
      // 链条太长：放弃"必须同页"，逐个重排
      for (const p of unit) if (p.atom.groupId) broken.add(p.atom.groupId)
      queue.unshift(...unit.map((p) => [p]))
      continue
    }

    // 单个叶子节点高于整页：只能放并告警
    place(unit)
    overflowAtomIds.push(unit[0].atom.id)
  }

  pushPage()

  return {
    pages,
    overflowAtomIds,
    brokenGroupIds: Array.from(broken),
    bodyHeight: opts.bodyHeight,
    contentWidth: 0
  }
}
