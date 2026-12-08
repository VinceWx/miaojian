<script setup lang="ts">
import { NCollapse, NCollapseItem, NButton } from 'naive-ui'
import draggable from 'vuedraggable'
import type { Resume } from '../../types/resume'
import { uid } from '../../utils/factory'
import HeaderEditor from './HeaderEditor.vue'
import SectionEditor from './SectionEditor.vue'
import StyleEditor from './StyleEditor.vue'

const props = defineProps<{ resume: Resume }>()

function addSection() {
  props.resume.sections.push({
    id: uid('sec'),
    title: '新章节',
    children: [{ id: uid('blk'), type: 'paragraph', text: '' }]
  })
}
</script>

<template>
  <div style="padding: 12px">
    <NCollapse :default-expanded-names="['header', 'sections', 'style']" :accordion="false">
      <NCollapseItem title="头部信息" name="header">
        <HeaderEditor :resume="resume" />
      </NCollapseItem>

      <NCollapseItem title="章节与内容" name="sections">
        <draggable
          v-model="resume.sections"
          item-key="id"
          handle=".drag-handle"
          :animation="150"
          ghost-class="sortable-ghost"
        >
          <template #item="{ element, index }">
            <SectionEditor :section="element" @remove="resume.sections.splice(index, 1)" />
          </template>
        </draggable>
        <NButton size="small" dashed block @click="addSection">＋ 章节</NButton>
      </NCollapseItem>

      <NCollapseItem title="版式与主题" name="style">
        <StyleEditor :resume="resume" />
      </NCollapseItem>
    </NCollapse>
  </div>
</template>
