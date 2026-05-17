import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { User } from '@/types'
import { inheritorAvatar } from '@/utils/images'

export const useUserStore = defineStore('user', () => {
  const user = ref<User | null>(null)
  const token = ref('')
  const isLoggedIn = computed(() => !!token.value && !!user.value)

  const login = async (type: 'phone' | 'wechat' | 'alipay', credential: string) => {
    // 模拟登录
    await new Promise(r => setTimeout(r, 1500))
    const mockUser: User = {
      id: 'u001',
      nickname: type === 'wechat' ? '微信用户' : type === 'alipay' ? '支付宝用户' : '非遗爱好者',
      avatar: inheritorAvatar(0),
      phone: type === 'phone' ? credential : '138****8888',
      email: 'user@jiangzaoji.com',
      role: 'user',
      points: 1280,
      balance: 5000,
      createTime: '2025-01-15',
    }
    user.value = mockUser
    token.value = 'mock_token_' + Date.now()
    return mockUser
  }

  const logout = () => {
    user.value = null
    token.value = ''
  }

  const register = async (phone: string, code: string) => {
    if (!code) throw new Error('验证码不能为空')
    await new Promise(r => setTimeout(r, 1000))
    const newUser: User = {
      id: 'u' + Date.now(),
      nickname: '新用户' + phone.slice(-4),
      avatar: inheritorAvatar(7),
      phone,
      email: '',
      role: 'user',
      points: 100,
      balance: 0,
      createTime: new Date().toISOString().split('T')[0],
    }
    user.value = newUser
    token.value = 'mock_token_' + Date.now()
    return newUser
  }

  return { user, token, isLoggedIn, login, logout, register }
}, {
  persist: {
    key: 'jiangzaoji-user',
    storage: localStorage,
  },
})
