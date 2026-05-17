<script setup lang="ts">
import { ref, computed } from 'vue'
import AppHeader from '@/components/layout/AppHeader.vue'
import AppFooter from '@/components/layout/AppFooter.vue'
import { liveRooms } from '@/mock/data'
import { inheritors } from '@/mock/data'

const activeTab = ref<'live' | 'upcoming' | 'replay'>('live')
const reservedRooms = ref<string[]>([])
const joinedCourses = ref<string[]>([])
const toastMessage = ref('')
let toastTimer: number | undefined

const liveList = computed(() => liveRooms.filter(r => r.status === 'live'))
const upcomingList = computed(() => liveRooms.filter(r => r.status === 'upcoming'))
const replayList = computed(() => liveRooms.filter(r => r.status === 'replay'))

const displayedRooms = computed(() => {
  if (activeTab.value === 'live') return liveList.value
  if (activeTab.value === 'upcoming') return upcomingList.value
  return replayList.value
})

// 模拟全部课程（整合所有传承人的课程）
const allCourses = computed(() => {
  return inheritors.flatMap(h =>
    h.courses.map(c => ({ ...c, heritageName: h.name, heritageAvatar: h.avatar }))
  )
})

const showToast = (message: string) => {
  toastMessage.value = message
  if (toastTimer) window.clearTimeout(toastTimer)
  toastTimer = window.setTimeout(() => {
    toastMessage.value = ''
  }, 2500)
}

const handleRoomAction = (roomId: string, status: 'live' | 'upcoming' | 'replay') => {
  if (status === 'upcoming') {
    reservedRooms.value = reservedRooms.value.includes(roomId)
      ? reservedRooms.value.filter(id => id !== roomId)
      : [...reservedRooms.value, roomId]
    showToast(reservedRooms.value.includes(roomId) ? '已预约开播提醒' : '已取消预约')
    return
  }

  showToast(status === 'live' ? '正在进入直播间...' : '正在打开回放...')
}

const handleCourseJoin = (courseId: string, isFree: boolean) => {
  if (!joinedCourses.value.includes(courseId)) {
    joinedCourses.value.push(courseId)
  }
  showToast(isFree ? '已加入学习' : '课程已加入学习清单')
}
</script>

<template>
  <div class="min-h-screen bg-[var(--color-rice)]">
    <AppHeader />

    <div class="pt-20 pb-16">
      <div class="container-page">
        <h1 class="text-3xl font-bold mb-2" style="font-family: var(--font-title)">技艺直播课堂</h1>
        <p class="text-gray-500 mb-8">跟着传承人学手艺，感受非遗技艺的独特魅力</p>

        <!-- Tab切换 -->
        <div class="flex gap-1 bg-white rounded-2xl shadow-sm p-1.5 mb-8 max-w-md">
          <button
            v-for="tab in [
              { id: 'live' as const, label: '正在直播', count: liveList.length },
              { id: 'upcoming' as const, label: '即将开始', count: upcomingList.length },
              { id: 'replay' as const, label: '精彩回放', count: replayList.length },
            ]"
            :key="tab.id"
            :class="[
              'flex-1 py-3 rounded-xl text-sm font-medium transition-all relative',
              activeTab === tab.id ? 'bg-[var(--color-primary)] text-white' : 'text-gray-500 hover:bg-gray-50'
            ]"
            @click="activeTab = tab.id"
          >
            {{ tab.label }}
            <span v-if="tab.count > 0" :class="['ml-1 px-1.5 py-0.5 rounded-full text-xs', activeTab === tab.id ? 'bg-white/20' : 'bg-gray-100']">
              {{ tab.count }}
            </span>
          </button>
        </div>

        <!-- 直播房间列表 -->
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-16">
          <div
            v-for="room in displayedRooms"
            :key="room.id"
            class="card-hover overflow-hidden group bg-white"
          >
            <div class="relative aspect-video overflow-hidden">
              <img :src="room.cover" :alt="room.title" class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
              <!-- 状态标签 -->
              <div class="absolute top-3 left-3 flex gap-2">
                <span
                  :class="[
                    'text-white text-xs px-3 py-1 rounded-full backdrop-blur-sm',
                    room.status === 'live' ? 'bg-red-500 animate-pulse' :
                    room.status === 'upcoming' ? 'bg-blue-500' : 'bg-gray-500'
                  ]"
                >
                  {{ room.status === 'live' ? '🔴 直播中' : room.status === 'upcoming' ? '🔵 即将开始' : '📺 回放' }}
                </span>
              </div>
              <!-- 观看人数 -->
              <div v-if="room.status === 'live'" class="absolute bottom-3 right-3 bg-black/60 text-white text-xs px-3 py-1.5 rounded-full backdrop-blur-sm">
                👁️ {{ room.viewerCount.toLocaleString() }} 人观看
              </div>
            </div>
            <div class="p-4">
              <h3 class="font-bold text-sm mb-2 group-hover:text-[var(--color-primary)] transition-colors line-clamp-2">
                {{ room.title }}
              </h3>
              <div class="flex items-center gap-3 mb-3">
                <img :src="room.heritageAvatar" :alt="room.heritageName" class="w-8 h-8 rounded-full object-cover" />
                <span class="text-sm text-gray-600">{{ room.heritageName }}</span>
              </div>
              <div class="flex items-center justify-between text-xs text-gray-400">
                <span>⏱ {{ room.duration }}</span>
                <span v-if="room.status === 'upcoming'">{{ room.startTime.slice(5, 16) }}</span>
                <span v-if="room.status === 'replay'">{{ room.viewerCount.toLocaleString() }}次观看</span>
              </div>
              <div class="flex flex-wrap gap-1 mt-3">
                <span v-for="tag in room.tags" :key="tag" class="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">{{ tag }}</span>
              </div>
              <button
                class="mt-4 w-full py-2.5 rounded-full text-sm font-bold transition-all"
                :class="room.status === 'live'
                  ? 'bg-[var(--color-primary)] text-white hover:bg-[var(--color-primary-dark)]'
                  : room.status === 'upcoming' && reservedRooms.includes(room.id)
                    ? 'bg-blue-50 text-blue-600'
                    : 'bg-gray-100 text-gray-600 hover:bg-red-50 hover:text-[var(--color-primary)]'"
                @click="handleRoomAction(room.id, room.status)"
              >
                {{ room.status === 'live' ? '进入直播间' : room.status === 'upcoming' ? reservedRooms.includes(room.id) ? '已预约提醒' : '预约提醒' : '观看回放' }}
              </button>
            </div>
          </div>
        </div>

        <!-- 系统课程 -->
        <h2 class="section-title mb-8">系统课程 · 从入门到精通</h2>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          <div
            v-for="course in allCourses"
            :key="course.id"
            class="card-hover overflow-hidden group bg-white"
          >
            <div class="aspect-video overflow-hidden relative">
              <img :src="course.cover" :alt="course.title" class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
              <span
                :class="[
                  'absolute top-3 right-3 text-xs px-3 py-1 rounded-full backdrop-blur-sm',
                  course.isFree ? 'bg-green-500 text-white' : 'bg-amber-500 text-white'
                ]"
              >
                {{ course.isFree ? '免费' : '¥' + course.price }}
              </span>
            </div>
            <div class="p-4">
              <div class="flex items-center gap-2 mb-1">
                <img :src="course.heritageAvatar" class="w-6 h-6 rounded-full" />
                <span class="text-xs text-gray-500">{{ course.heritageName }}</span>
              </div>
              <h3 class="font-bold text-sm mb-2 group-hover:text-[var(--color-primary)] transition-colors">{{ course.title }}</h3>
              <div class="flex items-center justify-between text-xs text-gray-400">
                <span>⏱ {{ course.duration }}</span>
                <span>👥 {{ course.studentCount.toLocaleString() }}人学习</span>
              </div>
              <div class="flex items-center gap-2 mt-2">
                <span class="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">{{ course.level }}</span>
              </div>
              <button
                class="mt-4 w-full py-2.5 rounded-full text-sm font-bold transition-all"
                :class="joinedCourses.includes(course.id) ? 'bg-green-50 text-green-600' : 'bg-[var(--color-primary)] text-white hover:bg-[var(--color-primary-dark)]'"
                @click="handleCourseJoin(course.id, course.isFree)"
              >
                {{ joinedCourses.includes(course.id) ? '已加入学习' : course.isFree ? '立即学习' : '报名课程' }}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <transition name="page">
      <div v-if="toastMessage" class="fixed top-24 right-8 z-50 bg-white shadow-xl rounded-xl p-4 flex items-center gap-3">
        <span class="text-green-500 text-2xl">✓</span>
        <p class="font-bold text-sm">{{ toastMessage }}</p>
      </div>
    </transition>

    <AppFooter />
  </div>
</template>
