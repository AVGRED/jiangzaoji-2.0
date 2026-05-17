<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, shallowRef, watch } from 'vue'
import AppHeader from '@/components/layout/AppHeader.vue'
import { products } from '@/mock/products'
import { inheritors } from '@/mock/data'
import { graphic, init, type EChartsType } from '@/utils/echarts'

const activeMenu = ref('dashboard')

const menus = [
  { id: 'dashboard', label: '数据中心', icon: '📊' },
  { id: 'products', label: '商品管理', icon: '📦' },
  { id: 'heritage', label: '传承人管理', icon: '👤' },
  { id: 'orders', label: '订单管理', icon: '📋' },
  { id: 'users', label: '用户管理', icon: '👥' },
]

const orders = [
  { id: 'o001', user: '非遗爱好者', product: '青花缠枝莲纹梅瓶', amount: 12800, status: '已完成', date: '2026-05-14' },
  { id: 'o002', user: '张先生', product: '紫檀木雕十八罗汉手串', amount: 6800, status: '待发货', date: '2026-05-13' },
  { id: 'o003', user: '李女士', product: '非遗盲盒·惊喜技艺', amount: 299, status: '待收货', date: '2026-05-12' },
  { id: 'o004', user: '王同学', product: '宜兴紫砂石瓢壶', amount: 5800, status: '售后中', date: '2026-05-11' },
  { id: 'o005', user: '赵先生', product: '苗族银饰蝴蝶妈妈项圈', amount: 9800, status: '已完成', date: '2026-05-10' },
]

const users = [
  { id: 'u001', name: '非遗爱好者', phone: '138****8888', orders: 5, amount: 32100, joinDate: '2025-01-15' },
  { id: 'u002', name: '张先生', phone: '139****9999', orders: 3, amount: 15200, joinDate: '2025-03-20' },
  { id: 'u003', name: '李女士', phone: '137****7777', orders: 8, amount: 58000, joinDate: '2024-11-08' },
]

const stats = computed(() => ({
  totalProducts: products.length,
  totalInheritors: inheritors.length,
  totalOrders: orders.length,
  totalRevenue: orders.reduce((s, o) => s + o.amount, 0),
  pendingOrders: orders.filter(o => o.status === '待发货').length,
  afterSaleOrders: orders.filter(o => o.status === '售后中').length,
}))

const trendChartRef = ref<HTMLDivElement | null>(null)
const pieChartRef = ref<HTMLDivElement | null>(null)
const lineChartRef = ref<HTMLDivElement | null>(null)
const trendChart = shallowRef<EChartsType | null>(null)
const pieChart = shallowRef<EChartsType | null>(null)
const lineChart = shallowRef<EChartsType | null>(null)

const categoryData = [
  { name: '陶瓷', value: 35, color: '#C8102E' },
  { name: '刺绣', value: 20, color: '#D946A0' },
  { name: '木雕', value: 15, color: '#B45309' },
  { name: '景泰蓝', value: 12, color: '#2563EB' },
  { name: '织锦', value: 8, color: '#DC2626' },
  { name: '其他', value: 10, color: '#9E9E9E' },
]

const salesDays = ['05/09', '05/10', '05/11', '05/12', '05/13', '05/14', '05/15']
const salesValues = [12800, 9800, 15600, 22300, 18500, 29800, 35200]
const userGrowth = [120, 158, 203, 267, 345, 432, 520]

const disposeCharts = () => {
  trendChart.value?.dispose()
  pieChart.value?.dispose()
  lineChart.value?.dispose()
  trendChart.value = null
  pieChart.value = null
  lineChart.value = null
}

const initCharts = async () => {
  if (activeMenu.value !== 'dashboard') return
  await nextTick()

  disposeCharts()

  if (trendChartRef.value) {
    trendChart.value = init(trendChartRef.value)
    trendChart.value.setOption({
      tooltip: { trigger: 'axis' },
      grid: { top: 10, right: 20, bottom: 30, left: 50 },
      xAxis: { type: 'category', data: salesDays, axisLabel: { fontSize: 11 } },
      yAxis: { type: 'value', axisLabel: { fontSize: 11, formatter: (v: number) => `¥${(v / 10000).toFixed(1)}万` } },
      series: [{
        type: 'bar',
        data: salesValues,
        itemStyle: {
          borderRadius: [8, 8, 0, 0],
          color: new graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: '#E84040' },
            { offset: 1, color: '#C8102E' },
          ]),
        },
        barWidth: 24,
      }],
    })
  }

  if (pieChartRef.value) {
    pieChart.value = init(pieChartRef.value)
    pieChart.value.setOption({
      tooltip: { trigger: 'item', formatter: '{b}: {c}%' },
      series: [{
        type: 'pie',
        radius: ['52%', '80%'],
        center: ['50%', '50%'],
        data: categoryData.map(d => ({ ...d, itemStyle: { color: d.color } })),
        label: { formatter: '{b}\n{d}%', fontSize: 11 },
        emphasis: { label: { fontSize: 16, fontWeight: 'bold' } },
      }],
    })
  }

  if (lineChartRef.value) {
    lineChart.value = init(lineChartRef.value)
    lineChart.value.setOption({
      tooltip: { trigger: 'axis' },
      grid: { top: 10, right: 20, bottom: 30, left: 50 },
      xAxis: { type: 'category', data: ['1月', '2月', '3月', '4月', '5月', '6月', '7月'], axisLabel: { fontSize: 11 } },
      yAxis: { type: 'value', axisLabel: { fontSize: 11, formatter: (v: number) => `${v}万` } },
      series: [{
        type: 'line',
        data: userGrowth,
        smooth: true,
        lineStyle: { color: '#D4AF37', width: 3 },
        itemStyle: { color: '#D4AF37' },
        areaStyle: {
          color: new graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(212,175,55,0.25)' },
            { offset: 1, color: 'rgba(212,175,55,0.02)' },
          ]),
        },
        symbol: 'circle',
        symbolSize: 6,
      }],
    })
  }
}

const resizeCharts = () => {
  trendChart.value?.resize()
  pieChart.value?.resize()
  lineChart.value?.resize()
}

onMounted(() => {
  initCharts()
  window.addEventListener('resize', resizeCharts)
})

onUnmounted(() => {
  window.removeEventListener('resize', resizeCharts)
  disposeCharts()
})

watch(activeMenu, (menu) => {
  if (menu === 'dashboard') {
    initCharts()
  } else {
    disposeCharts()
  }
})
</script>

<template>
  <div class="min-h-screen bg-gray-50">
    <AppHeader />

    <div class="pt-16 flex">
      <aside class="w-56 bg-white min-h-[calc(100vh-4rem)] shadow-sm flex-shrink-0 hidden lg:block">
        <div class="p-4">
          <h2 class="font-bold text-sm text-gray-400 mb-4 px-3">管理后台</h2>
          <nav class="space-y-1">
            <button
              v-for="menu in menus"
              :key="menu.id"
              :class="[
                'w-full flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-medium transition-colors',
                activeMenu === menu.id
                  ? 'bg-red-50 text-[var(--color-primary)]'
                  : 'text-gray-600 hover:bg-gray-50'
              ]"
              @click="activeMenu = menu.id"
            >
              <span>{{ menu.icon }}</span>
              {{ menu.label }}
            </button>
          </nav>
        </div>
      </aside>

      <main class="flex-1 p-6 overflow-x-auto">
        <!-- 数据中心 -->
        <div v-if="activeMenu === 'dashboard'">
          <h1 class="text-2xl font-bold mb-6">数据中心</h1>

          <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
            <div class="bg-white rounded-xl p-4 shadow-sm">
              <p class="text-xs text-gray-400 mb-1">商品总数</p>
              <p class="text-2xl font-bold">{{ stats.totalProducts }}</p>
            </div>
            <div class="bg-white rounded-xl p-4 shadow-sm">
              <p class="text-xs text-gray-400 mb-1">传承人总数</p>
              <p class="text-2xl font-bold">{{ stats.totalInheritors }}</p>
            </div>
            <div class="bg-white rounded-xl p-4 shadow-sm">
              <p class="text-xs text-gray-400 mb-1">订单总数</p>
              <p class="text-2xl font-bold">{{ stats.totalOrders }}</p>
            </div>
            <div class="bg-white rounded-xl p-4 shadow-sm">
              <p class="text-xs text-gray-400 mb-1">总收入</p>
              <p class="text-2xl font-bold text-[var(--color-primary)]">¥{{ stats.totalRevenue.toLocaleString() }}</p>
            </div>
            <div class="bg-white rounded-xl p-4 shadow-sm">
              <p class="text-xs text-gray-400 mb-1">待发货</p>
              <p class="text-2xl font-bold text-amber-500">{{ stats.pendingOrders }}</p>
            </div>
            <div class="bg-white rounded-xl p-4 shadow-sm">
              <p class="text-xs text-gray-400 mb-1">售后中</p>
              <p class="text-2xl font-bold text-red-500">{{ stats.afterSaleOrders }}</p>
            </div>
          </div>

          <!-- ECharts 图表区 -->
          <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            <div class="bg-white rounded-2xl shadow-sm p-6">
              <h3 class="font-bold mb-4">销售趋势（近7天）</h3>
              <div ref="trendChartRef" class="h-64" />
            </div>
            <div class="bg-white rounded-2xl shadow-sm p-6">
              <h3 class="font-bold mb-4">品类销售占比</h3>
              <div ref="pieChartRef" class="h-64" />
            </div>
          </div>
          <div class="mb-8">
            <div class="bg-white rounded-2xl shadow-sm p-6">
              <h3 class="font-bold mb-4">用户增长趋势</h3>
              <div ref="lineChartRef" class="h-64" />
            </div>
          </div>

          <div class="bg-white rounded-2xl shadow-sm p-6">
            <h3 class="font-bold mb-4">用户画像</h3>
            <div class="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
              <div><p class="text-xs text-gray-400 mb-1">性别比例</p><p class="text-lg font-bold">女 58% | 男 42%</p></div>
              <div><p class="text-xs text-gray-400 mb-1">年龄分布</p><p class="text-lg font-bold">25-35岁占 45%</p></div>
              <div><p class="text-xs text-gray-400 mb-1">城市分布</p><p class="text-lg font-bold">一线城市占 62%</p></div>
              <div><p class="text-xs text-gray-400 mb-1">客单价</p><p class="text-lg font-bold">¥2,380</p></div>
            </div>
          </div>
        </div>

        <!-- 商品管理 -->
        <div v-if="activeMenu === 'products'">
          <div class="flex items-center justify-between mb-6">
            <h1 class="text-2xl font-bold">商品管理</h1>
            <button class="btn-primary text-sm">+ 新增商品</button>
          </div>
          <div class="bg-white rounded-2xl shadow-sm overflow-hidden">
            <table class="w-full text-sm">
              <thead class="bg-gray-50">
                <tr>
                  <th class="text-left px-6 py-4 font-medium text-gray-500">商品名称</th>
                  <th class="text-left px-6 py-4 font-medium text-gray-500">品类</th>
                  <th class="text-left px-6 py-4 font-medium text-gray-500">传承人</th>
                  <th class="text-left px-6 py-4 font-medium text-gray-500">价格</th>
                  <th class="text-left px-6 py-4 font-medium text-gray-500">等级</th>
                  <th class="text-left px-6 py-4 font-medium text-gray-500">库存</th>
                  <th class="text-left px-6 py-4 font-medium text-gray-500">操作</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="p in products.slice(0, 6)" :key="p.id" class="border-t border-gray-50 hover:bg-gray-50">
                  <td class="px-6 py-4">
                    <div class="flex items-center gap-3">
                      <img :src="p.images[0]" class="w-10 h-10 rounded-lg object-cover" alt="" />
                      <span class="font-medium">{{ p.name }}</span>
                    </div>
                  </td>
                  <td class="px-6 py-4 text-gray-500">{{ p.category }}</td>
                  <td class="px-6 py-4 text-gray-500">{{ p.heritageName }}</td>
                  <td class="px-6 py-4 font-bold">¥{{ p.price.toLocaleString() }}</td>
                  <td class="px-6 py-4"><span class="bg-red-50 text-[var(--color-primary)] text-xs px-2 py-0.5 rounded-full">{{ p.level }}</span></td>
                  <td class="px-6 py-4 text-gray-500">{{ p.stock }}</td>
                  <td class="px-6 py-4">
                    <div class="flex gap-2">
                      <button class="text-[var(--color-primary)] text-xs">编辑</button>
                      <button class="text-red-500 text-xs">下架</button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- 传承人管理 -->
        <div v-if="activeMenu === 'heritage'">
          <div class="flex items-center justify-between mb-6">
            <h1 class="text-2xl font-bold">传承人管理</h1>
            <button class="btn-primary text-sm">+ 新增传承人</button>
          </div>
          <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            <div v-for="inh in inheritors" :key="inh.id" class="bg-white rounded-2xl shadow-sm p-5 flex gap-4">
              <img :src="inh.avatar" :alt="inh.name" class="w-16 h-16 rounded-xl object-cover" />
              <div class="flex-1">
                <div class="flex items-center justify-between mb-1">
                  <h3 class="font-bold">{{ inh.name }}</h3>
                  <span :class="['text-xs px-2 py-0.5 rounded-full', inh.level === '国家级' ? 'bg-red-50 text-red-500' : 'bg-blue-50 text-blue-500']">{{ inh.level }}</span>
                </div>
                <p class="text-xs text-gray-500">{{ inh.category }} · 从业{{ inh.experience }}年</p>
                <div class="flex gap-2 mt-3">
                  <button class="text-xs text-[var(--color-primary)]">审核</button>
                  <button class="text-xs text-gray-400">编辑</button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 订单管理 -->
        <div v-if="activeMenu === 'orders'">
          <h1 class="text-2xl font-bold mb-6">订单管理</h1>
          <div class="bg-white rounded-2xl shadow-sm overflow-hidden">
            <table class="w-full text-sm">
              <thead class="bg-gray-50">
                <tr>
                  <th class="text-left px-6 py-4 font-medium text-gray-500">订单号</th>
                  <th class="text-left px-6 py-4 font-medium text-gray-500">用户</th>
                  <th class="text-left px-6 py-4 font-medium text-gray-500">商品</th>
                  <th class="text-left px-6 py-4 font-medium text-gray-500">金额</th>
                  <th class="text-left px-6 py-4 font-medium text-gray-500">状态</th>
                  <th class="text-left px-6 py-4 font-medium text-gray-500">日期</th>
                  <th class="text-left px-6 py-4 font-medium text-gray-500">操作</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="order in orders" :key="order.id" class="border-t border-gray-50 hover:bg-gray-50">
                  <td class="px-6 py-4 font-mono text-xs">{{ order.id }}</td>
                  <td class="px-6 py-4">{{ order.user }}</td>
                  <td class="px-6 py-4 text-gray-600 max-w-[200px] truncate">{{ order.product }}</td>
                  <td class="px-6 py-4 font-bold">¥{{ order.amount.toLocaleString() }}</td>
                  <td class="px-6 py-4">
                    <span
:class="[
                      'text-xs px-2 py-0.5 rounded-full',
                      order.status === '已完成' ? 'bg-green-100 text-green-600' :
                      order.status === '待发货' ? 'bg-blue-100 text-blue-600' :
                      order.status === '待收货' ? 'bg-amber-100 text-amber-600' :
                      'bg-red-100 text-red-600'
                    ]">{{ order.status }}</span>
                  </td>
                  <td class="px-6 py-4 text-gray-400">{{ order.date }}</td>
                  <td class="px-6 py-4"><button class="text-[var(--color-primary)] text-xs">详情</button></td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- 用户管理 -->
        <div v-if="activeMenu === 'users'">
          <h1 class="text-2xl font-bold mb-6">用户管理</h1>
          <div class="bg-white rounded-2xl shadow-sm overflow-hidden">
            <table class="w-full text-sm">
              <thead class="bg-gray-50">
                <tr>
                  <th class="text-left px-6 py-4 font-medium text-gray-500">用户ID</th>
                  <th class="text-left px-6 py-4 font-medium text-gray-500">昵称</th>
                  <th class="text-left px-6 py-4 font-medium text-gray-500">手机号</th>
                  <th class="text-left px-6 py-4 font-medium text-gray-500">订单数</th>
                  <th class="text-left px-6 py-4 font-medium text-gray-500">消费总额</th>
                  <th class="text-left px-6 py-4 font-medium text-gray-500">注册日期</th>
                  <th class="text-left px-6 py-4 font-medium text-gray-500">操作</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="user in users" :key="user.id" class="border-t border-gray-50 hover:bg-gray-50">
                  <td class="px-6 py-4 font-mono text-xs">{{ user.id }}</td>
                  <td class="px-6 py-4 font-medium">{{ user.name }}</td>
                  <td class="px-6 py-4 text-gray-500">{{ user.phone }}</td>
                  <td class="px-6 py-4">{{ user.orders }}</td>
                  <td class="px-6 py-4 font-bold">¥{{ user.amount.toLocaleString() }}</td>
                  <td class="px-6 py-4 text-gray-400">{{ user.joinDate }}</td>
                  <td class="px-6 py-4"><button class="text-[var(--color-primary)] text-xs">查看</button></td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  </div>
</template>
