<script setup lang="ts">
import { ref } from 'vue'
import { NButton, NInput, NInputNumber, NSpace, NCard, NAlert, NModal, useMessage } from 'naive-ui'
import { AI_ACTION_LABEL, testConnection, useAiConfig, type AiAction } from '../../utils/ai'

const props = defineProps<{ show: boolean }>()
const emit = defineEmits<{ (e: 'update:show', v: boolean): void }>()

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
  message.success(`已填入 ${p.label} 预设，请补充 API Key`)
}

function onReset() {
  resetPrompts()
  message.success('提示词已恢复默认')
}
</script>

<template>
  <NModal
    :show="props.show"
    preset="card"
    title="AI 配置"
    style="width: 620px; max-width: 94vw"
    @update:show="(v: boolean) => emit('update:show', v)"
  >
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

    <div class="ed-row" style="gap: 12px; margin-bottom: 16px">
      <div style="flex: 1">
        <div class="ed-label">模型</div>
        <NInput v-model:value="config.model" placeholder="gpt-4o-mini" />
      </div>
      <div style="width: 140px">
        <div class="ed-label">温度</div>
        <NInputNumber v-model:value="config.temperature" :min="0" :max="1" :step="0.1" />
      </div>
    </div>

    <NSpace align="center" style="margin-bottom: 6px">
      <NButton type="primary" size="small" :loading="testing" @click="onTest">测试连接</NButton>
      <span class="ed-hint">配置与提示词自动保存在本机浏览器</span>
    </NSpace>

    <NAlert v-if="testResult" style="margin-top: 10px" :type="testResult.ok ? 'success' : 'error'">
      {{ testResult.text }}
    </NAlert>

    <div style="margin-top: 18px; padding-top: 14px; border-top: 1px solid #eef0f3">
      <div class="ed-row" style="margin-bottom: 8px">
        <strong style="font-size: 13px">提示词</strong>
        <span style="flex: 1"></span>
        <NButton size="tiny" quaternary @click="onReset">恢复默认</NButton>
      </div>
      <div v-for="a in actions" :key="a" style="margin-bottom: 12px">
        <div class="ed-label">{{ AI_ACTION_LABEL[a] }}</div>
        <NInput v-model:value="prompts[a]" type="textarea" :autosize="{ minRows: 2, maxRows: 6 }" />
      </div>
    </div>
  </NModal>
</template>
