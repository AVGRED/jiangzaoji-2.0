<script setup lang="ts">
import { ref, reactive, onMounted, nextTick } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import gsap from 'gsap'
import { useUserStore } from '@/stores/user'

const router = useRouter()
const route = useRoute()
const userStore = useUserStore()

const isLogin = ref(true)
const loginType = ref<'phone' | 'wechat' | 'alipay'>('phone')
const loading = ref(false)
const showInk = ref(false)
const showTransition = ref(false)
const transitionOverlay = ref<HTMLDivElement | null>(null)

// 手机号登录
const phoneForm = reactive({ phone: '', code: '', agreed: false })
const codeSending = ref(false)
const codeCountdown = ref(0)

// 滑块验证
const sliderVerified = ref(false)
const sliderPosition = ref(0)
const sliderDragging = ref(false)

onMounted(() => {
  setTimeout(() => showInk.value = true, 300)
})

const sendCode = async () => {
  if (codeCountdown.value > 0 || !phoneForm.phone) return
  codeSending.value = true
  await new Promise(r => setTimeout(r, 1000))
  codeSending.value = false
  codeCountdown.value = 60
  const timer = setInterval(() => {
    codeCountdown.value--
    if (codeCountdown.value <= 0) clearInterval(timer)
  }, 1000)
}

const handleSliderDown = (e: MouseEvent | TouchEvent) => {
  e.preventDefault()
  sliderDragging.value = true
}

const handleSliderMove = (e: MouseEvent | TouchEvent) => {
  if (!sliderDragging.value) return
  const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX
  const track = (e.target as HTMLElement).closest('.slider-track')
  if (!track) return
  const rect = track.getBoundingClientRect()
  const pos = Math.max(0, Math.min(clientX - rect.left, rect.width - 44))
  sliderPosition.value = pos
  if (pos >= rect.width - 50) {
    sliderVerified.value = true
    sliderDragging.value = false
  }
}

const handleSliderUp = () => {
  sliderDragging.value = false
  if (!sliderVerified.value) {
    sliderPosition.value = 0
  }
}

const handleLogin = async () => {
  if (loading.value) return
  if (loginType.value === 'phone' && isLogin.value && !sliderVerified.value) return
  if (!isLogin.value && (!phoneForm.phone || !phoneForm.code || !phoneForm.agreed)) return
  loading.value = true
  try {
    if (isLogin.value) {
      await userStore.login(loginType.value, phoneForm.phone || '138****8888')
    } else {
      await userStore.register(phoneForm.phone, phoneForm.code)
    }
    loading.value = false
    showTransition.value = true

    await nextTick()
    // 水墨扩散 → 卷轴展开 → 跳转首页
    if (transitionOverlay.value) {
      const tl = gsap.timeline()
      tl.set(transitionOverlay.value, { scale: 0, opacity: 1, borderRadius: '50%' })
      tl.to(transitionOverlay.value, {
        scale: 3,
        duration: 0.8,
        ease: 'power2.in',
      })
      tl.to(transitionOverlay.value, {
        borderRadius: '0%',
        duration: 0.5,
        ease: 'power2.out',
      }, '-=0.3')
      tl.to(transitionOverlay.value, {
        scaleY: 0,
        duration: 0.6,
        ease: 'power2.inOut',
        onComplete: () => {
          const redirect = route.query.redirect as string
          router.push(redirect || '/')
        },
      })
    } else {
      router.push((route.query.redirect as string) || '/')
    }
  } catch {
    loading.value = false
  }
}

const handleWechatLogin = () => {
  loginType.value = 'wechat'
  handleLogin()
}

const handleAlipayLogin = () => {
  loginType.value = 'alipay'
  handleLogin()
}

// 水墨粒子背景
const particles = Array.from({ length: 30 }, (_, i) => ({
  id: i,
  x: Math.random() * 100,
  y: Math.random() * 100,
  size: Math.random() * 4 + 2,
  duration: Math.random() * 6 + 4,
  delay: Math.random() * 4,
  opacity: Math.random() * 0.3 + 0.05,
}))
</script>

<template>
  <div class="min-h-screen flex items-center justify-center bg-[var(--color-ink)] relative overflow-hidden">
    <!-- 水墨粒子背景 -->
    <div class="absolute inset-0 overflow-hidden">
      <div
        v-for="p in particles"
        :key="p.id"
        class="absolute rounded-full bg-white"
        :style="{
          left: p.x + '%',
          top: p.y + '%',
          width: p.size + 'px',
          height: p.size + 'px',
          opacity: p.opacity,
          animation: `float ${p.duration}s ${p.delay}s ease-in-out infinite`,
        }"
      />
      <!-- 水墨山水剪影 -->
      <div
class="absolute bottom-0 left-0 right-0 h-64 opacity-20"
        style="background: radial-gradient(ellipse at 30% 100%, rgba(200,16,46,0.3) 0%, transparent 50%),
                     radial-gradient(ellipse at 70% 100%, rgba(26,83,92,0.3) 0%, transparent 50%),
                     radial-gradient(ellipse at 50% 120%, rgba(212,175,55,0.2) 0%, transparent 60%);">
      </div>
      <!-- 远山 SVG -->
      <svg class="absolute bottom-0 left-0 w-full opacity-15" viewBox="0 0 1200 200" preserveAspectRatio="none">
        <path
d="M0 200 L0 120 Q100 40 200 80 Q300 20 400 60 Q500 30 600 70 Q700 10 800 50 Q900 20 1000 55 Q1100 30 1200 70 L1200 200 Z"
          fill="white" />
        <path
d="M0 200 L0 150 Q150 80 300 120 Q450 60 600 100 Q750 50 900 90 Q1050 70 1200 100 L1200 200 Z"
          fill="rgba(255,255,255,0.5)" />
      </svg>
    </div>

    <!-- 登录卡片 -->
    <div
      :class="[
        'relative z-10 w-full max-w-md mx-4 transition-all duration-1000',
        showInk ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
      ]"
    >
      <!-- 品牌标识 -->
      <div class="text-center mb-8">
        <div class="inline-flex items-center justify-center w-20 h-20 bg-[var(--color-primary)] rounded-full mb-4 shadow-lg animate-float">
          <span class="text-white text-3xl font-bold" style="font-family: var(--font-title)">匠</span>
        </div>
        <h1 class="text-3xl font-bold text-white mb-2" style="font-family: var(--font-title)">匠造集</h1>
        <p class="text-gray-400 text-sm">非遗数字活态传承生态平台</p>
      </div>

      <!-- 卡片主体 -->
      <div class="glass rounded-2xl p-8 shadow-xl">
        <!-- Tab -->
        <div class="flex mb-6 bg-gray-100 rounded-lg p-1">
          <button
            :class="[
              'flex-1 py-2.5 rounded-md text-sm font-medium transition-all duration-300',
              isLogin ? 'bg-white text-[var(--color-primary)] shadow-sm' : 'text-gray-500'
            ]"
            @click="isLogin = true"
          >登录</button>
          <button
            :class="[
              'flex-1 py-2.5 rounded-md text-sm font-medium transition-all duration-300',
              !isLogin ? 'bg-white text-[var(--color-primary)] shadow-sm' : 'text-gray-500'
            ]"
            @click="isLogin = false"
          >注册</button>
        </div>

        <!-- 手机号登录/注册表单 -->
        <template v-if="loginType === 'phone'">
          <div class="space-y-4">
            <div class="relative">
              <input
                v-model="phoneForm.phone"
                type="tel"
                placeholder="请输入手机号"
                maxlength="11"
                class="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg text-sm outline-none focus:border-[var(--color-primary)] transition-colors"
              />
            </div>

            <template v-if="!isLogin">
              <div class="relative flex gap-3">
                <input
                  v-model="phoneForm.code"
                  type="text"
                  placeholder="短信验证码"
                  maxlength="6"
                  class="flex-1 px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg text-sm outline-none focus:border-[var(--color-primary)] transition-colors"
                />
                <button
                  :disabled="codeCountdown > 0 || !phoneForm.phone"
                  class="px-4 py-3 rounded-lg text-sm font-medium whitespace-nowrap transition-all duration-300"
                  :class="codeCountdown > 0 || !phoneForm.phone
                    ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                    : 'bg-[var(--color-primary)] text-white hover:bg-[var(--color-primary-dark)]'"
                  @click="sendCode"
                >
                  {{ codeSending ? '发送中...' : codeCountdown > 0 ? `${codeCountdown}s` : '获取验证码' }}
                </button>
              </div>

              <!-- 协议勾选 -->
              <div class="flex items-start gap-2">
                <input id="agree" v-model="phoneForm.agreed" type="checkbox" class="mt-1" />
                <label for="agree" class="text-xs text-gray-500 leading-relaxed">
                  我已阅读并同意《匠造集用户协议》和《隐私政策》
                </label>
              </div>
            </template>

            <!-- 滑块验证 -->
            <div
              v-if="isLogin"
              class="relative slider-track bg-gray-100 rounded-full h-11 select-none overflow-hidden"
              @mousemove="handleSliderMove"
              @mouseup="handleSliderUp"
              @mouseleave="handleSliderUp"
              @touchmove="handleSliderMove"
              @touchend="handleSliderUp"
            >
              <div
                class="absolute inset-0 bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-gold)] transition-all duration-300"
                :style="{ width: sliderVerified ? '100%' : sliderPosition + 22 + 'px' }"
              />
              <div
                class="absolute top-1 left-1 w-9 h-9 bg-white rounded-full shadow-md flex items-center justify-center cursor-grab active:cursor-grabbing transition-all"
                :class="{ 'left-[calc(100%-2.5rem)]': sliderVerified }"
                :style="{ transform: `translateX(${sliderVerified ? 0 : sliderPosition}px)` }"
                @mousedown="handleSliderDown"
                @touchstart="handleSliderDown"
              >
                <span v-if="!sliderVerified" class="text-[var(--color-primary)] text-sm">→</span>
                <span v-else class="text-green-500 text-sm">✓</span>
              </div>
              <span
                class="absolute inset-0 flex items-center justify-center text-xs text-gray-400 pointer-events-none"
                :class="{ 'opacity-0': sliderVerified }"
              >
                请按住滑块拖动到最右侧
              </span>
            </div>

            <button
              :disabled="loading || (isLogin && !sliderVerified) || (!isLogin && (!phoneForm.phone || !phoneForm.code || !phoneForm.agreed))"
              class="w-full py-3 bg-[var(--color-primary)] text-white rounded-lg font-bold hover:bg-[var(--color-primary-dark)] transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.98]"
              @click="isLogin ? handleLogin() : handleLogin()"
            >
              {{ loading ? (isLogin ? '登录中...' : '注册中...') : isLogin ? '登录' : '注册' }}
            </button>
          </div>
        </template>

        <!-- 第三方登录 -->
        <div v-if="isLogin" class="mt-6">
          <div class="flex items-center gap-3 mb-4">
            <div class="flex-1 h-px bg-gray-200"></div>
            <span class="text-xs text-gray-400">其他方式登录</span>
            <div class="flex-1 h-px bg-gray-200"></div>
          </div>
          <div class="flex justify-center gap-6">
            <button
              class="flex flex-col items-center gap-1 p-3 rounded-xl hover:bg-green-50 transition-colors group"
              @click="handleWechatLogin"
            >
              <div class="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                <span class="text-white text-xl font-bold">微</span>
              </div>
              <span class="text-xs text-gray-500">微信</span>
            </button>
            <button
              class="flex flex-col items-center gap-1 p-3 rounded-xl hover:bg-blue-50 transition-colors group"
              @click="handleAlipayLogin"
            >
              <div class="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                <span class="text-white text-xl font-bold">支</span>
              </div>
              <span class="text-xs text-gray-500">支付宝</span>
            </button>
            <button
              class="flex flex-col items-center gap-1 p-3 rounded-xl hover:bg-red-50 transition-colors group"
              :class="{ 'ring-2 ring-[var(--color-primary)]': loginType === 'phone' }"
              @click="loginType = 'phone'"
            >
              <div class="w-12 h-12 bg-[var(--color-primary)] rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                <span class="text-white text-xl">📱</span>
              </div>
              <span class="text-xs text-gray-500">手机号</span>
            </button>
          </div>
        </div>

        <!-- 返回首页 -->
        <div class="mt-6 text-center">
          <router-link to="/" class="text-sm text-gray-400 hover:text-[var(--color-primary)] transition-colors">
            ← 返回首页
          </router-link>
        </div>
      </div>
    </div>

    <!-- 登录成功过渡动画 -->
    <div
      v-if="showTransition"
      ref="transitionOverlay"
      class="fixed inset-0 z-50 flex items-center justify-center pointer-events-none"
      style="background: linear-gradient(135deg, #212121, #1a1a2e, #C8102E); opacity: 0;"
    >
      <div class="text-center text-white">
        <span class="text-5xl block mb-4" style="font-family: var(--font-title)">匠造集</span>
        <span class="text-sm text-white/60">让千年技艺触手可及</span>
      </div>
    </div>
  </div>
</template>
