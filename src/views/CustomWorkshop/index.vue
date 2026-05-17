<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import AppHeader from '@/components/layout/AppHeader.vue'
import AppFooter from '@/components/layout/AppFooter.vue'
import { inheritors } from '@/mock/data'
import { useCommerceStore } from '@/stores/commerce'

const router = useRouter()
const commerceStore = useCommerceStore()
const step = ref(1)

const selectedCategory = ref('')
const selectedInheritorId = ref('')
const customText = ref('')
const customImageName = ref('')
const customDescription = ref('')
const submitted = ref(false)
const submitting = ref(false)
const submittedCustomId = ref('')

const categories = ['陶瓷', '刺绣', '木雕', '玉雕', '金属工艺', '织锦', '紫砂', '景泰蓝']

const filteredInheritors = computed(() => {
  if (!selectedCategory.value) return inheritors
  return inheritors.filter(h => h.category === selectedCategory.value)
})

const selectedInheritor = computed(() => {
  return inheritors.find(h => h.id === selectedInheritorId.value)
})

const nextStep = () => { if (step.value < 4) step.value++ }
const prevStep = () => { if (step.value > 1) step.value-- }

const submitCustom = async () => {
  if (submitting.value || !selectedInheritor.value) return
  submitting.value = true
  await new Promise(r => setTimeout(r, 2000))
  const order = commerceStore.addCustomOrder({
    category: selectedCategory.value,
    description: customDescription.value || customText.value || `${selectedCategory.value}定制需求`,
    heritageName: selectedInheritor.value.name,
    estimatedPrice: estimatedPrice.value,
    estimatedDays: estimatedDays.value,
    referenceImage: customImageName.value,
  })
  submittedCustomId.value = order.id
  submitting.value = false
  submitted.value = true
}

const handleReferenceUpload = (event: Event) => {
  const input = event.target as HTMLInputElement
  customImageName.value = input.files?.[0]?.name || ''
}

const estimatedPrice = computed(() => {
  if (!selectedCategory.value) return '待定'
  const base = selectedInheritor.value
    ? selectedInheritor.value.level === '国家级' ? 5000 : selectedInheritor.value.level === '省级' ? 2000 : 800
    : 1000
  return `¥${base.toLocaleString()} - ¥${(base * 5).toLocaleString()}`
})

const estimatedDays = computed(() => {
  if (!selectedCategory.value) return '待定'
  return selectedInheritor.value
    ? selectedInheritor.value.level === '国家级' ? '45-90天' : '20-45天'
    : '15-30天'
})
</script>

<template>
  <div class="min-h-screen bg-[var(--color-rice)]">
    <AppHeader />

    <div class="pt-20 pb-16">
      <div class="container-page max-w-4xl">
        <h1 class="text-3xl font-bold mb-2" style="font-family: var(--font-title)">定制工坊</h1>
        <p class="text-gray-500 mb-8">选择品类 → 选择传承人 → 描述需求 → 确认下单</p>

        <!-- 进度条 -->
        <div class="flex items-center gap-2 mb-10">
          <div
            v-for="s in 4" :key="s"
            :class="[
              'flex-1 h-2 rounded-full transition-all cursor-pointer',
              s <= step ? 'bg-[var(--color-primary)]' : 'bg-gray-200'
            ]"
            @click="s <= step ? (step = s) : null"
          />
        </div>

        <!-- 提交成功 -->
        <div v-if="submitted" class="text-center py-20">
          <div class="w-24 h-24 mx-auto bg-green-100 rounded-full flex items-center justify-center mb-6">
            <span class="text-green-500 text-5xl">✓</span>
          </div>
          <h2 class="text-2xl font-bold mb-2">定制需求已提交！</h2>
          <p class="text-gray-500 mb-2">传承人将在1-3个工作日内与您联系</p>
          <p class="text-sm text-gray-400 mb-8">定制单号：{{ submittedCustomId }}</p>
          <div class="flex justify-center gap-4">
            <button class="btn-primary" @click="router.push({ path: '/profile', query: { tab: 'custom' } })">查看定制进度</button>
            <button class="btn-outline" @click="router.push('/shop')">继续逛逛</button>
          </div>
        </div>

        <div v-else class="bg-white rounded-2xl shadow-sm p-8">
          <!-- 步骤1：选择品类 -->
          <div v-if="step === 1">
            <h2 class="text-xl font-bold mb-6">第一步：选择非遗品类</h2>
            <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              <button
                v-for="cat in categories"
                :key="cat"
                class="p-6 border-2 border-gray-200 rounded-xl hover:border-[var(--color-primary)] hover:bg-red-50 transition-all text-center group"
                @click="selectedCategory = cat; nextStep()"
              >
                <span class="text-3xl block mb-2">
                  {{ cat === '陶瓷' ? '🏺' : cat === '刺绣' ? '🧵' : cat === '木雕' ? '🪵' : cat === '玉雕' ? '💎' : cat === '金属工艺' ? '⚜️' : cat === '织锦' ? '🏮' : cat === '紫砂' ? '🫖' : '🔮' }}
                </span>
                <span class="font-bold text-sm">{{ cat }}</span>
              </button>
            </div>
          </div>

          <!-- 步骤2：选择传承人 -->
          <div v-if="step === 2">
            <div class="flex items-center justify-between mb-6">
              <h2 class="text-xl font-bold">第二步：选择传承人</h2>
              <span class="text-sm text-gray-500">已选品类：{{ selectedCategory }}</span>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
              <div
                v-for="inh in filteredInheritors"
                :key="inh.id"
                :class="[
                  'flex items-center gap-4 p-4 border-2 rounded-xl cursor-pointer transition-all',
                  selectedInheritorId === inh.id
                    ? 'border-[var(--color-primary)] bg-red-50'
                    : 'border-gray-200 hover:border-[var(--color-primary)]'
                ]"
                @click="selectedInheritorId = inh.id"
              >
                <img :src="inh.avatar" :alt="inh.name" class="w-16 h-16 rounded-full object-cover" />
                <div class="flex-1">
                  <h3 class="font-bold">{{ inh.name }}</h3>
                  <p class="text-xs text-gray-500">{{ inh.level }} · {{ inh.category }} · 从业{{ inh.experience }}年</p>
                  <p class="text-xs text-[var(--color-gold)]">★ {{ inh.rating }}</p>
                </div>
              </div>
            </div>
            <div class="flex gap-3">
              <button class="btn-outline" @click="prevStep">上一步</button>
              <button :disabled="!selectedInheritorId" class="btn-primary" :class="{ 'opacity-50 cursor-not-allowed': !selectedInheritorId }" @click="nextStep">
                下一步
              </button>
            </div>
          </div>

          <!-- 步骤3：描述需求 -->
          <div v-if="step === 3">
            <h2 class="text-xl font-bold mb-6">第三步：描述您的定制需求</h2>
            <div class="space-y-5">
              <div>
                <label class="text-sm font-medium text-gray-600 block mb-2">定制文字/图案</label>
                <input
                  v-model="customText"
                  type="text"
                  placeholder="例如：刻「匠心传承」四个字"
                  class="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm outline-none focus:border-[var(--color-primary)]"
                />
              </div>
              <div>
                <label class="text-sm font-medium text-gray-600 block mb-2">上传参考图（可选）</label>
                <label class="block border-2 border-dashed border-gray-300 rounded-xl p-8 text-center hover:border-[var(--color-primary)] transition-colors cursor-pointer">
                  <input type="file" accept="image/jpeg,image/png" class="hidden" @change="handleReferenceUpload" />
                  <span class="text-3xl block mb-2">📤</span>
                  <p class="text-sm text-gray-400">{{ customImageName || '点击上传或拖拽文件到此处' }}</p>
                  <p class="text-xs text-gray-300 mt-1">支持 JPG、PNG，最大10MB</p>
                </label>
              </div>
              <div>
                <label class="text-sm font-medium text-gray-600 block mb-2">详细描述</label>
                <textarea
                  v-model="customDescription"
                  placeholder="请详细描述您想要的尺寸、配色、用途等要求..."
                  rows="4"
                  class="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm outline-none focus:border-[var(--color-primary)] resize-none"
                ></textarea>
              </div>
            </div>
            <div class="flex gap-3 mt-6">
              <button class="btn-outline" @click="prevStep">上一步</button>
              <button class="btn-primary" @click="nextStep">下一步</button>
            </div>
          </div>

          <!-- 步骤4：确认下单 -->
          <div v-if="step === 4">
            <h2 class="text-xl font-bold mb-6">第四步：确认定制信息</h2>
            <div class="bg-gray-50 rounded-xl p-6 space-y-4 mb-6">
              <div class="flex justify-between">
                <span class="text-gray-500">品类</span>
                <span class="font-bold">{{ selectedCategory }}</span>
              </div>
              <div class="flex justify-between">
                <span class="text-gray-500">传承人</span>
                <span class="font-bold">{{ selectedInheritor?.name }} ({{ selectedInheritor?.level }})</span>
              </div>
              <div class="flex justify-between">
                <span class="text-gray-500">定制内容</span>
                <span class="font-bold">{{ customText || '未填写' }}</span>
              </div>
              <div class="flex justify-between">
                <span class="text-gray-500">预估价格</span>
                <span class="text-[var(--color-primary)] font-bold">{{ estimatedPrice }}</span>
              </div>
              <div class="flex justify-between">
                <span class="text-gray-500">预估工期</span>
                <span class="font-bold">{{ estimatedDays }}</span>
              </div>
            </div>
            <div class="bg-amber-50 rounded-xl p-4 mb-6">
              <p class="text-sm text-amber-700">
                💡 提交后，传承人将在1-3个工作日内与您联系，沟通具体设计方案与报价。
                确认无误后再正式支付定金。
              </p>
            </div>
            <div class="flex gap-3">
              <button class="btn-outline" @click="prevStep">上一步</button>
              <button class="btn-primary flex-1" :disabled="submitting" :class="{ 'opacity-60 cursor-not-allowed': submitting }" @click="submitCustom">
                {{ submitting ? '提交中...' : '提交定制需求' }}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <AppFooter />
  </div>
</template>
