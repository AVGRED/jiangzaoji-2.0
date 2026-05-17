<script setup lang="ts">
import { useAR } from '@/composables/useAR'

defineProps<{
  imageUrl: string
}>()

const emit = defineEmits<{
  close: []
}>()

const {
  videoRef,
  isActive,
  isSupported,
  error,
  loading,
  overlayPos,
  isDragging,
  start,
  stop,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  zoomIn,
  zoomOut,
} = useAR()

const handleClose = () => {
  stop()
  emit('close')
}

const handleStart = () => {
  start()
}
</script>

<template>
  <div
    class="fixed inset-0 z-50 bg-black flex items-center justify-center"
    @click.self="handleClose"
  >
    <div class="relative w-full max-w-lg mx-4 bg-black rounded-3xl overflow-hidden shadow-2xl">
      <!-- 摄像头画面 -->
      <div
        class="relative aspect-[3/4] bg-gray-900 overflow-hidden"
        @pointermove="onPointerMove"
        @pointerup="onPointerUp"
        @pointerleave="onPointerUp"
      >
        <video
          v-if="isActive"
          ref="videoRef"
          class="absolute inset-0 w-full h-full object-cover"
          autoplay
          playsinline
        />

        <!-- 未启动状态 -->
        <div
          v-if="!isActive"
          class="absolute inset-0 flex flex-col items-center justify-center text-white p-8"
        >
          <span class="text-6xl mb-6">📱</span>
          <p class="text-lg font-bold mb-2">AR 试摆体验</p>
          <p class="text-sm text-gray-400 text-center mb-6">
            {{ !isSupported ? error : '将商品虚拟放置在家中，查看实际效果' }}
          </p>
          <button
            v-if="isSupported"
            class="px-8 py-3 bg-[var(--color-primary)] text-white rounded-full font-bold hover:shadow-lg transition-all disabled:opacity-60 flex items-center gap-2"
            :disabled="loading"
            @click="handleStart"
          >
            <span v-if="loading" class="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            {{ loading ? '启动中...' : '📷 开启摄像头' }}
          </button>
          <p v-if="!isSupported" class="text-xs text-gray-500 mt-3">提示: 桌面端可拖拽商品图片模拟摆放</p>
        </div>

        <!-- 叠加层 -->
        <div v-if="isActive">
          <div
            class="absolute transition-transform duration-75 pointer-events-auto"
            :class="{ 'cursor-grabbing': isDragging, 'cursor-grab': !isDragging }"
            :style="{
              left: overlayPos.x + '%',
              top: overlayPos.y + '%',
              transform: `translate(-50%, -50%) scale(${overlayPos.scale})`,
              touchAction: 'none',
            }"
            @pointerdown="onPointerDown"
          >
            <img
              :src="imageUrl"
              class="max-w-[250px] max-h-[250px] object-contain drop-shadow-2xl rounded-xl"
              style="filter: drop-shadow(0 8px 24px rgba(0,0,0,0.5))"
              alt=""
            />
          </div>

          <!-- 控制栏 -->
          <div class="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-2 bg-black/60 backdrop-blur-md rounded-full px-4 py-2.5">
            <button
              class="w-9 h-9 bg-white/20 hover:bg-white/30 rounded-full flex items-center justify-center text-white text-lg transition-colors"
              @click="zoomOut"
            >
              −
            </button>
            <span class="text-white/70 text-xs px-2">拖拽 · 缩放</span>
            <button
              class="w-9 h-9 bg-white/20 hover:bg-white/30 rounded-full flex items-center justify-center text-white text-lg transition-colors"
              @click="zoomIn"
            >
              +
            </button>
          </div>
        </div>
      </div>

      <!-- 顶部栏 -->
      <div class="absolute top-0 left-0 right-0 flex items-center justify-between p-4 z-10">
        <span class="text-white/80 text-sm font-medium">AR 试摆</span>
        <button
          class="w-9 h-9 bg-white/10 hover:bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center text-white transition-colors"
          @click="handleClose"
        >
          ✕
        </button>
      </div>
    </div>
  </div>
</template>
