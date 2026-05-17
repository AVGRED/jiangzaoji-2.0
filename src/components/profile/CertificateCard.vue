<script setup lang="ts">
import { ref } from 'vue'

const props = defineProps<{
  productName: string
  heritageName: string
  txHash: string
  date: string
  ownerName?: string
  productImage?: string
}>()

const downloading = ref(false)
const canvasRef = ref<HTMLCanvasElement | null>(null)

const COLORS = {
  primary: '#C8102E',
  gold: '#D4AF37',
  ink: '#212121',
  light: '#fdfaf3',
  accent: '#1A535C',
}

function drawCertificate(ctx: CanvasRenderingContext2D, w: number, h: number) {
  // 背景
  ctx.fillStyle = COLORS.light
  ctx.fillRect(0, 0, w, h)

  // 装饰边框
  ctx.strokeStyle = COLORS.gold
  ctx.lineWidth = 4
  ctx.strokeRect(16, 16, w - 32, h - 32)

  ctx.strokeStyle = COLORS.primary
  ctx.lineWidth = 1
  ctx.strokeRect(24, 24, w - 48, h - 48)

  // 顶部装饰线
  const cx = w / 2
  ctx.beginPath()
  ctx.moveTo(cx - 80, 50)
  ctx.lineTo(cx - 20, 50)
  ctx.strokeStyle = COLORS.gold
  ctx.lineWidth = 2
  ctx.stroke()

  ctx.beginPath()
  ctx.moveTo(cx + 20, 50)
  ctx.lineTo(cx + 80, 50)
  ctx.stroke()

  // 钻石 icon
  ctx.font = '24px serif'
  ctx.fillStyle = COLORS.gold
  ctx.textAlign = 'center'
  ctx.fillText('💎', cx, 56)

  // 标题
  ctx.font = 'bold 28px "Noto Serif SC", serif'
  ctx.fillStyle = COLORS.ink
  ctx.fillText('数字收藏证书', cx, 100)

  ctx.font = '12px "Noto Sans SC", sans-serif'
  ctx.fillStyle = '#888'
  ctx.fillText('DIGITAL COLLECTION CERTIFICATE', cx, 120)

  // 分隔线
  ctx.beginPath()
  ctx.moveTo(80, 140)
  ctx.lineTo(w - 80, 140)
  ctx.strokeStyle = COLORS.gold
  ctx.lineWidth = 1
  ctx.setLineDash([4, 4])
  ctx.stroke()
  ctx.setLineDash([])

  // 信息
  const infoStartY = 170
  const lineH = 36
  ctx.textAlign = 'left'
  ctx.font = '14px "Noto Sans SC", sans-serif'
  ctx.fillStyle = '#666'

  const fields = [
    { label: '作品名称', value: props.productName },
    { label: '传承人', value: props.heritageName },
    { label: '区块链编号', value: props.txHash },
    { label: '发行日期', value: props.date },
    { label: '持有者', value: props.ownerName || '匠造集用户' },
  ]

  fields.forEach((f, i) => {
    const y = infoStartY + i * lineH
    ctx.fillStyle = '#888'
    ctx.font = '13px "Noto Sans SC", sans-serif'
    ctx.fillText(f.label, 80, y)
    ctx.fillStyle = COLORS.ink
    ctx.font = 'bold 14px "Noto Sans SC", sans-serif'
    ctx.fillText(f.value, 200, y)
  })

  // 纹样装饰
  ctx.globalAlpha = 0.06
  ctx.font = 'bold 120px "Noto Serif SC", serif'
  ctx.fillStyle = COLORS.primary
  ctx.textAlign = 'right'
  ctx.fillText('匠', w - 60, h - 50)
  ctx.globalAlpha = 1

  // 底部文字
  ctx.textAlign = 'center'
  ctx.font = '11px "Noto Sans SC", sans-serif'
  ctx.fillStyle = '#999'
  ctx.fillText('本证书由 匠造集 颁发 · 区块链存证 · 不可篡改', cx, h - 80)
  ctx.fillText('JiangZaoJi Digital Heritage Platform · Blockchain Verified', cx, h - 60)

  // 红色印章
  const sealX = w - 100
  const sealY = h - 120
  ctx.beginPath()
  ctx.arc(sealX, sealY, 32, 0, Math.PI * 2)
  ctx.fillStyle = 'rgba(200,16,46,0.12)'
  ctx.fill()
  ctx.strokeStyle = COLORS.primary
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.arc(sealX, sealY, 28, 0, Math.PI * 2)
  ctx.stroke()
  ctx.font = 'bold 16px "Noto Serif SC", serif'
  ctx.fillStyle = COLORS.primary
  ctx.fillText('匠造', sealX, sealY - 2)
  ctx.font = '10px "Noto Serif SC", serif'
  ctx.fillText('JZJ', sealX, sealY + 18)
}

const download = () => {
  const canvas = document.createElement('canvas')
  canvas.width = 800
  canvas.height = 560
  const ctx = canvas.getContext('2d')
  if (!ctx) return

  drawCertificate(ctx, canvas.width, canvas.height)

  downloading.value = true
  setTimeout(() => {
    const link = document.createElement('a')
    link.download = `数字证书-${props.productName}.png`
    link.href = canvas.toDataURL('image/png')
    link.click()
    downloading.value = false
  }, 300)
}

const preview = () => {
  if (!canvasRef.value) return
  const ctx = canvasRef.value.getContext('2d')
  if (!ctx) return
  drawCertificate(ctx, canvasRef.value.width, canvasRef.value.height)
}
</script>

<template>
  <div class="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
    <!-- 预览 -->
    <div class="p-4 bg-gradient-to-br from-amber-50 to-yellow-50">
      <canvas
        ref="canvasRef"
        width="800"
        height="560"
        class="w-full h-auto rounded-lg shadow-inner border border-amber-200/50"
        @vue:mounted="preview"
      />
    </div>

    <!-- 操作 -->
    <div class="p-4 flex gap-3">
      <button
        class="flex-1 py-3 bg-[var(--color-primary)] text-white rounded-xl font-bold hover:bg-[var(--color-primary-dark)] transition-all disabled:opacity-60 flex items-center justify-center gap-2"
        :disabled="downloading"
        @click="download"
      >
        <span v-if="downloading" class="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
        <span v-else>⬇</span>
        {{ downloading ? '生成中...' : '下载证书 (PNG)' }}
      </button>
    </div>

    <div class="px-4 pb-4">
      <p class="text-xs text-gray-400 text-center">
        证书基于区块链技术存证，信息不可篡改
      </p>
    </div>
  </div>
</template>
