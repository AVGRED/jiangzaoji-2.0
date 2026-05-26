<script setup lang="ts">
import { defineAsyncComponent, ref, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { Swiper, SwiperSlide } from 'swiper/vue'
import { Autoplay, Pagination, EffectFade } from 'swiper/modules'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import AppHeader from '@/components/layout/AppHeader.vue'
import AppFooter from '@/components/layout/AppFooter.vue'
import { useRecommend } from '@/composables/useRecommend'
import { inheritors, newsList } from '@/mock/data'
import heroSlide0 from '@/assets/images/ceramic-hero.jpg'
import heroSlide1 from '@/assets/images/embroidery-hero.jpg'
import heroSlide2 from '@/assets/images/craft-hero.jpg'
import cardMuseumBg from '@/assets/images/chinese-art.jpg'
import cardCustomBg from '@/assets/images/traditional-craft.jpg'
import cardLiveBg from '@/assets/images/pottery-hands.jpg'
import cardCharityBg from '@/assets/images/craft-hero.jpg'
import 'swiper/css'
import 'swiper/css/pagination'
import 'swiper/css/effect-fade'

const router = useRouter()
const HeritageMap = defineAsyncComponent(() => import('@/components/home/HeritageMap.vue'))

const { recommended, dailyInheritor, recordView } = useRecommend()

const swiperModules = [Autoplay, Pagination, EffectFade]
const heroOpacity = ref(1)
const heroScale = ref(1)
const statsAnimated = ref(false)
const activeSlideIndex = ref(0)
const mapSectionRef = ref<HTMLElement | null>(null)
const shouldLoadMap = ref(false)

const slides = [
  {
    image: heroSlide0,
    overlay: 'from-[#2d0a0a]/55 via-[#3d1414]/25 to-transparent',
    accent: '#D4AF37',
    title: '让千年技艺', titleHighlight: '触手可及',
    subtitle: '中国首个非遗数字活态传承全链路平台',
    btn: '探索非遗商城',
    btnIcon: '→',
  },
  {
    image: heroSlide1,
    overlay: 'from-[#2d1508]/55 via-[#3d1f0f]/25 to-transparent',
    accent: '#C8A96E',
    title: '每一件作品都有', titleHighlight: '传承人的温度',
    subtitle: '国家级非遗传承人亲制，可溯源的匠心之作',
    btn: '了解传承人',
    btnIcon: '→',
  },
  {
    image: heroSlide2,
    overlay: 'from-[#1a0a10]/55 via-[#2d1018]/25 to-transparent',
    accent: '#C8102E',
    title: '定制你的专属', titleHighlight: '非遗艺术品',
    subtitle: '与传承人面对面沟通，打造独一无二的传世之作',
    btn: '进入定制工坊',
    btnIcon: '→',
  },
]

const categories = [
  { name: '陶瓷', icon: '🏺', desc: '千年窑火', color: '#C8102E', bg: 'from-red-500 to-orange-600' },
  { name: '刺绣', icon: '🧵', desc: '以针作画', color: '#D946A0', bg: 'from-pink-500 to-rose-600' },
  { name: '木雕', icon: '🪵', desc: '化木为神', color: '#B45309', bg: 'from-amber-600 to-yellow-700' },
  { name: '玉雕', icon: '💎', desc: '因材施艺', color: '#059669', bg: 'from-emerald-500 to-green-700' },
  { name: '景泰蓝', icon: '🔮', desc: '宫廷绝技', color: '#2563EB', bg: 'from-blue-500 to-indigo-700' },
  { name: '金属工艺', icon: '⚜️', desc: '千锤百炼', color: '#D97706', bg: 'from-yellow-500 to-amber-700' },
  { name: '织锦', icon: '🏮', desc: '寸锦寸金', color: '#DC2626', bg: 'from-red-600 to-purple-700' },
  { name: '紫砂', icon: '🫖', desc: '壶中乾坤', color: '#57534E', bg: 'from-stone-400 to-stone-700' },
]

const featuredInheritors = inheritors.slice(0, 6)
const news = newsList.slice(0, 4)

const stats = [
  { value: 1572, label: '国家级非遗项目', suffix: '项', icon: '📜' },
  { value: 3068, label: '国家级传承人', suffix: '位', icon: '👤' },
  { value: 43, label: '世界级非遗', suffix: '项', icon: '🌏' },
  { value: 10, label: '平台注册用户', suffix: '万+', icon: '👥' },
]

const timeline = [
  { era: '新石器', year: '约8000年前', event: '彩陶文化兴起，先民开始制作陶器', icon: '🏺', color: '#C8102E' },
  { era: '商周', year: '约3000年前', event: '青铜器铸造达到巅峰，玉器礼制形成', icon: '🔔', color: '#B45309' },
  { era: '秦汉', year: '约2200年前', event: '丝绸织造成熟，漆器工艺发展', icon: '🧵', color: '#DC2626' },
  { era: '唐宋', year: '约1400年前', event: '陶瓷黄金时代，唐三彩、青瓷百花齐放', icon: '🏺', color: '#059669' },
  { era: '元明', year: '约700年前', event: '青花瓷问世，景泰蓝本土化', icon: '🔮', color: '#2563EB' },
  { era: '清代', year: '约300年前', event: '工艺美术集大成，四大名绣鼎盛', icon: '💎', color: '#7C3AED' },
  { era: '近现代', year: '约100年前', event: '2006年首批国家级非遗名录公布', icon: '📜', color: '#D97706' },
  { era: '数字时代', year: '现在', event: '数字化技术赋能非遗传承与创新', icon: '💻', color: '#0891B2' },
]

// GSAP ScrollTrigger
gsap.registerPlugin(ScrollTrigger)

let scrollTriggers: ScrollTrigger[] = []
let mapObserver: IntersectionObserver | null = null

onMounted(() => {
  // Hero parallax: 滚动时透明度降低 + 缩放
  ScrollTrigger.create({
    trigger: '.hero-section',
    start: 'top top',
    end: 'bottom top',
    scrub: 1,
    onUpdate(self) {
      heroOpacity.value = 1 - self.progress * 0.85
      heroScale.value = 1 + self.progress * 0.08
    },
  })

  // Stats 动画触发
  ScrollTrigger.create({
    trigger: '.stats-bar',
    start: 'top 80%',
    onEnter: () => { statsAnimated.value = true },
  })

  // 收藏所有 ScrollTrigger 以便卸载
  scrollTriggers = ScrollTrigger.getAll()

  if (mapSectionRef.value) {
    mapObserver = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          shouldLoadMap.value = true
          mapObserver?.disconnect()
          mapObserver = null
        }
      },
      { rootMargin: '480px 0px' },
    )
    mapObserver.observe(mapSectionRef.value)
  }
})

onUnmounted(() => {
  scrollTriggers.forEach(st => st.kill())
  mapObserver?.disconnect()
})

const onSlideChange = (swiper: any) => {
  activeSlideIndex.value = swiper.activeIndex
}

const goProduct = (id: string) => {
  recordView(id)
  router.push(`/product/${id}`)
}
const goShop = () => router.push('/shop')
const goHeritage = (id: string) => router.push(`/heritage/${id}`)
const goMuseum = () => router.push('/museum')

// 3D card tilt
const tiltCards = ref<Map<string, { x: number; y: number }>>(new Map())
const handleCardMouseMove = (id: string, e: MouseEvent) => {
  const el = e.currentTarget as HTMLElement
  const rect = el.getBoundingClientRect()
  const x = ((e.clientX - rect.left) / rect.width - 0.5) * 2
  const y = ((e.clientY - rect.top) / rect.height - 0.5) * 2
  tiltCards.value.set(id, { x: y * -12, y: x * 12 })
}
const handleCardMouseLeave = (id: string) => {
  tiltCards.value.set(id, { x: 0, y: 0 })
}
const getTilt = (id: string) => {
  const t = tiltCards.value.get(id)
  return t ? `perspective(1000px) rotateX(${t.x}deg) rotateY(${t.y}deg) scale3d(1.02,1.02,1.02)` : ''
}
</script>

<template>
  <div class="min-h-screen bg-[var(--color-rice)]">
    <AppHeader />

    <!-- ===== Hero 全屏轮播 ===== -->
    <section class="hero-section relative h-screen min-h-[650px] max-h-[950px] overflow-hidden">
      <Swiper
        :modules="swiperModules"
        :slides-per-view="1"
        :effect="'fade'"
        :fade-effect="{ crossFade: true }"
        :autoplay="{ delay: 5000, disableOnInteraction: false }"
        :pagination="{ clickable: true, el: '.swiper-pagination' }"
        :loop="true"
        :speed="1200"
        class="h-full w-full"
        @swiper="(s: any) => onSlideChange(s)"
        @slide-change="(s: any) => onSlideChange(s)"
      >
        <SwiperSlide
          v-for="(slide, i) in slides"
          :key="i"
          class="!h-full"
        >
          <div class="absolute inset-0 overflow-hidden" :style="{ transform: `scale(${heroScale})` }">
            <div :class="['absolute inset-0 bg-gradient-to-r z-10', slide.overlay]" />
            <img :src="slide.image" class="absolute inset-0 w-full h-full object-cover" alt="" />
            <div class="absolute inset-0 hero-pattern opacity-[0.04] z-10"></div>
            <div class="absolute inset-0 z-20 flex items-center">
              <div class="container-page">
                <div class="max-w-2xl" :style="{ opacity: heroOpacity }">
                  <h1 class="text-5xl md:text-7xl font-bold mb-3 leading-tight text-white hero-text-shadow" style="font-family: var(--font-title)">
                    {{ slide.title }}
                  </h1>
                  <h1 class="text-5xl md:text-7xl font-bold mb-8 leading-tight text-gradient-gold" style="font-family: var(--font-title)">
                    {{ slide.titleHighlight }}
                  </h1>
                  <p class="text-xl md:text-2xl text-white/85 mb-12 max-w-xl font-medium hero-text-shadow leading-relaxed">{{ slide.subtitle }}</p>
                  <div class="flex gap-5">
                    <button class="px-10 py-4 bg-[var(--color-primary)] text-white rounded-full font-bold text-lg shadow-[0_4px_24px_rgba(200,16,46,0.5)] hover:shadow-[0_6px_36px_rgba(200,16,46,0.7)] transition-all duration-500 hover:-translate-y-1.5 active:scale-95 flex items-center gap-2" @click="goShop">
                      {{ slide.btn }}
                      <span class="text-xl">{{ slide.btnIcon }}</span>
                    </button>
                    <button class="px-10 py-4 border-2 border-white/60 text-white rounded-full font-bold text-lg hover:bg-white/15 hover:border-white hover:shadow-[0_0_30px_rgba(255,255,255,0.15)] transition-all duration-500 hover:-translate-y-1.5 active:scale-95 flex items-center gap-2" @click="goMuseum">
                      云游博物馆
                      <span class="text-xl">→</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </SwiperSlide>
      </Swiper>

      <!-- 中式祥云装饰 -->
      <div class="absolute top-16 right-12 z-10 opacity-20 animate-float-slow pointer-events-none hidden lg:block">
        <svg width="180" height="120" viewBox="0 0 180 120" fill="none">
          <path d="M30 80 Q50 40 80 50 Q100 30 120 45 Q140 25 160 40" stroke="#D4AF37" stroke-width="1.5" fill="none" opacity="0.6"/>
          <path d="M20 95 Q45 60 70 68 Q95 50 115 62" stroke="#D4AF37" stroke-width="1" fill="none" opacity="0.4"/>
          <circle cx="80" cy="48" r="2" fill="#D4AF37" opacity="0.5"/>
          <circle cx="120" cy="42" r="1.5" fill="#D4AF37" opacity="0.4"/>
        </svg>
      </div>

      <!-- 轮播指示器与计数器 -->
      <div class="absolute bottom-10 left-0 right-0 z-30 flex items-center justify-center gap-6">
        <div class="swiper-pagination-container flex items-center gap-3">
          <span class="text-white/60 text-sm font-mono tabular-nums">{{ activeSlideIndex + 1 }}</span>
          <div class="swiper-pagination flex items-center gap-2" />
          <span class="text-white/60 text-sm font-mono tabular-nums">{{ slides.length }}</span>
        </div>
      </div>

      <!-- 向下滚动箭头 -->
      <div class="absolute bottom-6 left-1/2 -translate-x-1/2 z-30 animate-float">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" opacity="0.6">
          <path d="M12 5v14M5 12l7 7 7-7"/>
        </svg>
      </div>
    </section>

    <!-- ===== 数据统计条 ===== -->
    <section class="stats-bar relative -mt-1 bg-gradient-to-r from-[#2d1414] via-[#3d1a1a] to-[#2d1414] text-white py-10 border-b border-[#D4AF37]/20">
      <div class="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#D4AF37]/50 to-transparent" />
      <div class="container-page">
        <div class="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          <div
v-for="(s, i) in stats" :key="s.label"
            :class="['py-3 transition-all duration-700', statsAnimated ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4']"
            :style="{ transitionDelay: i * 0.1 + 's' }"
          >
            <div class="text-3xl md:text-4xl font-bold text-gradient-gold mb-2" style="font-family: var(--font-title)">{{ s.value.toLocaleString() }}<span class="text-xl">{{ s.suffix }}</span></div>
            <div class="text-sm text-[#C8A96E]/70 font-medium">{{ s.label }}</div>
          </div>
        </div>
      </div>
    </section>

    <!-- ===== 非遗地图 ===== -->
    <section ref="mapSectionRef" class="py-20 bg-white relative">
      <div class="container-page">
        <div v-reveal class="text-center mb-10 reveal-up">
          <h2 class="text-4xl font-bold mb-3" style="font-family: var(--font-title)">非遗分布地图</h2>
          <p class="text-gray-500 text-lg">点击省份查看当地非遗项目详情</p>
          <div class="divider-pattern w-24 mx-auto mt-4" />
        </div>
        <div v-reveal class="reveal-scale">
          <HeritageMap v-if="shouldLoadMap" />
          <div v-else class="w-full h-[550px] rounded-2xl bg-gray-50 skeleton" />
        </div>
      </div>
    </section>

    <!-- ===== 分类导航 ===== -->
    <section class="py-20 pattern-cloud relative overflow-hidden">
      <!-- 墨迹装饰 -->
      <div class="ink-blob w-96 h-96 bg-[var(--color-primary)] -top-20 -left-20" />
      <div class="ink-blob w-80 h-80 bg-[var(--color-celadon)] -bottom-20 -right-20" />

      <div class="container-page relative z-10">
        <div v-reveal class="text-center mb-14 reveal-up">
          <h2 class="text-4xl font-bold mb-3" style="font-family: var(--font-title)">非遗技艺门类</h2>
          <p class="text-gray-500 text-lg">探索中华千年技艺，发现你感兴趣的非遗世界</p>
          <div class="divider-pattern w-24 mx-auto mt-4" />
        </div>

        <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          <div
            v-for="(cat, i) in categories" :key="cat.name"
            v-reveal
            :class="['group cursor-pointer bg-white rounded-2xl p-6 text-center transition-all duration-500 hover:-translate-y-2 reveal-up delay-' + (i % 4 + 1)]"
            :style="{ borderTop: `3px solid ${cat.color}` }"
            @click="goShop"
          >
            <div :class="['w-16 h-16 mx-auto mb-4 rounded-2xl flex items-center justify-center text-2xl bg-gradient-to-br shadow-lg group-hover:scale-110 transition-transform duration-500 group-hover:shadow-xl', cat.bg]">
              {{ cat.icon }}
            </div>
            <h3 class="font-bold text-gray-800 mb-1">{{ cat.name }}</h3>
            <p class="text-xs text-gray-400 group-hover:text-[var(--color-primary)] transition-colors">{{ cat.desc }}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- ===== 匠心推荐 ===== -->
    <section class="py-20 bg-white relative">
      <div class="container-page">
        <div v-reveal class="flex items-end justify-between mb-12 reveal-up">
          <div>
            <h2 class="text-4xl font-bold mb-2" style="font-family: var(--font-title)">今日匠心推荐</h2>
            <p class="text-gray-500">大师手作，件件臻品</p>
          </div>
          <button class="group flex items-center gap-2 text-[var(--color-primary)] font-bold hover:gap-3 transition-all" @click="goShop">
            查看全部
            <span class="group-hover:translate-x-1 transition-transform">→</span>
          </button>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          <div
            v-for="(product, i) in recommended" :key="product.id"
            v-reveal
            class="group cursor-pointer reveal-up"
            :class="'delay-' + (i % 3 + 1)"
            @click="goProduct(product.id)"
            @mousemove="handleCardMouseMove(product.id, $event)"
            @mouseleave="handleCardMouseLeave(product.id)"
          >
            <div
              class="bg-white rounded-2xl overflow-hidden transition-all duration-300 hover:shadow-xl"
              :style="{ transform: getTilt(product.id), transition: 'transform 0.1s ease-out, box-shadow 0.3s ease' }"
            >
              <div class="relative aspect-square overflow-hidden">
                <img
:src="product.images[0]" :alt="product.name"
                  class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                <div class="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                <div class="absolute top-4 left-4 flex gap-2">
                  <span class="bg-[var(--color-primary)] text-white text-xs px-3 py-1 rounded-full backdrop-blur-sm">{{ product.level }}</span>
                  <span class="bg-black/40 text-white text-xs px-3 py-1 rounded-full backdrop-blur-sm">{{ product.category }}</span>
                </div>
                <div class="absolute bottom-4 left-4 right-4 opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all duration-500">
                  <span class="bg-white/90 text-gray-800 text-sm px-4 py-2 rounded-full backdrop-blur-sm font-medium">查看详情</span>
                </div>
              </div>
              <div class="p-5">
                <h3 class="font-bold text-lg mb-1 group-hover:text-[var(--color-primary)] transition-colors line-clamp-1">{{ product.name }}</h3>
                <p class="text-sm text-gray-400 mb-3">{{ product.heritageName }} · {{ product.city }}</p>
                <div class="flex items-center justify-between">
                  <div class="flex items-baseline gap-2">
                    <span class="text-[var(--color-primary)] text-xl font-bold">¥{{ product.price.toLocaleString() }}</span>
                    <span class="text-gray-400 text-sm line-through">¥{{ product.originalPrice.toLocaleString() }}</span>
                  </div>
                  <span class="text-xs text-gray-400 flex items-center gap-1">
                    <span class="text-amber-400">★</span> {{ product.rating }}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- ===== 技艺图谱时间线 ===== -->
    <section class="py-20 gradient-rice-to-white">
      <div class="container-page">
        <div v-reveal class="text-center mb-14 reveal-up">
          <h2 class="text-4xl font-bold mb-3" style="font-family: var(--font-title)">中华技艺千年谱</h2>
          <p class="text-gray-500 text-lg">从远古到数字时代，非遗技艺的演变与传承</p>
          <div class="divider-pattern w-24 mx-auto mt-4" />
        </div>

        <div class="relative max-w-3xl mx-auto">
          <div
class="absolute left-4 md:left-1/2 top-0 bottom-0 w-0.5 md:-translate-x-px"
            style="background: linear-gradient(180deg, var(--color-primary), var(--color-gold), var(--color-celadon), var(--color-primary));" />

          <div
            v-for="(item, i) in timeline" :key="item.era"
            v-reveal
            :class="[
              'relative flex items-start gap-6 mb-10 md:mb-16 reveal-up',
              i % 2 === 0 ? 'md:flex-row' : 'md:flex-row-reverse'
            ]"
            :style="{ transitionDelay: i * 0.1 + 's' }"
          >
            <div
class="absolute left-4 md:left-1/2 w-5 h-5 rounded-full -translate-x-2.5 border-4 border-white shadow-lg z-10 transition-transform hover:scale-150"
              :style="{ backgroundColor: item.color }" />

            <div
:class="[
              'ml-12 md:ml-0 md:w-[calc(50%-2.5rem)]',
              i % 2 === 0 ? 'md:mr-auto md:text-right' : 'md:ml-auto'
            ]">
              <div
class="bg-white rounded-2xl p-6 shadow-md hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
                :style="{ borderLeft: i % 2 === 1 ? 'none' : '3px solid ' + item.color, borderRight: i % 2 === 0 ? 'none' : '3px solid ' + item.color }">
                <div class="flex items-center gap-3 mb-3" :class="i % 2 === 0 ? 'md:flex-row-reverse' : ''">
                  <span class="text-3xl">{{ item.icon }}</span>
                  <div>
                    <h3 class="font-bold text-lg" :style="{ color: item.color }">{{ item.era }}</h3>
                    <p class="text-xs text-gray-400">{{ item.year }}</p>
                  </div>
                </div>
                <p class="text-sm text-gray-600 leading-relaxed">{{ item.event }}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- ===== 每日一匠 ===== -->
    <section class="py-12 bg-gradient-to-r from-amber-50 via-white to-amber-50">
      <div class="container-page">
        <div v-reveal class="reveal-up">
          <div class="bg-white rounded-3xl shadow-lg overflow-hidden border border-amber-200/50">
            <div class="flex flex-col md:flex-row items-center gap-6 p-6 md:p-8">
              <div class="relative flex-shrink-0">
                <div class="w-24 h-24 rounded-full p-0.5 bg-gradient-to-br from-[var(--color-gold)] to-[var(--color-primary)]">
                  <img :src="dailyInheritor.avatar" :alt="dailyInheritor.name" class="w-full h-full rounded-full object-cover border-3 border-white" />
                </div>
                <div class="absolute -top-2 -right-2 bg-[var(--color-primary)] text-white text-xs px-2.5 py-1 rounded-full font-bold">每日一匠</div>
              </div>
              <div class="flex-1 text-center md:text-left">
                <h3 class="text-xl font-bold mb-1">{{ dailyInheritor.name }}</h3>
                <p class="text-sm text-gray-500 mb-2">{{ dailyInheritor.title }} · {{ dailyInheritor.category }} · 从业{{ dailyInheritor.experience }}年</p>
                <p class="text-sm text-gray-600 line-clamp-2">{{ dailyInheritor.intro.slice(0, 120) }}...</p>
              </div>
              <button class="flex-shrink-0 px-6 py-3 bg-[var(--color-primary)] text-white rounded-full font-bold hover:shadow-lg transition-all hover:-translate-y-1" @click="goHeritage(dailyInheritor.id)">
                了解TA →
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- ===== 传承人风采 ===== -->
    <section class="py-20 bg-white">
      <div class="container-page">
        <div v-reveal class="flex items-end justify-between mb-12 reveal-up">
          <div>
            <h2 class="text-4xl font-bold mb-2" style="font-family: var(--font-title)">传承人风采</h2>
            <p class="text-gray-500">以匠心守初心，致敬每一位非遗守护者</p>
          </div>
          <button class="group flex items-center gap-2 text-[var(--color-primary)] font-bold hover:gap-3 transition-all" @click="goHeritage('')">
            查看全部
            <span class="group-hover:translate-x-1 transition-transform">→</span>
          </button>
        </div>

        <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          <div
            v-for="(inh, i) in featuredInheritors" :key="inh.id"
            v-reveal
            :class="['group cursor-pointer reveal-up delay-' + (i % 6 + 1)]"
            @click="goHeritage(inh.id)"
          >
            <div class="bg-white rounded-2xl p-5 text-center border border-gray-100 transition-all duration-500 hover:shadow-xl hover:-translate-y-2 hover:border-[var(--color-gold)]/30">
              <div class="relative inline-block mb-4">
                <div class="w-20 h-20 mx-auto rounded-full p-0.5 bg-gradient-to-br from-[var(--color-gold)] to-[var(--color-primary)]">
                  <img :src="inh.avatar" :alt="inh.name" class="w-full h-full rounded-full object-cover border-2 border-white" />
                </div>
                <div v-if="inh.isLive" class="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full border-2 border-white animate-pulse" />
              </div>
              <h3 class="font-bold text-sm mb-1">{{ inh.name }}</h3>
              <p class="text-xs text-gray-500 mb-1">{{ inh.category }} · {{ inh.level }}</p>
              <p class="text-xs text-[var(--color-gold)]">从业{{ inh.experience }}年</p>
              <div class="flex items-center justify-center gap-1 mt-3 text-xs text-gray-400">
                <span class="text-amber-400">★</span> {{ inh.rating }}
                <span class="mx-1">·</span>
                <span>{{ (inh.followers / 10000).toFixed(1) }}万关注</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- ===== 文化资讯 ===== -->
    <section class="py-20 pattern-water">
      <div class="container-page">
        <div v-reveal class="text-center mb-14 reveal-up">
          <h2 class="text-4xl font-bold mb-3" style="font-family: var(--font-title)">文化资讯</h2>
          <p class="text-gray-500 text-lg">非遗最新动态与传承人故事</p>
          <div class="divider-pattern w-24 mx-auto mt-4" />
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <div
            v-for="(item, i) in news" :key="item.id"
            v-reveal
            :class="['group cursor-pointer bg-white rounded-2xl overflow-hidden transition-all duration-500 hover:-translate-y-2 hover:shadow-xl reveal-up delay-' + (i + 1)]"
          >
            <div class="aspect-video overflow-hidden relative">
              <img :src="item.cover" :alt="item.title" class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
              <div class="absolute top-3 left-3">
                <span class="bg-[var(--color-primary)]/90 text-white text-xs px-2.5 py-1 rounded-full backdrop-blur-sm">{{ item.category }}</span>
              </div>
            </div>
            <div class="p-5">
              <h3 class="font-bold text-sm mb-3 line-clamp-2 group-hover:text-[var(--color-primary)] transition-colors leading-relaxed">{{ item.title }}</h3>
              <div class="flex items-center justify-between text-xs text-gray-400">
                <div class="flex items-center gap-2">
                  <span>{{ item.author }}</span>
                </div>
                <span>{{ item.publishTime }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- ===== 四大入口 ===== -->
    <section class="py-20 bg-white">
      <div class="container-page">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div
            v-for="(card, i) in [
              { title: '非遗数字博物馆', desc: '3D复原失传技艺，沉浸式探索千年文化', icon: '🏛️', bg: cardMuseumBg, route: '/museum' },
              { title: '定制工坊', desc: '与传承人面对面，打造专属非遗艺术品', icon: '🎨', bg: cardCustomBg, route: '/custom' },
              { title: '技艺直播课堂', desc: '跟着传承人学手艺，免费大师课等你来', icon: '📡', bg: cardLiveBg, route: '/live' },
              { title: '非遗公益', desc: '一元捐公益行动，让非遗传承更有温度', icon: '💝', bg: cardCharityBg, route: '/charity' },
            ]" :key="card.title"
            v-reveal
            :class="['relative rounded-3xl overflow-hidden h-72 cursor-pointer group reveal-up delay-' + (i + 1)]"
            @click="router.push(card.route)"
          >
            <img :src="card.bg" class="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000" alt="" />
            <div class="absolute inset-0 bg-gradient-to-r from-black/75 via-black/45 to-transparent group-hover:from-black/65 transition-colors duration-500" />
            <div class="absolute inset-0 flex items-center p-10">
              <div class="text-white">
                <span class="text-4xl mb-4 block group-hover:scale-110 transition-transform duration-500">{{ card.icon }}</span>
                <h3 class="text-2xl font-bold mb-2">{{ card.title }}</h3>
                <p class="text-white/70 text-sm mb-6">{{ card.desc }}</p>
                <span class="inline-flex items-center gap-2 px-5 py-2.5 bg-white/20 backdrop-blur-sm rounded-full text-sm font-medium group-hover:bg-white/30 transition-all duration-300 border border-white/20">
                  立即体验
                  <span class="group-hover:translate-x-1 transition-transform">→</span>
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <AppFooter />
  </div>
</template>

<style>
/* 中式暗纹 — 万字不断头 + 冰裂纹 */
.hero-pattern {
  background-image: url("data:image/svg+xml,%3Csvg width='80' height='80' viewBox='0 0 80 80' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M10 40 L30 40 L30 10 M40 10 L40 30 L70 30 M70 40 L40 40 L40 70 M30 70 L30 40 L10 40' fill='none' stroke='%23D4AF37' stroke-width='0.8' opacity='0.6'/%3E%3Ccircle cx='15' cy='15' r='1.5' fill='%23D4AF37' opacity='0.4'/%3E%3Ccircle cx='65' cy='15' r='1.5' fill='%23D4AF37' opacity='0.4'/%3E%3Ccircle cx='15' cy='65' r='1.5' fill='%23D4AF37' opacity='0.4'/%3E%3Ccircle cx='65' cy='65' r='1.5' fill='%23D4AF37' opacity='0.4'/%3E%3C/svg%3E");
  background-repeat: repeat;
  background-size: 80px 80px;
}

/* Swiper 全屏铺满修正 */
.hero-section .swiper,
.hero-section .swiper-wrapper,
.hero-section .swiper-slide {
  height: 100% !important;
}

/* Swiper 分页器定制 — 中式精致风 */
.swiper-pagination {
  display: flex;
  align-items: center;
  gap: 8px;
}
.swiper-pagination .swiper-pagination-bullet {
  width: 8px;
  height: 8px;
  background: rgba(255, 255, 255, 0.45);
  opacity: 1;
  transition: all 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94);
  margin: 0;
}
.swiper-pagination .swiper-pagination-bullet:hover {
  background: rgba(255, 255, 255, 0.8);
}
.swiper-pagination .swiper-pagination-bullet-active {
  background: #D4AF37;
  width: 28px;
  border-radius: 4px;
  box-shadow: 0 0 12px rgba(212, 175, 55, 0.5);
}
.swiper-pagination-container {
  background: rgba(0, 0, 0, 0.3);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 40px;
  padding: 8px 20px;
}
</style>
