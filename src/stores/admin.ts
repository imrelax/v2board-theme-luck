import { defineStore } from 'pinia'
import { ref } from 'vue'
import { adminApiClient, type ServerGroup, type Notice, noticeApi, type Ticket, ticketApi } from '@/api/admin'

// 套餐类型定义
export interface Plan {
  id: number
  name: string
  transfer_enable: number
  month_price?: number
  quarter_price?: number
  half_year_price?: number
  year_price?: number
  two_year_price?: number
  three_year_price?: number
  onetime_price?: number
  reset_price?: number
  capacity_limit?: number
  speed_limit?: number
  device_limit?: number
  show: number
  sort?: number
  renew?: number
  content?: string
  group_id?: number
  created_at?: number
  updated_at?: number
}

export const useAdminStore = defineStore('admin', () => {
  // 状态
  const plans = ref<Plan[]>([])
  const serverGroups = ref<ServerGroup[]>([])
  const loading = ref(false)

  // 公告相关状态
  const notices = ref<Notice[]>([])
  const noticeLoading = ref(false)
  const noticeSaveLoading = ref(false)

  // 加载套餐列表
  const loadPlans = async () => {
    try {
      loading.value = true
      // 这里需要实现获取套餐的API调用
      // 暂时使用空数组，后续可以添加具体的API调用
      const response = await fetch('/api/v1/admin/plan/fetch', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('admin_token')}`
        },
        body: JSON.stringify({})
      })
      
      if (response.ok) {
        const data = await response.json()
        if (data.data) {
          plans.value = data.data
        }
      }
    } catch (error) {
      console.error('加载套餐列表失败:', error)
      // 静默失败，不抛出错误
    } finally {
      loading.value = false
    }
  }

  // 加载权限组列表
  const loadServerGroups = async () => {
    try {
      loading.value = true
      const result = await adminApiClient.getServerGroups()
      console.log('权限组API返回:', result)
      // adminApiClient.getServerGroups() 直接返回数组，不是包含data的对象
      serverGroups.value = result
    } catch (error) {
      console.error('加载权限组列表失败:', error)
      // 静默失败，不抛出错误
    } finally {
      loading.value = false
    }
  }

  // 获取套餐选项（用于管理页面）
  const getPlansForManagement = () => {
    return plans.value.map(plan => ({
      label: plan.name,
      value: plan.id
    }))
  }

  // 获取权限组选项
  const getServerGroupOptions = () => {
    return serverGroups.value.map(group => ({
      label: group.name,
      value: group.id
    }))
  }

  // 根据ID获取套餐名称
  const getPlanName = (planId: number) => {
    const plan = plans.value.find(p => p.id === planId)
    return plan ? plan.name : '未知套餐'
  }

  // 根据ID获取权限组名称
  const getServerGroupName = (groupId: number) => {
    const group = serverGroups.value.find(g => g.id === groupId)
    return group ? group.name : '默认组'
  }

  // ==================== 公告管理相关方法 ====================

  // 加载公告列表
  const loadNotices = async () => {
    try {
      noticeLoading.value = true
      const response = await noticeApi.fetchNotices()
      // V2Board后端直接返回 { data: Notice[] } 格式
      notices.value = response.data
    } catch (error) {
      console.error('加载公告列表失败:', error)
      // 静默失败，不抛出错误
    } finally {
      noticeLoading.value = false
    }
  }

  // 保存公告（新建/编辑）
  const saveNotice = async (notice: Notice): Promise<boolean> => {
    try {
      noticeSaveLoading.value = true
      const response = await noticeApi.saveNotice(notice)
      // V2Board后端成功时返回 { data: true }
      if (response.data === true) {
        await loadNotices() // 重新加载列表
        return true
      }
      return false
    } catch (error) {
      console.error('保存公告失败:', error)
      return false
    } finally {
      noticeSaveLoading.value = false
    }
  }

  // 删除公告
  const deleteNotice = async (id: number): Promise<boolean> => {
    try {
      const response = await noticeApi.deleteNotice(id)
      // V2Board后端成功时返回 { data: true }
      if (response.data === true) {
        await loadNotices() // 重新加载列表
        return true
      }
      return false
    } catch (error) {
      console.error('删除公告失败:', error)
      return false
    }
  }

  // 切换公告显示状态
  const toggleNoticeShow = async (id: number): Promise<boolean> => {
    try {
      const response = await noticeApi.toggleNoticeShow(id)
      // V2Board后端成功时返回 { data: true }
      if (response.data === true) {
        await loadNotices() // 重新加载列表
        return true
      }
      return false
    } catch (error) {
      console.error('切换公告显示状态失败:', error)
      return false
    }
  }

  // ==================== 工单管理状态 ====================

  const tickets = ref<Ticket[]>([])
  const currentTicket = ref<Ticket | null>(null)
  const ticketPagination = ref({
    current: 1,
    pageSize: 10,
    total: 0
  })
  const ticketFilter = ref({
    status: 0,  // 默认显示开启的工单
    reply_status: undefined as number[] | undefined,
    email: undefined as string | undefined
  })
  const ticketLoading = ref(false)
  const replyLoading = ref(false)

  // ==================== 工单管理方法 ====================

  /**
   * 加载工单列表
   */
  const loadTickets = async () => {
    try {
      ticketLoading.value = true
      const response = await ticketApi.fetchTickets({
        current: ticketPagination.value.current,
        pageSize: ticketPagination.value.pageSize,
        status: ticketFilter.value.status,
        reply_status: ticketFilter.value.reply_status,
        email: ticketFilter.value.email
      })
      tickets.value = response.data
      ticketPagination.value.total = response.total
    } catch (error) {
      console.error('加载工单列表失败:', error)
      throw error
    } finally {
      ticketLoading.value = false
    }
  }

  /**
   * 加载工单详情
   */
  const loadTicketDetail = async (id: number) => {
    try {
      const response = await ticketApi.fetchTicketById(id)
      currentTicket.value = response.data
      return response.data
    } catch (error) {
      console.error('加载工单详情失败:', error)
      throw error
    }
  }

  /**
   * 回复工单
   */
  const replyTicket = async (id: number, message: string) => {
    try {
      replyLoading.value = true
      const response = await ticketApi.replyTicket(id, message)
      if (response.data === true) {
        // 重新加载工单详情
        await loadTicketDetail(id)
        return true
      }
      return false
    } catch (error) {
      console.error('回复工单失败:', error)
      throw error
    } finally {
      replyLoading.value = false
    }
  }

  /**
   * 关闭工单
   */
  const closeTicket = async (id: number) => {
    try {
      const response = await ticketApi.closeTicket(id)
      if (response.data === true) {
        // 重新加载工单列表
        await loadTickets()
        return true
      }
      return false
    } catch (error) {
      console.error('关闭工单失败:', error)
      throw error
    }
  }

  /**
   * 设置工单过滤条件
   */
  const setTicketFilter = (filter: Partial<typeof ticketFilter.value>) => {
    Object.assign(ticketFilter.value, filter)
    ticketPagination.value.current = 1  // 重置到第一页
  }

  /**
   * 设置工单分页
   */
  const setTicketPagination = (pagination: Partial<typeof ticketPagination.value>) => {
    Object.assign(ticketPagination.value, pagination)
  }

  return {
    // 状态
    plans,
    serverGroups,
    loading,
    notices,
    noticeLoading,
    noticeSaveLoading,

    // 方法
    loadPlans,
    loadServerGroups,
    getPlansForManagement,
    getServerGroupOptions,
    getPlanName,
    getServerGroupName,

    // 公告相关方法
    loadNotices,
    saveNotice,
    deleteNotice,
    toggleNoticeShow,

    // 工单相关状态
    tickets,
    currentTicket,
    ticketPagination,
    ticketFilter,
    ticketLoading,
    replyLoading,

    // 工单相关方法
    loadTickets,
    loadTicketDetail,
    replyTicket,
    closeTicket,
    setTicketFilter,
    setTicketPagination
  }
})
