<script setup lang="ts">
import { computed } from 'vue'
import { NButton, NModal, NSelect, NSlider, NSpace, NInput, useMessage } from 'naive-ui'
import type { Resume, StyleConfig } from '../../types/resume'
import { DENSITY_PRESETS, FONT_FAMILIES, THEMES, applyDensity, getTheme } from '../../theme/themes'
import { TEMPLATES, type ResumeTemplate } from '../../templates'

const props = defineProps<{
  show: boolean
  kind: 'page' | 'font' | 'skin' | 'template' | 'share'
  resume: Resume
}>()

const emit = defineEmits<{ (e: 'update:show', v: boolean): void }>()
const message = useMessage()

const title = computed(
  () =>
    ({ page: '页面设置', font: '字体 / 语言', skin: '皮肤设置', template: '更换模板', share: '分享' })[props.kind]
)

const densityOptions = Object.entries(DENSITY_PRESETS).map(([value, v]) => ({ label: v.label, value }))
const densityDesc = computed(() => DENSITY_PRESETS[props.resume.style.density]?.desc ?? '')
const fontOptions = FONT_FAMILIES.map((f) => ({ label: f.label, value: f.key }))
const themeOptions = THEMES.map((t) => ({ label: t.name, value: t.id }))

const SKINS = [
  '#2f5597', '#1f6f5c', '#a51a1a', '#7048e8', '#0b7285', '#364fc7', '#5f3dc4', '#c2255c', '#2b2b2b', '#e8590c'
]

function hexToRgb(hex: string) {
  const v = hex.replace('#', '')
  const n = v.length === 3 ? v.split('').map((c) => c + c).join('') : v
  return [parseInt(n.slice(0, 2), 16), parseInt(n.slice(2, 4), 16), parseInt(n.slice(4, 6), 16)]
}
function mix(hex: string, target: string, ratio: number) {
  const a = hexToRgb(hex)
  const b = hexToRgb(target)
  const c = a.map((x, i) => Math.round(x + (b[i] - x) * ratio))
  return `#${c.map((x) => x.toString(16).padStart(2, '0')).join('')}`
}

function applySkin(color: string) {
  const o = props.resume.style.overrides
  o.colorAccent = color
  o.colorLink = color
  o.colorTitle = color
  o.colorTagBlueText = color
  o.colorTagBlueBg = mix(color, '#ffffff', 0.9)
  o.colorBlockTitleBg = mix(color, '#ffffff', 0.95)
}

function clearSkin() {
  props.resume.style.overrides = {}
  message.success('已恢复主题默认配色')
}

const accent = computed(() => props.resume.style.overrides.colorAccent ?? getTheme(props.resume.style.themeId).overrides.colorAccent ?? '#2f5597')

function useTemplate(tpl: ResumeTemplate) {
  const keep = props.resume.style
  props.resume.style = { ...tpl.style, overrides: { ...keep.overrides } }
  message.success(`已套用「${tpl.name}」的版式，内容未改动`)
  emit('update:show', false)
}

function copyLink() {
  navigator.clipboard?.writeText(location.href)
  message.success('链接已复制')
}

function shareJson() {
  const blob = new Blob([JSON.stringify(props.resume, null, 2)], { type: 'application/json' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = `${props.resume.name || 'resume'}.json`
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}

function setDensity(v: string) {
  props.resume.style = applyDensity(props.resume.style, v as StyleConfig['density'])
}
</script>

<template>
  <NModal
    :show="props.show"
    preset="card"
    :title="title"
    style="width: 520px; max-width: 94vw"
    @update:show="(v: boolean) => emit('update:show', v)"
  >
    <!-- 页面设置 -->
    <template v-if="kind === 'page'">
      <div class="ed-label">密度档位</div>
      <NSelect :value="resume.style.density" :options="densityOptions" @update:value="setDensity" />
      <div class="ed-hint" style="margin: 6px 0 16px">{{ densityDesc }}</div>

      <div class="ed-slider">
        <div class="ed-row"><span class="ed-slider__label">打印安全边距</span><span class="ed-slider__val">{{ resume.style.safeMarginMm }}mm</span></div>
        <NSlider v-model:value="resume.style.safeMarginMm" :min="0" :max="15" :step="1" />
      </div>
      <div class="ed-slider">
        <div class="ed-row"><span class="ed-slider__label">内容左右内边距</span><span class="ed-slider__val">{{ resume.style.contentPaddingX }}px</span></div>
        <NSlider v-model:value="resume.style.contentPaddingX" :min="4" :max="44" :step="1" />
      </div>
      <div class="ed-slider">
        <div class="ed-row"><span class="ed-slider__label">行高</span><span class="ed-slider__val">{{ resume.style.lineHeight.toFixed(2) }}</span></div>
        <NSlider v-model:value="resume.style.lineHeight" :min="1.2" :max="2" :step="0.05" />
      </div>
      <div class="ed-slider">
        <div class="ed-row"><span class="ed-slider__label">块间距系数</span><span class="ed-slider__val">{{ resume.style.gapScale.toFixed(2) }}</span></div>
        <NSlider v-model:value="resume.style.gapScale" :min="0.2" :max="1.2" :step="0.05" />
      </div>
      <div class="ed-row" style="gap: 16px; margin-top: 6px">
        <label class="ed-flag"><input v-model="resume.style.showHeader" type="checkbox" /> 页眉（姓名与联系方式）</label>
        <label class="ed-flag"><input v-model="resume.style.showFooter" type="checkbox" /> 页脚页码</label>
      </div>
    </template>

    <!-- 字体 / 语言 -->
    <template v-else-if="kind === 'font'">
      <div class="ed-label">字体</div>
      <NSelect
        :value="resume.style.fontFamily"
        :options="fontOptions"
        @update:value="(v: string) => (resume.style.fontFamily = v)"
      />
      <div class="ed-slider" style="margin-top: 16px">
        <div class="ed-row"><span class="ed-slider__label">文字大小</span><span class="ed-slider__val">{{ resume.style.fontSize }}px</span></div>
        <NSlider v-model:value="resume.style.fontSize" :min="9" :max="17" :step="0.5" />
      </div>
      <div class="ed-label" style="margin-top: 8px">简历语言</div>
      <NSelect :value="'zh'" :options="[{ label: '中文（简体）', value: 'zh' }]" />
      <div class="ed-hint" style="margin-top: 8px">字体使用系统字体栈，不内嵌字体文件；切换后行宽变化会自动重新分页。</div>
    </template>

    <!-- 皮肤 -->
    <template v-else-if="kind === 'skin'">
      <div class="ed-label">主题</div>
      <NSelect
        :value="resume.style.themeId"
        :options="themeOptions"
        @update:value="(v: string) => (resume.style.themeId = v)"
      />
      <div class="ed-label" style="margin-top: 16px">推荐皮肤</div>
      <div class="skin-grid">
        <button
          v-for="c in SKINS"
          :key="c"
          class="skin-dot"
          :class="{ 'is-on': accent.toLowerCase() === c }"
          :style="{ background: c }"
          :title="c"
          @click="applySkin(c)"
        />
      </div>
      <div class="ed-label" style="margin-top: 16px">自定义颜色</div>
      <div class="ed-row">
        <input type="color" :value="accent" style="width: 44px; height: 32px; padding: 0; border: none" @input="(e: any) => applySkin(e.target.value)" />
        <NInput :value="accent" size="small" style="width: 120px" @update:value="applySkin" />
        <span style="flex: 1"></span>
        <NButton size="small" quaternary @click="clearSkin">恢复默认</NButton>
      </div>
      <div class="ed-hint" style="margin-top: 10px">皮肤色会同时作用于章节标题、链接、标签与项目小标题。</div>
    </template>

    <!-- 换模板 -->
    <template v-else-if="kind === 'template'">
      <div class="ed-hint" style="margin-bottom: 12px">更换模板只套用版式与配色，不会改动你已经写好的内容。</div>
      <div v-for="t in TEMPLATES" :key="t.id" class="tpl-row">
        <div>
          <div style="font-weight: 600; font-size: 13.5px">{{ t.name }}</div>
          <div class="ed-hint">{{ t.desc }}</div>
        </div>
        <NButton size="small" type="primary" @click="useTemplate(t)">套用</NButton>
      </div>
    </template>

    <!-- 分享 -->
    <template v-else>
      <div class="ed-hint" style="margin-bottom: 14px">
        简历数据保存在你的浏览器本地。分享给他人时，建议先下载 PDF 再发送。
      </div>
      <NSpace vertical :size="10">
        <NButton block @click="copyLink">复制本站链接</NButton>
        <NButton block @click="shareJson">导出简历 JSON（可导入他人）</NButton>
      </NSpace>
    </template>
  </NModal>
</template>

<style scoped>
.ed-slider {
  margin-bottom: 14px;
}

.ed-slider__label {
  font-size: 12px;
  color: var(--app-muted);
  flex: 1;
}

.ed-slider__val {
  font-size: 12px;
  font-variant-numeric: tabular-nums;
}

.ed-flag {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 12.5px;
  color: var(--app-muted);
  cursor: pointer;
}

.skin-grid {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 10px;
  max-width: 260px;
}

.skin-dot {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  border: 2px solid transparent;
  cursor: pointer;
  padding: 0;
  transition: transform 0.15s;
}

.skin-dot:hover {
  transform: scale(1.08);
}

.skin-dot.is-on {
  border-color: rgba(0, 0, 0, 0.55);
  box-shadow: 0 0 0 3px rgba(0, 0, 0, 0.08);
}

.tpl-row {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  border: 1px solid var(--app-border-2);
  border-radius: 10px;
  margin-bottom: 10px;
}
</style>
