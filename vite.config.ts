import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueJsx from '@vitejs/plugin-vue-jsx'
import UnoCSS from 'unocss/vite'
import { VitePWA } from 'vite-plugin-pwa'
import { resolve } from 'path'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_')

  return {
    plugins: [
      vue(),
      vueJsx(),
      UnoCSS(),
      VitePWA({
        registerType: 'autoUpdate',
        includeAssets: [
          'favicon.ico',
          'favicon-16x16.png',
          'favicon-32x32.png',
          'apple-touch-icon.png',
          'android-chrome-192x192.png',
          'android-chrome-512x512.png',
          'maskable-icon-192x192.png',
          'maskable-icon-512x512.png',
        ],
        manifest: {
          name: env.VITE_APP_TITLE || '匠造集 - 非遗数字活态传承生态平台',
          short_name: '匠造集',
          description: '中国首个非遗数字活态传承全链路平台',
          theme_color: '#C8102E',
          background_color: '#F7FFF7',
          display: 'standalone',
          icons: [
            { src: 'android-chrome-192x192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
            { src: 'android-chrome-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
            { src: 'maskable-icon-192x192.png', sizes: '192x192', type: 'image/png', purpose: 'maskable' },
            { src: 'maskable-icon-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
          ],
        },
      }),
    ],
    resolve: {
      alias: {
        '@': resolve(__dirname, 'src'),
      },
    },
    build: {
      rollupOptions: {
        output: {
          manualChunks(id: string) {
            if (!id.includes('node_modules')) return
            if (/[\\/]node_modules[\\/](vue|vue-router|pinia|pinia-plugin-persistedstate)[\\/]/.test(id)) return 'vue'
            if (/[\\/]node_modules[\\/]echarts[\\/]/.test(id) || /[\\/]node_modules[\\/]zrender[\\/]/.test(id)) return 'echarts'
            if (/[\\/]node_modules[\\/]three[\\/]/.test(id)) return 'three'
            if (/[\\/]node_modules[\\/]gsap[\\/]/.test(id)) return 'motion'
            if (/[\\/]node_modules[\\/]swiper[\\/]/.test(id)) return 'swiper'
          },
        },
      },
    },
  }
})
