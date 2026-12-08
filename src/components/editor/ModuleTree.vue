<script setup lang="ts">
import { reactive, watch } from 'vue'
import { NPopconfirm } from 'naive-ui'
import type { Block, ExpItem, Resume, Section, SectionChild } from '../../types/resume'
import { uid } from '../../utils/factory'
import { useI18n } from '../../i18n'
import { bus } from '../../utils/bus'
import { htmlToPlain } from '../../utils/inline'
import ChevronIcon from '../site/ChevronIcon.vue'

const props = defineProps<{ resume: Resume; selectedId: string }>()
const emit = defineEmits<{ (e: 'select', id: string): void }>()
const { t } = useI18n()

const expanded = reactive<Record<string, boolean>>({})

watch(
  () => props.resume.sections.map((s) => s.id),
  (ids) => ids.forEach((id) => (expanded[id] = true)),
  { immediate: true }
)

function isExp(c: SectionChild): c is ExpItem {
  return (c as ExpItem).kind === 'exp'
}

function childLabel(child: SectionChild): string {
  if (isExp(child)) {
    const chip = child.header.chips.find((c) => c.type === 'brand' || c.type === 'text' || c.type === 'link')
    return chip ? (chip as any).text || '经历条目' : '经历条目'
  }
  const b = child as Block
  if (b.type === 'blockTitle') return htmlToPlain(b.text) || '小标题'
  if (b.type === 'paragraph') return htmlToPlain(b.text).slice(0, 18) || '段落'
  const first = b.items[0]
  return first ? htmlToPlain(first.text).slice(0, 18) || '列表' : '列表'
}

function childIcon(child: SectionChild): string {
  if (isExp(child)) return 'M4 7h16v13H4zM9 7V4h6v3'
  const b = child as Block
  if (b.type === 'blockTitle') return 'M4 5h16v6H4zM4 14h10'
  if (b.type === 'paragraph') return 'M4 6h16M4 12h16M4 18h10'
  return 'M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01'
}

function toggle(id: string) {
  expanded[id] = !expanded[id]
}

function addSection() {
  const id = uid('sec')
  props.resume.sections.push({
    id,
    title: '新模块',
    children: [{ id: uid('blk'), type: 'paragraph', text: '' }]
  })
  expanded[id] = true
  emit('select', id)
}

function removeSection(id: string) {
  const i = props.resume.sections.findIndex((s) => s.id === id)
  if (i >= 0) props.resume.sections.splice(i, 1)
  bus.emit('module:removed', id)
}

function selectSection(s: Section) {
  expanded[s.id] = true
  emit('select', s.id)
}
</script>

<template>
  <div class="tree">
    <div class="tree__head">{{ t('ed.modules') }}</div>

    <!-- 基本信息 -->
    <div class="tree__row">
      <button
        class="tree__item"
        :class="{ 'is-active': selectedId === 'header' }"
        @click="emit('select', 'header')"
      >
        <svg class="tree__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="12" cy="8" r="4" />
          <path d="M4 20a8 8 0 0 1 16 0" />
        </svg>
        <span class="tree__name">{{ t('ed.basic') }}</span>
      </button>
    </div>

    <!-- 模块（父） -->
    <div v-for="s in resume.sections" :key="s.id" class="tree__group">
      <div class="tree__row">
        <!-- 左侧操作按钮 -->
        <span class="tree__actions">
          <label class="tree__switch" title="显示 / 隐藏" @click.stop>
            <input type="checkbox" :checked="!s.hidden" @change="s.hidden = !($event.target as HTMLInputElement).checked" />
            <span class="tree__knob" />
          </label>
          <NPopconfirm
            trigger="click"
            placement="right"
            :positive-text="t('ed.delete')"
            :negative-text="t('ed.cancel')"
            @positive-click="removeSection(s.id)"
          >
            <template #trigger>
              <button class="tree__act" title="删除模块" @click.stop>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M4 7h16M10 11v6M14 11v6M6 7l1 12h10l1-12M9 7V4h6v3" />
                </svg>
              </button>
            </template>
            <div style="max-width: 220px">
              <div style="font-weight: 600; margin-bottom: 4px">{{ t('ed.confirmDelete') }}</div>
              <div style="font-size: 12px; color: var(--app-muted)">{{ t('ed.confirmDelete.desc') }}</div>
            </div>
          </NPopconfirm>
        </span>

        <button
          class="tree__item tree__item--parent"
          :class="{ 'is-active': selectedId === s.id, 'is-hidden': s.hidden }"
          @click="selectSection(s)"
        >
          <span class="tree__caret" @click.stop="toggle(s.id)">
            <ChevronIcon :dir="expanded[s.id] ? 'down' : 'right'" :size="11" />
          </span>
          <svg class="tree__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M4 5h16v14H4zM4 10h16" />
          </svg>
          <span class="tree__name">{{ s.title || '未命名模块' }}</span>
        </button>
      </div>

      <!-- 子项：分支线 -->
      <div v-if="expanded[s.id]" class="tree__branch">
        <button
          v-for="c in s.children"
          :key="c.id"
          class="tree__item tree__item--child"
          :class="{ 'is-active': selectedId === c.id }"
          @click="emit('select', c.id)"
        >
          <svg class="tree__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path :d="childIcon(c)" />
          </svg>
          <span class="tree__name">{{ childLabel(c) }}</span>
        </button>
        <div v-if="!s.children.length" class="tree__empty">暂无内容</div>
      </div>
    </div>

    <button class="tree__add" @click="addSection">＋ {{ t('ed.addModule') }}</button>
  </div>
</template>

<style scoped>
.tree {
  display: flex;
  flex-direction: column;
  padding: 10px 8px;
}

.tree__head {
  font-size: 11.5px;
  color: var(--app-muted);
  padding: 4px 8px 8px;
  letter-spacing: 0.04em;
}

.tree__group {
  display: flex;
  flex-direction: column;
}

.tree__row {
  display: flex;
  align-items: center;
  gap: 4px;
}

.tree__actions {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  opacity: 0;
  transition: opacity 0.15s;
}

.tree__row:hover .tree__actions {
  opacity: 1;
}

.tree__act {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 18px;
  height: 18px;
  border: none;
  border-radius: 5px;
  background: transparent;
  color: var(--app-muted);
  cursor: pointer;
  padding: 0;
}

.tree__act:hover {
  background: rgba(208, 48, 80, 0.12);
  color: var(--app-danger);
}

.tree__item {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 7px;
  min-width: 0;
  padding: 7px 8px;
  border: none;
  border-radius: 8px;
  background: transparent;
  color: var(--app-text-2);
  font-size: 13px;
  text-align: left;
  cursor: pointer;
  transition: background 0.14s, color 0.14s;
}

.tree__item:hover {
  background: var(--app-pill);
  color: var(--app-text);
}

.tree__item.is-active {
  background: var(--app-accent-soft);
  color: var(--app-accent);
  font-weight: 600;
}

.tree__item.is-hidden .tree__name {
  color: var(--app-muted);
  text-decoration: line-through;
}

.tree__caret {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 14px;
  height: 14px;
  color: var(--app-muted);
  flex-shrink: 0;
}

.tree svg {
  flex-shrink: 0;
  max-width: 20px;
  max-height: 20px;
}

.tree__icon {
  width: 15px;
  height: 15px;
  flex-shrink: 0;
  opacity: 0.85;
}

.tree__name {
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* 分支菜单：竖线 + 圆角连接线 */
.tree__branch {
  position: relative;
  margin-left: 30px;
  padding-left: 16px;
  border-left: 1px solid var(--app-border);
  display: flex;
  flex-direction: column;
  gap: 1px;
  padding-bottom: 4px;
}

.tree__item--child {
  position: relative;
  font-size: 12.5px;
  padding: 6px 8px;
}

.tree__item--child::before {
  content: '';
  position: absolute;
  left: -16px;
  top: 50%;
  width: 12px;
  height: 12px;
  border-left: 1px solid var(--app-border);
  border-bottom: 1px solid var(--app-border);
  border-bottom-left-radius: 8px;
  transform: translateY(-100%);
}

.tree__empty {
  padding: 4px 8px;
  font-size: 12px;
  color: var(--app-muted);
}

.tree__switch {
  position: relative;
  width: 24px;
  height: 14px;
  flex-shrink: 0;
  cursor: pointer;
}

.tree__switch input {
  position: absolute;
  opacity: 0;
  inset: 0;
  margin: 0;
  cursor: pointer;
}

.tree__knob {
  position: absolute;
  inset: 0;
  border-radius: 999px;
  background: var(--app-border);
  transition: background 0.15s;
}

.tree__knob::after {
  content: '';
  position: absolute;
  top: 2px;
  left: 2px;
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: #fff;
  transition: transform 0.15s;
}

.tree__switch input:checked + .tree__knob {
  background: #22c55e;
}

.tree__switch input:checked + .tree__knob::after {
  transform: translateX(10px);
}

.tree__add {
  margin-top: 10px;
  padding: 8px;
  border: 1px dashed var(--app-border);
  border-radius: 8px;
  background: transparent;
  color: var(--app-muted);
  font-size: 12.5px;
  cursor: pointer;
}

.tree__add:hover {
  border-color: var(--app-accent);
  color: var(--app-accent);
}
</style>
