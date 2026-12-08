<script setup lang="ts">
import { useI18n } from '../../i18n'
const year = new Date().getFullYear()
const { t } = useI18n()
</script>

<template>
  <footer class="site-footer">
    <div class="site-footer__inner">
      <div>Copyright © {{ year }} {{ t('brand') }} · {{ t('footer.copy') }}</div>
      <div>
        <RouterLink to="/templates">{{ t('nav.templates') }}</RouterLink>
        <RouterLink to="/editor">{{ t('nav.editor') }}</RouterLink>
        <RouterLink to="/ai">{{ t('ed.ai') }}</RouterLink>
      </div>
    </div>
  </footer>
</template>
