<script setup lang="ts">
import { ref, computed } from 'vue'
import AppHeader from '@/components/layout/AppHeader.vue'
import AppFooter from '@/components/layout/AppFooter.vue'
import { bannerImage } from '@/utils/images'
import { charityProjects } from '@/mock/data'

const charityHeroUrl = bannerImage('charity', 3)
const projects = ref(charityProjects.map(project => ({ ...project })))

const donateAmount = ref(1)
const showDonateModal = ref(false)
const donateSuccess = ref(false)
const selectedProject = ref('')
const volunteerSubmitted = ref(false)
const learnMoreOpen = ref(false)
const donating = ref(false)
const selectedProjectTitle = computed(() => projects.value.find(project => project.id === selectedProject.value)?.title || '非遗公益项目')

const openDonate = (projectId: string) => {
  selectedProject.value = projectId
  donateAmount.value = 50
  showDonateModal.value = true
}

const confirmDonate = async () => {
  if (donating.value || donateAmount.value <= 0) return
  donating.value = true
  await new Promise(r => setTimeout(r, 1500))
  const project = projects.value.find(item => item.id === selectedProject.value)
  if (project) {
    project.current += donateAmount.value
    project.supporters += 1
    if (project.current >= project.target) project.status = '已完成'
  }
  donating.value = false
  showDonateModal.value = false
  donateSuccess.value = true
  setTimeout(() => donateSuccess.value = false, 3000)
}

const applyVolunteer = async () => {
  await new Promise(r => setTimeout(r, 800))
  volunteerSubmitted.value = true
}
</script>

<template>
  <div class="min-h-screen bg-[var(--color-rice)]">
    <AppHeader />

    <div class="pt-20 pb-16">
      <!-- Hero -->
      <div class="relative h-80 overflow-hidden mb-12">
        <img :src="charityHeroUrl" class="w-full h-full object-cover" />
        <div class="absolute inset-0 bg-gradient-to-r from-black/70 to-transparent flex items-center">
          <div class="container-page">
            <div class="max-w-2xl text-white">
              <h1 class="text-4xl font-bold mb-4" style="font-family: var(--font-title)">非遗公益</h1>
              <p class="text-lg text-gray-200">用行动守护千年技艺，让非遗传承更有温度</p>
            </div>
          </div>
        </div>
      </div>

      <div class="container-page">
        <!-- 统计数据 -->
        <div class="grid grid-cols-3 gap-6 mb-12">
          <div class="bg-white rounded-2xl shadow-sm p-6 text-center">
            <p class="text-3xl font-bold text-[var(--color-primary)]">{{ projects.reduce((s, p) => s + p.current, 0).toLocaleString() }}</p>
            <p class="text-sm text-gray-500 mt-1">已筹善款 (元)</p>
          </div>
          <div class="bg-white rounded-2xl shadow-sm p-6 text-center">
            <p class="text-3xl font-bold text-[var(--color-celadon)]">{{ projects.reduce((s, p) => s + p.supporters, 0).toLocaleString() }}</p>
            <p class="text-sm text-gray-500 mt-1">参与人次</p>
          </div>
          <div class="bg-white rounded-2xl shadow-sm p-6 text-center">
            <p class="text-3xl font-bold text-[var(--color-bamboo)]">{{ projects.length }}</p>
            <p class="text-sm text-gray-500 mt-1">公益项目</p>
          </div>
        </div>

        <!-- 公益项目列表 -->
        <h2 class="section-title mb-8">正在进行的公益项目</h2>
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-16">
          <div
            v-for="project in projects"
            :key="project.id"
            class="card-hover overflow-hidden bg-white"
          >
            <div class="aspect-video overflow-hidden">
              <img :src="project.cover" :alt="project.title" class="w-full h-full object-cover hover:scale-110 transition-transform duration-700" />
            </div>
            <div class="p-5">
              <div class="flex items-center gap-2 mb-2">
                <span
                  :class="[
                    'text-xs px-2 py-0.5 rounded-full',
                    project.status === '进行中' ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-500'
                  ]"
                >{{ project.status }}</span>
                <span class="text-xs text-gray-400">{{ project.province }}</span>
              </div>
              <h3 class="font-bold mb-2">{{ project.title }}</h3>
              <p class="text-sm text-gray-500 mb-4 line-clamp-2">{{ project.description }}</p>
              <!-- 进度条 -->
              <div class="bg-gray-100 rounded-full h-2.5 overflow-hidden mb-2">
                <div
                  class="h-full bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-gold)] rounded-full"
                  :style="{ width: Math.min(100, (project.current / project.target) * 100) + '%' }"
                />
              </div>
              <div class="flex items-center justify-between text-xs text-gray-400 mb-4">
                <span>¥{{ project.current.toLocaleString() }} / ¥{{ project.target.toLocaleString() }}</span>
                <span>{{ Math.round((project.current / project.target) * 100) }}%</span>
              </div>
              <div class="flex items-center justify-between">
                <span class="text-xs text-gray-400">{{ project.supporters.toLocaleString() }} 人支持</span>
                <button class="btn-primary text-sm !py-2 !px-5" :disabled="project.status === '已完成'" @click="openDonate(project.id)">
                  {{ project.status === '已完成' ? '已完成' : '立即支持' }}
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- 志愿者招募 -->
        <div class="bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-primary-dark)] rounded-3xl p-10 text-white text-center">
          <h2 class="text-3xl font-bold mb-4">🙋 加入非遗守护者行列</h2>
          <p class="text-red-100 mb-6 max-w-2xl mx-auto">
            我们正在寻找热爱传统文化的志愿者，一起参与非遗项目的记录、传播与保护工作。
            不需要专业技能，只需要一颗热爱传统文化的心。
          </p>
          <div class="flex justify-center gap-4">
            <button class="bg-white text-[var(--color-primary)] px-8 py-3 rounded-full font-bold hover:shadow-lg transition-all" @click="applyVolunteer">
              {{ volunteerSubmitted ? '已提交申请' : '成为志愿者' }}
            </button>
            <button class="border-2 border-white text-white px-8 py-3 rounded-full font-bold hover:bg-white/10 transition-all" @click="learnMoreOpen = !learnMoreOpen">
              {{ learnMoreOpen ? '收起说明' : '了解更多' }}
            </button>
          </div>
          <div v-if="learnMoreOpen" class="mt-6 max-w-2xl mx-auto rounded-2xl bg-white/10 p-5 text-left text-sm text-red-50">
            <p>志愿者可参与非遗影像记录、校园活动协助、公益项目回访和线上传播。报名后平台会在 3 个工作日内联系你。</p>
          </div>
        </div>
      </div>
    </div>

    <!-- 捐款弹窗 -->
    <div v-if="showDonateModal" class="fixed inset-0 z-50 bg-black/50 flex items-center justify-center" @click.self="showDonateModal = false">
      <div class="bg-white rounded-2xl p-8 max-w-md w-full mx-4">
        <h3 class="text-xl font-bold mb-4">支持非遗传承</h3>
        <p class="text-sm font-medium text-[var(--color-primary)] mb-2">{{ selectedProjectTitle }}</p>
        <p class="text-sm text-gray-500 mb-6">您的每一份心意，都将用于非遗技艺的保护与传承</p>
        <div class="grid grid-cols-4 gap-3 mb-6">
          <button
            v-for="amount in [1, 10, 50, 100]"
            :key="amount"
            :class="[
              'py-3 border-2 rounded-xl font-bold transition-all',
              donateAmount === amount
                ? 'border-[var(--color-primary)] bg-red-50 text-[var(--color-primary)]'
                : 'border-gray-200 text-gray-600 hover:border-[var(--color-primary)]'
            ]"
            @click="donateAmount = amount"
          >¥{{ amount }}</button>
        </div>
        <div class="flex items-center gap-3 mb-6">
          <span class="text-gray-500">自定义金额</span>
          <input v-model.number="donateAmount" type="number" min="1" class="flex-1 px-4 py-2 border border-gray-200 rounded-lg text-sm outline-none focus:border-[var(--color-primary)]" />
        </div>
        <button class="w-full btn-primary py-3 mb-3" :disabled="donating || donateAmount <= 0" @click="confirmDonate">
          {{ donating ? '处理中...' : `确认捐赠 ¥${donateAmount}` }}
        </button>
        <button class="w-full text-sm text-gray-400 py-2" @click="showDonateModal = false">取消</button>
      </div>
    </div>

    <!-- 捐赠成功提示 -->
    <transition name="page">
      <div v-if="donateSuccess" class="fixed top-24 right-8 z-50 bg-white shadow-xl rounded-xl p-4 flex items-center gap-3">
        <span class="text-green-500 text-2xl">✓</span>
        <div>
          <p class="font-bold text-sm">捐赠成功！感谢您的爱心</p>
          <p class="text-xs text-gray-500">已捐赠 ¥{{ donateAmount }} 用于非遗保护</p>
        </div>
      </div>
    </transition>

    <AppFooter />
  </div>
</template>
