<script setup lang="ts">
import { ref } from 'vue'
import { AVATAR } from '../../assets/avatar'

/** 个人卡牌：鼠标移动时高光跟随，带轻微 3D 倾斜 */
const mx = ref(50)
const my = ref(50)
const rx = ref(0)
const ry = ref(0)
const el = ref<HTMLElement | null>(null)

function onMove(e: MouseEvent) {
  const r = el.value?.getBoundingClientRect()
  if (!r) return
  const px = (e.clientX - r.left) / r.width
  const py = (e.clientY - r.top) / r.height
  mx.value = px * 100
  my.value = py * 100
  ry.value = (px - 0.5) * 14
  rx.value = -(py - 0.5) * 10
}

function onLeave() {
  rx.value = 0
  ry.value = 0
}

const stats = [
  { n: '2', l: '页默认篇幅' },
  { n: '177', l: '内置图标' },
  { n: '4', l: 'AI 动作' }
]
</script>

<template>
  <div class="pc" @mousemove="onMove" @mouseleave="onLeave">
    <div
      ref="el"
      class="pc__card"
      :style="{
        transform: `rotateX(${rx}deg) rotateY(${ry}deg)`,
        '--mx': `${mx}%`,
        '--my': `${my}%`
      }"
    >
      <div class="pc__sheen" />
      <img class="pc__avatar" :src="AVATAR.s256" alt="Vince" />

      <div class="pc__name">Vince</div>
      <div class="pc__role">独立开发者 · 喵简作者</div>
      <p class="pc__bio">
        喜欢把复杂的东西做扎实。简历不该是一堆排版劳动，所以做了这个工具：真实分页、矢量导出、AI 辅助。
      </p>

      <div class="pc__stats">
        <div v-for="s in stats" :key="s.l" class="pc__stat">
          <div class="pc__stat-n">{{ s.n }}</div>
          <div class="pc__stat-l">{{ s.l }}</div>
        </div>
      </div>

      <div class="pc__links">
        <a href="https://github.com" target="_blank" rel="noopener noreferrer">GitHub</a>
        <a href="mailto:you@example.com">邮箱</a>
        <RouterLink to="/editor">编辑器</RouterLink>
      </div>
    </div>
  </div>
</template>

<style scoped>
.pc {
  perspective: 1000px;
}

.pc__card {
  position: relative;
  width: 320px;
  padding: 28px 24px 22px;
  border-radius: 20px;
  border: 1px solid var(--site-card-line);
  background: var(--site-card);
  overflow: hidden;
  transition: transform 0.14s ease-out;
  text-align: center;
}

.pc__sheen {
  position: absolute;
  inset: 0;
  background: radial-gradient(260px circle at var(--mx) var(--my), rgba(255, 255, 255, 0.22), transparent 70%);
  pointer-events: none;
}

.pc__avatar {
  width: 92px;
  height: 92px;
  border-radius: 50%;
  object-fit: cover;
  border: 2px solid var(--site-card-line);
}

.pc__name {
  margin-top: 14px;
  font-size: 22px;
  font-weight: 800;
  letter-spacing: -0.02em;
}

.pc__role {
  font-size: 13px;
  color: var(--site-muted);
  margin-top: 2px;
}

.pc__bio {
  margin: 14px 0 0;
  font-size: 13px;
  line-height: 1.75;
  color: var(--site-muted);
}

.pc__stats {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
  margin: 18px 0 16px;
}

.pc__stat {
  padding: 10px 6px;
  border-radius: 12px;
  background: var(--site-bg-2);
}

.pc__stat-n {
  font-size: 18px;
  font-weight: 800;
}

.pc__stat-l {
  font-size: 11px;
  color: var(--site-muted);
  margin-top: 2px;
}

.pc__links {
  display: flex;
  justify-content: center;
  gap: 10px;
}

.pc__links a {
  font-size: 12.5px;
  padding: 6px 12px;
  border-radius: 999px;
  border: 1px solid var(--site-card-line);
  color: var(--site-fg);
  text-decoration: none;
  transition: border-color 0.15s, transform 0.15s;
}

.pc__links a:hover {
  border-color: var(--site-fg);
  transform: translateY(-2px);
}
</style>
