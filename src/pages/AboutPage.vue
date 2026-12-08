<script setup lang="ts">
import Lanyard from '../components/site/Lanyard.vue'
import ProfileCard from '../components/site/ProfileCard.vue'
import { useReveal } from '../composables/useReveal'
import cardFront from '../assets/lanyard/card-front.png'
import cardBack from '../assets/lanyard/card-back.png'
import band from '../assets/lanyard/band.png'

const { root } = useReveal()

const skills = [
  { t: '前端', d: 'Vue 3 / TypeScript / Vite，组件与动效实现' },
  { t: '排版引擎', d: 'DOM 测量 + 流式分页，保证预览与导出一致' },
  { t: '编辑器', d: 'AiEditor 富文本、Markdown、图标与 SVG' },
  { t: 'AI 接入', d: 'OpenAI 兼容接口，提示词可配置' }
]
</script>

<template>
  <div ref="root" class="site__main about-page">
    <!-- 3D 工牌：整页可拖拽，默认挂在右侧。Teleport 到 body，避免祖先的 transform 破坏 fixed 定位 -->
    <Teleport to="body">
      <Lanyard
        class="lanyard--global"
        global
        anchor="right"
        :front-image="cardFront"
        :back-image="cardBack"
        :strap-image="band"
        :size="0.52"
        :strap-length="0.55"
        :corner-radius="0.3"
        finish="glossy"
        metal="silver"
        strap-color="#111111"
      />
    </Teleport>

    <div class="section">
      <div class="about">
        <div class="about__content">
          <div data-reveal>
            <h1 class="section__title">关于</h1>
            <p class="section__desc">
              喵简是一个纯前端的简历工具：不需要注册，数据留在你的浏览器里，导出的是可以直接打印的矢量 PDF。
            </p>
          </div>

          <div class="about__card" data-reveal>
            <ProfileCard />
          </div>

          <div class="about__skills" data-reveal>
            <div v-for="s in skills" :key="s.t" class="about__skill">
              <div class="about__skill-t">{{ s.t }}</div>
              <div class="about__skill-d">{{ s.d }}</div>
            </div>
          </div>

          <div class="about__note" data-reveal>
            <div class="about__note-t">为什么做这个</div>
            <p>
              写简历最耗时的不是内容，而是排版：改一个字，整页重排；换个设备，行宽又变了。
              所以我做了一个"所见即所得"的版本——预览里的每一页就是导出后的每一页，
              列表项不会被拦腰截断，密度可以一键切换。
            </p>
          </div>

          <div class="about__tip" data-reveal>
            <span class="about__tip-dot" />
            右侧工牌可以直接拖拽，单击卡片会翻面
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.about-page {
  position: relative;
  padding-top: 104px;
  min-height: 100vh;
}

.about {
  display: flex;
  justify-content: flex-start;
}

.about__content {
  display: flex;
  flex-direction: column;
  gap: 28px;
  width: 100%;
  max-width: 600px;
}

.about__card {
  display: flex;
  justify-content: flex-start;
}

.about__skills {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 12px;
}

.about__skill {
  padding: 16px;
  border-radius: 14px;
  border: 1px solid var(--site-card-line);
  background: var(--site-card);
}

.about__skill-t {
  font-size: 14px;
  font-weight: 700;
  margin-bottom: 4px;
}

.about__skill-d {
  font-size: 12.5px;
  line-height: 1.6;
  color: var(--site-muted);
}

.about__note {
  padding: 20px 22px;
  border-radius: 16px;
  border: 1px solid var(--site-card-line);
  background: var(--site-bg-2);
}

.about__note-t {
  font-size: 14px;
  font-weight: 700;
  margin-bottom: 8px;
}

.about__note p {
  margin: 0;
  font-size: 13.5px;
  line-height: 1.85;
  color: var(--site-muted);
}

.about__tip {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  align-self: flex-start;
  padding: 8px 14px;
  border-radius: 999px;
  border: 1px solid var(--site-card-line);
  background: var(--site-card);
  font-size: 12.5px;
  color: var(--site-muted);
}

.about__tip-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--brand, #f0407b);
}

@media (max-width: 900px) {
  .about__content {
    max-width: 100%;
  }
}
</style>
