import { createRouter, createWebHistory } from 'vue-router'
import { useUserStore } from '@/stores/user'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      name: 'home',
      component: () => import('@/views/Home/index.vue'),
      meta: { title: '匠造集 - 首页' },
    },
    {
      path: '/login',
      name: 'login',
      component: () => import('@/views/Login/index.vue'),
      meta: { title: '登录 - 匠造集' },
    },
    {
      path: '/shop',
      name: 'shop',
      component: () => import('@/views/Shop/index.vue'),
      meta: { title: '非遗商城 - 匠造集' },
    },
    {
      path: '/product/:id',
      name: 'product-detail',
      component: () => import('@/views/ProductDetail/index.vue'),
      meta: { title: '商品详情 - 匠造集' },
    },
    {
      path: '/cart',
      name: 'cart',
      component: () => import('@/views/Cart/index.vue'),
      meta: { title: '购物车 - 匠造集' },
    },
    {
      path: '/checkout',
      name: 'checkout',
      component: () => import('@/views/Checkout/index.vue'),
      meta: { title: '结算 - 匠造集', requireAuth: true },
    },
    {
      path: '/heritage/:id?',
      name: 'heritage',
      component: () => import('@/views/Heritage/index.vue'),
      meta: { title: '传承人专区 - 匠造集' },
    },
    {
      path: '/museum',
      name: 'museum',
      component: () => import('@/views/Museum/index.vue'),
      meta: { title: '非遗数字博物馆 - 匠造集' },
    },
    {
      path: '/custom',
      name: 'custom-workshop',
      component: () => import('@/views/CustomWorkshop/index.vue'),
      meta: { title: '定制工坊 - 匠造集', requireAuth: true },
    },
    {
      path: '/live',
      name: 'live-classroom',
      component: () => import('@/views/LiveClassroom/index.vue'),
      meta: { title: '技艺直播课堂 - 匠造集' },
    },
    {
      path: '/charity',
      name: 'charity',
      component: () => import('@/views/Charity/index.vue'),
      meta: { title: '非遗公益 - 匠造集' },
    },
    {
      path: '/profile',
      name: 'profile',
      component: () => import('@/views/Profile/index.vue'),
      meta: { title: '个人中心 - 匠造集', requireAuth: true },
    },
    {
      path: '/admin',
      name: 'admin',
      component: () => import('@/views/Admin/index.vue'),
      meta: { title: '管理后台 - 匠造集', requireAuth: true, requireAdmin: true },
    },
  ],
  scrollBehavior() {
    return { top: 0 }
  },
})

router.beforeEach((to, from, next) => {
  document.title = (to.meta.title as string) || '匠造集2.0'

  const userStore = useUserStore()

  if (to.meta.requireAuth && !userStore.isLoggedIn) {
    next({ name: 'login', query: { redirect: to.fullPath } })
    return
  }

  if (to.meta.requireAdmin && userStore.user?.role !== 'admin') {
    next({ name: 'home' })
    return
  }

  next()
})

export default router
