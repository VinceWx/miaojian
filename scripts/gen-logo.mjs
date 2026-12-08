/**
 * 由源图生成多尺寸 LOGO 与 favicon.ico
 *   node scripts/gen-logo.mjs <源图路径>
 */
import puppeteer from 'puppeteer-core'
import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const src = process.argv[2] || 'D:/download/downloaded-image.jpeg'
const outDir = path.join(root, 'src/assets/logo')
await fs.mkdir(outDir, { recursive: true })
await fs.mkdir(path.join(root, 'public'), { recursive: true })

const buf = await fs.readFile(src)
const dataUrl = `data:image/jpeg;base64,${buf.toString('base64')}`

const browser = await puppeteer.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
  args: ['--no-sandbox']
})
const page = await browser.newPage()
await page.setContent('<body style="margin:0"><img id="i" /></body>')
await page.evaluate((u) => new Promise((res) => { const i = document.getElementById('i'); i.onload = res; i.src = u }), dataUrl)

const sizes = [16, 32, 48, 64, 128, 180, 256, 512]
const pngs = {}
for (const s of sizes) {
  const b64 = await page.evaluate((size) => {
    const img = document.getElementById('i')
    const c = document.createElement('canvas')
    c.width = size
    c.height = size
    const ctx = c.getContext('2d')
    // 居中裁成正方形
    const side = Math.min(img.naturalWidth, img.naturalHeight)
    const sx = (img.naturalWidth - side) / 2
    const sy = (img.naturalHeight - side) / 2
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(img, sx, sy, side, side, 0, 0, size, size)
    return c.toDataURL('image/png').split(',')[1]
  }, s)
  pngs[s] = Buffer.from(b64, 'base64')
  await fs.writeFile(path.join(outDir, `logo-${s}.png`), pngs[s])
}
await browser.close()

/* ---------- 组装 ICO（PNG 内嵌） ---------- */
const icoSizes = [16, 32, 48]
const header = Buffer.alloc(6)
header.writeUInt16LE(0, 0)
header.writeUInt16LE(1, 2)
header.writeUInt16LE(icoSizes.length, 4)

const entries = []
let offset = 6 + 16 * icoSizes.length
for (const s of icoSizes) {
  const e = Buffer.alloc(16)
  e.writeUInt8(s === 256 ? 0 : s, 0)
  e.writeUInt8(s === 256 ? 0 : s, 1)
  e.writeUInt8(0, 2)
  e.writeUInt8(0, 3)
  e.writeUInt16LE(1, 4)
  e.writeUInt16LE(32, 6)
  e.writeUInt32LE(pngs[s].length, 8)
  e.writeUInt32LE(offset, 12)
  entries.push(e)
  offset += pngs[s].length
}
const ico = Buffer.concat([header, ...entries, ...icoSizes.map((s) => pngs[s])])
await fs.writeFile(path.join(root, 'public/favicon.ico'), ico)

console.log('已生成：', sizes.map((s) => `logo-${s}.png`).join(', '), '+ public/favicon.ico')
