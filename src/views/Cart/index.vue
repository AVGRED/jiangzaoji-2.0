<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import AppHeader from '@/components/layout/AppHeader.vue'
import AppFooter from '@/components/layout/AppFooter.vue'
import { useCartStore } from '@/stores/cart'
import { useUserStore } from '@/stores/user'

const router = useRouter()
const cartStore = useCartStore()
const userStore = useUserStore()

// 礼物盒定制
const showGiftBox = ref(false)
const giftBoxType = ref('经典红木礼盒')
const giftBoxTypes = ['经典红木礼盒', '锦缎礼盒', '竹编礼盒', '漆器礼盒', '牛皮纸礼盒']
const greetingCard = ref(false)
const greetingText = ref('')
const selectedItems = ref(new Set(cartStore.selectedItems.length ? cartStore.selectedItems : cartStore.items.map(item => item.productId)))

watch(
  () => cartStore.items.map(item => item.productId),
  ids => {
    selectedItems.value = new Set([...selectedItems.value].filter(id => ids.includes(id)))
    if (selectedItems.value.size === 0 && ids.length > 0) {
      selectedItems.value = new Set(ids)
    }
    cartStore.setSelected([...selectedItems.value])
  },
)

const toggleSelect = (id: string) => {
  if (selectedItems.value.has(id)) selectedItems.value.delete(id)
  else selectedItems.value.add(id)
  selectedItems.value = new Set(selectedItems.value)
  cartStore.setSelected([...selectedItems.value])
}

const toggleAll = () => {
  if (selectedItems.value.size === cartStore.items.length) {
    selectedItems.value.clear()
  } else {
    cartStore.items.forEach(i => selectedItems.value.add(i.productId))
  }
  selectedItems.value = new Set(selectedItems.value)
  cartStore.setSelected([...selectedItems.value])
}

const selectedTotal = computed(() => {
  return cartStore.items
    .filter(i => selectedItems.value.has(i.productId))
    .reduce((s, i) => s + i.price * i.quantity, 0)
})

const goCheckout = () => {
  if (!userStore.isLoggedIn) {
    router.push({ path: '/login', query: { redirect: '/checkout' } })
    return
  }
  if (selectedItems.value.size === 0) return
  cartStore.setSelected([...selectedItems.value])
  router.push({
    path: '/checkout',
    query: {
      giftBox: showGiftBox.value ? giftBoxType.value : undefined,
      greetingCard: greetingCard.value ? '1' : undefined,
      greetingText: greetingCard.value ? greetingText.value : undefined,
    },
  })
}

const goShop = () => router.push('/shop')
</script>

<template>
  <div class="min-h-screen bg-[var(--color-rice)]">
    <AppHeader />

    <div class="pt-20 pb-16">
      <div class="container-page">
        <h1 class="text-3xl font-bold mb-8" style="font-family: var(--font-title)">我的购物车</h1>

        <div v-if="cartStore.items.length === 0" class="text-center py-20">
          <span class="text-8xl block mb-6">🛒</span>
          <p class="text-gray-500 text-lg mb-4">购物车还是空的</p>
          <button class="btn-primary" @click="goShop">去逛逛非遗商城</button>
        </div>

        <div v-else class="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <!-- 左侧：购物车列表 -->
          <div class="lg:col-span-2 space-y-4">
            <!-- 全选 -->
            <div class="bg-white rounded-2xl shadow-sm p-4 flex items-center justify-between">
              <label class="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  :checked="selectedItems.size === cartStore.items.length"
                  class="w-5 h-5 accent-[var(--color-primary)]"
                  @change="toggleAll"
                />
                <span class="text-sm font-medium">全选 ({{ cartStore.totalCount }}件)</span>
              </label>
              <button class="text-sm text-gray-400 hover:text-red-500 transition-colors" @click="cartStore.clear()">清空购物车</button>
            </div>

            <!-- 商品列表 -->
            <div
              v-for="item in cartStore.items"
              :key="item.productId"
              class="bg-white rounded-2xl shadow-sm p-4 flex gap-4"
            >
              <input
                type="checkbox"
                :checked="selectedItems.has(item.productId)"
                class="w-5 h-5 accent-[var(--color-primary)] mt-12"
                @change="toggleSelect(item.productId)"
              />
              <img :src="item.productImage" :alt="item.productName" class="w-24 h-24 rounded-xl object-cover" />
              <div class="flex-1">
                <h3 class="font-bold text-sm mb-1">{{ item.productName }}</h3>
                <p class="text-xs text-gray-400 mb-2">{{ item.heritageName }}</p>
                <div class="flex items-center justify-between">
                  <div class="flex items-center gap-4">
                    <div class="flex items-center border border-gray-200 rounded-full">
                      <button class="px-3 py-1 text-gray-500" @click="cartStore.updateQuantity(item.productId, item.quantity - 1)">−</button>
                      <span class="px-3 py-1 text-sm font-bold">{{ item.quantity }}</span>
                      <button class="px-3 py-1 text-gray-500" @click="cartStore.updateQuantity(item.productId, item.quantity + 1)">+</button>
                    </div>
                  </div>
                  <div class="text-right">
                    <p class="text-[var(--color-primary)] font-bold text-lg">¥{{ (item.price * item.quantity).toLocaleString() }}</p>
                    <button class="text-xs text-gray-400 hover:text-red-500 mt-1" @click="cartStore.removeItem(item.productId)">删除</button>
                  </div>
                </div>
              </div>
            </div>

            <!-- 礼物盒定制区 -->
            <div class="bg-white rounded-2xl shadow-sm p-6">
              <div class="flex items-center justify-between mb-4">
                <h3 class="font-bold text-lg">🎁 非遗礼盒定制</h3>
                <button
                  class="text-sm text-[var(--color-primary)]"
                  @click="showGiftBox = !showGiftBox"
                >{{ showGiftBox ? '收起' : '展开' }}</button>
              </div>
              <div v-if="showGiftBox" class="space-y-4">
                <div>
                  <label class="text-sm text-gray-600 block mb-2">选择礼盒样式</label>
                  <div class="flex flex-wrap gap-3">
                    <button
                      v-for="box in giftBoxTypes"
                      :key="box"
                      :class="[
                        'px-4 py-2 rounded-full text-sm border transition-colors',
                        giftBoxType === box
                          ? 'border-[var(--color-primary)] text-[var(--color-primary)] bg-red-50'
                          : 'border-gray-200 text-gray-600 hover:border-[var(--color-primary)]'
                      ]"
                      @click="giftBoxType = box"
                    >{{ box }}</button>
                  </div>
                </div>
                <div class="flex items-center gap-3">
                  <input id="card" v-model="greetingCard" type="checkbox" class="accent-[var(--color-primary)]" />
                  <label for="card" class="text-sm text-gray-600">大师手写贺卡（+¥99）</label>
                </div>
                <div v-if="greetingCard">
                  <textarea
                    v-model="greetingText"
                    placeholder="请输入贺卡祝福语..."
                    maxlength="100"
                    rows="2"
                    class="w-full px-4 py-2 border border-gray-200 rounded-lg text-sm outline-none focus:border-[var(--color-primary)] resize-none"
                  ></textarea>
                  <p class="text-xs text-gray-400 mt-1">{{ greetingText.length }}/100</p>
                </div>
              </div>
            </div>
          </div>

          <!-- 右侧：合计 -->
          <div class="lg:col-span-1">
            <div class="bg-white rounded-2xl shadow-sm p-6 sticky top-24">
              <h3 class="font-bold text-lg mb-4">订单摘要</h3>
              <div class="space-y-3 text-sm mb-4">
                <div class="flex justify-between">
                  <span class="text-gray-500">商品合计</span>
                  <span class="font-bold">¥{{ selectedTotal.toLocaleString() }}</span>
                </div>
                <div v-if="showGiftBox" class="flex justify-between">
                  <span class="text-gray-500">礼盒包装</span>
                  <span class="text-[var(--color-primary)]">免费</span>
                </div>
                <div v-if="greetingCard" class="flex justify-between">
                  <span class="text-gray-500">手写贺卡</span>
                  <span>¥99.00</span>
                </div>
                <div class="flex justify-between">
                  <span class="text-gray-500">运费</span>
                  <span class="text-green-600">免运费</span>
                </div>
              </div>
              <div class="border-t border-gray-100 pt-4 mb-6">
                <div class="flex justify-between items-baseline">
                  <span class="text-gray-500">总计</span>
                  <span class="text-[var(--color-primary)] text-2xl font-bold">
                    ¥{{ (selectedTotal + (greetingCard ? 99 : 0)).toLocaleString() }}
                  </span>
                </div>
              </div>
              <button
                :disabled="selectedItems.size === 0"
                class="w-full py-3 bg-[var(--color-primary)] text-white rounded-xl font-bold hover:bg-[var(--color-primary-dark)] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                @click="goCheckout"
              >
                去结算 ({{ selectedItems.size }}件)
              </button>
              <p class="text-xs text-center text-gray-400 mt-3">
                💝 您的订单将帮助{{ selectedItems.size }}位非遗传承人
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>

    <AppFooter />
  </div>
</template>
