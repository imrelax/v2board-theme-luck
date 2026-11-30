<template>
  <div class="admin-dashboard">
    <!-- 页面头部 -->
    <div class="page-header">
      <h1 class="page-title">管理员仪表盘</h1>
      <p class="page-subtitle">V2Board 系统管理概览</p>
    </div>

    <!-- 工单未处理提醒 -->
    <div v-if="showTicketAlert" class="ticket-alert">
      <div class="alert-content">
        <div class="alert-icon">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
            <polyline points="14,2 14,8 20,8"/>
            <line x1="16" y1="13" x2="8" y2="13"/>
            <line x1="16" y1="17" x2="8" y2="17"/>
            <polyline points="10,9 9,9 8,9"/>
          </svg>
        </div>
        <div class="alert-info">
          <div class="alert-title">您有 {{ stats.ticket_pending_total }} 个工单待处理</div>
          <div class="alert-details">
            <span class="ticket-hint">及时处理用户工单，提升服务质量</span>
          </div>
        </div>
        <div class="alert-actions">
          <button class="alert-btn primary" @click="goToTickets">查看工单</button>
          <button class="alert-btn secondary" @click="dismissTicketAlert">暂不处理</button>
        </div>
      </div>
    </div>

    <!-- 统计卡片 -->
    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-icon user">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
            <circle cx="9" cy="7" r="4"/>
            <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
            <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
          </svg>
        </div>
        <div class="stat-content">
          <div class="stat-value">{{ stats.month_register_total || 0 }}</div>
          <div class="stat-label">本月注册</div>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-icon income">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="12" y1="1" x2="12" y2="23"/>
            <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>
          </svg>
        </div>
        <div class="stat-content">
          <div class="stat-value">¥{{ formatMoney(stats.month_income || 0) }}</div>
          <div class="stat-label">本月收入</div>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-icon online">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="12" r="10"/>
            <path d="M8 14s1.5 2 4 2 4-2 4-2"/>
            <line x1="9" y1="9" x2="9.01" y2="9"/>
            <line x1="15" y1="9" x2="15.01" y2="9"/>
          </svg>
        </div>
        <div class="stat-content">
          <div class="stat-value">{{ stats.online_user || 0 }}</div>
          <div class="stat-label">在线用户</div>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-icon commission">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
          </svg>
        </div>
        <div class="stat-content">
          <div class="stat-value">{{ stats.commission_pending_total || 0 }}</div>
          <div class="stat-label">待处理佣金</div>
        </div>
      </div>

      <div class="stat-card clickable" @click="showTodayRegisteredUsers">
        <div class="stat-icon day-register">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/>
            <circle cx="9" cy="7" r="4"/>
            <path d="M22 21v-2a4 4 0 0 0-3-3.87"/>
            <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
            <path d="M12 2v10l3-3m-3 3l-3-3"/>
          </svg>
        </div>
        <div class="stat-content">
          <div class="stat-value">{{ stats.day_register_total || 0 }}</div>
          <div class="stat-label">今日注册</div>
          <div class="stat-hint">点击查看详情</div>
        </div>
      </div>
    </div>

    <!-- 快速操作 -->
    <div class="quick-actions">
      <h2 class="section-title">快速操作</h2>
      <div class="actions-grid">
        <router-link to="/admin/checkin" class="action-card">
          <div class="action-icon">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M9 12l2 2 4-4"/>
              <circle cx="12" cy="12" r="10"/>
            </svg>
          </div>
          <div class="action-content">
            <h3>签到配置</h3>
            <p>管理用户签到奖励规则</p>
          </div>
        </router-link>

        <router-link to="/admin/traffic-rate" class="action-card">
          <div class="action-icon">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>
            </svg>
          </div>
          <div class="action-content">
            <h3>流量倍率</h3>
            <p>自动调整节点流量倍率</p>
          </div>
        </router-link>

        <router-link to="/admin/lottery" class="action-card">
          <div class="action-icon">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="10"/>
              <path d="M12 6v6l4 2"/>
              <path d="M16 8a6 6 0 0 1-8 5.7"/>
            </svg>
          </div>
          <div class="action-content">
            <h3>抽奖管理</h3>
            <p>配置和管理用户抽奖活动</p>
          </div>
        </router-link>

        <router-link to="/admin/auto-speedlimit" class="action-card">
          <div class="action-icon">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M12 2v10l3-3m-3 3l-3-3"/>
              <circle cx="12" cy="12" r="10"/>
              <path d="M8 14s1.5 2 4 2 4-2 4-2"/>
            </svg>
          </div>
          <div class="action-content">
            <h3>自动限速</h3>
            <p>基于流量使用自动限速管理</p>
          </div>
        </router-link>

        <!-- 订阅安全配置 -->
        <div class="action-card subscribe-config-card">
          <div class="action-icon">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
              <circle cx="12" cy="16" r="1"/>
              <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
            </svg>
          </div>
          <div class="action-content">
            <h3>订阅安全</h3>
            <div class="subscribe-config">
              <div class="config-row">
                <span class="config-label">链接有效期：</span>
                <n-input-number
                  v-model:value="subscribeConfig.expire_minutes"
                  :min="0"
                  :max="10080"
                  size="small"
                  style="width: 80px"
                  @update:value="updateSubscribeConfig"
                />
                <span class="config-unit">分钟</span>
              </div>
              <div class="config-hint">
                {{ subscribeConfig.expire_minutes === 0 ? '永久有效' : `${subscribeConfig.expire_minutes}分钟后失效` }}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 最近活动 -->
    <div class="recent-activity">
      <div class="activity-header">
        <h2 class="section-title">最近签到活动</h2>
        <div class="activity-subtitle">
          <span v-if="recentLogs.length > 0" class="activity-count">{{ recentLogs.length }} 条记录</span>
        </div>
      </div>
      <div class="activity-list">
        <div v-if="loading" class="loading-state">
          <n-spin size="large" />
          <p>加载中...</p>
        </div>
        <div v-else-if="recentLogs.length === 0" class="empty-state">
          <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1">
            <circle cx="12" cy="12" r="10"/>
            <path d="M8 12h8"/>
          </svg>
          <p>暂无签到记录</p>
        </div>
        <div v-else class="activity-container">
          <div class="activity-scroll" :class="{ 'expanded': showAllLogs }">
            <div class="activity-item" v-for="log in displayedLogs" :key="log.id">
              <div class="activity-avatar">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                  <circle cx="12" cy="7" r="4"/>
                </svg>
              </div>
              <div class="activity-content">
                <div class="activity-text">
                  用户 <strong>{{ getUserDisplayName(log) }}</strong> 完成签到
                </div>
                <div class="activity-meta">
                  {{ formatDate(log.created_at) }} · 获得 {{ formatTraffic(log.reward_traffic) }}
                </div>
              </div>
            </div>
          </div>

          <!-- 展开/收起控制 -->
          <div v-if="recentLogs.length > maxDisplayCount" class="activity-controls">
            <n-button
              text
              @click="toggleShowAll"
              class="expand-button"
            >
              <template #icon>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <polyline v-if="!showAllLogs" points="6,9 12,15 18,9"/>
                  <polyline v-else points="18,15 12,9 6,15"/>
                </svg>
              </template>
              {{ showAllLogs ? `收起 (${recentLogs.length - maxDisplayCount}条)` : `查看更多 (${recentLogs.length - maxDisplayCount}条)` }}
            </n-button>
          </div>
        </div>
      </div>
    </div>

    <!-- 流量排行榜 -->
    <div class="ranking-section">
      <div class="ranking-grid">
        <!-- 今日节点流量排行 -->
        <div class="ranking-card">
          <div class="ranking-header">
            <h3>今日节点流量排行</h3>
            <div class="ranking-subtitle">TOP 10</div>
          </div>
          <div class="ranking-table">
            <div class="ranking-table-header">
              <div class="rank-col">排名</div>
              <div class="name-col">节点名称</div>
              <div class="traffic-col">流量使用</div>
            </div>
            <div class="ranking-table-body">
              <div v-if="todayServerRank.length === 0" class="no-data">
                暂无数据
              </div>
              <div
                v-else
                v-for="(item, index) in todayServerRank.slice(0, 10)"
                :key="item.server_id || index"
                class="ranking-row"
              >
                <div class="rank-col">
                  <div class="rank-badge" :class="getRankClass(index)">{{ index + 1 }}</div>
                </div>
                <div class="name-col">{{ item.server_name || `节点${item.server_id}` }}</div>
                <div class="traffic-col">{{ getTrafficDisplay(item) }}</div>
              </div>
            </div>
          </div>
        </div>

        <!-- 昨日节点流量排行 -->
        <div class="ranking-card">
          <div class="ranking-header">
            <h3>昨日节点流量排行</h3>
            <div class="ranking-subtitle">TOP 10</div>
          </div>
          <div class="ranking-table">
            <div class="ranking-table-header">
              <div class="rank-col">排名</div>
              <div class="name-col">节点名称</div>
              <div class="traffic-col">流量使用</div>
            </div>
            <div class="ranking-table-body">
              <div v-if="yesterdayServerRank.length === 0" class="no-data">
                暂无数据
              </div>
              <div
                v-else
                v-for="(item, index) in yesterdayServerRank.slice(0, 10)"
                :key="item.server_id || index"
                class="ranking-row"
              >
                <div class="rank-col">
                  <div class="rank-badge" :class="getRankClass(index)">{{ index + 1 }}</div>
                </div>
                <div class="name-col">{{ item.server_name || `节点${item.server_id}` }}</div>
                <div class="traffic-col">{{ getTrafficDisplay(item) }}</div>
              </div>
            </div>
          </div>
        </div>

        <!-- 今日用户流量排行 -->
        <div class="ranking-card">
          <div class="ranking-header">
            <h3>今日用户流量排行</h3>
            <div class="ranking-subtitle">TOP 10</div>
          </div>
          <div class="ranking-table">
            <div class="ranking-table-header">
              <div class="rank-col">排名</div>
              <div class="name-col">用户邮箱</div>
              <div class="traffic-col">流量使用</div>
            </div>
            <div class="ranking-table-body">
              <div v-if="todayUserRank.length === 0" class="no-data">
                暂无数据
              </div>
              <div
                v-else
                v-for="(item, index) in todayUserRank.slice(0, 10)"
                :key="item.user_id || index"
                class="ranking-row"
              >
                <div class="rank-col">
                  <div class="rank-badge" :class="getRankClass(index)">{{ index + 1 }}</div>
                </div>
                <div class="name-col">{{ item.email || `用户${item.user_id}` }}</div>
                <div class="traffic-col">{{ getTrafficDisplay(item) }}</div>
              </div>
            </div>
          </div>
        </div>

        <!-- 昨日用户流量排行 -->
        <div class="ranking-card">
          <div class="ranking-header">
            <h3>昨日用户流量排行</h3>
            <div class="ranking-subtitle">TOP 10</div>
          </div>
          <div class="ranking-table">
            <div class="ranking-table-header">
              <div class="rank-col">排名</div>
              <div class="name-col">用户邮箱</div>
              <div class="traffic-col">流量使用</div>
            </div>
            <div class="ranking-table-body">
              <div v-if="yesterdayUserRank.length === 0" class="no-data">
                暂无数据
              </div>
              <div
                v-else
                v-for="(item, index) in yesterdayUserRank.slice(0, 10)"
                :key="item.user_id || index"
                class="ranking-row"
              >
                <div class="rank-col">
                  <div class="rank-badge" :class="getRankClass(index)">{{ index + 1 }}</div>
                </div>
                <div class="name-col">{{ item.email || `用户${item.user_id}` }}</div>
                <div class="traffic-col">{{ getTrafficDisplay(item) }}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 今日注册用户弹窗 -->
    <n-modal v-model:show="showTodayUsersModal" preset="dialog" title="今日注册用户" style="width: 800px;">
      <div class="today-users-modal">
        <div v-if="todayUsersLoading" class="loading-container">
          <n-spin size="medium" />
          <p>正在加载今日注册用户...</p>
        </div>
        <div v-else-if="todayUsers.length === 0" class="empty-container">
          <div class="empty-icon">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
              <circle cx="9" cy="7" r="4"/>
              <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
              <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
            </svg>
          </div>
          <div v-if="stats.day_register_total > 0">
            <p>今日有 {{ stats.day_register_total }} 位新用户注册</p>
            <p style="font-size: 12px; color: #999; margin-top: 8px;">
              由于系统限制，暂时无法显示详细用户列表
            </p>
            <p style="font-size: 12px; color: #666; margin-top: 8px;">
              您可以前往 <strong>用户管理</strong> 页面查看完整用户列表
            </p>
          </div>
          <p v-else>今日暂无新用户注册</p>
        </div>
        <div v-else class="users-list">
          <div class="users-header">
            <span class="total-count">共 {{ todayUsers.length }} 位新用户</span>
          </div>
          <div class="users-table">
            <div class="table-header">
              <div class="col-email">邮箱</div>
              <div class="col-time">注册时间</div>
              <div class="col-plan">套餐</div>
              <div class="col-status">状态</div>
            </div>
            <div class="table-body">
              <div v-for="user in todayUsers" :key="user.id" class="table-row">
                <div class="col-email">
                  <div class="user-email">{{ user.email }}</div>
                  <div class="user-id">ID: {{ user.id }}</div>
                </div>
                <div class="col-time">
                  {{ formatRegistrationTime(user.created_at) }}
                </div>
                <div class="col-plan">
                  <span v-if="user.plan_name" class="plan-name">{{ user.plan_name }}</span>
                  <span v-else class="no-plan">未订阅</span>
                </div>
                <div class="col-status">
                  <n-tag v-if="user.banned" type="error" size="small">已封禁</n-tag>
                  <n-tag v-else-if="user.expired_at && user.expired_at < Date.now() / 1000" type="warning" size="small">已过期</n-tag>
                  <n-tag v-else type="success" size="small">正常</n-tag>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </n-modal>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { NSpin,
  NInputNumber,
  NModal,
  NTag
} from 'naive-ui'
import { useMessage } from '@/composables/useToast'
import { adminApiClient, type User } from '@/api/admin'

// 消息提示
const message = useMessage()
const router = useRouter()

// 响应式数据
const loading = ref(true)
const stats = ref({
  month_register_total: 0,
  month_income: 0,
  online_user: 0,
  ticket_pending_total: 0,
  day_register_total: 0,
  commission_pending_total: 0,
  configCount: 0 // 签到配置数量
})
const recentLogs = ref<any[]>([])
const showAllLogs = ref(false)
const maxDisplayCount = 5

// 今日注册用户相关
const showTodayUsersModal = ref(false)
const todayUsers = ref<User[]>([])
const todayUsersLoading = ref(false)

// 工单提醒相关
const showTicketAlert = ref(false)

// 计算显示的日志
const displayedLogs = computed(() => {
  if (showAllLogs.value) {
    return recentLogs.value
  }
  return recentLogs.value.slice(0, maxDisplayCount)
})

// 切换显示全部日志
const toggleShowAll = () => {
  showAllLogs.value = !showAllLogs.value
}

// 获取用户显示名称
const getUserDisplayName = (log: any): string => {
  if (log.user && log.user.email) {
    return log.user.email
  }
  if (log.user_email) {
    return log.user_email
  }
  if (log.user && log.user.id) {
    return `用户ID: ${log.user.id}`
  }
  if (log.user_id) {
    return `用户ID: ${log.user_id}`
  }
  return '未知用户'
}

const checkinStats = ref({
  totalUsers: 0,
  todayCheckins: 0,
  totalTrafficReward: 0,
  configCount: 0
})

// 订阅配置
const subscribeConfig = ref({
  expire_minutes: 0
})

// 排行数据
const todayServerRank = ref<any[]>([])
const yesterdayServerRank = ref<any[]>([])
const todayUserRank = ref<any[]>([])
const yesterdayUserRank = ref<any[]>([])

// 格式化流量显示
const formatTraffic = (bytes: number | null | undefined): string => {
  // 处理空值和无效值
  if (bytes == null || isNaN(bytes) || bytes < 0) {
    return '0 B'
  }

  if (bytes === 0) return '0 B'

  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB', 'PB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))

  // 确保索引不超出数组范围
  const sizeIndex = Math.min(i, sizes.length - 1)
  const value = bytes / Math.pow(k, sizeIndex)

  // 格式化数值，小于10时显示2位小数，否则显示1位小数
  const formattedValue = value < 10 ? value.toFixed(2) : value.toFixed(1)

  return `${parseFloat(formattedValue)} ${sizes[sizeIndex]}`
}

// 获取流量显示 - 直接使用原版方法
const getTrafficDisplay = (item: any): string => {
  if (!item || typeof item.total !== 'number') return '0 GB'

  // 直接使用 total 字段，它已经是经过倍率计算的GB数值
  return `${item.total.toFixed(2)} GB`
}

// 格式化金额
const formatMoney = (amount: number): string => {
  if (amount === 0) return '0'

  // V2Board金额单位是分，需要除以100
  const yuan = amount / 100

  if (yuan >= 10000) {
    return (yuan / 10000).toFixed(1) + '万'
  } else if (yuan >= 1000) {
    return (yuan / 1000).toFixed(1) + 'k'
  } else {
    return yuan.toFixed(2)
  }
}

// 获取排名样式类
const getRankClass = (index: number): string => {
  if (index === 0) return 'rank-first'
  if (index === 1) return 'rank-second'
  if (index === 2) return 'rank-third'
  return 'rank-normal'
}

// 格式化日期
const formatDate = (timestamp: number): string => {
  const date = new Date(timestamp * 1000)
  const now = new Date()
  const diff = now.getTime() - date.getTime()
  const minutes = Math.floor(diff / (1000 * 60))
  const hours = Math.floor(diff / (1000 * 60 * 60))
  const days = Math.floor(diff / (1000 * 60 * 60 * 24))

  if (minutes < 1) return '刚刚'
  if (minutes < 60) return `${minutes}分钟前`
  if (hours < 24) return `${hours}小时前`
  if (days < 7) return `${days}天前`
  
  return date.toLocaleDateString('zh-CN')
}

// 加载统计数据
const loadStats = async () => {
  try {
    // 使用项目的API客户端，确保认证正确
    const result = await adminApiClient.getSystemStats()
    console.log('统计API返回数据:', result)

    if (result.data) {
      stats.value = result.data
      console.log('统计数据已更新:', stats.value)
    } else {
      console.error('API返回数据格式错误:', result)
    }
  } catch (error) {
    console.error('加载统计数据失败:', error)
    // 不使用模拟数据，保持初始值0，这样可以看到真实问题
  }
}

// 加载签到数据
const loadCheckinData = async () => {
  try {
    // 加载签到统计
    const checkinStatsResult = await adminApiClient.getCheckinStats()
    console.log('签到统计数据:', checkinStatsResult)

    if (checkinStatsResult) {
      checkinStats.value = checkinStatsResult
    }

    // 加载最近签到日志
    const logsResult = await adminApiClient.getCheckinLogs({
      limit: 10,
      with_user: true
    })
    console.log('签到日志数据:', logsResult)

    if (logsResult && logsResult.data) {
      recentLogs.value = logsResult.data
    }
  } catch (error) {
    console.error('加载签到数据失败:', error)
    // 保持默认值
  }
}

// 加载排行数据
const loadRankData = async () => {
  try {
    // 并行加载所有排行数据
    const [todayServerResult, yesterdayServerResult, todayUserResult, yesterdayUserResult] = await Promise.all([
      adminApiClient.getServerTodayRank(),
      adminApiClient.getServerLastRank(),
      adminApiClient.getUserTodayRank(),
      adminApiClient.getUserLastRank()
    ])

    console.log('排行数据加载完成:', {
      todayServer: todayServerResult,
      yesterdayServer: yesterdayServerResult,
      todayUser: todayUserResult,
      yesterdayUser: yesterdayUserResult
    })

    // 更新排行数据
    if (todayServerResult && todayServerResult.data) {
      console.log('今日节点排行数据样本:', todayServerResult.data[0])
      todayServerRank.value = todayServerResult.data
    }
    if (yesterdayServerResult && yesterdayServerResult.data) {
      yesterdayServerRank.value = yesterdayServerResult.data
    }
    if (todayUserResult && todayUserResult.data) {
      todayUserRank.value = todayUserResult.data
    }
    if (yesterdayUserResult && yesterdayUserResult.data) {
      yesterdayUserRank.value = yesterdayUserResult.data
    }
  } catch (error) {
    console.error('加载排行数据失败:', error)
    // 保持默认值
  }
}


// 加载订阅配置
const loadSubscribeConfig = async () => {
  try {
    const result = await adminApiClient.getConfig('subscribe')
    console.log('订阅配置响应:', result)
    if (result.data && result.data.subscribe) {
      subscribeConfig.value.expire_minutes = result.data.subscribe.subscribe_expire_minutes || 0
      console.log('设置订阅过期时间:', subscribeConfig.value.expire_minutes)
    }
  } catch (error) {
    console.error('加载订阅配置失败:', error)
    message.error('加载订阅配置失败')
  }
}

// 更新订阅配置
const updateSubscribeConfig = async (value: number | null) => {
  if (value === null) return
  try {
    // 先获取完整配置
    const configResult = await adminApiClient.getConfig()
    console.log('获取到的完整配置:', configResult)

    // 构建更新数据
    const updateData = {
      subscribe_expire_minutes: value
    }

    console.log('准备保存的配置:', updateData)
    const result = await adminApiClient.saveConfig(updateData)
    console.log('保存配置结果:', result)

    // 显示成功提示
    if (value === 0) {
      message.success('订阅链接已设置为永久有效，配置已生效')
    } else {
      message.success(`订阅链接有效期已设置为 ${value} 分钟，配置已生效`)
    }

    console.log('订阅配置已更新:', value)
  } catch (error) {
    console.error('更新订阅配置失败:', error)
    message.error('保存配置失败，请重试')
    // 恢复原值
    loadSubscribeConfig()
  }
}

// 工单提醒相关方法
const goToTickets = () => {
  // 跳转到工单管理页面
  router.push('/admin/tickets')
}

const dismissTicketAlert = () => {
  showTicketAlert.value = false
  // 添加本地存储，避免重复提醒（24小时内）
  localStorage.setItem('ticket_alert_dismissed', Date.now().toString())
}

// 检查是否需要显示工单提醒
const checkTicketAlert = () => {
  // 检查是否有待处理工单
  if (stats.value.ticket_pending_total <= 0) {
    return
  }

  // 检查是否在24小时内已经关闭过提醒
  const lastDismissed = localStorage.getItem('ticket_alert_dismissed')
  const shouldShowAlert = !lastDismissed || (Date.now() - parseInt(lastDismissed)) > 24 * 60 * 60 * 1000

  // 显示条件：有待处理工单 && 24小时内未关闭过
  if (shouldShowAlert) {
    showTicketAlert.value = true
  }
}

// 刷新统计数据
const refreshStats = async () => {
  loading.value = true
  await Promise.all([loadStats(), loadCheckinData(), loadRankData(), loadSubscribeConfig()])
  loading.value = false

  // 数据加载完成后检查工单提醒
  checkTicketAlert()
}

// 显示今日注册用户
const showTodayRegisteredUsers = async () => {
  if (stats.value.day_register_total === 0) {
    message.info('今日暂无新用户注册')
    return
  }

  showTodayUsersModal.value = true
  todayUsersLoading.value = true

  try {
    const result = await adminApiClient.getTodayRegisteredUsers()
    todayUsers.value = result.data
    console.log('今日注册用户:', result.data)
  } catch (error: any) {
    console.error('获取今日注册用户失败:', error)
    // 如果API调用失败，显示简化信息
    todayUsers.value = []
    message.warning('无法获取详细用户列表，但今日确实有 ' + stats.value.day_register_total + ' 位新用户注册')
  } finally {
    todayUsersLoading.value = false
  }
}

// 格式化注册时间
const formatRegistrationTime = (timestamp: number): string => {
  const date = new Date(timestamp * 1000)
  const now = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())

  if (date >= today) {
    // 今日注册，显示具体时间
    return date.toLocaleTimeString('zh-CN', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    })
  } else {
    // 其他日期，显示完整日期时间
    return date.toLocaleString('zh-CN')
  }
}

// 初始化数据
onMounted(async () => {
  await refreshStats()
})
</script>

<style scoped>
.admin-dashboard {
  max-width: 1200px;
  margin: 0 auto;
}

.page-header {
  margin-bottom: 32px;
}

.page-title {
  font-size: 28px;
  font-weight: 700;
  color: #1a1a1a;
  margin: 0 0 8px 0;
}

.page-subtitle {
  font-size: 16px;
  color: #666;
  margin: 0;
}

/* 工单未处理提醒样式 */
.ticket-alert {
  background: linear-gradient(135deg, #f59e0b 0%, #f97316 100%);
  border-radius: 12px;
  padding: 16px 20px;
  margin-bottom: 20px;
  box-shadow: 0 4px 16px rgba(245, 158, 11, 0.3);
  border: 1px solid rgba(255, 255, 255, 0.2);
}

.ticket-alert .alert-content {
  display: flex;
  align-items: center;
  gap: 16px;
}

.ticket-alert .alert-icon {
  color: white;
  flex-shrink: 0;
}

.ticket-alert .alert-info {
  flex: 1;
  color: white;
}

.ticket-alert .alert-title {
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 4px;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.2);
}

.ticket-alert .alert-details {
  font-size: 14px;
  opacity: 0.95;
}

.ticket-alert .ticket-hint {
  font-style: italic;
}

.ticket-alert .alert-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}

.ticket-alert .alert-btn {
  padding: 8px 16px;
  border-radius: 6px;
  border: none;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
}

.ticket-alert .alert-btn.primary {
  background: rgba(255, 255, 255, 0.9);
  color: #f59e0b;
}

.ticket-alert .alert-btn.primary:hover {
  background: white;
  transform: translateY(-1px);
}

.ticket-alert .alert-btn.secondary {
  background: rgba(255, 255, 255, 0.2);
  color: white;
  border: 1px solid rgba(255, 255, 255, 0.3);
}

.ticket-alert .alert-btn.secondary:hover {
  background: rgba(255, 255, 255, 0.3);
}

/* 统计卡片 */
.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 24px;
  margin-bottom: 40px;
}

.stat-card.clickable {
  cursor: pointer;
  transition: all 0.2s ease;
}

.stat-card.clickable:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.1);
}

.stat-card {
  background: white;
  border-radius: 16px;
  padding: 24px;
  display: flex;
  align-items: center;
  gap: 16px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
  border: 1px solid #f0f0f0;
  transition: all 0.3s ease;
}

.stat-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.1);
}

.stat-icon {
  width: 56px;
  height: 56px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
}

.stat-icon.user {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.stat-icon.income {
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
}

.stat-icon.online {
  background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
}

.stat-icon.commission {
  background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);
}

.stat-icon.day-register {
  background: linear-gradient(135deg, #fa709a 0%, #fee140 100%);
}

.stat-icon.config {
  background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);
}

.stat-value {
  font-size: 24px;
  font-weight: 700;
  color: #1a1a1a;
  margin-bottom: 4px;
}

.stat-label {
  font-size: 14px;
  color: #666;
}

.stat-hint {
  font-size: 12px;
  color: #999;
  margin-top: 4px;
  opacity: 0;
  transition: opacity 0.2s ease;
}

.stat-card.clickable:hover .stat-hint {
  opacity: 1;
}

/* 快速操作 */
.quick-actions {
  margin-bottom: 40px;
}

.section-title {
  font-size: 20px;
  font-weight: 600;
  color: #1a1a1a;
  margin: 0 0 20px 0;
}

.actions-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 20px;
}

.action-card {
  background: white;
  border-radius: 12px;
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 16px;
  text-decoration: none;
  color: inherit;
  border: 1px solid #f0f0f0;
  transition: all 0.3s ease;
  cursor: pointer;
}

.action-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.1);
  border-color: #667eea;
}

.action-icon {
  width: 48px;
  height: 48px;
  border-radius: 10px;
  background: linear-gradient(135deg, rgba(102, 126, 234, 0.1) 0%, rgba(118, 75, 162, 0.1) 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  color: #667eea;
}

.action-content h3 {
  font-size: 16px;
  font-weight: 600;
  color: #1a1a1a;
  margin: 0 0 4px 0;
}

.action-content p {
  font-size: 14px;
  color: #666;
  margin: 0;
}

/* 最近活动 */
.recent-activity {
  background: white;
  border-radius: 16px;
  padding: 24px;
  border: 1px solid #f0f0f0;
}

.activity-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.activity-subtitle {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 14px;
  color: #666;
}

.activity-count {
  background: #f0f0f0;
  padding: 4px 8px;
  border-radius: 12px;
  font-size: 12px;
  color: #333;
}

.activity-list {
  margin-top: 16px;
}

.activity-container {
  position: relative;
}

.activity-scroll {
  max-height: 400px;
  overflow: hidden;
  transition: max-height 0.3s ease;
}

.activity-scroll.expanded {
  max-height: none;
  overflow: visible;
}

.activity-controls {
  margin-top: 16px;
  text-align: center;
  padding-top: 16px;
  border-top: 1px solid #f0f0f0;
}

.expand-button {
  color: #667eea !important;
  font-size: 14px;
  transition: all 0.3s ease;
}

.expand-button:hover {
  color: #5a67d8 !important;
  transform: translateY(-1px);
}

.loading-state,
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px;
  color: #666;
}

.empty-state svg {
  margin-bottom: 16px;
  opacity: 0.5;
}

.activity-item {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 16px 0;
  border-bottom: 1px solid #f0f0f0;
}

.activity-item:last-child {
  border-bottom: none;
}

.activity-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  flex-shrink: 0;
}

.activity-text {
  font-size: 14px;
  color: #1a1a1a;
  margin-bottom: 4px;
}

.activity-meta {
  font-size: 12px;
  color: #666;
}

/* 排行榜样式 */
.ranking-section {
  margin-top: 32px;
}

.ranking-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 24px;
}

.ranking-card {
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  overflow: hidden;
}

.ranking-header {
  padding: 20px 24px;
  background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
  border-bottom: 1px solid #f0f0f0;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.ranking-header h3 {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: #1a1a1a;
}

.ranking-subtitle {
  font-size: 12px;
  background: #667eea;
  color: white;
  padding: 4px 8px;
  border-radius: 4px;
  font-weight: 500;
}

.ranking-table {
  height: 400px;
  display: flex;
  flex-direction: column;
}

.ranking-table-header {
  display: grid;
  grid-template-columns: 60px 1fr 120px;
  gap: 16px;
  padding: 16px 24px;
  background: #f8f9fa;
  font-weight: 600;
  font-size: 14px;
  color: #333;
  border-bottom: 1px solid #f0f0f0;
}

.ranking-table-body {
  flex: 1;
  overflow-y: auto;
}

.ranking-row {
  display: grid;
  grid-template-columns: 60px 1fr 120px;
  gap: 16px;
  padding: 12px 24px;
  border-bottom: 1px solid #f8f8f8;
  transition: background 0.2s ease;
}

.ranking-row:hover {
  background: #f8f9fa;
}

.rank-col {
  display: flex;
  align-items: center;
  justify-content: center;
}

.name-col {
  display: flex;
  align-items: center;
  font-size: 14px;
  color: #333;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.traffic-col {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  font-size: 14px;
  font-weight: 600;
  color: #667eea;
}

.rank-badge {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: 600;
  color: white;
}

.rank-first {
  background: linear-gradient(135deg, #ffd700 0%, #ffed4e 100%);
  color: #333;
  box-shadow: 0 2px 4px rgba(255, 215, 0, 0.3);
}

.rank-second {
  background: linear-gradient(135deg, #c0c0c0 0%, #e5e5e5 100%);
  color: #333;
  box-shadow: 0 2px 4px rgba(192, 192, 192, 0.3);
}

.rank-third {
  background: linear-gradient(135deg, #cd7f32 0%, #daa520 100%);
  color: white;
  box-shadow: 0 2px 4px rgba(205, 127, 50, 0.3);
}

.rank-normal {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  box-shadow: 0 2px 4px rgba(102, 126, 234, 0.3);
}

.no-data {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 200px;
  color: #999;
  font-size: 14px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .stats-grid {
    grid-template-columns: 1fr;
    gap: 16px;
  }

  .actions-grid {
    grid-template-columns: 1fr;
    gap: 16px;
  }

  .stat-card,
  .action-card {
    padding: 16px;
  }

  .ranking-grid {
    grid-template-columns: 1fr;
    gap: 16px;
  }

  .ranking-table-header,
  .ranking-row {
    grid-template-columns: 50px 1fr 100px;
    gap: 12px;
    padding: 12px 16px;
  }

  .ranking-header {
    padding: 16px;
  }

  .rank-badge {
    width: 24px;
    height: 24px;
    font-size: 11px;
  }
}

/* 订阅配置卡片 */
.subscribe-config-card {
  cursor: default;
}

.subscribe-config-card:hover {
  transform: none;
}

.subscribe-config {
  margin-top: 8px;
}

.config-row {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 4px;
}

.config-label {
  font-size: 13px;
  color: #666;
  white-space: nowrap;
}

.config-unit {
  font-size: 13px;
  color: #666;
}

.config-hint {
  font-size: 12px;
  color: #999;
  margin-top: 4px;
}

/* 今日注册用户弹窗样式 */
.today-users-modal {
  max-height: 600px;
  overflow-y: auto;
}

.loading-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 40px 20px;
  color: #666;
}

.loading-container p {
  margin-top: 16px;
  font-size: 14px;
}

.empty-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 40px 20px;
  color: #999;
}

.empty-icon {
  margin-bottom: 16px;
  opacity: 0.5;
}

.empty-container p {
  font-size: 14px;
}

.users-header {
  padding: 16px 0;
  border-bottom: 1px solid #f0f0f0;
  margin-bottom: 16px;
}

.total-count {
  font-size: 14px;
  color: #666;
  font-weight: 500;
}

.users-table {
  width: 100%;
}

.table-header {
  display: grid;
  grid-template-columns: 2fr 1fr 1fr 1fr;
  gap: 16px;
  padding: 12px 0;
  border-bottom: 2px solid #f0f0f0;
  font-weight: 600;
  color: #333;
  font-size: 14px;
}

.table-body {
  max-height: 400px;
  overflow-y: auto;
}

.table-row {
  display: grid;
  grid-template-columns: 2fr 1fr 1fr 1fr;
  gap: 16px;
  padding: 16px 0;
  border-bottom: 1px solid #f8f8f8;
  transition: background-color 0.2s ease;
}

.table-row:hover {
  background-color: #fafafa;
}

.col-email .user-email {
  font-weight: 500;
  color: #333;
  font-size: 14px;
  margin-bottom: 4px;
}

.col-email .user-id {
  font-size: 12px;
  color: #999;
}

.col-time {
  font-size: 13px;
  color: #666;
  font-family: 'Monaco', 'Menlo', monospace;
}

.col-plan .plan-name {
  background: #e6f7ff;
  color: #1890ff;
  padding: 2px 8px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;
}

.col-plan .no-plan {
  color: #999;
  font-size: 12px;
}
</style>
