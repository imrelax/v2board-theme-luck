<template>
  <n-modal
    :show="visible"
    @update:show="updateVisible"
    :mask-closable="false"
    :close-on-esc="false"
    class="plan-modal"
    style="width: 95vw; max-width: 1200px;"
  >
    <div class="plan-modal-container">
      <!-- 现代化头部 -->
      <div class="plan-modal-header">
        <div class="header-left">
          <div class="plan-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
              <path d="M9 9h6v6H9z"/>
            </svg>
          </div>
          <div class="header-info">
            <h2 class="modal-title">{{ isEdit ? '编辑套餐' : '新增套餐' }}</h2>
            <p class="modal-subtitle">{{ isEdit ? '修改套餐配置和价格信息' : '创建新的套餐配置' }}</p>
          </div>
        </div>
        <div class="header-actions">
          <button class="action-btn secondary" @click="handleCancel">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="18" y1="6" x2="6" y2="18"/>
              <line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
            取消
          </button>
          <button class="action-btn primary" :disabled="saving" @click="handleSave">
            <svg v-if="!saving" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="20,6 9,17 4,12"/>
            </svg>
            <div v-else class="loading-spinner"></div>
            {{ saving ? '保存中...' : (isEdit ? '保存更改' : '创建套餐') }}
          </button>
        </div>
      </div>

      <!-- 标签页导航 -->
      <div class="plan-tabs">
        <button
          v-for="tab in tabs"
          :key="tab.key"
          class="tab-btn"
          :class="{ active: activeTab === tab.key }"
          @click="activeTab = tab.key"
        >
          <component :is="tab.icon" class="tab-icon" />
          <span class="tab-label">{{ tab.label }}</span>
          <span v-if="tab.badge" class="tab-badge">{{ tab.badge }}</span>
        </button>
      </div>

      <!-- 表单内容 -->
      <div class="plan-modal-content">
        <n-form
          ref="formRef"
          :model="formData"
          :rules="rules"
          label-placement="top"
          class="plan-form"
        >
          <!-- 基本信息标签页 -->
          <div v-show="activeTab === 'basic'" class="tab-content">
            <div class="form-grid">
              <!-- 基本信息与规格配置 -->
              <div class="form-card">
                <div class="card-header">
                  <h3 class="card-title">基本信息</h3>
                  <p class="card-subtitle">设置套餐的基本信息和规格参数</p>
                </div>
                <div class="card-content">
                  <div class="form-row">
                    <n-form-item label="套餐名称" path="name" class="form-item-full">
                      <n-input
                        v-model:value="formData.name"
                        placeholder="请输入套餐名称"
                        size="large"
                      />
                    </n-form-item>
                  </div>

                  <div class="form-row">
                    <n-form-item label="权限组" path="group_id" class="form-item-half">
                      <n-select
                        v-model:value="formData.group_id"
                        :options="groupOptions"
                        placeholder="请选择权限组"
                        :loading="loadingGroups"
                        size="large"
                      />
                    </n-form-item>

                    <n-form-item label="流量配额" path="transfer_enable" class="form-item-half">
                      <n-input-number
                        v-model:value="formData.transfer_enable"
                        placeholder="流量大小"
                        :min="0"
                        size="large"
                        style="width: 100%"
                      >
                        <template #suffix>GB</template>
                      </n-input-number>
                    </n-form-item>
                  </div>

                  <div class="form-row">
                    <n-form-item label="设备限制" path="device_limit" class="form-item-half">
                      <n-input-number
                        v-model:value="formData.device_limit"
                        placeholder="0为不限制"
                        :min="0"
                        size="large"
                        style="width: 100%"
                      >
                        <template #suffix>台</template>
                      </n-input-number>
                    </n-form-item>

                    <n-form-item label="速度限制" path="speed_limit" class="form-item-half">
                      <n-input-number
                        v-model:value="formData.speed_limit"
                        placeholder="0为不限制"
                        :min="0"
                        size="large"
                        style="width: 100%"
                      >
                        <template #suffix>Mbps</template>
                      </n-input-number>
                    </n-form-item>
                  </div>

                  <div class="form-row">
                    <n-form-item label="用户容量" path="capacity_limit" class="form-item-half">
                      <n-input-number
                        v-model:value="formData.capacity_limit"
                        placeholder="0为不限制"
                        :min="0"
                        size="large"
                        style="width: 100%"
                      >
                        <template #suffix>人</template>
                      </n-input-number>
                    </n-form-item>

                    <n-form-item label="购买限制" path="purchase_limit_count" class="form-item-half">
                      <n-input-number
                        v-model:value="formData.purchase_limit_count"
                        placeholder="0为不限制"
                        :min="0"
                        size="large"
                        style="width: 100%"
                      >
                        <template #suffix>次</template>
                      </n-input-number>
                    </n-form-item>
                  </div>

                  <div class="form-row">
                    <n-form-item label="重置流量方式" path="reset_traffic_method" class="form-item-full">
                      <n-select
                        v-model:value="formData.reset_traffic_method"
                        :options="resetMethodOptions"
                        placeholder="请选择重置流量方式"
                        size="large"
                      />
                    </n-form-item>
                  </div>
                </div>
              </div>


            </div>
          </div>

          <!-- 套餐描述标签页 -->
          <div v-show="activeTab === 'description'" class="tab-content">
            <div class="form-grid">
              <div class="form-card description-card">
                <div class="card-header">
                  <h3 class="card-title">套餐描述</h3>
                  <p class="card-subtitle">详细描述套餐特色和优势，支持HTML模板</p>
                </div>
                <div class="card-content">
                  <div class="content-editor-wrapper">
                    <div class="editor-toggle">
                      <button
                        class="toggle-btn"
                        :class="{ active: editorMode === 'simple' }"
                        @click="editorMode = 'simple'"
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                          <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                          <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                        </svg>
                        简单编辑
                      </button>
                      <button
                        class="toggle-btn"
                        :class="{ active: editorMode === 'html' }"
                        @click="editorMode = 'html'"
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                          <polyline points="16,18 22,12 16,6"/>
                          <polyline points="8,6 2,12 8,18"/>
                        </svg>
                        HTML模板
                      </button>
                      <button
                        class="toggle-btn"
                        :class="{ active: editorMode === 'preview' }"
                        @click="editorMode = 'preview'"
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                          <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                          <circle cx="12" cy="12" r="3"/>
                        </svg>
                        实时预览
                      </button>
                    </div>

                    <!-- 简单编辑模式 -->
                    <n-input
                      v-if="editorMode === 'simple'"
                      v-model:value="formData.content"
                      type="textarea"
                      placeholder="请输入套餐描述，支持Markdown格式&#10;&#10;示例：&#10;✅ 全球高速节点&#10;✅ 24小时技术支持&#10;✅ 无限制使用&#10;✅ 稳定可靠连接"
                      :rows="15"
                      size="large"
                    />

                    <!-- HTML模板编辑模式 -->
                    <HtmlTemplateEditor
                      v-else-if="editorMode === 'html'"
                      v-model="formData.content"
                    />

                    <!-- 实时预览模式 -->
                    <div v-else-if="editorMode === 'preview'" class="preview-container">
                      <div v-if="formData.content" class="preview-content" v-html="formData.content"></div>
                      <div v-else class="preview-empty">
                        <div class="empty-icon">
                          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                            <circle cx="12" cy="12" r="3"/>
                          </svg>
                        </div>
                        <h3>暂无内容</h3>
                        <p>请先在"简单编辑"或"HTML模板"中输入内容</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>



          <!-- 价格设置标签页 -->
          <div v-show="activeTab === 'pricing'" class="tab-content">
            <div class="form-grid">
              <!-- 周期性价格 -->
              <div class="form-card">
                <div class="card-header">
                  <h3 class="card-title">周期性价格</h3>
                  <p class="card-subtitle">设置不同订阅周期的价格</p>
                </div>
                <div class="card-content">
                  <div class="price-grid">
                    <div class="price-item">
                      <n-form-item label="月付" path="month_price">
                        <n-input-number
                          v-model:value="formData.month_price"
                          placeholder="0.00"
                          :min="0"
                          :precision="2"
                          size="large"
                          style="width: 100%"
                        >
                          <template #prefix>¥</template>
                        </n-input-number>
                      </n-form-item>
                    </div>

                    <div class="price-item">
                      <n-form-item label="季付" path="quarter_price">
                        <n-input-number
                          v-model:value="formData.quarter_price"
                          placeholder="0.00"
                          :min="0"
                          :precision="2"
                          size="large"
                          style="width: 100%"
                        >
                          <template #prefix>¥</template>
                        </n-input-number>
                      </n-form-item>
                    </div>

                    <div class="price-item">
                      <n-form-item label="半年" path="half_year_price">
                        <n-input-number
                          v-model:value="formData.half_year_price"
                          placeholder="0.00"
                          :min="0"
                          :precision="2"
                          size="large"
                          style="width: 100%"
                        >
                          <template #prefix>¥</template>
                        </n-input-number>
                      </n-form-item>
                    </div>

                    <div class="price-item">
                      <n-form-item label="年付" path="year_price">
                        <n-input-number
                          v-model:value="formData.year_price"
                          placeholder="0.00"
                          :min="0"
                          :precision="2"
                          size="large"
                          style="width: 100%"
                        >
                          <template #prefix>¥</template>
                        </n-input-number>
                      </n-form-item>
                    </div>

                    <div class="price-item">
                      <n-form-item label="两年" path="two_year_price">
                        <n-input-number
                          v-model:value="formData.two_year_price"
                          placeholder="0.00"
                          :min="0"
                          :precision="2"
                          size="large"
                          style="width: 100%"
                        >
                          <template #prefix>¥</template>
                        </n-input-number>
                      </n-form-item>
                    </div>

                    <div class="price-item">
                      <n-form-item label="三年" path="three_year_price">
                        <n-input-number
                          v-model:value="formData.three_year_price"
                          placeholder="0.00"
                          :min="0"
                          :precision="2"
                          size="large"
                          style="width: 100%"
                        >
                          <template #prefix>¥</template>
                        </n-input-number>
                      </n-form-item>
                    </div>
                  </div>
                </div>
              </div>

              <!-- 特殊价格 -->
              <div class="form-card">
                <div class="card-header">
                  <h3 class="card-title">特殊价格</h3>
                  <p class="card-subtitle">一次性购买和重置包价格</p>
                </div>
                <div class="card-content">
                  <div class="form-row">
                    <n-form-item label="一次性价格" path="onetime_price" class="form-item-half">
                      <n-input-number
                        v-model:value="formData.onetime_price"
                        placeholder="0.00"
                        :min="0"
                        :precision="2"
                        size="large"
                        style="width: 100%"
                      >
                        <template #prefix>¥</template>
                      </n-input-number>
                    </n-form-item>

                    <n-form-item label="重置包价格" path="reset_price" class="form-item-half">
                      <n-input-number
                        v-model:value="formData.reset_price"
                        placeholder="0.00"
                        :min="0"
                        :precision="2"
                        size="large"
                        style="width: 100%"
                      >
                        <template #prefix>¥</template>
                      </n-input-number>
                    </n-form-item>
                  </div>
                </div>
              </div>


            </div>
          </div>


        </n-form>
      </div>
    </div>
  </n-modal>
</template>

<script setup lang="ts">
import { ref, computed, watch, h } from 'vue'
import { type FormInst, type FormRules } from 'naive-ui'
import { useMessage } from '@/composables/useToast'
import { adminApiClient, type Plan, type CreatePlanRequest, type UpdatePlanRequest } from '@/api/admin'
import HtmlTemplateEditor from './HtmlTemplateEditor.vue'

// Props
interface Props {
  visible: boolean
  plan?: Plan | null
}

const props = defineProps<Props>()

// Emits
const emit = defineEmits<{
  'update:visible': [value: boolean]
  'success': []
}>()

// 响应式数据
const formRef = ref<FormInst | null>(null)
const message = useMessage()
const saving = ref(false)
const loadingGroups = ref(false)
const groupOptions = ref<Array<{ label: string; value: number }>>([])
const activeTab = ref('basic')
const editorMode = ref('simple') // 'simple' | 'html' | 'preview'





// 图标组件
const InfoIcon = () => h('svg', {
  width: 18,
  height: 18,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  'stroke-width': 2
}, [
  h('rect', { x: 3, y: 3, width: 18, height: 18, rx: 2, ry: 2 }),
  h('path', { d: 'M9 9h6v6H9z' }),
  h('path', { d: 'M9 1v4' }),
  h('path', { d: 'M15 1v4' })
])



const DollarIcon = () => h('svg', {
  width: 18,
  height: 18,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  'stroke-width': 2
}, [
  h('line', { x1: 12, y1: 1, x2: 12, y2: 23 }),
  h('path', { d: 'M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6' })
])

// 图标组件
const DescriptionIcon = () => h('svg', {
  width: 18,
  height: 18,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  'stroke-width': 2
}, [
  h('path', { d: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z' }),
  h('polyline', { points: '14,2 14,8 20,8' }),
  h('line', { x1: 16, y1: 13, x2: 8, y2: 13 }),
  h('line', { x1: 16, y1: 17, x2: 8, y2: 17 }),
  h('polyline', { points: '10,9 9,9 8,9' })
])

// 标签页配置
const tabs = ref([
  {
    key: 'basic',
    label: '基本信息',
    icon: InfoIcon,
    badge: null
  },
  {
    key: 'description',
    label: '套餐描述',
    icon: DescriptionIcon,
    badge: null
  },
  {
    key: 'pricing',
    label: '价格设置',
    icon: DollarIcon,
    badge: null
  }
])

// 计算属性
const isEdit = computed(() => !!props.plan)



// 表单数据
const formData = ref<CreatePlanRequest>({
  name: '',
  content: '',
  group_id: 1,
  transfer_enable: 0,
  device_limit: 0,
  month_price: 0,
  quarter_price: 0,
  half_year_price: 0,
  year_price: 0,
  two_year_price: 0,
  three_year_price: 0,
  onetime_price: 0,
  reset_price: 0,
  reset_traffic_method: null,
  capacity_limit: 0,
  speed_limit: 0,
  purchase_limit_count: 0
})

// 重置流量方式选项（与umi.js保持一致）
const resetMethodOptions = [
  { label: '跟随系统设置', value: null },
  { label: '每月1号', value: 0 },
  { label: '按月重置', value: 1 },
  { label: '不重置', value: 2 },
  { label: '每年1月1日', value: 3 },
  { label: '按年重置', value: 4 }
]

// 表单验证规则
const rules: FormRules = {
  name: [
    { required: true, message: '请输入套餐名称', trigger: 'blur' }
  ],
  group_id: [
    { required: true, type: 'number', message: '请选择权限组', trigger: 'change' }
  ],
  transfer_enable: [
    { required: true, type: 'number', message: '请输入流量大小', trigger: 'blur' }
  ]
}

// 监听visible变化
watch(() => props.visible, (newVal) => {
  if (newVal) {
    loadServerGroups()
    if (props.plan) {
      // 编辑模式，填充表单数据，将价格从分转换为元
      const planData = { ...props.plan } as Record<string, any>

      // 价格字段从分转换为元
      const priceFields = ['month_price', 'quarter_price', 'half_year_price', 'year_price', 'two_year_price', 'three_year_price', 'onetime_price', 'reset_price']
      priceFields.forEach(field => {
        if (planData[field] !== null && planData[field] !== undefined) {
          planData[field] = planData[field] / 100
        }
      })

      // 移除show字段，因为销售状态在外部表格中管理
      if ('show' in planData) {
        delete planData.show
      }

      Object.assign(formData.value, planData)
    } else {
      // 新增模式，重置表单
      resetForm()
    }
  }
})

// 方法
const updateVisible = (value: boolean) => {
  emit('update:visible', value)
}

const loadServerGroups = async () => {
  try {
    loadingGroups.value = true
    const groups = await adminApiClient.getServerGroups()
    groupOptions.value = groups.map(group => ({
      label: group.name,
      value: group.id
    }))
  } catch (error: any) {
    message.error(`加载权限组失败: ${error.message}`)
  } finally {
    loadingGroups.value = false
  }
}

const resetForm = () => {
  formData.value = {
    name: '',
    content: '',
    group_id: 0, // 与V2Board原版保持一致
    transfer_enable: 0, // 与V2Board原版保持一致
    device_limit: undefined, // 与V2Board原版保持一致
    month_price: undefined,
    quarter_price: undefined,
    half_year_price: undefined,
    year_price: undefined,
    two_year_price: undefined,
    three_year_price: undefined,
    onetime_price: undefined,
    reset_price: undefined,
    reset_traffic_method: null,
    capacity_limit: undefined, // 与V2Board原版保持一致
    speed_limit: undefined, // 与V2Board原版保持一致
    purchase_limit_count: undefined // 与V2Board原版保持一致
  }
}

const handleCancel = () => {
  updateVisible(false)
}

const handleSave = async () => {
  try {
    await formRef.value?.validate()
    saving.value = true

    // 准备提交数据，将价格从元转换为分
    const submitData = { ...formData.value } as Record<string, any>
    const priceFields = ['month_price', 'quarter_price', 'half_year_price', 'year_price', 'two_year_price', 'three_year_price', 'onetime_price', 'reset_price']

    priceFields.forEach(field => {
      if (submitData[field] !== null && submitData[field] !== undefined && submitData[field] !== 0) {
        submitData[field] = Math.round(submitData[field] * 100) // 元转分，四舍五入
      }
    })

    if (isEdit.value) {
      // 更新套餐
      const updateData: UpdatePlanRequest = {
        id: props.plan!.id,
        ...submitData
      } as UpdatePlanRequest
      await adminApiClient.updatePlan(updateData)
      message.success('套餐更新成功')
    } else {
      // 创建套餐
      await adminApiClient.createPlan(submitData as CreatePlanRequest)
      message.success('套餐创建成功')
    }

    emit('success')
    updateVisible(false)
  } catch (error: any) {
    message.error(`操作失败: ${error.message}`)
  } finally {
    saving.value = false
  }
}
</script>

<style scoped>
/* 现代化套餐编辑模态框 */
:deep(.plan-modal .n-modal) {
  padding: 0;
}

.plan-modal-container {
  background: #ffffff;
  border-radius: 16px;
  overflow: hidden;
  box-shadow:
    0 20px 60px rgba(0, 0, 0, 0.15),
    0 8px 30px rgba(0, 0, 0, 0.1);
  max-height: 90vh;
  display: flex;
  flex-direction: column;
}

/* 现代化头部 */
.plan-modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 24px 32px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  position: relative;
}

.plan-modal-header::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(135deg, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0.05) 100%);
  pointer-events: none;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 16px;
  position: relative;
  z-index: 1;
}

.plan-icon {
  width: 48px;
  height: 48px;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  backdrop-filter: blur(10px);
}

.header-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.modal-title {
  font-size: 24px;
  font-weight: 700;
  margin: 0;
  letter-spacing: -0.5px;
}

.modal-subtitle {
  font-size: 14px;
  margin: 0;
  opacity: 0.9;
  font-weight: 400;
}

.header-actions {
  display: flex;
  gap: 12px;
  position: relative;
  z-index: 1;
}

.action-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 20px;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  backdrop-filter: blur(10px);
}

.action-btn.secondary {
  background: rgba(255, 255, 255, 0.2);
  color: white;
  border: 1px solid rgba(255, 255, 255, 0.3);
}

.action-btn.secondary:hover {
  background: rgba(255, 255, 255, 0.3);
  transform: translateY(-1px);
}

.action-btn.primary {
  background: rgba(255, 255, 255, 0.95);
  color: #667eea;
  border: 1px solid rgba(255, 255, 255, 0.3);
}

.action-btn.primary:hover:not(:disabled) {
  background: white;
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.action-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
  transform: none;
}

.loading-spinner {
  width: 16px;
  height: 16px;
  border: 2px solid rgba(102, 126, 234, 0.3);
  border-top: 2px solid #667eea;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

/* 标签页导航 */
.plan-tabs {
  display: flex;
  background: #f8fafc;
  border-bottom: 1px solid #e2e8f0;
  padding: 0 32px;
}

.tab-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 16px 24px;
  border: none;
  background: transparent;
  color: #64748b;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
  border-bottom: 3px solid transparent;
  position: relative;
}

.tab-btn:hover {
  color: #475569;
  background: rgba(102, 126, 234, 0.05);
}

.tab-btn.active {
  color: #667eea;
  border-bottom-color: #667eea;
  background: rgba(102, 126, 234, 0.08);
}

.tab-icon {
  width: 18px;
  height: 18px;
}

.tab-badge {
  background: #ef4444;
  color: white;
  font-size: 11px;
  padding: 2px 6px;
  border-radius: 10px;
  min-width: 16px;
  text-align: center;
}

/* 模态框内容 */
.plan-modal-content {
  flex: 1;
  overflow-y: auto;
  padding: 32px;
  background: #f8fafc;
}

.tab-content {
  animation: fadeIn 0.3s ease;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}

/* 表单网格布局 */
.form-grid {
  display: grid;
  gap: 24px;
  grid-template-columns: 1fr;
}

.form-grid-two-column {
  display: grid;
  gap: 24px;
  grid-template-columns: 1fr 1fr;
}

.form-card {
  background: white;
  border-radius: 12px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
  border: 1px solid #e2e8f0;
  overflow: hidden;
  transition: all 0.3s ease;
}

.form-card:hover {
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.1);
  transform: translateY(-2px);
}

.description-card {
  min-height: 500px;
}

.description-card .card-content {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.card-header {
  padding: 20px 24px;
  background: linear-gradient(135deg, #f8fafc 0%, #ffffff 100%);
  border-bottom: 1px solid #e2e8f0;
}

.card-title {
  font-size: 18px;
  font-weight: 600;
  color: #1e293b;
  margin: 0 0 4px 0;
}

.card-subtitle {
  font-size: 14px;
  color: #64748b;
  margin: 0;
}

.card-content {
  padding: 24px;
}

/* 表单行布局 */
.form-row {
  display: grid;
  gap: 20px;
  grid-template-columns: 1fr 1fr;
  margin-bottom: 20px;
}

.form-row:last-child {
  margin-bottom: 0;
}

.form-item-full {
  grid-column: 1 / -1;
}

.form-item-half {
  /* 默认占一列 */
}

/* 价格网格 */
.price-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
}

.price-item {
  background: #f8fafc;
  padding: 16px;
  border-radius: 8px;
  border: 1px solid #e2e8f0;
  transition: all 0.3s ease;
}

.price-item:hover {
  background: #f1f5f9;
  border-color: #cbd5e1;
}

/* 内容编辑器 */
.content-editor-wrapper {
  width: 100%;
}

.editor-toggle {
  display: flex;
  background: #f1f5f9;
  border-radius: 8px;
  padding: 4px;
  margin-bottom: 12px;
}

.toggle-btn {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 10px 16px;
  border: none;
  background: transparent;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
  color: #64748b;
  cursor: pointer;
  transition: all 0.3s ease;
}

.toggle-btn.active {
  background: white;
  color: #667eea;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

/* 预览容器 */
.preview-container {
  min-height: 400px;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  background: white;
  overflow: hidden;
}

.preview-content {
  padding: 24px;
  font-size: 14px;
  line-height: 1.6;
  color: #374151;
  min-height: 400px;
  overflow-y: auto;
}

.preview-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 400px;
  color: #9ca3af;
  text-align: center;
}

.preview-empty .empty-icon {
  margin-bottom: 16px;
  opacity: 0.5;
}

.preview-empty h3 {
  font-size: 18px;
  font-weight: 600;
  color: #6b7280;
  margin: 0 0 8px 0;
}

.preview-empty p {
  font-size: 14px;
  color: #9ca3af;
  margin: 0;
}





/* 描述预览 */
.description-preview {
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  overflow: hidden;
  background: #f8fafc;
}

.description-preview .preview-header {
  padding: 12px 16px;
  background: #f1f5f9;
  border-bottom: 1px solid #e2e8f0;
}

.description-preview .preview-header h4 {
  margin: 0;
  font-size: 14px;
  font-weight: 600;
  color: #475569;
}

.description-preview .preview-content {
  padding: 16px;
  max-height: 200px;
  overflow-y: auto;
  background: white;
  font-size: 14px;
  line-height: 1.6;
}

/* 响应式设计 */
@media (max-width: 1024px) {
  .plan-modal-container {
    max-height: 95vh;
  }

  .plan-modal-header {
    padding: 20px 24px;
  }

  .plan-modal-content {
    padding: 24px;
  }

  .price-grid {
    grid-template-columns: repeat(2, 1fr);
  }

  .form-grid-two-column {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 768px) {
  .plan-modal-header {
    flex-direction: column;
    gap: 16px;
    text-align: center;
  }

  .header-actions {
    width: 100%;
    justify-content: center;
  }

  .plan-tabs {
    padding: 0 16px;
    overflow-x: auto;
  }

  .tab-btn {
    white-space: nowrap;
    padding: 12px 16px;
  }

  .plan-modal-content {
    padding: 16px;
  }

  .form-row {
    grid-template-columns: 1fr;
    gap: 16px;
  }

  .price-grid {
    grid-template-columns: 1fr;
  }



  .description-card {
    min-height: auto;
  }

  .description-preview .preview-content {
    max-height: 150px;
  }
}

/* 表单项样式覆盖 */
:deep(.n-form-item-label) {
  font-weight: 600;
  color: #374151;
}

:deep(.n-input), :deep(.n-input-number), :deep(.n-select) {
  border-radius: 8px;
}

:deep(.n-input:focus-within), :deep(.n-input-number:focus-within), :deep(.n-select:focus-within) {
  border-color: #667eea;
  box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
}
</style>
