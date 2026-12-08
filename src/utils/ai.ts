import { ref, watch } from 'vue'

export interface AiConfig {
  baseUrl: string
  apiKey: string
  model: string
  temperature: number
}

export type AiAction = 'generate' | 'optimize' | 'polish' | 'refine'

export type AiPrompts = Record<AiAction, string>

const CFG_KEY = 'jianli:ai:config'
const PROMPT_KEY = 'jianli:ai:prompts'

export const AI_ACTION_LABEL: Record<AiAction, string> = {
  generate: 'AI 生成',
  optimize: 'AI 优化',
  polish: 'AI 润色',
  refine: '精炼内容'
}

export const DEFAULT_PROMPTS: AiPrompts = {
  generate:
    '你是资深简历顾问。请根据我给出的岗位方向与要点，生成一段可直接放进简历的项目经历描述。要求：使用「背景 / 我的职责 / 成果与指标」结构，成果尽量量化，只输出正文，不要标题与解释。',
  optimize:
    '你是资深简历顾问。请优化下面这段简历内容：突出我的个人贡献、把动作与结果写清楚、尽量补充可量化的指标。保持原有信息不虚构，只输出优化后的正文。',
  polish:
    '你是资深简历顾问。请润色下面这段简历内容：语言更专业、简洁、书面化，去掉口水话，保持信息不变，只输出润色后的正文。',
  refine:
    '你是资深简历顾问。请把下面这段简历内容精炼到更短的篇幅：删除重复与次要信息，保留关键动作与量化结果，只输出精炼后的正文。'
}

function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    if (raw) return { ...fallback, ...(JSON.parse(raw) as object) } as T
  } catch {
    /* ignore */
  }
  return fallback
}

const config = ref<AiConfig>(
  load<AiConfig>(CFG_KEY, {
    baseUrl: 'https://api.openai.com/v1',
    apiKey: '',
    model: 'gpt-4o-mini',
    temperature: 0.6
  })
)

const prompts = ref<AiPrompts>(load<AiPrompts>(PROMPT_KEY, { ...DEFAULT_PROMPTS }))

watch(config, (v) => localStorage.setItem(CFG_KEY, JSON.stringify(v)), { deep: true })
watch(prompts, (v) => localStorage.setItem(PROMPT_KEY, JSON.stringify(v)), { deep: true })

export function useAiConfig() {
  return {
    config,
    prompts,
    resetPrompts() {
      prompts.value = { ...DEFAULT_PROMPTS }
    },
    isConfigured: () => !!config.value.apiKey && !!config.value.baseUrl && !!config.value.model
  }
}

/** 去掉 HTML 标签，得到纯文本 */
export function htmlToText(html: string): string {
  const div = document.createElement('div')
  div.innerHTML = html
  return (div.textContent ?? '').replace(/\u00a0/g, ' ').trim()
}

/** 纯文本转成简历可用的简单 HTML（保留换行） */
export function textToHtml(text: string): string {
  const esc = text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
  return esc
    .split(/\n{2,}/)
    .map((p) => `<p>${p.replace(/\n/g, '<br>')}</p>`)
    .join('')
}

function normalizeBase(url: string): string {
  return url.trim().replace(/\/+$/, '')
}

/** 调用 OpenAI 兼容的 chat completions 接口 */
export async function chatCompletion(
  cfg: AiConfig,
  messages: { role: 'system' | 'user'; content: string }[],
  signal?: AbortSignal
): Promise<string> {
  const base = normalizeBase(cfg.baseUrl)
  const res = await fetch(`${base}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${cfg.apiKey}`
    },
    body: JSON.stringify({
      model: cfg.model,
      temperature: cfg.temperature,
      messages,
      stream: false
    }),
    signal
  })

  if (!res.ok) {
    const text = await res.text().catch(() => '')
    throw new Error(`HTTP ${res.status}：${text.slice(0, 200) || res.statusText}`)
  }

  const data = await res.json()
  const content = data?.choices?.[0]?.message?.content
  if (typeof content !== 'string') throw new Error('返回格式不符合 OpenAI 兼容协议')
  return content.trim()
}

/** 测试连接 */
export async function testConnection(cfg: AiConfig): Promise<string> {
  const reply = await chatCompletion(cfg, [
    { role: 'system', content: '你是一个连接测试助手。' },
    { role: 'user', content: '请只回复「连接成功」四个字。' }
  ])
  return reply
}

/** 对一段内容执行 AI 动作 */
export async function runAiAction(action: AiAction, content: string, context = ''): Promise<string> {
  const { config: cfgRef, prompts: psRef } = useAiConfig()
  const cfg = cfgRef.value
  const ps = psRef.value
  if (!cfg.apiKey) throw new Error('请先在「AI 配置」页填写 API Key')
  const user = context ? `上下文：${context}\n\n内容：\n${content}` : `内容：\n${content}`
  return chatCompletion(cfg, [
    { role: 'system', content: ps[action] },
    { role: 'user', content: user }
  ])
}
