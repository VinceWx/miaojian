import html2canvas from 'html2canvas'

/**
 * 导出工具
 *
 * 全程只读：只对离屏渲染出来的页面节点做截图，不修改任何简历数据，
 * 也不写入任何持久化存储。
 */

export const EXPORT_SCALE = 3

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 2000)
}

function canvasToBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('生成图片失败'))), 'image/png')
  })
}

function safeName(name: string): string {
  return (name || 'resume').trim().replace(/[\\/:*?"<>|]+/g, '-')
}

function today(): string {
  const d = new Date()
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}`
}

/** 逐页导出高清 PNG */
export async function exportPagesPng(root: HTMLElement, name: string, scale = EXPORT_SCALE) {
  const pages = Array.from(root.querySelectorAll<HTMLElement>('.export-page'))
  if (!pages.length) throw new Error('没有可导出的页面')

  for (let i = 0; i < pages.length; i++) {
    const canvas = await html2canvas(pages[i], {
      scale,
      backgroundColor: '#ffffff',
      useCORS: true,
      logging: false,
      windowWidth: pages[i].scrollWidth,
      windowHeight: pages[i].scrollHeight
    })
    const blob = await canvasToBlob(canvas)
    triggerDownload(blob, `${safeName(name)}_${today()}_p${i + 1}.png`)
  }
}

/** 所有页拼成一张长图 */
export async function exportLongPng(root: HTMLElement, name: string, scale = EXPORT_SCALE) {
  const canvas = await html2canvas(root, {
    scale,
    backgroundColor: '#ffffff',
    useCORS: true,
    logging: false,
    windowWidth: root.scrollWidth,
    windowHeight: root.scrollHeight
  })
  const blob = await canvasToBlob(canvas)
  triggerDownload(blob, `${safeName(name)}_${today()}_长图.png`)
}

/** 导出 PDF：走浏览器原生打印（矢量、文字可选中、链接可点） */
export function exportPdf() {
  window.print()
}

export function pdfFileName(name: string): string {
  return `${safeName(name)}_${today()}.pdf`
}
