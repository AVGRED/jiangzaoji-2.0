<script setup lang="ts">
import { ref, onMounted, onUnmounted, shallowRef } from 'vue'
import { heritageProjects } from '@/mock/data'
import type { HeritageProject } from '@/types'
import { init, registerMap, type EChartsType } from '@/utils/echarts'

const chartRef = ref<HTMLDivElement | null>(null)
const chart = shallowRef<EChartsType | null>(null)
const activeProvince = ref('')
const activeProjects = ref<HeritageProject[]>([])
const showPanel = ref(false)
let cleanup: (() => void) | null = null

const provinceProjects = (province: string) =>
  heritageProjects.filter(p => p.province === province)

const chartOptions = () => {
  const scatterData = heritageProjects.map(p => ({
    name: p.name,
    value: [p.lng, p.lat, p],
  }))

  return {
    tooltip: {
      trigger: 'item',
      backgroundColor: 'rgba(255,255,255,0.95)',
      borderColor: 'rgba(200,16,46,0.3)',
      textStyle: { color: '#212121', fontSize: 13 },
      formatter(params: any) {
        if (params.seriesType === 'scatter' || params.seriesType === 'effectScatter') {
          const p = params.value[2] as HeritageProject
          return `<div style="padding:4px 0">
            <div style="font-weight:700;font-size:14px;color:#C8102E;margin-bottom:4px">${p.name}</div>
            <div style="font-size:12px;color:#666">📍 ${p.province}${p.city}</div>
            <div style="font-size:12px;color:#666">🏷 ${p.category} · ${p.level} · ${p.year}</div>
            <div style="font-size:12px;color:#999;margin-top:4px;max-width:220px">${p.description}</div>
          </div>`
        }
        return params.name
      },
    },
    geo: {
      map: 'china',
      roam: true,
      zoom: 1.2,
      center: [105, 36],
      label: { show: false },
      emphasis: {
        label: { show: true, color: '#212121', fontSize: 12 },
        itemStyle: { areaColor: 'rgba(212,175,55,0.25)' },
      },
      itemStyle: {
        areaColor: '#f5f0e8',
        borderColor: 'rgba(200,16,46,0.15)',
        borderWidth: 1.5,
      },
    },
    series: [
      {
        type: 'scatter',
        coordinateSystem: 'geo',
        data: scatterData,
        symbolSize: (val: any) => {
          const p = val[2] as HeritageProject
          return p.level === '国家级' ? 14 : 10
        },
        encode: { value: 2 },
        label: {
          show: true,
          formatter: '{b}',
          position: 'right',
          fontSize: 10,
          color: '#555',
          distance: 6,
        },
        emphasis: {
          label: { fontSize: 13, fontWeight: 'bold', color: '#C8102E' },
          scale: 2,
        },
        itemStyle: {
          color: (params: any) => {
            const p = params.value[2] as HeritageProject
            const colors: Record<string, string> = {
              '陶瓷': '#C8102E', '刺绣': '#D946A0', '木雕': '#B45309',
              '景泰蓝': '#2563EB', '玉雕': '#059669', '金属工艺': '#D97706',
              '织锦': '#DC2626', '紫砂': '#57534E', '剪纸': '#E84040', '其他': '#7CB342',
            }
            return colors[p.category] || '#C8102E'
          },
          shadowBlur: 8,
          shadowColor: 'rgba(200,16,46,0.3)',
        },
      },
      {
        type: 'effectScatter',
        coordinateSystem: 'geo',
        data: scatterData.filter((_, i) => i < 8),
        symbolSize: 6,
        rippleEffect: { brushType: 'stroke', scale: 3, period: 5 },
        showEffectOn: 'render',
        itemStyle: { color: '#D4AF37' },
        zlevel: 1,
      },
    ],
  }
}

onMounted(async () => {
  if (!chartRef.value) return

  try {
    const resp = await fetch('https://geo.datav.aliyun.com/areas_v3/bound/100000_full.json')
    const geoJson = await resp.json()
    registerMap('china', geoJson)
  } catch {
    // 地图加载失败时使用空地图降级
    registerMap('china', { type: 'FeatureCollection', features: [] })
  }

  chart.value = init(chartRef.value, undefined, { renderer: 'canvas' })
  chart.value.setOption(chartOptions())

  chart.value.on('click', (params: any) => {
    if (params.componentType === 'series' && params.value) {
      const p = params.value[2] as HeritageProject
      activeProvince.value = p.province
      activeProjects.value = provinceProjects(p.province)
      showPanel.value = true
    }
  })

  const handleResize = () => chart.value?.resize()
  window.addEventListener('resize', handleResize)
  cleanup = () => {
    window.removeEventListener('resize', handleResize)
    chart.value?.dispose()
  }
})

onUnmounted(() => {
  cleanup?.()
})

const closePanel = () => {
  showPanel.value = false
}
</script>

<template>
  <div class="relative">
    <div ref="chartRef" class="w-full h-[550px]" />

    <!-- 省份详情浮层 -->
    <Transition name="panel">
      <div
        v-if="showPanel"
        class="absolute top-4 right-4 w-72 max-h-[500px] bg-white/95 backdrop-blur-xl rounded-2xl shadow-xl border border-gray-100 p-5 overflow-y-auto z-10"
      >
        <div class="flex items-center justify-between mb-4">
          <h3 class="text-lg font-bold text-[var(--color-ink)]">{{ activeProvince }}非遗项目</h3>
          <button
            class="w-7 h-7 rounded-full bg-gray-100 flex items-center justify-center text-sm hover:bg-red-50 hover:text-[var(--color-primary)] transition-colors"
            @click="closePanel"
          >
            ✕
          </button>
        </div>
        <div class="space-y-3">
          <div
            v-for="p in activeProjects"
            :key="p.id"
            class="bg-gradient-to-r from-red-50/50 to-transparent rounded-xl p-3 border border-red-100/50"
          >
            <div class="flex items-center gap-2 mb-1">
              <span class="text-xs font-bold px-2 py-0.5 rounded-full text-white" :style="{ backgroundColor: '#C8102E' }">
                {{ p.level }}
              </span>
              <span class="text-xs text-gray-400">{{ p.year }}</span>
            </div>
            <h4 class="font-bold text-sm mb-1">{{ p.name }}</h4>
            <p class="text-xs text-gray-500 mb-1">📍 {{ p.city }}</p>
            <p class="text-xs text-gray-400 leading-relaxed">{{ p.description }}</p>
          </div>
        </div>
      </div>
    </Transition>

    <!-- 图例 -->
    <div class="absolute bottom-4 left-4 flex flex-wrap gap-2">
      <span
        v-for="cat in ['陶瓷', '刺绣', '木雕', '景泰蓝', '玉雕', '金属工艺', '织锦']"
        :key="cat"
        class="text-xs px-2.5 py-1 rounded-full bg-white/90 backdrop-blur-sm shadow-sm text-gray-600"
      >
        <span
          class="inline-block w-2 h-2 rounded-full mr-1.5 align-middle"
          :style="{
            backgroundColor: {
              '陶瓷': '#C8102E', '刺绣': '#D946A0', '木雕': '#B45309',
              '景泰蓝': '#2563EB', '玉雕': '#059669', '金属工艺': '#D97706',
              '织锦': '#DC2626',
            }[cat],
          }"
        />
        {{ cat }}
      </span>
    </div>
  </div>
</template>

<style scoped>
.panel-enter-active,
.panel-leave-active {
  transition: all 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94);
}
.panel-enter-from,
.panel-leave-to {
  opacity: 0;
  transform: translateX(20px);
}
</style>
