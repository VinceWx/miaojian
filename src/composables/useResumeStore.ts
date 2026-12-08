import { computed, ref, watch } from 'vue'
import type { Resume, ResumeMeta } from '../types/resume'
import {
  downloadJson,
  fileFor,
  listResumes,
  loadResume,
  removeResume,
  saveResume,
  storageMode
} from '../utils/storage'
import { cloneResume, createEmptyResume, normalizeResume, nowIso } from '../utils/factory'
import type { ResumeTemplate } from '../templates'

export type SaveStatus = 'idle' | 'saving' | 'saved' | 'error'

const MAX_HISTORY = 120

/* ---------------- 模块级单例状态（跨路由共享） ---------------- */

const list = ref<ResumeMeta[]>([])
const currentFile = ref<string>('')
const resume = ref<Resume>(createEmptyResume())
const status = ref<SaveStatus>('idle')
const errorMsg = ref('')
const lastSavedAt = ref('')
const ready = ref(false)
const initialized = ref(false)

/* ---------------- 撤销 / 重做 ---------------- */

const history = ref<string[]>([])
const hIndex = ref(-1)
let historyTimer: ReturnType<typeof setTimeout> | null = null

function snapshotNow() {
  const s = JSON.stringify(resume.value)
  if (hIndex.value >= 0 && history.value[hIndex.value] === s) return
  const next = history.value.slice(0, hIndex.value + 1)
  next.push(s)
  if (next.length > MAX_HISTORY) next.shift()
  history.value = next
  hIndex.value = next.length - 1
}

function touchHistory() {
  if (historyTimer) clearTimeout(historyTimer)
  historyTimer = setTimeout(snapshotNow, 500)
}

function resetHistory() {
  history.value = []
  hIndex.value = -1
  snapshotNow()
}

const canUndo = computed(() => hIndex.value > 0)
const canRedo = computed(() => hIndex.value < history.value.length - 1)

function undo() {
  if (!canUndo.value) return
  if (historyTimer) clearTimeout(historyTimer)
  hIndex.value--
  resume.value = JSON.parse(history.value[hIndex.value]) as Resume
}

function redo() {
  if (!canRedo.value) return
  if (historyTimer) clearTimeout(historyTimer)
  hIndex.value++
  resume.value = JSON.parse(history.value[hIndex.value]) as Resume
}

/* ---------------- 自动保存 ---------------- */

let saveTimer: ReturnType<typeof setTimeout> | null = null

async function saveNow() {
  if (!ready.value) return
  if (saveTimer) {
    clearTimeout(saveTimer)
    saveTimer = null
  }
  status.value = 'saving'
  const stamp = nowIso()
  // 不把 updatedAt 写回响应式对象，避免触发深度监听造成无限保存循环
  const payload = { ...resume.value, updatedAt: stamp } as Resume
  try {
    await saveResume(currentFile.value, payload)
    status.value = 'saved'
    errorMsg.value = ''
    lastSavedAt.value = stamp
    const meta = list.value.find((m) => m.file === currentFile.value)
    if (meta) {
      meta.name = resume.value.name
      meta.updatedAt = stamp
    } else {
      list.value.unshift({ file: currentFile.value, name: resume.value.name, updatedAt: stamp })
    }
  } catch (e: any) {
    status.value = 'error'
    errorMsg.value = String(e?.message ?? e)
  }
}

function scheduleSave() {
  if (!ready.value) return
  if (saveTimer) clearTimeout(saveTimer)
  saveTimer = setTimeout(saveNow, 800)
}

watch(
  resume,
  () => {
    touchHistory()
    scheduleSave()
  },
  { deep: true }
)

/* ---------------- 列表与切换 ---------------- */

async function refreshList() {
  list.value = await listResumes()
}

function uniqueFile(file: string): string {
  const taken = new Set(list.value.map((m) => m.file))
  if (!taken.has(file)) return file
  const stem = file.replace(/\.json$/, '')
  let i = 2
  while (taken.has(`${stem}-${i}.json`)) i++
  return `${stem}-${i}.json`
}

async function init(force = false) {
  if (initialized.value && !force) return
  initialized.value = true
  await refreshList()
  if (list.value.length) {
    await select(list.value[0].file)
  } else {
    const r = createEmptyResume('我的简历')
    resume.value = r
    currentFile.value = fileFor(r.name)
    ready.value = true
    resetHistory()
    await saveNow()
  }
  ready.value = true
}

async function select(file: string) {
  if (saveTimer) {
    clearTimeout(saveTimer)
    await saveNow()
  }
  const r = normalizeResume(await loadResume(file))
  resume.value = r
  currentFile.value = file
  resetHistory()
  status.value = 'saved'
  ready.value = true
}

/** 接管一份新的简历对象并落盘 */
async function adopt(base: Resume) {
  base.updatedAt = nowIso()
  resume.value = base
  currentFile.value = uniqueFile(fileFor(base.name))
  resetHistory()
  ready.value = true
  await saveNow()
  await refreshList()
}

async function createNew(fromCurrent = false) {
  await saveNow()
  const base = fromCurrent ? cloneResume(resume.value) : createEmptyResume('未命名简历')
  if (fromCurrent) {
    base.name = `${resume.value.name} 副本`
    base.id = `${base.id}_${Date.now().toString(36)}`
  }
  await adopt(base)
}

async function createFromTemplate(tpl: ResumeTemplate, name = '我的简历') {
  await saveNow()
  await adopt(tpl.build(name))
}

async function rename(newName: string) {
  const name = newName.trim() || '未命名简历'
  const oldFile = currentFile.value
  const newFile = uniqueFile(fileFor(name))
  resume.value.name = name
  currentFile.value = newFile
  await saveNow()
  if (oldFile !== newFile) {
    try {
      await removeResume(oldFile)
    } catch {
      /* ignore */
    }
  }
  await refreshList()
}

async function remove(file: string) {
  await removeResume(file)
  await refreshList()
  if (file === currentFile.value) {
    if (list.value.length) await select(list.value[0].file)
    else await createNew()
  }
}

/* ---------------- 导入导出 ---------------- */

function exportJson() {
  downloadJson(resume.value)
}

async function importJson(raw: any) {
  const r = normalizeResume(raw)
  r.name = r.name || '导入的简历'
  await adopt(r)
}

export function useResumeStore() {
  return {
    list,
    currentFile,
    resume,
    status,
    errorMsg,
    lastSavedAt,
    ready,
    storageMode,
    canUndo,
    canRedo,
    init,
    select,
    createNew,
    createFromTemplate,
    rename,
    remove,
    saveNow,
    undo,
    redo,
    exportJson,
    importJson,
    refreshList
  }
}

export type ResumeStore = ReturnType<typeof useResumeStore>
