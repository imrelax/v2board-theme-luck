<template>
  <div class="admin-lottery-config">
    <!-- 页面头部 -->
    <div class="page-header">
      <div class="header-content">
        <div class="header-text">
          <h1 class="page-title">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M12 2L2 7l10 5 10-5-10-5z"/>
              <path d="M2 17l10 5 10-5"/>
              <path d="M2 12l10 5 10-5"/>
            </svg>
            抽奖配置管理
          </h1>
          <p class="page-subtitle">管理系统抽奖活动的配置规则和执行策略</p>
        </div>
      </div>
    </div>

    <!-- 统计卡片 -->
    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-icon">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M12 2L2 7l10 5 10-5-10-5z"/>
            <path d="M2 17l10 5 10-5"/>
            <path d="M2 12l10 5 10-5"/>
          </svg>
        </div>
        <div class="stat-content">
          <div class="stat-value">{{ statistics.total_configs || 0 }}</div>
          <div class="stat-label">总配置数</div>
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
          <div class="stat-value">{{ statistics.enabled_configs || 0 }}</div>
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
          <div class="stat-value">{{ statistics.today_lotteries || 0 }}</div>
          <div class="stat-label">今日抽奖</div>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-icon info">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
            <circle cx="8.5" cy="7" r="4"/>
            <path d="M20 8v6"/>
            <path d="M23 11h-6"/>
          </svg>
        </div>
        <div class="stat-content">
          <div class="stat-value">{{ statistics.today_winners || 0 }}</div>
          <div class="stat-label">今日中奖</div>
        </div>
      </div>
    </div>

    <!-- 操作栏 -->
    <div class="action-bar">
      <n-button class="btn-success" @click="handleAdd">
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
            <p class="card-subtitle">管理所有抽奖活动的配置规则</p>
          </div>
        </template>

        <n-data-table
          :columns="columns"
          :data="configs"
          :loading="loading"
          :pagination="pagination"
          :row-key="(row: LotteryConfigItem) => row.id || 0"
          :scroll-x="1400"
          striped
        />
      </n-card>
    </div>

    <!-- 添加/编辑配置模态框 -->
    <n-modal v-model:show="showAddModal" preset="dialog" title="抽奖配置">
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
        <n-form-item label="活动名称" path="name">
          <n-input v-model:value="formData.name" placeholder="请输入活动名称" />
        </n-form-item>

        <n-form-item label="启用状态" path="status">
          <n-switch
            v-model:value="formData.status"
            :checked-value="true"
            :unchecked-value="false"
            @update:value="(value) => { console.log('开关值变化:', value); formData.status = value }"
          />
          <span style="margin-left: 8px; color: #666;">
            {{ formData.status ? '启用' : '禁用' }}
          </span>
        </n-form-item>

        <n-form-item label="开始时间" path="start_time">
          <n-time-picker
            v-model:value="formData.start_time"
            format="HH:mm"
            value-format="HH:mm"
          />
        </n-form-item>

        <n-form-item label="每日次数" path="frequency">
          <n-input-number v-model:value="formData.frequency" :min="1" :max="1440" />
        </n-form-item>

        <n-form-item label="中奖人数" path="winner_count">
          <n-input-number v-model:value="formData.winner_count" :min="1" :max="100" />
        </n-form-item>

        <n-form-item label="奖励类型" path="reward_type">
          <n-radio-group v-model:value="formData.reward_type">
            <n-radio value="balance">余额</n-radio>
            <n-radio value="traffic">流量</n-radio>
          </n-radio-group>
        </n-form-item>

        <n-form-item label="奖励数量" path="reward_amount">
          <n-input-number
            v-model:value="formData.reward_amount"
            :min="0.01"
            :step="formData.reward_type === 'balance' ? 0.01 : 1"
            :precision="formData.reward_type === 'balance' ? 2 : 0"
          >
            <template #suffix>{{ formData.reward_type === 'balance' ? '元' : 'MB' }}</template>
          </n-input-number>
        </n-form-item>

        <n-form-item label="冷却轮次" path="cooldown_rounds">
          <n-input-number v-model:value="formData.cooldown_rounds" :min="0" :max="365" />
          <template #feedback>
            <span style="color: #666; font-size: 12px;">
              设置为3表示：中奖用户在最近3轮抽奖中不会重复中奖，0表示无冷却期
            </span>
          </template>
        </n-form-item>

        <!-- 参与条件说明 -->
        <n-form-item label="参与条件">
          <div style="color: #666; font-size: 14px; line-height: 1.5;">
            <div>✅ 用户账户未被封禁</div>
            <div>✅ 用户拥有有效套餐 (plan_id ≠ 0)</div>
            <div>✅ 当日有流量消耗记录</div>
            <div>✅ 不在冷却期内 (最近N轮抽奖中未中奖过)</div>
          </div>
        </n-form-item>

        <!-- Telegram 通知配置 -->
        <n-divider title-placement="left">
          📱 Telegram 通知设置
        </n-divider>

        <n-form-item label="启用TG通知">
          <n-switch
            v-model:value="formData.telegram_enabled"
            :checked-value="true"
            :unchecked-value="false"
            @update:value="(value) => {
              console.log('TG通知开关值变化:', value, '类型:', typeof value)
              formData.telegram_enabled = value
            }"
          />
          <span style="margin-left: 8px; color: #666;">
            {{ formData.telegram_enabled ? '启用' : '禁用' }}
          </span>
          <span style="margin-left: 8px; color: #999; font-size: 12px;">
            (当前值: {{ formData.telegram_enabled }})
          </span>
        </n-form-item>

        <n-form-item label="机器人Token" v-if="formData.telegram_enabled">
          <n-input
            v-model:value="formData.telegram_bot_token"
            placeholder="请输入Telegram Bot Token"
            type="password"
            show-password-on="click"
          />
          <template #feedback>
            <span style="color: #666; font-size: 12px;">
              从 @BotFather 获取的机器人Token
            </span>
          </template>
        </n-form-item>

        <n-form-item label="群组ID" v-if="formData.telegram_enabled">
          <n-input
            v-model:value="formData.telegram_chat_id"
            placeholder="请输入群组ID，如：-1001234567890"
          />
          <template #feedback>
            <span style="color: #666; font-size: 12px;">
              群组ID通常以-100开头的负数
            </span>
          </template>
        </n-form-item>
      </n-form>

      <template #action>
        <div class="modal-actions">
          <n-button class="btn-ghost" @click="showAddModal = false">取消</n-button>
          <n-button class="btn-success" :loading="saving" @click="handleSave">
            {{ editingConfig ? '更新' : '创建' }}
          </n-button>
        </div>
      </template>
    </n-modal>

    <!-- 删除确认模态框 -->
    <n-modal v-model:show="showDeleteModal" preset="dialog" title="确认删除">
      <div>确定要删除配置 "{{ deletingConfig?.name }}" 吗？此操作不可撤销。</div>
      <template #action>
        <div class="modal-actions">
          <n-button class="btn-ghost" @click="showDeleteModal = false">取消</n-button>
          <n-button class="btn-danger" :loading="deleting" @click="handleDelete">删除</n-button>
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
  NInput,
  NInputNumber,
  NSwitch,
  NTag,
  NRadioGroup,
  NRadio,
  NTimePicker,
  NDivider,
  type FormInst,
  type DataTableColumns
} from 'naive-ui'
import { useMessage } from '@/composables/useToast'
// import { LogoTelegram as TelegramIcon } from '@vicons/ionicons5'
import { adminApiClient, type AdminLotteryConfig, type AdminLotteryStatistics } from '@/api/admin'

// 类型定义
type LotteryConfigItem = AdminLotteryConfig

// 响应式数据
const loading = ref(true)
const saving = ref(false)
const deleting = ref(false)
const showAddModal = ref(false)
const showDeleteModal = ref(false)
const editingConfig = ref<LotteryConfigItem | null>(null)
const deletingConfig = ref<LotteryConfigItem | null>(null)

const configs = ref<LotteryConfigItem[]>([])
const statistics = ref<AdminLotteryStatistics>({
  total_configs: 0,
  enabled_configs: 0,
  balance_configs: 0,
  traffic_configs: 0,
  total_lotteries: 0,
  success_lotteries: 0,
  success_rate: 0,
  total_participants: 0,
  total_winners: 0,
  total_rewards: 0,
  total_rewards_formatted: '0.00',
  avg_participants: 0,
  avg_winners: 0,
  today_lotteries: 0,
  today_winners: 0,
  today_rewards: 0
})

const message = useMessage()
const formRef = ref<FormInst | null>(null)

// 表单数据
const formData = reactive({
  name: '',
  status: true,
  start_time: (() => {
    // 默认时间为10:00
    const defaultTime = new Date()
    defaultTime.setHours(10, 0, 0, 0)
    return defaultTime.getTime()
  })() as number,
  frequency: 1,
  winner_count: 1,
  reward_type: 'balance' as 'balance' | 'traffic',
  reward_amount: 1.00,
  cooldown_rounds: 7,
  // Telegram 通知配置
  telegram_enabled: false,
  telegram_bot_token: '',
  telegram_chat_id: ''
})

// 表单验证规则
const rules = {
  name: [
    { required: true, message: '请输入活动名称', trigger: 'blur' }
  ],
  start_time: [
    {
      required: true,
      validator: (_rule: any, value: any) => {
        if (!value) {
          return new Error('请选择开始时间')
        }
        // 如果是时间戳，转换为时间字符串验证
        if (typeof value === 'number') {
          const timeStr = new Date(value).toTimeString().substring(0, 5)
          if (!/^\d{2}:\d{2}$/.test(timeStr)) {
            return new Error('时间格式不正确')
          }
        } else if (typeof value === 'string') {
          if (!/^\d{2}:\d{2}$/.test(value)) {
            return new Error('时间格式不正确')
          }
        } else {
          return new Error('时间格式不正确')
        }
        return true
      },
      trigger: ['blur', 'change']
    }
  ],
  frequency: [
    { required: true, type: 'number' as const, min: 1, max: 1440, message: '每日次数必须在1-1440之间', trigger: 'blur' }
  ],
  winner_count: [
    { required: true, type: 'number' as const, min: 1, max: 100, message: '中奖人数必须在1-100之间', trigger: 'blur' }
  ],
  reward_amount: [
    { required: true, type: 'number' as const, min: 0.01, message: '奖励金额必须大于0.01', trigger: 'blur' }
  ]
}

// 分页配置
const pagination = reactive({
  page: 1,
  pageSize: 20,
  showSizePicker: true,
  pageSizes: [10, 20, 50, 100],
  onChange: (page: number) => {
    pagination.page = page
  },
  onUpdatePageSize: (pageSize: number) => {
    pagination.pageSize = pageSize
    pagination.page = 1
  }
})

// 表格列定义
const columns: DataTableColumns<LotteryConfigItem> = [
  {
    title: 'ID',
    key: 'id',
    width: 80
  },
  {
    title: '活动名称',
    key: 'name',
    width: 150
  },
  {
    title: '状态',
    key: 'status',
    width: 80,
    render(row) {
      return h(NTag, {
        type: row.status ? 'success' : 'default'
      }, {
        default: () => row.status ? '启用' : '禁用'
      })
    }
  },
  {
    title: '开始时间',
    key: 'start_time',
    width: 100
  },
  {
    title: '每日次数',
    key: 'frequency',
    width: 100,
    render(row) {
      return `${row.frequency} 次`
    }
  },
  {
    title: '中奖人数',
    key: 'winner_count',
    width: 100,
    render(row) {
      return `${row.winner_count} 人`
    }
  },
  {
    title: '奖励类型',
    key: 'reward_type',
    width: 100,
    render(row) {
      return h(NTag, {
        type: row.reward_type === 'balance' ? 'info' : 'success'
      }, {
        default: () => row.reward_type === 'balance' ? '余额' : '流量'
      })
    }
  },
  {
    title: '奖励金额',
    key: 'reward_amount_formatted',
    width: 100,
    render(row) {
      if (row.reward_type === 'balance') {
        return `${row.reward_amount_formatted || '0.00'} 元`
      } else {
        // 流量类型，将字节转换为MB显示
        const mb = Math.round((row.reward_amount || 0) / (1024 * 1024))
        return `${mb} MB`
      }
    }
  },
  {
    title: '冷却轮次',
    key: 'cooldown_rounds',
    width: 100,
    render(row) {
      return `${row.cooldown_rounds} 轮`
    }
  },
  {
    title: '参与条件',
    key: 'participation_rules',
    width: 120,
    render() {
      return '有效套餐 + 当日流量'
    }
  },
  {
    title: '操作',
    key: 'actions',
    width: 200,
    fixed: 'right',
    render(row) {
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
          onClick: () => handleExecute(row)
        }, { default: () => '执行' }),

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

// 重置表单
const resetForm = () => {
  formData.name = ''
  formData.status = true

  // 设置默认时间为10:00
  const defaultTime = new Date()
  defaultTime.setHours(10, 0, 0, 0)
  formData.start_time = defaultTime.getTime()

  formData.frequency = 1
  formData.winner_count = 1
  formData.reward_type = 'balance'
  formData.reward_amount = 1.00
  formData.cooldown_rounds = 7

  // 重置Telegram配置
  formData.telegram_enabled = false
  formData.telegram_bot_token = ''
  formData.telegram_chat_id = ''
}

// 加载配置列表
const loadConfigs = async () => {
  loading.value = true
  try {
    configs.value = await adminApiClient.getLotteryConfigs()
  } catch (error: any) {
    console.error('加载配置失败:', error)
    message.error(error.response?.data?.message || '加载配置失败')
    configs.value = [] // 确保有默认值
  } finally {
    loading.value = false
  }
}

// 加载统计数据
const loadStatistics = async () => {
  try {
    const stats = await adminApiClient.getLotteryStatistics()
    statistics.value = { ...statistics.value, ...stats }
  } catch (error: any) {
    console.error('加载统计失败:', error)
    message.error(error.response?.data?.message || '加载统计失败')
    // 保持默认值，不修改statistics
  }
}

// 添加配置
const handleAdd = () => {
  editingConfig.value = null
  resetForm()
  showAddModal.value = true
}

// 编辑配置
const handleEdit = (config: LotteryConfigItem) => {
  editingConfig.value = config
  formData.name = config.name

  // 调试：查看原始status值
  console.log('原始status值:', config.status, '类型:', typeof config.status)

  // 确保status是布尔类型
  formData.status = Boolean(config.status)

  console.log('转换后status值:', formData.status, '类型:', typeof formData.status)

  // 处理时间格式：将 "HH:mm:ss" 或 "HH:mm" 转换为时间戳
  if (config.start_time) {
    const timeStr = config.start_time.length > 5 ? config.start_time.substring(0, 5) : config.start_time
    const [hours, minutes] = timeStr.split(':').map(Number)
    const today = new Date()
    today.setHours(hours, minutes, 0, 0)
    formData.start_time = today.getTime()
  } else {
    // 如果没有时间，设置默认时间为10:00
    const defaultTime = new Date()
    defaultTime.setHours(10, 0, 0, 0)
    formData.start_time = defaultTime.getTime()
  }

  formData.frequency = config.frequency
  formData.winner_count = config.winner_count
  formData.reward_type = config.reward_type

  // 根据奖励类型处理奖励数量的显示
  if (config.reward_type === 'traffic') {
    // 流量类型：将字节转换为MB显示
    formData.reward_amount = Math.round((config.reward_amount || 0) / (1024 * 1024))
  } else {
    // 余额类型：使用原始数值（分转元）
    formData.reward_amount = (config.reward_amount || 0) / 100
  }

  formData.cooldown_rounds = config.cooldown_rounds

  // 处理Telegram配置
  console.log('编辑配置 - 原始TG数据:', {
    telegram_enabled: config.telegram_enabled,
    telegram_bot_token: config.telegram_bot_token,
    telegram_chat_id: config.telegram_chat_id
  })

  formData.telegram_enabled = Boolean(config.telegram_enabled)
  formData.telegram_bot_token = config.telegram_bot_token || ''
  formData.telegram_chat_id = config.telegram_chat_id || ''

  console.log('编辑配置 - 转换后TG数据:', {
    telegram_enabled: formData.telegram_enabled,
    telegram_bot_token: formData.telegram_bot_token,
    telegram_chat_id: formData.telegram_chat_id
  })

  showAddModal.value = true
}

// 保存配置
const handleSave = async () => {
  if (!formRef.value) return

  try {
    await formRef.value.validate()
  } catch (error) {
    return
  }

  saving.value = true
  try {
    // 根据奖励类型处理奖励数量
    let rewardAmount = formData.reward_amount
    if (formData.reward_type === 'traffic') {
      // 流量类型：将MB转换为字节
      rewardAmount = formData.reward_amount * 1024 * 1024
    }
    // 余额类型保持原值（前端输入的是元，后端会自动转换为分）

    // 将时间戳转换为 HH:mm 格式
    const timeStr = formData.start_time ?
      new Date(formData.start_time).toTimeString().substring(0, 5) :
      '10:00'

    const data = {
      name: formData.name,
      status: formData.status,
      start_time: timeStr,
      frequency: formData.frequency,
      winner_count: formData.winner_count,
      reward_type: formData.reward_type,
      reward_amount: rewardAmount,
      cooldown_rounds: formData.cooldown_rounds,
      // Telegram 通知配置
      telegram_enabled: formData.telegram_enabled,
      telegram_bot_token: formData.telegram_bot_token,
      telegram_chat_id: formData.telegram_chat_id
    }

    console.log('保存配置 - 提交数据:', data)

    if (editingConfig.value) {
      await adminApiClient.updateLotteryConfig(editingConfig.value.id!, data)
      message.success('配置更新成功')
    } else {
      await adminApiClient.createLotteryConfig(data)
      message.success('配置创建成功')
    }

    showAddModal.value = false
    editingConfig.value = null
    await loadConfigs()
    await loadStatistics()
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
    await adminApiClient.deleteLotteryConfig(deletingConfig.value.id!)
    message.success('配置删除成功')
    showDeleteModal.value = false
    deletingConfig.value = null
    await loadConfigs()
    await loadStatistics()
  } catch (error: any) {
    console.error('删除配置失败:', error)
    console.error('错误响应数据:', error.response?.data)
    console.error('错误状态码:', error.response?.status)
    console.error('错误状态文本:', error.response?.statusText)
    message.error(error.response?.data?.message || '删除配置失败')
  } finally {
    deleting.value = false
  }
}

// 执行抽奖
const handleExecute = async (config: LotteryConfigItem) => {
  if (!config.id) return

  try {
    const result = await adminApiClient.executeLottery(config.id)
    message.success(`抽奖执行成功！参与: ${result.participants}人，中奖: ${result.winners}人`)
    await loadStatistics()
  } catch (error: any) {
    console.error('执行抽奖失败:', error)
    message.error(error.response?.data?.message || '执行抽奖失败')
  }
}



onMounted(() => {
  loadConfigs()
  loadStatistics()
})
</script>

<style scoped>
@import '@/styles/components/buttons.scss';

.admin-lottery-config {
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

.stat-icon {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f0f0f0;
  color: #666;
}

.stat-icon.success {
  background: #f0f9ff;
  color: #0ea5e9;
}

.stat-icon.warning {
  background: #fffbeb;
  color: #f59e0b;
}

.stat-icon.info {
  background: #f0f9ff;
  color: #3b82f6;
}

.stat-content {
  flex: 1;
}

.stat-value {
  font-size: 24px;
  font-weight: 600;
  color: #1f2937;
  margin-bottom: 4px;
}

.stat-label {
  font-size: 14px;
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

.config-form {
  margin-top: 16px;
}

.modal-actions {
  display: flex;
  gap: 12px;
  justify-content: flex-end;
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
    margin: 0 16px 24px 16px;
  }

  .config-list {
    margin: 0 16px;
  }
}
</style>
