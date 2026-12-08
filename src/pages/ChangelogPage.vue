<script setup lang="ts">
import { CHANGELOG } from '../version'
const logs = CHANGELOG
</script>

<template>
  <div class="site__main" style="padding-top: 104px">
    <div class="section" style="max-width: 820px">
      <h1 class="section__title">更新日志</h1>
      <p class="section__desc" style="margin-bottom: 28px">
        记录每个公开版本实际交付的能力。
      </p>

      <div class="log-list">
        <article v-for="log in logs" :key="log.version" class="log-card">
          <header class="log-card__head">
            <h2 class="log-card__version">
              {{ log.version }} · {{ log.date }}
              <span v-if="log.current" class="log-card__current">当前</span>
            </h2>
          </header>
          <ul class="log-card__items">
            <li v-for="(it, i) in log.items" :key="i">{{ it }}</li>
          </ul>
        </article>
      </div>
    </div>
  </div>
</template>

<style scoped>
.log-list {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.log-card {
  border: 1px solid var(--site-card-line);
  background: var(--site-card);
  border-radius: 16px;
  padding: 22px 24px;
}

.log-card__head {
  margin-bottom: 12px;
}

.log-card__version {
  font-size: 18px;
  font-weight: 800;
  margin: 0;
  display: flex;
  align-items: center;
  gap: 10px;
}

.log-card__current {
  font-size: 11px;
  font-weight: 700;
  padding: 2px 9px;
  border-radius: 999px;
  background: var(--site-btn-bg);
  color: var(--site-btn-fg);
}

.log-card__items {
  margin: 0;
  padding-left: 18px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  color: var(--site-muted);
  font-size: 13.5px;
  line-height: 1.7;
}
</style>
