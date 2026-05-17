import { computed, ref } from 'vue'
import { products } from '@/mock/products'
import { inheritors } from '@/mock/data'
import type { Product } from '@/types'

const HISTORY_KEY = 'jiangzaoji-browse-history'
const MAX_HISTORY = 30

// 浏览历史持久化
function getHistory(): string[] {
  try {
    return JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]')
  } catch {
    return []
  }
}

function addToHistory(productId: string) {
  const history = getHistory().filter(id => id !== productId)
  history.unshift(productId)
  localStorage.setItem(HISTORY_KEY, JSON.stringify(history.slice(0, MAX_HISTORY)))
}

export function useRecommend() {
  const history = ref<string[]>(getHistory())

  // 协同过滤推荐
  const recommended = computed<Product[]>(() => {
    const histSet = new Set(history.value)
    const result: Product[] = []
    const seen = new Set<string>()

    // 1. 基于品类：推荐与浏览历史相同品类的商品
    const browsedCategories = products
      .filter(p => histSet.has(p.id))
      .map(p => p.category)

    const categoryScores = new Map<string, number>()
    for (const cat of browsedCategories) {
      categoryScores.set(cat, (categoryScores.get(cat) || 0) + 1)
    }

    for (const [cat] of [...categoryScores].sort((a, b) => b[1] - a[1])) {
      const similar = products
        .filter(p => p.category === cat && !histSet.has(p.id) && !seen.has(p.id) && !p.isBlindBox)
        .sort((a, b) => b.rating - a.rating)
        .slice(0, 3)
      for (const p of similar) { seen.add(p.id); result.push(p) }
    }

    // 2. 基于传承人：推荐浏览过的传承人的其他作品
    const browsedHeritageIds = products
      .filter(p => histSet.has(p.id))
      .map(p => p.heritageId)

    for (const hid of browsedHeritageIds) {
      const more = products
        .filter(p => p.heritageId === hid && !histSet.has(p.id) && !seen.has(p.id))
        .slice(0, 2)
      for (const p of more) { seen.add(p.id); result.push(p) }
    }

    // 3. 基于等级：若浏览过国家级作品，推荐更多国家级作品
    const hasNational = products.some(p => histSet.has(p.id) && p.level === '国家级')
    if (hasNational) {
      const national = products
        .filter(p => p.level === '国家级' && !histSet.has(p.id) && !seen.has(p.id))
        .sort((a, b) => b.rating - a.rating)
        .slice(0, 2)
      for (const p of national) { seen.add(p.id); result.push(p) }
    }

    // 4. 补充热门高分商品
    const popular = products
      .filter(p => !p.isBlindBox && !seen.has(p.id))
      .sort((a, b) => b.rating * b.sales - a.rating * a.sales)
      .slice(0, 4)
    for (const p of popular) { seen.add(p.id); result.push(p) }

    return result.slice(0, 8)
  })

  // 每日一匠
  const dailyInheritor = computed(() => {
    const today = new Date().toDateString()
    const index = today.split('').reduce((s, c) => s + c.charCodeAt(0), 0) % inheritors.length
    return inheritors[index]
  })

  // 盲盒推荐
  const blindBoxRecommend = computed(() => {
    return products.filter(p => p.isBlindBox).slice(0, 2)
  })

  const recordView = (productId: string) => {
    addToHistory(productId)
    history.value = getHistory()
  }

  return {
    history,
    recommended,
    dailyInheritor,
    blindBoxRecommend,
    recordView,
  }
}
