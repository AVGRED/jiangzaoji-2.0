import { ref, onUnmounted } from 'vue'

export function useAR() {
  const stream = ref<MediaStream | null>(null)
  const videoRef = ref<HTMLVideoElement | null>(null)
  const canvasRef = ref<HTMLCanvasElement | null>(null)
  const isActive = ref(false)
  const isSupported = ref(true)
  const error = ref('')
  const loading = ref(false)

  const overlayPos = ref({ x: 50, y: 50, scale: 0.35 })
  const isDragging = ref(false)

  const start = async () => {
    loading.value = true
    error.value = ''
    try {
      const s = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } },
      })
      stream.value = s
      if (videoRef.value) {
        videoRef.value.srcObject = s
        await videoRef.value.play()
        isActive.value = true
      }
    } catch {
      isSupported.value = false
      error.value = '无法访问摄像头，请检查权限设置或在HTTPS环境下使用'
    } finally {
      loading.value = false
    }
  }

  const stop = () => {
    stream.value?.getTracks().forEach(t => t.stop())
    stream.value = null
    isActive.value = false
  }

  // 拖拽控制叠加层位置
  let dragStart = { x: 0, y: 0, ox: 0, oy: 0 }

  const onPointerDown = (e: PointerEvent) => {
    isDragging.value = true
    dragStart = {
      x: e.clientX,
      y: e.clientY,
      ox: overlayPos.value.x,
      oy: overlayPos.value.y,
    }
    ;(e.target as HTMLElement).setPointerCapture(e.pointerId)
  }

  const onPointerMove = (e: PointerEvent) => {
    if (!isDragging.value) return
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect()
    const dx = ((e.clientX - dragStart.x) / rect.width) * 100
    const dy = ((e.clientY - dragStart.y) / rect.height) * 100
    overlayPos.value = {
      x: Math.max(5, Math.min(85, dragStart.ox + dx)),
      y: Math.max(5, Math.min(80, dragStart.oy + dy)),
      scale: overlayPos.value.scale,
    }
  }

  const onPointerUp = () => {
    isDragging.value = false
  }

  const zoomIn = () => {
    overlayPos.value.scale = Math.min(0.7, overlayPos.value.scale + 0.05)
  }

  const zoomOut = () => {
    overlayPos.value.scale = Math.max(0.15, overlayPos.value.scale - 0.05)
  }

  onUnmounted(stop)

  return {
    videoRef,
    canvasRef,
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
  }
}
