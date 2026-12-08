/**
 * 渲染与导出验证脚本（开发自检用，不参与构建）
 *   node scripts/verify.mjs
 */
import puppeteer from 'puppeteer-core'
import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const outDir = path.join(root, '.verify')
await fs.mkdir(outDir, { recursive: true })

const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe'
const URL = process.env.VERIFY_URL || 'http://127.0.0.1:5173/#/editor'

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: true,
  args: ['--no-sandbox', '--font-render-hinting=none']
})

const page = await browser.newPage()
await page.setViewport({ width: 1600, height: 1000, deviceScaleFactor: 1 })
const logs = []
page.on('console', (m) => logs.push(`[${m.type()}] ${m.text()}`))
page.on('pageerror', (e) => logs.push(`[pageerror] ${e.message}`))

await page.goto(URL, { waitUntil: 'networkidle0' })
await page.waitForSelector('.preview-page-wrap', { timeout: 20000 })
await new Promise((r) => setTimeout(r, 1200))

/* ---------- 1. 分页信息 ---------- */
const info = await page.evaluate(() => {
  const wraps = Array.from(document.querySelectorAll('.preview-page-wrap'))
  const badges = wraps.map((w) => w.querySelector('.preview-page-badge')?.textContent?.trim() ?? '')
  const bodyTops = wraps.map((w) => {
    const body = w.querySelector('.r-page__body')
    return body ? { top: body.style.top, height: body.style.height } : null
  })
  const overflow = document.body.innerText.includes('无法完整排入')
  return { pageCount: wraps.length, badges, bodyTops, overflow }
})
console.log('分页：', JSON.stringify(info, null, 2))

/* ---------- 2. 逐页截图 ---------- */
const wraps = await page.$$('.preview-page-wrap')
for (let i = 0; i < wraps.length; i++) {
  await wraps[i].screenshot({ path: path.join(outDir, `preview-p${i + 1}.png`) })
}
console.log(`已截取 ${wraps.length} 页预览图`)

/* ---------- 3. 整页长图（预览区） ---------- */
const scaler = await page.$('.preview-scaler')
if (scaler) await scaler.screenshot({ path: path.join(outDir, 'preview-all.png') })

/* ---------- 4. 打印导出 PDF ---------- */
await page.pdf({
  path: path.join(outDir, 'export.pdf'),
  preferCSSPageSize: true,
  printBackground: true
})
const pdfStat = await fs.stat(path.join(outDir, 'export.pdf'))
console.log('PDF 大小：', pdfStat.size)

/* ---------- 5. 图片导出（走真实 UI 流程） ---------- */
const downloadDir = path.join(outDir, 'downloads')
await fs.mkdir(downloadDir, { recursive: true })
const client = await page.createCDPSession()
await client.send('Browser.setDownloadBehavior', {
  behavior: 'allow',
  downloadPath: downloadDir,
  eventsEnabled: true
})

// 打开"导出图片"下拉并选择"逐页导出高清 PNG"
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
  return items.find((el) => el.textContent?.includes('逐页导出')) ?? null
})
const optEl = opt.asElement()
if (optEl) {
  await optEl.click()
} else {
  console.log('未找到下拉项，尝试直接调用')
}

await new Promise((r) => setTimeout(r, 8000))
const files = await fs.readdir(downloadDir)
console.log('下载目录文件：', files)
for (const f of files) {
  const st = await fs.stat(path.join(downloadDir, f))
  console.log(`  ${f} -> ${(st.size / 1024).toFixed(0)} KB`)
}

/* ---------- 6. 数据未被导出影响 ---------- */
const dataCheck = await page.evaluate(async () => {
  const res = await fetch('/__resume/list')
  return await res.json()
})
console.log('导出后简历列表：', JSON.stringify(dataCheck))

if (logs.length) console.log('控制台：\n' + logs.slice(0, 40).join('\n'))

await browser.close()
