<script setup lang="ts">
import { computed, provide } from 'vue'
import type { Atom, StyleConfig } from '../../types/resume'
import { computeGeometry, resolveTheme, styleToCssVars } from '../../theme/themes'
import { THEME_KEY } from '../../theme/inject'
import AtomView from './AtomView.vue'

const props = withDefaults(
  defineProps<{
    atoms: Atom[]
    pageIndex: number
    pageCount: number
    style: StyleConfig
    /** 页眉左侧：简历标题 */
    headerTitle: string
    /** 页眉右侧：联系方式摘要 */
    headerRight: string
    interactive?: boolean
    activeAtomId?: string | null
  }>(),
  { interactive: false, activeAtomId: null }
)

const emit = defineEmits<{ (e: 'select', atom: Atom): void }>()

provide(
  THEME_KEY,
  computed(() => resolveTheme(props.style))
)

const geo = computed(() => computeGeometry(props.style))
const cssVars = computed(() => styleToCssVars(props.style))

const bodyStyle = computed(() => {
  if (props.pageIndex === 0) {
    return {
      top: `${geo.value.safeMargin + props.style.bodyPaddingTop + props.style.firstPageExtraTop}px`,
      height: `${geo.value.firstPageBodyHeight - props.style.firstPageExtraTop}px`
    }
  }
  return {
    top: `${geo.value.bodyTop}px`,
    height: `${geo.value.bodyHeight}px`
  }
})
</script>

<template>
  <div class="r-root r-page" :style="cssVars">
    <!-- 页眉：首页不显示（首页已有红色大标题） -->
    <div v-if="pageIndex > 0 && style.showHeader" class="r-page__header">
      <span class="r-page__header-title">{{ headerTitle }}</span>
      <span>{{ headerRight }}</span>
    </div>

    <!-- 正文 -->
    <div class="r-page__body" :style="bodyStyle">
      <AtomView
        v-for="atom in atoms"
        :key="atom.id"
        :atom="atom"
        mode="whole"
        :interactive="interactive"
        :active-atom-id="activeAtomId"
        @select="emit('select', $event)"
      />
    </div>

    <!-- 页脚页码 -->
    <div v-if="style.showFooter" class="r-page__footer">{{ pageIndex + 1 }} / {{ pageCount }}</div>
  </div>
</template>
