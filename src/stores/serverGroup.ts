import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { adminApiClient } from '@/api/admin'
import type { ServerGroup, ServerGroupRequest } from '@/api/admin'

export const useServerGroupStore = defineStore('serverGroup', () => {
  // 状态
  const groups = ref<ServerGroup[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)

  // 计算属性
  const groupCount = computed(() => groups.value.length)
  const totalUsers = computed(() => 
    groups.value.reduce((sum, group) => sum + group.user_count, 0)
  )
  const totalServers = computed(() => 
    groups.value.reduce((sum, group) => sum + group.server_count, 0)
  )

  // 根据ID获取权限组
  const getGroupById = computed(() => {
    return (id: number) => groups.value.find(group => group.id === id)
  })

  // 获取权限组选项（用于下拉选择）
  const groupOptions = computed(() => 
    groups.value.map(group => ({
      label: group.name,
      value: group.id,
      userCount: group.user_count,
      serverCount: group.server_count
    }))
  )

  // Actions
  
  /**
   * 获取权限组列表
   */
  const fetchGroups = async () => {
    try {
      loading.value = true
      error.value = null
      groups.value = await adminApiClient.getServerGroups()
    } catch (err: any) {
      error.value = err.message || '获取权限组列表失败'
      console.error('获取权限组列表失败:', err)
      throw err
    } finally {
      loading.value = false
    }
  }

  /**
   * 创建权限组
   */
  const createGroup = async (groupData: Omit<ServerGroupRequest, 'id'>) => {
    try {
      loading.value = true
      error.value = null
      const newGroup = await adminApiClient.saveServerGroup(groupData)

      // 添加到本地状态
      groups.value.push(newGroup)

      return newGroup
    } catch (err: any) {
      error.value = err.message || '创建权限组失败'
      console.error('创建权限组失败:', err)
      throw err
    } finally {
      loading.value = false
    }
  }

  /**
   * 更新权限组
   */
  const updateGroup = async (groupData: ServerGroupRequest) => {
    try {
      loading.value = true
      error.value = null
      const updatedGroup = await adminApiClient.saveServerGroup(groupData)

      // 更新本地状态
      const index = groups.value.findIndex(group => group.id === groupData.id)
      if (index !== -1) {
        groups.value[index] = updatedGroup
      }

      return updatedGroup
    } catch (err: any) {
      error.value = err.message || '更新权限组失败'
      console.error('更新权限组失败:', err)
      throw err
    } finally {
      loading.value = false
    }
  }

  /**
   * 删除权限组
   */
  const deleteGroup = async (groupId: number) => {
    try {
      loading.value = true
      error.value = null
      await adminApiClient.deleteServerGroup(groupId)

      // 从本地状态中移除
      groups.value = groups.value.filter(group => group.id !== groupId)

    } catch (err: any) {
      error.value = err.message || '删除权限组失败'
      console.error('删除权限组失败:', err)
      throw err
    } finally {
      loading.value = false
    }
  }

  /**
   * 保存权限组（自动判断创建或更新）
   */
  const saveGroup = async (groupData: ServerGroupRequest) => {
    if (groupData.id) {
      return await updateGroup(groupData)
    } else {
      return await createGroup(groupData)
    }
  }

  /**
   * 刷新权限组列表
   */
  const refreshGroups = async () => {
    await fetchGroups()
  }

  /**
   * 清除错误状态
   */
  const clearError = () => {
    error.value = null
  }

  /**
   * 重置store状态
   */
  const reset = () => {
    groups.value = []
    loading.value = false
    error.value = null
  }

  /**
   * 检查权限组名称是否已存在
   */
  const isGroupNameExists = (name: string, excludeId?: number) => {
    return groups.value.some(group => 
      group.name === name && group.id !== excludeId
    )
  }

  /**
   * 获取权限组统计信息
   */
  const getGroupStats = computed(() => ({
    totalGroups: groupCount.value,
    totalUsers: totalUsers.value,
    totalServers: totalServers.value,
    averageUsersPerGroup: groupCount.value > 0 ? Math.round(totalUsers.value / groupCount.value) : 0,
    averageServersPerGroup: groupCount.value > 0 ? Math.round(totalServers.value / groupCount.value) : 0
  }))

  return {
    // 状态
    groups,
    loading,
    error,
    
    // 计算属性
    groupCount,
    totalUsers,
    totalServers,
    getGroupById,
    groupOptions,
    getGroupStats,
    
    // Actions
    fetchGroups,
    createGroup,
    updateGroup,
    deleteGroup,
    saveGroup,
    refreshGroups,
    clearError,
    reset,
    isGroupNameExists
  }
})
