import { ref, watch } from 'vue'

export type ThemeMode = 'dark' | 'light'

const KEY = 'jianli:theme'
const mode = ref<ThemeMode>('light')

function apply(m: ThemeMode) {
  document.documentElement.setAttribute('data-theme', m)
  document.documentElement.classList.toggle('is-dark', m === 'dark')
}

export function useTheme() {
  function init() {
    const saved = localStorage.getItem(KEY) as ThemeMode | null
    mode.value = saved === 'light' || saved === 'dark' ? saved : 'light'
    apply(mode.value)
  }

  function toggle() {
    mode.value = mode.value === 'dark' ? 'light' : 'dark'
  }

  /**
   * 水波纹切换：用 View Transitions API 做圆形揭示。
   * 新主题在过渡期间是真实渲染出来的，不会像"整屏纯色遮罩"那样出现黑屏/白屏。
   * 浏览器不支持时直接切换。
   */
  function toggleWithRipple(event?: MouseEvent) {
    const next: ThemeMode = mode.value === 'dark' ? 'light' : 'dark'
    const doc = document as any
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

    if (!event || reduce || typeof doc.startViewTransition !== 'function') {
      mode.value = next
      apply(next)
      return
    }

    const x = event.clientX
    const y = event.clientY
    const end = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y))

    const transition = doc.startViewTransition(() => {
      mode.value = next
      apply(next)
    })

    transition.ready
      .then(() => {
        document.documentElement.animate(
          {
            clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${end}px at ${x}px ${y}px)`]
          },
          {
            duration: 620,
            easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
            pseudoElement: '::view-transition-new(root)'
          }
        )
      })
      .catch(() => {
        /* 过渡失败时保持已切换的主题 */
      })
  }

  watch(mode, (m) => {
    localStorage.setItem(KEY, m)
    apply(m)
  })

  return { mode, init, toggle, toggleWithRipple }
}
