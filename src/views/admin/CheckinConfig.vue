<template>
  <div class="admin-checkin-config">
    <!-- 页面头部 -->
    <div class="page-header">
      <div class="header-content">
        <div class="header-text">
          <h1 class="page-title">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M9 12l2 2 4-4"/>
              <circle cx="12" cy="12" r="10"/>
            </svg>
            签到配置管理
          </h1>
          <p class="page-subtitle">管理用户签到奖励规则和套餐配置，支持固定奖励和随机奖励模式</p>
        </div>

      </div>
    </div>

    <!-- 统计卡片 -->
    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-icon">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2 2V6a2 2 0 0 1 2-2h2"/>
            <rect x="8" y="2" width="8" height="4" rx="1" ry="1"/>
          </svg>
        </div>
        <div class="stat-content">
          <div class="stat-value">{{ configs.length }}</div>
          <div class="stat-label">配置总数</div>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-icon success">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
            <polyline points="22,4 12,14.01 9,11.01"/>
          </svg>
        </div>
        <div class="stat-content">
          <div class="stat-value">{{ configs.filter(c => c.enabled).length }}</div>
          <div class="stat-label">启用配置</div>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-icon warning">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
          </svg>
        </div>
        <div class="stat-content">
          <div class="stat-value">{{ configs.filter(c => c.reward_mode === 'random').length }}</div>
          <div class="stat-label">随机模式</div>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-icon info">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
            <circle cx="9" cy="9" r="2"/>
            <path d="M21 15l-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/>
          </svg>
        </div>
        <div class="stat-content">
          <div class="stat-value">{{ configs.filter(c => c.reward_mode === 'fixed').length }}</div>
          <div class="stat-label">固定模式</div>
        </div>
      </div>
    </div>

    <!-- 操作栏 -->
    <div class="action-bar">
      <n-button class="btn-success" @click="showAddModal = true">
        <template #icon>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="12" y1="5" x2="12" y2="19"/>
            <line x1="5" y1="12" x2="19" y2="12"/>
          </svg>
        </template>
        添加配置
      </n-button>
      <n-button class="btn-ghost" @click="loadConfigs">
        <template #icon>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polyline points="23,4 23,10 17,10"/>
            <polyline points="1,20 1,14 7,14"/>
            <path d="M20.49 9A9 9 0 0 0 5.64 5.64L1 10m22 4l-4.64 4.36A9 9 0 0 1 3.51 15"/>
          </svg>
        </template>
        刷新
      </n-button>
    </div>

    <!-- 配置列表 -->
    <div class="config-list">
      <n-card>
        <template #header>
          <div class="card-header">
            <h3 class="card-title">配置列表</h3>
            <p class="card-subtitle">管理所有套餐的签到配置规则</p>
          </div>
        </template>

        <n-data-table
          :columns="columns"
          :data="configs"
          :loading="loading"
          :pagination="pagination"
          :row-key="(row: CheckinConfigItem) => row.id || 0"
          :scroll-x="1400"
          striped
        />
      </n-card>
    </div>

    <!-- 添加/编辑配置模态框 -->
    <n-modal v-model:show="showAddModal" preset="dialog" title="签到配置">
      <template #header>
        <div>{{ editingConfig ? '编辑配置' : '添加配置' }}</div>
      </template>
      
      <n-form
        ref="formRef"
        :model="formData"
        :rules="rules"
        label-placement="left"
        label-width="120px"
        class="config-form"
      >
        <n-form-item label="套餐" path="plan_id">
          <n-select
            v-model:value="formData.plan_id"
            :options="planOptions"
            placeholder="选择套餐（留空为默认配置）"
            clearable
          />
        </n-form-item>

        <n-form-item label="奖励模式" path="reward_mode">
          <n-radio-group v-model:value="formData.reward_mode">
            <n-radio value="fixed">固定奖励</n-radio>
            <n-radio value="random">随机奖励</n-radio>
          </n-radio-group>
        </n-form-item>

        <!-- 固定模式 -->
        <n-form-item v-if="formData.reward_mode === 'fixed'" label="每日流量奖励" path="daily_traffic">
          <n-input-number
            v-model:value="formData.daily_traffic_mb"
            :min="0"
            :step="10"
            placeholder="MB"
            style="width: 100%"
          >
            <template #suffix>MB</template>
          </n-input-number>
        </n-form-item>

        <!-- 随机模式 -->
        <template v-if="formData.reward_mode === 'random'">
          <n-form-item label="最小流量奖励" path="min_traffic">
            <n-input-number
              v-model:value="formData.min_traffic_mb"
              :min="0"
              :step="10"
              placeholder="MB"
              style="width: 100%"
            >
              <template #suffix>MB</template>
            </n-input-number>
          </n-form-item>

          <n-form-item label="最大流量奖励" path="max_traffic">
            <n-input-number
              v-model:value="formData.max_traffic_mb"
              :min="formData.min_traffic_mb || 0"
              :step="10"
              placeholder="MB"
              style="width: 100%"
            >
              <template #suffix>MB</template>
            </n-input-number>
          </n-form-item>
        </template>

        <!-- 固定模式才有连续签到 -->
        <template v-if="formData.reward_mode === 'fixed'">
          <n-form-item label="连续签到天数" path="consecutive_days">
            <n-input-number
              v-model:value="formData.consecutive_days"
              :min="1"
              :max="365"
              placeholder="天数"
              style="width: 100%"
            >
              <template #suffix>天</template>
            </n-input-number>
          </n-form-item>

          <n-form-item label="连续奖励" path="consecutive_bonus">
            <n-input-number
              v-model:value="formData.consecutive_bonus_mb"
              :min="0"
              :step="10"
              placeholder="MB"
              style="width: 100%"
            >
              <template #suffix>MB</template>
            </n-input-number>
          </n-form-item>
        </template>

        <n-form-item label="是否启用" path="enabled">
          <n-switch v-model:value="formData.enabled" />
        </n-form-item>
      </n-form>

      <template #action>
        <div class="modal-actions">
          <n-button class="btn-ghost" @click="showAddModal = false">取消</n-button>
          <n-button class="btn-success" :loading="saving" @click="handleSave">
            {{ saving ? '保存中...' : '保存' }}
          </n-button>
        </div>
      </template>
    </n-modal>

    <!-- 删除确认模态框 -->
    <n-modal v-model:show="showDeleteModal" preset="dialog" title="确认删除">
      <div>确定要删除这个签到配置吗？此操作不可恢复。</div>
      <template #action>
        <div class="modal-actions">
          <n-button class="btn-ghost" @click="showDeleteModal = false">取消</n-button>
          <n-button class="btn-danger" :loading="deleting" @click="handleDelete">
            {{ deleting ? '删除中...' : '确认删除' }}
          </n-button>
        </div>
      </template>
    </n-modal>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, h } from 'vue'
import {
  NCard,
  NDataTable,
  NButton,
  NModal,
  NForm,
  NFormItem,
  NSelect,
  NInputNumber,
  NSwitch,
  NTag,
  NRadioGroup,
  NRadio,
  type FormInst,
  type DataTableColumns
} from 'naive-ui'
import { useMessage } from '@/composables/useToast'
import { adminApiClient, type AdminCheckinConfig } from '@/api/admin'

// 类型定义
type CheckinConfigItem = AdminCheckinConfig

interface PlanOption {
  label: string
  value: number
}

// 响应式数据
const loading = ref(true)
const saving = ref(false)
const deleting = ref(false)
const showAddModal = ref(false)
const showDeleteModal = ref(false)
const editingConfig = ref<CheckinConfigItem | null>(null)
const deletingConfig = ref<CheckinConfigItem | null>(null)

const configs = ref<CheckinConfigItem[]>([])
const planOptions = ref<PlanOption[]>([])

const message = useMessage()
const formRef = ref<FormInst | null>(null)

// 表单数据
const formData = reactive({
  plan_id: undefined as number | undefined,
  reward_mode: 'fixed' as 'fixed' | 'random',
  daily_traffic_mb: 100,
  min_traffic_mb: 50,
  max_traffic_mb: 200,
  consecutive_days: 7,
  consecutive_bonus_mb: 200,
  enabled: true
})

// 表单验证规则
const rules = {
  // 暂时移除所有验证规则进行测试
}

// 分页配置
const pagination = reactive({
  page: 1,
  pageSize: 10,
  showSizePicker: true,
  pageSizes: [10, 20, 50],
  onChange: (page: number) => {
    pagination.page = page
  },
  onUpdatePageSize: (pageSize: number) => {
    pagination.pageSize = pageSize
    pagination.page = 1
  }
})

// 格式化流量显示
const formatTraffic = (bytes: number): string => {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

// 表格列定义
const columns: DataTableColumns<CheckinConfigItem> = [
  {
    title: 'ID',
    key: 'id',
    width: 80
  },
  {
    title: '套餐',
    key: 'plan_name',
    render(row) {
      return row.plan_name || '默认配置'
    }
  },
  {
    title: '奖励模式',
    key: 'reward_mode',
    render(row) {
      return row.reward_mode === 'random' ? '随机奖励' : '固定奖励'
    }
  },
  {
    title: '每日奖励',
    key: 'daily_traffic',
    render(row) {
      if (row.reward_mode === 'random') {
        return `${formatTraffic(row.min_traffic || 0)} ~ ${formatTraffic(row.max_traffic || 0)}`
      } else {
        return formatTraffic(row.daily_traffic)
      }
    }
  },
  {
    title: '连续天数',
    key: 'consecutive_days',
    render(row) {
      return `${row.consecutive_days} 天`
    }
  },
  {
    title: '连续奖励',
    key: 'consecutive_bonus',
    render(row) {
      if (row.reward_mode === 'random') {
        return '无连续奖励'
      } else {
        return formatTraffic(row.consecutive_bonus)
      }
    }
  },
  {
    title: '状态',
    key: 'enabled',
    render(row) {
      return h(NTag, {
        type: row.enabled ? 'success' : 'default'
      }, {
        default: () => row.enabled ? '启用' : '禁用'
      })
    }
  },
  {
    title: '操作',
    key: 'actions',
    width: 150,
    render(row) {
      return h('div', { class: 'table-actions' }, [
        h(NButton, {
          size: 'small',
          class: 'btn-primary',
          onClick: () => handleEdit(row)
        }, { default: () => '编辑' }),
        h(NButton, {
          size: 'small',
          class: 'btn-danger',
          style: { marginLeft: '8px' },
          onClick: () => {
            deletingConfig.value = row
            showDeleteModal.value = true
          }
        }, { default: () => '删除' })
      ])
    }
  }
]

// 加载配置列表
const loadConfigs = async () => {
  loading.value = true
  try {
    configs.value = await adminApiClient.getCheckinConfigs()
  } catch (error: any) {
    console.error('加载配置失败:', error)
    message.error(error.response?.data?.message || '加载配置失败')
  } finally {
    loading.value = false
  }
}

// 加载套餐列表
const loadPlans = async () => {
  try {
    const plans = await adminApiClient.getPlans()
    planOptions.value = plans.map(plan => ({
      label: plan.name,
      value: plan.id
    }))
  } catch (error: any) {
    console.error('加载套餐失败:', error)
    message.error(error.response?.data?.message || '加载套餐失败')
  }
}

// 编辑配置
const handleEdit = (config: CheckinConfigItem) => {
  editingConfig.value = config
  formData.plan_id = config.plan_id
  formData.reward_mode = config.reward_mode || 'fixed'
  formData.consecutive_days = config.consecutive_days
  formData.enabled = config.enabled

  if (config.reward_mode === 'random') {
    formData.min_traffic_mb = Math.round((config.min_traffic || 0) / (1024 * 1024))
    formData.max_traffic_mb = Math.round((config.max_traffic || 0) / (1024 * 1024))
  } else {
    formData.daily_traffic_mb = Math.round(config.daily_traffic / (1024 * 1024))
    formData.consecutive_bonus_mb = Math.round(config.consecutive_bonus / (1024 * 1024))
  }

  showAddModal.value = true
}

// 保存配置
const handleSave = async () => {
  if (!formRef.value) return

  console.log('表单数据:', formData)

  try {
    await formRef.value.validate()
    console.log('验证通过')
  } catch (error) {
    console.log('验证失败:', error)
    console.log('验证失败详情:', JSON.stringify(error, null, 2))
    return
  }

  saving.value = true
  try {
    const data: any = {
      plan_id: formData.plan_id,
      reward_mode: formData.reward_mode,
      consecutive_days: formData.consecutive_days,
      enabled: formData.enabled
    }

    // 根据奖励模式设置不同的字段
    if (formData.reward_mode === 'fixed') {
      data.daily_traffic = formData.daily_traffic_mb * 1024 * 1024
      data.consecutive_bonus = formData.consecutive_bonus_mb * 1024 * 1024
      data.consecutive_days = formData.consecutive_days
    } else {
      data.min_traffic = formData.min_traffic_mb * 1024 * 1024
      data.max_traffic = formData.max_traffic_mb * 1024 * 1024
      // 随机模式设置默认值
      data.consecutive_bonus = 0
      data.consecutive_days = 0
    }

    console.log('发送到后端的数据:', data)

    if (editingConfig.value) {
      // 更新配置
      await adminApiClient.updateCheckinConfig(editingConfig.value.id!, data)
      message.success('配置更新成功')
    } else {
      // 创建配置
      await adminApiClient.createCheckinConfig(data)
      message.success('配置创建成功')
    }

    showAddModal.value = false
    editingConfig.value = null
    await loadConfigs()
  } catch (error: any) {
    console.error('保存配置失败:', error)
    message.error(error.response?.data?.message || '保存配置失败')
  } finally {
    saving.value = false
  }
}

// 删除配置
const handleDelete = async () => {
  if (!deletingConfig.value) return

  deleting.value = true
  try {
    await adminApiClient.deleteCheckinConfig(deletingConfig.value.id!)
    message.success('配置删除成功')
    showDeleteModal.value = false
    deletingConfig.value = null
    await loadConfigs()
  } catch (error: any) {
    console.error('删除配置失败:', error)
    message.error(error.response?.data?.message || '删除配置失败')
  } finally {
    deleting.value = false
  }
}





onMounted(() => {
  loadConfigs()
  loadPlans()
})
</script>

<style scoped>
@import '@/styles/components/buttons.scss';

.admin-checkin-config {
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
  font-size: 28px;
  font-weight: 700;
  color: white;
  margin: 0 0 8px 0;
  display: flex;
  align-items: center;
  gap: 12px;
}

.page-subtitle {
  font-size: 16px;
  color: rgba(255, 255, 255, 0.9);
  margin: 0;
  line-height: 1.5;
}

.header-actions {
  display: flex;
  gap: 12px;
  margin-left: 24px;
}

/* 统计卡片 */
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
  color: #1a202c;
  margin-bottom: 4px;
}

.stat-label {
  font-size: 14px;
  color: #6b7280;
}

/* 配置列表 */
.config-list {
  background: white;
  border-radius: 12px;
  overflow: hidden;
}

.card-header {
  margin-bottom: 16px;
}

.card-title {
  font-size: 18px;
  font-weight: 600;
  color: #1f2937;
  margin: 0 0 4px 0;
}

.card-subtitle {
  font-size: 14px;
  color: #6b7280;
  margin: 0;
}

/* 表单样式 */
.config-form {
  margin-top: 16px;
}

.action-bar {
  display: flex;
  gap: 12px;
  margin-bottom: 24px;
}

.modal-actions {
  display: flex;
  gap: 12px;
  justify-content: flex-end;
  margin-top: 24px;
}

.table-actions {
  display: flex;
  gap: 8px;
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

  .header-actions {
    margin-left: 0;
    justify-content: flex-start;
  }

  .page-title {
    font-size: 24px;
  }

  .page-subtitle {
    font-size: 14px;
  }

  .action-bar {
    margin: 0 16px 24px 16px;
  }

  .stats-grid {
    grid-template-columns: 1fr;
    gap: 16px;
    margin: 0 16px 24px 16px;
  }

  .config-list {
    margin: 0 16px;
  }

  .stat-content {
    gap: 12px;
  }

  .stat-icon {
    width: 40px;
    height: 40px;
  }

  .stat-value {
    font-size: 20px;
  }
}

/* 确保通用按钮样式正确应用 */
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

:deep(.btn-ghost) {
  background: transparent;
  border: 1px solid #d9d9d9;
  color: #666;
  border-radius: 6px;
  transition: all 0.3s ease;
}

:deep(.btn-ghost:hover) {
  border-color: #40a9ff;
  color: #40a9ff;
  background: rgba(24, 144, 255, 0.05);
}
</style>
