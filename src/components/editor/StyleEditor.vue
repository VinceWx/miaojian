<script setup lang="ts">
import { computed } from 'vue'
import { NSlider, NSelect, NButton, NInputNumber } from 'naive-ui'
import type { Resume } from '../../types/resume'
import { DEFAULT_STYLE, DENSITY_PRESETS, THEMES, applyDensity, computeGeometry } from '../../theme/themes'

const props = defineProps<{ resume: Resume }>()

const themeOptions = THEMES.map((t) => ({ label: t.name, value: t.id }))
const densityOptions = Object.entries(DENSITY_PRESETS).map(([value, v]) => ({ label: v.label, value }))
const densityDesc = computed(() => DENSITY_PRESETS[props.resume.style.density]?.desc ?? '')
const currentTheme = computed(() => THEMES.find((t) => t.id === props.resume.style.themeId))

const geo = computed(() => computeGeometry(props.resume.style))

function reset() {
  const keep = props.resume.style.themeId
  props.resume.style = { ...DEFAULT_STYLE, themeId: keep, overrides: {} }
}
</script>

<template>
  <div>
    <div class="ed-label">密度档位</div>
    <NSelect
      size="small"
      :value="resume.style.density"
      :options="densityOptions"
      @update:value="(v: any) => (resume.style = applyDensity(resume.style, v))"
    />
    <div class="ed-hint" style="margin: 4px 0 14px">{{ densityDesc }}</div>

    <div class="ed-label">主题</div>
    <NSelect
      size="small"
      :value="resume.style.themeId"
      :options="themeOptions"
      @update:value="(v: string) => (resume.style.themeId = v)"
    />
    <div v-if="currentTheme" class="ed-hint" style="margin: 4px 0 14px">{{ currentTheme.desc }}</div>

    <div class="ed-slider">
      <div class="ed-row">
        <span class="ed-slider__label">正文字号</span>
        <span class="ed-slider__val">{{ resume.style.fontSize }}px</span>
      </div>
      <NSlider v-model:value="resume.style.fontSize" :min="11" :max="17" :step="0.5" />
    </div>

    <div class="ed-slider">
      <div class="ed-row">
        <span class="ed-slider__label">行高</span>
        <span class="ed-slider__val">{{ resume.style.lineHeight.toFixed(2) }}</span>
      </div>
      <NSlider v-model:value="resume.style.lineHeight" :min="1.4" :max="2" :step="0.05" />
    </div>

    <div class="ed-slider">
      <div class="ed-row">
        <span class="ed-slider__label">内容左右内边距</span>
        <span class="ed-slider__val">{{ resume.style.contentPaddingX }}px</span>
      </div>
      <NSlider v-model:value="resume.style.contentPaddingX" :min="8" :max="44" :step="1" />
    </div>

    <div class="ed-slider">
      <div class="ed-row">
        <span class="ed-slider__label">打印安全边距</span>
        <span class="ed-slider__val">{{ resume.style.safeMarginMm }}mm</span>
      </div>
      <NSlider v-model:value="resume.style.safeMarginMm" :min="0" :max="15" :step="1" />
    </div>

    <div class="ed-slider">
      <div class="ed-row">
        <span class="ed-slider__label">页眉高度</span>
        <span class="ed-slider__val">{{ resume.style.headerHeight }}px</span>
      </div>
      <NSlider v-model:value="resume.style.headerHeight" :min="0" :max="48" :step="2" />
    </div>

    <div class="ed-slider">
      <div class="ed-row">
        <span class="ed-slider__label">页脚高度</span>
        <span class="ed-slider__val">{{ resume.style.footerHeight }}px</span>
      </div>
      <NSlider v-model:value="resume.style.footerHeight" :min="0" :max="40" :step="2" />
    </div>

    <div class="ed-slider">
      <div class="ed-row">
        <span class="ed-slider__label">首页额外上留白</span>
        <span class="ed-slider__val">{{ resume.style.firstPageExtraTop }}px</span>
      </div>
      <NSlider v-model:value="resume.style.firstPageExtraTop" :min="0" :max="40" :step="2" />
    </div>

    <div class="ed-hint" style="margin: 10px 0">
      内容区宽度 {{ geo.contentWidth }}px · 正文区高度 {{ geo.bodyHeight }}px（首页 {{ geo.firstPageBodyHeight }}px）
    </div>

    <NButton size="small" secondary @click="reset">恢复默认版式</NButton>
  </div>
</template>

<style scoped>
.ed-slider {
  margin-bottom: 12px;
}

.ed-slider__label {
  font-size: 12px;
  color: var(--app-muted);
  flex: 1;
}

.ed-slider__val {
  font-size: 12px;
  color: var(--app-text);
  font-variant-numeric: tabular-nums;
}
</style>
