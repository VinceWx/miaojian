<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { NConfigProvider, NMessageProvider, darkTheme, zhCN, dateZhCN } from 'naive-ui'
import GlassNav from './components/site/GlassNav.vue'
import SiteFooter from './components/site/SiteFooter.vue'
import SplashScreen from './components/site/SplashScreen.vue'
import BackToTop from './components/site/BackToTop.vue'
import { useTheme } from './composables/useTheme'
import { useI18n } from './i18n'
import { installFavicon } from './assets/logo'

const route = useRoute()
const { mode } = useTheme()
const { init: initI18n } = useI18n()
useTheme().init()

const naiveTheme = computed(() => (mode.value === 'dark' ? darkTheme : null))
const showFooter = computed(() => route.meta.footer !== false)
const showNav = computed(() => route.meta.nav !== false)


onMounted(() => {
  installFavicon()
  initI18n()
})
</script>

<template>
  <NConfigProvider :locale="zhCN" :date-locale="dateZhCN" :theme="naiveTheme">
    <NMessageProvider>
      <SplashScreen />
      <GlassNav v-if="showNav" />
      <BackToTop v-if="showNav" />
      <div :class="route.name === 'editor' ? 'site site--editor' : 'site'">
        <RouterView />
        <SiteFooter v-if="showFooter" />
      </div>

    </NMessageProvider>
  </NConfigProvider>
</template>
