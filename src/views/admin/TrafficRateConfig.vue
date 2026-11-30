<template>
  <div class="admin-traffic-rate-config">
    <!-- 页面头部 -->
    <div class="page-header">
      <div class="header-content">
        <div class="header-text">
          <h1 class="page-title">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M3 3v18h18"/>
              <path d="M7 12l4-4 4 4 6-6"/>
            </svg>
            流量倍率配置管理
          </h1>
          <p class="page-subtitle">自动调整节点流量倍率，支持时间段配置和节点筛选</p>
        </div>

      </div>
    </div>

    <!-- 统计卡片 -->
    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-icon">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M9 11H1v12h8V11z"/>
            <path d="M23 11h-8v12h8V11z"/>
            <path d="M15 7h-6v4h6V7z"/>
          </svg>
        </div>
        <div class="stat-content">
          <div class="stat-value">{{ stats.configs?.total || 0 }}</div>
          <div class="stat-label">总配置数</div>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-icon success">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>
          </svg>
        </div>
        <div class="stat-content">
          <div class="stat-value">{{ stats.configs?.active || 0 }}</div>
          <div class="stat-label">启用配置</div>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-icon warning">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="12" r="10"/>
            <polyline points="12,6 12,12 16,14"/>
          </svg>
        </div>
        <div class="stat-content">
          <div class="stat-value">{{ stats.configs?.currently_running || 0 }}</div>
          <div class="stat-label">正在执行</div>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-icon success">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M9 12l2 2 4-4"/>
            <circle cx="12" cy="12" r="10"/>
          </svg>
        </div>
        <div class="stat-content">
          <div class="stat-number">{{ stats.executions?.success || 0 }}</div>
          <div class="stat-label">今日成功</div>
        </div>
      </div>
    </div>

    <!-- 操作按钮 -->
    <div class="action-bar">
      <n-button class="btn-primary" @click="showCreateModal = true">
        <template #icon>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="12" y1="5" x2="12" y2="19"/>
            <line x1="5" y1="12" x2="19" y2="12"/>
          </svg>
        </template>
        添加配置
      </n-button>

      <n-button @click="refreshData" class="btn-secondary">
        <template #icon>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polyline points="23,4 23,10 17,10"/>
            <polyline points="1,20 1,14 7,14"/>
            <path d="M20.49,9A9,9,0,0,0,5.64,5.64L1,10m22,4L18.36,18.36A9,9,0,0,1,3.51,15"/>
          </svg>
        </template>
        刷新
      </n-button>

      <n-button @click="showLogsModal = true" class="btn-info">
        <template #icon>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
            <polyline points="14,2 14,8 20,8"/>
            <line x1="16" y1="13" x2="8" y2="13"/>
            <line x1="16" y1="17" x2="8" y2="17"/>
            <polyline points="10,9 9,9 8,9"/>
          </svg>
        </template>
        执行记录
      </n-button>
    </div>

    <!-- 配置列表 -->
    <div class="config-list">
      <n-spin :show="loading">
        <n-data-table
          :columns="columns"
          :data="configs"
          :pagination="false"
          :bordered="false"
          size="medium"
        >
          <template #empty>
            <div class="empty-state">
              <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1">
                <circle cx="12" cy="12" r="10"/>
                <path d="M8 14s1.5 2 4 2 4-2 4-2"/>
                <line x1="9" y1="9" x2="9.01" y2="9"/>
                <line x1="15" y1="9" x2="15.01" y2="9"/>
              </svg>
              <h3>暂无配置</h3>
              <p>点击"添加配置"按钮创建您的第一个流量倍率配置</p>
              <n-button class="btn-primary" @click="showCreateModal = true">
                添加配置
              </n-button>
            </div>
          </template>
        </n-data-table>
      </n-spin>
    </div>

    <!-- 创建/编辑配置模态框 -->
    <n-modal v-model:show="showCreateModal" preset="dialog" title="配置流量倍率" style="width: 600px;">
      <ConfigForm
        v-if="showCreateModal"
        :config="editingConfig"
        :nodes="availableNodes"
        @save="handleSaveConfig"
        @cancel="handleCancelEdit"
      />
    </n-modal>

    <!-- 执行记录模态框 -->
    <n-modal v-model:show="showLogsModal" preset="dialog" title="执行记录" style="width: 800px;">
      <LogsView v-if="showLogsModal" :logs="logs" @refresh="loadLogs" />
    </n-modal>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, h } from 'vue'
import { 
  NButton,
  NDataTable,
  NSpin,
  NModal,
  NSwitch,
  NTag,
  NPopconfirm,
  type DataTableColumns
} from 'naive-ui'
import { useMessage } from '@/composables/useToast'
import { adminApiClient, type TrafficRateConfig, type TrafficRateStats, type TrafficRateLog, type ServerNode } from '@/api/admin'
import ConfigForm from '@/components/admin/TrafficRateConfigForm.vue'
import LogsView from '@/components/admin/TrafficRateLogsView.vue'

// 响应式数据
const loading = ref(true)
const configs = ref<TrafficRateConfig[]>([])
const stats = ref<TrafficRateStats>({} as TrafficRateStats)
const logs = ref<TrafficRateLog[]>([])
const availableNodes = ref<ServerNode[]>([])
const showCreateModal = ref(false)
const showLogsModal = ref(false)
const editingConfig = ref<TrafficRateConfig | null>(null)

const message = useMessage()

// 表格列定义
const columns: DataTableColumns<TrafficRateConfig> = [
  {
    title: '配置名称',
    key: 'name',
    width: 150,
    ellipsis: {
      tooltip: true
    }
  },
  {
    title: '状态',
    key: 'status',
    width: 80,
    render: (row) => {
      return h(NSwitch, {
        value: row.status,
        onUpdateValue: () => handleToggleStatus(row.id!)
      })
    }
  },
  {
    title: '执行时间',
    key: 'time',
    width: 200,
    render: (row) => {
      const days = row.days_of_week ? row.days_of_week.split(',').map(d => {
        const dayNames = ['', '周一', '周二', '周三', '周四', '周五', '周六', '周日']
        return dayNames[parseInt(d)]
      }).join(',') : '每天'
      return `${days} ${row.start_time} ~ ${row.end_time}`
    }
  },
  {
    title: '目标倍率',
    key: 'target_rate',
    width: 100,
    render: (row) => `${row.target_rate}x`
  },
  {
    title: '节点筛选',
    key: 'node_filter_desc',
    width: 120
  },
  {
    title: '当前状态',
    key: 'is_active',
    width: 100,
    render: (row) => {
      if (row.is_active) {
        return h(NTag, { type: 'success' }, { default: () => '执行中' })
      }
      return h(NTag, { type: 'default' }, { default: () => '未执行' })
    }
  },
  {
    title: '操作',
    key: 'actions',
    width: 200,
    render: (row) => {
      return h('div', { class: 'table-actions' }, [
        h(NButton, {
          size: 'small',
          class: 'btn-primary',
          onClick: () => handleEdit(row)
        }, { default: () => '编辑' }),

        h(NButton, {
          size: 'small',
          class: 'btn-success',
          style: { marginLeft: '8px' },
          onClick: () => handleExecute(row.id!)
        }, { default: () => '执行' }),

        h(NButton, {
          size: 'small',
          class: 'btn-warning',
          style: { marginLeft: '8px' },
          onClick: () => handleRestore(row.id!)
        }, { default: () => '恢复' }),

        h(NPopconfirm, {
          onPositiveClick: () => handleDelete(row.id!)
        }, {
          default: () => '确定删除这个配置吗？此操作不可恢复。',
          trigger: () => h(NButton, {
            size: 'small',
            class: 'btn-danger',
            style: { marginLeft: '8px' }
          }, { default: () => '删除' })
        })
      ])
    }
  }
]

// 加载数据
const loadConfigs = async () => {
  try {
    const response = await adminApiClient.getTrafficRateConfigs()
    configs.value = response.data
  } catch (error) {
    message.error('加载配置失败')
  }
}

const loadStats = async () => {
  try {
    const response = await adminApiClient.getTrafficRateStats()
    stats.value = response.data
  } catch (error) {
    message.error('加载统计数据失败')
  }
}

const loadLogs = async () => {
  try {
    const response = await adminApiClient.getTrafficRateLogs({ limit: 50 })
    logs.value = response.data
  } catch (error) {
    message.error('加载执行记录失败')
  }
}

const loadNodes = async () => {
  try {
    const response = await adminApiClient.getAvailableNodes()
    availableNodes.value = response.data
  } catch (error) {
    message.error('加载节点列表失败')
  }
}

// 刷新所有数据
const refreshData = async () => {
  loading.value = true
  try {
    await Promise.all([
      loadConfigs(),
      loadStats(),
      loadNodes()
    ])
  } finally {
    loading.value = false
  }
}





// 事件处理
const handleToggleStatus = async (id: number) => {
  try {
    await adminApiClient.toggleTrafficRateStatus(id)
    message.success('状态切换成功')
    await refreshData()
  } catch (error) {
    message.error('状态切换失败')
  }
}

const handleEdit = (config: TrafficRateConfig) => {
  editingConfig.value = { ...config }
  showCreateModal.value = true
}

const handleExecute = async (id: number) => {
  console.log('开始执行配置，ID:', id)
  try {
    const result = await adminApiClient.executeTrafficRateConfig(id)
    console.log('执行结果:', result)
    message.success('配置执行成功')
    await refreshData()
  } catch (error) {
    console.error('执行失败:', error)
    message.error('配置执行失败')
  }
}

const handleRestore = async (id: number) => {
  try {
    await adminApiClient.restoreTrafficRateConfig(id)
    message.success('配置恢复成功')
    await refreshData()
  } catch (error) {
    message.error('配置恢复失败')
  }
}

const handleDelete = async (id: number) => {
  try {
    await adminApiClient.deleteTrafficRateConfig(id)
    message.success('配置删除成功')
    await refreshData()
  } catch (error) {
    message.error('配置删除失败')
  }
}

const handleSaveConfig = async (config: TrafficRateConfig) => {
  try {
    if (editingConfig.value?.id) {
      await adminApiClient.updateTrafficRateConfig(editingConfig.value.id, config)
      message.success('配置更新成功')
    } else {
      await adminApiClient.createTrafficRateConfig(config)
      message.success('配置创建成功')
    }

    showCreateModal.value = false
    editingConfig.value = null
    await refreshData()
  } catch (error) {
    message.error('保存配置失败')
  }
}

const handleCancelEdit = () => {
  showCreateModal.value = false
  editingConfig.value = null
}

// 初始化
onMounted(() => {
  // 设置页面标题
  document.title = '流量倍率管理 - V2Board'
  refreshData()
})
</script>

<style scoped>
.admin-traffic-rate-config {
  background: #f5f5f5;
  min-height: 100vh;
  padding: 0;
  max-width: none;
}

.page-header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 32px;
  margin-bottom: 24px;
  border-radius: 0;
}

.header-content {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  max-width: 1200px;
  margin: 0 auto;
}

.header-text {
  flex: 1;
}

.page-title {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 28px;
  font-weight: 600;
  color: white;
  margin: 0 0 8px 0;
}

.page-title svg {
  color: white;
}

.page-subtitle {
  font-size: 16px;
  color: rgba(255, 255, 255, 0.8);
  margin: 0;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
  margin-bottom: 24px;
}

.stat-card {
  background: white;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  display: flex;
  align-items: center;
  gap: 16px;
}

.stat-content {
  flex: 1;
}

.stat-icon {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.stat-icon.success {
  background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
}

.stat-icon.warning {
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
}

.stat-icon.info {
  background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
}

.stat-value {
  font-size: 24px;
  font-weight: 700;
  color: #1f2937;
  line-height: 1.2;
  margin-bottom: 4px;
}

.stat-label {
  font-size: 14px;
  font-weight: 500;
  color: #6b7280;
}

.action-bar {
  display: flex;
  gap: 12px;
  margin-bottom: 24px;
}

.config-list {
  background: white;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.table-actions {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

/* 按钮样式 */
:deep(.btn-primary) {
  background: linear-gradient(135deg, #1890ff, #40a9ff);
  border: none;
  color: white;
  border-radius: 6px;
  transition: all 0.3s ease;
}

:deep(.btn-primary:hover) {
  background: linear-gradient(135deg, #40a9ff, #69c0ff);
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(24, 144, 255, 0.3);
}

:deep(.btn-success) {
  background: linear-gradient(135deg, #52c41a, #73d13d);
  border: none;
  color: white;
  border-radius: 6px;
  transition: all 0.3s ease;
}

:deep(.btn-success:hover) {
  background: linear-gradient(135deg, #73d13d, #95de64);
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(82, 196, 26, 0.3);
}

:deep(.btn-warning) {
  background: linear-gradient(135deg, #fa8c16, #ffa940);
  border: none;
  color: white;
  border-radius: 6px;
  transition: all 0.3s ease;
}

:deep(.btn-warning:hover) {
  background: linear-gradient(135deg, #ffa940, #ffc069);
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(250, 140, 22, 0.3);
}

:deep(.btn-danger) {
  background: linear-gradient(135deg, #ff4d4f, #ff7875);
  border: none;
  color: white;
  border-radius: 6px;
  transition: all 0.3s ease;
}

:deep(.btn-danger:hover) {
  background: linear-gradient(135deg, #ff7875, #ffa39e);
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(255, 77, 79, 0.3);
}

:deep(.btn-secondary) {
  background: linear-gradient(135deg, #6c757d, #868e96);
  border: none;
  color: white;
  border-radius: 6px;
  transition: all 0.3s ease;
}

:deep(.btn-secondary:hover) {
  background: linear-gradient(135deg, #868e96, #adb5bd);
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(108, 117, 125, 0.3);
}

:deep(.btn-info) {
  background: linear-gradient(135deg, #17a2b8, #20c997);
  border: none;
  color: white;
  border-radius: 6px;
  transition: all 0.3s ease;
}

:deep(.btn-info:hover) {
  background: linear-gradient(135deg, #20c997, #6edff6);
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(23, 162, 184, 0.3);
}

.empty-state {
  text-align: center;
  padding: 60px 20px;
  color: #666;
}

.empty-state svg {
  color: #d9d9d9;
  margin-bottom: 16px;
}

.empty-state h3 {
  margin: 16px 0 8px 0;
  font-size: 18px;
  font-weight: 500;
  color: #333;
}

.empty-state p {
  margin: 0 0 24px 0;
  font-size: 14px;
  color: #666;
}

/* 移动端适配 */
@media (max-width: 768px) {
  .page-header {
    padding: 24px 16px;
  }

  .header-content {
    flex-direction: column;
    gap: 20px;
    align-items: stretch;
  }

  .page-title {
    font-size: 24px;
  }

  .page-subtitle {
    font-size: 14px;
  }

  .stats-grid {
    grid-template-columns: 1fr;
    gap: 16px;
    margin: 0 16px 24px 16px;
  }

  .action-bar {
    flex-direction: column;
    margin: 0 16px 24px 16px;
  }

  .config-list {
    margin: 0 16px;
  }

  .table-actions {
    flex-direction: column;
  }
}
</style>
