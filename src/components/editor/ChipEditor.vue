<script setup lang="ts">
import { NSelect, NInput, NButton, NTooltip } from 'naive-ui'
import type { HeaderChip } from '../../types/resume'
import { BRAND_PRESETS } from '../../utils/icons'
import { uid } from '../../utils/factory'
import IconPicker from './IconPicker.vue'

const props = defineProps<{ chip: HeaderChip }>()
const emit = defineEmits<{ (e: 'remove'): void }>()

const typeOptions = [
  { label: '彩色品牌标签', value: 'brand' },
  { label: '文本小标签', value: 'tag' },
  { label: '链接', value: 'link' },
  { label: 'GitHub 徽章', value: 'badge' },
  { label: '日期 / 副标题', value: 'text' }
]

const toneOptions = [
  { label: '灰底', value: 'gray' },
  { label: '蓝底', value: 'blue' }
]

function changeType(t: string) {
  const id = props.chip.id
  const text = (props.chip as any).text ?? ''
  const next: any = { id, type: t, text }
  if (t === 'brand') {
    next.color = '#2f5597'
    next.icon = { key: 'none' }
  } else if (t === 'tag') {
    next.tone = 'gray'
  } else if (t === 'link') {
    next.url = 'https://'
  } else if (t === 'badge') {
    next.left = 'stars 1k'
    next.right = 'forks 100'
    delete next.text
  }
  Object.keys(props.chip).forEach((k) => delete (props.chip as any)[k])
  Object.assign(props.chip, next)
}
</script>

<template>
  <div class="ed-chip-editor">
    <div class="ed-row">
      <span class="drag-handle" title="拖拽排序">⠿</span>
      <NSelect
        size="small"
        style="width: 140px"
        :value="chip.type"
        :options="typeOptions"
        @update:value="changeType"
      />
      <span style="flex: 1"></span>
      <NButton size="tiny" quaternary type="error" @click="emit('remove')">删除</NButton>
    </div>

    <!-- 品牌标签 -->
    <div v-if="chip.type === 'brand'" style="margin-top: 6px">
      <div class="ed-row">
        <NInput v-model:value="chip.text" size="small" placeholder="标签文字" />
        <input v-model="chip.color" type="color" style="width: 34px; height: 28px; padding: 0; border: none" />
      </div>
      <div class="ed-row" style="flex-wrap: wrap; margin: 6px 0">
        <button
          v-for="p in BRAND_PRESETS"
          :key="p.key"
          type="button"
          class="ed-color-dot"
          :style="{ backgroundColor: p.color }"
          :title="p.label"
          @click="
            () => {
              ;(chip as any).color = p.color
              ;(chip as any).icon = { key: p.icon }
            }
          "
        />
      </div>
      <IconPicker :icon="chip.icon" />
    </div>

    <!-- 文本标签 -->
    <div v-else-if="chip.type === 'tag'" class="ed-row" style="margin-top: 6px">
      <NInput v-model:value="chip.text" size="small" placeholder="标签文字" />
      <NSelect size="small" style="width: 90px" :value="chip.tone" :options="toneOptions" @update:value="(v: any) => ((chip as any).tone = v)" />
    </div>

    <!-- 链接 -->
    <div v-else-if="chip.type === 'link'" style="margin-top: 6px">
      <NInput v-model:value="chip.text" size="small" placeholder="显示文字" style="margin-bottom: 6px" />
      <NInput v-model:value="chip.url" size="small" placeholder="https://" />
    </div>

    <!-- GitHub 徽章 -->
    <div v-else-if="chip.type === 'badge'" class="ed-row" style="margin-top: 6px">
      <NInput v-model:value="chip.left" size="small" placeholder="stars 76k" />
      <NInput v-model:value="chip.right" size="small" placeholder="forks 10.3k" />
    </div>

    <!-- 日期 / 副标题 -->
    <div v-else-if="chip.type === 'text'" style="margin-top: 6px">
      <NInput v-model:value="chip.text" size="small" placeholder="— 2025.5 - 2025.9 | 岗位" />
    </div>
  </div>
</template>

<style scoped>
.ed-chip-editor {
  border: 1px solid var(--app-border);
  border-radius: 6px;
  padding: 8px;
  margin-bottom: 8px;
  background: var(--app-panel-2);
}

.ed-color-dot {
  width: 18px;
  height: 18px;
  border-radius: 50%;
  border: 1px solid rgba(0, 0, 0, 0.12);
  cursor: pointer;
  padding: 0;
}
</style>
