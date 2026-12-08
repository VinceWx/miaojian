/**
 * 生成 3D 工牌用的贴图资源：
 *   src/assets/lanyard/card-front.png  卡面（头像 + 姓名 + 条码）
 *   src/assets/lanyard/card-back.png   卡背
 *   src/assets/lanyard/band.png        挂绳贴图
 *
 *   node scripts/gen-lanyard-assets.mjs
 */
import puppeteer from 'puppeteer-core'
import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const outDir = path.join(root, 'src/assets/lanyard')
await fs.mkdir(outDir, { recursive: true })

const dataUrl = async (p, mime) =>
  `data:${mime};base64,${(await fs.readFile(path.join(root, p))).toString('base64')}`

const avatar = await dataUrl('src/assets/avatar/avatar-512.jpg', 'image/jpeg')
const logo = await dataUrl('src/assets/logo/logo-256.png', 'image/png')

const browser = await puppeteer.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
  args: ['--no-sandbox']
})
const page = await browser.newPage()
await page.setContent(
  `<body style="margin:0">
    <img id="avatar" src="${avatar}" />
    <img id="logo" src="${logo}" />
  </body>`
)
await page.evaluate(
  () =>
    Promise.all(
      ['avatar', 'logo'].map(
        (id) =>
          new Promise((res) => {
            const el = document.getElementById(id)
            if (el.complete) res()
            else el.onload = res
          })
      )
    )
)

const shot = async (name, w, h, draw) => {
  const b64 = await page.evaluate(
    (w, h, drawSrc) => {
      const c = document.createElement('canvas')
      c.width = w
      c.height = h
      const ctx = c.getContext('2d')
      const avatarImg = document.getElementById('avatar')
      const logoImg = document.getElementById('logo')
      // eslint-disable-next-line no-new-func
      new Function('ctx', 'w', 'h', 'avatarImg', 'logoImg', drawSrc)(ctx, w, h, avatarImg, logoImg)
      return c.toDataURL('image/png').split(',')[1]
    },
    w,
    h,
    draw
  )
  await fs.writeFile(path.join(outDir, name), Buffer.from(b64, 'base64'))
}

const FONT = '"PingFang SC","Microsoft YaHei","Helvetica Neue",Arial,sans-serif'

/* ---------------- 卡面 ---------------- */
await shot(
  'card-front.png',
  1024,
  1440,
  `
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, w, h);

  // 顶部品牌
  ctx.drawImage(logoImg, 84, 150, 60, 60);
  ctx.fillStyle = '#111111';
  ctx.font = '600 40px ${FONT}';
  ctx.textBaseline = 'middle';
  ctx.fillText('喵简', 162, 181);
  ctx.fillStyle = '#8b93a0';
  ctx.font = '500 26px ${FONT}';
  ctx.textAlign = 'right';
  ctx.fillText('STAFF PASS', w - 84, 181);
  ctx.textAlign = 'left';

  // 头像
  const r = 190;
  const cx = w / 2;
  const cy = 560;
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.closePath();
  ctx.clip();
  ctx.drawImage(avatarImg, cx - r, cy - r, r * 2, r * 2);
  ctx.restore();
  ctx.lineWidth = 8;
  ctx.strokeStyle = '#f0407b';
  ctx.beginPath();
  ctx.arc(cx, cy, r + 14, 0, Math.PI * 2);
  ctx.stroke();

  // 姓名
  ctx.fillStyle = '#0b0d10';
  ctx.textAlign = 'center';
  ctx.font = '800 108px ${FONT}';
  ctx.fillText('Vince', cx, 900);
  ctx.fillStyle = '#6b7280';
  ctx.font = '500 40px ${FONT}';
  ctx.fillText('独立开发者 · 喵简作者', cx, 986);

  // 分隔线
  ctx.fillStyle = '#e5e7eb';
  ctx.fillRect(84, 1070, w - 168, 3);

  // 条码
  let x = 84;
  let seed = 7;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  while (x < w - 84) {
    const bw = Math.max(3, Math.round(rnd() * 9));
    if (rnd() > 0.36) { ctx.fillStyle = '#111111'; ctx.fillRect(x, 1130, bw, 130); }
    x += bw + 4;
  }
  ctx.fillStyle = '#9aa0a6';
  ctx.font = '500 26px ${FONT}';
  ctx.textAlign = 'left';
  ctx.fillText('NO. 0001', 84, 1300);
  ctx.textAlign = 'right';
  ctx.fillText('miaojian.app', w - 84, 1300);
`
)

/* ---------------- 卡背 ---------------- */
await shot(
  'card-back.png',
  1024,
  1440,
  `
  ctx.fillStyle = '#f4f5f7';
  ctx.fillRect(0, 0, w, h);
  ctx.save();
  ctx.globalAlpha = 0.08;
  ctx.drawImage(logoImg, w / 2 - 260, h / 2 - 260, 520, 520);
  ctx.restore();
  ctx.fillStyle = '#111111';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '700 54px ${FONT}';
  ctx.fillText('喵简', w / 2, h - 190);
  ctx.fillStyle = '#9aa0a6';
  ctx.font = '500 28px ${FONT}';
  ctx.fillText('把经历写成让人记住的简历', w / 2, h - 130);
`
)

/* ---------------- 挂绳 ---------------- */
await shot(
  'band.png',
  1024,
  192,
  `
  ctx.fillStyle = '#111111';
  ctx.fillRect(0, 0, w, h);
  // 细密织纹
  ctx.fillStyle = 'rgba(255,255,255,0.045)';
  for (let y = 0; y < h; y += 6) ctx.fillRect(0, y, w, 2);
  // 两侧缝线
  ctx.fillStyle = 'rgba(255,255,255,0.28)';
  for (let x = 0; x < w; x += 16) { ctx.fillRect(x, 14, 8, 3); ctx.fillRect(x, h - 17, 8, 3); }
  // 品牌重复
  for (let i = 0; i < 2; i++) {
    const x0 = i * (w / 2);
    ctx.drawImage(logoImg, x0 + 90, h / 2 - 44, 88, 88);
    ctx.fillStyle = '#ffffff';
    ctx.textBaseline = 'middle';
    ctx.font = '700 64px ${FONT}';
    ctx.fillText('喵简', x0 + 200, h / 2 + 2);
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.font = '500 30px ${FONT}';
    ctx.fillText('MIAOJIAN', x0 + 356, h / 2 + 6);
  }
`
)

await browser.close()
console.log('已生成：card-front.png / card-back.png / band.png →', outDir)
