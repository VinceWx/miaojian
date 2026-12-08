/**
 * 编辑器功能验证：自动保存 / 撤销重做 / 多简历管理 / 移动端布局
 *   node scripts/verify-editor.mjs
 * 会临时修改 data/*.json，脚本结束时恢复原状。
 */
import puppeteer from 'puppeteer-core'
import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const dataDir = path.join(root, 'data')
const outDir = path.join(root, '.verify')
await fs.mkdir(outDir, { recursive: true })

const backup = {}
for (const f of await fs.readdir(dataDir)) {
  if (f.endsWith('.json')) backup[f] = await fs.readFile(path.join(dataDir, f), 'utf-8')
}

const browser = await puppeteer.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
  args: ['--no-sandbox']
})
const page = await browser.newPage()
await page.setViewport({ width: 1680, height: 1000 })
const errors = []
page.on('pageerror', (e) => errors.push(e.message))
await page.goto('http://127.0.0.1:5173/#/editor', { waitUntil: 'networkidle0' })
await page.waitForSelector('.preview-page-wrap', { timeout: 20000 })
await new Promise((r) => setTimeout(r, 1200))

const ok = (label, cond) => console.log(`${cond ? '✅' : '❌'} ${label}`)

/* ---------- 整体界面截图 ---------- */
await page.screenshot({ path: path.join(outDir, 'app-desktop.png') })

/* ---------- 自动保存 ---------- */
const titleInput = await page.$('.editor-panel input[placeholder="姓名 / 简历标题"]')
await titleInput.click()
await page.keyboard.down('Control')
await page.keyboard.press('KeyA')
await page.keyboard.up('Control')
await titleInput.type('自动保存测试')
await new Promise((r) => setTimeout(r, 1500))
const saved = JSON.parse(await fs.readFile(path.join(dataDir, 'lofisu.json'), 'utf-8'))
ok('自动保存写回 data/lofisu.json', saved.header.title.includes('自动保存测试'))

/* ---------- 撤销 / 重做 ---------- */
const btns = await page.$$('.app-toolbar button')
const clickByText = async (text) => {
  return await page.evaluate((t) => {
    const bs = Array.from(document.querySelectorAll('.app-toolbar button'))
    const b = bs.find((el) => el.textContent?.trim() === t)
    if (!b) return false
    b.click()
    return true
  }, text)
}
await clickByText('撤销')
await new Promise((r) => setTimeout(r, 400))
const afterUndo = await page.evaluate(
  () => document.querySelector('.r-main-title')?.textContent?.trim() ?? ''
)
ok('撤销恢复标题', !afterUndo.includes('自动保存测试'))
await clickByText('重做')
await new Promise((r) => setTimeout(r, 400))
const afterRedo = await page.evaluate(
  () => document.querySelector('.r-main-title')?.textContent?.trim() ?? ''
)
ok('重做回到修改后的标题', afterRedo.includes('自动保存测试'))

/* ---------- 复制简历 ---------- */
const openManage = async () => {
  await clickByText('管理')
  await new Promise((r) => setTimeout(r, 400))
}
const clickOption = async (text) => {
  return await page.evaluate((t) => {
    const items = Array.from(document.querySelectorAll('.n-dropdown-option-body__label'))
    const el = items.find((x) => x.textContent?.includes(t))
    if (!el) return false
    el.click()
    return true
  }, text)
}

await openManage()
await clickOption('复制当前简历')
await new Promise((r) => setTimeout(r, 1500))
let files = (await fs.readdir(dataDir)).filter((f) => f.endsWith('.json'))
ok('复制生成新文件', files.length === 2)
console.log('   data 目录：', files)

/* ---------- 重命名 ---------- */
await openManage()
await clickOption('重命名')
await new Promise((r) => setTimeout(r, 500))
const modalInput = await page.$('.n-modal input')
if (modalInput) {
  await modalInput.click()
  await page.keyboard.down('Control')
  await page.keyboard.press('KeyA')
  await page.keyboard.up('Control')
  await modalInput.type('我的简历')
  await page.evaluate(() => {
    const bs = Array.from(document.querySelectorAll('.n-modal button'))
    const b = bs.find((x) => x.textContent?.trim() === '确定')
    b?.click()
  })
  await new Promise((r) => setTimeout(r, 1500))
}
files = (await fs.readdir(dataDir)).filter((f) => f.endsWith('.json'))
ok('重命名生成新文件名', files.includes('我的简历.json'))
console.log('   data 目录：', files)

/* ---------- 删除 ---------- */
await openManage()
await clickOption('删除当前简历')
await new Promise((r) => setTimeout(r, 1500))
files = (await fs.readdir(dataDir)).filter((f) => f.endsWith('.json'))
ok('删除后只剩一份', files.length === 1)
console.log('   data 目录：', files)

/* ---------- 移动端布局 ---------- */
await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 })
await new Promise((r) => setTimeout(r, 800))
await page.screenshot({ path: path.join(outDir, 'app-mobile-preview.png') })
const tabs = await page.$$('.mobile-tabs button')
if (tabs.length === 2) {
  await tabs[0].click()
  await new Promise((r) => setTimeout(r, 500))
  await page.screenshot({ path: path.join(outDir, 'app-mobile-edit.png') })
}
ok('移动端页签存在', tabs.length === 2)

ok('无页面报错', errors.length === 0)
if (errors.length) console.log(errors)

await browser.close()

/* ---------- 恢复数据 ---------- */
for (const f of await fs.readdir(dataDir)) {
  if (f.endsWith('.json') && !(f in backup)) await fs.rm(path.join(dataDir, f))
}
for (const [f, content] of Object.entries(backup)) {
  await fs.writeFile(path.join(dataDir, f), content, 'utf-8')
}
console.log('已恢复 data 目录原始内容')
