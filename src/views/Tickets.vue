<template>
  <div class="tickets-page">
    <!-- 首屏内容区居中加载状态 -->
    <div v-if="initialLoading" class="page-loading-state">
      <n-spin size="large">
        <template #description>{{ tString('app.common.loading') }}</template>
      </n-spin>
    </div>

    <n-card v-else :title="tString('app.tickets.title')">
      <template #header-extra>
        <n-space>
          <AppButton variant="primary" size="md" @click="showCreateModal = true">
            {{ tString('app.tickets.createBtn') }}
          </AppButton>
          <AppButton variant="secondary" size="md" :loading="loading" @click="refreshTickets">
            {{ tString('app.common.refresh') }}
          </AppButton>
        </n-space>
      </template>

      <!-- 工单列表 -->
      <n-data-table
        :columns="columns"
        :data="tickets"
        :loading="loading"
        :pagination="pagination"
        :row-key="(row: any) => row.id"
        class="tickets-table"
      />
    </n-card>

    <!-- 创建工单模态框 -->
    <CreateTicketModal
      v-model:show="showCreateModal"
      @success="handleCreateSuccess"
    />

    <!-- 工单详情模态框 -->
    <TicketDetailModal
      v-model:show="showDetailModal"
      :ticket-id="selectedTicket?.id"
      @refresh="loadTickets"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, h } from 'vue'
import { useMessage } from '@/composables/useToast'
import type { DataTableColumns } from 'naive-ui'
import { apiClient } from '@/api/client'
import type { Ticket } from '@/api/client'
import TicketDetailModal from '@/components/TicketDetailModal.vue'
import CreateTicketModal from '@/components/CreateTicketModal.vue'
import AppButton from '@/components/ui/AppButton.vue'
import { useGlobalI18n } from '@/i18n'

const { tString } = useGlobalI18n()
const message = useMessage()

// 状态
const initialLoading = ref(true)
const loading = ref(true)
const tickets = ref<Ticket[]>([])
const showCreateModal = ref(false)
const showDetailModal = ref(false)
const selectedTicket = ref<Ticket | null>(null)



// 分页
const pagination = {
  page: 1,
  pageSize: 10,
  showSizePicker: true,
  pageSizes: [10, 20, 50],
  onChange: (page: number) => {
    pagination.page = page
    loadTickets()
  },
  onUpdatePageSize: (pageSize: number) => {
    pagination.pageSize = pageSize
    pagination.page = 1
    loadTickets()
  }
}



// 表格列定义（响应式随语言切换更新）
const columns = computed<DataTableColumns>(() => [
  {
    title: tString('app.tickets.colId'),
    key: 'id',
    width: 80
  },
  {
    title: tString('app.tickets.colSubject'),
    key: 'subject',
    width: 200,
    ellipsis: {
      tooltip: true
    }
  },
  {
    title: tString('app.tickets.colLevel'),
    key: 'level',
    width: 100,
    render: (row: any) => {
      const levelMap = {
        0: { text: tString('app.tickets.levelLow'), type: 'success' },
        1: { text: tString('app.tickets.levelMedium'), type: 'warning' },
        2: { text: tString('app.tickets.levelHigh'), type: 'error' }
      }
      const level = levelMap[row.level as keyof typeof levelMap]
      return h('n-tag', {
        type: level?.type,
        size: 'small',
        round: true
      }, [
        h('span', { style: 'display: flex; align-items: center; gap: 4px;' }, [
          h('svg', {
            width: '14',
            height: '14',
            viewBox: '0 0 24 24',
            fill: 'none'
          }, [
            // 定义渐变
            h('defs', {}, [
              // 低级别渐变 - 蓝色系
              h('linearGradient', { id: 'info-gradient', x1: '0%', y1: '0%', x2: '100%', y2: '100%' }, [
                h('stop', { offset: '0%', 'stop-color': '#007AFF' }),
                h('stop', { offset: '100%', 'stop-color': '#5AC8FA' })
              ]),
              // 中级别渐变 - 橙色系
              h('linearGradient', { id: 'warning-gradient', x1: '0%', y1: '0%', x2: '100%', y2: '100%' }, [
                h('stop', { offset: '0%', 'stop-color': '#FF9500' }),
                h('stop', { offset: '100%', 'stop-color': '#FFCC02' })
              ]),
              // 高级别渐变 - 红色系
              h('linearGradient', { id: 'error-gradient', x1: '0%', y1: '0%', x2: '100%', y2: '100%' }, [
                h('stop', { offset: '0%', 'stop-color': '#FF3B30' }),
                h('stop', { offset: '100%', 'stop-color': '#FF6B6B' })
              ])
            ]),
            // 低级别 - 信息圆圈 (iOS蓝色)
            row.level === 0 && h('circle', {
              cx: '12',
              cy: '12',
              r: '10',
              fill: 'url(#info-gradient)',
              stroke: 'none'
            }),
            row.level === 0 && h('path', {
              d: 'M12 16v-4',
              stroke: 'white',
              'stroke-width': '2',
              'stroke-linecap': 'round'
            }),
            row.level === 0 && h('circle', {
              cx: '12',
              cy: '8',
              r: '1',
              fill: 'white'
            }),
            // 中级别 - 警告三角 (iOS橙色)
            row.level === 1 && h('path', {
              d: 'M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z',
              fill: 'url(#warning-gradient)',
              stroke: 'none'
            }),
            row.level === 1 && h('path', {
              d: 'M12 9v4',
              stroke: 'white',
              'stroke-width': '2',
              'stroke-linecap': 'round'
            }),
            row.level === 1 && h('circle', {
              cx: '12',
              cy: '17',
              r: '1',
              fill: 'white'
            }),
            // 高级别 - 错误X圆圈 (iOS红色)
            row.level === 2 && h('circle', {
              cx: '12',
              cy: '12',
              r: '10',
              fill: 'url(#error-gradient)',
              stroke: 'none'
            }),
            row.level === 2 && h('path', {
              d: 'M15 9l-6 6',
              stroke: 'white',
              'stroke-width': '2',
              'stroke-linecap': 'round'
            }),
            row.level === 2 && h('path', {
              d: 'M9 9l6 6',
              stroke: 'white',
              'stroke-width': '2',
              'stroke-linecap': 'round'
            })
          ]),
          h('span', {}, level?.text || tString('app.tickets.unknown'))
        ])
      ])
    }
  },
  {
    title: tString('app.tickets.colStatus'),
    key: 'status',
    width: 120,
    render: (row: any) => {
      // 根据status和reply_status组合显示状态
      let statusText = tString('app.tickets.unknown')
      let statusType = 'default'

      if (row.status === 1) {
        // 工单已关闭
        statusText = tString('app.tickets.statusClosed')
        statusType = 'default'
      } else if (row.status === 0) {
        // 工单开启状态，根据reply_status判断
        // 如果reply_status不存在，默认为0（待回复）
        const replyStatus = row.reply_status ?? 0
        if (replyStatus === 0) {
          statusText = tString('app.tickets.statusWaiting')
          statusType = 'warning'
        } else {
          statusText = tString('app.tickets.statusReplied')
          statusType = 'success'
        }
      }

      const statusInfo = { text: statusText, type: statusType }
      return h('n-tag', {
        type: statusInfo.type,
        size: 'small',
        round: true
      }, [
        h('span', { style: 'display: flex; align-items: center; gap: 4px;' }, [
          h('svg', {
            width: '14',
            height: '14',
            viewBox: '0 0 1024 1024',
            fill: 'none'
          }, [
            // 待回复状态 - 时钟图标 (橙色)
            (row.status === 0 && (row.reply_status ?? 0) === 0) && h('path', {
              d: 'M512 0c282.348308 0 512 229.651692 512 512s-229.651692 512-512 512S0 794.348308 0 512 229.651692 0 512 0z m0 73.334154C269.942154 73.334154 73.334154 270.178462 73.334154 512c0 241.821538 196.804923 438.665846 438.665846 438.665846 241.821538 0 438.665846-196.608 438.665846-438.665846S754.057846 73.334154 512 73.334154z m-36.391385 146.116923c20.283077 0 36.588308 16.502154 36.588308 36.745846V512h182.862769a36.667077 36.667077 0 1 1 0 73.334154h-219.451077a36.509538 36.509538 0 0 1-36.548923-36.548923V256.196923c0-20.243692 16.305231-36.785231 36.548923-36.785231z',
              fill: '#F06800'
            }),
            // 已回复状态 - 勾选图标 (绿色)
            (row.status === 0 && (row.reply_status ?? 0) === 1) && h('path', {
              d: 'M512 0a512 512 0 1 1 0 1024A512 512 0 0 1 512 0z m267.849143 361.472a54.857143 54.857143 0 0 0-77.531429 0L455.168 608.621714 343.771429 497.225143a54.857143 54.857143 0 0 0-77.531429 77.531428l150.162286 150.235429a54.857143 54.857143 0 0 0 77.604571 0l285.842286-285.915429a54.857143 54.857143 0 0 0 0-77.531428z',
              fill: '#42B10B'
            }),
            // 已关闭状态 - X图标 (红色)
            row.status === 1 && h('path', {
              d: 'M512 1024a512 512 0 0 1-512-512 512 512 0 0 1 512-512 512 512 0 0 1 512 512 512 512 0 0 1-512 512zM512 48.786286C256.804571 48.786286 48.786286 256.731429 48.786286 512c0 255.268571 208.018286 463.286857 463.213714 463.286857 255.195429 0 463.213714-208.091429 463.213714-463.286857C975.213714 256.804571 767.268571 48.786286 512 48.786286z',
              fill: '#EB4542'
            }),
            row.status === 1 && h('path', {
              d: 'M551.424 512l208.822857-207.506286c10.313143-10.24 10.313143-27.209143 0-39.131428l-1.682286-1.755429a27.062857 27.062857 0 0 0-37.668571 0L512 472.868571 303.104 265.362286a27.062857 27.062857 0 0 0-37.668571 0l-1.755429 1.755428c-10.24 10.166857-10.24 27.136 0 39.058286L472.576 512 263.753143 719.506286c-10.313143 10.24-10.313143 27.282286 0 39.131428l1.682286 1.755429a27.062857 27.062857 0 0 0 37.668571 0L512 551.204571l208.896 207.433143a27.062857 27.062857 0 0 0 37.668571 0l1.755429-1.682285c10.24-10.24 10.24-27.209143 0-39.131429L551.424 512z',
              fill: '#EB4542'
            })
          ]),
          h('span', {}, statusInfo.text)
        ])
      ])
    }
  },
  {
    title: tString('app.tickets.colCreatedAt'),
    key: 'created_at',
    width: 180,
    render: (row: any) => new Date(row.created_at * 1000).toLocaleString()
  },
  {
    title: tString('app.tickets.colUpdatedAt'),
    key: 'updated_at',
    width: 180,
    render: (row: any) => row.updated_at ? new Date(row.updated_at * 1000).toLocaleString() : '-'
  },
  {
    title: tString('app.tickets.colActions'),
    key: 'actions',
    width: 160,
    render: (row: any) => {
      return h('n-space', { size: 'small' }, [
        h('button',
          {
            class: 'btn-base btn-small btn-primary',
            onClick: () => viewTicket(row)
          },
          tString('app.tickets.viewBtn')
        ),
        h('button',
          {
            class: 'btn-base btn-small btn-danger',
            disabled: row.status === 1,
            onClick: row.status === 0 ? () => closeTicket(row) : undefined
          },
          tString('app.tickets.closeBtn')
        )
      ])
    }
  }
])

// 初始化
onMounted(() => {
  loadTickets()
})

// 加载工单列表
const loadTickets = async () => {
  loading.value = true
  try {
    tickets.value = await apiClient.getTickets()
  } catch (error: any) {
    message.error(error.response?.data?.message || '加载工单列表失败')
    console.error('加载工单失败:', error)
  } finally {
    loading.value = false
    initialLoading.value = false
  }
}

// 刷新工单
const refreshTickets = () => {
  loadTickets()
}

// 创建工单成功处理
const handleCreateSuccess = () => {
  loadTickets()
}

// 查看工单详情
const viewTicket = (ticket: Ticket) => {
  selectedTicket.value = ticket
  showDetailModal.value = true
}

// 关闭工单
const closeTicket = async (ticket: Ticket) => {
  try {
    await apiClient.closeTicket({ id: ticket.id })
    message.success('工单已关闭')
    loadTickets()
  } catch (error: any) {
    message.error(error.response?.data?.message || '关闭工单失败')
    console.error('关闭工单失败:', error)
  }
}
</script>

<style scoped>
.tickets-page {
  width: 100%;
  flex: 1;
  display: flex;
  flex-direction: column;
  padding: 0;
}

.page-loading-state {
  flex: 1;
  width: 100%;
  min-height: 280px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.tickets-page :deep(.n-card) {
  border-radius: 16px;
  border: 1px solid rgba(15, 23, 42, 0.06);
  box-shadow:
    0 1px 3px rgba(15, 23, 42, 0.04),
    0 6px 18px rgba(15, 23, 42, 0.04);
}

.tickets-table {
  margin-top: 16px;
}

/* 表格行悬停效果 */
:deep(.n-data-table-tbody .n-data-table-tr:hover) {
  background-color: rgba(24, 160, 88, 0.05);
  transition: background-color 0.2s ease;
}
</style>
