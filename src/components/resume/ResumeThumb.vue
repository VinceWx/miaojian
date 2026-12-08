<script setup lang="ts">
import { computed } from 'vue'
import type { Resume } from '../../types/resume'
import { usePagination } from '../../composables/usePagination'
import ResumePage from './ResumePage.vue'
import MeasureHost from './MeasureHost.vue'

/** 整份简历的缩略渲染（真实分页），用于落地页展示 */
const props = defineProps<{ resume: Resume; scale?: number; maxPages?: number }>()

const r = computed(() => props.resume)
const { atoms, pages, pageCount, measureRoot } = usePagination(r)
const visiblePages = computed(() => (props.maxPages ? pages.value.slice(0, props.maxPages) : pages.value))

const scale = computed(() => props.scale ?? 0.3)
const pageW = computed(() => 850 * scale.value)
const pageH = computed(() => 1202 * scale.value)
</script>

<template>
  <div class="thumb">
    <div ref="measureRoot" class="measure-host">
      <MeasureHost :atoms="atoms" :style="resume.style" />
    </div>

    <div class="thumb__pages">
      <div
        v-for="page in visiblePages"
        :key="page.index"
        class="thumb__page"
        :style="{ width: `${pageW}px`, height: `${pageH}px` }"
      >
        <div class="thumb__inner" :style="{ transform: `scale(${scale})`, transformOrigin: 'top left' }">
          <ResumePage
            :atoms="page.atoms"
            :page-index="page.index"
            :page-count="pageCount"
            :style="resume.style"
            :header-title="resume.header.title"
            header-right=""
          />
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.thumb {
  position: relative;
}

.thumb__pages {
  display: flex;
  gap: 16px;
  align-items: flex-start;
}

.thumb__page {
  overflow: hidden;
  border-radius: 6px;
  background: #fff;
  box-shadow: 0 18px 50px rgba(11, 13, 16, 0.18);
  flex-shrink: 0;
}

.thumb__inner {
  width: 850px;
}
</style>
