<script setup lang="ts">
import { computed, provide } from 'vue'
import type { Atom, StyleConfig } from '../../types/resume'
import { computeGeometry, resolveTheme, styleToCssVars } from '../../theme/themes'
import { THEME_KEY } from '../../theme/inject'
import AtomView from './AtomView.vue'

const props = defineProps<{
  atoms: Atom[]
  style: StyleConfig
}>()

provide(
  THEME_KEY,
  computed(() => resolveTheme(props.style))
)

const cssVars = computed(() => styleToCssVars(props.style))
const contentWidth = computed(() => computeGeometry(props.style).contentWidth)

/** 展平所有 atom（含各级子项），用于测量"仅自身"高度 */
function flattenAll(list: Atom[], out: Atom[] = []): Atom[] {
  for (const a of list) {
    out.push(a)
    if (a.childrenAtoms?.length) flattenAll(a.childrenAtoms, out)
  }
  return out
}

const ownAtoms = computed(() => flattenAll(props.atoms))
</script>

<template>
  <div class="r-measure" :style="cssVars" aria-hidden="true">
    <!-- 整体高度（含子项） -->
    <div class="r-measure__box r-root" data-measure="whole" :style="{ width: `${contentWidth}px` }">
      <AtomView v-for="atom in atoms" :key="atom.id" :atom="atom" mode="whole" />
    </div>

    <!-- 仅自身高度（不含子项） -->
    <div class="r-measure__box r-root" data-measure="own" :style="{ width: `${contentWidth}px` }">
      <AtomView v-for="atom in ownAtoms" :key="atom.id" :atom="atom" mode="own" />
    </div>
  </div>
</template>

<style scoped>
.r-measure {
  position: absolute;
  left: -99999px;
  top: 0;
  visibility: hidden;
  pointer-events: none;
  z-index: -10;
}

.r-measure__box {
  position: absolute;
  left: 0;
  top: 0;
}
</style>
