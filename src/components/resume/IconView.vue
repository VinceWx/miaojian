<script setup lang="ts">
import { computed } from 'vue'
import type { IconRef } from '../../types/resume'
import { resolveIcon } from '../../utils/icons'

const props = defineProps<{
  icon?: IconRef | null
}>()

const resolved = computed(() => resolveIcon(props.icon))
</script>

<template>
  <svg
    v-if="resolved"
    class="r-icon"
    :viewBox="resolved.viewBox"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    <path v-if="resolved.path" :d="resolved.path" />
    <g v-else v-html="resolved.html" />
  </svg>
</template>
