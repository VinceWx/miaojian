<script setup lang="ts">
import { NButton, NTooltip, NSwitch } from 'naive-ui'
import draggable from 'vuedraggable'
import type { ListItem } from '../../types/resume'
import { uid } from '../../utils/factory'
import RichTextInput from './RichTextInput.vue'

defineOptions({ name: 'ListItemEditor' })

const props = withDefaults(defineProps<{ item: ListItem; depth?: number }>(), { depth: 0 })
const emit = defineEmits<{ (e: 'remove'): void }>()

function addChild() {
  props.item.children.push({ id: uid('li'), text: '', children: [] })
}
</script>

<template>
  <div class="li-editor" :data-ed-id="item.id">
    <div class="ed-row" style="margin-bottom: 4px">
      <span class="drag-handle" title="拖拽排序">⠿</span>
      <span class="ed-chip">L{{ Math.min(depth + 1, 3) }}</span>
      <span style="flex: 1"></span>
      <NTooltip trigger="hover">
        <template #trigger>
          <NButton size="tiny" quaternary @click="addChild">＋子项</NButton>
        </template>
        在此项下新增一条子列表项
      </NTooltip>
      <NTooltip trigger="hover">
        <template #trigger>
          <NButton size="tiny" quaternary type="error" @click="emit('remove')">删除</NButton>
        </template>
        删除此列表项
      </NTooltip>
    </div>

    <RichTextInput v-model="item.text" placeholder="列表项内容，可加粗 / 标红 / 调字号" />

    <div class="ed-row" style="margin-top: 4px; gap: 12px">
      <label class="ed-flag">
        <NSwitch size="small" v-model:value="item.noBreak" /> 禁止跨页
      </label>
      <label class="ed-flag">
        <NSwitch size="small" v-model:value="item.pageBreakBefore" /> 从此处分页
      </label>
    </div>

    <div v-if="item.children.length" class="li-children">
      <draggable
        v-model="item.children"
        item-key="id"
        handle=".drag-handle"
        :animation="150"
        ghost-class="sortable-ghost"
      >
        <template #item="{ element, index }">
          <ListItemEditor
            :item="element"
            :depth="depth + 1"
            @remove="item.children.splice(index, 1)"
          />
        </template>
      </draggable>
    </div>
  </div>
</template>

<style scoped>
.li-editor {
  border-left: 2px solid var(--app-border-2);
  padding-left: 8px;
  margin-top: 8px;
}

.li-children {
  margin-left: 6px;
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
