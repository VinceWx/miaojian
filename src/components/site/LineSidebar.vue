<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'

export interface SideSection {
  id: string
  label: string
}

const props = defineProps<{ sections: SideSection[] }>()

const active = ref(props.sections[0]?.id ?? '')
const el = ref<HTMLElement | null>(null)
let io: IntersectionObserver | null = null

function jump(id: string) {
  active.value = id
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

/** 只有光标靠近导引栏本身时才响应：靠近哪一项，哪一项短线变长、变亮 */
function applyProximity(clientX: number | null, clientY: number | null) {
  const root = el.value
  if (!root) return
  const items = root.querySelectorAll<HTMLElement>('.line-side__item')
  const near =
    clientX !== null && clientY !== null && clientX <= root.getBoundingClientRect().right + 56
  items.forEach((item) => {
    let p = 0
    if (near) {
      const r = item.getBoundingClientRect()
      p = Math.max(0, 1 - Math.abs(r.top + r.height / 2 - clientY!) / 110)
    }
    item.style.setProperty('--p', p.toFixed(3))
  })
}

function onMove(e: MouseEvent) {
  applyProximity(e.clientX, e.clientY)
}

function onLeave() {
  applyProximity(null, null)
}

onMounted(() => {
  window.addEventListener('mousemove', onMove, { passive: true })
  document.addEventListener('mouseleave', onLeave)
  if (typeof IntersectionObserver === 'undefined') return
  io = new IntersectionObserver(
    (entries) => {
      const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)
      if (visible[0]) active.value = visible[0].target.id
    },
    { threshold: [0.2, 0.5, 0.8], rootMargin: '-20% 0px -40% 0px' }
  )
  props.sections.forEach((s) => {
    const node = document.getElementById(s.id)
    if (node) io?.observe(node)
  })
})

onBeforeUnmount(() => {
  window.removeEventListener('mousemove', onMove)
  document.removeEventListener('mouseleave', onLeave)
  io?.disconnect()
})
</script>

<template>
  <!-- 传送到 body：避免被带 transform 的祖先容器破坏 fixed 定位 -->
  <Teleport to="body">
    <nav ref="el" class="line-side" aria-label="页面导航">
      <button
        v-for="(s, i) in sections"
        :key="s.id"
        class="line-side__item"
        :class="{ 'is-active': active === s.id }"
        @click="jump(s.id)"
      >
        <span class="line-side__dash" />
        <span class="line-side__idx">{{ String(i + 1).padStart(2, '0') }}</span>
        <span class="line-side__label">{{ s.label }}</span>
      </button>
    </nav>
  </Teleport>
</template>

<style scoped>
.line-side {
  position: fixed;
  left: 22px;
  top: 50%;
  transform: translateY(-50%);
  z-index: 900;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.line-side__item {
  display: flex;
  align-items: center;
  gap: 10px;
  border: none;
  background: transparent;
  cursor: pointer;
  padding: 3px 0;
  color: var(--site-muted);
  text-align: left;
  --p: 0;
  transition: color 0.25s;
}

.line-side__dash {
  width: calc(16px + var(--p) * 30px);
  height: 2px;
  border-radius: 2px;
  background: color-mix(in srgb, var(--side-accent) calc(var(--p) * 100%), var(--site-muted));
  opacity: 0.55;
  transition: width 0.25s cubic-bezier(0.22, 1, 0.36, 1);
}

.line-side__idx {
  font-size: 11px;
  font-variant-numeric: tabular-nums;
  letter-spacing: 0.04em;
  opacity: 0.8;
}

.line-side__label {
  font-size: 13px;
  font-weight: 500;
}

.line-side__item.is-active {
  color: var(--side-accent);
}

.line-side__item.is-active .line-side__dash {
  width: 46px;
  background: var(--side-accent);
  opacity: 1;
}

.line-side__item:hover {
  color: var(--side-accent);
}

@media (max-width: 1180px) {
  .line-side {
    display: none;
  }
}
</style>
