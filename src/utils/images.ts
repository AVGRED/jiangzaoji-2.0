// 本地图片资源 — 基于真实摄影作品

const imageModules = import.meta.glob('../assets/images/*.jpg', {
  eager: true,
  query: '?url',
  import: 'default',
})

function getLocalUrl(name: string): string {
  const key = `../assets/images/${name}.jpg`
  return (imageModules as Record<string, string>)[key] || ''
}

// 按品类和序号获取商品图
export function productImage(category: string, index: number): string {
  const cat = category.includes('陶瓷') || category.includes('紫砂') ? 'ceramic'
    : category.includes('刺绣') || category.includes('织锦') ? 'embroidery'
    : category.includes('木雕') ? 'wood'
    : category.includes('景泰蓝') || category.includes('金属') ? 'metal'
    : category.includes('玉雕') ? 'jade'
    : 'paper'
  return getLocalUrl(`${cat}-${index % 5}`)
}

// 传承人头像
export function inheritorAvatar(index: number): string {
  return getLocalUrl(`portrait-${index % 6}`)
}

// 课程封面（轮换使用陶瓷/刺绣/木雕图片）
const coursePool = [
  'ceramic-0', 'ceramic-1', 'ceramic-2', 'ceramic-3', 'ceramic-4',
  'embroidery-0', 'embroidery-1', 'embroidery-2', 'embroidery-3', 'embroidery-4',
  'wood-0', 'wood-1', 'wood-2', 'wood-3',
]
export function courseCover(index: number): string {
  return getLocalUrl(coursePool[index % coursePool.length])
}

// 工艺步骤图（轮换使用陶瓷/木雕/金属工艺图片）
const craftPool = [
  'ceramic-0', 'ceramic-1', 'ceramic-2', 'ceramic-3', 'ceramic-4',
  'wood-0', 'wood-1', 'wood-2', 'wood-3',
  'metal-0', 'metal-1', 'metal-2', 'metal-3',
]
export function craftStepImage(index: number): string {
  return getLocalUrl(craftPool[index % craftPool.length])
}

// 横幅图
const bannerPools: Record<string, string[]> = {
  museum: ['museum-0', 'museum-1'],
  charity: ['hero-charity', 'portrait-3', 'portrait-4'],
  live: ['hero-live', 'portrait-1', 'portrait-2'],
  news: ['paper-0', 'paper-1', 'paper-2', 'ceramic-0', 'ceramic-2', 'embroidery-1'],
  hero: ['ceramic-0', 'ceramic-1', 'ceramic-2'],
}
export function bannerImage(cat: string, index = 0): string {
  const pool = bannerPools[cat] || bannerPools.news
  return getLocalUrl(pool[index % pool.length])
}
