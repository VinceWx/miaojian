<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { useI18n } from '../i18n'
import { useParallax, useReveal } from '../composables/useReveal'
import { normalizeResume } from '../utils/factory'
import lofisuRaw from '../../data/lofisu.json'
import ResumeThumb from '../components/resume/ResumeThumb.vue'
import DotField from '../components/site/DotField.vue'
import TextPressure from '../components/site/TextPressure.vue'
import ChevronIcon from '../components/site/ChevronIcon.vue'
import LineSidebar from '../components/site/LineSidebar.vue'
import { LATEST_VERSION } from '../version'

const { root } = useReveal()
const { scrollY } = useParallax()
const { t, locale } = useI18n()
const ready = ref(false)

onMounted(() => requestAnimationFrame(() => (ready.value = true)))

/** 首页展示用：阿酥原版简历（真实分页，两页） */
const showcase = computed(() => normalizeResume(lofisuRaw))

const features = [
  { k: 'f.paging', t: 'f.paging', d: 'f.paging.d' },
  { k: 'f.density', t: 'f.density', d: 'f.density.d' },
  { k: 'f.editor', t: 'f.editor', d: 'f.editor.d' },
  { k: 'f.icon', t: 'f.icon', d: 'f.icon.d' },
  { k: 'f.ai', t: 'f.ai', d: 'f.ai.d' },
  { k: 'f.export', t: 'f.export', d: 'f.export.d' }
]

const steps = [
  { n: '01', t: 's.pick', d: 's.pick.d' },
  { n: '02', t: 's.fill', d: 's.fill.d' },
  { n: '03', t: 's.tune', d: 's.tune.d' },
  { n: '04', t: 's.export', d: 's.export.d' }
]

const stats = [
  { n: 2, unit: '页', k: 'stat.pages' },
  { n: 3, unit: '档', k: 'stat.density' },
  { n: 177, unit: '个', k: 'stat.icons' },
  { n: 4, unit: '类', k: 'stat.ai' }
]

const heroTitle = computed(() => `${t('hero.title1')}
${t('hero.title2')}`)

const sideSections = [
  { id: 'top', label: '首页' },
  { id: 'features', label: '能力' },
  { id: 'stats', label: '数据' },
  { id: 'steps', label: '步骤' },
  { id: 'start', label: '开始' }
]

const stageStyle = computed(() => ({ '--scroll': scrollY.value }))
const isEn = computed(() => locale.value === 'en')
</script>

<template>
  <div ref="root" class="site__main" :class="{ 'is-ready': ready }">
    <LineSidebar :sections="sideSections" />
    <!-- Hero -->
    <section id="top" class="hero" :style="stageStyle">
      <div class="hero__bg" aria-hidden="true">
        <div class="hero__waves" />
        <DotField />
      </div>

      <div class="hero__inner">
        <RouterLink to="/templates" class="chip" data-reveal>
          <span class="chip__tag">New</span>
          <span>{{ t('brand') }} v{{ LATEST_VERSION }}</span>
          <ChevronIcon dir="right" :size="12" />
        </RouterLink>

        <TextPressure :text="heroTitle" />

        <div class="hero__row">
          <div class="hero__actions" data-reveal>
            <RouterLink to="/templates" class="btn btn--primary">
              {{ t('hero.browse') }}
              <ChevronIcon dir="right" :size="14" />
            </RouterLink>
            <RouterLink to="/editor" class="btn">{{ t('hero.start') }}</RouterLink>
          </div>
          <p class="hero__side" data-reveal>{{ t('hero.side') }}</p>
        </div>
      </div>

      <!-- 舞台：阿酥原版简历（真实两页）+ 悬浮卡片 -->
      <div class="stage" data-reveal>
        <div class="stage__thumbs">
          <ResumeThumb :resume="showcase" :scale="0.3" />
        </div>

        <div class="stage__card stage__card--term">
          <div class="stage__card-head">
            <span>{{ t('hero.term.title') }}</span>
            <span class="stage__dots"><i /><i /><i /></span>
          </div>
          <div class="stage__term">
            <div><span class="t-dim">$</span> pnpm build</div>
            <div class="t-ok">✔ Inlining assets</div>
            <div class="t-ok">✔ dist/index.html 1.8 MB</div>
            <div class="t-dim">$ {{ isEn ? 'export PDF · 2 pages · A4' : '导出 PDF · 2 页 · A4' }}</div>
          </div>
        </div>

        <div class="stage__card stage__card--presets">
          <div class="stage__card-head"><span>{{ t('hero.preset.title') }}</span></div>
          <div class="stage__preset">
            <span class="stage__swatch" style="background: #111" />
            <span>{{ t('hero.preset.compact') }}</span>
            <span class="stage__meta">11px · 2</span>
          </div>
          <div class="stage__preset">
            <span class="stage__swatch" style="background: #6b7280" />
            <span>{{ t('hero.preset.standard') }}</span>
            <span class="stage__meta">12px · 2-3</span>
          </div>
          <div class="stage__preset">
            <span class="stage__swatch" style="background: #d1d5db" />
            <span>{{ t('hero.preset.relaxed') }}</span>
            <span class="stage__meta">14px · 3</span>
          </div>
        </div>
      </div>
    </section>

    <!-- 特性 -->
    <section id="features" class="section">
      <div class="section__head" data-reveal>
        <h2 class="section__title">{{ t('sec.features') }}</h2>
        <p class="section__desc">{{ t('sec.features.desc') }}</p>
      </div>
      <div class="grid">
        <div v-for="f in features" :key="f.k" class="card" data-reveal>
          <div class="card__bar" />
          <h3 class="card__title">{{ t(f.t) }}</h3>
          <p class="card__desc">{{ t(f.d) }}</p>
        </div>
      </div>
    </section>

    <!-- 数据 -->
    <section id="stats" class="section">
      <div class="stats">
        <div v-for="s in stats" :key="s.k" class="stat" data-reveal>
          <div class="stat__num">{{ s.n }}<span class="stat__unit">{{ s.unit }}</span></div>
          <div class="stat__label">{{ t(s.k) }}</div>
        </div>
      </div>
    </section>

    <!-- 步骤 -->
    <section id="steps" class="section">
      <div class="section__head" data-reveal>
        <h2 class="section__title">{{ t('sec.steps') }}</h2>
      </div>
      <div class="grid" style="grid-template-columns: repeat(auto-fit, minmax(200px, 1fr))">
        <div v-for="s in steps" :key="s.n" class="card" data-reveal>
          <div class="card__step">{{ s.n }}</div>
          <h3 class="card__title">{{ t(s.t) }}</h3>
          <p class="card__desc">{{ t(s.d) }}</p>
        </div>
      </div>
    </section>

    <!-- CTA -->
    <section id="start" class="section cta" data-reveal>
      <h2 class="section__title">{{ t('sec.cta') }}</h2>
      <p class="section__desc">{{ t('sec.cta.desc') }}</p>
      <RouterLink to="/editor" class="btn btn--primary">
        {{ t('cta.enter') }}
        <ChevronIcon dir="right" :size="14" />
      </RouterLink>
    </section>
  </div>
</template>
