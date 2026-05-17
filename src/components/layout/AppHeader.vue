<script setup lang="ts">
import { computed, ref, onMounted, onUnmounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { useCartStore } from '@/stores/cart'
import { products } from '@/mock/products'
import {
  clearSearchHistory,
  getSearchSuggestions,
  loadSearchHistory,
  normalizeSearchText,
  saveSearchKeyword,
} from '@/utils/search'

const router = useRouter()
const route = useRoute()
const userStore = useUserStore()
const cartStore = useCartStore()

const mobileMenuOpen = ref(false)
const searchQuery = ref('')
const scrolled = ref(false)
const hidden = ref(false)
const desktopSearchFocused = ref(false)
const mobileSearchFocused = ref(false)
const searchHistory = ref<string[]>([])
let lastScrollY = 0
let searchBlurTimer: number | undefined

const navItems = [
  { path: '/', label: '首页', icon: '🏠' },
  { path: '/shop', label: '非遗商城', icon: '🏪' },
  { path: '/museum', label: '数字博物馆', icon: '🏛️' },
  { path: '/custom', label: '定制工坊', icon: '🎨' },
  { path: '/live', label: '直播课堂', icon: '📡' },
  { path: '/heritage', label: '传承人', icon: '👤' },
  { path: '/charity', label: '非遗公益', icon: '💝' },
]

const trimmedSearchQuery = computed(() => searchQuery.value.trim())
const searchPanelKeywords = computed(() => {
  const suggestions = getSearchSuggestions(products, trimmedSearchQuery.value, 6)
  const source = trimmedSearchQuery.value
    ? [...suggestions, ...searchHistory.value]
    : [...searchHistory.value, ...suggestions]
  const seen = new Set<string>()
  const keywords: string[] = []

  for (const keyword of source) {
    const key = normalizeSearchText(keyword)
    if (!key || seen.has(key)) continue
    seen.add(key)
    keywords.push(keyword)
    if (keywords.length >= 6) break
  }

  return keywords
})
const searchPanelTitle = computed(() =>
  trimmedSearchQuery.value ? '相关搜索' : searchHistory.value.length ? '最近搜索' : '热门搜索',
)
const showDesktopSearchPanel = computed(
  () => desktopSearchFocused.value && searchPanelKeywords.value.length > 0,
)
const showMobileSearchPanel = computed(
  () => mobileSearchFocused.value && searchPanelKeywords.value.length > 0,
)

onMounted(() => {
  searchHistory.value = loadSearchHistory()
  window.addEventListener('scroll', handleScroll, { passive: true })
})

onUnmounted(() => {
  if (searchBlurTimer) window.clearTimeout(searchBlurTimer)
  window.removeEventListener('scroll', handleScroll)
})

const handleScroll = () => {
  const y = window.scrollY
  scrolled.value = y > 60
  hidden.value = y > lastScrollY && y > 200 && !mobileMenuOpen.value
  lastScrollY = y
}

const isActive = (path: string) => route.path === path

const goTo = (path: string) => {
  mobileMenuOpen.value = false
  desktopSearchFocused.value = false
  mobileSearchFocused.value = false
  router.push(path)
}

const openDesktopSearch = () => {
  if (searchBlurTimer) window.clearTimeout(searchBlurTimer)
  desktopSearchFocused.value = true
  mobileSearchFocused.value = false
}

const openMobileSearch = () => {
  if (searchBlurTimer) window.clearTimeout(searchBlurTimer)
  mobileSearchFocused.value = true
  desktopSearchFocused.value = false
}

const closeSearchPanelSoon = () => {
  if (searchBlurTimer) window.clearTimeout(searchBlurTimer)
  searchBlurTimer = window.setTimeout(() => {
    desktopSearchFocused.value = false
    mobileSearchFocused.value = false
  }, 140)
}

const handleClearSearchHistory = () => {
  clearSearchHistory()
  searchHistory.value = []
}

const handleSearch = (keyword = searchQuery.value) => {
  const nextKeyword = keyword.trim()
  if (!nextKeyword) return

  searchQuery.value = nextKeyword
  searchHistory.value = saveSearchKeyword(nextKeyword)
  router.push({
    path: '/shop',
    query: route.path === '/shop' ? { ...route.query, q: nextKeyword } : { q: nextKeyword },
  })
  mobileMenuOpen.value = false
  desktopSearchFocused.value = false
  mobileSearchFocused.value = false
}
</script>

<template>
  <header
    :class="[
      'fixed top-0 left-0 right-0 z-50 transition-all duration-500',
      scrolled
        ? 'bg-white/90 backdrop-blur-xl border-b border-gray-100/50 shadow-sm'
        : 'bg-gradient-to-b from-black/80 via-black/50 to-transparent border-transparent',
      hidden ? '-translate-y-full' : 'translate-y-0'
    ]"
  >
    <div class="container-page">
      <div class="flex items-center justify-between h-16">
        <!-- Logo -->
        <div class="flex items-center gap-2 cursor-pointer group" @click="goTo('/')">
          <div
            class="w-10 h-10 rounded-full flex items-center justify-center transition-all duration-500 relative overflow-hidden"
            :class="scrolled ? 'bg-[var(--color-primary)]' : 'bg-[var(--color-primary)]/90'"
          >
            <span
class="text-white text-lg font-bold relative z-10 transition-transform duration-300 group-hover:scale-110"
              style="font-family: var(--font-title)">匠</span>
            <div class="absolute inset-0 bg-gradient-to-br from-[var(--color-gold)] to-transparent opacity-0 group-hover:opacity-30 transition-opacity duration-500" />
          </div>
          <span
            class="text-xl font-bold hidden sm:block transition-all duration-500"
            style="font-family: var(--font-title);"
            :class="scrolled ? 'text-[var(--color-primary)]' : 'text-white'"
          >匠造集</span>
        </div>

        <!-- Desktop Nav -->
        <nav class="hidden lg:flex items-center gap-0.5">
          <button
            v-for="item in navItems"
            :key="item.path"
            :class="[
              'relative px-3.5 py-2 rounded-lg text-sm font-medium transition-all duration-300 overflow-hidden group',
              isActive(item.path)
                ? scrolled ? 'text-[var(--color-primary)] bg-red-50' : 'text-white bg-white/30 font-bold shadow-[0_2px_8px_rgba(0,0,0,0.3)]'
                : scrolled ? 'text-gray-600 hover:text-[var(--color-primary)] hover:bg-gray-50' : 'text-white hover:text-white hover:bg-white/25'
            ]"
            @click="goTo(item.path)"
          >
            <span class="relative z-10">{{ item.label }}</span>
            <div
              v-if="isActive(item.path)"
              class="absolute bottom-0 left-1/2 -translate-x-1/2 w-6 h-0.5 rounded-full transition-all duration-300"
              :class="scrolled ? 'bg-[var(--color-primary)]' : 'bg-white'"
            />
          </button>
        </nav>

        <!-- Right Actions -->
        <div class="flex items-center gap-2">
          <!-- Search -->
          <div class="relative hidden md:block">
            <div
              :class="[
                'flex items-center rounded-full pl-5 pr-2 py-2 transition-all duration-500 border',
                scrolled
                  ? 'bg-gray-100 border-gray-200 text-gray-700'
                  : 'bg-white/20 border-white/30 text-white shadow-[0_2px_8px_rgba(0,0,0,0.25)]'
              ]"
            >
              <input
                v-model="searchQuery"
                type="text"
                placeholder="搜索非遗作品..."
                :class="[
                  'bg-transparent border-none outline-none text-sm w-28 lg:w-40 transition-colors font-medium',
                  scrolled ? 'text-gray-700 placeholder-gray-400' : 'text-white placeholder-white/60'
                ]"
                @focus="openDesktopSearch"
                @blur="closeSearchPanelSoon"
                @keyup.enter="handleSearch()"
              />
              <button
                :class="['w-9 h-9 rounded-full flex items-center justify-center transition-all duration-300',
                  scrolled ? 'text-gray-400 hover:text-[var(--color-primary)] hover:bg-gray-200' : 'text-white hover:text-white hover:bg-white/20']"
                @click="handleSearch()">
                <span class="i-mdi-magnify text-xl"></span>
              </button>
            </div>
            <transition name="page">
              <div
                v-if="showDesktopSearchPanel"
                class="absolute right-0 top-full mt-2 w-72 rounded-2xl bg-white p-2 text-gray-700 shadow-xl border border-gray-100"
              >
                <div class="flex items-center justify-between px-3 py-2 text-xs text-gray-400">
                  <span>{{ searchPanelTitle }}</span>
                  <button
                    v-if="searchHistory.length && !trimmedSearchQuery"
                    class="hover:text-[var(--color-primary)] transition-colors"
                    @mousedown.prevent="handleClearSearchHistory"
                  >
                    清空
                  </button>
                </div>
                <button
                  v-for="keyword in searchPanelKeywords"
                  :key="keyword"
                  class="w-full flex items-center gap-2 rounded-xl px-3 py-2.5 text-left text-sm hover:bg-red-50 hover:text-[var(--color-primary)] transition-colors"
                  @mousedown.prevent="handleSearch(keyword)"
                >
                  <span :class="trimmedSearchQuery ? 'i-mdi-magnify' : 'i-mdi-clock-outline'" class="text-base text-gray-400" />
                  <span class="min-w-0 flex-1 truncate">{{ keyword }}</span>
                </button>
              </div>
            </transition>
          </div>

          <!-- Cart -->
          <button
            :class="[
              'relative p-2.5 rounded-full transition-all duration-300',
              scrolled ? 'text-gray-600 hover:text-[var(--color-primary)] hover:bg-gray-100' : 'text-white hover:text-white hover:bg-white/20'
            ]"
            @click="goTo('/cart')"
          >
            <span class="i-mdi-cart-outline text-[28px]"></span>
            <transition name="page">
              <span
                v-if="cartStore.totalCount > 0"
                class="absolute -top-0.5 -right-0.5 bg-[var(--color-primary)] text-white text-xs rounded-full min-w-[18px] h-[18px] flex items-center justify-center animate-ink-drop"
              >{{ cartStore.totalCount }}</span>
            </transition>
          </button>

          <!-- User -->
          <template v-if="userStore.isLoggedIn">
            <button class="p-1 rounded-full hover:bg-gray-100/50 transition-colors brand-ring" @click="goTo('/profile')">
              <img
:src="userStore.user?.avatar" :alt="userStore.user?.nickname"
                class="w-8 h-8 rounded-full object-cover" />
            </button>
          </template>
          <template v-else>
            <button
:class="[
                'text-sm font-medium px-5 py-2 rounded-full transition-all duration-300',
                scrolled
                  ? 'bg-[var(--color-primary)] text-white hover:bg-[var(--color-primary-dark)] hover:shadow-lg'
                  : 'bg-white/25 text-white hover:bg-white/35 backdrop-blur-md border-2 border-white/40 shadow-[0_2px_8px_rgba(0,0,0,0.25)]'
              ]"
              @click="goTo('/login')"
            >登录</button>
          </template>

          <!-- Mobile toggle -->
          <button
            :class="['lg:hidden p-2.5 rounded-full transition-all duration-300',
              scrolled ? 'text-gray-600 hover:bg-gray-100' : 'text-white hover:bg-white/20']"
            @click="mobileMenuOpen = !mobileMenuOpen"
          >
            <span :class="mobileMenuOpen ? 'i-mdi-close' : 'i-mdi-menu'" class="text-[28px] block"></span>
          </button>
        </div>
      </div>
    </div>

    <!-- Mobile Menu -->
    <transition name="page">
      <div v-if="mobileMenuOpen" class="lg:hidden bg-white/95 backdrop-blur-xl border-t border-gray-100 shadow-xl">
        <div class="px-4 py-3 space-y-1 max-h-[70vh] overflow-y-auto">
          <button
            v-for="item in navItems"
            :key="item.path"
            :class="[
              'w-full flex items-center gap-3 text-left px-4 py-3.5 rounded-xl text-sm font-medium transition-all duration-300',
              isActive(item.path)
                ? 'text-[var(--color-primary)] bg-red-50 shadow-sm'
                : 'text-gray-700 hover:bg-gray-50 active:scale-[0.98]'
            ]"
            @click="goTo(item.path)"
          >
            <span class="text-lg">{{ item.icon }}</span>
            <span>{{ item.label }}</span>
            <span v-if="isActive(item.path)" class="ml-auto w-1.5 h-1.5 bg-[var(--color-primary)] rounded-full" />
          </button>
          <div class="mt-3">
            <div class="flex items-center bg-gray-100 rounded-full px-4 py-2.5">
              <input
                v-model="searchQuery"
                type="text"
                placeholder="搜索非遗作品..."
                class="bg-transparent border-none outline-none text-sm flex-1 text-gray-700"
                @focus="openMobileSearch"
                @blur="closeSearchPanelSoon"
                @keyup.enter="handleSearch()"
              />
              <button class="text-gray-400 p-1" @click="handleSearch()"><span class="i-mdi-magnify text-xl"></span></button>
            </div>
            <div v-if="showMobileSearchPanel" class="mt-2 rounded-2xl bg-white border border-gray-100 p-2 shadow-sm">
              <div class="flex items-center justify-between px-3 py-2 text-xs text-gray-400">
                <span>{{ searchPanelTitle }}</span>
                <button
                  v-if="searchHistory.length && !trimmedSearchQuery"
                  class="hover:text-[var(--color-primary)] transition-colors"
                  @mousedown.prevent="handleClearSearchHistory"
                >
                  清空
                </button>
              </div>
              <button
                v-for="keyword in searchPanelKeywords"
                :key="keyword"
                class="w-full flex items-center gap-2 rounded-xl px-3 py-2.5 text-left text-sm text-gray-700 hover:bg-red-50 hover:text-[var(--color-primary)] transition-colors"
                @mousedown.prevent="handleSearch(keyword)"
              >
                <span :class="trimmedSearchQuery ? 'i-mdi-magnify' : 'i-mdi-clock-outline'" class="text-base text-gray-400" />
                <span class="min-w-0 flex-1 truncate">{{ keyword }}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </transition>
  </header>
</template>
