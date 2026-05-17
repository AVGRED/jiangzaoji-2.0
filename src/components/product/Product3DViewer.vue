<script setup lang="ts">
import { onMounted, watch } from 'vue'
import { useThreeProduct } from '@/composables/useThreeProduct'

const props = defineProps<{
  imageUrl: string
  category?: string
}>()

const emit = defineEmits<{
  ready: []
}>()

const {
  containerRef,
  isReady,
  autoRotate,
  init,
  onMouseDown,
  onMouseMove,
  onMouseUp,
  onWheel,
  toggleAutoRotate,
} = useThreeProduct({
  imageUrl: props.imageUrl,
  category: props.category,
  autoRotate: true,
  rotationSpeed: 0.006,
})

onMounted(() => {
  init()
})

watch(isReady, (val) => {
  if (val) emit('ready')
})

const handleToggle = () => {
  toggleAutoRotate()
}
</script>

<template>
  <div class="relative w-full select-none">
    <!-- 3D Canvas -->
    <div
      ref="containerRef"
      class="w-full h-[500px] rounded-2xl overflow-hidden bg-gradient-to-b from-[#faf8f4] to-[#f0ebe0] cursor-grab active:cursor-grabbing"
      @mousedown="onMouseDown"
      @mousemove="onMouseMove"
      @mouseup="onMouseUp"
      @mouseleave="onMouseUp"
      @wheel="onWheel"
    />

    <!-- 加载中 -->
    <div
      v-if="!isReady"
      class="absolute inset-0 flex items-center justify-center bg-[#faf8f4]/80 rounded-2xl"
    >
      <div class="flex flex-col items-center gap-3">
        <div class="w-10 h-10 border-3 border-[var(--color-primary)] border-t-transparent rounded-full animate-spin" />
        <span class="text-sm text-gray-400">纹理加载中...</span>
      </div>
    </div>

    <!-- 控制栏 -->
    <div
      v-if="isReady"
      class="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-3 bg-white/90 backdrop-blur-md rounded-full px-4 py-2 shadow-md border border-gray-100"
    >
      <button
        class="w-8 h-8 rounded-full flex items-center justify-center text-sm transition-all hover:bg-gray-100"
        :class="autoRotate ? 'text-[var(--color-primary)] bg-red-50' : 'text-gray-400'"
        title="自动旋转"
        @click="handleToggle"
      >
        ⟳
      </button>
      <span class="text-xs text-gray-400">拖拽旋转 · 滚轮缩放</span>
    </div>
  </div>
</template>
