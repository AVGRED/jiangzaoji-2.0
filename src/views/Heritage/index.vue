<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import AppHeader from '@/components/layout/AppHeader.vue'
import AppFooter from '@/components/layout/AppFooter.vue'
import { inheritors } from '@/mock/data'
import { products } from '@/mock/products'
import type { HeritageInheritor } from '@/types'

const route = useRoute()

const activeTab = ref('works')
const selectedInheritor = ref<HeritageInheritor | null>(null)
const levelFilter = ref('')

const showApprentice = ref(false)
const apprenticeName = ref('')
const apprenticePhone = ref('')
const apprenticeReason = ref('')
const apprenticeSubmitted = ref(false)

const selectedId = computed(() => route.params.id as string || '')

const filteredInheritors = computed(() => {
  if (!levelFilter.value) return inheritors
  return inheritors.filter(h => h.level === levelFilter.value)
})

const inheritorProducts = computed(() => {
  if (!selectedInheritor.value) return []
  return products.filter(p => selectedInheritor.value!.products.includes(p.id))
})

onMounted(() => {
  if (selectedId.value) {
    selectedInheritor.value = inheritors.find(h => h.id === selectedId.value) || null
  }
})

const selectInheritor = (inh: HeritageInheritor) => {
  selectedInheritor.value = inh
  activeTab.value = 'works'
}

const openApprentice = () => {
  apprenticeName.value = ''
  apprenticePhone.value = ''
  apprenticeReason.value = ''
  apprenticeSubmitted.value = false
  showApprentice.value = true
}

const submitApprentice = async () => {
  await new Promise(r => setTimeout(r, 1500))
  apprenticeSubmitted.value = true
}
</script>

<template>
  <div class="min-h-screen bg-[var(--color-rice)]">
    <AppHeader />

    <div class="pt-20 pb-16">
      <div class="container-page">
        <!-- 列表模式 -->
        <div v-if="!selectedInheritor">
          <h1 class="text-3xl font-bold mb-2" style="font-family: var(--font-title)">传承人数字工作室</h1>
          <p class="text-gray-500 mb-8">每一位传承人，都是非遗文化的守护者</p>

          <!-- 筛选 -->
          <div class="flex flex-wrap gap-2 mb-8">
            <button
              :class="['px-4 py-2 rounded-full text-sm font-medium transition-all', !levelFilter ? 'bg-[var(--color-primary)] text-white shadow-sm' : 'bg-white text-gray-600 hover:bg-red-50']"
              @click="levelFilter = ''"
            >全部</button>
            <button
              v-for="lv in ['国家级', '省级', '市级']"
              :key="lv"
              :class="['px-4 py-2 rounded-full text-sm font-medium transition-all', levelFilter === lv ? 'bg-[var(--color-primary)] text-white shadow-sm' : 'bg-white text-gray-600 hover:bg-red-50']"
              @click="levelFilter = lv"
            >{{ lv }}</button>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            <div
              v-for="inh in filteredInheritors"
              :key="inh.id"
              class="card-hover p-6 text-center cursor-pointer group"
              @click="selectInheritor(inh)"
            >
              <div class="relative inline-block mb-4">
                <img :src="inh.avatar" :alt="inh.name" class="w-24 h-24 rounded-full object-cover border-3 border-[var(--color-gold)] group-hover:scale-110 transition-transform" />
                <div v-if="inh.isLive" class="absolute -top-1 -right-1 w-6 h-6 bg-red-500 rounded-full border-2 border-white animate-pulse" />
              </div>
              <h3 class="font-bold text-lg">{{ inh.name }}</h3>
              <p class="text-sm text-gray-500">{{ inh.title }}</p>
              <p class="text-xs text-[var(--color-primary)] mt-1">{{ inh.level }} · {{ inh.category }}</p>
              <p class="text-xs text-gray-400 mt-1">从业{{ inh.experience }}年</p>
              <div class="flex items-center justify-center gap-3 mt-3 text-xs text-gray-400">
                <span>★ {{ inh.rating }}</span>
                <span>{{ (inh.followers / 10000).toFixed(1) }}万关注</span>
              </div>
              <div class="flex justify-center gap-1 mt-2">
                <span
                  v-for="(_, i) in 5"
                  :key="i"
                  class="inline-block w-2 h-2 rounded-full"
                  :class="i < Math.ceil(inh.rating) ? 'bg-[var(--color-gold)]' : 'bg-gray-200'"
                ></span>
              </div>
            </div>
          </div>
        </div>

        <!-- 传承人详情 -->
        <div v-else>
          <!-- 返回 -->
          <button class="flex items-center gap-1 text-gray-400 hover:text-[var(--color-primary)] mb-6 transition-colors" @click="selectedInheritor = null">
            ← 返回传承人列表
          </button>

          <!-- 头部信息 -->
          <div class="bg-white rounded-2xl shadow-sm p-8 mb-6">
            <div class="flex flex-col md:flex-row gap-8 items-start">
              <div class="relative">
                <img :src="selectedInheritor.avatar" :alt="selectedInheritor.name" class="w-32 h-32 rounded-2xl object-cover shadow-lg" />
                <div v-if="selectedInheritor.isLive" class="absolute -top-2 -right-2 bg-red-500 text-white text-xs px-2 py-0.5 rounded-full animate-pulse">
                  直播中
                </div>
              </div>
              <div class="flex-1">
                <div class="flex items-start justify-between mb-2">
                  <div>
                    <h1 class="text-2xl font-bold">{{ selectedInheritor.name }}</h1>
                    <p class="text-gray-500">{{ selectedInheritor.title }}</p>
                  </div>
                  <button class="btn-primary text-sm">+ 关注</button>
                </div>
                <div class="flex flex-wrap gap-2 mb-4">
                  <span class="bg-red-50 text-[var(--color-primary)] text-xs px-3 py-1 rounded-full">{{ selectedInheritor.level }}</span>
                  <span class="bg-gray-100 text-gray-600 text-xs px-3 py-1 rounded-full">{{ selectedInheritor.category }}</span>
                  <span class="bg-gray-100 text-gray-600 text-xs px-3 py-1 rounded-full">从业{{ selectedInheritor.experience }}年</span>
                  <span class="bg-gray-100 text-gray-600 text-xs px-3 py-1 rounded-full">{{ selectedInheritor.province }}{{ selectedInheritor.city }}</span>
                </div>
                <p class="text-sm text-gray-600 mb-4">{{ selectedInheritor.intro }}</p>
                <div class="flex items-center gap-6 text-sm text-gray-500">
                  <span>★ {{ selectedInheritor.rating }} 评分</span>
                  <span>{{ (selectedInheritor.followers / 10000).toFixed(1) }}万 关注者</span>
                  <span>证书编号: {{ selectedInheritor.certificateNo }}</span>
                </div>
              </div>
            </div>
          </div>

          <!-- 传承谱系 -->
          <div class="bg-white rounded-2xl shadow-sm p-8 mb-6">
            <h3 class="font-bold text-lg mb-4">传承谱系</h3>
            <div class="flex items-center gap-4 overflow-x-auto pb-4">
              <div
                v-for="(name, i) in selectedInheritor.lineage"
                :key="i"
                class="flex items-center gap-2"
              >
                <div class="flex flex-col items-center">
                  <div class="w-16 h-16 rounded-full bg-gradient-to-br from-red-400 to-amber-400 flex items-center justify-center text-white font-bold text-xs shadow-md flex-shrink-0">
                    {{ name.split('：')[0].slice(0, 3) }}
                  </div>
                  <p class="text-xs text-gray-500 mt-1 text-center max-w-[80px] truncate">{{ name }}</p>
                </div>
                <span v-if="i < selectedInheritor.lineage.length - 1" class="text-gray-300 text-xl">→</span>
              </div>
            </div>
          </div>

          <!-- Tab 切换 -->
          <div class="flex gap-1 bg-white rounded-2xl shadow-sm p-1.5 mb-6">
            <button
              v-for="tab in [
                { id: 'works', label: '作品展厅' },
                { id: 'courses', label: '技艺课堂' },
                { id: 'about', label: '关于传承人' },
              ]"
              :key="tab.id"
              :class="[
                'flex-1 py-3 rounded-xl text-sm font-medium transition-all',
                activeTab === tab.id ? 'bg-[var(--color-primary)] text-white' : 'text-gray-500 hover:bg-gray-50'
              ]"
              @click="activeTab = tab.id"
            >{{ tab.label }}</button>
          </div>

          <!-- 作品展厅 -->
          <div v-if="activeTab === 'works'" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            <div v-for="p in inheritorProducts" :key="p.id" class="card-hover overflow-hidden group bg-white">
              <div class="aspect-square overflow-hidden">
                <img :src="p.images[0]" :alt="p.name" class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
              </div>
              <div class="p-4">
                <h3 class="font-bold text-sm group-hover:text-[var(--color-primary)] transition-colors">{{ p.name }}</h3>
                <div class="flex items-center justify-between mt-2">
                  <span class="text-[var(--color-primary)] font-bold">¥{{ p.price.toLocaleString() }}</span>
                  <span class="text-xs text-gray-400">★ {{ p.rating }}</span>
                </div>
              </div>
            </div>
          </div>

          <!-- 技艺课堂 -->
          <div v-if="activeTab === 'courses'" class="space-y-4">
            <div v-if="selectedInheritor.courses.length === 0" class="text-center py-16 text-gray-400">
              <span class="text-4xl block mb-4">📚</span>
              <p>暂无课程</p>
            </div>
            <div
              v-for="course in selectedInheritor.courses"
              :key="course.id"
              class="bg-white rounded-2xl shadow-sm p-4 flex gap-4 hover:shadow-md transition-shadow cursor-pointer"
            >
              <img :src="course.cover" :alt="course.title" class="w-40 h-28 rounded-xl object-cover" />
              <div class="flex-1 flex flex-col justify-between">
                <div>
                  <div class="flex items-center gap-2 mb-1">
                    <span :class="['text-xs px-2 py-0.5 rounded-full', course.isFree ? 'bg-green-100 text-green-600' : 'bg-amber-100 text-amber-600']">
                      {{ course.isFree ? '免费' : '¥' + course.price }}
                    </span>
                    <span class="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">{{ course.level }}</span>
                  </div>
                  <h3 class="font-bold">{{ course.title }}</h3>
                </div>
                <div class="flex items-center gap-4 text-xs text-gray-400">
                  <span>⏱ {{ course.duration }}</span>
                  <span>👥 {{ course.studentCount.toLocaleString() }}人学习</span>
                </div>
              </div>
            </div>
          </div>

          <!-- 关于 -->
          <div v-if="activeTab === 'about'" class="bg-white rounded-2xl shadow-sm p-8">
            <div class="space-y-6">
              <div>
                <h4 class="font-bold text-sm text-gray-500 mb-2">个人简介</h4>
                <p class="text-gray-700 leading-relaxed">{{ selectedInheritor.intro }}</p>
              </div>
              <div>
                <h4 class="font-bold text-sm text-gray-500 mb-2">认证信息</h4>
                <div class="grid grid-cols-2 gap-4 text-sm">
                  <div class="bg-gray-50 rounded-xl p-4">
                    <p class="text-gray-400 text-xs mb-1">认证等级</p>
                    <p class="font-bold">{{ selectedInheritor.level }}</p>
                  </div>
                  <div class="bg-gray-50 rounded-xl p-4">
                    <p class="text-gray-400 text-xs mb-1">证书编号</p>
                    <p class="font-bold">{{ selectedInheritor.certificateNo }}</p>
                  </div>
                  <div class="bg-gray-50 rounded-xl p-4">
                    <p class="text-gray-400 text-xs mb-1">从业年限</p>
                    <p class="font-bold">{{ selectedInheritor.experience }}年</p>
                  </div>
                  <div class="bg-gray-50 rounded-xl p-4">
                    <p class="text-gray-400 text-xs mb-1">所在地</p>
                    <p class="font-bold">{{ selectedInheritor.province }}{{ selectedInheritor.city }}</p>
                  </div>
                </div>
              </div>
              <!-- 拜师通道 -->
              <div class="bg-gradient-to-r from-amber-50 to-orange-50 rounded-xl p-6 text-center">
                <h3 class="font-bold text-lg mb-2">🙏 拜师学艺通道</h3>
                <p class="text-sm text-gray-600 mb-4">想要跟随{{ selectedInheritor.name }}老师学习非遗技艺？提交拜师申请，开启您的技艺传承之旅。</p>
                <button class="btn-gold" @click="openApprentice">提交拜师申请</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 拜师申请弹窗 -->
    <div v-if="showApprentice" class="fixed inset-0 z-50 bg-black/50 flex items-center justify-center backdrop-blur-sm" @click.self="showApprentice = false">
      <div class="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-md mx-4 max-h-[90vh] overflow-y-auto">
        <div class="flex items-center justify-between mb-4">
          <h3 class="font-bold text-lg">拜师申请</h3>
          <button class="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center hover:bg-gray-200 transition-colors" @click="showApprentice = false">✕</button>
        </div>

        <div v-if="!apprenticeSubmitted">
          <p class="text-sm text-gray-500 mb-4">
            向 <span class="font-bold text-[var(--color-primary)]">{{ selectedInheritor?.name }}</span> 老师提交拜师申请
          </p>
          <div class="space-y-4">
            <input
              v-model="apprenticeName"
              type="text"
              placeholder="您的姓名"
              class="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm outline-none focus:border-[var(--color-primary)] transition-colors"
            />
            <input
              v-model="apprenticePhone"
              type="tel"
              placeholder="联系电话"
              class="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm outline-none focus:border-[var(--color-primary)] transition-colors"
            />
            <textarea
              v-model="apprenticeReason"
              placeholder="请简述您想学习该技艺的原因..."
              rows="4"
              class="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm outline-none focus:border-[var(--color-primary)] transition-colors resize-none"
            />
            <button
              class="w-full py-3 bg-gradient-to-r from-[var(--color-gold)] to-amber-500 text-white rounded-xl font-bold hover:shadow-lg transition-all disabled:opacity-50"
              :disabled="!apprenticeName || !apprenticePhone || !apprenticeReason"
              @click="submitApprentice"
            >
              提交申请
            </button>
          </div>
        </div>
        <div v-else class="text-center py-8">
          <span class="text-5xl block mb-4">🙏</span>
          <p class="font-bold text-lg mb-1">拜师申请已提交</p>
          <p class="text-sm text-gray-500">传承人将在3个工作日内回复您</p>
        </div>
      </div>
    </div>

    <AppFooter />
  </div>
</template>
