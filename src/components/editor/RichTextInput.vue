<script setup lang="ts">
import { nextTick, onBeforeUnmount, ref, shallowRef, watch } from 'vue'
import { Editor, EditorContent } from '@tiptap/vue-3'
import StarterKit from '@tiptap/starter-kit'
import { TextStyle, Color, FontSize } from '@tiptap/extension-text-style'
import TextAlign from '@tiptap/extension-text-align'
import Image from '@tiptap/extension-image'
import Placeholder from '@tiptap/extension-placeholder'
import { NButton, NInput, NPopover, useMessage } from 'naive-ui'
import { htmlToText, runAiAction, textToHtml, AI_ACTION_LABEL, useAiConfig, type AiAction } from '../../utils/ai'
import { bus } from '../../utils/bus'

const props = withDefaults(
  defineProps<{
    modelValue: string
    placeholder?: string
    /** 是否显示工具栏 */
    toolbar?: boolean
    /** 是否显示 AI 按钮 */
    ai?: boolean
  }>(),
  { placeholder: '', toolbar: true, ai: true }
)

const emit = defineEmits<{ (e: 'update:modelValue', v: string): void }>()
const message = useMessage()
const { isConfigured } = useAiConfig()

/** 按需创建：一份简历有几十上百个文本块，全部挂载会拖慢首屏 */
const active = ref(false)
const editor = shallowRef<any>(null)
const aiLoading = ref<AiAction | null>(null)
const fileInput = ref<HTMLInputElement | null>(null)

/* ---------------- 弹层状态 ---------------- */
const linkOpen = ref(false)
const linkUrl = ref('')
const colorOpen = ref(false)

const FONT_SIZES = [
  { label: '字号', value: '' },
  { label: '小', value: '0.85em' },
  { label: '标准', value: '1em' },
  { label: '大', value: '1.15em' },
  { label: '特大', value: '1.35em' }
]

const COLORS = ['#111111', '#d03050', '#e8590c', '#b7791f', '#1f7a4d', '#2f5597', '#6b46c1', '#8b93a0']

/* ---------------- 编辑器 ---------------- */
function createEditor() {
  const ed: any = new Editor({
    content: props.modelValue || '',
    extensions: [
      StarterKit.configure({
        heading: false,
        blockquote: false,
        codeBlock: false,
        horizontalRule: false
      }),
      TextStyle,
      Color,
      FontSize,
      TextAlign.configure({ types: ['paragraph'], defaultAlignment: 'left' }),
      Image.configure({ inline: true, allowBase64: true }),
      Placeholder.configure({ placeholder: props.placeholder || '输入内容…' })
    ],
    editorProps: {
      attributes: { class: 'rte__content' }
    },
    onUpdate: ({ editor: e }: any) => {
      const html = e.getHTML()
      if (html !== props.modelValue) emit('update:modelValue', html)
    }
  })
  editor.value = ed
}

async function activate() {
  if (active.value) return
  active.value = true
  await nextTick()
  if (!editor.value) createEditor()
  editor.value?.commands.focus('end')
}

function deactivate() {
  active.value = false
  editor.value?.destroy()
  editor.value = null
}

watch(
  () => props.modelValue,
  (v) => {
    const ed = editor.value
    if (!ed) return
    if (v !== ed.getHTML()) ed.commands.setContent(v || '', { emitUpdate: false })
  }
)

onBeforeUnmount(() => editor.value?.destroy())

/* ---------------- 工具栏动作 ---------------- */
function cmd(fn: (e: any) => void) {
  const ed = editor.value
  if (!ed) return
  fn(ed)
  ed.commands.focus()
}

const isActive = (name: string, attrs?: Record<string, any>) => !!editor.value?.isActive(name, attrs)

function setFontSize(v: string) {
  cmd((e) => (v ? e.chain().focus().setFontSize(v).run() : e.chain().focus().unsetFontSize().run()))
}

function setColor(c: string) {
  cmd((e) => e.chain().focus().setColor(c).run())
  colorOpen.value = false
}

function clearColor() {
  cmd((e) => e.chain().focus().unsetColor().run())
  colorOpen.value = false
}

function openLink() {
  const ed = editor.value
  linkUrl.value = ed?.getAttributes('link').href ?? ''
  linkOpen.value = true
}

function applyLink() {
  const url = linkUrl.value.trim()
  cmd((e) => {
    if (!url) e.chain().focus().extendMarkRange('link').unsetLink().run()
    else e.chain().focus().extendMarkRange('link').setLink({ href: url }).run()
  })
  linkOpen.value = false
}

function removeLink() {
  cmd((e) => e.chain().focus().extendMarkRange('link').unsetLink().run())
  linkOpen.value = false
}

function clearFormat() {
  cmd((e) => e.chain().focus().unsetAllMarks().clearNodes().unsetColor().unsetFontSize().setTextAlign('left').run())
}

function pickImage() {
  fileInput.value?.click()
}

function onFileChange(ev: Event) {
  const input = ev.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return
  const reader = new FileReader()
  reader.onload = () => {
    cmd((e) => e.chain().focus().setImage({ src: String(reader.result) }).run())
  }
  reader.readAsDataURL(file)
  input.value = ''
}

/* ---------------- AI ---------------- */
async function runAi(action: AiAction) {
  if (aiLoading.value) return
  if (!isConfigured()) {
    message.warning('还没有配置 AI，请先完成配置')
    bus.emit('ai:open-config')
    return
  }
  if (!active.value) await activate()
  const text = htmlToText(editor.value?.getHTML() ?? props.modelValue)
  aiLoading.value = action
  try {
    const reply = await runAiAction(action, text)
    editor.value?.commands.setContent(textToHtml(reply), { emitUpdate: true })
    message.success(`${AI_ACTION_LABEL[action]}完成`)
  } catch (e: any) {
    message.error(String(e?.message ?? e))
  } finally {
    aiLoading.value = null
  }
}

const actions: AiAction[] = ['generate', 'optimize', 'polish', 'refine']
</script>

<template>
  <div class="rte" :class="{ 'is-active': active }">
    <!-- 未聚焦：只读预览 -->
    <div v-if="!active" class="rte__preview" @click="activate">
      <span v-if="modelValue" class="r-content" v-html="modelValue" />
      <span v-else class="rte__placeholder">{{ placeholder || '点击输入内容…' }}</span>
      <div class="rte__hover-tools"><span>点击编辑</span></div>
    </div>

    <!-- 聚焦：TipTap -->
    <template v-else>
      <div v-if="toolbar" class="rte__toolbar">
        <button class="rte__btn" title="撤销" :disabled="!editor?.can().undo()" @click="cmd((e) => e.chain().focus().undo().run())">
          <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 14 4 9l5-5" /><path d="M4 9h10a6 6 0 0 1 0 12h-3" /></svg>
        </button>
        <button class="rte__btn" title="重做" :disabled="!editor?.can().redo()" @click="cmd((e) => e.chain().focus().redo().run())">
          <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 14 5-5-5-5" /><path d="M20 9H10a6 6 0 0 0 0 12h3" /></svg>
        </button>

        <i class="rte__sep" />

        <select class="rte__select" title="字号" @change="setFontSize(($event.target as HTMLSelectElement).value)">
          <option v-for="s in FONT_SIZES" :key="s.label" :value="s.value">{{ s.label }}</option>
        </select>

        <NPopover v-model:show="colorOpen" trigger="click" placement="bottom" :show-arrow="false">
          <template #trigger>
            <button class="rte__btn" title="文字颜色">
              <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20 12 4l8 16" /><path d="M7.5 14h9" /></svg>
            </button>
          </template>
          <div class="rte__colors">
            <button v-for="c in COLORS" :key="c" class="rte__swatch" :style="{ background: c }" :title="c" @click="setColor(c)" />
            <label class="rte__custom" title="自定义颜色">
              <input type="color" @input="setColor(($event.target as HTMLInputElement).value)" />
              <span>自定义</span>
            </label>
            <button class="rte__clear" @click="clearColor">恢复默认</button>
          </div>
        </NPopover>

        <i class="rte__sep" />

        <button class="rte__btn" :class="{ 'is-on': isActive('bold') }" title="加粗" @click="cmd((e) => e.chain().focus().toggleBold().run())"><b>B</b></button>
        <button class="rte__btn" :class="{ 'is-on': isActive('italic') }" title="斜体" @click="cmd((e) => e.chain().focus().toggleItalic().run())"><i>I</i></button>
        <button class="rte__btn" :class="{ 'is-on': isActive('underline') }" title="下划线" @click="cmd((e) => e.chain().focus().toggleUnderline().run())"><u>U</u></button>

        <NPopover v-model:show="linkOpen" trigger="click" placement="bottom" :show-arrow="false">
          <template #trigger>
            <button class="rte__btn" :class="{ 'is-on': isActive('link') }" title="链接" @click="openLink">
              <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.5 1.5" /><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.5-1.5" /></svg>
            </button>
          </template>
          <div class="rte__link">
            <NInput v-model:value="linkUrl" size="small" placeholder="https://" style="width: 220px" @keyup.enter="applyLink" />
            <NButton size="tiny" type="primary" @click="applyLink">确定</NButton>
            <NButton size="tiny" quaternary @click="removeLink">移除</NButton>
          </div>
        </NPopover>

        <i class="rte__sep" />

        <button class="rte__btn" :class="{ 'is-on': isActive('bulletList') }" title="无序列表" @click="cmd((e) => e.chain().focus().toggleBulletList().run())">
          <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M9 6h11M9 12h11M9 18h11" /><circle cx="4.5" cy="6" r="1" fill="currentColor" /><circle cx="4.5" cy="12" r="1" fill="currentColor" /><circle cx="4.5" cy="18" r="1" fill="currentColor" /></svg>
        </button>
        <button class="rte__btn" :class="{ 'is-on': isActive('orderedList') }" title="有序列表" @click="cmd((e) => e.chain().focus().toggleOrderedList().run())">
          <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M10 6h10M10 12h10M10 18h10" /><path d="M4 5v4M4 15.5c0-1 2-1.5 2-.3 0 .8-2 1.3-2 2.8h2.2" /></svg>
        </button>

        <i class="rte__sep" />

        <button class="rte__btn" :class="{ 'is-on': isActive('paragraph', { textAlign: 'left' }) }" title="左对齐" @click="cmd((e) => e.chain().focus().setTextAlign('left').run())">
          <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 6h16M4 12h10M4 18h13" /></svg>
        </button>
        <button class="rte__btn" :class="{ 'is-on': isActive('paragraph', { textAlign: 'center' }) }" title="居中" @click="cmd((e) => e.chain().focus().setTextAlign('center').run())">
          <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 6h16M7 12h10M5 18h14" /></svg>
        </button>
        <button class="rte__btn" :class="{ 'is-on': isActive('paragraph', { textAlign: 'right' }) }" title="右对齐" @click="cmd((e) => e.chain().focus().setTextAlign('right').run())">
          <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 6h16M10 12h10M7 18h13" /></svg>
        </button>

        <i class="rte__sep" />

        <button class="rte__btn" title="插入图片" @click="pickImage">
          <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2" /><circle cx="8.5" cy="9.5" r="1.5" /><path d="m21 15-5-5L5 20" /></svg>
        </button>
        <button class="rte__btn" title="清除格式" @click="clearFormat">
          <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7V5h16v2M12 5v14M8 19h8" /><path d="m17 14 4 4m0-4-4 4" /></svg>
        </button>
      </div>

      <EditorContent class="rte__editor" :editor="editor" />

      <div class="rte__foot">
        <span class="rte__hint">点击「完成」收起编辑器</span>
        <button class="rte__done" @click="deactivate">完成</button>
      </div>
    </template>

    <!-- AI 动作 -->
    <div v-if="ai" class="rte__ai">
      <NButton v-for="a in actions" :key="a" size="tiny" secondary :loading="aiLoading === a" @click="runAi(a)">
        {{ AI_ACTION_LABEL[a] }}
      </NButton>
    </div>

    <input ref="fileInput" type="file" accept="image/*" style="display: none" @change="onFileChange" />
  </div>
</template>

<style scoped>
.rte {
  border: 1px solid var(--app-border);
  border-radius: 10px;
  background: var(--app-panel);
  overflow: hidden;
}

.rte.is-active {
  border-color: var(--app-accent);
  box-shadow: 0 0 0 3px rgba(47, 85, 151, 0.1);
}

.rte__preview {
  position: relative;
  padding: 8px 10px;
  min-height: 36px;
  font-size: 13px;
  line-height: 1.6;
  text-align: left;
  cursor: text;
}

.rte__placeholder {
  color: var(--app-muted);
}

.rte__hover-tools {
  position: absolute;
  right: 8px;
  top: 6px;
  font-size: 11px;
  color: var(--app-muted);
  opacity: 0;
  transition: opacity 0.15s;
  pointer-events: none;
}

.rte__preview:hover .rte__hover-tools {
  opacity: 1;
}

/* ---------------- 工具栏 ---------------- */
.rte__toolbar {
  display: flex;
  align-items: center;
  flex-wrap: nowrap;
  gap: 0;
  padding: 4px 5px;
  overflow-x: auto;
  scrollbar-width: none;
  background: var(--app-panel-2);
  border-bottom: 1px solid var(--app-border-2);
}

.rte__toolbar::-webkit-scrollbar {
  display: none;
}

.rte__btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 26px;
  flex-shrink: 0;
  padding: 0;
  border: none;
  border-radius: 6px;
  background: transparent;
  color: var(--app-text-2);
  font-size: 13px;
  cursor: pointer;
  transition: background 0.15s, color 0.15s;
}

.rte__btn:hover:not(:disabled) {
  background: var(--app-pill);
  color: var(--app-text);
}

.rte__btn.is-on {
  background: var(--app-accent-soft);
  color: var(--app-accent);
}

.rte__btn:disabled {
  opacity: 0.35;
  cursor: not-allowed;
}

.rte__sep {
  width: 1px;
  height: 15px;
  flex-shrink: 0;
  margin: 0 2px;
  background: var(--app-border);
}

.rte__select {
  height: 26px;
  flex-shrink: 0;
  padding: 0 4px;
  border: 1px solid var(--app-border);
  border-radius: 6px;
  background: var(--app-panel);
  color: var(--app-text-2);
  font-size: 12.5px;
  cursor: pointer;
  outline: none;
}

.rte__select:focus {
  border-color: var(--app-accent);
}

.rte__colors {
  display: grid;
  grid-template-columns: repeat(4, 22px);
  gap: 6px;
  padding: 4px;
}

.rte__swatch {
  width: 22px;
  height: 22px;
  border: 1px solid var(--app-border);
  border-radius: 6px;
  cursor: pointer;
  padding: 0;
}

.rte__custom {
  grid-column: span 2;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: var(--app-text-2);
  cursor: pointer;
}

.rte__custom input {
  width: 22px;
  height: 22px;
  padding: 0;
  border: none;
  background: none;
  cursor: pointer;
}

.rte__clear {
  grid-column: span 2;
  border: none;
  background: transparent;
  font-size: 12px;
  color: var(--app-muted);
  cursor: pointer;
  text-align: left;
}

.rte__clear:hover {
  color: var(--app-accent);
}

.rte__link {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 4px;
}

/* ---------------- 正文 ---------------- */
.rte__editor {
  text-align: left;
}

.rte__editor :deep(.rte__content) {
  min-height: 92px;
  padding: 10px 12px;
  font-size: 13px;
  line-height: 1.65;
  outline: none;
  text-align: left;
}

.rte__editor :deep(.rte__content p) {
  margin: 0;
  text-align: left;
}

.rte__editor :deep(.rte__content ul),
.rte__editor :deep(.rte__content ol) {
  margin: 2px 0;
  padding-left: 20px;
}

.rte__editor :deep(.rte__content img) {
  max-height: 1.35em;
  vertical-align: -0.25em;
}

.rte__editor :deep(.rte__content p.is-editor-empty:first-child::before) {
  content: attr(data-placeholder);
  float: left;
  color: var(--app-muted);
  pointer-events: none;
  height: 0;
}

.rte__foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 4px 8px;
  border-top: 1px solid var(--app-border-2);
  background: var(--app-panel-2);
}

.rte__hint {
  font-size: 11.5px;
  color: var(--app-muted);
}

.rte__done {
  border: none;
  background: transparent;
  font-size: 12px;
  color: var(--app-accent);
  cursor: pointer;
  padding: 3px 8px;
  border-radius: 5px;
}

.rte__done:hover {
  background: var(--app-accent-soft);
}

.rte__ai {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  padding: 6px 8px;
  border-top: 1px solid var(--app-border-2);
  background: var(--app-panel-2);
}
</style>
