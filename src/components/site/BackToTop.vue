<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'

/**
 * 弹射按钮（参考 vue-bits 的 Sling Button）：
 * 悬停时向下蓄力拉长，点击时先下压再弹起，箭头随之射出。
 */
const visible = ref(false)
const firing = ref(false)

function onScroll() {
  visible.value = window.scrollY > 320
}

function toTop() {
  if (firing.value) return
  firing.value = true
  window.scrollTo({ top: 0, behavior: 'smooth' })
  setTimeout(() => (firing.value = false), 700)
}

onMounted(() => {
  onScroll()
  window.addEventListener('scroll', onScroll, { passive: true })
})

onBeforeUnmount(() => window.removeEventListener('scroll', onScroll))
</script>

<template>
  <Transition name="btt">
    <button
      v-if="visible"
      class="sling"
      :class="{ 'is-firing': firing }"
      title="回到顶部"
      @click="toTop"
    >
      <span class="sling__ring" />
      <span class="sling__core">
        <svg class="sling__arrow" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
          <path d="M6 15l6-6 6 6" />
        </svg>
      </span>
    </button>
  </Transition>
</template>

<style scoped>
.sling {
  position: fixed;
  right: 24px;
  bottom: 28px;
  z-index: 900;
  width: 52px;
  height: 52px;
  padding: 0;
  border: none;
  background: transparent;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: transform 0.35s cubic-bezier(0.34, 1.56, 0.64, 1);
}

/* 玻璃拟态外环 */
.sling__ring {
  position: absolute;
  inset: 0;
  border-radius: 50%;
  background: var(--site-glass);
  border: 1px solid var(--site-glass-border);
  box-shadow: var(--site-shadow), inset 0 1px 0 rgba(255, 255, 255, 0.2);
  backdrop-filter: blur(18px) saturate(160%);
  -webkit-backdrop-filter: blur(18px) saturate(160%);
  transition: transform 0.35s cubic-bezier(0.34, 1.56, 0.64, 1), border-radius 0.35s;
}

.sling__core {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: var(--site-fg);
}

.sling__arrow {
  transition: transform 0.35s cubic-bezier(0.34, 1.56, 0.64, 1);
}

/* 悬停：像拉弓一样向下蓄力 */
.sling:hover .sling__ring {
  transform: translateY(5px) scaleY(1.12) scaleX(0.92);
  border-radius: 46% 46% 50% 50%;
}

.sling:hover .sling__arrow {
  transform: translateY(-2px);
}

/* 点击：下压后弹射 */
.sling.is-firing .sling__ring {
  animation: sling-fire 0.7s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.sling.is-firing .sling__arrow {
  animation: sling-arrow 0.7s cubic-bezier(0.34, 1.56, 0.64, 1);
}

@keyframes sling-fire {
  0% {
    transform: translateY(5px) scaleY(1.12) scaleX(0.92);
  }
  25% {
    transform: translateY(12px) scaleY(1.25) scaleX(0.8);
  }
  55% {
    transform: translateY(-16px) scaleY(1.2) scaleX(0.86);
  }
  100% {
    transform: translateY(0) scale(1);
  }
}

@keyframes sling-arrow {
  0% {
    transform: translateY(-2px);
    opacity: 1;
  }
  30% {
    transform: translateY(6px);
    opacity: 0.4;
  }
  60% {
    transform: translateY(-26px);
    opacity: 0;
  }
  61% {
    transform: translateY(20px);
    opacity: 0;
  }
  100% {
    transform: translateY(0);
    opacity: 1;
  }
}

.btt-enter-active,
.btt-leave-active {
  transition: opacity 0.25s, transform 0.25s;
}

.btt-enter-from,
.btt-leave-to {
  opacity: 0;
  transform: translateY(14px) scale(0.8);
}
</style>
