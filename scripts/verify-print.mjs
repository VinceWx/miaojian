/**
 * 打印版式与长图导出验证
 *   node scripts/verify-print.mjs
 */
import puppeteer from 'puppeteer-core'
import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const outDir = path.join(root, '.verify')
await fs.mkdir(outDir, { recursive: true })

const browser = await puppeteer.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
  args: ['--no-sandbox']
})
const page = await browser.newPage()
await page.setViewport({ width: 1400, height: 1000 })
await page.goto(process.env.VERIFY_URL || 'http://127.0.0.1:5173/#/editor', { waitUntil: 'networkidle0' })
await page.waitForSelector('.export-page', { timeout: 20000 })
await new Promise((r) => setTimeout(r, 1000))

/* ---------- 打印媒体下的页面尺寸与内容 ---------- */
await page.emulateMediaType('print')
await new Promise((r) => setTimeout(r, 500))
const printInfo = await page.evaluate(() => {
  const el = document.querySelector('.export-page')
  const r = el.getBoundingClientRect()
  const inner = el.querySelector('.r-page')
  const ir = inner.getBoundingClientRect()
  return {
    pageBox: { w: +r.width.toFixed(2), h: +r.height.toFixed(2) },
    innerBox: { w: +ir.width.toFixed(2), h: +ir.height.toFixed(2) },
    innerTransform: getComputedStyle(inner).transform,
    mm: { w: +(r.width / 3.7795).toFixed(2), h: +(r.height / 3.7795).toFixed(2) }
  }
})
console.log('打印版式：', JSON.stringify(printInfo, null, 2))

const firstPage = await page.$('.export-page')
await firstPage.screenshot({ path: path.join(outDir, 'print-p1.png') })
await page.emulateMediaType('screen')

/* ---------- 长图导出 ---------- */
const downloadDir = path.join(outDir, 'downloads-long')
await fs.mkdir(downloadDir, { recursive: true })
const client = await page.createCDPSession()
await client.send('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: downloadDir })

const buttons = await page.$$('.app-toolbar button')
for (const b of buttons) {
  const t = await b.evaluate((el) => el.textContent?.trim())
  if (t === '导出图片') {
    await b.click()
    break
  }
}
await new Promise((r) => setTimeout(r, 500))
const opt = await page.evaluateHandle(() => {
  const items = Array.from(document.querySelectorAll('.n-dropdown-option-body__label'))
  return items.find((el) => el.textContent?.includes('长图')) ?? null
})
const optEl = opt.asElement()
if (optEl) await optEl.click()

await new Promise((r) => setTimeout(r, 15000))
const files = await fs.readdir(downloadDir)
console.log('长图导出：', files)
for (const f of files) {
  const st = await fs.stat(path.join(downloadDir, f))
  console.log(`  ${f} -> ${(st.size / 1024 / 1024).toFixed(2)} MB`)
}

await browser.close()
