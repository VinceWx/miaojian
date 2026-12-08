<script setup lang="ts">
import { ref } from 'vue'

/**
 * 高光按钮（参考 vue-bits 的 Specular Button）：
 * 玻璃质感按钮，边缘会捕捉光线，高光随光标滑动。
 */
const mx = ref(50)
const my = ref(50)
const el = ref<HTMLButtonElement | null>(null)

function onMove(e: MouseEvent) {
  const r = el.value?.getBoundingClientRect()
  if (!r) return
  mx.value = ((e.clientX - r.left) / r.width) * 100
  my.value = ((e.clientY - r.top) / r.height) * 100
}
</script>

<template>
  <button
    ref="el"
    class="spec"
    :style="{ '--mx': `${mx}%`, '--my': `${my}%` }"
    @mousemove="onMove"
  >
    <span class="spec__glow" />
    <span class="spec__edge" />
    <span class="spec__label"><slot /></span>
  </button>
</template>

<style scoped>
.spec {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  height: 32px;
  padding: 0 14px;
  border: none;
  border-radius: 10px;
  background: linear-gradient(180deg, #ff5c93, var(--brand, #f0407b));
  color: #fff;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  overflow: hidden;
  isolation: isolate;
  box-shadow: 0 6px 18px rgba(240, 64, 123, 0.32), inset 0 1px 0 rgba(255, 255, 255, 0.35);
  transition: transform 0.18s cubic-bezier(0.22, 1, 0.36, 1);
}

.spec:hover {
  transform: translateY(-1px);
}

.spec:active {
  transform: translateY(0) scale(0.98);
}

/* 表面高光：跟随光标 */
.spec__glow {
  position: absolute;
  inset: 0;
  background: radial-gradient(110px circle at var(--mx) var(--my), rgba(255, 255, 255, 0.42), transparent 62%);
  opacity: 0;
  transition: opacity 0.25s;
  pointer-events: none;
}

.spec:hover .spec__glow {
  opacity: 1;
}

/* 边缘高光：只描边，不盖住内容 */
.spec__edge {
  position: absolute;
  inset: 0;
  border-radius: inherit;
  padding: 1.2px;
  background: radial-gradient(90px circle at var(--mx) var(--my), rgba(255, 255, 255, 0.95), transparent 70%);
  -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
  -webkit-mask-composite: xor;
  mask-composite: exclude;
  pointer-events: none;
}

.spec__label {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 6px;
}
</style>
