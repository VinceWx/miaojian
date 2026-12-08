import { createRouter, createWebHashHistory } from 'vue-router'

/**
 * 用 hash 路由：单文件产物在 file:// 下也能正常切换页面。
 */
export const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: '/', name: 'home', component: () => import('./pages/LandingPage.vue'), meta: { footer: true } },
    { path: '/templates', name: 'templates', component: () => import('./pages/TemplatesPage.vue'), meta: { footer: true } },
    { path: '/editor', name: 'editor', component: () => import('./pages/EditorPage.vue'), meta: { footer: false, nav: false } },
    { path: '/ai', name: 'ai', component: () => import('./pages/AiPage.vue'), meta: { footer: true } },
    { path: '/pricing', name: 'pricing', component: () => import('./pages/PricingPage.vue'), meta: { footer: true } },
    { path: '/changelog', name: 'changelog', component: () => import('./pages/ChangelogPage.vue'), meta: { footer: true } },
    { path: '/about', name: 'about', component: () => import('./pages/AboutPage.vue'), meta: { footer: true } },
    { path: '/:pathMatch(.*)*', redirect: '/' }
  ],
  scrollBehavior: () => ({ top: 0 })
})
