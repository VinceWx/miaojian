<script setup lang="ts">
import { NButton, NInput, NSwitch } from 'naive-ui'
import draggable from 'vuedraggable'
import type { Section, SectionChild } from '../../types/resume'
import { uid } from '../../utils/factory'
import ExpEditor from './ExpEditor.vue'
import BlockEditor from './BlockEditor.vue'

const props = defineProps<{ section: Section }>()
const emit = defineEmits<{ (e: 'remove'): void }>()

const isExp = (c: SectionChild) => (c as any).kind === 'exp'

function addExp() {
  props.section.children.push({
    id: uid('exp'),
    kind: 'exp',
    header: { chips: [{ id: uid('chip'), type: 'text', text: '— 2025.1 - 2025.6' }] },
    blocks: [{ id: uid('blk'), type: 'list', items: [{ id: uid('li'), text: '', children: [] }] }]
  })
}

function addBlock(type: 'list' | 'blockTitle' | 'paragraph') {
  const id = uid('blk')
  if (type === 'list') props.section.children.push({ id, type: 'list', items: [{ id: uid('li'), text: '', children: [] }] })
  else if (type === 'blockTitle') props.section.children.push({ id, type: 'blockTitle', text: '小标题', link: null })
  else props.section.children.push({ id, type: 'paragraph', text: '' })
}
</script>

<template>
  <div class="ed-section-card" :data-ed-id="section.id">
    <div class="ed-row" style="margin-bottom: 8px">
      <span class="drag-handle" title="拖拽排序">⠿</span>
      <NInput v-model:value="section.title" size="small" placeholder="章节标题，如 实习经历" />
      <NButton size="tiny" quaternary type="error" @click="emit('remove')">删除章节</NButton>
    </div>

    <div class="ed-row" style="margin-bottom: 10px; gap: 12px">
      <label class="ed-flag">
        <NSwitch size="small" v-model:value="section.noBreak" /> 整章禁止跨页
      </label>
      <label class="ed-flag">
        <NSwitch size="small" v-model:value="section.pageBreakBefore" /> 从此处分页
      </label>
    </div>

    <draggable
      v-model="section.children"
      item-key="id"
      handle=".drag-handle"
      :animation="150"
      ghost-class="sortable-ghost"
    >
      <template #item="{ element, index }">
        <div>
          <ExpEditor v-if="isExp(element)" :exp="element as any" @remove="section.children.splice(index, 1)" />
          <BlockEditor v-else :block="element as any" @remove="section.children.splice(index, 1)" />
        </div>
      </template>
    </draggable>

    <div class="ed-row" style="flex-wrap: wrap; margin-top: 6px">
      <NButton size="small" secondary @click="addExp">＋ 经历条目</NButton>
      <NButton size="small" secondary @click="addBlock('list')">＋ 列表</NButton>
      <NButton size="small" secondary @click="addBlock('blockTitle')">＋ 蓝边小标题</NButton>
      <NButton size="small" secondary @click="addBlock('paragraph')">＋ 段落</NButton>
    </div>
  </div>
</template>

<style scoped>
.ed-section-card {
  border: 1px solid var(--app-border);
  border-radius: 10px;
  padding: 10px;
  margin-bottom: 14px;
  background: var(--app-panel);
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
