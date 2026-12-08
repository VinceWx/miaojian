<script setup lang="ts">
import { NButton, NInput } from 'naive-ui'
import draggable from 'vuedraggable'
import type { Resume } from '../../types/resume'
import { uid } from '../../utils/factory'
import IconPicker from './IconPicker.vue'

const props = defineProps<{ resume: Resume }>()

function addRow() {
  props.resume.header.rows.push({ id: uid('row'), icon: { key: 'link' }, link: null, text: '' })
}
</script>

<template>
  <div data-ed-id="header">
    <div class="ed-label">大标题（红色）</div>
    <NInput v-model:value="resume.header.title" size="small" placeholder="姓名 / 简历标题" style="margin-bottom: 12px" />

    <div class="ed-label">信息行（图标 + 可选链接 + 文本）</div>
    <draggable
      v-model="resume.header.rows"
      item-key="id"
      handle=".drag-handle"
      :animation="150"
      ghost-class="sortable-ghost"
    >
      <template #item="{ element, index }">
        <div class="ed-block" :data-ed-id="element.id">
          <div class="ed-row" style="margin-bottom: 6px">
            <span class="drag-handle" title="拖拽排序">⠿</span>
            <span style="flex: 1"></span>
            <NButton size="tiny" quaternary type="error" @click="resume.header.rows.splice(index, 1)">删除</NButton>
          </div>
          <IconPicker :icon="element.icon" />
          <div class="ed-row" style="margin-top: 6px">
            <NInput v-if="element.link" v-model:value="element.link.text" size="small" placeholder="链接文字" />
            <NInput v-if="element.link" v-model:value="element.link.url" size="small" placeholder="https://" />
            <NButton v-else size="tiny" secondary @click="element.link = { text: '链接文字', url: 'https://' }">
              ＋ 链接
            </NButton>
            <NButton v-if="element.link" size="tiny" quaternary @click="element.link = null">移除链接</NButton>
          </div>
          <NInput
            v-model:value="element.text"
            size="small"
            placeholder="文本内容"
            style="margin-top: 6px"
          />
        </div>
      </template>
    </draggable>

    <NButton size="small" dashed block @click="addRow">＋ 信息行</NButton>
  </div>
</template>
