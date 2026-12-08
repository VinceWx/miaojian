<script setup lang="ts">
import { NButton, NInput, NSwitch } from 'naive-ui'
import type { Block, ExpItem, Section, SectionChild } from '../../types/resume'
import { uid } from '../../utils/factory'
import { htmlToPlain } from '../../utils/inline'
import ChevronIcon from '../site/ChevronIcon.vue'

const props = defineProps<{ section: Section }>()
const emit = defineEmits<{ (e: 'select', id: string): void; (e: 'remove'): void }>()

function isExp(c: SectionChild): c is ExpItem {
  return (c as ExpItem).kind === 'exp'
}

function kindOf(c: SectionChild) {
  if (isExp(c)) return '经历条目'
  const b = c as Block
  return b.type === 'blockTitle' ? '蓝边小标题' : b.type === 'paragraph' ? '段落' : '列表'
}

function summary(c: SectionChild): string {
  if (isExp(c)) {
    const chips = c.header.chips.map((x) => (x as any).text).filter(Boolean)
    const first = c.blocks[0]
    const body = first && first.type === 'list' ? htmlToPlain(first.items[0]?.text ?? '') : ''
    return [chips.join(' · '), body].filter(Boolean).join(' — ') || '点击编辑'
  }
  const b = c as Block
  if (b.type === 'blockTitle') return htmlToPlain(b.text) || '点击编辑'
  if (b.type === 'paragraph') return htmlToPlain(b.text) || '点击编辑'
  return `${b.items.length} 条 · ${htmlToPlain(b.items[0]?.text ?? '').slice(0, 26)}`
}

function addExp() {
  const id = uid('exp')
  props.section.children.push({
    id,
    kind: 'exp',
    header: { chips: [{ id: uid('chip'), type: 'text', text: '— 2025.1 - 2025.6' }] },
    blocks: [{ id: uid('blk'), type: 'list', items: [{ id: uid('li'), text: '', children: [] }] }]
  })
  emit('select', id)
}

function addBlock(type: 'list' | 'blockTitle' | 'paragraph') {
  const id = uid('blk')
  if (type === 'list') props.section.children.push({ id, type: 'list', items: [{ id: uid('li'), text: '', children: [] }] })
  else if (type === 'blockTitle') props.section.children.push({ id, type: 'blockTitle', text: '小标题', link: null })
  else props.section.children.push({ id, type: 'paragraph', text: '' })
  emit('select', id)
}

function removeChild(id: string) {
  const i = props.section.children.findIndex((c) => c.id === id)
  if (i >= 0) props.section.children.splice(i, 1)
}
</script>

<template>
  <div :data-ed-id="section.id">
    <!-- 模块名称与属性 -->
    <div class="so-head">
      <div class="ed-label">模块名称</div>
      <NInput v-model:value="section.title" size="small" placeholder="如：实习经历" />
      <div class="ed-row" style="gap: 14px; margin-top: 10px">
        <label class="ed-flag"><NSwitch size="small" v-model:value="section.noBreak" /> 整章禁止跨页</label>
        <label class="ed-flag"><NSwitch size="small" v-model:value="section.pageBreakBefore" /> 从此处分页</label>
      </div>
    </div>

    <!-- 内容列表 -->
    <div class="ed-label" style="margin: 16px 0 8px">内容（{{ section.children.length }}）</div>
    <div class="so-list">
      <div
        v-for="c in section.children"
        :key="c.id"
        class="so-item"
        :data-ed-id="c.id"
        @click="emit('select', c.id)"
      >
        <span class="so-kind">{{ kindOf(c) }}</span>
        <span class="so-summary">{{ summary(c) }}</span>
        <button class="so-del" title="删除" @click.stop="removeChild(c.id)">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M4 7h16M10 11v6M14 11v6M6 7l1 12h10l1-12M9 7V4h6v3" />
          </svg>
        </button>
        <ChevronIcon dir="right" :size="13" />
      </div>
      <div v-if="!section.children.length" class="so-empty">这个模块还没有内容，先加一个吧</div>
    </div>

    <!-- 新增 -->
    <div class="so-add">
      <NButton size="small" secondary @click="addExp">＋ 经历条目</NButton>
      <NButton size="small" secondary @click="addBlock('list')">＋ 列表</NButton>
      <NButton size="small" secondary @click="addBlock('blockTitle')">＋ 蓝边小标题</NButton>
      <NButton size="small" secondary @click="addBlock('paragraph')">＋ 段落</NButton>
    </div>

    <NButton size="tiny" quaternary type="error" style="margin-top: 18px" @click="emit('remove')">
      删除整个模块
    </NButton>
  </div>
</template>

<style scoped>
.so-head {
  padding: 12px;
  border: 1px solid var(--app-border);
  border-radius: 12px;
  background: var(--app-panel);
}

.so-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.so-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 12px;
  border: 1px solid var(--app-border);
  border-radius: 10px;
  background: var(--app-panel);
  cursor: pointer;
  transition: border-color 0.15s, background 0.15s;
}

.so-item:hover {
  border-color: var(--app-accent);
}

.so-kind {
  flex-shrink: 0;
  font-size: 11px;
  padding: 2px 7px;
  border-radius: 5px;
  background: var(--app-pill);
  color: var(--app-muted);
}

.so-summary {
  flex: 1;
  font-size: 13px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.so-del {
  display: none;
  align-items: center;
  justify-content: center;
  width: 22px;
  height: 22px;
  border: none;
  border-radius: 6px;
  background: transparent;
  color: var(--app-muted);
  cursor: pointer;
  padding: 0;
}

.so-item:hover .so-del {
  display: inline-flex;
}

.so-del:hover {
  background: rgba(208, 48, 80, 0.12);
  color: var(--app-danger);
}

.so-empty {
  padding: 18px;
  text-align: center;
  font-size: 12.5px;
  color: var(--app-muted);
  border: 1px dashed var(--app-border);
  border-radius: 10px;
}

.so-add {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 12px;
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
