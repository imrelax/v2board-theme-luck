import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { apiClient } from '@/api/client'

const ADMIN_VERIFY_TTL = 5 * 60 * 1000 // 5 分钟内不重复阻塞校验管理员登录态

export const useAdminAuthStore = defineStore('adminAuth', () => {
  // 状态
  const adminToken = ref<string>('')
  const adminInfo = ref<any>(null)
  const isLoading = ref(false)
  const lastVerifiedAt = ref<number>(0)
  let pendingCheckPromise: Promise<boolean> | null = null

  // 计算属性
  const isAdminAuthenticated = computed(() => !!adminToken.value)

  // 从localStorage恢复管理员状态
  const initAdminAuth = () => {
    const savedAdminToken = localStorage.getItem('admin_authorization')
    
    if (savedAdminToken) {
      adminToken.value = savedAdminToken
      // 为管理员设置专用的API token
      setAdminApiToken(savedAdminToken)
    }
  }

  // 设置管理员API token
  const setAdminApiToken = (token: string) => {
    // 管理员使用authorization头
    apiClient.setAdminAuthToken(token)
  }

  // 管理员登录
  const adminLogin = async (credentials: { email: string; password: string }) => {
    isLoading.value = true
    try {
      const response = await apiClient.adminLogin(credentials)

      // 获取管理员token
      const authToken = response.auth_data || response.token

      adminToken.value = authToken

      // 设置管理员API token
      setAdminApiToken(authToken)

      // 保存到localStorage
      localStorage.setItem('admin_authorization', authToken)

      // 保存管理员信息
      adminInfo.value = {
        email: credentials.email,
        is_admin: true,
        login_time: Date.now()
      }
      lastVerifiedAt.value = Date.now()

      return response
    } catch (error) {
      console.error('管理员登录失败:', error)
      throw error
    } finally {
      isLoading.value = false
    }
  }

  const needsVerification = (): boolean => {
    if (!adminToken.value) return false
    return Date.now() - lastVerifiedAt.value > ADMIN_VERIFY_TTL
  }

  // 检查管理员登录状态（支持 TTL 缓存与并发去重）
  const checkAdminAuth = async (force = false): Promise<boolean> => {
    if (!adminToken.value) return false

    if (!force && Date.now() - lastVerifiedAt.value <= ADMIN_VERIFY_TTL) {
      return true
    }

    if (pendingCheckPromise) {
      return pendingCheckPromise
    }

    pendingCheckPromise = (async () => {
      try {
        const isValid = await apiClient.checkAdminLogin()
        if (!isValid) {
          console.log('🔒 管理员Token验证失败，执行登出')
          adminLogout()
          return false
        }

        lastVerifiedAt.value = Date.now()
        return true
      } catch (error: any) {
        console.error('检查管理员登录状态失败:', error)

        // 如果是401或403错误，说明token已过期
        if (error.response?.status === 401 || error.response?.status === 403) {
          console.log('🔒 管理员Token已过期或无效，执行登出')
          adminLogout()
        }

        return false
      } finally {
        pendingCheckPromise = null
      }
    })()

    return pendingCheckPromise
  }

  // 管理员登出
  const adminLogout = () => {
    adminToken.value = ''
    adminInfo.value = null
    lastVerifiedAt.value = 0
    pendingCheckPromise = null
    
    // 清除localStorage
    localStorage.removeItem('admin_authorization')
    
    // 清除管理员API token
    apiClient.clearAdminAuthToken()
  }

  return {
    // 状态
    adminToken,
    adminInfo,
    isLoading,
    
    // 计算属性
    isAdminAuthenticated,
    
    // 方法
    initAdminAuth,
    adminLogin,
    adminLogout,
    checkAdminAuth,
    needsVerification
  }
})
