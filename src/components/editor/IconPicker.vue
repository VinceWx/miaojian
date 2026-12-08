<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { NInput, NModal, NPagination, NSelect } from 'naive-ui'
import type { IconRef } from '../../types/resume'
import { ICONS } from '../../utils/icons'
import { ASSET_ICONS, type AssetIcon } from '../../utils/iconAssets'
import IconView from '../resume/IconView.vue'

const props = defineProps<{ icon: IconRef }>()

const show = ref(false)
const keyword = ref('')
const page = ref(1)
const pageSize = ref(48)

interface Item {
  key: string
  label: string
  group: string
  ref: IconRef
}

const allItems = computed<Item[]>(() => [
  ...ICONS.filter((i) => i.key !== 'none').map((i) => ({
    key: i.key,
    label: i.label,
    group: '内置',
    ref: { key: i.key } as IconRef
  })),
  ...ASSET_ICONS.map((a: AssetIcon) => ({
    key: a.key,
    label: a.label,
    group: a.group === 'brand' ? '品牌' : '通用',
    ref: { key: a.key } as IconRef
  })),
  { key: 'none', label: '无图标', group: '内置', ref: { key: 'none' } }
])

const filtered = computed(() => {
  const k = keyword.value.trim().toLowerCase()
  if (!k) return allItems.value
  return allItems.value.filter((i) => i.label.toLowerCase().includes(k) || i.key.toLowerCase().includes(k))
})

const paged = computed(() => {
  const start = (page.value - 1) * pageSize.value
  return filtered.value.slice(start, start + pageSize.value)
})

const pageCount = computed(() => Math.max(1, Math.ceil(filtered.value.length / pageSize.value)))

watch([keyword, pageSize], () => (page.value = 1))

const currentLabel = computed(() => {
  if (props.icon.key === 'custom') return '自定义 SVG'
  return allItems.value.find((i) => i.key === props.icon.key)?.label ?? '无图标'
})

function pick(item: Item) {
  props.icon.key = item.key
  props.icon.svg = undefined
  show.value = false
}

const sizeOptions = [
  { label: '每页 24 个', value: 24 },
  { label: '每页 48 个', value: 48 },
  { label: '每页 96 个', value: 96 }
]
</script>

<template>
  <div>
    <!-- 触发按钮：始终显示当前图标预览 -->
    <button class="icon-trigger" type="button" @click="show = true">
      <span class="icon-trigger__preview">
        <IconView :icon="icon" />
      </span>
      <span class="icon-trigger__label">{{ currentLabel }}</span>
      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4">
        <path d="M6 9l6 6 6-6" />
      </svg>
    </button>

    <NModal v-model:show="show" preset="card" title="选择图标" style="width: 680px; max-width: 94vw">
      <div class="ed-row" style="margin-bottom: 12px; gap: 10px">
        <NInput v-model:value="keyword" placeholder="搜索图标名称" clearable style="flex: 1" />
        <NSelect v-model:value="pageSize" :options="sizeOptions" style="width: 140px" />
      </div>

      <div class="icon-grid">
        <button
          v-for="item in paged"
          :key="item.key"
          class="icon-card"
          :class="{ 'is-on': item.key === icon.key }"
          type="button"
          :title="item.label"
          @click="pick(item)"
        >
          <span class="icon-card__preview"><IconView :icon="item.ref" /></span>
          <span class="icon-card__label">{{ item.label }}</span>
          <span class="icon-card__group">{{ item.group }}</span>
        </button>
      </div>

      <div v-if="!paged.length" class="ed-hint" style="padding: 24px; text-align: center">没有匹配的图标</div>

      <div class="ed-row" style="justify-content: space-between; margin-top: 14px">
        <span class="ed-hint">共 {{ filtered.length }} 个图标</span>
        <NPagination v-model:page="page" :page-count="pageCount" size="small" />
      </div>

      <div style="margin-top: 14px; padding-top: 12px; border-top: 1px solid var(--app-border-2)">
        <div class="ed-label">或粘贴自定义 SVG</div>
        <NInput
          v-model:value="icon.svg"
          type="textarea"
          size="small"
          :autosize="{ minRows: 2, maxRows: 5 }"
          placeholder="<svg viewBox='0 0 24 24'>…</svg>"
          style="font-family: Consolas, monospace; font-size: 12px"
          @update:value="icon.key = 'custom'"
        />
      </div>
    </NModal>
  </div>
</template>

<style scoped>
.icon-trigger {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  height: 32px;
  padding: 0 10px;
  border: 1px solid var(--app-border);
  border-radius: 8px;
  background: var(--app-panel);
  color: var(--app-text);
  font-size: 13px;
  cursor: pointer;
  text-align: left;
}

.icon-trigger:hover {
  border-color: var(--app-accent);
}

.icon-trigger__preview {
  width: 18px;
  height: 18px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.icon-trigger__preview :deep(svg) {
  width: 16px;
  height: 16px;
  fill: currentColor;
}

.icon-trigger__label {
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.icon-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(92px, 1fr));
  gap: 8px;
  max-height: 46vh;
  overflow-y: auto;
  padding: 2px;
}

.icon-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 10px 6px 8px;
  border: 1px solid var(--app-border);
  border-radius: 10px;
  background: var(--app-panel);
  color: var(--app-text);
  cursor: pointer;
  transition: border-color 0.14s, transform 0.14s;
}

.icon-card:hover {
  border-color: var(--app-accent);
  transform: translateY(-2px);
}

.icon-card.is-on {
  border-color: var(--app-accent);
  background: var(--app-accent-soft);
}

.icon-card__preview {
  width: 26px;
  height: 26px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.icon-card__preview :deep(svg) {
  width: 22px;
  height: 22px;
  fill: currentColor;
}

.icon-card__label {
  font-size: 11.5px;
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.icon-card__group {
  font-size: 10px;
  color: var(--app-muted);
}
</style>
