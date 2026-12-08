<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'

/**
 * 像素卡片：卡片上覆盖一层像素网格，
 * 鼠标经过时附近像素依次点亮并随时间衰减，形成像素化的光晕扫过效果。
 */
const props = withDefaults(defineProps<{ cell?: number; color?: string }>(), {
  cell: 26,
  color: '#7cff67'
})

const wrap = ref<HTMLElement | null>(null)
const canvas = ref<HTMLCanvasElement | null>(null)
let raf = 0
let w = 0
let h = 0
let cols = 0
let rows = 0
let energy: Float32Array = new Float32Array(0)
let ctx: CanvasRenderingContext2D | null = null

function resize() {
  const el = wrap.value
  const cv = canvas.value
  if (!el || !cv) return
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  w = el.clientWidth
  h = el.clientHeight
  cv.width = w * dpr
  cv.height = h * dpr
  ctx = cv.getContext('2d')
  ctx?.setTransform(dpr, 0, 0, dpr, 0, 0)
  cols = Math.ceil(w / props.cell)
  rows = Math.ceil(h / props.cell)
  energy = new Float32Array(cols * rows)
}

function paint(px: number, py: number, amount: number) {
  const cx = Math.floor(px / props.cell)
  const cy = Math.floor(py / props.cell)
  for (let y = cy - 2; y <= cy + 2; y++) {
    for (let x = cx - 2; x <= cx + 2; x++) {
      if (x < 0 || y < 0 || x >= cols || y >= rows) continue
      const d = Math.hypot(x - cx, y - cy)
      const k = Math.max(0, 1 - d / 2.6) * amount
      const i = y * cols + x
      energy[i] = Math.min(1, energy[i] + k)
    }
  }
}

function onMove(e: MouseEvent) {
  const r = wrap.value?.getBoundingClientRect()
  if (!r) return
  paint(e.clientX - r.left, e.clientY - r.top, 0.55)
}

function onLeave() {
  for (let i = 0; i < energy.length; i++) energy[i] *= 0.5
}

function draw() {
  if (!ctx) return
  ctx.clearRect(0, 0, w, h)
  const c = props.cell
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const i = y * cols + x
      const e = energy[i]
      if (e > 0.015) {
        ctx.globalAlpha = e * 0.62
        ctx.fillStyle = props.color
        ctx.fillRect(x * c + 1, y * c + 1, c - 2, c - 2)
        energy[i] = e * 0.93
      } else if (e !== 0) {
        energy[i] = 0
      }
    }
  }
  ctx.globalAlpha = 1
  raf = requestAnimationFrame(draw)
}

onMounted(() => {
  resize()
  draw()
  window.addEventListener('resize', resize)
})

onBeforeUnmount(() => {
  cancelAnimationFrame(raf)
  window.removeEventListener('resize', resize)
})
</script>

<template>
  <div ref="wrap" class="pixel-card" @mousemove="onMove" @mouseleave="onLeave">
    <canvas ref="canvas" class="pixel-card__canvas" />
    <div class="pixel-card__body">
      <slot />
    </div>
  </div>
</template>

<style scoped>
.pixel-card {
  position: relative;
  border-radius: 18px;
  border: 1px solid var(--site-card-line);
  background: var(--site-card);
  overflow: hidden;
  isolation: isolate;
}

.pixel-card__canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 0;
}

.pixel-card__body {
  position: relative;
  z-index: 1;
  padding: 26px 24px;
}
</style>
