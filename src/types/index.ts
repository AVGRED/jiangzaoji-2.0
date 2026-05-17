// 用户类型
export interface User {
  id: string
  nickname: string
  avatar: string
  phone: string
  email: string
  role: 'user' | 'heritage' | 'admin'
  points: number
  balance: number
  createTime: string
}

// 非遗商品
export interface Product {
  id: string
  name: string
  category: ProductCategory
  price: number
  originalPrice: number
  images: string[]
  model3D?: string
  arModel?: string
  description: string
  craftProcess: CraftStep[]
  heritageId: string
  heritageName: string
  province: string
  city: string
  level: '国家级' | '省级' | '市级' | '区级'
  difficulty: number // 1-5
  customDays: number
  sales: number
  rating: number
  stock: number
  tags: string[]
  digitalId?: string
  isBlindBox?: boolean
  isAuction?: boolean
  auctionPrice?: number
  auctionEnd?: string
}

export type ProductCategory =
  | '陶瓷' | '刺绣' | '木雕' | '玉雕' | '漆器'
  | '金属工艺' | '织锦' | '竹编' | '剪纸' | '泥塑'
  | '皮影' | '景泰蓝' | '紫砂' | '印染' | '其他'

export interface CraftStep {
  step: number
  title: string
  description: string
  image: string
  video?: string
  duration: string
}

// 传承人
export interface HeritageInheritor {
  id: string
  name: string
  avatar: string
  title: string
  level: '国家级' | '省级' | '市级' | '区级'
  category: ProductCategory
  experience: number // 从业年限
  certificateNo: string
  certificateUrl: string
  lineage: string[] // 传承谱系
  province: string
  city: string
  intro: string
  products: string[]
  courses: Course[]
  followers: number
  rating: number
  isLive?: boolean
  liveRoomId?: string
}

export interface Course {
  id: string
  title: string
  cover: string
  duration: string
  price: number
  studentCount: number
  level: '入门' | '进阶' | '大师'
  isFree: boolean
}

// 订单
export interface Order {
  id: string
  productId: string
  productName: string
  productImage: string
  price: number
  quantity: number
  totalAmount: number
  status: OrderStatus
  createTime: string
  payTime?: string
  deliveryTime?: string
  trackingNo?: string
  isCustom?: boolean
  customDesign?: string
  heritageId?: string
  heritageName?: string
  giftBox?: boolean
  greetingCard?: boolean
  greetingText?: string
}

export type OrderStatus =
  | '待付款' | '待发货' | '待收货' | '已完成' | '已取消' | '售后中'

// 购物车
export interface CartItem {
  productId: string
  productName: string
  productImage: string
  price: number
  quantity: number
  heritageId: string
  heritageName: string
  isCustom?: boolean
}

// 数字证书
export interface DigitalCertificate {
  id: string
  productId: string
  productName: string
  productImage: string
  heritageName: string
  createTime: string
  txHash: string
  certificateNo: string
  ownerName: string
}

// 非遗项目（用于地图）
export interface HeritageProject {
  id: string
  name: string
  category: ProductCategory
  province: string
  city: string
  level: string
  year: string // 入选年份
  description: string
  lat: number
  lng: number
}

// 新闻资讯
export interface NewsItem {
  id: string
  title: string
  summary: string
  cover: string
  author: string
  publishTime: string
  category: string
  views: number
}

// 直播
export interface LiveRoom {
  id: string
  title: string
  cover: string
  heritageId: string
  heritageName: string
  heritageAvatar: string
  viewerCount: number
  status: 'live' | 'upcoming' | 'replay'
  startTime: string
  duration: string
  tags: string[]
}

// 公益项目
export interface CharityProject {
  id: string
  title: string
  cover: string
  description: string
  target: number
  current: number
  supporters: number
  heritageName: string
  province: string
  status: '进行中' | '已完成'
}

// 盲盒
export interface BlindBox {
  id: string
  name: string
  cover: string
  price: number
  possibleItems: string[]
  soldCount: number
  rating: number
}

// 礼物盒
export interface GiftBox {
  items: CartItem[]
  boxType: string
  greetingCard: boolean
  greetingText: string
  totalPrice: number
}
