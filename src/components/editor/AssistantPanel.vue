<script setup lang="ts">
import { computed, ref } from 'vue'
import { NButton, NCollapse, NCollapseItem, NInput, useMessage } from 'naive-ui'
import type { Resume } from '../../types/resume'
import { htmlToText, runAiAction, useAiConfig, type AiAction } from '../../utils/ai'
import { uid } from '../../utils/factory'
import { useI18n } from '../../i18n'

const props = defineProps<{ resume: Resume; selectedId: string }>()
const emit = defineEmits<{ (e: 'open-ai-config'): void }>()

const message = useMessage()
const { isConfigured } = useAiConfig()
const { t } = useI18n()

const loading = ref<string | null>(null)
const result = ref('')
const resultTitle = ref('')

const resumeText = computed(() => {
  const parts: string[] = []
  parts.push(props.resume.header.title)
  for (const row of props.resume.header.rows) {
    const t = [row.link?.text, row.text].filter(Boolean).join(' ')
    if (t) parts.push(t)
  }
  for (const sec of props.resume.sections) {
    if (sec.hidden) continue
    parts.push(`## ${sec.title}`)
    const walk = (blocks: any[]) => {
      for (const b of blocks) {
        if (b.type === 'blockTitle') parts.push(htmlToText(b.text))
        else if (b.type === 'paragraph') parts.push(htmlToText(b.text))
        else if (b.type === 'list') {
          const walkItems = (items: any[], depth: number) => {
            for (const it of items) {
              parts.push(`${'  '.repeat(depth)}- ${htmlToText(it.text)}`)
              if (it.children?.length) walkItems(it.children, depth + 1)
            }
          }
          walkItems(b.items, 0)
        }
      }
    }
    for (const child of sec.children) {
      if ((child as any).kind === 'exp') walk((child as any).blocks)
      else walk([child])
    }
  }
  return parts.join('\n')
})

async function run(action: AiAction, title: string, context: string, content: string) {
  if (!isConfigured()) {
    message.warning('还没有配置 AI，请先完成配置')
    emit('open-ai-config')
    return
  }
  loading.value = title
  result.value = ''
  resultTitle.value = title
  try {
    result.value = await runAiAction(action, content, context)
  } catch (e: any) {
    message.error(String(e?.message ?? e))
  } finally {
    loading.value = null
  }
}

const selectedSection = computed(() => props.resume.sections.find((s) => s.id === props.selectedId))

function appendToModule() {
  const sec = selectedSection.value
  if (!sec || !result.value) {
    message.warning('请先在左侧选中一个模块')
    return
  }
  sec.children.push({ id: uid('blk'), type: 'paragraph', text: result.value.replace(/\n/g, '<br>') })
  message.success('已追加到当前模块')
}

function copyResult() {
  navigator.clipboard?.writeText(result.value)
  message.success('已复制')
}

const faqs = [
  { q: '简历会保存到哪里？', a: '保存在你当前浏览器的本地存储里，不会上传服务器。换电脑或清缓存前，请用「下载 → JSON」备份。' },
  { q: '怎么控制在一页或两页？', a: '打开「页面设置」，切换密度档位（紧凑 / 标准 / 宽松），或微调行高与块间距，预览会实时重新分页。' },
  { q: '导出的 PDF 文字能复制吗？', a: '能。PDF 走浏览器原生打印，文字可选中、可搜索、链接可点；图片导出则是 3 倍高清位图。' },
  { q: '为什么预览里有的块被推到下一页？', a: '为了不把列表项从中间切断，放不下的块会整体移到下一页。可在块上打开「禁止跨页 / 从此处分页」手动控制。' },
  { q: '模板换了内容会丢吗？', a: '不会。「更换模板」只套用版式与配色，内容保持不变。' }
]
</script>

<template>
  <div class="assistant">
    <div class="assistant__head">
      <span class="assistant__title">{{ t('as.title') }}</span>
      <button class="assistant__close" title="收起" @click="emit('open-ai-config')" style="display: none" />
    </div>

    <div class="assistant__card">
      <div class="assistant__card-title">{{ t('as.ai') }}</div>
      <div class="assistant__hint">{{ t('as.hint') }}</div>
      <div class="assistant__grid">
        <NButton size="small" secondary :loading="loading === '一键优化简历'" @click="run('optimize', '一键优化简历', '这是一份完整简历', resumeText)">
          一键优化简历
        </NButton>
        <NButton size="small" secondary :loading="loading === 'AI 代写经历'" @click="run('generate', 'AI 代写经历', `目标模块：${selectedSection?.title ?? '经历'}`, resumeText)">
          AI 代写经历
        </NButton>
        <NButton size="small" secondary :loading="loading === '深度诊断简历'" @click="run('polish', '深度诊断简历', '请指出这份简历的问题并给出修改建议', resumeText)">
          深度诊断简历
        </NButton>
        <NButton size="small" secondary @click="message.info('人工优化暂未开放，可先用 AI 诊断 + 手动调整')">
          人工优化
        </NButton>
      </div>

      <div v-if="result" class="assistant__result">
        <div class="assistant__result-title">{{ resultTitle }}</div>
        <NInput :value="result" type="textarea" readonly :autosize="{ minRows: 4, maxRows: 12 }" />
        <div class="assistant__result-actions">
          <NButton size="tiny" quaternary @click="copyResult">复制</NButton>
          <NButton size="tiny" type="primary" secondary @click="appendToModule">追加到当前模块</NButton>
        </div>
      </div>
    </div>

    <div class="assistant__faq">
      <div class="assistant__faq-head">
        <span>{{ t('as.faq') }}</span>
        <span class="assistant__faq-sub">{{ t('as.faqCount', { n: faqs.length }) }}</span>
      </div>
      <NCollapse accordion>
        <NCollapseItem v-for="f in faqs" :key="f.q" :title="f.q" name="f.q">
          <div class="assistant__faq-a">{{ f.a }}</div>
        </NCollapseItem>
      </NCollapse>
    </div>
  </div>
</template>

<style scoped>
.assistant {
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.assistant__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.assistant__title {
  font-size: 14px;
  font-weight: 700;
}

.assistant__card {
  border: 1px solid var(--app-border-2);
  border-radius: 12px;
  padding: 14px;
  background: var(--app-panel-2);
}

.assistant__card-title {
  font-size: 13.5px;
  font-weight: 700;
  margin-bottom: 4px;
}

.assistant__hint {
  font-size: 12px;
  color: var(--app-muted);
  margin-bottom: 12px;
}

.assistant__grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}

.assistant__result {
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px solid var(--app-border-2);
}

.assistant__result-title {
  font-size: 12px;
  color: var(--app-muted);
  margin-bottom: 6px;
}

.assistant__result-actions {
  display: flex;
  justify-content: flex-end;
  gap: 6px;
  margin-top: 8px;
}

.assistant__faq-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 13.5px;
  font-weight: 700;
  margin-bottom: 4px;
}

.assistant__faq-sub {
  font-size: 11.5px;
  font-weight: 400;
  color: var(--app-muted);
}

.assistant__faq-a {
  font-size: 12.5px;
  line-height: 1.7;
  color: var(--app-muted);
}
</style>
