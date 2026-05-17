<script setup lang="ts">
import { defineAsyncComponent, ref } from 'vue'
import AppHeader from '@/components/layout/AppHeader.vue'
import AppFooter from '@/components/layout/AppFooter.vue'
import { productImage, bannerImage } from '@/utils/images'

const Museum3DViewer = defineAsyncComponent(() => import('@/components/museum/Museum3DViewer.vue'))
const activeDynasty = ref('all')
const activeCraft = ref<number | null>(null)
const show3D = ref(false)
const selected3D = ref<{ name: string; type: 'vase' | 'cube' | 'sphere' | 'torus' | 'teapot'; color: string } | null>(null)

const open3D = (name: string, type: 'vase' | 'cube' | 'sphere' | 'torus' | 'teapot', color: string) => {
  selected3D.value = { name, type, color }
  show3D.value = true
}

const dynasties = [
  { id: 'all', name: '全部', period: '' },
  { id: 'xia', name: '夏商周', period: '约公元前2070-前256年' },
  { id: 'qinhan', name: '秦汉', period: '公元前221-公元220年' },
  { id: 'tang', name: '唐宋', period: '公元618-1279年' },
  { id: 'yuanming', name: '元明', period: '公元1271-1644年' },
  { id: 'qing', name: '清代', period: '公元1644-1912年' },
  { id: 'modern', name: '近现代', period: '1912年至今' },
]

const museumItems = [
  { id: 'm01', name: '青花瓷', dynasty: 'yuanming', category: '陶瓷', image: productImage('陶瓷', 6), desc: '青花瓷是运用天然钴料在白泥上进行绘画装饰，再罩以透明釉，在高温1300℃上下一次烧成的釉下彩瓷器。元朝时期青花瓷走向成熟，明朝宣德年间发展至顶峰。', technique: '釉下彩绘', origin: '江西景德镇' },
  { id: 'm02', name: '景泰蓝', dynasty: 'yuanming', category: '景泰蓝', image: productImage('景泰蓝', 3), desc: '景泰蓝又称"铜胎掐丝珐琅"，是一种在铜质的胎型上，用柔软的扁铜丝掐成各种花纹焊上，然后把珐琅质的色釉填充在花纹内烧制而成的器物。明代景泰年间最为盛行。', technique: '掐丝珐琅', origin: '北京' },
  { id: 'm03', name: '苏绣', dynasty: 'qing', category: '刺绣', image: productImage('刺绣', 3), desc: '苏绣是苏州地区刺绣产品的总称，其发源地在苏州吴县一带，现已遍衍无锡、常州等地。苏绣具有图案秀丽、构思巧妙、绣工细致、针法活泼、色彩清雅的独特风格。', technique: '平针绣/乱针绣', origin: '江苏苏州' },
  { id: 'm04', name: '唐三彩', dynasty: 'tang', category: '陶瓷', image: productImage('陶瓷', 7), desc: '唐三彩是盛行于唐代的一种低温釉陶器，釉彩有黄、绿、白、褐、蓝、黑等色彩，而以黄、绿、白三色为主，所以人们习惯称之为"唐三彩"。', technique: '低温铅釉', origin: '河南洛阳' },
  { id: 'm05', name: '紫砂壶', dynasty: 'yuanming', category: '紫砂', image: productImage('紫砂', 3), desc: '紫砂壶是中国特有的手工制造陶土工艺品，其制作始于明朝正德年间，制作原料为紫砂泥，原产地在江苏宜兴丁蜀镇。紫砂壶以不夺茶香、无熟汤气的特点著称。', technique: '拍打成型', origin: '江苏宜兴' },
  { id: 'm06', name: '青铜器', dynasty: 'xia', category: '金属工艺', image: productImage('金属工艺', 3), desc: '中国青铜器制作精美，在世界青铜器中享有极高的声誉和艺术价值。商晚期至西周早期是青铜器发展的鼎盛时期，代表了中国先秦时期最先进的生产力。', technique: '范铸法/失蜡法', origin: '中原地区' },
  { id: 'm07', name: '蜀锦', dynasty: 'qinhan', category: '织锦', image: productImage('织锦', 3), desc: '蜀锦是汉至三国时蜀郡所产特色锦的通称，与南京云锦、苏州宋锦、广西壮锦并称中国四大名锦。蜀锦以桑蚕丝为经纬，经过纹样设计、挑花结本、挽花工、织工等工序织造而成。', technique: '花楼织机', origin: '四川成都' },
  { id: 'm08', name: '剪纸', dynasty: 'modern', category: '剪纸', image: productImage('其他', 0), desc: '中国剪纸是一种用剪刀或刻刀在纸上剪刻花纹，用于装点生活或配合其他民俗活动的民间艺术。剪纸艺术遗产先后入选中国国家级非物质文化遗产名录和人类非物质文化遗产代表作名录。', technique: '剪/刻/撕', origin: '各地' },
]

const filteredItems = activeDynasty.value === 'all'
  ? museumItems
  : museumItems.filter(i => i.dynasty === activeDynasty.value)

// 交互式技艺拆解
const craftDetails = [
  { id: 1, name: '刺绣针法拆解', icon: '🧵', steps: ['齐针', '套针', '扎针', '长短针', '打子针', '戳纱', '乱针绣'] },
  { id: 2, name: '陶瓷烧制步骤', icon: '🏺', steps: ['选料制泥', '拉坯成型', '修坯利坯', '施釉', '装窑', '烧制', '出窑'] },
  { id: 3, name: '景泰蓝工艺流程', icon: '🔮', steps: ['制胎', '掐丝', '焊丝', '点蓝', '烧蓝', '磨光', '镀金'] },
  { id: 4, name: '紫砂壶制作', icon: '🫖', steps: ['选矿炼泥', '拍打成型', '制作壶嘴把', '安装修整', '烧制', '打磨'] },
]
</script>

<template>
  <div class="min-h-screen bg-[var(--color-rice)]">
    <AppHeader />

    <div class="pt-20 pb-16">
      <!-- 顶部横幅 -->
      <div class="relative h-80 overflow-hidden mb-12">
        <img :src="bannerImage('museum', 0)" class="w-full h-full object-cover" />
        <div class="absolute inset-0 bg-gradient-to-r from-black/80 via-black/50 to-transparent flex items-center">
          <div class="container-page">
            <div class="max-w-2xl text-white">
              <h1 class="text-4xl md:text-5xl font-bold mb-4" style="font-family: var(--font-title)">非遗数字博物馆</h1>
              <p class="text-lg text-gray-200">穿越千年时光，探寻中华技艺的起源与演变<br/>3D复原 · 交互拆解 · 朝代巡礼</p>
            </div>
          </div>
        </div>
      </div>

      <div class="container-page">
        <!-- 朝代筛选 -->
        <div class="flex flex-wrap gap-2 mb-10">
          <button
            v-for="dyn in dynasties"
            :key="dyn.id"
            :class="[
              'px-5 py-2.5 rounded-full text-sm font-medium transition-all',
              activeDynasty === dyn.id
                ? 'bg-[var(--color-primary)] text-white shadow-lg'
                : 'bg-white text-gray-600 hover:bg-red-50'
            ]"
            @click="activeDynasty = dyn.id"
          >
            {{ dyn.name }}
            <span v-if="dyn.period" class="block text-xs opacity-70">{{ dyn.period }}</span>
          </button>
        </div>

        <!-- 博物馆展品网格 -->
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 mb-16">
          <div
            v-for="item in filteredItems"
            :key="item.id"
            class="card-hover overflow-hidden group bg-white"
          >
            <div class="aspect-[3/2] overflow-hidden relative">
              <img :src="item.image" :alt="item.name" class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
              <div class="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-4">
                <button
                  class="w-full py-2 bg-white/90 text-[var(--color-ink)] rounded-lg text-sm font-bold backdrop-blur-sm hover:bg-white transition-colors"
                  @click="open3D(
                    item.name,
                    item.category === '陶瓷' || item.category === '景泰蓝' ? 'vase' :
                    item.category === '金属工艺' ? 'cube' :
                    item.category === '织锦' ? 'torus' : 'sphere',
                    item.category === '陶瓷' ? '#C8102E' :
                    item.category === '景泰蓝' ? '#2563EB' :
                    item.category === '金属工艺' ? '#D4AF37' : '#1A535C'
                  )"
                >
                  🔍 3D复原查看
                </button>
              </div>
            </div>
            <div class="p-4">
              <div class="flex items-center gap-2 mb-2">
                <span class="text-xs bg-red-50 text-[var(--color-primary)] px-2 py-0.5 rounded-full">{{ item.category }}</span>
                <span class="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">{{ item.technique }}</span>
              </div>
              <h3 class="font-bold mb-1">{{ item.name }}</h3>
              <p class="text-xs text-gray-400 mb-2">发源地：{{ item.origin }}</p>
              <p class="text-xs text-gray-500 line-clamp-2">{{ item.desc }}</p>
            </div>
          </div>
        </div>

        <!-- 交互式技艺拆解 -->
        <h2 class="section-title mb-8">交互式技艺拆解</h2>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6 mb-16">
          <div
            v-for="craft in craftDetails"
            :key="craft.id"
            class="bg-white rounded-2xl shadow-sm p-6 cursor-pointer hover:shadow-md transition-all"
            :class="{ 'ring-2 ring-[var(--color-primary)]': activeCraft === craft.id }"
            @click="activeCraft = activeCraft === craft.id ? null : craft.id"
          >
            <div class="flex items-center gap-3 mb-4">
              <span class="text-3xl">{{ craft.icon }}</span>
              <div>
                <h3 class="font-bold text-lg">{{ craft.name }}</h3>
                <p class="text-xs text-gray-400">共 {{ craft.steps.length }} 道工序</p>
              </div>
              <span class="ml-auto text-gray-300">{{ activeCraft === craft.id ? '▲' : '▼' }}</span>
            </div>
            <div v-if="activeCraft === craft.id" class="space-y-2">
              <div
                v-for="(step, i) in craft.steps"
                :key="step"
                class="flex items-center gap-3 p-3 bg-gray-50 rounded-xl"
              >
                <div class="w-8 h-8 bg-[var(--color-primary)] rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                  {{ i + 1 }}
                </div>
                <span class="text-sm font-medium">{{ step }}</span>
                <span v-if="i < craft.steps.length - 1" class="text-gray-300 ml-auto">↓</span>
              </div>
            </div>
          </div>
        </div>

        <!-- 历史时间线（夏朝到现代） -->
        <h2 class="section-title mb-8">中国非遗发展历程</h2>
        <div class="relative max-w-4xl mx-auto mb-16">
          <div class="absolute left-1/2 top-0 bottom-0 w-0.5 bg-gradient-to-b from-[var(--color-primary)] via-[var(--color-gold)] to-[var(--color-celadon)] -translate-x-px" />
          <div
            v-for="(dyn, i) in dynasties.filter(d => d.id !== 'all')"
            :key="dyn.id"
            class="relative mb-12"
            :class="i % 2 === 0 ? 'md:pr-[calc(50%+2rem)]' : 'md:pl-[calc(50%+2rem)]'"
          >
            <div class="absolute left-1/2 w-4 h-4 bg-[var(--color-primary)] rounded-full -translate-x-2 border-4 border-white shadow z-10" />
            <div class="bg-white rounded-xl p-6 shadow-sm" :class="i % 2 === 0 ? 'md:text-right' : ''">
              <h3 class="font-bold text-lg text-[var(--color-primary)]">{{ dyn.name }}</h3>
              <p class="text-xs text-gray-400 mb-2">{{ dyn.period }}</p>
              <p class="text-sm text-gray-600">
                {{ dyn.id === 'xia' ? '青铜器铸造技术达到巅峰，陶器向瓷器过渡，玉器礼制形成，丝绸织造技术开始发展。' :
                   dyn.id === 'qinhan' ? '造纸术发明推动文化传播，丝绸之路促进中外工艺交流，漆器工艺达到高峰，冶铁技术推动金属工艺发展。' :
                   dyn.id === 'tang' ? '陶瓷艺术黄金时代，唐三彩、青瓷、白瓷百花齐放，金银器工艺受西域影响极大丰富，织锦技术成熟。' :
                   dyn.id === 'yuanming' ? '青花瓷诞生并走向世界，景泰蓝工艺传入并本土化，明式家具达到艺术巅峰，紫砂壶制作技艺成熟。' :
                   dyn.id === 'qing' ? '工艺美术集大成时期，苏绣、湘绣、粤绣、蜀绣四大名绣体系形成，玉雕、漆器、景泰蓝等全面发展。' :
                   '2006年首批518项国家级非遗名录公布，数字化技术赋能非遗保护与传承，越来越多的年轻人加入非遗传承行列。' }}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 3D复原弹窗 -->
    <div v-if="show3D && selected3D" class="fixed inset-0 z-50 bg-black/80 flex items-center justify-center backdrop-blur-sm" @click.self="show3D = false">
      <div class="bg-white rounded-3xl shadow-2xl w-full max-w-2xl mx-4 overflow-hidden">
        <div class="flex items-center justify-between p-5 border-b border-gray-100">
          <div>
            <h3 class="font-bold text-lg">🔍 3D复原 - {{ selected3D.name }}</h3>
            <p class="text-xs text-gray-400">拖拽可旋转 · 自动旋转展示中</p>
          </div>
          <button class="w-9 h-9 rounded-full bg-gray-100 flex items-center justify-center hover:bg-gray-200 transition-colors" @click="show3D = false">✕</button>
        </div>
        <div class="p-4">
          <Museum3DViewer
            :artifact="selected3D.type"
            :color="selected3D.color"
          />
        </div>
        <div class="p-4 text-center bg-gray-50">
          <p class="text-xs text-gray-400">此为3D数字复原模型，实际文物以博物馆藏品为准</p>
        </div>
      </div>
    </div>

    <AppFooter />
  </div>
</template>
