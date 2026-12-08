<script setup lang="ts">
import type { HeaderChip } from '../../types/resume'
import IconView from './IconView.vue'

defineProps<{ chips: HeaderChip[] }>()
</script>

<template>
  <template v-for="chip in chips" :key="chip.id">
    <!-- 彩色品牌标签 -->
    <span v-if="chip.type === 'brand'" class="r-brand-tag" :style="{ backgroundColor: chip.color }">
      <IconView :icon="chip.icon" />
      {{ chip.text }}
    </span>

    <!-- 文本小标签 -->
    <span v-else-if="chip.type === 'tag'" class="r-text-tag" :class="{ 'is-blue': chip.tone === 'blue' }">
      {{ chip.text }}
    </span>

    <!-- 链接 -->
    <a
      v-else-if="chip.type === 'link'"
      class="r-exp-link"
      :href="chip.url"
      target="_blank"
      rel="noopener noreferrer"
      >{{ chip.text }}</a
    >

    <!-- GitHub stars / forks 徽章 -->
    <span v-else-if="chip.type === 'badge'" class="r-badge">
      <span class="left">
        <svg viewBox="0 0 16 16" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <path
            d="M8 .25a.75.75 0 01.673.418l1.882 3.815 4.21.612a.75.75 0 01.416 1.279l-3.046 2.97.719 4.192a.75.75 0 01-1.088.791L8 12.347l-3.766 1.98a.75.75 0 01-1.088-.79l.72-4.194L.818 6.374a.75.75 0 01.416-1.28l4.21-.611L7.327.668A.75.75 0 018 .25z"
          />
        </svg>
        <span>{{ chip.left }}</span>
      </span>
      <span class="right">{{ chip.right }}</span>
    </span>

    <!-- 日期 / 副标题文本 -->
    <span v-else-if="chip.type === 'text'" class="r-exp-title-text">{{ chip.text }}</span>
  </template>
</template>
