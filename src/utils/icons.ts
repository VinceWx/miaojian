import type { IconRef } from '../types/resume'
import { ASSET_ICON_MAP } from './iconAssets'

export interface IconDef {
  key: string
  label: string
  viewBox: string
  path: string
}

/** 内置图标库（全部为内联 SVG，离线可用） */
export const ICONS: IconDef[] = [
  {
    key: 'github',
    label: 'GitHub',
    viewBox: '0 0 16 16',
    path: 'M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z'
  },
  {
    key: 'school',
    label: '学校',
    viewBox: '0 0 24 24',
    path: 'M12 3L1 9l4 2.18v6L12 21l7-3.82v-6l2-1.09V17h2V9L12 3zm6.82 6L12 12.72 5.18 9 12 5.28 18.82 9zM17 15.99l-5 2.73-5-2.73v-3.72l5 2.73 5-2.73v3.72z'
  },
  {
    key: 'douyin',
    label: '抖音',
    viewBox: '0 0 24 24',
    path: 'M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z'
  },
  {
    key: 'bilibili',
    label: '哔哩哔哩',
    viewBox: '0 0 24 24',
    path: 'M17.813 4.653h.854c1.51.054 2.769.578 3.773 1.574 1.004.995 1.524 2.249 1.56 3.76v7.36c-.036 1.51-.556 2.769-1.56 3.773s-2.262 1.524-3.773 1.56H5.333c-1.51-.036-2.769-.556-3.773-1.56S.036 18.858 0 17.347v-7.36c.036-1.511.556-2.765 1.56-3.76 1.004-.996 2.262-1.52 3.773-1.574h.774l-1.174-1.12a1.234 1.234 0 0 1-.373-.906c0-.356.124-.658.373-.907l.027-.027c.267-.249.573-.373.92-.373.347 0 .653.124.92.373L9.653 4.44c.071.071.134.142.187.213h4.267a.836.836 0 0 1 .16-.213l2.853-2.747c.267-.249.573-.373.92-.373.347 0 .662.151.929.4.267.249.391.551.391.907 0 .355-.124.657-.373.906zM5.333 7.24c-.746.018-1.373.276-1.88.773-.506.498-.769 1.13-.786 1.894v7.52c.017.764.28 1.395.786 1.893.507.498 1.134.756 1.88.773h13.334c.746-.017 1.373-.275 1.88-.773.506-.498.769-1.129.786-1.893v-7.52c-.017-.765-.28-1.396-.786-1.894-.507-.497-1.134-.755-1.88-.773zM8 11.107c.373 0 .684.124.933.373.25.249.383.569.4.96v1.173c-.017.391-.15.711-.4.96-.249.25-.56.374-.933.374s-.684-.125-.933-.374c-.25-.249-.383-.569-.4-.96V12.44c0-.373.129-.689.386-.947.258-.257.574-.386.947-.386zm8 0c.373 0 .684.124.933.373.25.249.383.569.4.96v1.173c-.017.391-.15.711-.4.96-.249.25-.56.374-.933.374s-.684-.125-.933-.374c-.25-.249-.383-.569-.4-.96V12.44c0-.373.129-.689.386-.947.258-.257.574-.386.947-.386Z'
  },
  {
    key: 'bytedance',
    label: '字节跳动',
    viewBox: '0 0 24 24',
    path: 'M4 4h4v16H4V4zm6 5h4v6h-4V9zm6-5h4v16h-4V4z'
  },
  {
    key: 'email',
    label: '邮箱',
    viewBox: '0 0 24 24',
    path: 'M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4-8 5-8-5V6l8 5 8-5v2z'
  },
  {
    key: 'phone',
    label: '电话',
    viewBox: '0 0 24 24',
    path: 'M6.62 10.79a15.05 15.05 0 0 0 6.59 6.59l2.2-2.2a1 1 0 0 1 1.01-.24c1.12.37 2.33.57 3.58.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1C10.61 21 3 13.39 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.46.57 3.58a1 1 0 0 1-.25 1.01l-2.2 2.2z'
  },
  {
    key: 'wechat',
    label: '微信',
    viewBox: '0 0 24 24',
    path: 'M12 3C6.48 3 2 6.69 2 11.25c0 2.6 1.44 4.93 3.69 6.5L4.8 21l3.62-1.81c1.16.36 2.4.56 3.58.56 5.52 0 10-3.69 10-8.25S17.52 3 12 3zM8.5 9.5a1 1 0 1 1 0-2 1 1 0 0 1 0 2zm7 0a1 1 0 1 1 0-2 1 1 0 0 1 0 2z'
  },
  {
    key: 'location',
    label: '城市',
    viewBox: '0 0 24 24',
    path: 'M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z'
  },
  {
    key: 'link',
    label: '链接',
    viewBox: '0 0 24 24',
    path: 'M3.9 12a5 5 0 0 1 5-5h4V5H8.9a7 7 0 0 0 0 14h4v-2h-4a5 5 0 0 1-5-5zm6.2 1h4v-2h-4v2zm5-6h-4v2h4a5 5 0 0 1 0 10h-4v2h4a7 7 0 0 0 0-14z'
  },
  {
    key: 'globe',
    label: '网站',
    viewBox: '0 0 24 24',
    path: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm6.92 6h-2.95a15.6 15.6 0 0 0-1.38-3.56A8.03 8.03 0 0 1 18.92 8zM12 4.04c.83 1.2 1.48 2.53 1.91 3.96h-3.82c.43-1.43 1.08-2.76 1.91-3.96zM4.26 14a7.9 7.9 0 0 1 0-4h3.38a16.5 16.5 0 0 0 0 4H4.26zm.82 2h2.95c.32 1.25.78 2.45 1.38 3.56A8.03 8.03 0 0 1 5.08 16zm2.95-8H5.08a8.03 8.03 0 0 1 4.33-3.56A15.6 15.6 0 0 0 8.03 8zM12 19.96c-.83-1.2-1.48-2.53-1.91-3.96h3.82c-.43 1.43-1.08 2.76-1.91 3.96zM14.34 14H9.66a14.7 14.7 0 0 1 0-4h4.68a14.7 14.7 0 0 1 0 4zm.25 5.56c.6-1.11 1.06-2.31 1.38-3.56h2.95a8.03 8.03 0 0 1-4.33 3.56zM16.36 14a16.5 16.5 0 0 0 0-4h3.38a7.9 7.9 0 0 1 0 4h-3.38z'
  },
  {
    key: 'code',
    label: '代码',
    viewBox: '0 0 24 24',
    path: 'M9.4 16.6 4.8 12l4.6-4.6L8 6l-6 6 6 6 1.4-1.4zm5.2 0 4.6-4.6-4.6-4.6L16 6l6 6-6 6-1.4-1.4z'
  },
  {
    key: 'doc',
    label: '文档',
    viewBox: '0 0 24 24',
    path: 'M6 2h8l6 6v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zm7 1.5V8h4.5L13 3.5z'
  },
  {
    key: 'star',
    label: '星标',
    viewBox: '0 0 16 16',
    path: 'M8 .25a.75.75 0 01.673.418l1.882 3.815 4.21.612a.75.75 0 01.416 1.279l-3.046 2.97.719 4.192a.75.75 0 01-1.088.791L8 12.347l-3.766 1.98a.75.75 0 01-1.088-.79l.72-4.194L.818 6.374a.75.75 0 01.416-1.28l4.21-.611L7.327.668A.75.75 0 018 .25z'
  },
  {
    key: 'user',
    label: '个人',
    viewBox: '0 0 24 24',
    path: 'M12 12a5 5 0 1 0 0-10 5 5 0 0 0 0 10zm0 2c-4.42 0-8 2.24-8 5v3h16v-3c0-2.76-3.58-5-8-5z'
  },
  {
    key: 'briefcase',
    label: '工作',
    viewBox: '0 0 24 24',
    path: 'M20 6h-4V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2H4a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2zm-6-2v2h-4V4h4z'
  },
  {
    key: 'award',
    label: '奖项',
    viewBox: '0 0 24 24',
    path: 'M12 2l2.9 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l7.1-1.01L12 2z'
  },
  {
    key: 'book',
    label: '教育',
    viewBox: '0 0 24 24',
    path: 'M18 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2zM6 4h5v7l-2.5-1.5L6 11V4z'
  },
  {
    key: 'calendar',
    label: '时间',
    viewBox: '0 0 24 24',
    path: 'M19 4h-1V2h-2v2H8V2H6v2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2zm0 16H5V10h14v10z'
  },
  {
    key: 'tag',
    label: '标签',
    viewBox: '0 0 24 24',
    path: 'M21.41 11.58l-9-9A2 2 0 0 0 11 2H4a2 2 0 0 0-2 2v7c0 .55.22 1.05.59 1.42l9 9c.78.78 2.05.78 2.83 0l7-7c.78-.78.78-2.05 0-2.83zM6.5 8A1.5 1.5 0 1 1 8 6.5 1.5 1.5 0 0 1 6.5 8z'
  },
  {
    key: 'none',
    label: '无图标',
    viewBox: '0 0 24 24',
    path: ''
  }
]

export const ICON_MAP = new Map(ICONS.map((i) => [i.key, i]))

/** 常用品牌配色（彩色标签用） */
export const BRAND_PRESETS = [
  { key: 'douyin', label: '抖音红', color: '#ff2c55', icon: 'douyin' },
  { key: 'bilibili', label: 'B站蓝', color: '#00a1d6', icon: 'bilibili' },
  { key: 'bytedance', label: '字节蓝', color: '#325ab4', icon: 'bytedance' },
  { key: 'github', label: 'GitHub 黑', color: '#24292e', icon: 'github' },
  { key: 'accent', label: '主题蓝', color: '#2f5597', icon: 'none' },
  { key: 'green', label: '墨绿', color: '#1f6f5c', icon: 'none' },
  { key: 'orange', label: '橙', color: '#e8590c', icon: 'none' },
  { key: 'purple', label: '紫', color: '#7048e8', icon: 'none' }
]

/** 解析图标：内置 key / 资源库 key（asset:general/xxx）/ 自定义 SVG（做轻度净化） */
export function resolveIcon(ref: IconRef | undefined | null): { viewBox: string; path: string; html?: string } | null {
  if (!ref) return null
  if (ref.key === 'custom' && ref.svg) {
    const cleaned = sanitizeSvg(ref.svg)
    if (cleaned) return { viewBox: cleaned.viewBox, path: '', html: cleaned.html }
    return null
  }
  if (ref.key.startsWith('asset:')) {
    const asset = ASSET_ICON_MAP.get(ref.key)
    if (!asset) return null
    const cleaned = sanitizeSvg(asset.svg)
    if (cleaned) return { viewBox: cleaned.viewBox, path: '', html: cleaned.html }
    return null
  }
  const def = ICON_MAP.get(ref.key)
  if (!def || !def.path) return null
  return { viewBox: def.viewBox, path: def.path }
}

/** 净化自定义 SVG：只保留 svg 根节点，移除脚本与事件属性 */
export function sanitizeSvg(raw: string): { viewBox: string; html: string } | null {
  try {
    const doc = new DOMParser().parseFromString(raw.trim(), 'image/svg+xml')
    const svg = doc.querySelector('svg')
    if (!svg) return null
    doc.querySelectorAll('script, foreignObject, iframe, object, embed').forEach((n) => n.remove())
    doc.querySelectorAll('*').forEach((el) => {
      for (const attr of Array.from(el.attributes)) {
        const name = attr.name.toLowerCase()
        if (name.startsWith('on') || name === 'href' && attr.value.trim().toLowerCase().startsWith('javascript:')) {
          el.removeAttribute(attr.name)
        }
      }
    })
    const viewBox = svg.getAttribute('viewBox') ?? '0 0 24 24'
    return { viewBox, html: svg.innerHTML }
  } catch {
    return null
  }
}
