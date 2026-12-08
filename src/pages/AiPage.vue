<script setup lang="ts">
import { ref } from 'vue'
import { NButton, NInput, NInputNumber, NSpace, NCard, NAlert, useMessage } from 'naive-ui'
import {
  AI_ACTION_LABEL,
  DEFAULT_PROMPTS,
  testConnection,
  useAiConfig,
  type AiAction
} from '../utils/ai'

const message = useMessage()
const { config, prompts, resetPrompts } = useAiConfig()

const testing = ref(false)
const testResult = ref<{ ok: boolean; text: string } | null>(null)

async function onTest() {
  testing.value = true
  testResult.value = null
  try {
    const reply = await testConnection(config.value)
    testResult.value = { ok: true, text: `连接成功，模型返回：${reply.slice(0, 60)}` }
  } catch (e: any) {
    testResult.value = { ok: false, text: `连接失败：${e?.message ?? e}` }
  } finally {
    testing.value = false
  }
}

const actions: AiAction[] = ['generate', 'optimize', 'polish', 'refine']

function onReset() {
  resetPrompts()
  message.success('提示词已恢复默认')
}

const presets = [
  { label: 'OpenAI', url: 'https://api.openai.com/v1', model: 'gpt-4o-mini' },
  { label: 'DeepSeek', url: 'https://api.deepseek.com/v1', model: 'deepseek-chat' },
  { label: '通义千问', url: 'https://dashscope.aliyuncs.com/compatible-mode/v1', model: 'qwen-plus' },
  { label: 'Moonshot', url: 'https://api.moonshot.cn/v1', model: 'moonshot-v1-8k' },
  { label: '硅基流动', url: 'https://api.siliconflow.cn/v1', model: 'Qwen/Qwen2.5-7B-Instruct' },
  { label: 'OpenRouter', url: 'https://openrouter.ai/api/v1', model: 'openai/gpt-4o-mini' }
]

function applyPreset(p: (typeof presets)[number]) {
  config.value.baseUrl = p.url
  config.value.model = p.model
  message.success(`已填入 ${p.label} 预设，别忘了填 API Key`)
}
</script>

<template>
  <div class="site__main" style="padding-top: 96px">
    <div class="section" style="max-width: 860px">
      <div class="section__head">
        <h1 class="section__title">AI 配置</h1>
        <p class="section__desc">
          配置 OpenAI 兼容接口后，编辑器里的「AI 生成 / 优化 / 润色 / 精炼」就能用。配置与提示词只保存在你的浏览器里。
        </p>
      </div>

      <NCard title="接口配置" style="margin-bottom: 20px">
        <div class="ed-label">常用厂商预设</div>
        <NSpace style="margin-bottom: 14px" :size="8">
          <NButton v-for="p in presets" :key="p.label" size="small" secondary @click="applyPreset(p)">
            {{ p.label }}
          </NButton>
        </NSpace>

        <div class="ed-label">Base URL</div>
        <NInput v-model:value="config.baseUrl" placeholder="https://api.openai.com/v1" style="margin-bottom: 12px" />

        <div class="ed-label">API Key</div>
        <NInput
          v-model:value="config.apiKey"
          type="password"
          show-password-on="click"
          placeholder="sk-..."
          style="margin-bottom: 12px"
        />

        <div class="ed-label">模型</div>
        <NInput v-model:value="config.model" placeholder="gpt-4o-mini" style="margin-bottom: 12px" />

        <div class="ed-label">温度（0 严谨 ~ 1 发散）</div>
        <NInputNumber v-model:value="config.temperature" :min="0" :max="1" :step="0.1" style="margin-bottom: 16px" />

        <NSpace align="center">
          <NButton type="primary" :loading="testing" @click="onTest">测试连接</NButton>
          <span class="ed-hint">配置自动保存</span>
        </NSpace>

        <NAlert v-if="testResult" style="margin-top: 14px" :type="testResult.ok ? 'success' : 'error'">
          {{ testResult.text }}
        </NAlert>
      </NCard>

      <NCard title="提示词配置">
        <p class="ed-hint" style="margin-top: 0">
          四个动作各自的系统提示词，可按你的求职方向改写并自动保存。
        </p>
        <div v-for="a in actions" :key="a" style="margin-bottom: 16px">
          <div class="ed-label">{{ AI_ACTION_LABEL[a] }}</div>
          <NInput v-model:value="prompts[a]" type="textarea" :autosize="{ minRows: 3, maxRows: 8 }" />
        </div>
        <NButton secondary size="small" @click="onReset">恢复默认提示词</NButton>
      </NCard>
    </div>
  </div>
</template>
