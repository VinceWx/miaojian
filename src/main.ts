import { createApp } from 'vue'
import App from './App.vue'
import { router } from './router'
import './styles/app.css'
import './styles/site.css'
import './styles/resume.css'
import './styles/print.css'

createApp(App).use(router).mount('#app')
