<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { LOGO } from '../../assets/logo'

const visible = ref(true)

onMounted(() => {
  setTimeout(() => (visible.value = false), 950)
})
</script>

<template>
  <Transition name="splash">
    <div v-if="visible" class="splash">
      <img class="splash__logo" :src="LOGO.s256" alt="" />
    </div>
  </Transition>
</template>

<style scoped>
.splash {
  position: fixed;
  inset: 0;
  z-index: 99998;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--site-bg);
}

.splash__logo {
  width: 96px;
  height: 96px;
  border-radius: 24px;
  object-fit: cover;
  animation: splash-pop 0.9s cubic-bezier(0.22, 1, 0.36, 1) both;
}

@keyframes splash-pop {
  0% {
    opacity: 0;
    transform: scale(0.72);
  }
  45% {
    opacity: 1;
    transform: scale(1.04);
  }
  100% {
    opacity: 1;
    transform: scale(1);
  }
}

.splash-leave-active {
  transition: opacity 0.45s ease;
}

.splash-leave-to {
  opacity: 0;
}
</style>
