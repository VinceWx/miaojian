<script setup lang="ts">
import { NButton, NSwitch } from 'naive-ui'
import draggable from 'vuedraggable'
import type { ExpItem, HeaderChip } from '../../types/resume'
import { uid } from '../../utils/factory'
import ChipEditor from './ChipEditor.vue'
import BlockEditor from './BlockEditor.vue'

const props = defineProps<{ exp: ExpItem }>()
const emit = defineEmits<{ (e: 'remove'): void }>()

function addChip(type: HeaderChip['type']) {
  const id = uid('chip')
  if (type === 'brand') props.exp.header.chips.push({ id, type: 'brand', text: '公司', color: '#2f5597', icon: { key: 'none' } })
  else if (type === 'tag') props.exp.header.chips.push({ id, type: 'tag', text: '标签', tone: 'gray' })
  else if (type === 'link') props.exp.header.chips.push({ id, type: 'link', text: '链接', url: 'https://' })
  else if (type === 'badge') props.exp.header.chips.push({ id, type: 'badge', left: 'stars 1k', right: 'forks 100' })
  else props.exp.header.chips.push({ id, type: 'text', text: '— 2025.1 - 2025.6' })
}

function addBlock(type: 'list' | 'blockTitle' | 'paragraph') {
  const id = uid('blk')
  if (type === 'list') props.exp.blocks.push({ id, type: 'list', items: [{ id: uid('li'), text: '', children: [] }] })
  else if (type === 'blockTitle') props.exp.blocks.push({ id, type: 'blockTitle', text: '小标题', link: null })
  else props.exp.blocks.push({ id, type: 'paragraph', text: '' })
}
</script>

<template>
  <div class="ed-exp" :data-ed-id="exp.id">
    <div class="ed-row" style="margin-bottom: 6px">
      <span class="drag-handle" title="拖拽排序">⠿</span>
      <strong style="font-size: 13px">经历条目</strong>
      <span style="flex: 1"></span>
      <NButton size="tiny" quaternary type="error" @click="emit('remove')">删除条目</NButton>
    </div>

    <!-- 头部零件 -->
    <div class="ed-label">头部（彩色标签 / 文本标签 / 链接 / 徽章 / 日期）</div>
    <draggable
      v-model="exp.header.chips"
      item-key="id"
      handle=".drag-handle"
      :animation="150"
      ghost-class="sortable-ghost"
    >
      <template #item="{ element, index }">
        <ChipEditor :chip="element" @remove="exp.header.chips.splice(index, 1)" />
      </template>
    </draggable>
    <div class="ed-row" style="flex-wrap: wrap; margin-bottom: 10px">
      <NButton size="tiny" secondary @click="addChip('brand')">＋ 彩色标签</NButton>
      <NButton size="tiny" secondary @click="addChip('tag')">＋ 文本标签</NButton>
      <NButton size="tiny" secondary @click="addChip('link')">＋ 链接</NButton>
      <NButton size="tiny" secondary @click="addChip('badge')">＋ GitHub 徽章</NButton>
      <NButton size="tiny" secondary @click="addChip('text')">＋ 日期/副标题</NButton>
    </div>

    <!-- 内容块 -->
    <div class="ed-label">内容块</div>
    <draggable
      v-model="exp.blocks"
      item-key="id"
      handle=".drag-handle"
      :animation="150"
      ghost-class="sortable-ghost"
    >
      <template #item="{ element, index }">
        <BlockEditor :block="element" @remove="exp.blocks.splice(index, 1)" />
      </template>
    </draggable>
    <div class="ed-row" style="flex-wrap: wrap">
      <NButton size="tiny" secondary @click="addBlock('list')">＋ 列表</NButton>
      <NButton size="tiny" secondary @click="addBlock('blockTitle')">＋ 蓝边小标题</NButton>
      <NButton size="tiny" secondary @click="addBlock('paragraph')">＋ 段落</NButton>
    </div>

    <div class="ed-row" style="margin-top: 8px; gap: 12px">
      <label class="ed-flag">
        <NSwitch size="small" v-model:value="exp.noBreak" /> 整条禁止跨页
      </label>
      <label class="ed-flag">
        <NSwitch size="small" v-model:value="exp.pageBreakBefore" /> 从此处分页
      </label>
    </div>
  </div>
</template>

<style scoped>
.ed-exp {
  border: 1px solid var(--app-border);
  border-radius: 10px;
  padding: 10px;
  margin-bottom: 12px;
  background: var(--app-panel-2);
}

.ed-flag {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  color: var(--app-muted);
  cursor: pointer;
}
</style>
