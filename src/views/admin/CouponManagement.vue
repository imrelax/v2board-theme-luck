<template>
  <div class="coupon-management">
    <!-- 页面标题 -->
    <div class="page-header">
      <h2 class="page-title">优惠券管理</h2>
      <n-button type="primary" @click="openCreateModal" :loading="loading">
        <template #icon>
          <n-icon><AddIcon /></n-icon>
        </template>
        添加优惠券
      </n-button>
    </div>

    <!-- 优惠券表格 -->
    <n-card>
      <n-data-table
        :columns="columns"
        :data="coupons"
        :loading="loading"
        :pagination="paginationReactive"
        :scroll-x="1200"
        @update:sorter="handleSorterChange"
      />
    </n-card>

    <!-- 创建/编辑优惠券模态框 -->
    <n-modal
      v-model:show="showModal"
      :title="editingCoupon ? '编辑优惠券' : '新建优惠券'"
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
            placeholder="请输入优惠券名称"
          />
        </n-form-item>

        <n-form-item 
          v-if="!formData.generate_count" 
          label="自定义优惠券码" 
          path="code"
        >
          <n-input
            v-model:value="formData.code"
            placeholder="自定义优惠券码(留空随机生成)"
          />
        </n-form-item>

        <n-form-item label="优惠信息" path="value">
          <n-input-group>
            <n-select
              v-model:value="formData.type"
              style="width: 120px"
              :options="typeOptions"
            />
            <n-input-number
              v-model:value="formData.value"
              :placeholder="formData.type === 1 ? '请输入金额' : '请输入比例'"
              :min="0.01"
              :max="formData.type === 1 ? 999999 : 100"
              :precision="formData.type === 1 ? 2 : 0"
              clearable
              style="flex: 1"
            >
              <template #suffix>
                {{ formData.type === 1 ? '¥' : '%' }}
              </template>
            </n-input-number>
          </n-input-group>
        </n-form-item>

        <n-form-item label="优惠券有效期" path="dateRange">
          <n-date-picker
            v-model:value="dateRange"
            type="datetimerange"
            clearable
            style="width: 100%"
            :format="'yyyy-MM-dd HH:mm'"
            start-placeholder="开始时间"
            end-placeholder="结束时间"
          />
        </n-form-item>

        <n-form-item label="最大使用次数" path="limit_use">
          <n-input-number
            v-model:value="formData.limit_use"
            placeholder="限制最大使用次数，用完则无法使用(为空则不限制)"
            :min="1"
            style="width: 100%"
          />
        </n-form-item>

        <n-form-item label="每个用户可使用次数" path="limit_use_with_user">
          <n-input-number
            v-model:value="formData.limit_use_with_user"
            placeholder="限制每个用户可使用次数(为空则不限制)"
            :min="1"
            style="width: 100%"
          />
        </n-form-item>

        <n-form-item 
          v-if="!formData.code && !formData.id" 
          label="生成数量" 
          path="generate_count"
        >
          <n-input-number
            v-model:value="formData.generate_count"
            placeholder="输入数量批量生成"
            :min="1"
            :max="1000"
            style="width: 100%"
          />
        </n-form-item>
      </n-form>

      <template #action>
        <n-space>
          <n-button @click="closeModal">取消</n-button>
          <n-button type="primary" @click="handleSave" :loading="saving">
            提交
          </n-button>
        </n-space>
      </template>
    </n-modal>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, h } from 'vue'
import {
  NCard,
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
  NIcon,
  NSwitch,
  NTag,
  NPopconfirm,
  type DataTableColumns,
  type FormInst,
  type FormRules,
  type PaginationProps
} from 'naive-ui'
import { useMessage } from '@/composables/useToast'
import { adminApiClient } from '@/api/admin'
import type { Coupon, CouponRequest } from '@/api/admin'

// 添加图标组件
const AddIcon = () => h('svg', {
  width: '16',
  height: '16',
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  'stroke-width': '2'
}, [
  h('line', { x1: '12', y1: '5', x2: '12', y2: '19' }),
  h('line', { x1: '5', y1: '12', x2: '19', y2: '12' })
])

// 响应式数据
const message = useMessage()
const formRef = ref<FormInst | null>(null)

const loading = ref(false)
const saving = ref(false)
const showModal = ref(false)
const coupons = ref<Coupon[]>([])
const editingCoupon = ref<Coupon | null>(null)

// 分页配置
const pagination = reactive({
  page: 1,
  pageSize: 10,
  showSizePicker: true,
  pageSizes: [10, 20, 50, 100],
  itemCount: 0
})

const paginationReactive = computed(() => {
  const config: PaginationProps = {
    page: pagination.page,
    pageSize: pagination.pageSize,
    showSizePicker: pagination.showSizePicker,
    pageSizes: pagination.pageSizes,
    itemCount: pagination.itemCount,
    prefix: ({ itemCount }: { itemCount: number | undefined }) => `共 ${itemCount || 0} 条`,
    onChange: (page: number) => {
      pagination.page = page
      fetchCoupons()
    },
    onUpdatePageSize: (pageSize: number) => {
      pagination.pageSize = pageSize
      pagination.page = 1
      fetchCoupons()
    }
  }
  return config
})

// 排序配置
const sorter = ref<{ columnKey: string; order: 'ascend' | 'descend' } | null>(null)

// 表单数据
const defaultFormData: CouponRequest = {
  name: '',
  code: '',
  type: 1,
  value: null as any,
  started_at: null,
  ended_at: null,
  limit_use: null,
  limit_use_with_user: null,
  generate_count: undefined
}

const formData = ref<CouponRequest>({ ...defaultFormData })
const dateRange = ref<[number, number] | null>(null)

// 优惠券类型选项
const typeOptions = [
  { label: '按金额优惠', value: 1 },
  { label: '按比例优惠', value: 2 }
]

// 表单验证规则
const formRules: FormRules = {
  name: [
    { required: true, message: '请输入优惠券名称', trigger: 'blur' }
  ],
  value: [
    {
      required: true,
      message: '请输入优惠值',
      trigger: ['blur', 'change'],
      validator: (_rule: any, value: any) => {
        if (value === null || value === undefined || value === '') {
          return new Error('请输入优惠值')
        }
        const numValue = Number(value)
        if (isNaN(numValue) || numValue <= 0) {
          return new Error('优惠值必须大于0')
        }
        return true
      }
    }
  ]
}

// 表格列配置
const columns: DataTableColumns<Coupon> = [
  {
    title: '#',
    key: 'id',
    width: 80,
    sorter: true
  },
  {
    title: '启用',
    key: 'show',
    width: 80,
    render: (row) => h(NSwitch, {
      value: row.show,
      size: 'small',
      onUpdateValue: () => toggleCouponShow(row.id)
    })
  },
  {
    title: '券名称',
    key: 'name',
    minWidth: 150,
    sorter: true
  },
  {
    title: '类型',
    key: 'type',
    width: 100,
    render: (row) => row.type === 1 ? '金额' : '比例'
  },
  {
    title: '券码',
    key: 'code',
    width: 150,
    render: (row) => h(NTag, {
      style: { cursor: 'pointer' },
      onClick: () => copyToClipboard(row.code)
    }, { default: () => row.code })
  },
  {
    title: '剩余次数',
    key: 'limit_use',
    width: 120,
    render: (row) => row.limit_use !== null ? row.limit_use : '无限'
  },
  {
    title: '有效期',
    key: 'started_at',
    width: 200,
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
    render: (row) => h(NSpace, { size: 'small' }, {
      default: () => [
        h(NButton, {
          size: 'small',
          onClick: () => openEditModal(row)
        }, { default: () => '编辑' }),
        h(NPopconfirm, {
          onPositiveClick: () => handleDelete(row)
        }, {
          trigger: () => h(NButton, {
            size: 'small',
            type: 'error'
          }, { default: () => '删除' }),
          default: () => '确定要删除该优惠券吗？'
        })
      ]
    })
  }
]

// 获取优惠券列表
const fetchCoupons = async () => {
  try {
    loading.value = true
    const params = {
      current: pagination.page,
      pageSize: pagination.pageSize,
      ...(sorter.value && {
        sort: sorter.value.columnKey,
        sort_type: sorter.value.order === 'ascend' ? 'ASC' : 'DESC' as 'ASC' | 'DESC'
      })
    }

    const result = await adminApiClient.getCoupons(params)
    coupons.value = result.data
    pagination.itemCount = result.total
  } catch (error: any) {
    message.error(error.message || '获取优惠券列表失败')
  } finally {
    loading.value = false
  }
}

// 切换优惠券显示状态
const toggleCouponShow = async (couponId: number) => {
  try {
    await adminApiClient.toggleCouponShow(couponId)
    message.success('状态切换成功')
    await fetchCoupons()
  } catch (error: any) {
    message.error(error.message || '状态切换失败')
  }
}

// 复制到剪贴板
const copyToClipboard = async (text: string) => {
  try {
    await navigator.clipboard.writeText(text)
    message.success('复制成功')
  } catch (error) {
    message.error('复制失败')
  }
}

// 打开创建模态框
const openCreateModal = () => {
  editingCoupon.value = null
  formData.value = { ...defaultFormData }
  dateRange.value = null
  showModal.value = true
}

// 打开编辑模态框
const openEditModal = (coupon: Coupon) => {
  editingCoupon.value = coupon
  formData.value = {
    id: coupon.id,
    name: coupon.name,
    code: coupon.code,
    type: coupon.type,
    value: coupon.value,
    started_at: coupon.started_at,
    ended_at: coupon.ended_at,
    limit_use: coupon.limit_use,
    limit_use_with_user: coupon.limit_use_with_user,
    limit_plan_ids: coupon.limit_plan_ids,
    limit_period: coupon.limit_period
  }
  dateRange.value = [coupon.started_at * 1000, coupon.ended_at * 1000]
  showModal.value = true
}

// 关闭模态框
const closeModal = () => {
  showModal.value = false
  editingCoupon.value = null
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

    const result = await adminApiClient.saveCoupon(formData.value)

    // 如果是批量生成，下载CSV文件
    if (formData.value.generate_count && typeof result === 'string') {
      const blob = new Blob([result], { type: 'text/plain,charset=UTF-8' })
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.style.display = 'none'
      link.download = `COUPON ${new Date().toLocaleString()}.csv`
      link.click()
      window.URL.revokeObjectURL(url)
    }

    message.success(editingCoupon.value ? '更新成功' : '创建成功')
    closeModal()
    await fetchCoupons()
  } catch (error: any) {
    message.error(error.message || '保存失败')
  } finally {
    saving.value = false
  }
}

// 处理删除
const handleDelete = async (coupon: Coupon) => {
  try {
    await adminApiClient.deleteCoupon(coupon.id)
    message.success('删除成功')
    await fetchCoupons()
  } catch (error: any) {
    message.error(error.message || '删除失败')
  }
}

// 排序处理
const handleSorterChange = (sorterInfo: any) => {
  sorter.value = sorterInfo
  fetchCoupons()
}

// 组件挂载时获取数据
onMounted(() => {
  fetchCoupons()
})
</script>

<style scoped>
.coupon-management {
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
  .coupon-management {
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
