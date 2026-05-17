<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AppHeader from '@/components/layout/AppHeader.vue'
import AppFooter from '@/components/layout/AppFooter.vue'
import { useCartStore } from '@/stores/cart'
import { useCommerceStore } from '@/stores/commerce'

const router = useRouter()
const route = useRoute()
const cartStore = useCartStore()
const commerceStore = useCommerceStore()

const address = ref({ name: '张三', phone: '138****8888', province: '浙江省', city: '杭州市', district: '西湖区', detail: '文三路123号', zip: '310000' })
const paymentMethod = ref('wechat')
const showSuccess = ref(false)
const submitting = ref(false)
const createdOrderId = ref('')

const checkoutItems = computed(() => cartStore.selectedCartItems)
const goodsAmount = computed(() => checkoutItems.value.reduce((sum, item) => sum + item.price * item.quantity, 0))
const giftBox = computed(() => typeof route.query.giftBox === 'string' ? route.query.giftBox : '')
const greetingCard = computed(() => route.query.greetingCard === '1')
const greetingText = computed(() => typeof route.query.greetingText === 'string' ? route.query.greetingText : '')
const greetingFee = computed(() => greetingCard.value ? 99 : 0)
const totalAmount = computed(() => goodsAmount.value + greetingFee.value)
const itemCount = computed(() => checkoutItems.value.reduce((sum, item) => sum + item.quantity, 0))
const fullAddress = computed(() =>
  `${address.value.province}${address.value.city}${address.value.district} ${address.value.detail}`,
)

const submitOrder = async () => {
  if (checkoutItems.value.length === 0) return
  submitting.value = true
  await new Promise(r => setTimeout(r, 2000))
  const order = commerceStore.createOrder({
    items: checkoutItems.value,
    paymentMethod: paymentMethod.value,
    address: `${address.value.name} ${address.value.phone} ${fullAddress.value}`,
    giftBox: giftBox.value,
    greetingCard: greetingCard.value,
    greetingText: greetingText.value,
    totalAmount: totalAmount.value,
  })
  createdOrderId.value = order.id
  submitting.value = false
  showSuccess.value = true
  cartStore.removeSelected()
}

const goHome = () => router.push('/')
const goOrders = () => router.push({ path: '/profile', query: { tab: 'orders', order: createdOrderId.value } })
</script>

<template>
  <div class="min-h-screen bg-[var(--color-rice)]">
    <AppHeader />

    <div class="pt-20 pb-16">
      <div class="container-page max-w-4xl">
        <h1 class="text-3xl font-bold mb-8" style="font-family: var(--font-title)">确认订单</h1>

        <!-- 成功页 -->
        <div v-if="showSuccess" class="text-center py-20">
          <div class="w-24 h-24 mx-auto mb-6 bg-green-100 rounded-full flex items-center justify-center">
            <span class="text-green-500 text-5xl">✓</span>
          </div>
          <h2 class="text-2xl font-bold mb-2">订单提交成功！</h2>
          <p class="text-gray-500 mb-2">您的订单正在飞向传承人...</p>
          <p class="text-sm text-gray-400 mb-8">预计定制周期内完成制作并发货</p>
          <div class="flex justify-center gap-4">
            <button class="btn-primary" @click="goOrders">查看订单</button>
            <button class="btn-outline" @click="goHome">返回首页</button>
          </div>
        </div>

        <div v-else-if="checkoutItems.length === 0" class="text-center py-20">
          <span class="text-7xl block mb-6">🛒</span>
          <h2 class="text-2xl font-bold mb-2">没有可结算的商品</h2>
          <p class="text-gray-500 mb-8">请先在购物车选择要结算的非遗作品</p>
          <button class="btn-primary" @click="router.push('/cart')">返回购物车</button>
        </div>

        <div v-else class="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div class="lg:col-span-2 space-y-6">
            <!-- 收货地址 -->
            <div class="bg-white rounded-2xl shadow-sm p-6">
              <h3 class="font-bold text-lg mb-4">收货地址</h3>
              <div class="border border-gray-200 rounded-xl p-4">
                <div class="flex items-center justify-between mb-2">
                  <span class="font-bold">{{ address.name }}</span>
                  <span class="text-sm text-gray-500">{{ address.phone }}</span>
                </div>
                <p class="text-sm text-gray-600">
                  {{ address.province }}{{ address.city }}{{ address.district }} {{ address.detail }}
                </p>
              </div>
            </div>

            <!-- 商品清单 -->
            <div class="bg-white rounded-2xl shadow-sm p-6">
              <h3 class="font-bold text-lg mb-4">商品清单</h3>
              <div class="space-y-4">
                <div v-for="item in checkoutItems" :key="item.productId" class="flex gap-4 pb-4 border-b border-gray-50">
                  <img :src="item.productImage" :alt="item.productName" class="w-20 h-20 rounded-xl object-cover" />
                  <div class="flex-1">
                    <h4 class="font-bold text-sm">{{ item.productName }}</h4>
                    <p class="text-xs text-gray-400">{{ item.heritageName }}</p>
                    <div class="flex items-center justify-between mt-2">
                      <span class="text-sm text-gray-500">×{{ item.quantity }}</span>
                      <span class="font-bold">¥{{ (item.price * item.quantity).toLocaleString() }}</span>
                    </div>
                  </div>
                </div>
              </div>
              <div v-if="giftBox || greetingCard" class="mt-4 rounded-xl bg-amber-50 p-4 text-sm text-amber-700">
                <p v-if="giftBox">礼盒包装：{{ giftBox }}</p>
                <p v-if="greetingCard">大师手写贺卡：{{ greetingText || '未填写祝福语' }}</p>
              </div>
            </div>

            <!-- 支付方式 -->
            <div class="bg-white rounded-2xl shadow-sm p-6">
              <h3 class="font-bold text-lg mb-4">支付方式</h3>
              <div class="space-y-3">
                <label
                  v-for="pm in [
                    { id: 'wechat', name: '微信支付', icon: '💚', color: 'bg-green-500' },
                    { id: 'alipay', name: '支付宝', icon: '💙', color: 'bg-blue-500' },
                    { id: 'card', name: '银行卡', icon: '💳', color: 'bg-orange-500' },
                  ]"
                  :key="pm.id"
                  :class="[
                    'flex items-center gap-3 p-4 border-2 rounded-xl cursor-pointer transition-colors',
                    paymentMethod === pm.id ? 'border-[var(--color-primary)] bg-red-50' : 'border-gray-200'
                  ]"
                >
                  <input v-model="paymentMethod" type="radio" :value="pm.id" class="accent-[var(--color-primary)]" />
                  <span class="text-xl">{{ pm.icon }}</span>
                  <span class="font-medium">{{ pm.name }}</span>
                </label>
              </div>
            </div>
          </div>

          <!-- 右侧订单摘要 -->
          <div class="lg:col-span-1">
            <div class="bg-white rounded-2xl shadow-sm p-6 sticky top-24">
              <h3 class="font-bold text-lg mb-4">订单摘要</h3>
              <div class="space-y-3 text-sm mb-4">
                <div class="flex justify-between">
                  <span class="text-gray-500">商品合计 ({{ itemCount }}件)</span>
                  <span>¥{{ goodsAmount.toLocaleString() }}</span>
                </div>
                <div v-if="greetingCard" class="flex justify-between">
                  <span class="text-gray-500">手写贺卡</span>
                  <span>¥{{ greetingFee.toLocaleString() }}</span>
                </div>
                <div class="flex justify-between">
                  <span class="text-gray-500">运费</span>
                  <span class="text-green-600">免运费</span>
                </div>
              </div>
              <div class="border-t border-gray-100 pt-4 mb-6">
                <div class="flex justify-between items-baseline">
                  <span class="text-gray-500">应付总额</span>
                  <span class="text-[var(--color-primary)] text-2xl font-bold">¥{{ totalAmount.toLocaleString() }}</span>
                </div>
              </div>
              <button
                :disabled="submitting || checkoutItems.length === 0"
                class="w-full py-3 bg-[var(--color-primary)] text-white rounded-xl font-bold hover:bg-[var(--color-primary-dark)] transition-all disabled:opacity-50"
                @click="submitOrder"
              >
                {{ submitting ? '提交中...' : '提交订单' }}
              </button>
              <div class="mt-4 p-3 bg-amber-50 rounded-xl text-center">
                <p class="text-xs text-amber-700">💝 您的订单将帮助 {{ checkoutItems.length }} 位非遗传承人</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <AppFooter />
  </div>
</template>
