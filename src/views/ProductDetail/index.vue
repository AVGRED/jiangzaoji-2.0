<script setup lang="ts">
import { defineAsyncComponent, ref, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AppHeader from '@/components/layout/AppHeader.vue'
import AppFooter from '@/components/layout/AppFooter.vue'
import { useCartStore } from '@/stores/cart'
import { useCommerceStore } from '@/stores/commerce'
import { useRecommend } from '@/composables/useRecommend'
import { useQuiz } from '@/composables/useQuiz'
import { products } from '@/mock/products'
import { inheritors } from '@/mock/data'

const route = useRoute()
const router = useRouter()
const Product3DViewer = defineAsyncComponent(() => import('@/components/product/Product3DViewer.vue'))
const ARViewer = defineAsyncComponent(() => import('@/components/product/ARViewer.vue'))
const cartStore = useCartStore()
const commerceStore = useCommerceStore()
const { recordView } = useRecommend()

const product = computed(() => {
  const p = products.find(p => p.id === route.params.id)
  if (p) recordView(p.id)
  return p
})
const inheritor = computed(() => product.value ? inheritors.find(h => h.id === product.value!.heritageId) : null)

// 图片查看
const rotateX = ref(0)
const rotateY = ref(0)
const glareX = ref(50)
const glareY = ref(50)
const isDragging = ref(false)
const currentImageIndex = ref(0)
const isZoomed = ref(false)
const autoRotate = ref(true)
const view3D = ref(false)

const handleMouseMove = (e: MouseEvent) => {
  const rect = (e.currentTarget as HTMLElement).getBoundingClientRect()
  const centerX = rect.width / 2
  const centerY = rect.height / 2
  const relX = e.clientX - rect.left
  const relY = e.clientY - rect.top
  glareX.value = (relX / rect.width) * 100
  glareY.value = (relY / rect.height) * 100
  if (isDragging.value) {
    rotateY.value = ((relX - centerX) / centerX) * 25
    rotateX.value = -((relY - centerY) / centerY) * 25
  } else if (!autoRotate.value) {
    rotateY.value = ((relX - centerX) / centerX) * 15
    rotateX.value = -((relY - centerY) / centerY) * 15
  }
}

const handleMouseDown = () => { isDragging.value = true; autoRotate.value = false }
const handleMouseUp = () => { isDragging.value = false }
const handleMouseLeave = () => { isDragging.value = false; if (!autoRotate.value) { rotateX.value = 0; rotateY.value = 0 } }
const toggleAutoRotate = () => { autoRotate.value = !autoRotate.value; if (autoRotate.value) { rotateX.value = 0; rotateY.value = 0 } }

const quantity = ref(1)
const showCartToast = ref(false)
const isCollected = computed(() => product.value ? commerceStore.isCollected(`product-${product.value.id}`) : false)
const addToCart = () => {
  if (!product.value) return
  cartStore.addItem({
    productId: product.value.id, productName: product.value.name,
    productImage: product.value.images[0], price: product.value.price,
    quantity: quantity.value, heritageId: product.value.heritageId,
    heritageName: product.value.heritageName,
  })
  showCartToast.value = true
  setTimeout(() => showCartToast.value = false, 2500)
}
const buyNow = () => {
  if (!product.value) return
  addToCart()
  cartStore.setSelected([product.value.id])
  router.push('/cart')
}
const goHeritage = (id: string) => router.push(`/heritage/${id}`)
const goCustom = () => router.push('/custom')
const toggleCollect = () => {
  if (!product.value) return
  commerceStore.toggleCollection({
    id: `product-${product.value.id}`,
    type: 'product',
    name: product.value.name,
    image: product.value.images[0],
    target: `/product/${product.value.id}`,
  })
}

const showAR = ref(false)
const isKnocking = ref(false)
const handleKnock = () => {
  isKnocking.value = true
  setTimeout(() => isKnocking.value = false, 600)
}
const showCertificate = ref(false)

const {
  currentQuestion,
  answered: quizAnswered,
  correct: quizCorrect,
  totalScore,
  showScoreAnim,
  progress,
  answer: answerQuiz,
  nextQuestion,
} = useQuiz()

const activeTab = ref('detail')
</script>

<template>
  <div class="min-h-screen bg-[var(--color-rice)]">
    <AppHeader />
    <div v-if="product" class="pt-20 pb-16">
      <div class="container-page">
        <div class="flex items-center gap-2 text-sm text-gray-400 mb-8 reveal-up">
          <router-link to="/" class="hover:text-[var(--color-primary)] transition-colors">首页</router-link>
          <span class="text-gray-300">/</span>
          <router-link to="/shop" class="hover:text-[var(--color-primary)] transition-colors">非遗商城</router-link>
          <span class="text-gray-300">/</span>
          <span class="text-gray-600 font-medium">{{ product.name }}</span>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-2 gap-10 mb-16">
          <!-- 左侧展示区 -->
          <div class="reveal-left">
            <!-- 模式切换 -->
            <div class="flex bg-gray-100 rounded-full p-1 mb-4 w-fit">
              <button
                :class="['px-5 py-2 rounded-full text-sm font-medium transition-all', !view3D ? 'bg-white shadow-sm text-[var(--color-primary)]' : 'text-gray-500 hover:text-gray-700']"
                @click="view3D = false"
              >
                🖼 图片
              </button>
              <button
                :class="['px-5 py-2 rounded-full text-sm font-medium transition-all', view3D ? 'bg-white shadow-sm text-[var(--color-primary)]' : 'text-gray-500 hover:text-gray-700']"
                @click="view3D = true"
              >
                🔮 3D展示
              </button>
            </div>

            <!-- 3D 模式 -->
            <div v-if="view3D" class="rounded-3xl overflow-hidden shadow-lg">
              <Product3DViewer
                :image-url="product.images[0]"
                :category="product.category"
              />
            </div>

            <!-- 图片模式 -->
            <div v-else>
              <div
                class="relative aspect-square bg-white rounded-3xl overflow-hidden shadow-lg group"
                :class="{ 'cursor-grabbing': isDragging, 'cursor-grab': !isDragging }"
                @mousemove="handleMouseMove"
                @mousedown="handleMouseDown"
                @mouseup="handleMouseUp"
                @mouseleave="handleMouseLeave"
                @dblclick="isZoomed = !isZoomed"
              >
                <img
                  :src="product.images[currentImageIndex]"
                  :alt="product.name"
                  class="w-full h-full object-cover transition-all duration-300"
                  :style="{
                    transform: `perspective(1200px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(${isZoomed ? 1.6 : 1})`,
                    transformOrigin: 'center center',
                  }"
                />
                <div
                  class="absolute inset-0 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                  :style="{ background: `radial-gradient(circle at ${glareX}% ${glareY}%, rgba(255,255,255,0.3) 0%, transparent 60%)` }"
                />
                <div class="absolute top-4 right-4 flex flex-col gap-2">
                  <button
                    :class="['w-10 h-10 rounded-full flex items-center justify-center backdrop-blur-md transition-all text-sm', autoRotate ? 'bg-[var(--color-primary)] text-white' : 'bg-white/80 text-gray-600']"
                    title="自动旋转"
                    @click.stop="toggleAutoRotate"
                  >
                    🔄
                  </button>
                  <button
                    :class="['w-10 h-10 rounded-full flex items-center justify-center backdrop-blur-md transition-all text-sm', isZoomed ? 'bg-[var(--color-primary)] text-white' : 'bg-white/80 text-gray-600']"
                    title="放大"
                    @click.stop="isZoomed = !isZoomed"
                  >
                    🔍
                  </button>
                </div>
                <button
                  v-if="product.category === '陶瓷' || product.category === '紫砂'"
                  :class="['absolute bottom-4 right-4 bg-white/90 text-gray-700 text-sm px-5 py-2.5 rounded-full shadow-lg hover:bg-white transition-all backdrop-blur-sm hover:scale-105', isKnocking ? 'animate-pulse' : '']"
                  @click.stop="handleKnock"
                >
                  👆 敲一敲听声音
                </button>
                <button
                  class="absolute bottom-4 left-4 bg-[var(--color-primary)]/90 text-white text-sm px-5 py-2.5 rounded-full shadow-lg hover:bg-[var(--color-primary)] transition-all backdrop-blur-sm hover:scale-105"
                  @click.stop="showAR = true"
                >
                  📱 AR试摆
                </button>
              </div>
              <div class="flex gap-3 mt-4">
                <button
                  v-for="(img, i) in product.images"
                  :key="i"
                  :class="['w-20 h-20 rounded-xl overflow-hidden transition-all duration-300 hover:scale-105', i === currentImageIndex ? 'ring-2 ring-[var(--color-primary)] ring-offset-2' : 'opacity-60 hover:opacity-100']"
                  @click="currentImageIndex = i"
                >
                  <img :src="img" class="w-full h-full object-cover" :alt="'缩略图' + (i + 1)" />
                </button>
              </div>
            </div>
          </div>

          <!-- 右侧：商品信息 -->
          <div class="reveal-right space-y-6">
            <div>
              <div class="flex items-center gap-2 mb-3">
                <span class="bg-[var(--color-primary)] text-white text-xs px-3 py-1.5 rounded-full font-medium">{{ product.level }}</span>
                <span class="bg-gray-100 text-gray-600 text-xs px-3 py-1.5 rounded-full font-medium">{{ product.category }}</span>
                <span v-if="product.isAuction" class="bg-amber-500 text-white text-xs px-3 py-1.5 rounded-full font-medium">拍卖</span>
              </div>
              <h1 class="text-3xl font-bold mb-2 leading-tight" style="font-family: var(--font-title)">{{ product.name }}</h1>
              <p class="text-gray-500">{{ product.heritageName }} · {{ product.province }}{{ product.city }}</p>
            </div>

            <div class="bg-gradient-to-br from-red-50 to-amber-50 rounded-2xl p-6 border border-red-100/50">
              <div class="flex items-baseline gap-3 mb-3">
                <span class="text-[var(--color-primary)] text-4xl font-bold">¥{{ product.price.toLocaleString() }}</span>
                <span class="text-gray-400 line-through text-lg">¥{{ product.originalPrice.toLocaleString() }}</span>
                <span class="bg-green-100 text-green-700 text-sm px-3 py-1 rounded-full font-medium">省 ¥{{ (product.originalPrice - product.price).toLocaleString() }}</span>
              </div>
              <div class="flex items-center gap-5 text-sm text-gray-500">
                <span>📦 销量 {{ product.sales }}</span>
                <span>⭐ {{ product.rating }} 分</span>
                <span>📋 库存 {{ product.stock }}件</span>
                <span>⏱ 定制 {{ product.customDays }}天</span>
              </div>
            </div>

            <div
              v-if="inheritor"
              class="flex items-center gap-4 p-4 bg-white rounded-2xl shadow-sm cursor-pointer hover:shadow-md transition-all duration-300 border border-gray-100 hover:border-[var(--color-gold)]/30 group"
              @click="goHeritage(inheritor.id)"
            >
              <img :src="inheritor.avatar" :alt="inheritor.name" class="w-14 h-14 rounded-full object-cover ring-2 ring-[var(--color-gold)]" />
              <div class="flex-1">
                <h4 class="font-bold">{{ inheritor.name }}</h4>
                <p class="text-xs text-gray-500">{{ inheritor.title }} · 从业{{ inheritor.experience }}年</p>
                <p class="text-xs text-[var(--color-gold)]">★ {{ inheritor.rating }} · {{ (inheritor.followers / 10000).toFixed(1) }}万关注</p>
              </div>
              <span class="text-gray-300 text-xl group-hover:translate-x-1 transition-transform">→</span>
            </div>

            <div class="flex flex-wrap gap-2">
              <span v-for="tag in product.tags" :key="tag" class="bg-gray-100 text-gray-600 text-xs px-3.5 py-1.5 rounded-full hover:bg-[var(--color-primary)] hover:text-white transition-colors cursor-default">{{ tag }}</span>
            </div>

            <div class="flex items-center gap-4">
              <span class="text-sm text-gray-600 font-medium">数量</span>
              <div class="flex items-center border-2 border-gray-200 rounded-full overflow-hidden">
                <button class="w-10 h-10 text-gray-500 hover:text-[var(--color-primary)] hover:bg-red-50 transition-colors text-lg" @click="quantity = Math.max(1, quantity - 1)">−</button>
                <span class="w-12 text-center font-bold text-sm">{{ quantity }}</span>
                <button class="w-10 h-10 text-gray-500 hover:text-[var(--color-primary)] hover:bg-red-50 transition-colors text-lg" @click="quantity = Math.min(product.stock, quantity + 1)">+</button>
              </div>
            </div>

            <div class="flex gap-3 pt-2">
              <button class="flex-1 py-3.5 border-2 border-[var(--color-primary)] text-[var(--color-primary)] rounded-full font-bold hover:bg-[var(--color-primary)] hover:text-white transition-all duration-300 active:scale-95" @click="addToCart">加入购物车</button>
              <button class="flex-1 py-3.5 bg-[var(--color-primary)] text-white rounded-full font-bold hover:bg-[var(--color-primary-dark)] hover:shadow-lg transition-all duration-300 active:scale-95" @click="buyNow">立即购买</button>
              <button class="flex-1 py-3.5 bg-gradient-to-r from-amber-500 to-yellow-500 text-white rounded-full font-bold hover:shadow-lg transition-all duration-300 active:scale-95" @click="goCustom">立即定制</button>
            </div>
            <button
              class="w-full py-3 rounded-full border-2 font-bold transition-all"
              :class="isCollected ? 'border-red-200 bg-red-50 text-[var(--color-primary)]' : 'border-gray-200 text-gray-500 hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]'"
              @click="toggleCollect"
            >
              {{ isCollected ? '已收藏 · 点击取消' : '收藏这件作品' }}
            </button>

            <div
              v-if="product.digitalId"
              class="relative overflow-hidden bg-gradient-to-br from-amber-50 to-yellow-50 border-2 border-amber-200/50 rounded-2xl p-5 cursor-pointer hover:shadow-lg transition-all duration-300 group"
              @click="showCertificate = !showCertificate"
            >
              <div class="flex items-center gap-3 relative z-10">
                <span class="text-3xl group-hover:scale-110 transition-transform">🏅</span>
                <div class="flex-1">
                  <h4 class="font-bold text-amber-800">数字溯源证书</h4>
                  <p class="text-xs text-amber-600 font-mono">{{ product.digitalId }}</p>
                </div>
                <span class="text-amber-400 transition-transform" :class="showCertificate ? 'rotate-180' : ''">▼</span>
              </div>
              <div v-if="showCertificate" class="mt-5 pt-5 border-t border-amber-200/50 relative z-10">
                <div class="bg-white rounded-xl p-5 text-center border-2 border-[var(--color-gold)] shadow-inner">
                  <h4 class="font-bold text-xl mb-3 text-gradient-gold" style="font-family: var(--font-title)">数字收藏证书</h4>
                  <div class="space-y-1.5 text-sm text-gray-600">
                    <p><span class="text-gray-400">作品</span> {{ product.name }}</p>
                    <p><span class="text-gray-400">传承人</span> {{ product.heritageName }}</p>
                    <p><span class="text-gray-400">区块链编号</span> <span class="font-mono text-xs">{{ product.digitalId }}</span></p>
                  </div>
                  <p class="text-xs text-green-600 mt-3 font-medium">✓ 已验证 · 不可篡改</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Tab切换 -->
        <div class="bg-white rounded-2xl shadow-sm mb-8 overflow-hidden reveal-up">
          <div class="flex border-b border-gray-100">
            <button
              v-for="tab in [{ id: 'detail', label: '作品详情' }, { id: 'craft', label: '技艺溯源' }, { id: 'quiz', label: '技艺问答' }]"
              :key="tab.id"
              :class="['flex-1 py-4 text-sm font-bold transition-all duration-300', activeTab === tab.id ? 'text-[var(--color-primary)] border-b-2 border-[var(--color-primary)] bg-red-50/50' : 'text-gray-500 hover:text-gray-700']"
              @click="activeTab = tab.id"
            >
              {{ tab.label }}
            </button>
          </div>

          <div v-if="activeTab === 'detail'" class="p-8 md:p-10">
            <p class="text-gray-700 leading-relaxed text-lg whitespace-pre-line">{{ product.description }}</p>
          </div>

          <div v-if="activeTab === 'craft'" class="p-8 md:p-10">
            <div v-if="product.craftProcess.length > 0" class="relative">
              <div class="absolute left-4 md:left-1/2 top-0 bottom-0 w-0.5 md:-translate-x-px bg-gradient-to-b from-[var(--color-primary)] via-[var(--color-gold)] to-[var(--color-celadon)]" />
              <div
                v-for="(step, i) in product.craftProcess"
                :key="step.step"
                :class="['relative flex items-start gap-6 mb-12', i % 2 === 0 ? 'md:flex-row' : 'md:flex-row-reverse']"
              >
                <div class="absolute left-4 md:left-1/2 w-10 h-10 bg-[var(--color-primary)] rounded-full -translate-x-5 flex items-center justify-center text-white font-bold z-10 shadow-lg text-sm">
                  {{ step.step }}
                </div>
                <div :class="['ml-14 md:ml-0 md:w-[calc(50%-3rem)]', i % 2 === 0 ? 'md:mr-auto' : 'md:ml-auto']">
                  <div class="bg-gray-50 rounded-2xl overflow-hidden hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
                    <img :src="step.image" :alt="step.title" class="w-full h-48 object-cover" />
                    <div class="p-5">
                      <div class="flex items-center justify-between mb-2">
                        <h3 class="font-bold text-lg">{{ step.title }}</h3>
                        <span class="text-xs text-[var(--color-primary)] bg-red-50 px-3 py-1 rounded-full font-medium">⏱ {{ step.duration }}</span>
                      </div>
                      <p class="text-sm text-gray-600 leading-relaxed">{{ step.description }}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div v-if="activeTab === 'quiz'" class="p-8 md:p-10">
            <div class="flex items-center justify-between mb-6">
              <h3 class="font-bold text-xl">🎯 技艺小知识</h3>
              <div class="flex items-center gap-4">
                <span class="text-sm text-gray-400">{{ progress.current }} / {{ progress.total }}</span>
                <span class="flex items-center gap-1 text-sm text-[var(--color-gold)] font-bold">
                  ⭐ {{ totalScore }} 积分
                  <transition name="page">
                    <span v-if="showScoreAnim" class="text-green-500 text-xs font-bold">+10</span>
                  </transition>
                </span>
              </div>
            </div>
            <div v-if="!quizAnswered">
              <p class="font-bold text-lg mb-6">{{ currentQuestion.q }}</p>
              <div class="grid grid-cols-2 gap-4">
                <button
                  v-for="(opt, i) in currentQuestion.options"
                  :key="i"
                  class="p-5 border-2 border-gray-200 rounded-2xl text-sm hover:border-[var(--color-primary)] hover:bg-red-50 transition-all duration-300 text-left font-medium hover:-translate-y-1"
                  @click="answerQuiz(i)"
                >
                  {{ ['A', 'B', 'C', 'D'][i] }}. {{ opt }}
                </button>
              </div>
            </div>
            <div v-else :class="['p-8 rounded-2xl text-center', quizCorrect ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200']">
              <span class="text-4xl block mb-3">{{ quizCorrect ? '🎉' : '😅' }}</span>
              <p class="font-bold text-lg mb-1">{{ quizCorrect ? `回答正确！+10积分` : `正确答案是 ${['A','B','C','D'][currentQuestion.answer]}.${currentQuestion.options[currentQuestion.answer]}` }}</p>
              <p class="text-sm text-gray-600 mb-4">{{ currentQuestion.explanation }}</p>
              <button
                class="px-6 py-2.5 bg-[var(--color-primary)] text-white rounded-full text-sm font-bold hover:shadow-lg transition-all"
                @click="nextQuestion"
              >
                下一题 →
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
    <AppFooter />

    <!-- Toast -->
    <transition name="page">
      <div v-if="showCartToast" class="fixed top-24 right-8 z-50 bg-white shadow-2xl rounded-2xl p-5 flex items-center gap-4 border border-gray-100">
        <div class="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center text-green-500 text-xl">✓</div>
        <div><p class="font-bold">已添加到购物车</p><p class="text-sm text-gray-500">{{ product?.name }}</p></div>
        <button class="ml-4 px-5 py-2 bg-[var(--color-primary)] text-white rounded-full text-sm font-bold hover:shadow-lg transition-all" @click="router.push('/cart')">去结算</button>
      </div>
    </transition>

    <ARViewer
      v-if="showAR && product"
      :image-url="product.images[0]"
      @close="showAR = false"
    />
  </div>
</template>
