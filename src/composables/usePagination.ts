import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch, type Ref } from 'vue'
import type { Atom, PaginationResult, Resume } from '../types/resume'
import { flattenResume } from '../utils/atoms'
import { paginate, type AtomHeights } from '../utils/paginate'
import { computeGeometry } from '../theme/themes'

/**
 * 分页：把简历渲染到隐藏测量容器里逐块量高，再按规则装箱。
 * 测量与正式渲染使用同一个 AtomView 组件与同一套 CSS 变量，
 * 因此预览里看到的切口就是导出时的切口。
 */
export function usePagination(resume: Ref<Resume>) {
  const measureRoot = ref<HTMLElement | null>(null)
  const heights = ref<AtomHeights>({ whole: new Map(), own: new Map() })
  const measureVersion = ref(0)

  const atoms = computed<Atom[]>(() => flattenResume(resume.value))
  const geo = computed(() => computeGeometry(resume.value.style))

  function measure() {
    const root = measureRoot.value
    if (!root) return
    // 容器被隐藏（例如某些打印/折叠场景）时布局失效，跳过本次测量，
    // 保留上一次的有效高度，避免分页塌缩
    const probe = root.querySelector<HTMLElement>('[data-measure="whole"]')
    if (!probe || probe.getBoundingClientRect().width === 0) return

    const whole = new Map<string, number>()
    const own = new Map<string, number>()

    root.querySelectorAll<HTMLElement>('[data-measure="whole"] [data-atom-id]').forEach((el) => {
      whole.set(el.dataset.atomId!, el.getBoundingClientRect().height)
    })
    root.querySelectorAll<HTMLElement>('[data-measure="own"] [data-atom-id]').forEach((el) => {
      own.set(el.dataset.atomId!, el.getBoundingClientRect().height)
    })

    heights.value = { whole, own }
    measureVersion.value++
  }

  const result = computed<PaginationResult>(() =>
    paginate(atoms.value, heights.value, {
      bodyHeight: geo.value.bodyHeight,
      firstPageBodyHeight: geo.value.firstPageBodyHeight
    })
  )

  const pages = computed(() => result.value.pages)
  const pageCount = computed(() => result.value.pages.length)
  const overflowAtomIds = computed(() => result.value.overflowAtomIds)
  const brokenGroupIds = computed(() => result.value.brokenGroupIds)

  let ro: ResizeObserver | null = null
  let raf = 0

  function scheduleMeasure() {
    cancelAnimationFrame(raf)
    raf = requestAnimationFrame(() => {
      nextTick(measure)
    })
  }

  watch(
    [atoms, () => resume.value.style],
    () => scheduleMeasure(),
    { deep: true, flush: 'post' }
  )

  onMounted(async () => {
    scheduleMeasure()
    try {
      await document.fonts.ready
    } catch {
      /* ignore */
    }
    scheduleMeasure()

    if (typeof ResizeObserver !== 'undefined' && measureRoot.value) {
      ro = new ResizeObserver(() => scheduleMeasure())
      ro.observe(measureRoot.value)
    }
  })

  onBeforeUnmount(() => {
    cancelAnimationFrame(raf)
    ro?.disconnect()
  })

  return {
    atoms,
    geo,
    pages,
    pageCount,
    overflowAtomIds,
    brokenGroupIds,
    measureRoot,
    measureVersion,
    remeasure: scheduleMeasure
  }
}
