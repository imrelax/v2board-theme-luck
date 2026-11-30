<template>
  <div class="ticket-management">
    <n-card title="工单管理" :bordered="false">
      <!-- 筛选区域 -->
      <div class="filter-section">
        <n-space>
          <!-- 状态筛选 -->
          <n-radio-group 
            v-model:value="adminStore.ticketFilter.status" 
            @update:value="handleStatusFilter"
          >
            <n-radio-button :value="0">已开启</n-radio-button>
            <n-radio-button :value="1">已关闭</n-radio-button>
          </n-radio-group>

          <!-- 邮箱搜索 -->
          <n-input
            v-model:value="searchEmail"
            placeholder="输入邮箱搜索"
            clearable
            style="width: 200px"
            @update:value="handleEmailSearch"
          >
            <template #prefix>
              <n-icon :component="Search" />
            </template>
          </n-input>
        </n-space>
      </div>

      <!-- 工单表格 -->
      <n-data-table
        :columns="columns"
        :data="adminStore.tickets"
        :loading="adminStore.ticketLoading"
        :pagination="paginationReactive"
        :scroll-x="900"
        @update:page="handlePageChange"
        @update:page-size="handlePageSizeChange"
      />
    </n-card>

    <!-- 工单详情弹窗 -->
    <n-modal
      v-model:show="showDetailModal"
      preset="card"
      title="工单详情"
      style="width: 800px; max-height: 80vh"
      :mask-closable="false"
    >
      <ticket-detail
        v-if="currentTicketId"
        :ticket-id="currentTicketId"
        @close="handleCloseDetail"
      />
    </n-modal>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, h } from 'vue'
import {
  NCard,
  NSpace,
  NRadioGroup,
  NRadioButton,
  NInput,
  NIcon,
  NDataTable,
  NButton,
  NTag,
  NBadge,
  NModal,
  NPopconfirm,
  type DataTableColumns,
  type PaginationProps
} from 'naive-ui'
import { useMessage } from '@/composables/useToast'
import { Search, Eye, Close } from '@vicons/ionicons5'
import { useAdminStore } from '@/stores/admin'
import type { Ticket } from '@/api/admin'
import dayjs from 'dayjs'
import TicketDetail from './TicketDetail.vue'

const adminStore = useAdminStore()
const message = useMessage()

// 响应式数据
const searchEmail = ref('')
const showDetailModal = ref(false)
const currentTicketId = ref<number | null>(null)
const searchTimeout = ref<NodeJS.Timeout | null>(null)

// 计算属性
const paginationReactive = computed<PaginationProps>(() => ({
  page: adminStore.ticketPagination.current,
  pageSize: adminStore.ticketPagination.pageSize,
  itemCount: adminStore.ticketPagination.total,
  showSizePicker: true,
  pageSizes: [10, 20, 50],
  showQuickJumper: true,
  prefix: (info) => `共 ${info.itemCount ?? 0} 条`
}))

// 工单级别映射
const levelMap = ['低', '中', '高']
const levelColorMap = ['default', 'warning', 'error']

// 表格列定义
const columns: DataTableColumns<Ticket> = [
  {
    title: '#',
    key: 'id',
    width: 80,
    align: 'center'
  },
  {
    title: '主题',
    key: 'subject',
    minWidth: 200,
    ellipsis: {
      tooltip: true
    }
  },
  {
    title: '工单级别',
    key: 'level',
    width: 100,
    align: 'center',
    render: (row: Ticket) => h(NTag, {
      type: levelColorMap[row.level] as any,
      size: 'small'
    }, { default: () => levelMap[row.level] })
  },
  {
    title: '工单状态',
    key: 'reply_status',
    width: 120,
    align: 'center',
    render: (row: Ticket) => {
      if (row.status === 1) {
        return h(NBadge, { 
          dot: true, 
          type: 'success' 
        }, { default: () => '已关闭' })
      }
      return h(NBadge, {
        dot: true,
        type: row.reply_status ? 'info' : 'error'
      }, { 
        default: () => row.reply_status ? '已回复' : '待回复' 
      })
    }
  },
  {
    title: '创建时间',
    key: 'created_at',
    width: 160,
    align: 'center',
    render: (row: Ticket) => row.created_at ? 
      dayjs(row.created_at * 1000).format('YYYY/MM/DD HH:mm') : '-'
  },
  {
    title: '最后回复',
    key: 'updated_at',
    width: 160,
    align: 'center',
    render: (row: Ticket) => row.updated_at ? 
      dayjs(row.updated_at * 1000).format('YYYY/MM/DD HH:mm') : '-'
  },
  {
    title: '操作',
    key: 'actions',
    width: 150,
    align: 'center',
    fixed: 'right',
    render: (row: Ticket) => h('div', {
      style: {
        display: 'flex',
        gap: '8px',
        justifyContent: 'center',
        alignItems: 'center'
      }
    }, [
      h(NButton, {
        size: 'small',
        type: 'primary',
        ghost: true,
        onClick: () => handleViewDetail(row.id!)
      }, {
        default: () => '查看',
        icon: () => h(NIcon, null, { default: () => h(Eye) })
      }),
      h(NPopconfirm, {
        onPositiveClick: () => handleCloseTicket(row.id!),
        disabled: row.status === 1
      }, {
        trigger: () => h(NButton, {
          size: 'small',
          type: 'error',
          ghost: true,
          disabled: row.status === 1
        }, {
          default: () => '关闭',
          icon: () => h(NIcon, null, { default: () => h(Close) })
        }),
        default: () => '确定要关闭这个工单吗？'
      })
    ])
  }
]

// 事件处理
const handleStatusFilter = async (status: number) => {
  adminStore.setTicketFilter({ status })
  await loadTickets()
}

const handleEmailSearch = (email: string) => {
  if (searchTimeout.value) {
    clearTimeout(searchTimeout.value)
  }
  
  searchTimeout.value = setTimeout(async () => {
    adminStore.setTicketFilter({ email: email || undefined })
    await loadTickets()
  }, 300)
}

const handlePageChange = async (page: number) => {
  adminStore.setTicketPagination({ current: page })
  await loadTickets()
}

const handlePageSizeChange = async (pageSize: number) => {
  adminStore.setTicketPagination({ current: 1, pageSize })
  await loadTickets()
}

const handleViewDetail = (ticketId: number) => {
  currentTicketId.value = ticketId
  showDetailModal.value = true
}

const handleCloseDetail = () => {
  showDetailModal.value = false
  currentTicketId.value = null
  // 重新加载列表以更新状态
  loadTickets()
}

const handleCloseTicket = async (ticketId: number) => {
  try {
    await adminStore.closeTicket(ticketId)
    message.success('工单已关闭')
  } catch (error: any) {
    message.error(error.message || '关闭工单失败')
  }
}

const loadTickets = async () => {
  try {
    await adminStore.loadTickets()
  } catch (error: any) {
    message.error(error.message || '加载工单列表失败')
  }
}

// 生命周期
onMounted(() => {
  loadTickets()
})
</script>

<style scoped>
.ticket-management {
  padding: 20px;
}

.filter-section {
  margin-bottom: 16px;
  padding: 16px;
  background: #fafafa;
  border-radius: 6px;
}
</style>
