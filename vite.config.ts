import { defineConfig, type Plugin } from 'vite'
import vue from '@vitejs/plugin-vue'
import { viteSingleFile } from 'vite-plugin-singlefile'
import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const rootDir = path.dirname(fileURLToPath(import.meta.url))
const dataDir = path.resolve(rootDir, 'data')

/**
 * 开发期简历数据读写接口。
 * 单文件打包产物无法写磁盘，运行时自动降级为 localStorage（见 src/utils/storage.ts）。
 *
 *   GET    /__resume/list            -> [{ file, name, updatedAt }]
 *   GET    /__resume/file?file=x.json -> Resume
 *   POST   /__resume/file?file=x.json  body = Resume JSON
 *   DELETE /__resume/file?file=x.json
 */
function resumeDataApi(): Plugin {
  const safeName = (raw: string | null): string | null => {
    if (!raw) return null
    const name = path.basename(raw)
    // 只允许同目录下的 .json 文件；禁止路径分隔符与 Windows 非法字符
    if (!name.toLowerCase().endsWith('.json')) return null
    if (name.startsWith('.')) return null
    if (/[\\/:*?"<>|\u0000-\u001f]/.test(name)) return null
    return name
  }

  const send = (res: any, code: number, body: unknown) => {
    res.statusCode = code
    res.setHeader('Content-Type', 'application/json; charset=utf-8')
    res.end(JSON.stringify(body))
  }

  return {
    name: 'resume-data-api',
    configureServer(server) {
      server.middlewares.use('/__resume', async (req, res) => {
        try {
          const url = new URL(req.url ?? '/', 'http://localhost')
          const route = url.pathname.replace(/^\//, '')

          if (route === 'list' && req.method === 'GET') {
            await fs.mkdir(dataDir, { recursive: true })
            const files = (await fs.readdir(dataDir)).filter((f) => f.endsWith('.json'))
            const list = await Promise.all(
              files.map(async (file) => {
                const raw = await fs.readFile(path.join(dataDir, file), 'utf-8')
                let meta: any = {}
                try {
                  meta = JSON.parse(raw)
                } catch {
                  meta = {}
                }
                return {
                  file,
                  name: meta.name ?? file.replace(/\.json$/, ''),
                  updatedAt: meta.updatedAt ?? ''
                }
              })
            )
            return send(res, 200, list)
          }

          if (route === 'file') {
            const file = safeName(url.searchParams.get('file'))
            if (!file) return send(res, 400, { error: '非法文件名' })
            const target = path.join(dataDir, file)

            if (req.method === 'GET') {
              const raw = await fs.readFile(target, 'utf-8')
              res.statusCode = 200
              res.setHeader('Content-Type', 'application/json; charset=utf-8')
              return res.end(raw)
            }

            if (req.method === 'POST') {
              const chunks: Buffer[] = []
              for await (const chunk of req) chunks.push(chunk as Buffer)
              const body = Buffer.concat(chunks).toString('utf-8')
              JSON.parse(body) // 校验
              await fs.mkdir(dataDir, { recursive: true })
              await fs.writeFile(target, JSON.stringify(JSON.parse(body), null, 2) + '\n', 'utf-8')
              return send(res, 200, { ok: true, file })
            }

            if (req.method === 'DELETE') {
              await fs.rm(target, { force: true })
              return send(res, 200, { ok: true })
            }
          }

          return send(res, 404, { error: 'not found' })
        } catch (err: any) {
          return send(res, 500, { error: String(err?.message ?? err) })
        }
      })
    }
  }
}

export default defineConfig({
  base: './',
  plugins: [vue(), resumeDataApi(), viteSingleFile({ removeViteModuleLoader: true })],
  build: {
    target: 'es2020',
    cssCodeSplit: false,
    assetsInlineLimit: 100_000_000,
    chunkSizeWarningLimit: 4000
  },
  server: {
    port: 5173,
    host: '127.0.0.1',
    watch: {
      // data/ 下的简历 JSON 由本项目的中间件写入；若被 Vite 监听，
      // 每次自动保存都会触发整页热重载，编辑器状态与撤销栈会被清空。
      ignored: ['**/node_modules/**', '**/.git/**', '**/data/**', '**/.verify/**']
    }
  }
})
