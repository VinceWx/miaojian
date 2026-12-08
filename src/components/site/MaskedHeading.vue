<script setup lang="ts">
import { computed } from 'vue'

/**
 * 遮罩式标题（参考 vue-bits 的 Masked Heading）：
 * 每一行从遮罩下方滑入，逐行错峰。
 */
const props = defineProps<{ lines: string[] }>()

const splitted = computed(() => props.lines)
</script>

<template>
  <h1 class="masked-heading">
    <span v-for="(line, i) in splitted" :key="i" class="masked-line">
      <span class="masked-inner" :style="{ animationDelay: `${120 + i * 130}ms` }">{{ line }}</span>
    </span>
  </h1>
</template>

<style scoped>
.masked-heading {
  margin: 22px 0 26px;
  font-size: clamp(38px, 6.4vw, 68px);
  line-height: 1.08;
  font-weight: 800;
  letter-spacing: -0.03em;
}

.masked-line {
  display: block;
  overflow: hidden;
  padding-bottom: 0.06em;
}

.masked-inner {
  display: inline-block;
  transform: translateY(110%);
  opacity: 0;
  animation: masked-rise 0.95s cubic-bezier(0.22, 1, 0.36, 1) forwards;
}

@keyframes masked-rise {
  to {
    transform: translateY(0);
    opacity: 1;
  }
}

@media (prefers-reduced-motion: reduce) {
  .masked-inner {
    transform: none;
    opacity: 1;
    animation: none;
  }
}
</style>
