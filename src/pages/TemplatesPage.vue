<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { NButton, useMessage } from 'naive-ui'
import { TEMPLATES, type ResumeTemplate } from '../templates'
import { useResumeStore } from '../composables/useResumeStore'
import ResumeThumb from '../components/resume/ResumeThumb.vue'

const router = useRouter()
const message = useMessage()
const store = useResumeStore()

const previews = computed(() => TEMPLATES.map((tpl) => ({ tpl, sample: tpl.build('示例简历') })))

async function useTemplate(tpl: ResumeTemplate) {
  try {
    await store.init()
    await store.createFromTemplate(tpl, '我的简历')
    message.success(`已用「${tpl.name}」创建简历`)
    router.push('/editor')
  } catch (e: any) {
    message.error(String(e?.message ?? e))
  }
}
</script>

<template>
  <div class="site__main" style="padding-top: 96px">
    <div class="section">
      <div class="section__head">
        <h1 class="section__title">简历模板</h1>
        <p class="section__desc">选一个模板开始，内容随时可以改，模板也可以随时换。</p>
      </div>

      <div class="tpl-grid">
        <div v-for="p in previews" :key="p.tpl.id" class="tpl-card">
          <div class="tpl-card__thumb">
            <ResumeThumb :resume="p.sample" :scale="0.24" :max-pages="1" />
          </div>
          <div class="tpl-card__body">
            <h3 class="tpl-card__name">{{ p.tpl.name }}</h3>
            <p class="tpl-card__desc">{{ p.tpl.desc }}</p>
            <div class="tpl-card__tags">
              <span v-for="t in p.tpl.tags" :key="t" class="tag">{{ t }}</span>
            </div>
            <NButton type="primary" block @click="useTemplate(p.tpl)">使用此模板</NButton>
          </div>
        </div>

        <div class="tpl-card tpl-card--ghost">
          <div style="text-align: center; padding: 24px">
            <div class="tpl-card__plus">+</div>
            <h3 class="tpl-card__name">更多模板</h3>
            <p class="tpl-card__desc">模板体系已就绪，新增模板只需在 src/templates 里加一项。</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.tpl-grid {
  display: grid;
  gap: 18px;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
}

.tpl-card {
  border: 1px solid var(--site-card-line);
  background: var(--site-card);
  border-radius: 16px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  transition: transform 0.2s cubic-bezier(0.22, 1, 0.36, 1), border-color 0.2s;
}

.tpl-card:hover {
  transform: translateY(-4px);
  border-color: var(--site-fg);
}

.tpl-card__thumb {
  height: 330px;
  overflow: hidden;
  background: var(--site-bg-2);
  display: flex;
  justify-content: center;
  padding: 18px 0 0;
}

.tpl-card__body {
  padding: 16px 18px 18px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.tpl-card__name {
  font-size: 16px;
  font-weight: 700;
  margin: 0;
}

.tpl-card__desc {
  color: var(--site-muted);
  font-size: 13px;
  line-height: 1.6;
  margin: 0;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.tpl-card__tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.tpl-card--ghost {
  align-items: center;
  justify-content: center;
  min-height: 460px;
  border-style: dashed;
}

.tpl-card__plus {
  font-size: 34px;
  color: var(--site-muted);
  margin-bottom: 8px;
}
</style>
