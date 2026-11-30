<template>
  <div class="logs-view">
    <!-- 操作栏 -->
    <div class="logs-header">
      <div class="logs-title">
        <h3>执行记录</h3>
        <p>查看流量倍率配置的执行历史和状态</p>
      </div>
      <n-button @click="handleRefresh" :loading="loading">
        <template #icon>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polyline points="23,4 23,10 17,10"/>
            <polyline points="1,20 1,14 7,14"/>
            <path d="M20.49,9A9,9,0,0,0,5.64,5.64L1,10m22,4L18.36,18.36A9,9,0,0,1,3.51,15"/>
          </svg>
        </template>
        刷新
      </n-button>
    </div>

    <!-- 日志列表 -->
    <div class="logs-content">
      <n-spin :show="loading">
        <div v-if="logs.length === 0" class="empty-state">
          <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
            <polyline points="14,2 14,8 20,8"/>
            <line x1="16" y1="13" x2="8" y2="13"/>
            <line x1="16" y1="17" x2="8" y2="17"/>
            <polyline points="10,9 9,9 8,9"/>
          </svg>
          <p>暂无执行记录</p>
        </div>

        <div v-else class="logs-list">
          <div
            v-for="log in logs"
            :key="log.id"
            class="log-item"
            :class="{ 'log-error': log.status === 'failed' }"
          >
            <!-- 日志头部 -->
            <div class="log-header">
              <div class="log-info">
                <div class="log-config">{{ log.config_name }}</div>
                <div class="log-time">{{ log.executed_at }}</div>
              </div>
              <div class="log-status">
                <n-tag :type="getStatusType(log.status)" size="small">
                  {{ log.status_desc }}
                </n-tag>
              </div>
            </div>

            <!-- 日志内容 -->
            <div class="log-content">
              <div class="log-details">
                <div class="detail-item">
                  <span class="detail-label">执行类型:</span>
                  <span class="detail-value">{{ log.execution_type_desc }}</span>
                </div>
                <div class="detail-item">
                  <span class="detail-label">目标倍率:</span>
                  <span class="detail-value">{{ log.target_rate }}x</span>
                </div>
                <div class="detail-item">
                  <span class="detail-label">影响节点:</span>
                  <span class="detail-value">{{ log.affected_nodes }} 个</span>
                </div>
                <div class="detail-item">
                  <span class="detail-label">执行时长:</span>
                  <span class="detail-value">{{ formatDuration(log.duration) }}</span>
                </div>
              </div>

              <!-- 错误信息 -->
              <div v-if="log.error_message" class="log-error-message">
                <div class="error-label">错误信息:</div>
                <div class="error-content">{{ log.error_message }}</div>
              </div>
            </div>
          </div>
        </div>
      </n-spin>
    </div>

    <!-- 分页 -->
    <div v-if="logs.length > 0" class="logs-footer">
      <n-pagination
        v-model:page="currentPage"
        :page-count="Math.ceil(logs.length / pageSize)"
        :page-size="pageSize"
        show-size-picker
        :page-sizes="[10, 20, 50]"
        @update:page-size="handlePageSizeChange"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { NButton, NSpin, NTag, NPagination } from 'naive-ui'
import type { TrafficRateLog } from '@/api/admin'

// Props
interface Props {
  logs: TrafficRateLog[]
}

const props = defineProps<Props>()

// Emits
const emit = defineEmits<{
  refresh: []
}>()

// 响应式数据
const loading = ref(false)
const currentPage = ref(1)
const pageSize = ref(20)

// 计算属性
const paginatedLogs = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  return props.logs.slice(start, end)
})

// 获取状态类型
const getStatusType = (status: string) => {
  switch (status) {
    case 'success':
      return 'success'
    case 'failed':
      return 'error'
    case 'processing':
      return 'warning'
    default:
      return 'default'
  }
}

// 格式化执行时长
const formatDuration = (seconds: number) => {
  if (seconds < 60) {
    return `${seconds}秒`
  } else if (seconds < 3600) {
    const minutes = Math.floor(seconds / 60)
    const remainingSeconds = seconds % 60
    return `${minutes}分${remainingSeconds}秒`
  } else {
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    return `${hours}小时${minutes}分钟`
  }
}

// 处理刷新
const handleRefresh = () => {
  loading.value = true
  emit('refresh')
  setTimeout(() => {
    loading.value = false
  }, 1000)
}

// 处理页面大小变化
const handlePageSizeChange = (newPageSize: number) => {
  pageSize.value = newPageSize
  currentPage.value = 1
}
</script>

<style scoped>
.logs-view {
  max-height: 600px;
  display: flex;
  flex-direction: column;
}

.logs-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 20px;
  padding-bottom: 16px;
  border-bottom: 1px solid #f0f0f0;
}

.logs-title h3 {
  margin: 0 0 4px 0;
  font-size: 16px;
  font-weight: 600;
  color: #1a1a1a;
}

.logs-title p {
  margin: 0;
  font-size: 14px;
  color: #666;
}

.logs-content {
  flex: 1;
  overflow-y: auto;
  margin-bottom: 16px;
}

.empty-state {
  text-align: center;
  padding: 40px 20px;
  color: #999;
}

.empty-state svg {
  margin-bottom: 16px;
  opacity: 0.5;
}

.logs-list {
  space-y: 12px;
}

.log-item {
  background: #f8f9fa;
  border: 1px solid #e9ecef;
  border-radius: 8px;
  padding: 16px;
  margin-bottom: 12px;
  transition: all 0.2s ease;
}

.log-item:hover {
  border-color: #d0d7de;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.log-item.log-error {
  border-color: #ffcdd2;
  background: #ffebee;
}

.log-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 12px;
}

.log-config {
  font-weight: 600;
  color: #1a1a1a;
  font-size: 14px;
}

.log-time {
  font-size: 12px;
  color: #666;
  margin-top: 2px;
}

.log-content {
  space-y: 12px;
}

.log-details {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 8px;
}

.detail-item {
  display: flex;
  align-items: center;
  gap: 8px;
}

.detail-label {
  font-size: 12px;
  color: #666;
  white-space: nowrap;
}

.detail-value {
  font-size: 12px;
  color: #1a1a1a;
  font-weight: 500;
}

.log-error-message {
  margin-top: 12px;
  padding: 12px;
  background: #fff5f5;
  border: 1px solid #fed7d7;
  border-radius: 6px;
}

.error-label {
  font-size: 12px;
  color: #e53e3e;
  font-weight: 600;
  margin-bottom: 4px;
}

.error-content {
  font-size: 12px;
  color: #c53030;
  line-height: 1.4;
  word-break: break-all;
}

.logs-footer {
  display: flex;
  justify-content: center;
  padding-top: 16px;
  border-top: 1px solid #f0f0f0;
}

/* 移动端适配 */
@media (max-width: 768px) {
  .logs-header {
    flex-direction: column;
    gap: 12px;
    align-items: stretch;
  }
  
  .log-header {
    flex-direction: column;
    gap: 8px;
  }
  
  .log-details {
    grid-template-columns: 1fr;
  }
  
  .detail-item {
    justify-content: space-between;
  }
}
</style>
