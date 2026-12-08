<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'

/**
 * 文字压力（参考 vue-bits 的 Text Pressure）：
 * 每个字符根据与光标的距离改变字重与形变，形成被"压"出来的效果。
 */
const props = withDefaults(
  defineProps<{
    /** 支持用 \n 分行 */
    text: string
    /** 影响半径（px） */
    radius?: number
    minWeight?: number
    maxWeight?: number
  }>(),
  { radius: 180, minWeight: 400, maxWeight: 900 }
)

const lines = computed(() => props.text.split('\n'))
const wrap = ref<HTMLElement | null>(null)
const chars = ref<HTMLElement[]>([])
let raf = 0
const current: number[] = []
const target: number[] = []
let pointer = { x: -9999, y: -9999 }

function setRefs(el: any, i: number) {
  if (el) chars.value[i] = el as HTMLElement
}

function onMove(e: MouseEvent) {
  pointer = { x: e.clientX, y: e.clientY }
}

function onLeave() {
  pointer = { x: -9999, y: -9999 }
}

function tick() {
  const list = chars.value
  for (let i = 0; i < list.length; i++) {
    const el = list[i]
    if (!el) continue
    const r = el.getBoundingClientRect()
    const cx = r.left + r.width / 2
    const cy = r.top + r.height / 2
    const d = Math.hypot(cx - pointer.x, cy - pointer.y)
    const p = Math.max(0, 1 - d / props.radius)
    target[i] = p
    current[i] = (current[i] ?? 0) + (p - (current[i] ?? 0)) * 0.18
    const c = current[i]
    const w = Math.round(props.minWeight + (props.maxWeight - props.minWeight) * c)
    el.style.fontWeight = String(w)
    el.style.transform = `scale(${1 + c * 0.12}, ${1 + c * 0.34})`
    el.style.letterSpacing = `${(c * 0.02).toFixed(3)}em`
  }
  raf = requestAnimationFrame(tick)
}

onMounted(() => {
  window.addEventListener('mousemove', onMove, { passive: true })
  window.addEventListener('mouseleave', onLeave)
  tick()
})

onBeforeUnmount(() => {
  cancelAnimationFrame(raf)
  window.removeEventListener('mousemove', onMove)
  window.removeEventListener('mouseleave', onLeave)
})
</script>

<template>
  <h1 ref="wrap" class="tp">
    <span v-for="(line, li) in lines" :key="li" class="tp__line">
      <span
        v-for="(ch, ci) in line.split('')"
        :key="`${li}-${ci}`"
        :ref="(el) => setRefs(el, li * 100 + ci)"
        class="tp__char"
        >{{ ch }}</span
      >
    </span>
  </h1>
</template>

<style scoped>
.tp {
  margin: 22px 0 26px;
  font-size: clamp(38px, 6.4vw, 68px);
  line-height: 1.1;
  font-weight: 800;
  letter-spacing: -0.02em;
  cursor: default;
  user-select: none;
}

.tp__line {
  display: block;
  white-space: nowrap;
}

.tp__char {
  display: inline-block;
  transform-origin: 50% 85%;
  will-change: transform, font-weight;
  transition: font-weight 0.08s linear;
}
</style>
