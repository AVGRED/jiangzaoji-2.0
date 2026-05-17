<script setup lang="ts">
const footerLinks = [
  {
    title: '探索匠造集',
    items: ['非遗商城', '数字博物馆', '定制工坊', '技艺直播', '非遗公益'],
  },
  {
    title: '传承人服务',
    items: ['传承人入驻', '认证体系', '线上工作室', '直播带货', '拜师通道'],
  },
  {
    title: '关于我们',
    items: ['平台介绍', '团队信息', '联系方式', '加入我们', '合作洽谈'],
  },
  {
    title: '帮助支持',
    items: ['购物指南', '定制流程', '售后政策', '常见问题', '意见反馈'],
  },
]

const provinces = [
  '北京', '天津', '上海', '重庆', '河北', '山西', '辽宁', '吉林', '黑龙江',
  '江苏', '浙江', '安徽', '福建', '江西', '山东', '河南', '湖北', '湖南',
  '广东', '广西', '海南', '四川', '贵州', '云南', '西藏', '陕西', '甘肃',
  '青海', '宁夏', '新疆', '内蒙古', '香港', '澳门', '台湾',
]
</script>

<template>
  <footer class="bg-[var(--color-ink)] text-white">
    <!-- 主链接区 -->
    <div class="container-page py-16">
      <div class="grid grid-cols-2 md:grid-cols-4 gap-8 mb-12">
        <div v-for="col in footerLinks" :key="col.title">
          <h4 class="text-lg font-bold mb-4 text-[var(--color-gold)]" style="font-family: var(--font-title)">
            {{ col.title }}
          </h4>
          <ul class="space-y-2">
            <li v-for="item in col.items" :key="item">
              <a href="#" class="text-gray-400 hover:text-white transition-colors text-sm">{{ item }}</a>
            </li>
          </ul>
        </div>
      </div>

      <!-- 地域导航 -->
      <div class="border-t border-gray-700 pt-8 mb-8">
        <h4 class="text-sm text-gray-400 mb-3">按地区浏览非遗项目</h4>
        <div class="flex flex-wrap gap-2">
          <a
            v-for="p in provinces"
            :key="p"
            href="#"
            class="text-xs text-gray-500 hover:text-[var(--color-gold)] transition-colors px-2 py-0.5"
          >{{ p }}</a>
        </div>
      </div>

      <!-- 底部 -->
      <div class="border-t border-gray-700 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 bg-[var(--color-primary)] rounded-full flex items-center justify-center">
            <span class="text-white font-bold" style="font-family: var(--font-title)">匠</span>
          </div>
          <div>
            <p class="text-sm font-bold" style="font-family: var(--font-title)">匠造集2.0</p>
            <p class="text-xs text-gray-500">非遗数字活态传承生态平台</p>
          </div>
        </div>

        <div class="text-center text-sm text-gray-500">
          <p>让千年技艺触手可及 · 数字赋能非遗传承</p>
          <p class="mt-1">© 2026 匠造集 JiangZaoJi. All rights reserved.</p>
          <p class="text-xs mt-1 text-gray-600">
            本项目为大学生创新创业大赛作品，仅供学习交流使用
          </p>
        </div>

        <div class="flex gap-4 text-gray-400">
          <a href="#" class="hover:text-white transition-colors"><span class="i-mdi-wechat text-2xl"></span></a>
          <a href="#" class="hover:text-white transition-colors"><span class="i-mdi-sina-weibo text-2xl"></span></a>
          <a href="#" class="hover:text-white transition-colors"><span class="i-mdi-bilibili text-2xl"></span></a>
        </div>
      </div>
    </div>
  </footer>
</template>
