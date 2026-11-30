<template>
  <div class="config-form">
    <n-form
      ref="formRef"
      :model="formData"
      :rules="rules"
      label-placement="top"
      size="medium"
    >
      <!-- 基本信息 -->
      <div class="form-section">
        <h3 class="section-title">基本信息</h3>

        <div class="form-row">
          <n-form-item label="配置名称" path="name" class="form-item-half">
            <n-input
              v-model:value="formData.name"
              placeholder="请输入配置名称"
              maxlength="100"
            />
          </n-form-item>

          <n-form-item label="目标倍率" path="target_rate" class="form-item-half">
            <n-input-number
              v-model:value="formData.target_rate"
              :min="0.01"
              :max="100"
              :step="0.1"
              :precision="2"
              placeholder="请输入倍率"
              style="width: 100%"
            />
          </n-form-item>
        </div>

        <n-form-item label="描述信息" path="description">
          <n-input
            v-model:value="formData.description"
            type="textarea"
            placeholder="请输入配置描述（可选）"
            :rows="2"
            maxlength="500"
          />
        </n-form-item>
      </div>

      <!-- 时间配置 -->
      <div class="form-section">
        <h3 class="section-title">时间配置</h3>

        <div class="form-row">
          <n-form-item label="开始时间" path="start_time" class="form-item-half">
            <n-time-picker
              v-model:value="startTimeValue"
              placeholder="选择开始时间"
              format="HH:mm:ss"
              style="width: 100%"
            />
          </n-form-item>

          <n-form-item label="结束时间" path="end_time" class="form-item-half">
            <n-time-picker
              v-model:value="endTimeValue"
              placeholder="选择结束时间"
              format="HH:mm:ss"
              style="width: 100%"
            />
          </n-form-item>
        </div>

        <n-form-item label="生效星期" path="days_of_week">
          <n-checkbox-group v-model:value="selectedDays">
            <div class="days-grid">
              <n-checkbox value="1">周一</n-checkbox>
              <n-checkbox value="2">周二</n-checkbox>
              <n-checkbox value="3">周三</n-checkbox>
              <n-checkbox value="4">周四</n-checkbox>
              <n-checkbox value="5">周五</n-checkbox>
              <n-checkbox value="6">周六</n-checkbox>
              <n-checkbox value="7">周日</n-checkbox>
            </div>
          </n-checkbox-group>
          <div class="form-help">
            支持跨天时间段（如23:00-06:00）
          </div>
        </n-form-item>
      </div>

      <!-- 节点筛选与高级选项 -->
      <div class="form-section">
        <h3 class="section-title">节点筛选与选项</h3>

        <n-form-item label="筛选方式" path="node_filter">
          <n-radio-group v-model:value="formData.node_filter">
            <div class="radio-grid">
              <n-radio value="all">所有节点</n-radio>
              <n-radio value="include">包含指定</n-radio>
              <n-radio value="exclude">排除指定</n-radio>
            </div>
          </n-radio-group>
        </n-form-item>

        <n-form-item
          v-if="formData.node_filter !== 'all'"
          label="选择节点"
          path="node_ids"
        >
          <n-select
            v-model:value="formData.node_ids"
            multiple
            placeholder="请选择节点"
            :options="nodeOptions"
            filterable
            tag
            style="width: 100%"
          />
          <div class="form-help">
            {{ formData.node_filter === 'include' ? '只对选中的节点生效' : '对除选中节点外的所有节点生效' }}
          </div>
        </n-form-item>

        <div class="form-row">
          <n-form-item label="备份设置" class="form-item-half">
            <n-checkbox v-model:checked="formData.backup_enabled">
              自动备份原始倍率
            </n-checkbox>
          </n-form-item>

          <n-form-item label="恢复设置" class="form-item-half">
            <n-checkbox v-model:checked="formData.auto_restore">
              时间结束后自动恢复
            </n-checkbox>
          </n-form-item>
        </div>

        <n-form-item label="通知设置">
          <n-checkbox v-model:checked="formData.telegram_notify_enabled">
            启用 Telegram 通知（使用抽奖系统的机器人配置）
          </n-checkbox>
        </n-form-item>
      </div>
    </n-form>

    <!-- 操作按钮 -->
    <div class="form-actions">
      <n-button @click="handleCancel" class="btn-secondary">取消</n-button>
      <n-button @click="handleSave" :loading="saving" class="btn-primary">
        {{ config ? '更新配置' : '创建配置' }}
      </n-button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue'
import {
  NForm,
  NFormItem,
  NInput,
  NInputNumber,
  NTimePicker,
  NRadioGroup,
  NRadio,
  NSelect,
  NCheckbox,
  NCheckboxGroup,
  NSpace,
  NButton,
  type FormInst,
  type FormRules
} from 'naive-ui'
import { useMessage } from '@/composables/useToast'
import type { TrafficRateConfig, ServerNode, NodeSelection } from '@/api/admin'

// Props
interface Props {
  config?: TrafficRateConfig | null
  nodes: ServerNode[]
}

const props = withDefaults(defineProps<Props>(), {
  config: null,
  nodes: () => []
})

// Emits
const emit = defineEmits<{
  save: [config: TrafficRateConfig]
  cancel: []
}>()

// 响应式数据
const formRef = ref<FormInst>()
const saving = ref(false)
const message = useMessage()

// 表单数据
const formData = ref<TrafficRateConfig>({
  name: '',
  status: true,
  start_time: '',
  end_time: '',
  days_of_week: '1,2,3,4,5,6,7',
  target_rate: 1.0,
  node_filter: 'all',
  node_ids: [],
  backup_enabled: true,
  auto_restore: true,
  description: '',
  telegram_notify_enabled: false
})

// 时间值（TimePicker需要时间戳格式）
const startTimeValue = ref<number | null>(null)
const endTimeValue = ref<number | null>(null)
// 星期选择
const selectedDays = ref<string[]>(['1', '2', '3', '4', '5', '6', '7'])

// 节点选项
const nodeOptions = computed(() => {
  return props.nodes.map(node => ({
    label: `${node.name} (${node.type}) - 当前倍率: ${node.rate}x`,
    value: {
      server_type: node.server_type,
      server_id: node.id
    }
  }))
})

// 表单验证规则
const rules: FormRules = {
  name: [
    { required: true, message: '请输入配置名称', trigger: 'blur' },
    { min: 2, max: 100, message: '配置名称长度应在2-100字符之间', trigger: 'blur' }
  ],
  start_time: [
    { required: true, message: '请选择开始时间', trigger: 'change' }
  ],
  end_time: [
    { required: true, message: '请选择结束时间', trigger: 'change' }
  ],
  days_of_week: [
    {
      validator: (rule, value) => {
        if (!selectedDays.value || selectedDays.value.length === 0) {
          return new Error('请至少选择一个生效星期')
        }
        return true
      },
      trigger: 'change'
    }
  ],
  target_rate: [
    {
      validator: (rule, value) => {
        // 检查是否为空
        if (value === null || value === undefined || value === '') {
          return new Error('请输入目标倍率')
        }

        const num = Number(value)
        if (isNaN(num)) {
          return new Error('请输入有效的数字')
        }
        if (num < 0.01 || num > 100) {
          return new Error('倍率应在0.01-100之间')
        }
        return true
      },
      trigger: 'blur'
    }
  ],
  node_filter: [
    { required: true, message: '请选择筛选方式', trigger: 'change' }
  ],
  node_ids: [
    {
      validator: (rule, value) => {
        if (formData.value.node_filter !== 'all' && (!value || value.length === 0)) {
          return new Error('请选择至少一个节点')
        }
        // 验证节点格式
        if (value && Array.isArray(value)) {
          for (const node of value) {
            if (!node.server_type || !node.server_id) {
              return new Error('节点格式不正确')
            }
          }
        }
        return true
      },
      trigger: 'change'
    }
  ]
}

// 时间转换工具函数
const timeStringToTimestamp = (timeStr: string): number | null => {
  if (!timeStr) return null
  const today = new Date()
  const [hours, minutes, seconds] = timeStr.split(':').map(Number)
  today.setHours(hours, minutes, seconds || 0, 0)
  return today.getTime()
}

const timestampToTimeString = (timestamp: number): string => {
  if (!timestamp) return ''
  const date = new Date(timestamp)
  return date.toTimeString().slice(0, 8) // HH:mm:ss
}

// 监听时间值变化，转换为字符串格式
watch(startTimeValue, (newVal) => {
  if (newVal && formData.value) {
    formData.value.start_time = timestampToTimeString(newVal)
  }
})

watch(endTimeValue, (newVal) => {
  if (newVal && formData.value) {
    formData.value.end_time = timestampToTimeString(newVal)
  }
})

// 重置表单
const resetForm = () => {
  formData.value = {
    name: '',
    status: true,
    start_time: '',
    end_time: '',
    days_of_week: '1,2,3,4,5,6,7',
    target_rate: 1.0,
    node_filter: 'all',
    node_ids: [],
    backup_enabled: true,
    auto_restore: true,
    description: ''
  }
  startTimeValue.value = null
  endTimeValue.value = null
  selectedDays.value = ['1', '2', '3', '4', '5', '6', '7']
}

// 监听星期选择变化
watch(selectedDays, (newVal) => {
  try {
    if (newVal && Array.isArray(newVal) && formData.value) {
      formData.value.days_of_week = newVal.join(',')
    }
  } catch (error) {
    console.error('星期选择变化处理错误:', error)
  }
})

// 监听配置变化
watch(() => props.config, (newConfig) => {
  try {
    if (newConfig && typeof newConfig === 'object' && newConfig.id) {
      formData.value = { ...newConfig }
      startTimeValue.value = newConfig.start_time ? timeStringToTimestamp(newConfig.start_time) : null
      endTimeValue.value = newConfig.end_time ? timeStringToTimestamp(newConfig.end_time) : null
      selectedDays.value = newConfig.days_of_week ? newConfig.days_of_week.split(',') : ['1', '2', '3', '4', '5', '6', '7']
    } else {
      resetForm()
    }
  } catch (error) {
    console.error('配置变化处理错误:', error)
    resetForm()
  }
}, { immediate: true })

// 处理保存
const handleSave = async () => {
  try {
    await formRef.value?.validate()

    // 验证时间格式
    if (!formData.value.start_time || !formData.value.end_time) {
      message.error('请选择开始时间和结束时间')
      return
    }

    // 验证星期选择
    if (!selectedDays.value || selectedDays.value.length === 0) {
      message.error('请至少选择一个生效星期')
      return
    }

    saving.value = true
    emit('save', { ...formData.value })
  } catch (error) {
    message.error('请检查表单填写是否正确')
  } finally {
    saving.value = false
  }
}

// 处理取消
const handleCancel = () => {
  emit('cancel')
}

// 初始化
onMounted(() => {
  if (!props.config) {
    resetForm()
  }
})
</script>

<style scoped>
.config-form {
  max-width: 600px;
  margin: 0 auto;
}

.form-section {
  margin-bottom: 24px;
  padding-bottom: 20px;
  border-bottom: 1px solid #f0f0f0;
}

.form-section:last-of-type {
  border-bottom: none;
  margin-bottom: 20px;
}

.section-title {
  font-size: 16px;
  font-weight: 600;
  color: #1a1a1a;
  margin: 0 0 16px 0;
  display: flex;
  align-items: center;
  gap: 8px;
}

.section-title::before {
  content: '';
  width: 4px;
  height: 16px;
  background: #1890ff;
  border-radius: 2px;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

.form-item-half {
  margin-bottom: 0;
}

.days-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 8px;
}

.radio-grid {
  display: flex;
  gap: 16px;
}

.form-help {
  font-size: 12px;
  color: #666;
  margin-top: 4px;
  line-height: 1.4;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding-top: 20px;
  border-top: 1px solid #f0f0f0;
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

/* 移动端适配 */
@media (max-width: 768px) {
  .config-form {
    max-width: none;
  }

  .form-row {
    grid-template-columns: 1fr;
    gap: 0;
  }

  .form-item-half {
    margin-bottom: 24px;
  }

  .days-grid {
    grid-template-columns: repeat(2, 1fr);
  }

  .radio-grid {
    flex-direction: column;
    gap: 8px;
  }

  .form-actions {
    flex-direction: column-reverse;
  }
}
</style>
