import { http, HttpResponse, delay } from 'msw'
import { products } from './products'
import { inheritors, heritageProjects, newsList, liveRooms, charityProjects } from './data'
import { inheritorAvatar } from '@/utils/images'

export const handlers = [
  // 商品列表
  http.get('/api/products', async ({ request }) => {
    await delay(300)
    const url = new URL(request.url)
    const category = url.searchParams.get('category')
    const level = url.searchParams.get('level')
    const q = url.searchParams.get('q')

    let list = [...products]
    if (category) list = list.filter(p => p.category === category)
    if (level) list = list.filter(p => p.level === level)
    if (q) {
      const lower = q.toLowerCase()
      list = list.filter(p => p.name.includes(lower) || p.tags.some(t => t.includes(lower)))
    }
    return HttpResponse.json({ code: 0, data: list })
  }),

  // 商品详情
  http.get('/api/products/:id', async ({ params }) => {
    await delay(200)
    const product = products.find(p => p.id === params.id)
    if (!product) return HttpResponse.json({ code: 404, message: '商品不存在' }, { status: 404 })
    return HttpResponse.json({ code: 0, data: product })
  }),

  // 传承人列表
  http.get('/api/inheritors', async ({ request }) => {
    await delay(300)
    const url = new URL(request.url)
    const level = url.searchParams.get('level')
    let list = [...inheritors]
    if (level) list = list.filter(h => h.level === level)
    return HttpResponse.json({ code: 0, data: list })
  }),

  // 传承人详情
  http.get('/api/inheritors/:id', async ({ params }) => {
    await delay(200)
    const inheritor = inheritors.find(h => h.id === params.id)
    if (!inheritor) return HttpResponse.json({ code: 404, message: '传承人不存在' }, { status: 404 })
    return HttpResponse.json({ code: 0, data: inheritor })
  }),

  // 非遗项目（地图用）
  http.get('/api/heritage-projects', async () => {
    await delay(200)
    return HttpResponse.json({ code: 0, data: heritageProjects })
  }),

  // 新闻列表
  http.get('/api/news', async () => {
    await delay(200)
    return HttpResponse.json({ code: 0, data: newsList })
  }),

  // 直播列表
  http.get('/api/live-rooms', async () => {
    await delay(200)
    return HttpResponse.json({ code: 0, data: liveRooms })
  }),

  // 公益项目
  http.get('/api/charity-projects', async () => {
    await delay(200)
    return HttpResponse.json({ code: 0, data: charityProjects })
  }),

  // 登录
  http.post('/api/login', async ({ request }) => {
    await delay(1000)
    const body = await request.json() as { type: string; credential: string }
    return HttpResponse.json({
      code: 0,
      data: {
        token: 'mock_token_' + Date.now(),
        user: {
          id: 'u001',
          nickname: body.type === 'wechat' ? '微信用户' : body.type === 'alipay' ? '支付宝用户' : '非遗爱好者',
          avatar: inheritorAvatar(0),
          phone: body.type === 'phone' ? body.credential : '138****8888',
          email: 'user@jiangzaoji.com',
          role: 'user',
          points: 1280,
          balance: 5000,
          createTime: '2025-01-15',
        },
      },
    })
  }),

  // 注册
  http.post('/api/register', async ({ request }) => {
    await delay(800)
    const body = await request.json() as { phone: string; code: string }
    return HttpResponse.json({
      code: 0,
      data: {
        token: 'mock_token_' + Date.now(),
        user: {
          id: 'u' + Date.now(),
          nickname: '新用户' + body.phone.slice(-4),
          avatar: inheritorAvatar(7),
          phone: body.phone,
          email: '',
          role: 'user',
          points: 100,
          balance: 0,
          createTime: new Date().toISOString().split('T')[0],
        },
      },
    })
  }),
]
