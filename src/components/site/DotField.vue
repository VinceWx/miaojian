<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'

/**
 * 点阵背景（参考 vue-bits 的 Dot Field）：
 * 均匀网格上的小圆点，靠近鼠标时放大并变亮，形成跟随光标的"力场"。
 */
const canvas = ref<HTMLCanvasElement | null>(null)
let raf = 0
let ctx: CanvasRenderingContext2D | null = null
let w = 0
let h = 0
const mouse = { x: -9999, y: -9999 }
const SPACING = 26
let color = 'rgba(11,13,16,0.16)'

function resize() {
  const el = canvas.value
  if (!el) return
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  w = el.clientWidth
  h = el.clientHeight
  el.width = w * dpr
  el.height = h * dpr
  ctx = el.getContext('2d')
  ctx?.setTransform(dpr, 0, 0, dpr, 0, 0)
  const css = getComputedStyle(document.documentElement)
  const dark = document.documentElement.getAttribute('data-theme') === 'dark'
  color = dark ? 'rgba(255,255,255,0.22)' : 'rgba(11,13,16,0.18)'
  void css
}

function draw() {
  if (!ctx) return
  ctx.clearRect(0, 0, w, h)
  ctx.fillStyle = color
  const cols = Math.ceil(w / SPACING)
  const rows = Math.ceil(h / SPACING)
  for (let i = 0; i <= cols; i++) {
    for (let j = 0; j <= rows; j++) {
      const x = i * SPACING
      const y = j * SPACING
      const dx = x - mouse.x
      const dy = y - mouse.y
      const dist = Math.sqrt(dx * dx + dy * dy)
      const influence = Math.max(0, 1 - dist / 170)
      const r = 1.1 + influence * 2.6
      ctx.globalAlpha = 0.35 + influence * 0.65
      ctx.beginPath()
      ctx.arc(x, y, r, 0, Math.PI * 2)
      ctx.fill()
    }
  }
  ctx.globalAlpha = 1
  raf = requestAnimationFrame(draw)
}

function onMove(e: MouseEvent) {
  const rect = canvas.value?.getBoundingClientRect()
  if (!rect) return
  mouse.x = e.clientX - rect.left
  mouse.y = e.clientY - rect.top
}

function onLeave() {
  mouse.x = -9999
  mouse.y = -9999
}

onMounted(() => {
  resize()
  draw()
  window.addEventListener('resize', resize)
  window.addEventListener('mousemove', onMove, { passive: true })
  window.addEventListener('mouseleave', onLeave)
})

onBeforeUnmount(() => {
  cancelAnimationFrame(raf)
  window.removeEventListener('resize', resize)
  window.removeEventListener('mousemove', onMove)
  window.removeEventListener('mouseleave', onLeave)
})
</script>

<template>
  <canvas ref="canvas" class="dot-field" aria-hidden="true" />
</template>

<style scoped>
.dot-field {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}
</style>
