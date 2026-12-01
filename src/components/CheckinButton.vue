<template>
  <div class="checkin-container" @mouseenter="showTooltip = true" @mouseleave="showTooltip = false">
    <button
      class="header-btn checkin-btn"
      :class="{ 'checked': checkinStatus?.today_checked }"
      :aria-label="buttonText"
      @click="handleCheckin"
      :disabled="loading || checkinLoading || checkinStatus?.today_checked"
    >
      <div class="checkin-btn-content">
        <!-- 加载状态 -->
        <n-spin v-if="loading || checkinLoading" size="small" />

        <!-- 签到图标 -->
        <svg v-else width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="checkin-icon">
          <path d="M9 12l2 2 4-4"/>
          <circle cx="12" cy="12" r="10"/>
        </svg>
      </div>
    </button>

    <!-- 自定义提示框 -->
    <div v-if="showTooltip" class="checkin-tooltip">
      <div v-if="loading" class="tooltip-loading">
        <div class="tooltip-header">
          <span class="tooltip-icon">⏳</span>
          <span class="tooltip-title">{{ tString('app.checkin.loading') }}</span>
        </div>
      </div>

      <div v-else-if="checkinStatus?.today_checked" class="tooltip-success">
        <div class="tooltip-header">
          <span class="tooltip-icon">✅</span>
          <span class="tooltip-title">{{ tString('app.checkin.checkedInToday') }}</span>
        </div>
        <div class="tooltip-content">
          <div class="tooltip-item">
            <span class="tooltip-label">{{ tString('app.checkin.consecutiveDays') }}</span>
            <span class="tooltip-value">{{ checkinStatus.consecutive_days }} {{ tString('app.common.daysUnit') }}</span>
          </div>
          <div class="tooltip-item">
            <span class="tooltip-label">{{ tString('app.checkin.totalCheckins') }}</span>
            <span class="tooltip-value">{{ checkinStatus.total_days }} {{ tString('app.common.daysUnit') }}</span>
          </div>
          <div class="tooltip-item">
            <span class="tooltip-label">{{ tString('app.checkin.totalEarned') }}</span>
            <span class="tooltip-value highlight">{{ formatTraffic(checkinStatus.total_traffic || 0) }}</span>
          </div>
        </div>
      </div>

      <div v-else class="tooltip-info">
        <div class="tooltip-header">
          <span class="tooltip-icon">🎁</span>
          <span class="tooltip-title">{{ tString('app.checkin.dailyRewardTitle') }}</span>
        </div>
        <div class="tooltip-content">
          <div class="tooltip-item">
            <span class="tooltip-label">{{ tString('app.checkin.rewardMode') }}</span>
            <span class="tooltip-value">{{ checkinConfig?.reward_mode === 'random' ? tString('app.checkin.randomReward') : tString('app.checkin.fixedReward') }}</span>
          </div>
          <div class="tooltip-item">
            <span class="tooltip-label">{{ tString('app.checkin.trafficReward') }}</span>
            <span v-if="checkinConfig?.reward_mode === 'random'" class="tooltip-value highlight">
              {{ formatTraffic(checkinConfig.min_traffic || 0) }} ~ {{ formatTraffic(checkinConfig.max_traffic || 0) }}
            </span>
            <span v-else class="tooltip-value highlight">
              {{ formatTraffic(checkinConfig?.daily_traffic || 0) }}
            </span>
          </div>
          <div v-if="checkinConfig?.consecutive_bonus && checkinConfig?.reward_mode !== 'random'" class="tooltip-item">
            <span class="tooltip-label">{{ tString('app.checkin.streakReward') }}</span>
            <span class="tooltip-value">{{ tString('app.checkin.streakExtra', { days: checkinConfig.consecutive_days, amount: formatTraffic(checkinConfig.consecutive_bonus) }) }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { NTooltip,
  NSpin
} from 'naive-ui'
import { useMessage } from '@/composables/useToast'
import { apiClient, type CheckinStatus, type CheckinConfig } from '@/api/client'
import { useGlobalI18n } from '@/i18n'

// 响应式数据
const loading = ref(false)
const checkinLoading = ref(false)
const checkinStatus = ref<CheckinStatus | null>(null)
const checkinConfig = ref<CheckinConfig | null>(null)
const showTooltip = ref(false)

const message = useMessage()
const { tString } = useGlobalI18n()

// 计算属性
const buttonText = computed(() => {
  if (checkinLoading.value) return tString('app.common.processing')
  if (loading.value) return tString('app.checkin.loading')
  if (checkinStatus.value?.today_checked) return tString('app.checkin.checkedInToday')
  return tString('app.checkin.checkinBtn')
})

// 格式化流量显示
const formatTraffic = (bytes: number): string => {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

// 加载签到状态
const loadCheckinStatus = async () => {
  try {
    loading.value = true
    checkinStatus.value = await apiClient.getCheckinStatus()
  } catch (error: any) {
    console.error('加载签到状态失败:', error)
    // 如果API不可用，设置默认状态
    if (error.response?.status === 404 || error.response?.status === 500) {
      checkinStatus.value = {
        today_checked: false,
        consecutive_days: 0,
        total_days: 0,
        total_traffic: 0
      }
    }
  } finally {
    loading.value = false
  }
}

// 加载签到配置
const loadCheckinConfig = async () => {
  try {
    checkinConfig.value = await apiClient.getCheckinConfig()
    console.log('获取到的签到配置:', checkinConfig.value)
  } catch (error: any) {
    console.error('加载签到配置失败:', error)
    // 如果API不可用，设置默认配置
    if (error.response?.status === 404 || error.response?.status === 500) {
      checkinConfig.value = {
        id: 1,
        reward_mode: 'fixed',
        daily_traffic: 1024 * 1024 * 100, // 100MB
        consecutive_days: 7,
        consecutive_bonus: 1024 * 1024 * 500, // 500MB
        description: '每日签到可获得流量奖励，连续签到有额外奖励'
      }
    }
  }
}

// 执行签到
const handleCheckin = async () => {
  if (checkinStatus.value?.today_checked) {
    message.info('今日已签到')
    return
  }
  
  checkinLoading.value = true
  try {
    const result = await apiClient.checkin()
    if (result.success) {
      message.success(result.message)
      // 重新加载状态
      await loadCheckinStatus()
    } else {
      message.error(result.message)
    }
  } catch (error: any) {
    console.error('签到失败:', error)
    message.error(error.response?.data?.message || '签到失败')
  } finally {
    checkinLoading.value = false
  }
}

// 初始化数据
const initData = async () => {
  loading.value = true
  try {
    await Promise.all([
      loadCheckinStatus(),
      loadCheckinConfig()
    ])
  } catch (err: any) {
    console.error('初始化签到数据失败:', err)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  initData()
})
</script>

<style scoped>
/* 签到按钮特殊样式（统一 40x40 薄荷绿纯图标方圆按钮，悬停展示气泡） */
.checkin-btn {
  position: relative;
  overflow: hidden;
  width: 40px;
  height: 40px;
  min-width: 40px;
  padding: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  background: linear-gradient(135deg,
    rgba(102, 201, 179, 0.16) 0%,
    rgba(102, 201, 179, 0.08) 50%,
    rgba(240, 253, 250, 0.92) 100%);
  border: 1px solid rgba(102, 201, 179, 0.34);
  border-radius: 12px;
  transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
}

.checkin-btn:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.checkin-btn:not(:disabled)::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg,
    transparent,
    rgba(52, 211, 153, 0.15),
    transparent);
  transition: left 0.6s ease;
  z-index: 1;
}

.checkin-btn:not(:disabled):hover::before {
  left: 100%;
}

.checkin-btn-content {
  display: flex;
  align-items: center;
  gap: 6px;
  position: relative;
  z-index: 2;
}

.checkin-icon {
  color: #34d399;
  transition: all 0.3s ease;
  flex-shrink: 0;
}

.checkin-text {
  font-size: 13px;
  font-weight: 600;
  color: #374151;
  transition: all 0.3s ease;
  white-space: nowrap;
}

.checkin-btn:not(:disabled):hover {
  background: linear-gradient(135deg,
    rgba(52, 211, 153, 0.25) 0%,
    rgba(52, 211, 153, 0.18) 50%,
    rgba(240, 253, 250, 0.95) 100%);
  border-color: rgba(52, 211, 153, 0.5);
  transform: translateY(-2px);
  box-shadow:
    0 8px 24px rgba(52, 211, 153, 0.2),
    0 4px 12px rgba(52, 211, 153, 0.15),
    inset 0 1px 0 rgba(255, 255, 255, 0.9);
}

.checkin-btn:not(:disabled):hover .checkin-icon {
  color: #10b981;
  transform: scale(1.1);
}

.checkin-btn:not(:disabled):hover .checkin-text {
  color: #16a34a;
}

.checkin-btn:active {
  transform: translateY(0);
  box-shadow:
    0 2px 8px rgba(52, 211, 153, 0.2),
    inset 0 1px 0 rgba(255, 255, 255, 0.8);
}

/* 已签到状态样式 */
.checkin-btn:disabled.checked {
  background: linear-gradient(135deg,
    rgba(34, 197, 94, 0.15) 0%,
    rgba(34, 197, 94, 0.08) 50%,
    rgba(240, 253, 244, 0.9) 100%);
  border-color: rgba(34, 197, 94, 0.3);
}

.checkin-btn:disabled.checked .checkin-icon {
  color: #22c55e;
}

.checkin-btn:disabled.checked .checkin-text {
  color: #16a34a;
}

/* 容器样式 */
.checkin-container {
  position: relative;
  display: inline-block;
}

/* 提示框样式 */
.checkin-tooltip {
  position: absolute;
  top: calc(100% + 8px);
  left: 50%;
  transform: translateX(-50%);
  background: linear-gradient(135deg, #ffffff 0%, #f8fafc 100%);
  border: 1px solid rgba(226, 232, 240, 0.8);
  border-radius: 12px;
  padding: 16px;
  box-shadow:
    0 10px 25px rgba(0, 0, 0, 0.1),
    0 4px 12px rgba(0, 0, 0, 0.05),
    inset 0 1px 0 rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(8px);
  font-size: 13px;
  line-height: 1.5;
  min-width: 220px;
  z-index: 1000;
  animation: tooltipFadeIn 0.2s ease-out;
}

@keyframes tooltipFadeIn {
  from {
    opacity: 0;
    transform: translateX(-50%) translateY(-4px);
  }
  to {
    opacity: 1;
    transform: translateX(-50%) translateY(0);
  }
}

.tooltip-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
  padding-bottom: 8px;
  border-bottom: 1px solid rgba(226, 232, 240, 0.6);
}

.tooltip-icon {
  font-size: 16px;
  flex-shrink: 0;
}

.tooltip-title {
  font-weight: 600;
  color: #1f2937;
  font-size: 14px;
}

.tooltip-content {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.tooltip-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 4px 0;
}

.tooltip-label {
  color: #6b7280;
  font-size: 12px;
  font-weight: 500;
}

.tooltip-value {
  color: #374151;
  font-weight: 600;
  font-size: 12px;
}

.tooltip-value.highlight {
  color: #059669;
  background: linear-gradient(135deg, rgba(16, 185, 129, 0.1) 0%, rgba(5, 150, 105, 0.05) 100%);
  padding: 2px 6px;
  border-radius: 6px;
  border: 1px solid rgba(16, 185, 129, 0.2);
}

.tooltip-success .tooltip-header {
  border-bottom-color: rgba(34, 197, 94, 0.3);
}

.tooltip-success .tooltip-title {
  color: #16a34a;
}

.tooltip-info .tooltip-header {
  border-bottom-color: rgba(59, 130, 246, 0.3);
}

.tooltip-info .tooltip-title {
  color: #2563eb;
}

.tooltip-loading .tooltip-title {
  color: #f59e0b;
}

.tooltip-success div:last-child,
.tooltip-info div:last-child {
  margin-bottom: 0;
}
</style>
