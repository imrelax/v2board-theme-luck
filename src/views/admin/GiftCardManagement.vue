<template>
  <div class="gift-card-management">
    <!-- 页面标题 -->
    <div class="page-header">
      <h2 class="page-title">礼品卡管理</h2>
      <n-button type="primary" @click="openCreateModal" :loading="loading">
        <template #icon>
          <n-icon><AddIcon /></n-icon>
        </template>
        添加礼品卡
      </n-button>
    </div>

    <!-- 礼品卡表格 -->
    <n-card>
      <n-data-table
        :columns="columns"
        :data="giftCards"
        :loading="loading"
        :pagination="paginationReactive"
        :scroll-x="1200"
        @update:page="handlePageChange"
        @update:page-size="handlePageSizeChange"
        @update:sorter="handleSorterChange"
      />
    </n-card>

    <!-- 创建/编辑礼品卡模态框 -->
    <n-modal
      v-model:show="showModal"
      :title="editingGiftCard ? '编辑礼品卡' : '新建礼品卡'"
      preset="dialog"
      :show-icon="false"
      style="width: 600px"
    >
      <n-form
        ref="formRef"
        :model="formData"
        :rules="formRules"
        label-placement="top"
        require-mark-placement="right-hanging"
      >
        <n-form-item label="名称" path="name">
          <n-input
            v-model:value="formData.name"
            placeholder="请输入礼品卡名称"
          />
        </n-form-item>

        <n-form-item v-if="!formData.generate_count" label="自定义礼品卡卡密" path="code">
          <n-input
            v-model:value="formData.code"
            placeholder="自定义礼品卡卡密(留空随机生成)"
          />
        </n-form-item>

        <n-form-item label="礼品卡类型" path="type">
          <n-input-group>
            <n-select
              v-model:value="formData.type"
              style="width: 140px"
              :options="typeOptions"
              @update:value="handleTypeChange"
            />
            <n-input-number
              v-model:value="formData.value"
              :placeholder="getValuePlaceholder()"
              :disabled="formData.type === 4"
              :min="0.01"
              :max="formData.type === 1 ? 999999 : (formData.type === 2 || formData.type === 5 ? 36500 : 999999)"
              :precision="formData.type === 1 ? 2 : 0"
              clearable
              style="flex: 1"
            >
              <template #suffix>
                {{ getValueSuffix() }}
              </template>
            </n-input-number>
          </n-input-group>
        </n-form-item>

        <n-form-item v-if="formData.type === 5" label="指定订阅" path="plan_id">
          <n-select
            v-model:value="formData.plan_id"
            placeholder="指定订阅"
            :options="planOptions"
            clearable
          />
        </n-form-item>

        <n-form-item label="礼品卡有效期" path="dateRange">
          <n-date-picker
            v-model:value="dateRange"
            type="datetimerange"
            clearable
            format="yyyy-MM-dd HH:mm"
            placeholder="选择有效期"
            style="width: 100%"
          />
        </n-form-item>

        <n-form-item label="最大使用次数" path="limit_use">
          <n-input-number
            v-model:value="formData.limit_use"
            placeholder="限制最大使用次数，用完则无法使用(为空则不限制)"
            :min="1"
            clearable
            style="width: 100%"
          />
        </n-form-item>

        <n-form-item v-if="!formData.code && !formData.id" label="生成数量" path="generate_count">
          <n-input-number
            v-model:value="formData.generate_count"
            placeholder="输入数量批量生成"
            :min="1"
            :max="1000"
            clearable
            style="width: 100%"
          />
        </n-form-item>
      </n-form>

      <template #action>
        <n-space>
          <n-button @click="closeModal">取消</n-button>
          <n-button type="primary" :loading="saving" @click="handleSave">
            {{ editingGiftCard ? '更新' : '创建' }}
          </n-button>
        </n-space>
      </template>
    </n-modal>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, h } from 'vue'
import {
  NDataTable,
  NButton,
  NModal,
  NForm,
  NFormItem,
  NInput,
  NInputNumber,
  NInputGroup,
  NSelect,
  NDatePicker,
  NSpace,
  NTag,
  NPopconfirm,
  NCard,
  NIcon,
  type DataTableColumns,
  type FormInst,
  type FormRules
} from 'naive-ui'
import { useMessage } from '@/composables/useToast'
import { adminApiClient } from '@/api/admin'
import type { GiftCard, GiftCardRequest } from '@/api/admin'

// 添加图标组件
const AddIcon = () => h('svg', {
  width: '16',
  height: '16',
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  'stroke-width': '2',
  'stroke-linecap': 'round',
  'stroke-linejoin': 'round'
}, [
  h('line', { x1: '12', y1: '5', x2: '12', y2: '19' }),
  h('line', { x1: '5', y1: '12', x2: '19', y2: '12' })
])

const message = useMessage()
// const dialog = useDialog()

// 响应式数据
const giftCards = ref<GiftCard[]>([])
const loading = ref(false)
const showModal = ref(false)
const saving = ref(false)
const editingGiftCard = ref<GiftCard | null>(null)
const formRef = ref<FormInst | null>(null)
const planOptions = ref<Array<{ label: string; value: number }>>([])

// 分页配置
const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0,
  showSizePicker: true,
  pageSizes: [10, 20, 50, 100]
})

const paginationReactive = computed(() => ({
  ...pagination,
  onChange: (page: number) => {
    pagination.page = page
  },
  onUpdatePageSize: (pageSize: number) => {
    pagination.pageSize = pageSize
    pagination.page = 1
  }
}))

// 排序配置
const sorter = ref<{ columnKey: string; order: 'ascend' | 'descend' } | null>(null)

// 表单数据
const defaultFormData: GiftCardRequest = {
  name: '',
  code: '',
  type: 1,
  value: null as any,
  plan_id: null,
  started_at: null,
  ended_at: null,
  limit_use: null,
  generate_count: undefined
}

const formData = ref<GiftCardRequest>({ ...defaultFormData })
const dateRange = ref<[number, number] | null>(null)

// 礼品卡类型选项
const typeOptions = [
  { label: '增加账户余额', value: 1 },
  { label: '增加订阅时长', value: 2 },
  { label: '增加套餐流量', value: 3 },
  { label: '重置套餐流量', value: 4 },
  { label: '兑换订阅套餐', value: 5 }
]

// 表单验证规则
const formRules: FormRules = {
  name: [
    { required: true, message: '请输入礼品卡名称', trigger: 'blur' }
  ],
  value: [
    { 
      required: true, 
      message: '请输入数值', 
      trigger: ['blur', 'change'],
      validator: (_rule: any, value: any) => {
        if (formData.value.type === 4) return true // 重置流量类型不需要值
        if (value === null || value === undefined || value === '') {
          return new Error('请输入数值')
        }
        const numValue = Number(value)
        if (isNaN(numValue) || numValue <= 0) {
          return new Error('数值必须大于0')
        }
        return true
      }
    }
  ]
}

// 表格列配置
const columns: DataTableColumns<GiftCard> = [
  {
    title: '#',
    key: 'id',
    width: 80,
    sorter: true
  },
  {
    title: '名称',
    key: 'name',
    width: 150
  },
  {
    title: '类型',
    key: 'type',
    width: 120,
    render: (row) => {
      const typeMap = {
        1: '金额',
        2: '时长', 
        3: '流量',
        4: '重置',
        5: '套餐'
      }
      return typeMap[row.type as keyof typeof typeMap] || ''
    }
  },
  {
    title: '数值',
    key: 'value',
    width: 120,
    render: (row) => {
      switch (row.type) {
        case 1:
          return `${row.value.toFixed(2)} ¥`
        case 2:
          return `${row.value} 天`
        case 3:
          return `${row.value} GB`
        case 4:
          return '-'
        case 5:
          return `${row.value} 天`
        default:
          return row.value
      }
    }
  },
  {
    title: '套餐',
    key: 'plan_id',
    width: 150,
    render: (row) => {
      if (row.type !== 5 || !row.plan_id) return '-'
      const plan = planOptions.value.find(p => p.value === row.plan_id)
      return plan ? plan.label : '-'
    }
  },
  {
    title: '卡密',
    key: 'code',
    width: 200,
    render: (row) => h(NTag, {
      style: { cursor: 'pointer' },
      onClick: () => copyToClipboard(row.code)
    }, { default: () => row.code })
  },
  {
    title: '剩余次数',
    key: 'limit_use',
    width: 100,
    render: (row) => row.limit_use !== null ? row.limit_use : '无限'
  },
  {
    title: '有效期',
    key: 'started_at',
    width: 300,
    render: (row) => {
      const start = new Date(row.started_at * 1000).toLocaleString()
      const end = new Date(row.ended_at * 1000).toLocaleString()
      return `${start} ~ ${end}`
    }
  },
  {
    title: '操作',
    key: 'actions',
    width: 150,
    fixed: 'right',
    render: (row) => h(NSpace, {}, {
      default: () => [
        h(NButton, {
          size: 'small',
          onClick: () => openEditModal(row)
        }, { default: () => '编辑' }),
        h(NPopconfirm, {
          onPositiveClick: () => handleDelete(row.id)
        }, {
          trigger: () => h(NButton, {
            size: 'small',
            type: 'error'
          }, { default: () => '删除' }),
          default: () => '确定删除这个礼品卡吗？'
        })
      ]
    })
  }
]

// 工具函数
const copyToClipboard = async (text: string) => {
  try {
    await navigator.clipboard.writeText(text)
    message.success('复制成功')
  } catch (error) {
    message.error('复制失败')
  }
}

const getValuePlaceholder = () => {
  switch (formData.value.type) {
    case 1: return '请输入金额'
    case 2: return '请输入天数'
    case 3: return '请输入GB数'
    case 4: return ''
    case 5: return '一次性套餐输入0'
    default: return '请输入值'
  }
}

const getValueSuffix = () => {
  switch (formData.value.type) {
    case 1: return '¥'
    case 2: return '天'
    case 3: return 'GB'
    case 4: return ''
    case 5: return '天'
    default: return ''
  }
}

const handleTypeChange = (type: number) => {
  if (type === 4) {
    formData.value.value = 0
  } else if (formData.value.value === 0) {
    formData.value.value = null as any
  }
}

// 数据获取
const fetchGiftCards = async () => {
  try {
    loading.value = true
    const params = {
      pageSize: pagination.pageSize,
      current: pagination.page,
      ...(sorter.value && {
        sort_type: sorter.value.order === 'ascend' ? 'ASC' : 'DESC',
        sort: sorter.value.columnKey
      })
    }

    const result = await adminApiClient.getGiftCards(params)
    giftCards.value = result.data
    pagination.total = result.total
  } catch (error: any) {
    message.error(error.message || '获取礼品卡列表失败')
  } finally {
    loading.value = false
  }
}

const fetchPlans = async () => {
  try {
    const plans = await adminApiClient.getPlansForManagement()
    planOptions.value = plans.map(plan => ({
      label: plan.name,
      value: plan.id
    }))
  } catch (error: any) {
    console.error('获取套餐列表失败:', error)
    // 如果获取套餐失败，设置空数组
    planOptions.value = []
  }
}

// 分页处理
const handlePageChange = (page: number) => {
  pagination.page = page
  fetchGiftCards()
}

const handlePageSizeChange = (pageSize: number) => {
  pagination.pageSize = pageSize
  pagination.page = 1
  fetchGiftCards()
}

const handleSorterChange = (sorterInfo: any) => {
  sorter.value = sorterInfo
  fetchGiftCards()
}

// 打开创建模态框
const openCreateModal = () => {
  editingGiftCard.value = null
  formData.value = { ...defaultFormData }
  dateRange.value = null
  showModal.value = true
}

// 打开编辑模态框
const openEditModal = (giftcard: GiftCard) => {
  editingGiftCard.value = giftcard
  formData.value = {
    id: giftcard.id,
    name: giftcard.name,
    code: giftcard.code,
    type: giftcard.type,
    value: giftcard.value,
    plan_id: giftcard.plan_id,
    started_at: giftcard.started_at,
    ended_at: giftcard.ended_at,
    limit_use: giftcard.limit_use,
    generate_count: undefined
  }
  dateRange.value = [giftcard.started_at * 1000, giftcard.ended_at * 1000]
  showModal.value = true
}

// 关闭模态框
const closeModal = () => {
  showModal.value = false
  editingGiftCard.value = null
  formData.value = { ...defaultFormData }
  dateRange.value = null
}

// 处理保存
const handleSave = async () => {
  try {
    await formRef.value?.validate()
    saving.value = true

    // 处理时间范围
    if (dateRange.value) {
      formData.value.started_at = Math.floor(dateRange.value[0] / 1000)
      formData.value.ended_at = Math.floor(dateRange.value[1] / 1000)
    }

    await adminApiClient.saveGiftCard(formData.value)

    message.success(editingGiftCard.value ? '更新成功' : '创建成功')
    closeModal()
    await fetchGiftCards()
  } catch (error: any) {
    message.error(error.message || '保存失败')
  } finally {
    saving.value = false
  }
}

// 处理删除
const handleDelete = async (id: number) => {
  try {
    await adminApiClient.deleteGiftCard(id)
    message.success('删除成功')
    await fetchGiftCards()
  } catch (error: any) {
    message.error(error.message || '删除失败')
  }
}

// 生命周期
onMounted(() => {
  fetchGiftCards()
  fetchPlans()
})
</script>

<style scoped>
.gift-card-management {
  padding: 20px;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.page-title {
  margin: 0;
  font-size: 24px;
  font-weight: 600;
  color: #333;
}

@media (max-width: 768px) {
  .gift-card-management {
    padding: 16px;
  }

  .page-header {
    flex-direction: column;
    gap: 16px;
    align-items: stretch;
  }

  .page-title {
    font-size: 20px;
    text-align: center;
  }
}
</style>
