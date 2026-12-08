<script setup lang="ts">
withDefaults(defineProps<{ dir?: 'left' | 'right' | 'up' | 'down'; size?: number }>(), {
  dir: 'right',
  size: 14
})

const rotate = { right: 0, down: 90, left: 180, up: 270 }
</script>

<template>
  <svg
    class="chevron"
    :width="size"
    :height="size"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="2.4"
    stroke-linecap="round"
    stroke-linejoin="round"
    :style="{ transform: `rotate(${rotate[dir]}deg)` }"
    aria-hidden="true"
  >
    <path d="M9 6l6 6-6 6" />
  </svg>
</template>

<style scoped>
.chevron {
  display: inline-block;
  vertical-align: -0.14em;
  flex-shrink: 0;
}
</style>
