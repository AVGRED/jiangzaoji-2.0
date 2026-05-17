import axios from 'axios'
import { env } from './env'

const request = axios.create({
  baseURL: env.apiBaseUrl,
  timeout: 10000,
})

request.interceptors.request.use((config) => {
  const token = localStorage.getItem('jiangzaoji-user')
  if (token) {
    try {
      const parsed = JSON.parse(token)
      if (parsed.token) {
        config.headers.Authorization = `Bearer ${parsed.token}`
      }
    } catch { /* ignore */ }
  }
  return config
})

request.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('jiangzaoji-user')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  },
)

export default request
