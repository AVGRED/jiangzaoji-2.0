import { createApp } from 'vue'
import { createPinia } from 'pinia'
import piniaPluginPersistedstate from 'pinia-plugin-persistedstate'
import App from './App.vue'
import router from './router'
import { vReveal } from '@/composables/useReveal'
import { vLazy } from '@/composables/useLazyImage'
import 'virtual:uno.css'
import './styles/global.css'

function startMockWorker() {
  if (!import.meta.env.DEV) return

  import('./mock/browser')
    .then(async ({ worker }) => {
      await worker.start({ onUnhandledRequest: 'bypass', quiet: true })
    })
    .catch((error) => {
      console.warn('[MSW] mock worker 启动失败，已切换为直连请求。', error)
    })
}

function bootstrap() {
  const pinia = createPinia()
  pinia.use(piniaPluginPersistedstate)

  const app = createApp(App)
  app.use(pinia)
  app.use(router)
  app.directive('reveal', vReveal)
  app.directive('lazy', vLazy)
  app.mount('#app')

  // MSW 仅用于开发 mock，避免阻塞首屏挂载。
  startMockWorker()
}

bootstrap()
