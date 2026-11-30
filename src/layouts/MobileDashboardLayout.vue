<template>
  <div class="mobile-dashboard">
    <!-- 顶部状态栏 -->
    <div class="mobile-header">
      <div class="header-content">
        <!-- 用户头像和信息 -->
        <div class="user-section" @click="showUserPanel = !showUserPanel">
          <div class="user-avatar">
            <img :src="userAvatar" alt="用户头像" />
            <div class="online-indicator"></div>
          </div>
          <div class="user-info">
            <div class="user-name">{{ authStore.user?.email || 'User' }}</div>
            <div class="user-balance">{{ tString('dashboard.walletCard.accountBalance') }}: ¥{{ formatMoney(authStore.user?.balance) }}</div>
          </div>
        </div>

        <!-- 头部操作区域 -->
        <div class="header-actions">
          <!-- 语言与深浅色主题切换 -->
          <LanguageToggle theme="mint" size="icon" type="dropdown" />
          <ThemeToggle variant="glass" />
          <!-- 签到按钮 - 仅在用户有有效套餐时显示 -->
          <div v-if="authStore.hasValidPlan" class="mobile-checkin-wrapper">
            <CheckinButton />
          </div>
        </div>
      </div>
    </div>

    <!-- 主内容区域 -->
    <div class="mobile-content">
      <router-view />
    </div>

    <!-- 底部导航栏 -->
    <div class="mobile-bottom-nav" :class="{ 'expanded': showMoreMenu }">
      <div class="nav-background"></div>
      <div class="nav-content">
        <!-- 主要导航项 -->
        <div class="nav-items-container">
          <!-- 收起状态：只显示前4个，使用一行布局 -->
          <template v-if="!showMoreMenu">
            <div
              v-for="item in mainNavItems"
              :key="item.key"
              class="nav-item nav-item-collapsed"
              :class="{ 'active': activeKey === item.key }"
              @click="handleNavClick(item.key)"
            >
              <div class="nav-icon">
                <n-icon :component="item.icon" :size="24" />
              </div>
              <span class="nav-label">{{ item.label }}</span>
            </div>
          </template>

          <!-- 展开状态：显示所有9个，使用网格布局 -->
          <template v-else>
            <div
              v-for="item in allNavItems"
              :key="item.key"
              v-show="(item.key !== 'Invite' || isInviteEnabled) && (item.key !== 'Tickets' || isTicketEnabled) && (item.key !== 'TrafficDetails' || isTrafficDetailsEnabled)"
              class="nav-item nav-item-expanded"
              :class="{ 'active': activeKey === item.key }"
              @click="handleNavClick(item.key)"
            >
              <div class="nav-icon">
                <n-icon :component="item.icon" :size="24" />
              </div>
              <span class="nav-label">{{ item.label }}</span>
            </div>
          </template>
        </div>

        <!-- 更多/收起按钮 - 固定在右下角 -->
        <div class="more-button" @click="showMoreMenu = !showMoreMenu">
          <div class="nav-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <path v-if="!showMoreMenu" d="M12 5V19M5 12H19" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              <path v-else d="M18 6L6 18M6 6L18 18" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </div>
          <span class="nav-label">{{ showMoreMenu ? '收起' : '更多' }}</span>
        </div>
      </div>
    </div>

    <!-- 用户面板 -->
    <div v-if="showUserPanel" class="user-panel-overlay" @click="showUserPanel = false">
      <div class="user-panel" @click.stop>
        <div class="panel-header">
          <div class="user-avatar-large">
            <img :src="userAvatar" alt="用户头像" />
          </div>
          <div class="user-details">
            <h3>{{ authStore.user?.email }}</h3>
            <p>{{ tString('dashboard.walletCard.accountBalance') }}: ¥{{ formatMoney(authStore.user?.balance) }}</p>
          </div>
        </div>
        <div class="panel-actions">
          <button class="panel-btn" @click="handleUserAction('profile')">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path d="M20 21V19C20 17.9391 19.5786 16.9217 18.8284 16.1716C18.0783 15.4214 17.0609 15 16 15H8C6.93913 15 5.92172 15.4214 5.17157 16.1716C4.42143 16.9217 4 17.9391 4 19V21" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              <circle cx="12" cy="7" r="4" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
            {{ tString('navigation.profile') }}
          </button>
          <button class="panel-btn danger" @click="handleUserAction('logout')">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path d="M9 21H5C4.46957 21 3.96086 20.7893 3.58579 20.4142C3.21071 20.0391 3 19.5304 3 19V5C3 4.46957 3.21071 3.96086 3.58579 3.58579C3.96086 3.21071 4.46957 3 5 3H9" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              <polyline points="16,17 21,12 16,7" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              <line x1="21" y1="12" x2="9" y2="12" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
            {{ tString('navigation.logout') }}
          </button>
        </div>
      </div>
    </div>


  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import {
  HomeOutline,
  StorefrontOutline,
  ServerOutline,
  ReceiptOutline,
  PersonAddOutline,
  ChatbubbleEllipsesOutline,
  StatsChartOutline,
  PersonOutline,
  DocumentTextOutline
} from '@vicons/ionicons5'
import { useAuthStore } from '@/stores/auth'
import { generateAvatar } from '@/utils/avatarGenerator'
import CheckinButton from '@/components/CheckinButton.vue'
import LanguageToggle from '@/components/ui/LanguageToggle.vue'
import ThemeToggle from '@/components/ui/ThemeToggle.vue'
import { useGlobalI18n } from '@/locales'

const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()
const { tString } = useGlobalI18n()

// 状态管理
const showUserPanel = ref(false)
const showMoreMenu = ref(false)

// 当前激活的页面
const activeKey = computed(() => route.name as string)

// 用户头像（使用简洁的首字母头像）
const userAvatar = computed(() => {
  const email = authStore.user?.email || ''
  return generateAvatar(email, 48)
})

// 邀请功能是否启用
const isInviteEnabled = computed(() => {
  return window.V2BOARD_CONFIG?.FEATURES?.INVITE_ENABLED !== false
})

// 工单功能是否启用
const isTicketEnabled = computed(() => {
  return window.V2BOARD_CONFIG?.FEATURES?.TICKET_ENABLED !== false
})

// 流量明细功能是否启用
const isTrafficDetailsEnabled = computed(() => {
  return window.V2BOARD_CONFIG?.FEATURES?.TRAFFIC_DETAILS_ENABLED !== false
})

// 主要导航项（默认显示的前4个，响应多语言与套餐状态）
const mainNavItems = computed(() => [
  { key: 'Dashboard', label: tString('sidebar.menu.dashboard'), icon: HomeOutline },
  { key: 'Plans', label: tString('sidebar.menu.plans'), icon: StorefrontOutline },
  ...(authStore.hasValidPlan ? [{ key: 'Servers', label: tString('sidebar.menu.servers'), icon: ServerOutline }] : []),
  { key: 'Orders', label: tString('sidebar.menu.orders'), icon: ReceiptOutline }
])

// 所有导航项（点击更多时显示全部，响应多语言与功能开关）
const allNavItems = computed(() => [
  { key: 'Dashboard', label: tString('sidebar.menu.dashboard'), icon: HomeOutline },
  { key: 'Plans', label: tString('sidebar.menu.plans'), icon: StorefrontOutline },
  ...(authStore.hasValidPlan ? [{ key: 'Servers', label: tString('sidebar.menu.servers'), icon: ServerOutline }] : []),
  { key: 'Orders', label: tString('sidebar.menu.orders'), icon: ReceiptOutline },
  ...(isInviteEnabled.value ? [{ key: 'Invite', label: tString('sidebar.menu.invite'), icon: PersonAddOutline }] : []),
  ...(isTicketEnabled.value ? [{ key: 'Tickets', label: tString('sidebar.menu.tickets'), icon: ChatbubbleEllipsesOutline }] : []),
  ...(isTrafficDetailsEnabled.value ? [{ key: 'TrafficDetails', label: tString('sidebar.menu.traffic'), icon: StatsChartOutline }] : []),
  { key: 'Profile', label: tString('sidebar.menu.profile'), icon: PersonOutline },
  { key: 'Docs', label: tString('sidebar.menu.documents'), icon: DocumentTextOutline }
])

// 处理导航点击
const handleNavClick = (key: string) => {
  router.push({ name: key })
  showMoreMenu.value = false
}

// 处理用户操作
const handleUserAction = (action: string) => {
  showUserPanel.value = false
  switch (action) {
    case 'profile':
      router.push({ name: 'Profile' })
      break
    case 'logout':
      authStore.logout()
      router.push('/login')
      break
  }
}

// 刷新用户信息函数已移除，不再需要

// 消息功能已删除

// 格式化金额
const formatMoney = (amount?: number) => {
  if (!amount) return '0.00'
  return (amount / 100).toFixed(2)
}
</script>

<style scoped>
/* 移动端主容器 */
.mobile-dashboard {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background:
    radial-gradient(circle at 20% 80%, rgba(120, 119, 198, 0.3) 0%, transparent 50%),
    radial-gradient(circle at 80% 20%, rgba(255, 119, 198, 0.3) 0%, transparent 50%),
    radial-gradient(circle at 40% 40%, rgba(120, 219, 255, 0.2) 0%, transparent 50%),
    linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  position: relative;
  overflow: hidden;
}

/* 静态点阵背景装饰（已移除常驻无限旋转动画以降低GPU占用） */
.mobile-dashboard::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background:
    radial-gradient(circle, rgba(255, 255, 255, 0.1) 1px, transparent 1px);
  background-size: 50px 50px;
  pointer-events: none;
}

/* 顶部状态栏 */
.mobile-header {
  background: rgba(255, 255, 255, 0.16);
  border-bottom: 1px solid rgba(255, 255, 255, 0.2);
  padding: env(safe-area-inset-top, 20px) 20px 16px;
  box-shadow:
    0 8px 32px rgba(0, 0, 0, 0.1),
    inset 0 1px 0 rgba(255, 255, 255, 0.2);
  position: relative;
  z-index: 10;
}

/* 顶部装饰光效 */
.mobile-header::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 1px;
  background: linear-gradient(90deg,
    transparent 0%,
    rgba(255, 255, 255, 0.6) 50%,
    transparent 100%);
}

.header-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

/* 用户区域 */
.user-section {
  display: flex;
  align-items: center;
  gap: 12px;
  cursor: pointer;
  padding: 8px;
  border-radius: 16px;
  transition: all 0.3s ease;
}

.user-section:active {
  background: rgba(255, 255, 255, 0.1);
  transform: scale(0.98);
}

.user-avatar {
  position: relative;
  width: 48px;
  height: 48px;
  border-radius: 24px;
  overflow: hidden;
  border: 3px solid rgba(255, 255, 255, 0.3);
  box-shadow:
    0 8px 24px rgba(0, 0, 0, 0.2),
    0 0 0 1px rgba(255, 255, 255, 0.1),
    inset 0 1px 0 rgba(255, 255, 255, 0.2);
  background: linear-gradient(135deg, rgba(255, 255, 255, 0.1) 0%, rgba(255, 255, 255, 0.05) 100%);
}

.user-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.online-indicator {
  position: absolute;
  bottom: 0;
  right: 0;
  width: 14px;
  height: 14px;
  background: linear-gradient(135deg, #34C759 0%, #30D158 100%);
  border: 2px solid rgba(255, 255, 255, 0.9);
  border-radius: 50%;
  box-shadow: 0 2px 8px rgba(52, 199, 89, 0.4);
}

.user-info {
  flex: 1;
}

.user-name {
  font-size: 17px;
  font-weight: 700;
  color: rgba(255, 255, 255, 0.95);
  margin-bottom: 2px;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
  letter-spacing: -0.02em;
}

.user-balance {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.7);
  font-weight: 600;
  background: linear-gradient(135deg, #FFD700 0%, #FFA500 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

/* 头部操作按钮 */
.header-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.action-btn {
  position: relative;
  width: 44px;
  height: 44px;
  background: rgba(255, 255, 255, 0.18);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 22px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94);
  color: rgba(255, 255, 255, 0.9);
  box-shadow:
    0 4px 16px rgba(0, 0, 0, 0.1),
    inset 0 1px 0 rgba(255, 255, 255, 0.2);
}

.action-btn:active {
  background: rgba(255, 255, 255, 0.25);
  transform: scale(0.95);
  box-shadow:
    0 2px 8px rgba(0, 0, 0, 0.15),
    inset 0 1px 0 rgba(255, 255, 255, 0.3);
}

/* 主内容区域 */
.mobile-content {
  flex: 1;
  overflow-y: auto;
  padding: 16px 16px 100px 16px; /* 为底部导航留出空间，增加内边距 */
  -webkit-overflow-scrolling: touch;
  transition: padding-bottom 0.3s ease;
  background: rgba(255, 255, 255, 0.92);
  border-radius: 20px 20px 0 0;
  margin: 8px 8px 0 8px;
  box-shadow: 0 -4px 20px rgba(0, 0, 0, 0.1);
}

/* 通用移动端页面适配 */
.mobile-content :deep(.orders-page),
.mobile-content :deep(.plans-page),
.mobile-content :deep(.dashboard-page),
.mobile-content :deep(.profile-page),
.mobile-content :deep(.tickets-page),
.mobile-content :deep(.servers-page),
.mobile-content :deep(.invite-page) {
  /* 移除桌面端的边距和内边距 */
  margin: 0 !important;
  padding: 0 !important;
  max-width: none !important;
}



/* 卡片列表适配 */
.mobile-content :deep(.orders-list),
.mobile-content :deep(.plans-grid),
.mobile-content :deep(.tickets-list) {
  display: flex !important;
  flex-direction: column !important;
  gap: 12px !important;
  margin-top: 16px !important;
}

/* 订单卡片适配 */
.mobile-content :deep(.order-card) {
  border-radius: 16px !important;
  padding: 16px !important;
  margin: 0 !important;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08) !important;
  background: white !important;
}

.mobile-content :deep(.order-header) {
  margin-bottom: 12px !important;
}

.mobile-content :deep(.order-details) {
  font-size: 14px !important;
}

.mobile-content :deep(.detail-row) {
  padding: 8px 0 !important;
  border-bottom: 1px solid rgba(0, 0, 0, 0.05) !important;
}

.mobile-content :deep(.detail-row:last-child) {
  border-bottom: none !important;
}

/* 套餐卡片适配 */
.mobile-content :deep(.plan-card) {
  border-radius: 16px !important;
  padding: 20px !important;
  margin: 0 !important;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1) !important;
}

/* 按钮适配 */
.mobile-content :deep(.action-btn),
.mobile-content :deep(.plan-btn),
.mobile-content :deep(.order-btn) {
  min-height: 44px !important;
  border-radius: 12px !important;
  font-size: 16px !important;
  font-weight: 600 !important;
  padding: 12px 20px !important;
}

/* 表格适配 - 隐藏或简化 */
.mobile-content :deep(.n-data-table),
.mobile-content :deep(.data-table) {
  display: none !important;
}

/* 空状态适配 */
.mobile-content :deep(.empty-state) {
  padding: 40px 20px !important;
  text-align: center !important;
}

.mobile-content :deep(.empty-icon) {
  margin-bottom: 16px !important;
}

/* 加载状态适配 */
.mobile-content :deep(.loading-state) {
  padding: 40px 20px !important;
  text-align: center !important;
}

/* 状态徽章适配 */
.mobile-content :deep(.status-badge) {
  padding: 4px 12px !important;
  border-radius: 12px !important;
  font-size: 12px !important;
  font-weight: 600 !important;
}

/* 输入框适配 */
.mobile-content :deep(.n-input),
.mobile-content :deep(.n-select),
.mobile-content :deep(.n-button) {
  min-height: 44px !important;
  border-radius: 12px !important;
}

/* 模态框按钮适配 */
.mobile-content :deep(.modal-actions) {
  flex-direction: column !important;
  gap: 12px !important;
}

.mobile-content :deep(.modal-btn) {
  width: 100% !important;
  min-height: 48px !important;
  border-radius: 12px !important;
  font-size: 16px !important;
}

/* 节点列表页面适配 */
.mobile-content :deep(.servers-container) {
  padding: 16px !important;
}

.mobile-content :deep(.futuristic-grid) {
  grid-template-columns: 1fr !important;
  gap: 16px !important;
  margin-top: 16px !important;
}

.mobile-content :deep(.node-card) {
  min-height: auto !important;
  border-radius: 16px !important;
  margin: 0 !important;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1) !important;
}

.mobile-content :deep(.card-content) {
  padding: 16px !important;
}

.mobile-content :deep(.card-header) {
  margin-bottom: 12px !important;
}

.mobile-content :deep(.country-info) {
  display: flex !important;
  align-items: center !important;
  gap: 12px !important;
}

.mobile-content :deep(.country-flag) {
  width: 32px !important;
  height: 24px !important;
  flex-shrink: 0 !important;
}

.mobile-content :deep(.country-details) {
  flex: 1 !important;
}

.mobile-content :deep(.country-name) {
  font-size: 16px !important;
  font-weight: 600 !important;
  display: block !important;
}

.mobile-content :deep(.region-name) {
  font-size: 12px !important;
  opacity: 0.7 !important;
  display: block !important;
}

.mobile-content :deep(.status-indicator) {
  display: flex !important;
  align-items: center !important;
  gap: 8px !important;
}

.mobile-content :deep(.status-text) {
  font-size: 12px !important;
  font-weight: 600 !important;
}

.mobile-content :deep(.node-title) {
  font-size: 18px !important;
  font-weight: 700 !important;
  margin: 0 0 8px 0 !important;
  line-height: 1.3 !important;
}

.mobile-content :deep(.node-info-compact) {
  display: flex !important;
  flex-direction: column !important;
  gap: 4px !important;
  margin-bottom: 12px !important;
}

.mobile-content :deep(.node-address) {
  font-size: 13px !important;
  font-family: monospace !important;
  color: var(--mobile-text-secondary) !important;
}

.mobile-content :deep(.node-type) {
  font-size: 12px !important;
  padding: 4px 8px !important;
  border-radius: 8px !important;
  font-weight: 600 !important;
  align-self: flex-start !important;
}

.mobile-content :deep(.node-rate) {
  font-size: 12px !important;
  font-weight: 600 !important;
  color: var(--mobile-primary) !important;
}

.mobile-content :deep(.streaming-unlocks-featured) {
  margin: 12px 0 !important;
}

.mobile-content :deep(.unlock-services) {
  display: flex !important;
  flex-wrap: wrap !important;
  gap: 8px !important;
}

.mobile-content :deep(.service-icon-featured) {
  width: 24px !important;
  height: 24px !important;
  border-radius: 6px !important;
  background-size: contain !important;
  background-repeat: no-repeat !important;
  background-position: center !important;
}

.mobile-content :deep(.service-more-featured) {
  font-size: 11px !important;
  padding: 4px 6px !important;
  background: rgba(0, 0, 0, 0.1) !important;
  border-radius: 6px !important;
  color: var(--mobile-text-secondary) !important;
}

.mobile-content :deep(.tag-cloud-compact) {
  display: flex !important;
  flex-wrap: wrap !important;
  gap: 6px !important;
  margin-top: 12px !important;
}

.mobile-content :deep(.compact-tag) {
  font-size: 11px !important;
  padding: 4px 8px !important;
  background: rgba(0, 0, 0, 0.05) !important;
  border-radius: 8px !important;
  color: var(--mobile-text-secondary) !important;
}

.mobile-content :deep(.tag-more-compact),
.mobile-content :deep(.tag-collapse-compact) {
  font-size: 11px !important;
  padding: 4px 8px !important;
  background: var(--mobile-primary) !important;
  color: white !important;
  border-radius: 8px !important;
  cursor: pointer !important;
}

/* 加载和错误状态适配 */
.mobile-content :deep(.loading-container),
.mobile-content :deep(.error-container),
.mobile-content :deep(.empty-container) {
  padding: 40px 20px !important;
  text-align: center !important;
}

/* 展开状态时增加底部间距 */
.mobile-dashboard:has(.mobile-bottom-nav.expanded) .mobile-content {
  padding-bottom: 176px; /* 160px + 16px内边距 */
}

/* 底部导航栏 */
.mobile-bottom-nav {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  z-index: 100;
  padding-bottom: env(safe-area-inset-bottom, 0px);
  transition: all 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94);
}

.nav-background {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(70, 81, 91, 0.95);
  box-shadow:
    0 -4px 16px rgba(0, 0, 0, 0.2),
    inset 0 1px 0 rgba(255, 255, 255, 0.05);
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  transition: all 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94);
}

.nav-content {
  position: relative;
  display: flex;
  padding: 12px 8px 16px;
  align-items: flex-start;
}

/* 导航项容器 */
.nav-items-container {
  flex: 1;
  display: flex;
  flex-wrap: wrap;
  justify-content: space-around;
  align-items: center;
  gap: 4px;
  margin-right: 80px; /* 为更多按钮留出空间 */
  transition: all 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94);
}

/* 展开状态 */
.mobile-bottom-nav.expanded .nav-items-container {
  margin-right: 0; /* 展开时不需要为更多按钮留空间 */
  padding-bottom: 60px; /* 为收起按钮留出空间 */
  justify-content: flex-start; /* 改为左对齐，适合3列布局 */
  gap: 8px; /* 增加间距，适合3列布局 */
}

/* 更多按钮固定位置 */
.more-button {
  position: absolute;
  bottom: 16px;
  right: 8px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  cursor: pointer;
  padding: 8px 6px;
  transition: all 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94);
  min-width: 60px;
  max-width: 80px;
}

/* 展开状态时，更多按钮移到底部中央 */
.mobile-bottom-nav.expanded .more-button {
  position: absolute;
  bottom: 8px;
  left: 50%;
  right: auto;
  transform: translateX(-50%);
}

.nav-item {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  cursor: pointer;
  padding: 8px 6px;
  transition: all 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94);
  min-width: 60px;
  max-width: 80px;
}

.nav-item:active,
.more-button:active {
  transform: scale(0.95);
}

/* 收起状态：一行4个项目 */
.nav-item-collapsed {
  flex: 1;
  max-width: none;
  margin-bottom: 0;
}

/* 展开状态：3列网格布局 */
.nav-item-expanded {
  flex: 0 0 calc(33.333% - 6px);
  max-width: calc(33.333% - 6px);
  margin-bottom: 12px;
}

/* 通用导航项样式已在上面定义 */

/* 清理重复CSS */

/* 更多按钮的旋转动画 */
.more-button .nav-icon {
  transition: transform 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94);
}

.mobile-bottom-nav.expanded .more-button .nav-icon {
  transform: rotate(180deg);
}

.nav-icon {
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: rgba(255, 255, 255, 0.8);
  transition: all 0.2s ease;
}

.nav-item.active .nav-icon {
  color: #00C851;
}

.nav-label {
  font-size: 10px;
  font-weight: 500;
  color: rgba(255, 255, 255, 0.8);
  transition: all 0.2s ease;
  text-align: center;
  line-height: 1.2;
}

.nav-item.active .nav-label {
  color: #00C851;
  font-weight: 600;
}



/* 用户面板 */
.user-panel-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  backdrop-filter: blur(4px);
  z-index: 200;
  display: flex;
  align-items: flex-start;
  justify-content: center;
  padding-top: 100px;
}

.user-panel {
  background: rgba(255, 255, 255, 0.97);
  backdrop-filter: blur(12px);
  border-radius: 28px;
  margin: 0 20px;
  max-width: 340px;
  width: 100%;
  box-shadow:
    0 24px 48px rgba(0, 0, 0, 0.3),
    0 0 0 1px rgba(255, 255, 255, 0.3),
    inset 0 1px 0 rgba(255, 255, 255, 0.8);
  overflow: hidden;
  animation: slideUp 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94);
  border: 1px solid rgba(255, 255, 255, 0.4);
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.panel-header {
  padding: 32px 24px 24px;
  text-align: center;
  border-bottom: 1px solid rgba(0, 0, 0, 0.1);
  position: relative;
  background: rgba(248, 250, 252, 0.8);
}

/* 头部装饰背景 */
.panel-header::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 100px;
  background: linear-gradient(135deg,
    rgba(99, 102, 241, 0.1) 0%,
    rgba(139, 92, 246, 0.1) 100%);
  border-radius: 28px 28px 0 0;
}

.user-avatar-large {
  width: 88px;
  height: 88px;
  border-radius: 44px;
  overflow: hidden;
  margin: 0 auto 20px;
  border: 4px solid rgba(255, 255, 255, 0.3);
  box-shadow:
    0 12px 32px rgba(0, 0, 0, 0.2),
    0 0 0 1px rgba(255, 255, 255, 0.1),
    inset 0 1px 0 rgba(255, 255, 255, 0.2);
  position: relative;
  z-index: 1;
  background: linear-gradient(135deg, rgba(255, 255, 255, 0.1) 0%, rgba(255, 255, 255, 0.05) 100%);
}

.user-avatar-large img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.user-details h3 {
  font-size: 20px;
  font-weight: 700;
  color: #1e293b;
  margin: 0 0 8px 0;
  text-shadow: none;
  letter-spacing: -0.02em;
  position: relative;
  z-index: 1;
}

.user-details p {
  font-size: 16px;
  color: #64748b;
  margin: 0;
  font-weight: 600;
  position: relative;
  z-index: 1;
}

.panel-actions {
  padding: 16px;
  background: rgba(255, 255, 255, 0.9);
}

.panel-btn {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px;
  background: none;
  border: none;
  border-radius: 16px;
  cursor: pointer;
  transition: all 0.3s ease;
  font-size: 16px;
  color: #1d1d1f;
  margin-bottom: 8px;
}

.panel-btn:last-child {
  margin-bottom: 0;
}

.panel-btn:active {
  background: rgba(0, 0, 0, 0.08);
  transform: scale(0.98);
}

.panel-btn:hover {
  background: rgba(0, 0, 0, 0.03);
}

.panel-btn.danger {
  color: #FF3B30;
}

.panel-btn.danger:active {
  background: rgba(255, 59, 48, 0.15);
}

.panel-btn.danger:hover {
  background: rgba(255, 59, 48, 0.08);
}



/* 响应式优化 */
@media (max-width: 375px) {
  .mobile-header {
    padding-left: 16px;
    padding-right: 16px;
  }

  .nav-content {
    padding-left: 16px;
    padding-right: 16px;
  }

  .floating-action-btn {
    right: 16px;
    bottom: 110px;
  }
}

/* 高度优化 */
@media (max-height: 667px) {
  .floating-action-btn {
    bottom: 100px;
  }

  .user-panel-overlay {
    padding-top: 60px;
  }
}

/* 邀请页面移动端优化 */
.mobile-content :deep(.invite-page) {
  padding: 16px !important;
  gap: 16px !important;
}

.mobile-content :deep(.overview-card) {
  padding: 20px !important;
  border-radius: 16px !important;
}

.mobile-content :deep(.card-header) {
  flex-direction: column !important;
  align-items: flex-start !important;
  gap: 12px !important;
  margin-bottom: 20px !important;
}

.mobile-content :deep(.header-icon) {
  width: 40px !important;
  height: 40px !important;
}

.mobile-content :deep(.header-content h2) {
  font-size: 20px !important;
}

.mobile-content :deep(.stats-grid) {
  grid-template-columns: repeat(2, 1fr) !important;
  gap: 12px !important;
}

.mobile-content :deep(.stat-item) {
  padding: 16px !important;
}

.mobile-content :deep(.stat-value) {
  font-size: 20px !important;
}

.mobile-content :deep(.tools-card),
.mobile-content :deep(.records-card) {
  padding: 16px !important;
  border-radius: 16px !important;
}

.mobile-content :deep(.section-header) {
  flex-direction: column !important;
  align-items: flex-start !important;
  gap: 12px !important;
}

.mobile-content :deep(.link-display) {
  flex-direction: column !important;
  gap: 8px !important;
}

.mobile-content :deep(.link-actions) {
  justify-content: center !important;
  flex-wrap: wrap !important;
}

.mobile-content :deep(.code-item),
.mobile-content :deep(.record-item) {
  flex-direction: column !important;
  align-items: flex-start !important;
  gap: 12px !important;
  padding: 12px !important;
}

.mobile-content :deep(.record-info) {
  width: 100% !important;
  flex-direction: column !important;
  align-items: flex-start !important;
  gap: 8px !important;
}

.mobile-content :deep(.record-commission) {
  margin-left: 0 !important;
  text-align: left !important;
}

/* 移动端签到按钮优化样式 */
.mobile-checkin-wrapper {
  display: flex;
  align-items: center;
  justify-content: center;
}

.mobile-checkin-wrapper :deep(.checkin-container) {
  position: relative;
}

.mobile-checkin-wrapper :deep(.checkin-btn) {
  /* 适配蓝紫色背景的签到按钮设计 */
  min-width: 56px !important;
  height: 30px !important;
  padding: 6px 12px !important;
  border-radius: 15px !important;
  font-size: 11px !important;
  font-weight: 500 !important;

  /* 白色毛玻璃设计，与蓝紫色背景形成对比 */
  background: rgba(255, 255, 255, 0.94) !important;
  border: 1px solid rgba(255, 255, 255, 0.3) !important;
  color: #10b981 !important;

  /* 柔和阴影 */
  box-shadow:
    0 2px 8px rgba(0, 0, 0, 0.1),
    inset 0 1px 0 rgba(255, 255, 255, 0.5) !important;

  /* 平滑过渡 */
  transition: all 0.2s ease !important;
}

.mobile-checkin-wrapper :deep(.checkin-btn:active) {
  transform: scale(0.95) !important;
  background: rgba(255, 255, 255, 0.8) !important;
}

.mobile-checkin-wrapper :deep(.checkin-btn.checked) {
  background: rgba(255, 255, 255, 0.7) !important;
  color: #6b7280 !important;
  border: 1px solid rgba(255, 255, 255, 0.2) !important;
}

/* 移动端签到提示框位置优化 */
.mobile-checkin-wrapper :deep(.checkin-tooltip) {
  /* 简单的右对齐定位，避免超出屏幕 */
  position: absolute !important;
  top: calc(100% + 8px) !important;
  left: auto !important;
  right: 0 !important;
  transform: none !important;
  width: 280px !important;
  max-width: calc(100vw - 20px) !important;
  z-index: 1000 !important;

  /* 移动端优化样式 */
  background: rgba(255, 255, 255, 0.96) !important;
  border: 1px solid rgba(255, 255, 255, 0.3) !important;
  border-radius: 12px !important;
  padding: 12px !important;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15) !important;
}



/* 移动端提示框内容优化 */
.mobile-checkin-wrapper :deep(.tooltip-header) {
  margin-bottom: 12px !important;
  padding-bottom: 8px !important;
  border-bottom: 1px solid rgba(0, 0, 0, 0.1) !important;
}

.mobile-checkin-wrapper :deep(.tooltip-title) {
  font-size: 14px !important;
  font-weight: 600 !important;
  color: #1f2937 !important;
}

.mobile-checkin-wrapper :deep(.tooltip-item) {
  padding: 6px 0 !important;
  font-size: 13px !important;
}

.mobile-checkin-wrapper :deep(.tooltip-label) {
  color: #6b7280 !important;
  font-size: 12px !important;
}

.mobile-checkin-wrapper :deep(.tooltip-value) {
  color: #374151 !important;
  font-size: 12px !important;
  font-weight: 500 !important;
}


</style>
