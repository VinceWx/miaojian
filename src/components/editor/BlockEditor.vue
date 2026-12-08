<script setup lang="ts">
import { NButton, NSelect, NInput, NSwitch, NTooltip } from 'naive-ui'
import draggable from 'vuedraggable'
import type { Block } from '../../types/resume'
import { uid } from '../../utils/factory'
import RichTextInput from './RichTextInput.vue'
import ListItemEditor from './ListItemEditor.vue'

const props = defineProps<{ block: Block }>()
const emit = defineEmits<{ (e: 'remove'): void }>()

const typeOptions = [
  { label: '三级嵌套列表', value: 'list' },
  { label: '蓝边小标题', value: 'blockTitle' },
  { label: '独立段落', value: 'paragraph' }
]

function changeType(t: string) {
  const b = props.block as any
  const id = b.id
  const text = b.text ?? ''
  const flags = { noBreak: !!b.noBreak, pageBreakBefore: !!b.pageBreakBefore }
  Object.keys(b).forEach((k) => delete b[k])
  if (t === 'list') {
    Object.assign(b, { id, type: 'list', items: [{ id: uid('li'), text, children: [] }], ...flags })
  } else if (t === 'blockTitle') {
    Object.assign(b, { id, type: 'blockTitle', text, link: null, ...flags })
  } else {
    Object.assign(b, { id, type: 'paragraph', text, ...flags })
  }
}

function addItem() {
  ;(props.block as any).items.push({ id: uid('li'), text: '', children: [] })
}

function addLink() {
  ;(props.block as any).link = { text: '链接文字', url: 'https://' }
}
</script>

<template>
  <div class="ed-block" :data-ed-id="block.id">
    <div class="ed-row" style="margin-bottom: 6px">
      <span class="drag-handle" title="拖拽排序">⠿</span>
      <NSelect
        size="small"
        style="width: 150px"
        :value="block.type"
        :options="typeOptions"
        @update:value="changeType"
      />
      <span style="flex: 1"></span>
      <NButton size="tiny" quaternary type="error" @click="emit('remove')">删除块</NButton>
    </div>

    <!-- 蓝边小标题 -->
    <template v-if="block.type === 'blockTitle'">
      <RichTextInput v-model="block.text" :toolbar="false" :ai="false" placeholder="小标题文字" />
      <div v-if="block.link" class="ed-row" style="margin-top: 6px">
        <NInput v-model:value="block.link.text" size="small" placeholder="链接文字" />
        <NInput v-model:value="block.link.url" size="small" placeholder="https://" />
        <NButton size="tiny" quaternary type="error" @click="block.link = null">移除</NButton>
      </div>
      <NButton v-else size="tiny" quaternary style="margin-top: 6px" @click="addLink">＋ 链接</NButton>
    </template>

    <!-- 独立段落 -->
    <template v-else-if="block.type === 'paragraph'">
      <RichTextInput v-model="block.text" placeholder="段落内容，可加粗 / 标红 / 调字号" />
    </template>

    <!-- 列表 -->
    <template v-else>
      <draggable
        v-model="block.items"
        item-key="id"
        handle=".drag-handle"
        :animation="150"
        ghost-class="sortable-ghost"
      >
        <template #item="{ element, index }">
          <ListItemEditor :item="element" :depth="0" @remove="block.items.splice(index, 1)" />
        </template>
      </draggable>
      <NButton size="small" dashed block style="margin-top: 8px" @click="addItem">＋ 列表项</NButton>
    </template>

    <div class="ed-row" style="margin-top: 8px; gap: 12px">
      <label class="ed-flag">
        <NSwitch size="small" v-model:value="block.noBreak" /> 禁止跨页
      </label>
      <label class="ed-flag">
        <NSwitch size="small" v-model:value="block.pageBreakBefore" /> 从此处分页
      </label>
    </div>
  </div>
</template>

<style scoped>
.ed-flag {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  color: var(--app-muted);
  cursor: pointer;
}
</style>
