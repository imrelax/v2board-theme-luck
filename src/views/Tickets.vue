<template>
  <div class="tickets-page">
    <!-- 首屏内容区居中加载状态 -->
    <div v-if="initialLoading" class="page-loading-state">
      <n-spin size="large">
        <template #description>{{ tString('app.common.loading') }}</template>
      </n-spin>
    </div>

    <div v-else class="tickets-content">
      <!-- 顶部 4 格精炼 KPI 概览卡片（对齐全站极简翡翠风格） -->
      <div class="tickets-kpi-grid">
        <button
          type="button"
          class="kpi-card is-clickable"
          :class="{ 'is-selected': statusFilter === 'all' }"
          @click="setStatusFilter('all')"
        >
          <div class="kpi-top">
            <span class="kpi-label">{{ tString('app.tickets.totalTickets') }}</span>
            <span class="kpi-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
              </svg>
            </span>
          </div>
          <div class="kpi-value">{{ tickets.length }}</div>
        </button>

        <button
          type="button"
          class="kpi-card is-clickable"
          :class="{ 'is-selected': statusFilter === 'waiting', 'has-alert': waitingCount > 0 }"
          @click="setStatusFilter('waiting')"
        >
          <div class="kpi-top">
            <span class="kpi-label">{{ tString('app.tickets.statusWaiting') }}</span>
            <span class="kpi-icon is-amber">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <circle cx="12" cy="12" r="9" />
                <path d="M12 7v5l3 2" />
              </svg>
            </span>
          </div>
          <div class="kpi-value" :class="{ 'is-amber': waitingCount > 0 }">{{ waitingCount }}</div>
        </button>

        <button
          type="button"
          class="kpi-card is-clickable"
          :class="{ 'is-selected': statusFilter === 'replied' }"
          @click="setStatusFilter('replied')"
        >
          <div class="kpi-top">
            <span class="kpi-label">{{ tString('app.tickets.statusReplied') }}</span>
            <span class="kpi-icon is-emerald">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                <polyline points="22 4 12 14.01 9 11.01" />
              </svg>
            </span>
          </div>
          <div class="kpi-value" :class="{ 'is-emerald': repliedCount > 0 }">{{ repliedCount }}</div>
        </button>

        <button
          type="button"
          class="kpi-card is-clickable"
          :class="{ 'is-selected': statusFilter === 'closed' }"
          @click="setStatusFilter('closed')"
        >
          <div class="kpi-top">
            <span class="kpi-label">{{ tString('app.tickets.statusClosed') }}</span>
            <span class="kpi-icon is-muted">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <rect x="3" y="4" width="18" height="16" rx="2" />
                <path d="M8 12h8" />
              </svg>
            </span>
          </div>
          <div class="kpi-value">{{ closedCount }}</div>
        </button>
      </div>

      <!-- 一体化满宽自铺满工单主画布 -->
      <div class="tickets-surface">
        <!-- 卡片顶部工具栏：分段筛选 + 搜索 + 刷新 + 创建工单 -->
        <div class="tickets-toolbar">
          <div class="ticket-filter-tabs" role="tablist">
            <button
              v-for="tab in filterTabs"
              :key="tab.value"
              type="button"
              role="tab"
              :aria-selected="statusFilter === tab.value"
              class="ticket-filter-btn"
              :class="{ 'is-active': statusFilter === tab.value }"
              @click="setStatusFilter(tab.value)"
            >
              <span>{{ tab.label }}</span>
              <span class="filter-count">{{ tab.count }}</span>
            </button>
          </div>

          <div class="toolbar-right">
            <div class="ticket-search-box">
              <svg class="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <circle cx="11" cy="11" r="7" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
              <input
                v-model.trim="searchQuery"
                type="text"
                class="ticket-search-input"
                :placeholder="tString('app.tickets.searchPlaceholder')"
              />
              <button
                v-if="searchQuery"
                type="button"
                class="search-clear-btn"
                :aria-label="tString('app.common.close')"
                @click="searchQuery = ''"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>

            <button
              type="button"
              class="tickets-refresh-btn"
              :disabled="loading"
              :title="tString('app.common.refresh')"
              @click="refreshTickets"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
                :class="{ 'is-spinning': loading }"
                aria-hidden="true"
              >
                <path d="M21 12a9 9 0 1 1-2.64-6.36" />
                <polyline points="21 3 21 9 15 9" />
              </svg>
              <span class="refresh-text">{{ tString('app.common.refresh') }}</span>
            </button>

            <AppButton variant="primary" size="md" class="create-ticket-btn" @click="showCreateModal = true">
              <template #icon>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
                  <line x1="12" y1="5" x2="12" y2="19" />
                  <line x1="5" y1="12" x2="19" y2="12" />
                </svg>
              </template>
              {{ tString('app.tickets.createBtn') }}
            </AppButton>
          </div>
        </div>

        <!-- 列表刷新中 -->
        <div v-if="loading" class="surface-state">
          <n-spin size="large">
            <template #description>{{ tString('app.common.loading') }}</template>
          </n-spin>
        </div>

        <!-- 空状态 -->
        <div v-else-if="filteredTickets.length === 0" class="surface-state empty-state">
          <div class="empty-icon-wrap" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
              <line x1="9" y1="10" x2="15" y2="10" />
            </svg>
          </div>
          <h3>{{ tString('app.tickets.empty') }}</h3>
          <p>{{ tickets.length === 0 ? tString('app.tickets.emptyDesc') : tString('app.tickets.emptyFilteredDesc') }}</p>
          <AppButton
            v-if="tickets.length === 0"
            variant="primary"
            size="md"
            @click="showCreateModal = true"
          >
            {{ tString('app.tickets.createBtn') }}
          </AppButton>
        </div>

        <!-- 工单列表内容 -->
        <template v-else>
          <!-- 桌面端极简精致表格 -->
          <div class="desktop-table-wrap">
            <table class="tickets-table">
              <thead>
                <tr>
                  <th class="col-id">{{ tString('app.tickets.colId') }}</th>
                  <th class="col-subject">{{ tString('app.tickets.colSubject') }}</th>
                  <th class="col-level">{{ tString('app.tickets.colLevel') }}</th>
                  <th class="col-status">{{ tString('app.tickets.colStatus') }}</th>
                  <th class="col-time">{{ tString('app.tickets.colCreatedAt') }}</th>
                  <th class="col-time">{{ tString('app.tickets.colUpdatedAt') }}</th>
                  <th class="col-actions">{{ tString('app.tickets.colActions') }}</th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="ticket in paginatedTickets"
                  :key="ticket.id"
                  class="ticket-row"
                  @click="viewTicket(ticket)"
                >
                  <td class="col-id">
                    <span class="ticket-id-badge">#{{ ticket.id }}</span>
                  </td>

                  <td class="col-subject">
                    <div class="subject-cell" :title="ticket.subject">
                      <span v-if="parseSubject(ticket.subject).tag" class="subject-prefix-tag">
                        {{ parseSubject(ticket.subject).tag }}
                      </span>
                      <span class="subject-main-text">{{ parseSubject(ticket.subject).title }}</span>
                    </div>
                  </td>

                  <td class="col-level">
                    <span :class="['level-pill', `is-${getLevelMeta(ticket.level).key}`]">
                      <span class="pill-dot" aria-hidden="true"></span>
                      <span>{{ getLevelMeta(ticket.level).label }}</span>
                    </span>
                  </td>

                  <td class="col-status">
                    <span :class="['status-pill', `is-${getStatusMeta(ticket).key}`]">
                      <span class="pill-dot" aria-hidden="true"></span>
                      <span>{{ getStatusMeta(ticket).label }}</span>
                    </span>
                  </td>

                  <td class="col-time">
                    <span class="time-text">{{ formatDateTime(ticket.created_at) }}</span>
                  </td>

                  <td class="col-time">
                    <span class="time-text">{{ ticket.updated_at ? formatDateTime(ticket.updated_at) : '-' }}</span>
                  </td>

                  <td class="col-actions" @click.stop>
                    <div class="row-actions">
                      <button
                        type="button"
                        class="row-action-btn is-view"
                        @click="viewTicket(ticket)"
                      >
                        {{ tString('app.tickets.viewBtn') }}
                      </button>
                      <button
                        v-if="ticket.status === 0"
                        type="button"
                        class="row-action-btn is-close"
                        :disabled="closingTicketId === ticket.id"
                        @click="closeTicket(ticket)"
                      >
                        {{ closingTicketId === ticket.id ? tString('app.common.processing') : tString('app.tickets.closeBtn') }}
                      </button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <!-- 移动端精致卡片列表 -->
          <div class="mobile-tickets-list">
            <article
              v-for="ticket in paginatedTickets"
              :key="ticket.id"
              class="mobile-ticket-card"
              @click="viewTicket(ticket)"
            >
              <div class="mobile-card-top">
                <span class="ticket-id-badge">#{{ ticket.id }}</span>
                <div class="mobile-card-pills">
                  <span :class="['level-pill', `is-${getLevelMeta(ticket.level).key}`]">
                    <span class="pill-dot" aria-hidden="true"></span>
                    <span>{{ getLevelMeta(ticket.level).label }}</span>
                  </span>
                  <span :class="['status-pill', `is-${getStatusMeta(ticket).key}`]">
                    <span class="pill-dot" aria-hidden="true"></span>
                    <span>{{ getStatusMeta(ticket).label }}</span>
                  </span>
                </div>
              </div>

              <div class="mobile-card-subject">
                <span v-if="parseSubject(ticket.subject).tag" class="subject-prefix-tag">
                  {{ parseSubject(ticket.subject).tag }}
                </span>
                <span class="mobile-subject-text">{{ parseSubject(ticket.subject).title }}</span>
              </div>

              <div class="mobile-card-footer">
                <span class="mobile-time-text">
                  {{ formatDateTime(ticket.updated_at || ticket.created_at) }}
                </span>
                <div class="row-actions" @click.stop>
                  <button
                    type="button"
                    class="row-action-btn is-view"
                    @click="viewTicket(ticket)"
                  >
                    {{ tString('app.tickets.viewBtn') }}
                  </button>
                  <button
                    v-if="ticket.status === 0"
                    type="button"
                    class="row-action-btn is-close"
                    :disabled="closingTicketId === ticket.id"
                    @click="closeTicket(ticket)"
                  >
                    {{ closingTicketId === ticket.id ? tString('app.common.processing') : tString('app.tickets.closeBtn') }}
                  </button>
                </div>
              </div>
            </article>
          </div>

          <!-- 底部统一分页栏 -->
          <div v-if="filteredTickets.length > pageSize" class="tickets-pagination">
            <n-pagination
              v-model:page="currentPage"
              v-model:page-size="pageSize"
              :item-count="filteredTickets.length"
              :page-sizes="[10, 20, 50]"
              show-size-picker
            />
          </div>
        </template>
      </div>
    </div>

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
import { ref, computed, watch, onMounted } from 'vue'
import { useMessage } from '@/composables/useToast'
import { apiClient } from '@/api/client'
import type { Ticket } from '@/api/client'
import TicketDetailModal from '@/components/TicketDetailModal.vue'
import CreateTicketModal from '@/components/CreateTicketModal.vue'
import AppButton from '@/components/ui/AppButton.vue'
import { useGlobalI18n } from '@/i18n'

type TicketStatusFilter = 'all' | 'waiting' | 'replied' | 'closed'

const { tString } = useGlobalI18n()
const message = useMessage()

// 状态
const initialLoading = ref(true)
const loading = ref(true)
const tickets = ref<Ticket[]>([])
const showCreateModal = ref(false)
const showDetailModal = ref(false)
const selectedTicket = ref<Ticket | null>(null)
const closingTicketId = ref<number | null>(null)

// 筛选、搜索与分页
const statusFilter = ref<TicketStatusFilter>('all')
const searchQuery = ref('')
const currentPage = ref(1)
const pageSize = ref(10)

// 判断工单精细状态（closed | waiting | replied）
const getTicketStatusKey = (ticket: Ticket): 'closed' | 'waiting' | 'replied' => {
  if (ticket.status === 1) return 'closed'
  return (ticket.reply_status ?? 0) === 0 ? 'waiting' : 'replied'
}

// KPI 实时统计
const waitingCount = computed(() => tickets.value.filter(t => getTicketStatusKey(t) === 'waiting').length)
const repliedCount = computed(() => tickets.value.filter(t => getTicketStatusKey(t) === 'replied').length)
const closedCount = computed(() => tickets.value.filter(t => getTicketStatusKey(t) === 'closed').length)

const filterTabs = computed<Array<{ value: TicketStatusFilter; label: string; count: number }>>(() => [
  { value: 'all', label: tString('app.common.all'), count: tickets.value.length },
  { value: 'waiting', label: tString('app.tickets.statusWaiting'), count: waitingCount.value },
  { value: 'replied', label: tString('app.tickets.statusReplied'), count: repliedCount.value },
  { value: 'closed', label: tString('app.tickets.statusClosed'), count: closedCount.value }
])

const setStatusFilter = (next: TicketStatusFilter) => {
  statusFilter.value = next
  currentPage.value = 1
}

// 过滤与排序后的工单列表
const filteredTickets = computed(() => {
  const kw = searchQuery.value.toLowerCase()
  return tickets.value.filter(ticket => {
    if (statusFilter.value !== 'all' && getTicketStatusKey(ticket) !== statusFilter.value) {
      return false
    }
    if (kw) {
      const subjectMatch = (ticket.subject || '').toLowerCase().includes(kw)
      const idMatch = String(ticket.id).includes(kw) || `#${ticket.id}`.includes(kw)
      return subjectMatch || idMatch
    }
    return true
  })
})

const paginatedTickets = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  return filteredTickets.value.slice(start, start + pageSize.value)
})

watch([searchQuery, pageSize], () => {
  currentPage.value = 1
})

watch(filteredTickets, (list) => {
  const maxPage = Math.max(1, Math.ceil(list.length / pageSize.value))
  if (currentPage.value > maxPage) {
    currentPage.value = maxPage
  }
})

// 拆分主题中的系统方括号标签（如 "[提现申请] 本工单由系统发出"）
const parseSubject = (subject?: string) => {
  const raw = (subject || '').trim()
  const match = raw.match(/^\[([^\]]+)\]\s*(.*)$/)
  if (match && match[2]) {
    return { tag: match[1], title: match[2] }
  }
  return { tag: '', title: raw }
}

// 级别元信息
const getLevelMeta = (level: number) => {
  if (level === 2) return { key: 'high', label: tString('app.tickets.levelHigh') }
  if (level === 1) return { key: 'medium', label: tString('app.tickets.levelMedium') }
  if (level === 0) return { key: 'low', label: tString('app.tickets.levelLow') }
  return { key: 'low', label: tString('app.tickets.unknown') }
}

// 状态元信息
const getStatusMeta = (ticket: Ticket) => {
  const key = getTicketStatusKey(ticket)
  if (key === 'closed') return { key: 'closed', label: tString('app.tickets.statusClosed') }
  if (key === 'waiting') return { key: 'waiting', label: tString('app.tickets.statusWaiting') }
  return { key: 'replied', label: tString('app.tickets.statusReplied') }
}

// 统一格式化时间（YYYY/MM/DD HH:mm）
const formatDateTime = (timestamp?: number) => {
  if (!timestamp) return '-'
  const date = new Date(timestamp * 1000)
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  const hh = String(date.getHours()).padStart(2, '0')
  const mm = String(date.getMinutes()).padStart(2, '0')
  return `${y}/${m}/${d} ${hh}:${mm}`
}

// 初始化
onMounted(() => {
  loadTickets()
})

// 加载工单列表
const loadTickets = async () => {
  loading.value = true
  try {
    const res = await apiClient.getTickets()
    tickets.value = Array.isArray(res) ? res : []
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
  statusFilter.value = 'all'
  currentPage.value = 1
  loadTickets()
}

// 查看工单详情
const viewTicket = (ticket: Ticket) => {
  selectedTicket.value = ticket
  showDetailModal.value = true
}

// 关闭工单
const closeTicket = async (ticket: Ticket) => {
  if (closingTicketId.value !== null) return
  closingTicketId.value = ticket.id
  try {
    await apiClient.closeTicket({ id: ticket.id })
    message.success('工单已关闭')
    await loadTickets()
  } catch (error: any) {
    message.error(error.response?.data?.message || '关闭工单失败')
    console.error('关闭工单失败:', error)
  } finally {
    closingTicketId.value = null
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
  background: transparent;
  box-sizing: border-box;
}

.page-loading-state {
  flex: 1;
  width: 100%;
  min-height: 280px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.tickets-content {
  width: 100%;
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 18px;
}

/* ==================== 顶部 4 格精炼 KPI 卡片 ==================== */
.tickets-kpi-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 16px;
}

.kpi-card {
  width: 100%;
  background: #ffffff;
  border: 1px solid rgba(15, 23, 42, 0.06);
  border-radius: 16px;
  padding: 18px 20px;
  box-shadow:
    0 1px 3px rgba(15, 23, 42, 0.04),
    0 6px 18px rgba(15, 23, 42, 0.04);
  display: flex;
  flex-direction: column;
  gap: 10px;
  text-align: left;
  transition: border-color 0.18s ease, box-shadow 0.18s ease, transform 0.18s ease;
}

.kpi-card.is-clickable {
  cursor: pointer;
}

.kpi-card.is-clickable:hover {
  border-color: rgba(41, 135, 115, 0.28);
  transform: translateY(-1px);
}

.kpi-card.is-selected {
  border-color: rgba(41, 135, 115, 0.45);
  box-shadow:
    0 0 0 2px rgba(41, 135, 115, 0.08),
    0 6px 18px rgba(15, 23, 42, 0.05);
}

.kpi-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.kpi-label {
  font-size: 13px;
  font-weight: 500;
  color: #64748b;
}

.kpi-icon {
  width: 34px;
  height: 34px;
  border-radius: 10px;
  background: #f1f5f4;
  color: #475569;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.kpi-icon svg {
  width: 17px;
  height: 17px;
}

.kpi-icon.is-amber {
  background: #fef3c7;
  color: #d97706;
}

.kpi-icon.is-emerald {
  background: #e8f6f2;
  color: #1f6b5b;
}

.kpi-icon.is-muted {
  background: #f1f5f9;
  color: #64748b;
}

.kpi-value {
  font-size: 24px;
  font-weight: 700;
  color: #0f172a;
  line-height: 1.2;
  font-variant-numeric: tabular-nums;
}

.kpi-value.is-amber {
  color: #d97706;
}

.kpi-value.is-emerald {
  color: #1f6b5b;
}

/* ==================== 一体化自铺满主画布 ==================== */
.tickets-surface {
  flex: 1;
  min-height: 420px;
  background: #ffffff;
  border: 1px solid rgba(15, 23, 42, 0.06);
  border-radius: 16px;
  box-shadow:
    0 1px 3px rgba(15, 23, 42, 0.04),
    0 6px 18px rgba(15, 23, 42, 0.04);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

/* 工具栏 */
.tickets-toolbar {
  padding: 16px 20px;
  border-bottom: 1px solid #eef2f1;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  flex-wrap: wrap;
}

.ticket-filter-tabs {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px;
  border-radius: 12px;
  background: #f3f6f5;
  flex-wrap: wrap;
}

.ticket-filter-btn {
  height: 32px;
  padding: 0 12px;
  border: none;
  border-radius: 9px;
  background: transparent;
  color: #64748b;
  font-size: 13px;
  font-weight: 500;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
  transition: background-color 0.16s ease, color 0.16s ease, box-shadow 0.16s ease;
}

.ticket-filter-btn:hover {
  color: #0f172a;
}

.ticket-filter-btn.is-active {
  background: #ffffff;
  color: #1f6b5b;
  font-weight: 600;
  box-shadow: 0 1px 4px rgba(15, 23, 42, 0.08);
}

.filter-count {
  min-width: 18px;
  height: 18px;
  padding: 0 5px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: rgba(15, 23, 42, 0.06);
  color: #64748b;
  font-variant-numeric: tabular-nums;
}

.ticket-filter-btn.is-active .filter-count {
  background: rgba(41, 135, 115, 0.12);
  color: #1f6b5b;
}

.toolbar-right {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.ticket-search-box {
  position: relative;
  display: inline-flex;
  align-items: center;
  width: 220px;
}

.search-icon {
  position: absolute;
  left: 11px;
  width: 15px;
  height: 15px;
  color: #94a3b8;
  pointer-events: none;
}

.ticket-search-input {
  width: 100%;
  height: 36px;
  padding: 0 30px 0 33px;
  border-radius: 10px;
  border: 1px solid #e2e8f0;
  background: #f8faf9;
  color: #0f172a;
  font-size: 13px;
  outline: none;
  box-sizing: border-box;
  transition: border-color 0.16s ease, background-color 0.16s ease, box-shadow 0.16s ease;
}

.ticket-search-input::placeholder {
  color: #94a3b8;
}

.ticket-search-input:focus {
  background: #ffffff;
  border-color: rgba(41, 135, 115, 0.55);
  box-shadow: 0 0 0 3px rgba(41, 135, 115, 0.1);
}

.search-clear-btn {
  position: absolute;
  right: 7px;
  width: 20px;
  height: 20px;
  padding: 0;
  border: none;
  border-radius: 50%;
  background: rgba(15, 23, 42, 0.08);
  color: #475569;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.search-clear-btn svg {
  width: 11px;
  height: 11px;
}

.tickets-refresh-btn {
  height: 36px;
  padding: 0 13px;
  border-radius: 10px;
  border: 1px solid #e2e8f0;
  background: #ffffff;
  color: #475569;
  font-size: 13px;
  font-weight: 500;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
  transition: border-color 0.16s ease, color 0.16s ease, background-color 0.16s ease;
}

.tickets-refresh-btn:hover:not(:disabled) {
  border-color: rgba(41, 135, 115, 0.35);
  color: #1f6b5b;
  background: #f4faf8;
}

.tickets-refresh-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.tickets-refresh-btn svg {
  width: 15px;
  height: 15px;
}

.tickets-refresh-btn svg.is-spinning {
  animation: tickets-spin 0.8s linear infinite;
}

@keyframes tickets-spin {
  to {
    transform: rotate(360deg);
  }
}

/* 加载 & 空状态 */
.surface-state {
  flex: 1;
  min-height: 280px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 36px 20px;
  text-align: center;
}

.empty-icon-wrap {
  width: 56px;
  height: 56px;
  border-radius: 16px;
  background: #f1f6f4;
  color: #298773;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 14px;
}

.empty-icon-wrap svg {
  width: 26px;
  height: 26px;
}

.empty-state h3 {
  margin: 0 0 6px;
  font-size: 15.5px;
  font-weight: 600;
  color: #0f172a;
}

.empty-state p {
  margin: 0 0 18px;
  font-size: 13px;
  color: #64748b;
  max-width: 360px;
}

/* ==================== 桌面端极简精致表格 ==================== */
.desktop-table-wrap {
  flex: 1;
  width: 100%;
  overflow-x: auto;
}

.tickets-table {
  width: 100%;
  border-collapse: collapse;
  table-layout: fixed;
}

.tickets-table thead th {
  padding: 12px 16px;
  background: #f8faf9;
  border-bottom: 1px solid #edf2f0;
  text-align: left;
  font-size: 12px;
  font-weight: 600;
  color: #64748b;
  letter-spacing: 0.01em;
  white-space: nowrap;
}

.tickets-table tbody td {
  padding: 15px 16px;
  border-bottom: 1px solid #f1f5f3;
  vertical-align: middle;
  font-size: 13.5px;
  color: #1e293b;
}

.ticket-row {
  cursor: pointer;
  transition: background-color 0.15s ease;
}

.ticket-row:hover {
  background: rgba(41, 135, 115, 0.035);
}

.ticket-row:hover .subject-main-text {
  color: #1f6b5b;
}

.col-id {
  width: 84px;
}

.col-subject {
  width: auto;
}

.col-level {
  width: 106px;
}

.col-status {
  width: 120px;
}

.col-time {
  width: 156px;
}

.col-actions {
  width: 154px;
  text-align: right !important;
}

.ticket-id-badge {
  display: inline-flex;
  align-items: center;
  padding: 3px 8px;
  border-radius: 7px;
  background: #f1f5f4;
  color: #475569;
  font-size: 12px;
  font-weight: 600;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-variant-numeric: tabular-nums;
}

.subject-cell {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.subject-prefix-tag {
  flex-shrink: 0;
  padding: 2px 7px;
  border-radius: 6px;
  background: rgba(41, 135, 115, 0.1);
  color: #1f6b5b;
  font-size: 11.5px;
  font-weight: 600;
  line-height: 1.3;
}

.subject-main-text {
  font-size: 13.5px;
  font-weight: 600;
  color: #0f172a;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  transition: color 0.15s ease;
}

/* 级别与状态语义胶囊 */
.level-pill,
.status-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 600;
  line-height: 1.2;
  white-space: nowrap;
}

.pill-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  flex-shrink: 0;
}

.level-pill.is-high {
  background: #fef2f2;
  color: #dc2626;
}

.level-pill.is-high .pill-dot {
  background: #ef4444;
}

.level-pill.is-medium {
  background: #fffbeb;
  color: #d97706;
}

.level-pill.is-medium .pill-dot {
  background: #f59e0b;
}

.level-pill.is-low {
  background: #eff6ff;
  color: #2563eb;
}

.level-pill.is-low .pill-dot {
  background: #3b82f6;
}

.status-pill.is-waiting {
  background: #fffbeb;
  color: #b45309;
}

.status-pill.is-waiting .pill-dot {
  background: #f59e0b;
}

.status-pill.is-replied {
  background: #ecfdf5;
  color: #1f6b5b;
}

.status-pill.is-replied .pill-dot {
  background: #10b981;
}

.status-pill.is-closed {
  background: #f1f5f9;
  color: #64748b;
}

.status-pill.is-closed .pill-dot {
  background: #94a3b8;
}

.time-text {
  font-size: 12.5px;
  color: #64748b;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

/* 行内轻量化操作按钮 */
.row-actions {
  display: inline-flex;
  align-items: center;
  justify-content: flex-end;
  gap: 6px;
}

.row-action-btn {
  height: 30px;
  padding: 0 12px;
  border-radius: 8px;
  font-size: 12.5px;
  font-weight: 600;
  cursor: pointer;
  white-space: nowrap;
  transition: background-color 0.16s ease, border-color 0.16s ease, color 0.16s ease, transform 0.12s ease;
}

.row-action-btn:active {
  transform: scale(0.96);
}

.row-action-btn.is-view {
  border: 1px solid rgba(41, 135, 115, 0.25);
  background: rgba(41, 135, 115, 0.08);
  color: #1f6b5b;
}

.row-action-btn.is-view:hover {
  background: #298773;
  border-color: #298773;
  color: #ffffff;
}

.row-action-btn.is-close {
  border: 1px solid rgba(220, 38, 38, 0.22);
  background: transparent;
  color: #dc2626;
}

.row-action-btn.is-close:hover:not(:disabled) {
  background: #fef2f2;
  border-color: rgba(220, 38, 38, 0.4);
}

.row-action-btn:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

/* ==================== 移动端卡片列表 ==================== */
.mobile-tickets-list {
  display: none;
  flex-direction: column;
  gap: 10px;
  padding: 12px 14px 16px;
}

.mobile-ticket-card {
  padding: 13px 14px;
  border-radius: 14px;
  border: 1px solid #edf2f0;
  background: #f9fbfa;
  display: flex;
  flex-direction: column;
  gap: 10px;
  cursor: pointer;
  transition: border-color 0.16s ease, background-color 0.16s ease;
}

.mobile-ticket-card:active {
  background: #eef7f4;
  border-color: rgba(41, 135, 115, 0.28);
}

.mobile-card-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.mobile-card-pills {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.mobile-card-subject {
  display: flex;
  align-items: flex-start;
  flex-wrap: wrap;
  gap: 6px;
}

.mobile-subject-text {
  font-size: 14px;
  font-weight: 600;
  color: #0f172a;
  line-height: 1.4;
  word-break: break-word;
}

.mobile-card-footer {
  padding-top: 8px;
  border-top: 1px solid rgba(15, 23, 42, 0.06);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.mobile-time-text {
  font-size: 11.5px;
  color: #94a3b8;
  font-variant-numeric: tabular-nums;
}

/* 底部分页栏 */
.tickets-pagination {
  padding: 14px 20px;
  border-top: 1px solid #eef2f1;
  display: flex;
  justify-content: flex-end;
  background: #fbfcfc;
}

/* ==================== 深色模式适配 ==================== */
:global(html.dark) .kpi-card,
:global(html.dark) .tickets-surface {
  background: #131b24;
  border-color: rgba(148, 163, 184, 0.14);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.24);
}

:global(html.dark) .kpi-card.is-selected {
  border-color: rgba(94, 234, 212, 0.45);
  box-shadow: 0 0 0 2px rgba(67, 179, 156, 0.16);
}

:global(html.dark) .kpi-label,
:global(html.dark) .time-text,
:global(html.dark) .empty-state p {
  color: #94a3b8;
}

:global(html.dark) .kpi-value,
:global(html.dark) .subject-main-text,
:global(html.dark) .mobile-subject-text,
:global(html.dark) .empty-state h3 {
  color: #f1f5f9;
}

:global(html.dark) .kpi-value.is-emerald {
  color: #5eead4;
}

:global(html.dark) .kpi-icon {
  background: rgba(148, 163, 184, 0.14);
  color: #cbd5e1;
}

:global(html.dark) .kpi-icon.is-amber {
  background: rgba(245, 158, 11, 0.18);
  color: #fbbf24;
}

:global(html.dark) .kpi-icon.is-emerald {
  background: rgba(41, 135, 115, 0.24);
  color: #5eead4;
}

:global(html.dark) .tickets-toolbar,
:global(html.dark) .tickets-pagination {
  border-color: rgba(148, 163, 184, 0.12);
  background: transparent;
}

:global(html.dark) .ticket-filter-tabs {
  background: rgba(148, 163, 184, 0.1);
}

:global(html.dark) .ticket-filter-btn {
  color: #94a3b8;
}

:global(html.dark) .ticket-filter-btn:hover {
  color: #f1f5f9;
}

:global(html.dark) .ticket-filter-btn.is-active {
  background: rgba(25, 36, 48, 0.96);
  color: #5eead4;
}

:global(html.dark) .filter-count {
  background: rgba(148, 163, 184, 0.16);
  color: #cbd5e1;
}

:global(html.dark) .ticket-filter-btn.is-active .filter-count {
  background: rgba(67, 179, 156, 0.22);
  color: #5eead4;
}

:global(html.dark) .ticket-search-input,
:global(html.dark) .tickets-refresh-btn {
  background: rgba(15, 23, 33, 0.72);
  border-color: rgba(148, 163, 184, 0.18);
  color: #e2e8f0;
}

:global(html.dark) .tickets-refresh-btn:hover:not(:disabled) {
  border-color: rgba(94, 234, 212, 0.4);
  color: #5eead4;
  background: rgba(41, 135, 115, 0.16);
}

:global(html.dark) .tickets-table thead th {
  background: rgba(15, 23, 33, 0.65);
  border-bottom-color: rgba(148, 163, 184, 0.12);
  color: #94a3b8;
}

:global(html.dark) .tickets-table tbody td {
  border-bottom-color: rgba(148, 163, 184, 0.1);
  color: #e2e8f0;
}

:global(html.dark) .ticket-row:hover {
  background: rgba(67, 179, 156, 0.08);
}

:global(html.dark) .ticket-row:hover .subject-main-text {
  color: #5eead4;
}

:global(html.dark) .ticket-id-badge {
  background: rgba(148, 163, 184, 0.14);
  color: #cbd5e1;
}

:global(html.dark) .subject-prefix-tag {
  background: rgba(67, 179, 156, 0.18);
  color: #5eead4;
}

:global(html.dark) .level-pill.is-high {
  background: rgba(239, 68, 68, 0.18);
  color: #fca5a5;
}

:global(html.dark) .level-pill.is-medium {
  background: rgba(245, 158, 11, 0.18);
  color: #fcd34d;
}

:global(html.dark) .level-pill.is-low {
  background: rgba(59, 130, 246, 0.18);
  color: #93c5fd;
}

:global(html.dark) .status-pill.is-waiting {
  background: rgba(245, 158, 11, 0.18);
  color: #fcd34d;
}

:global(html.dark) .status-pill.is-replied {
  background: rgba(16, 185, 129, 0.18);
  color: #6ee7b7;
}

:global(html.dark) .status-pill.is-closed {
  background: rgba(148, 163, 184, 0.16);
  color: #94a3b8;
}

:global(html.dark) .row-action-btn.is-view {
  background: rgba(67, 179, 156, 0.16);
  border-color: rgba(94, 234, 212, 0.28);
  color: #5eead4;
}

:global(html.dark) .row-action-btn.is-view:hover {
  background: #298773;
  border-color: #298773;
  color: #ffffff;
}

:global(html.dark) .row-action-btn.is-close {
  border-color: rgba(248, 113, 113, 0.28);
  color: #fca5a5;
}

:global(html.dark) .row-action-btn.is-close:hover:not(:disabled) {
  background: rgba(239, 68, 68, 0.16);
}

:global(html.dark) .mobile-ticket-card {
  background: rgba(30, 41, 59, 0.5);
  border-color: rgba(148, 163, 184, 0.12);
}

:global(html.dark) .mobile-card-footer {
  border-top-color: rgba(148, 163, 184, 0.12);
}

:global(html.dark) .empty-icon-wrap {
  background: rgba(67, 179, 156, 0.16);
  color: #5eead4;
}

/* ==================== 响应式断点 ==================== */
@media (max-width: 1024px) {
  .tickets-kpi-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 900px) {
  .desktop-table-wrap {
    display: none;
  }

  .mobile-tickets-list {
    display: flex;
  }

  .tickets-toolbar {
    padding: 12px 14px;
    gap: 10px;
  }

  .toolbar-right {
    width: 100%;
  }

  .ticket-search-box {
    flex: 1;
    width: auto;
    min-width: 0;
  }

  .refresh-text {
    display: none;
  }

  .tickets-refresh-btn {
    padding: 0 10px;
  }

  .tickets-pagination {
    justify-content: center;
    padding: 12px 14px;
  }
}

@media (max-width: 640px) {
  .tickets-content {
    gap: 12px;
  }

  .tickets-kpi-grid {
    gap: 10px;
  }

  .kpi-card {
    padding: 14px;
    border-radius: 14px;
  }

  .kpi-value {
    font-size: 20px;
  }

  .ticket-filter-tabs {
    width: 100%;
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }

  .ticket-filter-btn {
    padding: 0 4px;
    justify-content: center;
    font-size: 12px;
    gap: 4px;
  }
}
</style>
