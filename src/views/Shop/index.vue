<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AppHeader from '@/components/layout/AppHeader.vue'
import AppFooter from '@/components/layout/AppFooter.vue'
import { products } from '@/mock/products'
import {
  getHighlightParts,
  getSearchSuggestions,
  normalizeSearchText,
  saveSearchKeyword,
  searchProducts,
} from '@/utils/search'
import type { Product, ProductCategory } from '@/types'

const router = useRouter()
const route = useRoute()
const viewMode = ref<'grid' | 'list' | 'gallery'>('grid')
const selectedCategory = ref<ProductCategory | ''>('')
const selectedProvince = ref('')
const selectedLevel = ref('')
const selectedDifficulty = ref('')
const sortBy = ref<'default' | 'price-asc' | 'price-desc' | 'sales' | 'rating'>('default')
const getRouteSearchQuery = () => {
  const query = route.query.q
  if (Array.isArray(query)) return query[0] ?? ''
  return typeof query === 'string' ? query : ''
}
const searchQuery = ref(getRouteSearchQuery())

const categories: ProductCategory[] = ['陶瓷', '刺绣', '木雕', '玉雕', '漆器', '金属工艺', '织锦', '竹编', '剪纸', '泥塑', '皮影', '景泰蓝', '紫砂', '印染', '其他']
const provinces = ['江西省', '江苏省', '浙江省', '北京市', '贵州省', '四川省', '湖南省', '福建省', '河南省', '山东省', '河北省', '安徽省', '云南省']
const levels = ['国家级', '省级', '市级', '区级']

const trimmedSearchQuery = computed(() => searchQuery.value.trim())
const hasSearchQuery = computed(() => !!normalizeSearchText(searchQuery.value))
const searchResults = computed(() => searchProducts(products, searchQuery.value))
const searchResultMap = computed(() =>
  new Map(searchResults.value.map(result => [result.product.id, result])),
)

const filteredProducts = computed(() => {
  let list = [...searchResults.value]
  if (selectedCategory.value) list = list.filter(({ product }) => product.category === selectedCategory.value)
  if (selectedProvince.value) list = list.filter(({ product }) => product.province === selectedProvince.value)
  if (selectedLevel.value) list = list.filter(({ product }) => product.level === selectedLevel.value)
  if (selectedDifficulty.value) list = list.filter(({ product }) => product.difficulty === Number(selectedDifficulty.value))
  if (sortBy.value === 'price-asc') list.sort((a, b) => a.product.price - b.product.price)
  else if (sortBy.value === 'price-desc') list.sort((a, b) => b.product.price - a.product.price)
  else if (sortBy.value === 'sales') list.sort((a, b) => b.product.sales - a.product.sales)
  else if (sortBy.value === 'rating') list.sort((a, b) => b.product.rating - a.product.rating)
  return list.map(({ product }) => product)
})
const suggestedKeywords = computed(() =>
  getSearchSuggestions(products, searchQuery.value, 6).filter(
    keyword => normalizeSearchText(keyword) !== normalizeSearchText(searchQuery.value),
  ),
)
const resultSummary = computed(() =>
  hasSearchQuery.value
    ? `搜索“${trimmedSearchQuery.value}”，共 ${filteredProducts.value.length} 件`
    : `共 ${filteredProducts.value.length} 件非遗作品`,
)

const blindBox = computed(() => products.find(p => p.isBlindBox))
const auctionProducts = computed(() => products.filter(p => p.isAuction))
const goProduct = (id: string) => router.push(`/product/${id}`)
const clearSearch = () => {
  searchQuery.value = ''
}
const clearFilters = () => {
  selectedCategory.value = ''
  selectedProvince.value = ''
  selectedLevel.value = ''
  selectedDifficulty.value = ''
  sortBy.value = 'default'
  clearSearch()
}
const commitSearch = (keyword = searchQuery.value) => {
  const nextKeyword = keyword.trim()
  if (!nextKeyword) return
  searchQuery.value = nextKeyword
  saveSearchKeyword(nextKeyword)
  router.push({ path: route.path, query: { ...route.query, q: nextKeyword } })
}
const getProductMatchedFields = (product: Product) =>
  searchResultMap.value.get(product.id)?.matchedFields ?? []
const getProductTitleParts = (product: Product) => getHighlightParts(product.name, searchQuery.value)

watch(
  () => route.query.q,
  () => {
    const nextKeyword = getRouteSearchQuery()
    if (nextKeyword !== searchQuery.value) searchQuery.value = nextKeyword
  },
)

watch(searchQuery, value => {
  const nextKeyword = value.trim()
  const currentKeyword = getRouteSearchQuery()
  if (nextKeyword === currentKeyword) return

  const query = { ...route.query }
  if (nextKeyword) query.q = nextKeyword
  else delete query.q
  router.replace({ path: route.path, query })
})

// 3D tilt
const tiltMap = ref<Map<string, { x: number; y: number }>>(new Map())
const onCardMove = (id: string, e: MouseEvent) => {
  const el = e.currentTarget as HTMLElement
  const rect = el.getBoundingClientRect()
  const x = ((e.clientX - rect.left) / rect.width - 0.5) * 2
  const y = ((e.clientY - rect.top) / rect.height - 0.5) * 2
  tiltMap.value.set(id, { x: y * -10, y: x * 10 })
}
const onCardLeave = (id: string) => tiltMap.value.set(id, { x: 0, y: 0 })
const getTilt = (id: string) => {
  const t = tiltMap.value.get(id)
  return t ? `perspective(800px) rotateX(${t.x}deg) rotateY(${t.y}deg) scale3d(1.03,1.03,1.03)` : ''
}
</script>

<template>
  <div class="min-h-screen bg-[var(--color-rice)]">
    <AppHeader />
    <div class="pt-20 pb-16">
      <div class="container-page">
        <!-- 标题 -->
        <div v-reveal class="text-center mb-10 reveal-up">
          <h1 class="text-4xl font-bold mb-3" style="font-family: var(--font-title)">非遗商城</h1>
          <p class="text-gray-500 text-lg">发现匠心之作，收藏传世臻品</p>
          <div class="divider-pattern w-20 mx-auto mt-4" />
        </div>

        <div class="flex gap-6">
          <!-- 左侧导航 -->
          <aside class="hidden lg:block w-52 flex-shrink-0">
            <div class="bg-white/80 backdrop-blur-xl rounded-2xl shadow-sm p-4 sticky top-24 border border-gray-100">
              <h3 class="font-bold text-xs text-gray-400 uppercase tracking-wider mb-3 px-3">非遗品类</h3>
              <div class="space-y-0.5">
                <button
:class="['w-full text-left px-3 py-2.5 rounded-xl text-sm transition-all duration-300', !selectedCategory ? 'bg-red-50 text-[var(--color-primary)] font-bold shadow-sm' : 'text-gray-600 hover:bg-gray-50']"
                  @click="selectedCategory = ''">
                  <span class="flex items-center gap-2">📋 全部品类</span>
                </button>
                <button
v-for="cat in categories" :key="cat" :class="['w-full text-left px-3 py-2.5 rounded-xl text-sm transition-all duration-300', selectedCategory === cat ? 'bg-red-50 text-[var(--color-primary)] font-bold shadow-sm' : 'text-gray-600 hover:bg-gray-50 hover:translate-x-1']"
                  @click="selectedCategory = cat">
                  {{ cat }}
                </button>
              </div>
            </div>
          </aside>

          <!-- 右侧 -->
          <div class="flex-1 min-w-0">
            <!-- 筛选栏 -->
            <div class="bg-white/80 backdrop-blur-xl rounded-2xl shadow-sm p-5 mb-6 border border-gray-100">
              <div class="flex flex-wrap items-center gap-3 mb-3">
                <div class="flex items-center bg-gray-100 rounded-full pl-5 pr-2 py-2.5 flex-1 min-w-[200px] border border-gray-200 focus-within:border-[var(--color-primary)] transition-colors">
                  <span class="text-gray-400 mr-2">🔍</span>
                  <input
v-model="searchQuery" type="text" placeholder="搜索商品、品类、传承人..."
                    class="bg-transparent border-none outline-none text-sm flex-1 text-gray-700"
                    @keyup.enter="commitSearch()" />
                  <button
                    v-if="hasSearchQuery"
                    class="w-7 h-7 rounded-full flex items-center justify-center text-gray-400 hover:text-[var(--color-primary)] hover:bg-white transition-colors"
                    @click="clearSearch"
                  >
                    <span class="i-mdi-close text-lg"></span>
                  </button>
                </div>
                <select v-model="sortBy" class="px-5 py-2.5 bg-gray-100 rounded-full text-sm border-none outline-none cursor-pointer font-medium text-gray-600 hover:bg-gray-200 transition-colors">
                  <option value="default">📊 默认排序</option>
                  <option value="price-asc">💰 价格从低到高</option>
                  <option value="price-desc">💎 价格从高到低</option>
                  <option value="sales">🔥 销量优先</option>
                  <option value="rating">⭐ 评分优先</option>
                </select>
                <div class="flex bg-gray-100 rounded-full p-1">
                  <button :class="['p-2.5 rounded-full transition-all duration-300', viewMode === 'grid' ? 'bg-white shadow-md scale-105' : 'text-gray-400 hover:text-gray-600']" @click="viewMode = 'grid'">▦</button>
                  <button :class="['p-2.5 rounded-full transition-all duration-300', viewMode === 'list' ? 'bg-white shadow-md scale-105' : 'text-gray-400 hover:text-gray-600']" @click="viewMode = 'list'">☰</button>
                  <button :class="['p-2.5 rounded-full transition-all duration-300', viewMode === 'gallery' ? 'bg-white shadow-md scale-105' : 'text-gray-400 hover:text-gray-600']" @click="viewMode = 'gallery'">⊞</button>
                </div>
              </div>
              <div class="flex flex-wrap gap-2">
                <select v-model="selectedProvince" class="px-4 py-2 bg-gray-50 rounded-full text-xs border border-gray-200 outline-none cursor-pointer text-gray-600 hover:border-[var(--color-primary)] transition-colors">
                  <option value="">📍 全部产地</option>
                  <option v-for="p in provinces" :key="p" :value="p">{{ p }}</option>
                </select>
                <select v-model="selectedLevel" class="px-4 py-2 bg-gray-50 rounded-full text-xs border border-gray-200 outline-none cursor-pointer text-gray-600 hover:border-[var(--color-primary)] transition-colors">
                  <option value="">🏅 全部等级</option>
                  <option v-for="l in levels" :key="l" :value="l">{{ l }}</option>
                </select>
                <select v-model="selectedDifficulty" class="px-4 py-2 bg-gray-50 rounded-full text-xs border border-gray-200 outline-none cursor-pointer text-gray-600 hover:border-[var(--color-primary)] transition-colors">
                  <option value="">⚡ 全部难度</option>
                  <option value="1">★ 入门</option><option value="2">★★ 初级</option><option value="3">★★★ 中级</option>
                  <option value="4">★★★★ 高级</option><option value="5">★★★★★ 大师</option>
                </select>
                <button class="px-4 py-2 text-xs text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-all" @click="clearFilters">✕ 清除</button>
              </div>
              <div class="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 pt-4">
                <p class="text-sm text-gray-500">
                  {{ resultSummary }}
                  <span v-if="hasSearchQuery && sortBy === 'default'" class="ml-2 text-xs text-gray-400">按相关度优先</span>
                </p>
                <div v-if="hasSearchQuery && suggestedKeywords.length" class="flex flex-wrap items-center gap-2">
                  <span class="text-xs text-gray-400">你也可以搜</span>
                  <button
                    v-for="keyword in suggestedKeywords.slice(0, 4)"
                    :key="keyword"
                    class="px-3 py-1.5 rounded-full bg-red-50 text-xs text-[var(--color-primary)] hover:bg-[var(--color-primary)] hover:text-white transition-colors"
                    @click="commitSearch(keyword)"
                  >
                    {{ keyword }}
                  </button>
                </div>
              </div>
            </div>

            <!-- 盲盒&Auction -->
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
              <div
v-if="blindBox" class="relative rounded-2xl p-7 text-white cursor-pointer overflow-hidden group hover:shadow-xl transition-all duration-500 bg-gradient-to-br from-purple-600 via-purple-500 to-pink-500"
                @click="goProduct(blindBox.id)">
                <div class="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2 group-hover:scale-150 transition-transform duration-700" />
                <div class="relative z-10 flex items-center gap-5">
                  <span class="text-5xl animate-float">🎁</span>
                  <div>
                    <h3 class="font-bold text-xl mb-1">非遗盲盒 · 惊喜技艺</h3>
                    <p class="text-purple-100 text-sm">¥{{ blindBox.price }} 开出你的专属非遗小物</p>
                    <p class="text-purple-200 text-xs mt-1">已售 {{ (blindBox.sales / 10000).toFixed(1) }} 万件</p>
                  </div>
                </div>
              </div>
              <div
v-if="auctionProducts.length > 0" class="relative rounded-2xl p-7 text-white cursor-pointer overflow-hidden group hover:shadow-xl transition-all duration-500 bg-gradient-to-br from-amber-700 via-amber-600 to-yellow-500"
                @click="goProduct(auctionProducts[0].id)">
                <div class="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2 group-hover:scale-150 transition-transform duration-700" />
                <div class="relative z-10 flex items-center gap-5">
                  <span class="text-5xl animate-float">🏆</span>
                  <div>
                    <h3 class="font-bold text-xl mb-1">大师孤品拍卖</h3>
                    <p class="text-amber-100 text-sm">¥{{ auctionProducts[0].auctionPrice?.toLocaleString() }} 起拍 · 传世孤品</p>
                    <p class="text-amber-200 text-xs mt-1">即将开始</p>
                  </div>
                </div>
              </div>
            </div>

            <!-- Grid -->
            <div v-if="viewMode === 'grid'" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              <div
v-for="product in filteredProducts" :key="product.id" v-reveal
                class="group cursor-pointer reveal-up" @click="goProduct(product.id)"
                @mousemove="onCardMove(product.id, $event)"
                @mouseleave="onCardLeave(product.id)">
                <div class="bg-white rounded-2xl overflow-hidden transition-all duration-300 hover:shadow-xl" :style="{ transform: getTilt(product.id), transition: 'transform 0.1s ease-out, box-shadow 0.3s ease' }">
                  <div class="relative aspect-square overflow-hidden">
                    <img :src="product.images[0]" :alt="product.name" class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                    <div class="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                    <div class="absolute top-4 left-4 flex gap-2">
                      <span class="bg-[var(--color-primary)]/90 text-white text-xs px-2.5 py-1 rounded-full backdrop-blur-sm">{{ product.level }}</span>
                      <span v-if="product.isBlindBox" class="bg-purple-500/90 text-white text-xs px-2.5 py-1 rounded-full backdrop-blur-sm">盲盒</span>
                      <span v-if="product.isAuction" class="bg-amber-500/90 text-white text-xs px-2.5 py-1 rounded-full backdrop-blur-sm">拍卖</span>
                    </div>
                  </div>
                  <div class="p-5">
                    <h3 class="font-bold text-sm mb-1 group-hover:text-[var(--color-primary)] transition-colors line-clamp-2 leading-relaxed">
                      <span
                        v-for="part in getProductTitleParts(product)"
                        :key="`${product.id}-${part.text}-${part.match}`"
                        :class="part.match ? 'bg-yellow-100 text-[var(--color-primary)] rounded px-0.5' : ''"
                      >{{ part.text }}</span>
                    </h3>
                    <p class="text-xs text-gray-400 mb-3">{{ product.heritageName }} · {{ product.city }}</p>
                    <div v-if="hasSearchQuery && getProductMatchedFields(product).length" class="flex flex-wrap gap-1.5 mb-3">
                      <span
                        v-for="field in getProductMatchedFields(product).slice(0, 3)"
                        :key="field"
                        class="rounded-full bg-red-50 px-2 py-0.5 text-[10px] text-[var(--color-primary)]"
                      >
                        命中{{ field }}
                      </span>
                    </div>
                    <div class="flex items-center justify-between">
                      <div>
                        <span class="text-[var(--color-primary)] font-bold text-lg">¥{{ product.price.toLocaleString() }}</span>
                        <span class="text-gray-400 text-xs line-through ml-2">¥{{ product.originalPrice.toLocaleString() }}</span>
                      </div>
                      <span class="text-xs text-gray-400 flex items-center gap-1"><span class="text-amber-400">★</span>{{ product.rating }}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- List -->
            <div v-if="viewMode === 'list'" class="space-y-4">
              <div
v-for="product in filteredProducts" :key="product.id" v-reveal
                class="group cursor-pointer bg-white rounded-2xl p-5 flex gap-5 transition-all duration-300 hover:shadow-lg hover:-translate-y-1 reveal-up"
                @click="goProduct(product.id)">
                <div class="w-36 h-36 flex-shrink-0 rounded-xl overflow-hidden">
                  <img :src="product.images[0]" :alt="product.name" class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                </div>
                <div class="flex-1 min-w-0 flex flex-col justify-between">
                  <div>
                    <div class="flex items-center gap-2 mb-1.5">
                      <h3 class="font-bold text-lg group-hover:text-[var(--color-primary)] transition-colors">
                        <span
                          v-for="part in getProductTitleParts(product)"
                          :key="`${product.id}-list-${part.text}-${part.match}`"
                          :class="part.match ? 'bg-yellow-100 text-[var(--color-primary)] rounded px-0.5' : ''"
                        >{{ part.text }}</span>
                      </h3>
                      <span class="bg-red-50 text-[var(--color-primary)] text-xs px-2.5 py-0.5 rounded-full font-medium">{{ product.level }}</span>
                    </div>
                    <p class="text-xs text-gray-400 mb-2">{{ product.heritageName }} · {{ product.province }}{{ product.city }}</p>
                    <div v-if="hasSearchQuery && getProductMatchedFields(product).length" class="flex flex-wrap gap-1.5 mb-2">
                      <span
                        v-for="field in getProductMatchedFields(product)"
                        :key="field"
                        class="rounded-full bg-red-50 px-2.5 py-1 text-xs text-[var(--color-primary)]"
                      >
                        命中{{ field }}
                      </span>
                    </div>
                    <p class="text-sm text-gray-500 line-clamp-2 leading-relaxed">{{ product.description.slice(0, 120) }}...</p>
                  </div>
                  <div class="flex items-center justify-between mt-3">
                    <div class="flex items-baseline gap-2">
                      <span class="text-[var(--color-primary)] text-xl font-bold">¥{{ product.price.toLocaleString() }}</span>
                      <span class="text-gray-400 text-sm line-through">¥{{ product.originalPrice.toLocaleString() }}</span>
                    </div>
                    <div class="flex items-center gap-4 text-xs text-gray-400">
                      <span class="flex items-center gap-1"><span class="text-amber-400">★</span>{{ product.rating }}</span>
                      <span>已售 {{ product.sales }}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Gallery -->
            <div v-if="viewMode === 'gallery'" class="columns-3 gap-5 space-y-5">
              <div
v-for="product in filteredProducts" :key="product.id" v-reveal
                class="break-inside-avoid group cursor-pointer bg-white rounded-2xl overflow-hidden transition-all duration-300 hover:shadow-xl hover:-translate-y-1 reveal-up"
                @click="goProduct(product.id)">
                <img :src="product.images[0]" :alt="product.name" class="w-full object-cover group-hover:scale-105 transition-transform duration-500" />
                <div class="p-4">
                  <h3 class="font-bold text-sm group-hover:text-[var(--color-primary)] transition-colors">
                    <span
                      v-for="part in getProductTitleParts(product)"
                      :key="`${product.id}-gallery-${part.text}-${part.match}`"
                      :class="part.match ? 'bg-yellow-100 text-[var(--color-primary)] rounded px-0.5' : ''"
                    >{{ part.text }}</span>
                  </h3>
                  <div v-if="hasSearchQuery && getProductMatchedFields(product).length" class="flex flex-wrap gap-1.5 mt-2">
                    <span
                      v-for="field in getProductMatchedFields(product).slice(0, 2)"
                      :key="field"
                      class="rounded-full bg-red-50 px-2 py-0.5 text-[10px] text-[var(--color-primary)]"
                    >
                      命中{{ field }}
                    </span>
                  </div>
                  <p class="text-[var(--color-primary)] font-bold mt-1.5">¥{{ product.price.toLocaleString() }}</p>
                </div>
              </div>
            </div>

            <div v-if="filteredProducts.length === 0" class="text-center py-24">
              <span class="text-7xl block mb-6">🔍</span>
              <p class="text-gray-400 text-lg mb-4">未找到符合条件的商品</p>
              <div v-if="suggestedKeywords.length" class="mb-6 flex flex-wrap justify-center gap-2">
                <button
                  v-for="keyword in suggestedKeywords"
                  :key="keyword"
                  class="px-4 py-2 rounded-full bg-white text-sm text-gray-600 shadow-sm hover:text-[var(--color-primary)] hover:shadow-md transition-all"
                  @click="commitSearch(keyword)"
                >
                  试试 {{ keyword }}
                </button>
              </div>
              <button class="px-8 py-3 border-2 border-[var(--color-primary)] text-[var(--color-primary)] rounded-full font-bold hover:bg-[var(--color-primary)] hover:text-white transition-all" @click="clearFilters">清除筛选条件</button>
            </div>
          </div>
        </div>
      </div>
    </div>
    <AppFooter />
  </div>
</template>
