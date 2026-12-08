<script setup lang="ts">
import { computed, h, nextTick, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { NButton, NDrawer, NDrawerContent, NDropdown, NInput, NModal, NSelect, NSkeleton, NSpace, NSplit, NSwitch, NTooltip, useMessage } from 'naive-ui'
import type { Atom, Block, ExpItem, SectionChild } from '../types/resume'
import { useResumeStore } from '../composables/useResumeStore'
import { usePagination } from '../composables/usePagination'
import { PAGE_HEIGHT, PAGE_WIDTH } from '../theme/themes'
import { exportLongPng, exportPagesPng, exportPdf } from '../utils/export'
import { readJsonFile } from '../utils/storage'
import { bus } from '../utils/bus'
import { useI18n } from '../i18n'
import ResumePage from '../components/resume/ResumePage.vue'
import MeasureHost from '../components/resume/MeasureHost.vue'
import HeaderEditor from '../components/editor/HeaderEditor.vue'
import ExpEditor from '../components/editor/ExpEditor.vue'
import BlockEditor from '../components/editor/BlockEditor.vue'
import SectionOverview from '../components/editor/SectionOverview.vue'
import ModuleTree from '../components/editor/ModuleTree.vue'
import AssistantPanel from '../components/editor/AssistantPanel.vue'
import AiConfigModal from '../components/editor/AiConfigModal.vue'
import SettingsModals from '../components/editor/SettingsModals.vue'
import ChevronIcon from '../components/site/ChevronIcon.vue'
import SpecularButton from '../components/site/SpecularButton.vue'

/** 工具栏小图标（24×24 线性图标） */
const Icon = (props: { d: string }) =>
  h(
    'svg',
    {
      width: 15,
      height: 15,
      viewBox: '0 0 24 24',
      fill: 'none',
      stroke: 'currentColor',
      'stroke-width': 2,
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
      style: 'flex-shrink:0'
    },
    [h('path', { d: props.d })]
  )

const I = {
  back: 'M15 18l-6-6 6-6',
  manage: 'M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z',
  undo: 'M9 14L4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3',
  redo: 'M15 14l5-5-5-5M20 9H10a6 6 0 0 0 0 12h3',
  page: 'M4 4h16v16H4zM4 9h16M9 4v16',
  font: 'M6 20l6-16 6 16M8.5 14h7M4 20h4M16 20h4',
  skin: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 8v4M12 16h.01',
  template: 'M4 5h16v4H4zM4 12h7v7H4zM14 12h6v7h-6z',
  ai: 'M12 3l1.9 4.6L18.5 9l-4.6 1.4L12 15l-1.9-4.6L5.5 9l4.6-1.4z',
  share: 'M4 12v7h16v-7M12 15V4M8 8l4-4 4 4',
  mail: 'M3 6h18v12H3zM3 7l9 6 9-6',
  download: 'M12 4v10M8 11l4 4 4-4M5 19h14',
  help: 'M9.1 9a3 3 0 1 1 4.5 2.6c-.9.6-1.6 1.3-1.6 2.4M12 17h.01M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z'
}

const router = useRouter()
const message = useMessage()
const store = useResumeStore()
const resume = store.resume
const { t } = useI18n()

const { atoms, pages, pageCount, overflowAtomIds, brokenGroupIds, measureRoot } = usePagination(resume)

/* ---------------- 树形选择：模块 → 子项 ---------------- */
const selectedId = ref<string>('header')

const selectedNode = computed(() => {
  if (selectedId.value === 'header') return { type: 'header' as const }
  const sec = resume.value.sections.find((s) => s.id === selectedId.value)
  if (sec) return { type: 'section' as const, section: sec }
  for (const s of resume.value.sections) {
    const child = s.children.find((c) => c.id === selectedId.value)
    if (child) return { type: 'child' as const, section: s, child }
  }
  return null
})

const isExp = (c: SectionChild): c is ExpItem => (c as ExpItem).kind === 'exp'

function removeSelectedChild() {
  const node = selectedNode.value
  if (!node || node.type !== 'child') return
  const arr = node.section.children
  const i = arr.findIndex((c) => c.id === node.child.id)
  if (i >= 0) arr.splice(i, 1)
  selectedId.value = node.section.id
}

function removeSelectedSection() {
  const node = selectedNode.value
  if (!node || node.type !== 'section') return
  const i = resume.value.sections.findIndex((s) => s.id === node.section.id)
  if (i >= 0) resume.value.sections.splice(i, 1)
  selectedId.value = 'header'
}

/* ---------------- 预览交互：定位 + 高亮 ---------------- */
const activeAtomId = ref<string | null>(null)
let flashTimer: ReturnType<typeof setTimeout> | null = null
const offs: (() => void)[] = []

/** 高亮编辑区里的某个块；找不到返回 false，方便逐级回退 */
function flashEditorBlock(id: string) {
  document.querySelectorAll('.is-selected').forEach((el) => el.classList.remove('is-selected', 'is-flash'))
  const el = document.querySelector<HTMLElement>(`[data-ed-id="${CSS.escape(id)}"]`)
  if (!el) return false
  el.classList.add('is-selected', 'is-flash')
  el.scrollIntoView({ behavior: 'smooth', block: 'center' })
  if (flashTimer) clearTimeout(flashTimer)
  flashTimer = setTimeout(() => el.classList.remove('is-flash'), 1400)
  return true
}

/** 树里当前选中项滚动到可见 */
function revealTreeSelection() {
  document.querySelector<HTMLElement>('.tree__item.is-active')?.scrollIntoView({ block: 'nearest' })
}

/** 点选预览是否跳到对应编辑区（关闭后只在预览里高亮，不打断当前编辑位置） */
const CLICK_JUMP_KEY = 'jianli:editor:click-jump'
const clickJump = ref(localStorage.getItem(CLICK_JUMP_KEY) !== '0')
watch(clickJump, (v) => localStorage.setItem(CLICK_JUMP_KEY, v ? '1' : '0'))

function onSelectAtom(atom: Atom) {
  activeAtomId.value = atom.id
  if (!clickJump.value) return
  const p = atom.path
  // 树里可选中的节点只有「模块」和它的直接子项（经历条目 / 小标题 / 段落 / 列表）
  const nodeId = p?.expId ?? p?.blockId ?? p?.sectionId ?? 'header'
  selectedId.value = nodeId
  nextTick(() => {
    revealTreeSelection()
    // 编辑区里尽量定位到最细的那一层：列表项 → 内容块 → 经历条目 → 模块
    const candidates = [p?.itemId, p?.blockId, p?.expId, p?.sectionId, nodeId].filter(Boolean) as string[]
    for (const id of candidates) {
      if (flashEditorBlock(id)) break
    }
  })
}

/* ---------------- 板块收起 / 展开 + 宽度 ---------------- */
type PaneName = 'modules' | 'form' | 'preview'
const PANE_KEY = 'jianli:editor:panes'
const collapsed = reactive<Record<PaneName, boolean>>({ modules: false, form: false, preview: false })
const size = ref(0.42)
const savedSize = ref(0.42)
const bodyW = ref(1200)

const minOuter = computed(() => Math.min(0.6, 340 / Math.max(500, bodyW.value)))
const maxOuter = computed(() => 1 - Math.min(0.6, 460 / Math.max(500, bodyW.value)))
const railRatio = computed(() => Math.min(0.2, Math.max(0.02, 40 / Math.max(500, bodyW.value))))

function loadPanes() {
  try {
    const raw = localStorage.getItem(PANE_KEY)
    if (!raw) return
    const data = JSON.parse(raw)
    Object.assign(collapsed, data.collapsed ?? {})
    if (data.size) {
      size.value = data.size
      savedSize.value = data.size
    }
  } catch {
    /* ignore */
  }
}

function savePanes() {
  localStorage.setItem(PANE_KEY, JSON.stringify({ collapsed: { ...collapsed }, size: size.value }))
}

function togglePane(name: PaneName) {
  collapsed[name] = !collapsed[name]
  if (name === 'form') {
    if (collapsed.form) {
      savedSize.value = size.value
      size.value = railRatio.value
    } else size.value = savedSize.value
  }
  if (name === 'preview') {
    if (collapsed.preview) {
      savedSize.value = size.value
      size.value = 1 - railRatio.value
    } else size.value = savedSize.value
  }
  savePanes()
}

/* ---------------- 缩放 ---------------- */
const previewEl = ref<HTMLElement | null>(null)
const formEl = ref<HTMLElement | null>(null)
const bodyEl = ref<HTMLElement | null>(null)
const zoom = ref(1)
const zoomMode = ref<'fit' | 'manual'>('fit')
let ro: ResizeObserver | null = null

function fitZoom() {
  const el = previewEl.value
  if (!el) return
  zoom.value = Math.min(1.6, Math.max(0.25, (el.clientWidth - 48) / PAGE_WIDTH))
}

function zoomBy(delta: number) {
  zoomMode.value = 'manual'
  zoom.value = Math.min(2, Math.max(0.25, +(zoom.value + delta).toFixed(2)))
}

function setFit() {
  zoomMode.value = 'fit'
  fitZoom()
}

function toggleFullscreen() {
  const el = previewEl.value?.parentElement as HTMLElement | null
  if (!document.fullscreenElement) el?.requestFullscreen?.()
  else document.exitFullscreen?.()
}

/* ---------------- 导出 ---------------- */
const exportRoot = ref<HTMLElement | null>(null)
const exporting = ref(false)
const exportText = ref('正在导出…')
const showPrintGuide = ref(false)

async function runExport(mode: 'pages' | 'long' | 'pdf' | 'json') {
  if (mode === 'json') return store.exportJson()
  if (mode === 'pdf') {
    showPrintGuide.value = true
    return
  }
  if (exporting.value || !exportRoot.value) return
  exporting.value = true
  exportText.value = mode === 'long' ? '正在生成高清长图…' : '正在生成高清图片…'
  document.body.classList.add('is-exporting')
  const root = exportRoot.value
  if (mode === 'long') root.classList.add('is-long')
  try {
    await nextTick()
    if (mode === 'long') await exportLongPng(root, resume.value.name)
    else await exportPagesPng(root, resume.value.name)
    message.success(mode === 'long' ? '长图已导出' : `已导出 ${pageCount.value} 张图片`)
  } catch (e: any) {
    message.error(`导出失败：${e?.message ?? e}`)
  } finally {
    root.classList.remove('is-long')
    document.body.classList.remove('is-exporting')
    exporting.value = false
  }
}

function confirmPrint() {
  showPrintGuide.value = false
  nextTick(() => setTimeout(() => exportPdf(), 120))
}

const downloadOptions = [
  { label: '导出 PDF（矢量，文字可选中）', key: 'pdf' },
  { label: '逐页导出高清 PNG', key: 'pages' },
  { label: '拼成一张长图', key: 'long' },
  { label: '导出简历 JSON（备份 / 迁移）', key: 'json' }
]

function sendMail() {
  const subject = encodeURIComponent(`简历 - ${resume.value.name}`)
  const body = encodeURIComponent(
    `你好，\n\n这是我的简历（${resume.value.name}）。\n请先在编辑器中点「下载」导出 PDF，再把文件作为附件添加到本邮件。\n`
  )
  window.location.href = `mailto:?subject=${subject}&body=${body}`
}

/* ---------------- 弹窗 ---------------- */
const modalKind = ref<'page' | 'font' | 'skin' | 'template' | 'share' | null>(null)
const showAi = ref(false)
const showHelp = ref(false)
const showRename = ref(false)
const renameText = ref('')
const fileInput = ref<HTMLInputElement | null>(null)

const manageOptions = [
  { label: '新建空白简历', key: 'new' },
  { label: '复制当前简历', key: 'dup' },
  { label: '重命名…', key: 'rename' },
  { label: '导入 JSON…', key: 'import' },
  { label: '导出当前为 JSON', key: 'export' },
  { label: '删除当前简历', key: 'delete', props: { style: 'color: #d03050' } }
]

async function onManage(key: string) {
  try {
    if (key === 'new') await store.createNew(false)
    else if (key === 'dup') await store.createNew(true)
    else if (key === 'rename') {
      renameText.value = resume.value.name
      showRename.value = true
    } else if (key === 'import') fileInput.value?.click()
    else if (key === 'export') store.exportJson()
    else if (key === 'delete') {
      if (store.list.value.length <= 1) return message.warning('至少保留一份简历')
      await store.remove(store.currentFile.value)
      message.success('已删除')
    }
  } catch (e: any) {
    message.error(String(e?.message ?? e))
  }
}

async function confirmRename() {
  showRename.value = false
  await store.rename(renameText.value)
  message.success('已重命名')
}

async function onFileChange(ev: Event) {
  const input = ev.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = ''
  if (!file) return
  try {
    await store.importJson(await readJsonFile(file))
    message.success('导入成功')
  } catch (e: any) {
    message.error(`导入失败：${e?.message ?? e}`)
  }
}

/* ---------------- 工具栏杂项 ---------------- */
const resumeOptions = computed(() => store.list.value.map((m) => ({ label: m.name, value: m.file })))

const saveText = computed(() => {
  if (store.status.value === 'saving') return t('ed.saving')
  if (store.status.value === 'error') return `保存失败：${store.errorMsg.value}`
  if (store.status.value === 'saved') return t('ed.saved')
  return ''
})

const headerRight = computed(() => {
  const keys = ['email', 'phone', 'wechat']
  return resume.value.header.rows
    .filter((r) => keys.includes(r.icon.key) && r.text)
    .map((r) => r.text.trim())
    .join(' · ')
})

const totalHeight = computed(() => pageCount.value * PAGE_HEIGHT + Math.max(0, pageCount.value - 1) * 24)

/* ---------------- 移动端 ---------------- */
const isMobile = ref(false)
const mobileTab = ref<'modules' | 'form' | 'preview'>('form')
let mq: MediaQueryList | null = null

watch(isMobile, (m) => {
  if (m) size.value = 1
  else size.value = savedSize.value
})

function onKeydown(e: KeyboardEvent) {
  const tag = (e.target as HTMLElement)?.tagName
  const inField = tag === 'INPUT' || tag === 'TEXTAREA' || (e.target as HTMLElement)?.isContentEditable
  const mod = e.ctrlKey || e.metaKey
  if (!mod) return
  if (e.key.toLowerCase() === 's') {
    e.preventDefault()
    store.saveNow().then(() => message.success('已保存'))
    return
  }
  if (inField) return
  if (e.key.toLowerCase() === 'z' && !e.shiftKey) {
    e.preventDefault()
    store.undo()
  } else if ((e.key.toLowerCase() === 'z' && e.shiftKey) || e.key.toLowerCase() === 'y') {
    e.preventDefault()
    store.redo()
  }
}

onMounted(async () => {
  window.addEventListener('keydown', onKeydown)
  offs.push(bus.on('ai:open-config', () => (showAi.value = true)))
  offs.push(
    bus.on('module:removed', (id: string) => {
      if (selectedId.value === id) selectedId.value = 'header'
    })
  )
  loadPanes()
  mq = window.matchMedia('(max-width: 1024px)')
  isMobile.value = mq.matches
  mq.addEventListener('change', (e) => (isMobile.value = e.matches))

  try {
    await store.init()
  } catch (e: any) {
    message.error(`初始化失败：${e?.message ?? e}`)
  }
  await nextTick()
  fitZoom()
  if (typeof ResizeObserver !== 'undefined') {
    ro = new ResizeObserver(() => {
      if (bodyEl.value) bodyW.value = bodyEl.value.clientWidth
      if (zoomMode.value === 'fit') fitZoom()
    })
    if (bodyEl.value) ro.observe(bodyEl.value)
    if (previewEl.value) ro.observe(previewEl.value)
  }
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeydown)
  offs.forEach((off) => off())
  ro?.disconnect()
  if (flashTimer) clearTimeout(flashTimer)
})
</script>

<template>
  <div class="ed-page">
    <!-- 顶部工具栏 -->
    <div class="ed-top">
      <NButton size="small" quaternary class="ed-back" @click="router.push('/')">
        <template #icon><Icon :d="I.back" /></template>
        {{ t('ed.back') }}
      </NButton>

      <NSelect
        size="small"
        style="width: 150px"
        :value="store.currentFile.value"
        :options="resumeOptions"
        placeholder="选择简历"
        @update:value="(v: string) => store.select(v)"
      />
      <NDropdown trigger="click" :options="manageOptions" @select="onManage">
        <NButton size="small" quaternary>
          <template #icon><Icon :d="I.manage" /></template>
          {{ t('ed.manage') }}
        </NButton>
      </NDropdown>

      <NButton size="small" quaternary :disabled="!store.canUndo.value" @click="store.undo()">
        <template #icon><Icon :d="I.undo" /></template>
        {{ t('ed.undo') }}
      </NButton>
      <NButton size="small" quaternary :disabled="!store.canRedo.value" @click="store.redo()">
        <template #icon><Icon :d="I.redo" /></template>
        {{ t('ed.redo') }}
      </NButton>

      <span class="ed-top__sep" />

      <NButton size="small" quaternary @click="modalKind = 'page'">
        <template #icon><Icon :d="I.page" /></template>
        {{ t('ed.page') }}
      </NButton>
      <NButton size="small" quaternary @click="modalKind = 'font'">
        <template #icon><Icon :d="I.font" /></template>
        {{ t('ed.font') }}
      </NButton>
      <NButton size="small" quaternary @click="modalKind = 'skin'">
        <template #icon><Icon :d="I.skin" /></template>
        {{ t('ed.skin') }}
      </NButton>
      <NButton size="small" quaternary @click="modalKind = 'template'">
        <template #icon><Icon :d="I.template" /></template>
        {{ t('ed.template') }}
      </NButton>

      <span class="ed-top__spacer" />

      <span class="ed-top__sync">
        <NSwitch v-model:value="clickJump" size="small" />
        <span class="ed-top__sync-label">{{ t('ed.clickJump') }}</span>
        <NTooltip trigger="hover" placement="bottom" :style="{ maxWidth: '280px' }">
          <template #trigger>
            <span class="ed-top__info" tabindex="0" aria-label="说明">
              <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9" /><path d="M12 11v5" /><path d="M12 7.6h.01" /></svg>
            </span>
          </template>
          {{ t('ed.clickJumpTip') }}
        </NTooltip>
      </span>

      <span class="ed-top__status">
        <i class="ed-dot" :class="{ 'is-error': store.status.value === 'error' }" />
        {{ saveText }}
      </span>

      <NButton size="small" quaternary @click="showHelp = true">
        <template #icon><Icon :d="I.help" /></template>
        帮助
      </NButton>
      <NButton size="small" quaternary @click="showAi = true">
        <template #icon><Icon :d="I.ai" /></template>
        {{ t('ed.ai') }}
      </NButton>
      <NButton size="small" quaternary @click="modalKind = 'share'">
        <template #icon><Icon :d="I.share" /></template>
        {{ t('ed.share') }}
      </NButton>
      <NButton size="small" quaternary @click="sendMail">
        <template #icon><Icon :d="I.mail" /></template>
        {{ t('ed.mail') }}
      </NButton>
      <NDropdown trigger="click" :options="downloadOptions" @select="(k: string) => runExport(k as any)">
        <SpecularButton>
          <Icon :d="I.download" />
          {{ t('ed.download') }}
        </SpecularButton>
      </NDropdown>

      <span class="ed-top__sep" />
      <NTooltip trigger="hover">
        <template #trigger>
          <span class="ed-badge">{{ t('ed.guest') }}</span>
        </template>
        无需注册，简历保存在本机浏览器
      </NTooltip>
    </div>

    <!-- 主体：模块 | 表单 | 预览 -->
    <div ref="bodyEl" class="ed-body">
      <!-- 模块树 -->
      <div
        v-if="!collapsed.modules || (isMobile && mobileTab === 'modules')"
        class="ed-modules"
        :class="{ 'is-mobile-only': isMobile }"
      >
        <ModuleTree :resume="resume" :selected-id="selectedId" @select="(id: string) => (selectedId = id)" />
        <div v-if="!isMobile" class="pane-foot">
          <button class="pane-foot__btn" @click="togglePane('form')">
            <ChevronIcon :dir="collapsed.form ? 'right' : 'left'" :size="13" />
            {{ collapsed.form ? '展开编辑区' : '收起编辑区' }}
          </button>
        </div>
      </div>
      <button v-else-if="!isMobile" class="rail" title="展开模块" @click="togglePane('modules')">
        <ChevronIcon dir="right" :size="14" />
        <span class="rail__text">{{ t('ed.modules') }}</span>
      </button>

      <NSplit
        v-if="!isMobile || mobileTab !== 'modules'"
        v-model:size="size"
        :min="minOuter"
        :max="maxOuter"
        :resize-trigger-size="10"
        class="ed-split"
      >
        <template #resize-trigger>
          <div class="split-grip"><i /></div>
        </template>

        <!-- 编辑区 -->
        <template #1>
          <div v-if="!collapsed.form || (isMobile && mobileTab === 'form')" class="ed-form">
            <div ref="formEl" class="ed-form__inner">
              <div class="ed-form__head">
                <span class="ed-form__title">
                  <template v-if="selectedNode?.type === 'header'">{{ t('ed.basic') }}</template>
                  <template v-else-if="selectedNode?.type === 'section'">{{ selectedNode.section.title }}</template>
                  <template v-else-if="selectedNode?.type === 'child'">{{ selectedNode.section.title }} · 子项</template>
                  <template v-else>{{ t('ed.modules') }}</template>
                </span>
                <button v-if="!isMobile" class="pane-collapse" title="收起编辑区" @click="togglePane('form')">
                  <ChevronIcon dir="left" :size="13" />
                </button>
              </div>

              <NSkeleton v-if="!store.ready.value" :repeat="6" text style="margin-top: 12px" />

              <template v-else-if="selectedNode">
                <HeaderEditor v-if="selectedNode.type === 'header'" :resume="resume" />

                <SectionOverview
                  v-else-if="selectedNode.type === 'section'"
                  :section="selectedNode.section"
                  @select="(id: string) => (selectedId = id)"
                  @remove="removeSelectedSection"
                />

                <template v-else>
                  <button class="ed-back-node" @click="selectedId = selectedNode.section.id">
                    <ChevronIcon dir="left" :size="13" />
                    返回「{{ selectedNode.section.title }}」
                  </button>

                  <ExpEditor
                    v-if="isExp(selectedNode.child)"
                    :exp="selectedNode.child as ExpItem"
                    @remove="removeSelectedChild"
                  />
                  <BlockEditor
                    v-else
                    :block="selectedNode.child as Block"
                    @remove="removeSelectedChild"
                  />
                </template>
              </template>

              <div v-else class="ed-hint" style="padding: 24px">{{ t('ed.empty') }}</div>
            </div>
          </div>
          <button v-else class="rail" title="展开编辑区" @click="togglePane('form')">
            <ChevronIcon dir="right" :size="14" />
            <span class="rail__text">编辑区</span>
          </button>
        </template>

        <!-- 预览 -->
        <template #2>
          <div v-if="!collapsed.preview || (isMobile && mobileTab === 'preview')" class="ed-preview-wrap">
            <div ref="previewEl" class="ed-preview">
              <NSkeleton v-if="!store.ready.value" :repeat="8" text style="width: 60%; margin-top: 40px" />

              <template v-else>
                <div
                  class="preview-scaler"
                  :style="{ width: `${PAGE_WIDTH * zoom}px`, height: `${totalHeight * zoom}px` }"
                >
                  <div :style="{ width: `${PAGE_WIDTH}px`, transform: `scale(${zoom})`, transformOrigin: 'top left' }">
                    <div v-for="page in pages" :key="page.index" class="preview-page-wrap">
                      <div class="preview-page-badge">
                        {{ t('ed.pageOf', { n: page.index + 1, total: pageCount }) }}
                        <span v-if="page.slack > 120">· {{ t('ed.slack', { n: Math.round(page.slack) }) }}</span>
                      </div>
                      <ResumePage
                        :atoms="page.atoms"
                        :page-index="page.index"
                        :page-count="pageCount"
                        :style="resume.style"
                        :header-title="resume.header.title"
                        :header-right="headerRight"
                        interactive
                        :active-atom-id="activeAtomId"
                        @select="onSelectAtom"
                      />
                    </div>
                  </div>
                </div>

                <div v-if="overflowAtomIds.length" class="ed-hint" style="color: var(--app-danger); margin-top: 12px">
                  有 {{ overflowAtomIds.length }} 个内容块高于整页正文区，无法完整排入，请精简内容或调小字号。
                </div>
                <div v-else-if="brokenGroupIds.length" class="ed-hint" style="margin-top: 12px">
                  有 {{ brokenGroupIds.length }} 处「禁止跨页」的内容高于整页，已自动拆开以免内容被裁切。
                </div>
              </template>
            </div>

            <!-- 悬浮操作栏：始终贴在预览区底部 -->
            <div v-if="!isMobile" class="pv-tools">
              <button title="缩小" @click="zoomBy(-0.1)">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <circle cx="11" cy="11" r="7" />
                  <path d="M20 20l-3.5-3.5M8 11h6" />
                </svg>
              </button>
              <span class="pv-tools__pct">{{ Math.round(zoom * 100) }}%</span>
              <button title="放大" @click="zoomBy(0.1)">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <circle cx="11" cy="11" r="7" />
                  <path d="M20 20l-3.5-3.5M8 11h6M11 8v6" />
                </svg>
              </button>
              <i class="pv-tools__sep" />
              <button title="适应宽度" @click="setFit">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M4 9V5h4M20 9V5h-4M4 15v4h4M20 15v4h-4" />
                </svg>
              </button>
              <button title="全屏预览" @click="toggleFullscreen">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <rect x="3" y="5" width="18" height="14" rx="2" />
                  <path d="M10 9l5 3-5 3z" />
                </svg>
              </button>
              <button title="收起预览" @click="togglePane('preview')">
                <ChevronIcon dir="right" :size="14" />
              </button>
            </div>
          </div>
          <button v-else class="rail rail--right" title="展开预览" @click="togglePane('preview')">
            <ChevronIcon dir="left" :size="14" />
            <span class="rail__text">{{ t('ed.preview') }}</span>
          </button>
        </template>
      </NSplit>
    </div>

    <!-- 移动端页签 -->
    <div v-if="isMobile" class="mobile-tabs">
      <button :class="{ 'is-active': mobileTab === 'modules' }" @click="mobileTab = 'modules'">
        {{ t('ed.modules') }}
      </button>
      <button :class="{ 'is-active': mobileTab === 'form' }" @click="mobileTab = 'form'">编辑</button>
      <button :class="{ 'is-active': mobileTab === 'preview' }" @click="mobileTab = 'preview'">预览</button>
    </div>

    <!-- 隐藏测量容器 -->
    <div ref="measureRoot" class="measure-host">
      <MeasureHost :atoms="atoms" :style="resume.style" />
    </div>

    <!-- 离屏导出根节点 -->
    <div ref="exportRoot" class="export-root">
      <div v-for="page in pages" :key="`exp-${page.index}`" class="export-page">
        <ResumePage
          :atoms="page.atoms"
          :page-index="page.index"
          :page-count="pageCount"
          :style="resume.style"
          :header-title="resume.header.title"
          :header-right="headerRight"
        />
      </div>
    </div>

    <div class="export-overlay">
      <div class="ed-spinner" />
      <div>{{ exportText }}</div>
    </div>

    <!-- 弹窗 -->
    <SettingsModals
      v-if="modalKind"
      :show="!!modalKind"
      :kind="modalKind"
      :resume="resume"
      @update:show="(v: boolean) => !v && (modalKind = null)"
    />
    <AiConfigModal v-model:show="showAi" />

    <!-- 助手与帮助：右侧固定宽度抽屉 -->
    <NDrawer v-model:show="showHelp" :width="360" placement="right">
      <NDrawerContent :native-scrollbar="false" body-content-style="padding: 0">
        <AssistantPanel :resume="resume" :selected-id="selectedId" @open-ai-config="showAi = true" />
      </NDrawerContent>
    </NDrawer>

    <NModal v-model:show="showRename" preset="card" title="重命名简历" style="width: 360px">
      <NInput v-model:value="renameText" placeholder="简历名称" @keyup.enter="confirmRename" />
      <template #footer>
        <NSpace justify="end">
          <NButton size="small" @click="showRename = false">取消</NButton>
          <NButton size="small" type="primary" @click="confirmRename">确定</NButton>
        </NSpace>
      </template>
    </NModal>

    <NModal v-model:show="showPrintGuide" preset="card" title="导出 PDF" style="width: 460px">
      <div style="font-size: 13px; line-height: 1.9">
        <p style="margin: 0 0 8px">使用浏览器原生打印导出 PDF（矢量清晰、文字可选中、链接可点）。请确认：</p>
        <ol style="margin: 0; padding-left: 20px">
          <li>目标打印机：<b>另存为 PDF</b></li>
          <li>纸张：<b>A4</b>，纵向</li>
          <li>边距：<b>默认</b>（页面已内置安全边距）</li>
          <li>取消勾选 <b>页眉和页脚</b></li>
          <li>勾选 <b>背景图形</b></li>
        </ol>
      </div>
      <template #footer>
        <NSpace justify="end">
          <NButton size="small" @click="showPrintGuide = false">取消</NButton>
          <NButton size="small" type="primary" @click="confirmPrint">打开打印面板</NButton>
        </NSpace>
      </template>
    </NModal>

    <input ref="fileInput" type="file" accept="application/json,.json" style="display: none" @change="onFileChange" />
  </div>
</template>

<style scoped>
.ed-page {
  display: flex;
  flex-direction: column;
  height: 100dvh;
  background: var(--app-bg);
  overflow: hidden;
}

.ed-top {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 6px 10px;
  background: var(--app-panel);
  border-bottom: 1px solid var(--app-border);
  flex-shrink: 0;
  overflow-x: auto;
  scrollbar-width: none;
}

.ed-top::-webkit-scrollbar {
  display: none;
}

.ed-top > * {
  flex-shrink: 0;
}

/* 工具栏按钮：圆角胶囊 + 细边框 */
.ed-top :deep(.n-button) {
  border-radius: 999px;
  border: 1px solid var(--app-border);
  padding: 0 12px;
  font-weight: 500;
  transition: border-color 0.18s, background 0.18s, color 0.18s;
}

.ed-top :deep(.n-button:hover) {
  border-color: var(--brand);
  color: var(--brand);
}

.ed-top :deep(.n-button--disabled) {
  opacity: 0.45;
}

.ed-top :deep(.n-base-selection) {
  border-radius: 999px;
}

.ed-back {
  font-weight: 600;
}

.ed-top__sep {
  width: 1px;
  height: 18px;
  background: var(--app-border);
  margin: 0 6px;
}

.ed-top__spacer {
  flex: 1;
  min-width: 8px;
}

.ed-top__sync {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: var(--app-muted);
  padding: 0 8px;
}

.ed-top__sync-label {
  color: var(--app-text-2);
  white-space: nowrap;
}

.ed-top__info {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  color: var(--app-muted);
  cursor: help;
  transition: color 0.15s, background 0.15s;
}

.ed-top__info:hover {
  color: var(--app-accent);
  background: var(--app-accent-soft);
}

.ed-top__status {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: var(--app-muted);
  padding: 0 8px;
}

.ed-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #22c55e;
}

.ed-dot.is-error {
  background: var(--app-danger);
}

.ed-badge {
  font-size: 12px;
  padding: 3px 10px;
  border-radius: 999px;
  background: var(--app-pill);
  color: var(--app-muted);
  cursor: default;
}

.ed-body {
  flex: 1;
  display: flex;
  min-height: 0;
  min-width: 0;
  overflow: hidden;
}

.ed-split {
  flex: 1;
  min-width: 0;
  height: 100%;
}

.ed-modules {
  position: relative;
  display: flex;
  flex-direction: column;
  width: 220px;
  flex-shrink: 0;
  background: var(--app-panel);
  border-right: 1px solid var(--app-border);
  overflow-y: auto;
}

.ed-modules :deep(.tree) {
  flex: 1;
}

.ed-modules.is-mobile-only {
  width: 100%;
  border-right: none;
}

.ed-form {
  height: 100%;
  min-height: 0;
  background: var(--app-panel-2);
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.ed-form__inner {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  overscroll-behavior: contain;
  padding: 14px;
}

.ed-form__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 12px;
  padding-bottom: 10px;
  border-bottom: 1px solid var(--app-border);
}

.ed-form__title {
  font-size: 15px;
  font-weight: 700;
}

.ed-back-node {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  margin-bottom: 12px;
  padding: 4px 10px;
  border: 1px solid var(--app-border);
  border-radius: 999px;
  background: var(--app-panel);
  color: var(--app-muted);
  font-size: 12px;
  cursor: pointer;
}

.ed-back-node:hover {
  color: var(--app-accent);
  border-color: var(--app-accent);
}

.ed-preview-wrap {
  position: relative;
  height: 100%;
  min-height: 0;
}

.ed-preview {
  height: 100%;
  min-height: 0;
  overflow: auto;
  overscroll-behavior: contain;
  padding: 24px 24px 72px;
  display: flex;
  flex-direction: column;
  align-items: center;
}

/* 预览悬浮操作栏：绝对定位，永远贴在预览区底部 */
.pv-tools {
  position: absolute;
  left: 50%;
  bottom: 16px;
  transform: translateX(-50%);
  z-index: 5;
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 6px 8px;
  border-radius: 999px;
  background: #1b1e24;
  color: #fff;
  box-shadow: 0 12px 34px rgba(0, 0, 0, 0.3);
}

.pv-tools button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  border: none;
  border-radius: 8px;
  background: transparent;
  color: #fff;
  cursor: pointer;
  padding: 0;
  transition: background 0.15s;
}

.pv-tools button:hover {
  background: rgba(255, 255, 255, 0.14);
}

.pv-tools__pct {
  min-width: 54px;
  padding: 6px 10px;
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.1);
  text-align: center;
  font-size: 13px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}

.pv-tools__sep {
  width: 1px;
  height: 18px;
  background: rgba(255, 255, 255, 0.22);
  margin: 0 4px;
}

.pane-foot {
  position: sticky;
  bottom: 0;
  z-index: 3;
  display: flex;
  padding: 8px;
  background: var(--app-panel);
  border-top: 1px solid var(--app-border);
}

.pane-foot__btn {
  display: flex;
  align-items: center;
  gap: 6px;
  width: 100%;
  height: 32px;
  padding: 0 10px;
  border: none;
  border-radius: 8px;
  background: var(--app-pill);
  color: var(--app-text-2);
  font-size: 12.5px;
  cursor: pointer;
  transition: color 0.15s, background 0.15s;
}

.pane-foot__btn:hover {
  color: var(--app-accent);
  background: var(--app-accent-soft);
}

.pane-collapse {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 26px;
  height: 26px;
  border: 1px solid var(--app-border);
  border-radius: 8px;
  background: var(--app-panel);
  color: var(--app-muted);
  cursor: pointer;
  padding: 0;
  transition: color 0.15s, border-color 0.15s;
}

.pane-collapse:hover {
  color: var(--app-accent);
  border-color: var(--app-accent);
}

.rail {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  width: 34px;
  height: 100%;
  padding: 10px 0;
  border: none;
  border-left: 1px solid var(--app-border);
  background: var(--app-panel);
  color: var(--app-muted);
  cursor: pointer;
  flex-shrink: 0;
}

.rail--right {
  border-left: none;
  border-right: 1px solid var(--app-border);
  margin-left: auto;
}

.rail :deep(.chevron) {
  width: 26px;
  height: 26px;
  padding: 5px;
  box-sizing: border-box;
  border: 1px solid var(--app-border);
  border-radius: 8px;
  background: var(--app-panel);
  transition: color 0.15s, border-color 0.15s;
}

.rail:hover :deep(.chevron) {
  color: var(--app-accent);
  border-color: var(--app-accent);
}

.rail__text {
  writing-mode: vertical-rl;
  font-size: 12px;
  letter-spacing: 0.1em;
}

.split-grip {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: col-resize;
}

.split-grip i {
  width: 3px;
  height: 30px;
  border-radius: 2px;
  background: var(--app-border);
  transition: background 0.15s, height 0.15s;
}

.split-grip:hover i {
  background: var(--app-accent);
  height: 46px;
}

.ed-spinner {
  width: 28px;
  height: 28px;
  border: 3px solid var(--app-border);
  border-top-color: var(--app-accent);
  border-radius: 50%;
  animation: ed-spin 0.8s linear infinite;
}

@keyframes ed-spin {
  to {
    transform: rotate(360deg);
  }
}

@media (max-width: 1024px) {
  .ed-body {
    flex-direction: column;
  }

  .ed-preview {
    padding: 12px 12px 60px;
  }
}
</style>
