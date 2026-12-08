import type { Resume, ResumeMeta } from '../types/resume'

/**
 * 存储双模
 *
 * - 开发模式（npm run dev）：通过 /__resume 接口读写项目里的 data/*.json
 * - 单文件产物：构建时把 data/*.json 内嵌为初始种子，之后改动存 localStorage
 *
 * 两种模式对外接口完全一致，调用方无需关心。
 */

const LS_KEY = 'jianli:resumes:v1'

const isDev = import.meta.env.DEV

/** 构建期内嵌的种子数据（data/*.json） */
const seeds = import.meta.glob('/data/*.json', { eager: true }) as Record<string, { default: Resume }>

export const storageMode: 'file' | 'local' = isDev ? 'file' : 'local'

/** 把简历名转成安全的文件名 */
export function fileFor(name: string): string {
  const slug = (name || 'resume')
    .trim()
    .replace(/[\\/:*?"<>|]+/g, '-')
    .replace(/\s+/g, '-')
    .slice(0, 60)
  return `${slug || 'resume'}.json`
}

/* ------------------------------ 本地模式 ------------------------------ */

function readLocal(): Record<string, Resume> {
  try {
    const raw = localStorage.getItem(LS_KEY)
    if (raw) return JSON.parse(raw) as Record<string, Resume>
  } catch {
    /* ignore */
  }
  // 首次运行：用内嵌种子初始化
  const init: Record<string, Resume> = {}
  for (const [path, mod] of Object.entries(seeds)) {
    const file = path.split('/').pop()!
    init[file] = mod.default
  }
  writeLocal(init)
  return init
}

function writeLocal(map: Record<string, Resume>) {
  localStorage.setItem(LS_KEY, JSON.stringify(map))
}

/* ------------------------------ 统一接口 ------------------------------ */

export async function listResumes(): Promise<ResumeMeta[]> {
  if (storageMode === 'file') {
    const res = await fetch('/__resume/list')
    if (!res.ok) throw new Error('读取简历列表失败')
    const list = (await res.json()) as ResumeMeta[]
    return list.sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''))
  }
  const map = readLocal()
  return Object.entries(map)
    .map(([file, r]) => ({ file, name: r.name ?? file.replace(/\.json$/, ''), updatedAt: r.updatedAt ?? '' }))
    .sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''))
}

export async function loadResume(file: string): Promise<Resume> {
  if (storageMode === 'file') {
    const res = await fetch(`/__resume/file?file=${encodeURIComponent(file)}`)
    if (!res.ok) throw new Error(`读取 ${file} 失败`)
    return (await res.json()) as Resume
  }
  const map = readLocal()
  const r = map[file]
  if (!r) throw new Error(`找不到 ${file}`)
  return r
}

export async function saveResume(file: string, resume: Resume): Promise<void> {
  if (storageMode === 'file') {
    const res = await fetch(`/__resume/file?file=${encodeURIComponent(file)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(resume)
    })
    if (!res.ok) {
      const body = await res.json().catch(() => ({}))
      throw new Error(body?.error ?? '保存失败')
    }
    return
  }
  const map = readLocal()
  map[file] = resume
  writeLocal(map)
}

export async function removeResume(file: string): Promise<void> {
  if (storageMode === 'file') {
    const res = await fetch(`/__resume/file?file=${encodeURIComponent(file)}`, { method: 'DELETE' })
    if (!res.ok) throw new Error('删除失败')
    return
  }
  const map = readLocal()
  delete map[file]
  writeLocal(map)
}

/* ------------------------------ JSON 导入导出 ------------------------------ */

export function downloadJson(resume: Resume) {
  const blob = new Blob([JSON.stringify(resume, null, 2)], { type: 'application/json;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = fileFor(resume.name)
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export async function readJsonFile(file: File): Promise<Resume> {
  const text = await file.text()
  return JSON.parse(text) as Resume
}
