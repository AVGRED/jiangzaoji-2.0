import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import type { CartItem, OrderStatus, ProductCategory } from '@/types'
import { courseCover, inheritorAvatar, productImage } from '@/utils/images'

export interface TimelineStep {
  label: string
  time: string
  done: boolean
}

export interface UserOrder {
  id: string
  productName: string
  image: string
  price: number
  quantity: number
  totalAmount: number
  status: OrderStatus
  date: string
  paymentMethod?: string
  address?: string
  tracking: TimelineStep[]
  reviewed: boolean
  items: CartItem[]
  giftBox?: string
  greetingCard?: boolean
  greetingText?: string
  afterSaleReason?: string
}

export interface CollectionItem {
  id: string
  type: 'product' | 'heritage' | 'course'
  name: string
  image: string
  date: string
  target?: string
}

export interface CustomOrder {
  id: string
  category: string
  description: string
  status: string
  progress: number
  heritageName: string
  updateTime: string
  estimatedPrice: string
  estimatedDays: string
  referenceImage?: string
}

const today = () => new Date().toISOString().slice(0, 10)
const nowText = () => new Date().toLocaleString('zh-CN', { hour12: false })

const seedOrders: UserOrder[] = [
  {
    id: 'o001',
    productName: '青花缠枝莲纹梅瓶',
    image: productImage('陶瓷', 8),
    price: 12800,
    quantity: 1,
    totalAmount: 12800,
    status: '已完成',
    date: '2026-04-15',
    tracking: [
      { label: '下单', time: '2026-04-15 10:30', done: true },
      { label: '付款', time: '2026-04-15 10:32', done: true },
      { label: '制作中', time: '2026-04-20', done: true },
      { label: '发货', time: '2026-06-10', done: true },
      { label: '签收', time: '2026-06-15', done: true },
    ],
    reviewed: true,
    items: [],
  },
  {
    id: 'o002',
    productName: '紫檀木雕十八罗汉手串',
    image: productImage('木雕', 3),
    price: 6800,
    quantity: 1,
    totalAmount: 6800,
    status: '待发货',
    date: '2026-05-10',
    tracking: [
      { label: '下单', time: '2026-05-10 09:15', done: true },
      { label: '付款', time: '2026-05-10 09:16', done: true },
      { label: '制作中', time: '预计2026-06-15', done: false },
      { label: '发货', time: '', done: false },
      { label: '签收', time: '', done: false },
    ],
    reviewed: false,
    items: [],
  },
  {
    id: 'o003',
    productName: '非遗盲盒·惊喜技艺',
    image: productImage('其他', 1),
    price: 299,
    quantity: 1,
    totalAmount: 299,
    status: '待收货',
    date: '2026-05-13',
    tracking: [
      { label: '下单', time: '2026-05-13 14:20', done: true },
      { label: '付款', time: '2026-05-13 14:21', done: true },
      { label: '发货', time: '2026-05-14', done: true },
      { label: '运输中', time: '预计2026-05-18', done: true },
      { label: '签收', time: '', done: false },
    ],
    reviewed: false,
    items: [],
  },
]

const seedCollections: CollectionItem[] = [
  { id: 'product-p006', type: 'product', name: '苗族银饰蝴蝶妈妈项圈', image: productImage('金属工艺' as ProductCategory, 4), date: '2026-05-01', target: '/product/p006' },
  { id: 'heritage-h002', type: 'heritage', name: '苏绣娘', image: inheritorAvatar(1), date: '2026-04-28', target: '/heritage/h002' },
  { id: 'course-c001', type: 'course', name: '青花瓷入门：从选泥到烧制', image: courseCover(0), date: '2026-04-20', target: '/live' },
]

const seedCustomOrders: CustomOrder[] = [
  {
    id: 'custom001',
    category: '陶瓷',
    description: '定制一件青花瓷茶杯，刻"匠心传承"四字',
    status: '设计中',
    progress: 30,
    heritageName: '李青瓷',
    updateTime: '2026-05-14',
    estimatedPrice: '¥5,000 - ¥25,000',
    estimatedDays: '45-90天',
  },
]

export const useCommerceStore = defineStore(
  'commerce',
  () => {
    const orders = ref<UserOrder[]>(seedOrders)
    const collections = ref<CollectionItem[]>(seedCollections)
    const customOrders = ref<CustomOrder[]>(seedCustomOrders)

    const orderCount = computed(() => orders.value.length)
    const collectionCount = computed(() => collections.value.length)

    const createOrder = (payload: {
      items: CartItem[]
      paymentMethod: string
      address: string
      giftBox?: string
      greetingCard?: boolean
      greetingText?: string
      totalAmount: number
    }) => {
      const items = payload.items.map(item => ({ ...item }))
      const firstItem = items[0]
      const itemCount = items.reduce((sum, item) => sum + item.quantity, 0)
      const productName = items.length > 1 ? `${firstItem.productName} 等 ${itemCount} 件` : firstItem.productName
      const order: UserOrder = {
        id: `o${Date.now()}`,
        productName,
        image: firstItem.productImage,
        price: payload.totalAmount,
        quantity: itemCount,
        totalAmount: payload.totalAmount,
        status: '待发货',
        date: today(),
        paymentMethod: payload.paymentMethod,
        address: payload.address,
        tracking: [
          { label: '下单', time: nowText(), done: true },
          { label: '付款', time: nowText(), done: true },
          { label: '制作中', time: '等待传承人确认', done: false },
          { label: '发货', time: '', done: false },
          { label: '签收', time: '', done: false },
        ],
        reviewed: false,
        items,
        giftBox: payload.giftBox,
        greetingCard: payload.greetingCard,
        greetingText: payload.greetingText,
      }
      orders.value.unshift(order)
      return order
    }

    const confirmReceipt = (orderId: string) => {
      const order = orders.value.find(item => item.id === orderId)
      if (!order) return
      order.status = '已完成'
      order.tracking = order.tracking.map(step =>
        step.label === '签收' ? { ...step, time: nowText(), done: true } : { ...step, done: true },
      )
    }

    const requestAfterSale = (orderId: string, reason: string) => {
      const order = orders.value.find(item => item.id === orderId)
      if (!order) return
      order.status = '售后中'
      order.afterSaleReason = reason
      order.tracking.push({ label: '售后申请', time: nowText(), done: true })
    }

    const markReviewed = (orderId: string) => {
      const order = orders.value.find(item => item.id === orderId)
      if (order) order.reviewed = true
    }

    const toggleCollection = (item: Omit<CollectionItem, 'date'>) => {
      const exists = collections.value.some(collection => collection.id === item.id)
      if (exists) {
        collections.value = collections.value.filter(collection => collection.id !== item.id)
        return false
      }

      collections.value.unshift({ ...item, date: today() })
      return true
    }

    const isCollected = (id: string) => collections.value.some(collection => collection.id === id)

    const addCustomOrder = (order: Omit<CustomOrder, 'id' | 'status' | 'progress' | 'updateTime'>) => {
      const customOrder: CustomOrder = {
        ...order,
        id: `custom${Date.now()}`,
        status: '需求确认中',
        progress: 10,
        updateTime: today(),
      }
      customOrders.value.unshift(customOrder)
      return customOrder
    }

    return {
      orders,
      collections,
      customOrders,
      orderCount,
      collectionCount,
      createOrder,
      confirmReceipt,
      requestAfterSale,
      markReviewed,
      toggleCollection,
      isCollected,
      addCustomOrder,
    }
  },
  {
    persist: {
      key: 'jiangzaoji-commerce',
      storage: localStorage,
    },
  },
)
