<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import { NDropdown } from 'naive-ui'
import { useTheme } from '../../composables/useTheme'
import { useI18n } from '../../i18n'
import { LOGO } from '../../assets/logo'

const route = useRoute()
const { mode, toggleWithRipple } = useTheme()
const { t, locale, setLocale, localeOptions } = useI18n()

const scrolled = ref(false)
const current = computed(() => route.path)

const links = [
  { to: '/', key: 'nav.home' },
  { to: '/templates', key: 'nav.templates' },
  { to: '/pricing', key: 'nav.pricing' },
  { to: '/changelog', key: 'nav.changelog' },
  { to: '/about', key: 'nav.about' }
]

const langOptions = computed(() =>
  localeOptions.map((o) => ({ label: o.label, key: o.value, disabled: o.value === locale.value }))
)

function onScroll() {
  scrolled.value = window.scrollY > 48
}

onMounted(() => {
  onScroll()
  window.addEventListener('scroll', onScroll, { passive: true })
})

onBeforeUnmount(() => window.removeEventListener('scroll', onScroll))
</script>

<template>
  <div class="nav-wrap" :class="{ 'is-scrolled': scrolled }">
    <nav class="nav">
      <RouterLink to="/" class="nav__brand">
        <img class="nav__logo" :src="LOGO.s64" :alt="t('brand')" />
        <span class="nav__name">{{ t('brand') }}</span>
      </RouterLink>

      <span class="nav__sep" />

      <RouterLink
        v-for="l in links"
        :key="l.to"
        :to="l.to"
        class="nav__link"
        :class="{ 'is-active': current === l.to }"
      >
        {{ t(l.key) }}
      </RouterLink>

      <span class="nav__spacer" />

      <button
        class="nav__icon-btn"
        :title="mode === 'dark' ? '切换到亮色' : '切换到暗色'"
        @click="toggleWithRipple($event)"
      >
        <svg v-if="mode === 'dark'" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
        </svg>
        <svg v-else width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
        </svg>
      </button>

      <!-- 语言下拉：直接挂在按钮上，避免手动定位造成的偏移 -->
      <NDropdown
        trigger="click"
        placement="bottom-end"
        :options="langOptions"
        @select="(k: string) => setLocale(k as any)"
      >
        <button class="nav__icon-btn nav__lang" :title="t('nav.lang')">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="12" r="9" />
            <path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18" />
          </svg>
          <span class="nav__lang-code">{{ locale === 'en' ? 'EN' : locale === 'zh-TW' ? '繁' : '简' }}</span>
        </button>
      </NDropdown>

      <RouterLink to="/editor" class="nav__cta">{{ t('nav.start') }}</RouterLink>
    </nav>
  </div>
</template>

<style scoped>
.nav__logo {
  width: 22px;
  height: 22px;
  border-radius: 6px;
  object-fit: cover;
}

.nav__lang {
  width: auto;
  padding: 0 9px;
  gap: 5px;
}

.nav__lang-code {
  font-size: 11.5px;
  font-weight: 600;
}
</style>
