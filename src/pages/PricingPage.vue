<script setup lang="ts">
import { RouterLink } from 'vue-router'
import PixelCard from '../components/site/PixelCard.vue'
import ChevronIcon from '../components/site/ChevronIcon.vue'

const plans = [
  {
    name: '免费版',
    price: '¥0',
    unit: '永远免费',
    desc: '个人求职者完全够用',
    features: ['全部模板', '真实 A4 分页预览', 'PDF 与高清图片导出', '数据保存在本地'],
    cta: '立即开始',
    to: '/editor',
    accent: '#9aa2ae'
  },
  {
    name: '专业版',
    price: '¥9.9',
    unit: '/月',
    desc: 'AI 助手与多版本管理',
    features: ['免费版全部功能', 'AI 生成 / 优化 / 润色 / 精炼', '自定义提示词', '多份简历版本管理'],
    cta: '即将开放',
    to: '/editor',
    accent: '#7cff67',
    featured: true
  },
  {
    name: '团队版',
    price: '¥29.9',
    unit: '/月',
    desc: '适合 HR 与就业指导机构',
    features: ['专业版全部功能', '团队模板库', '批量导出', '优先技术支持'],
    cta: '联系我们',
    to: '/about',
    accent: '#4cc9f0'
  }
]
</script>

<template>
  <div class="site__main" style="padding-top: 104px">
    <div class="section">
      <div class="section__head" style="text-align: center">
        <h1 class="section__title">定价</h1>
        <p class="section__desc">先把简历做好，再谈付费。免费版包含完整的排版与导出能力。</p>
      </div>

      <div class="price-grid">
        <PixelCard v-for="p in plans" :key="p.name" :color="p.accent" :class="{ 'is-featured': p.featured }">
          <div class="plan">
            <div class="plan__name">
              {{ p.name }}
              <span v-if="p.featured" class="plan__tag">推荐</span>
            </div>
            <div class="plan__price">
              {{ p.price }}<span class="plan__unit">{{ p.unit }}</span>
            </div>
            <p class="plan__desc">{{ p.desc }}</p>

            <ul class="plan__list">
              <li v-for="f in p.features" :key="f">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6">
                  <path d="M5 12l5 5L20 7" />
                </svg>
                {{ f }}
              </li>
            </ul>

            <RouterLink :to="p.to" class="btn" :class="{ 'btn--primary': p.featured }">
              {{ p.cta }}
              <ChevronIcon dir="right" :size="14" />
            </RouterLink>
          </div>
        </PixelCard>
      </div>

      <p class="section__desc" style="text-align: center; margin-top: 28px">
        付款功能尚未接入，当前所有功能均免费开放。
      </p>
    </div>
  </div>
</template>

<style scoped>
.price-grid {
  display: grid;
  gap: 18px;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  align-items: stretch;
}

.is-featured {
  border-color: var(--site-fg);
}

.plan {
  display: flex;
  flex-direction: column;
  gap: 12px;
  height: 100%;
}

.plan__name {
  font-size: 15px;
  font-weight: 700;
  display: flex;
  align-items: center;
  gap: 8px;
}

.plan__tag {
  font-size: 11px;
  padding: 2px 8px;
  border-radius: 999px;
  background: var(--site-btn-bg);
  color: var(--site-btn-fg);
}

.plan__price {
  font-size: 40px;
  font-weight: 800;
  letter-spacing: -0.03em;
  line-height: 1;
}

.plan__unit {
  font-size: 13px;
  font-weight: 500;
  color: var(--site-muted);
  margin-left: 6px;
}

.plan__desc {
  color: var(--site-muted);
  font-size: 13px;
  margin: 0;
}

.plan__list {
  list-style: none;
  padding: 0;
  margin: 6px 0 14px;
  display: flex;
  flex-direction: column;
  gap: 9px;
  flex: 1;
}

.plan__list li {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13.5px;
}

.plan__list svg {
  flex-shrink: 0;
  color: var(--site-fg);
}
</style>
