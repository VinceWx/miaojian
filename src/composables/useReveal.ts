import { onBeforeUnmount, onMounted, ref } from 'vue'

/**
 * 滚动入场：给容器内带 [data-reveal] 的元素依次加上 is-in，
 * 配合 CSS 的过渡实现错峰上浮。
 */
export function useReveal() {
  const root = ref<HTMLElement | null>(null)
  let io: IntersectionObserver | null = null

  onMounted(() => {
    const el = root.value
    if (!el) return
    const targets = Array.from(el.querySelectorAll<HTMLElement>('[data-reveal]'))
    if (typeof IntersectionObserver === 'undefined') {
      targets.forEach((t) => t.classList.add('is-in'))
      return
    }
    io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add('is-in')
            io?.unobserve(e.target)
          }
        }
      },
      { threshold: 0.14, rootMargin: '0px 0px -40px 0px' }
    )
    targets.forEach((t, i) => {
      t.style.transitionDelay = `${Math.min(i % 6, 5) * 70}ms`
      io?.observe(t)
    })
  })

  onBeforeUnmount(() => io?.disconnect())

  return { root }
}

/** 滚动视差：把滚动距离写进 CSS 变量，元素按不同倍率位移 */
export function useParallax() {
  const scrollY = ref(0)
  let raf = 0

  function onScroll() {
    cancelAnimationFrame(raf)
    raf = requestAnimationFrame(() => {
      scrollY.value = window.scrollY
    })
  }

  onMounted(() => {
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
  })

  onBeforeUnmount(() => {
    cancelAnimationFrame(raf)
    window.removeEventListener('scroll', onScroll)
  })

  return { scrollY }
}

/** 数字滚动：元素进入视口后从 0 滚到目标值 */
export function useCountUp(duration = 1200) {
  const el = ref<HTMLElement | null>(null)
  const value = ref(0)
  let io: IntersectionObserver | null = null

  function run(target: number) {
    const start = performance.now()
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration)
      const eased = 1 - Math.pow(1 - p, 3)
      value.value = Math.round(target * eased)
      if (p < 1) requestAnimationFrame(tick)
    }
    requestAnimationFrame(tick)
  }

  onMounted(() => {
    const node = el.value
    if (!node) return
    const target = Number(node.dataset.count ?? 0)
    if (typeof IntersectionObserver === 'undefined') {
      value.value = target
      return
    }
    io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            run(target)
            io?.unobserve(e.target)
          }
        }
      },
      { threshold: 0.4 }
    )
    io.observe(node)
  })

  onBeforeUnmount(() => io?.disconnect())

  return { el, value }
}
