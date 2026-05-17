<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AppHeader from '@/components/layout/AppHeader.vue'
import AppFooter from '@/components/layout/AppFooter.vue'
import CertificateCard from '@/components/profile/CertificateCard.vue'
import { useUserStore } from '@/stores/user'
import { useCommerceStore } from '@/stores/commerce'

const router = useRouter()
const route = useRoute()
const userStore = useUserStore()
const commerceStore = useCommerceStore()

const activeTab = ref(typeof route.query.tab === 'string' ? route.query.tab : 'orders')

if (!userStore.isLoggedIn) {
  router.push('/login')
}

const tabs = [
  { id: 'orders', label: '我的订单', icon: '📦' },
  { id: 'collections', label: '我的收藏', icon: '❤️' },
  { id: 'custom', label: '我的定制', icon: '🎨' },
  { id: 'certificates', label: '数字证书', icon: '🏅' },
  { id: 'settings', label: '账号设置', icon: '⚙️' },
]

const orders = computed(() => commerceStore.orders)
const collections = computed(() => commerceStore.collections)
const customOrders = computed(() => commerceStore.customOrders)

const expandedOrderId = ref('')
const showAfterSale = ref(false)
const afterSaleOrderId = ref('')
const afterSaleReason = ref('')
const afterSaleSubmitted = ref(false)

const showReview = ref(false)
const reviewOrderId = ref('')
const reviewRating = ref(5)
const reviewText = ref('')
const reviewSubmitted = ref(false)

const toggleOrderDetail = (orderId: string) => {
  expandedOrderId.value = expandedOrderId.value === orderId ? '' : orderId
}

const openAfterSale = (orderId: string) => {
  afterSaleOrderId.value = orderId
  afterSaleReason.value = ''
  afterSaleSubmitted.value = false
  showAfterSale.value = true
}

const submitAfterSale = async () => {
  await new Promise(r => setTimeout(r, 1200))
  commerceStore.requestAfterSale(afterSaleOrderId.value, afterSaleReason.value)
  afterSaleSubmitted.value = true
}

const openReview = (orderId: string) => {
  reviewOrderId.value = orderId
  reviewRating.value = 5
  reviewText.value = ''
  reviewSubmitted.value = false
  showReview.value = true
}

const submitReview = async () => {
  await new Promise(r => setTimeout(r, 1000))
  commerceStore.markReviewed(reviewOrderId.value)
  if (userStore.user) userStore.user.points += 5
  reviewSubmitted.value = true
}

const confirmReceipt = (orderId: string) => {
  commerceStore.confirmReceipt(orderId)
}

const certificates = [
  { id: 'cert001', productName: '青花缠枝莲纹梅瓶', txHash: 'NFT-JDZ-2024-0001', date: '2026-04-15', heritageName: '李青瓷' },
  { id: 'cert002', productName: '紫檀木雕十八罗汉手串', txHash: 'NFT-DY-2024-0003', date: '2026-05-10', heritageName: '陆木雕' },
]

const goShop = () => router.push('/shop')
const openCollection = (target?: string) => {
  if (target) router.push(target)
}
</script>

<template>
  <div class="min-h-screen bg-[var(--color-rice)]">
    <AppHeader />

    <div class="pt-20 pb-16">
      <div class="container-page">
        <div class="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <div class="lg:col-span-1">
            <div class="bg-white rounded-2xl shadow-sm p-6 text-center sticky top-24">
              <img
                :src="userStore.user?.avatar"
                :alt="userStore.user?.nickname"
                class="w-20 h-20 mx-auto rounded-full object-cover border-3 border-[var(--color-gold)] mb-4"
              />
              <h2 class="font-bold text-lg">{{ userStore.user?.nickname }}</h2>
              <p class="text-sm text-gray-500">{{ userStore.user?.role === 'user' ? '非遗爱好者' : '传承人' }}</p>
              <div class="flex justify-center gap-4 mt-4 text-sm">
                <div><span class="font-bold text-[var(--color-primary)]">{{ userStore.user?.points || 0 }}</span><p class="text-xs text-gray-400">积分</p></div>
                <div><span class="font-bold text-[var(--color-primary)]">{{ orders.length }}</span><p class="text-xs text-gray-400">订单</p></div>
                <div><span class="font-bold text-[var(--color-primary)]">{{ collections.length }}</span><p class="text-xs text-gray-400">收藏</p></div>
              </div>
              <div class="mt-6 space-y-1">
                <button
                  v-for="tab in tabs"
                  :key="tab.id"
                  :class="[
                    'w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors',
                    activeTab === tab.id ? 'bg-red-50 text-[var(--color-primary)]' : 'text-gray-600 hover:bg-gray-50'
                  ]"
                  @click="activeTab = tab.id"
                >
                  <span>{{ tab.icon }}</span>
                  {{ tab.label }}
                </button>
              </div>
            </div>
          </div>

          <div class="lg:col-span-3">
            <!-- 我的订单 -->
            <div v-if="activeTab === 'orders'" class="space-y-4">
              <h3 class="font-bold text-xl mb-4">我的订单</h3>
              <div v-if="orders.length === 0" class="bg-white rounded-2xl shadow-sm p-16 text-center">
                <span class="text-4xl block mb-4">📦</span>
                <p class="text-gray-500 mb-4">还没有订单</p>
                <button class="btn-primary" @click="goShop">去逛逛</button>
              </div>
                <div v-for="order in orders" :key="order.id" class="bg-white rounded-2xl shadow-sm overflow-hidden">
                <!-- 订单头部 -->
                <div class="p-5">
                  <div class="flex items-center justify-between mb-3">
                    <span class="text-xs text-gray-400">订单号: {{ order.id }}</span>
                    <span :class="['text-xs px-3 py-1 rounded-full font-medium', order.status === '已完成' ? 'bg-green-100 text-green-600' : order.status === '待发货' ? 'bg-blue-100 text-blue-600' : order.status === '售后中' ? 'bg-red-100 text-red-600' : 'bg-amber-100 text-amber-600']">
                      {{ order.status }}
                    </span>
                  </div>
                  <div class="flex gap-4">
                    <img :src="order.image" :alt="order.productName" class="w-20 h-20 rounded-xl object-cover" />
                    <div class="flex-1">
                      <h4 class="font-bold text-sm">{{ order.productName }}</h4>
                      <p class="text-xs text-gray-400 mt-1">{{ order.date }}</p>
                      <div class="flex items-center justify-between mt-2">
                        <span class="text-[var(--color-primary)] font-bold">¥{{ order.totalAmount.toLocaleString() }}</span>
                        <div class="flex gap-2">
                          <button class="text-xs px-3 py-1.5 border border-gray-200 rounded-full hover:border-[var(--color-primary)] transition-colors" @click="toggleOrderDetail(order.id)">
                            {{ expandedOrderId === order.id ? '收起' : '查看详情' }}
                          </button>
                          <button v-if="order.status === '待收货'" class="text-xs px-3 py-1.5 bg-[var(--color-primary)] text-white rounded-full" @click="confirmReceipt(order.id)">确认收货</button>
                          <button v-if="order.status === '已完成' && !order.reviewed" class="text-xs px-3 py-1.5 bg-amber-100 text-amber-700 rounded-full hover:bg-amber-200 transition-colors" @click="openReview(order.id)">评价晒单</button>
                          <button v-if="order.status !== '已完成' && order.status !== '已取消'" class="text-xs px-3 py-1.5 border border-red-200 text-red-500 rounded-full hover:bg-red-50 transition-colors" @click="openAfterSale(order.id)">申请售后</button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <!-- 物流追踪时间线 -->
                <div v-if="expandedOrderId === order.id" class="border-t border-gray-100 bg-gray-50/50 p-5">
                  <h5 class="text-sm font-bold text-gray-600 mb-4">物流追踪</h5>
                  <div class="relative">
                    <div v-if="order.items.length" class="mb-5 space-y-2">
                      <p class="text-sm font-bold text-gray-600">商品明细</p>
                      <div v-for="item in order.items" :key="item.productId" class="flex items-center justify-between rounded-xl bg-white px-3 py-2 text-xs text-gray-500">
                        <span>{{ item.productName }} × {{ item.quantity }}</span>
                        <span>¥{{ (item.price * item.quantity).toLocaleString() }}</span>
                      </div>
                    </div>
                    <div class="absolute left-4 top-2 bottom-2 w-0.5 bg-gray-200" />
                    <div v-for="(step, i) in order.tracking" :key="i" class="relative flex items-start gap-4 mb-4 last:mb-0">
                      <div :class="['relative z-10 w-8 h-8 rounded-full flex items-center justify-center text-sm flex-shrink-0', step.done ? 'bg-[var(--color-primary)] text-white' : 'bg-gray-200 text-gray-400']">
                        {{ step.done ? '✓' : i + 1 }}
                      </div>
                      <div class="flex-1 min-w-0">
                        <p :class="['text-sm font-medium', step.done ? 'text-gray-800' : 'text-gray-400']">{{ step.label }}</p>
                        <p class="text-xs text-gray-400 mt-0.5">{{ step.time || '等待中' }}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- 我的收藏 -->
            <div v-if="activeTab === 'collections'" class="space-y-4">
              <h3 class="font-bold text-xl mb-4">我的收藏</h3>
              <div v-if="collections.length === 0" class="bg-white rounded-2xl shadow-sm p-16 text-center">
                <span class="text-4xl block mb-4">❤️</span>
                <p class="text-gray-500 mb-4">还没有收藏</p>
                <button class="btn-primary" @click="goShop">去发现作品</button>
              </div>
              <div v-else class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div v-for="item in collections" :key="item.id" class="bg-white rounded-2xl shadow-sm p-4 flex gap-4 hover:shadow-md transition-shadow cursor-pointer" @click="openCollection(item.target)">
                  <img :src="item.image" :alt="item.name" class="w-16 h-16 rounded-xl object-cover" />
                  <div class="flex-1">
                    <h4 class="font-bold text-sm">{{ item.name }}</h4>
                    <p class="text-xs text-gray-400 mt-1">
                      <span :class="['inline-block px-2 py-0.5 rounded-full text-xs mr-1', item.type === 'product' ? 'bg-red-50 text-red-500' : item.type === 'heritage' ? 'bg-blue-50 text-blue-500' : 'bg-green-50 text-green-500']">
                        {{ item.type === 'product' ? '作品' : item.type === 'heritage' ? '传承人' : '课程' }}
                      </span>
                      {{ item.date }}
                    </p>
                  </div>
                  <span class="text-red-400 self-center">❤️</span>
                </div>
              </div>
            </div>

            <!-- 我的定制 -->
            <div v-if="activeTab === 'custom'" class="space-y-4">
              <h3 class="font-bold text-xl mb-4">我的定制</h3>
              <div v-if="customOrders.length === 0" class="bg-white rounded-2xl shadow-sm p-16 text-center">
                <span class="text-4xl block mb-4">🎨</span>
                <p class="text-gray-500 mb-4">还没有定制需求</p>
                <button class="btn-primary" @click="router.push('/custom')">发起新定制</button>
              </div>
              <div v-for="item in customOrders" :key="item.id" class="bg-white rounded-2xl shadow-sm p-5">
                <div class="flex items-center justify-between mb-3">
                  <div class="flex items-center gap-3">
                    <span class="text-2xl">{{ item.category === '陶瓷' ? '🏺' : '🎨' }}</span>
                    <div>
                      <h4 class="font-bold">{{ item.description }}</h4>
                      <p class="text-xs text-gray-400">{{ item.heritageName }} · 更新于 {{ item.updateTime }}</p>
                    </div>
                  </div>
                  <span class="bg-blue-100 text-blue-600 text-xs px-3 py-1 rounded-full">{{ item.status }}</span>
                </div>
                <div class="bg-gray-100 rounded-full h-3 overflow-hidden">
                  <div class="h-full bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-gold)] rounded-full transition-all duration-500" :style="{ width: item.progress + '%' }" />
                </div>
                <p class="text-xs text-gray-400 mt-2">进度 {{ item.progress }}%</p>
                <div class="mt-3 flex flex-wrap gap-2 text-xs text-gray-400">
                  <span>预估价格 {{ item.estimatedPrice }}</span>
                  <span>预估工期 {{ item.estimatedDays }}</span>
                </div>
              </div>
              <button class="btn-primary" @click="router.push('/custom')">发起新定制</button>
            </div>

            <!-- 数字证书 -->
            <div v-if="activeTab === 'certificates'" class="space-y-6">
              <h3 class="font-bold text-xl mb-4">我的数字收藏证书</h3>
              <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <CertificateCard
                  v-for="cert in certificates"
                  :key="cert.id"
                  :product-name="cert.productName"
                  :heritage-name="cert.heritageName"
                  :tx-hash="cert.txHash"
                  :date="cert.date"
                  owner-name="非遗爱好者"
                />
              </div>
            </div>

            <!-- 账号设置 -->
            <div v-if="activeTab === 'settings'" class="bg-white rounded-2xl shadow-sm p-6 space-y-6">
              <h3 class="font-bold text-xl mb-4">账号设置</h3>
              <div class="flex items-center gap-4 pb-6 border-b border-gray-100">
                <img :src="userStore.user?.avatar" class="w-16 h-16 rounded-full object-cover" alt="" />
                <div>
                  <p class="font-bold">{{ userStore.user?.nickname }}</p>
                  <button class="text-sm text-[var(--color-primary)] mt-1">更换头像</button>
                </div>
              </div>
              <div class="space-y-3">
                <div class="flex items-center justify-between"><span class="text-sm text-gray-600">手机号</span><span class="text-sm">{{ userStore.user?.phone }}</span></div>
                <div class="flex items-center justify-between"><span class="text-sm text-gray-600">昵称</span><span class="text-sm">{{ userStore.user?.nickname }}</span></div>
                <div class="flex items-center justify-between"><span class="text-sm text-gray-600">积分</span><span class="text-sm">{{ userStore.user?.points }}</span></div>
              </div>
              <button class="w-full py-3 border-2 border-red-200 text-red-500 rounded-xl font-bold hover:bg-red-50 transition-colors" @click="userStore.logout(); router.push('/')">
                退出登录
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 售后弹窗 -->
    <div v-if="showAfterSale" class="fixed inset-0 z-50 bg-black/50 flex items-center justify-center backdrop-blur-sm" @click.self="showAfterSale = false">
      <div class="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-md mx-4">
        <div class="flex items-center justify-between mb-4">
          <h3 class="font-bold text-lg">申请售后</h3>
          <button class="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center hover:bg-gray-200 transition-colors" @click="showAfterSale = false">✕</button>
        </div>
        <div v-if="!afterSaleSubmitted">
          <p class="text-sm text-gray-500 mb-4">订单号: {{ afterSaleOrderId }}</p>
          <select v-model="afterSaleReason" class="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm mb-4 outline-none focus:border-[var(--color-primary)] transition-colors">
            <option value="">请选择售后原因</option>
            <option value="质量问题">质量问题</option>
            <option value="与描述不符">与描述不符</option>
            <option value="发货延迟">发货延迟</option>
            <option value="不想要了">不想要了</option>
            <option value="其他">其他</option>
          </select>
          <button
            class="w-full py-3 bg-[var(--color-primary)] text-white rounded-xl font-bold hover:shadow-lg transition-all disabled:opacity-50"
            :disabled="!afterSaleReason"
            @click="submitAfterSale"
          >
            提交申请
          </button>
        </div>
        <div v-else class="text-center py-8">
          <span class="text-4xl block mb-3">✅</span>
          <p class="font-bold text-lg mb-1">售后申请已提交</p>
          <p class="text-sm text-gray-500">客服将在24小时内与您联系</p>
        </div>
      </div>
    </div>

    <!-- 评价弹窗 -->
    <div v-if="showReview" class="fixed inset-0 z-50 bg-black/50 flex items-center justify-center backdrop-blur-sm" @click.self="showReview = false">
      <div class="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-md mx-4">
        <div class="flex items-center justify-between mb-4">
          <h3 class="font-bold text-lg">评价晒单</h3>
          <button class="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center hover:bg-gray-200 transition-colors" @click="showReview = false">✕</button>
        </div>
        <div v-if="!reviewSubmitted">
          <div class="flex items-center gap-1 mb-4">
            <button v-for="i in 5" :key="i" class="text-2xl transition-colors" :class="i <= reviewRating ? 'text-amber-400' : 'text-gray-300'" @click="reviewRating = i">
              ★
            </button>
          </div>
          <textarea
            v-model="reviewText"
            placeholder="分享你的体验..."
            maxlength="200"
            rows="4"
            class="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm mb-4 outline-none focus:border-[var(--color-primary)] transition-colors resize-none"
          />
          <button class="w-full py-3 bg-[var(--color-primary)] text-white rounded-xl font-bold hover:shadow-lg transition-all" @click="submitReview">
            发表评价
          </button>
        </div>
        <div v-else class="text-center py-8">
          <span class="text-4xl block mb-3">🎉</span>
          <p class="font-bold text-lg mb-1">评价成功！+5积分</p>
          <p class="text-sm text-gray-500">感谢你的分享</p>
        </div>
      </div>
    </div>

    <AppFooter />
  </div>
</template>
