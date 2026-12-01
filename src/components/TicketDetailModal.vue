<template>
  <DesktopModal
    v-model:show="visible"
    :title="tString('app.tickets.detailTitle')"
    width="680px"
    max-height="86vh"
    :show-close-button="true"
    @close="visible = false"
  >
    <!-- 首屏加载占位（切换工单时不残留上一条内容） -->
    <div v-if="loading && !ticket" class="ticket-initial-loading">
      <n-spin size="medium">
        <template #description>{{ tString('app.tickets.loadingContent') }}</template>
      </n-spin>
    </div>

    <div v-else-if="ticket" class="ticket-detail">
      <!-- 顶部工单摘要栏 -->
      <div class="ticket-summary-card">
        <div class="ticket-summary-main">
          <h3 class="ticket-subject" :title="ticket.subject">{{ ticket.subject }}</h3>
          <div class="ticket-meta-row">
            <span :class="['level-pill', getLevelClass(ticket.level)]">
              {{ getLevelText(ticket.level) }}
            </span>
            <span :class="['status-pill', getStatusClass(ticket.status, ticket.reply_status)]">
              <span class="status-dot" aria-hidden="true"></span>
              <span>{{ getStatusText(ticket.status, ticket.reply_status) }}</span>
            </span>
            <span class="ticket-meta-text">
              #{{ ticket.id }} · {{ formatTime(ticket.created_at) }}
            </span>
          </div>
        </div>

        <button
          type="button"
          class="ticket-refresh-btn"
          :disabled="loading"
          @click="refreshDetail"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            :class="{ 'is-spinning': loading }"
          >
            <path d="M21 12a9 9 0 1 1-2.64-6.36" />
            <polyline points="21 3 21 9 15 9" />
          </svg>
          <span>{{ tString('app.common.refresh') }}</span>
        </button>
      </div>

      <!-- 独立对话消息流画布 -->
      <div ref="messagesContainer" class="chat-stage">
        <div v-if="loading && messages.length === 0" class="chat-loading">
          <n-spin size="medium" />
          <p class="loading-text">{{ tString('app.tickets.loadingContent') }}</p>
        </div>

        <div v-else-if="messages.length === 0" class="chat-empty">
          <div class="chat-empty-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
            </svg>
          </div>
          <span>{{ tString('app.tickets.emptyMessages') }}</span>
        </div>

        <div v-else class="messages-list">
          <div
            v-for="msg in messages"
            :key="msg.id"
            :class="['message-row', msg.is_me ? 'is-me' : 'is-other']"
          >
            <div class="message-bubble">
              <div class="message-text">{{ msg.message }}</div>
              <div class="message-time">{{ formatTime(msg.created_at) }}</div>
            </div>
          </div>
        </div>
      </div>

      <!-- 回复输入区（仅进行中工单展示） -->
      <div v-if="ticket.status === 0" class="reply-section">
        <n-form ref="replyFormRef" :model="replyForm" :rules="replyRules" :show-label="false">
          <n-form-item path="message" class="reply-form-item">
            <n-input
              v-model:value="replyForm.message"
              type="textarea"
              :rows="3"
              :placeholder="tString('app.tickets.replyPlaceholder')"
              :disabled="replying"
              @keydown.ctrl.enter.prevent="sendReply"
              @keydown.meta.enter.prevent="sendReply"
            />
          </n-form-item>
        </n-form>
      </div>

      <!-- 已关闭工单克制状态提示条（替换原刺眼亮蓝 Alert） -->
      <div v-else class="closed-banner">
        <span class="closed-banner-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
            <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
            <path d="M7 11V7a5 5 0 0 1 10 0v4" />
          </svg>
        </span>
        <div class="closed-banner-text">
          <span class="closed-banner-title">{{ tString('app.tickets.closedTitle') }}</span>
          <span class="closed-banner-sep">·</span>
          <span class="closed-banner-desc">{{ tString('app.tickets.closedDesc') }}</span>
        </div>
      </div>
    </div>

    <!-- 统一标准底部操作栏 -->
    <template #footer>
      <div class="ticket-modal-footer">
        <AppButton
          variant="secondary"
          size="md"
          :disabled="replying"
          @click="visible = false"
        >
          {{ tString('app.common.close') }}
        </AppButton>
        <AppButton
          v-if="ticket && ticket.status === 0"
          variant="primary"
          size="md"
          :loading="replying"
          :disabled="!replyForm.message.trim()"
          @click="sendReply"
        >
          {{ tString('app.tickets.sendReply') }}
        </AppButton>
      </div>
    </template>
  </DesktopModal>
</template>

<script setup lang="ts">
import { ref, watch, nextTick } from 'vue'
import { useMessage } from '@/composables/useToast'
import type { FormInst, FormRules } from 'naive-ui'
import { apiClient } from '@/api/client'
import type { Ticket, TicketMessage } from '@/api/client'
import DesktopModal from '@/components/DesktopModal.vue'
import AppButton from '@/components/ui/AppButton.vue'
import { useGlobalI18n } from '@/i18n'

const { tString } = useGlobalI18n()

interface Props {
  show: boolean
  ticketId?: number
}

interface Emits {
  (e: 'update:show', value: boolean): void
  (e: 'refresh'): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

const message = useMessage()

// 响应式状态
const visible = ref(false)
const loading = ref(false)
const replying = ref(false)
const ticket = ref<Ticket | null>(null)
const messages = ref<TicketMessage[]>([])
const messagesContainer = ref<HTMLElement>()

// 回复表单
const replyFormRef = ref<FormInst | null>(null)
const replyForm = ref({
  message: ''
})

const replyRules: FormRules = {
  message: [
    { required: true, message: '请输入回复内容', trigger: 'blur' },
    { min: 5, message: '回复内容不能少于5个字符', trigger: 'blur' }
  ]
}

watch(
  () => [props.show, props.ticketId] as const,
  ([newShow, newId]) => {
    visible.value = newShow
    if (newShow && newId) {
      if (ticket.value?.id !== newId) {
        ticket.value = null
        messages.value = []
        replyForm.value.message = ''
      }
      loadTicketDetail()
    }
  }
)

watch(visible, (newVal) => {
  emit('update:show', newVal)
  if (!newVal) {
    replyFormRef.value?.restoreValidation()
  }
})

const formatTime = (timestamp: number) => {
  if (!timestamp) return ''
  return new Date(timestamp * 1000).toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const getLevelClass = (level: number) => {
  if (level === 2) return 'is-high'
  if (level === 1) return 'is-medium'
  return 'is-low'
}

const getLevelText = (level: number) => {
  const texts: Record<number, string> = {
    0: tString('app.tickets.levelLow'),
    1: tString('app.tickets.levelMedium'),
    2: tString('app.tickets.levelHigh')
  }
  return texts[level] || tString('app.tickets.unknown')
}

const getStatusClass = (status: number, replyStatus?: number) => {
  if (status === 1) return 'is-closed'
  if (status === 0) {
    return (replyStatus ?? 0) === 0 ? 'is-waiting' : 'is-replied'
  }
  return 'is-closed'
}

const getStatusText = (status: number, replyStatus?: number) => {
  if (status === 1) return tString('app.tickets.statusClosed')
  if (status === 0) {
    return (replyStatus ?? 0) === 0
      ? tString('app.tickets.statusWaiting')
      : tString('app.tickets.statusReplied')
  }
  return tString('app.tickets.unknown')
}

const loadTicketDetail = async () => {
  if (!props.ticketId) return

  loading.value = true
  try {
    const detail = await apiClient.getTicketDetail(props.ticketId)
    ticket.value = detail
    messages.value = detail.message || []

    nextTick(() => {
      scrollToBottom()
    })
  } catch (error: any) {
    message.error(error.response?.data?.message || '加载工单详情失败')
    console.error('加载工单详情失败:', error)
  } finally {
    loading.value = false
  }
}

const refreshDetail = () => {
  loadTicketDetail()
}

const sendReply = async () => {
  if (!replyFormRef.value || !ticket.value || replying.value) return

  try {
    await replyFormRef.value.validate()
    replying.value = true

    await apiClient.replyTicket({
      id: ticket.value.id,
      message: replyForm.value.message.trim()
    })

    message.success('回复发送成功')
    replyForm.value.message = ''
    replyFormRef.value.restoreValidation()

    await loadTicketDetail()
    emit('refresh')
  } catch (error: any) {
    if (error?.response?.data?.message || error?.message) {
      message.error(error.response?.data?.message || '发送回复失败')
    }
    console.error('发送回复失败:', error)
  } finally {
    replying.value = false
  }
}

const scrollToBottom = () => {
  if (messagesContainer.value) {
    messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight
  }
}
</script>

<style scoped>
.ticket-initial-loading {
  min-height: 260px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.ticket-detail {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

/* 顶部工单摘要栏 */
.ticket-summary-card {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 14px;
  padding: 14px 16px;
  border-radius: 12px;
  background: #f8faf9;
  border: 1px solid #e9efed;
}

.ticket-summary-main {
  min-width: 0;
  flex: 1;
}

.ticket-subject {
  margin: 0 0 8px;
  font-size: 15.5px;
  font-weight: 600;
  color: #0f172a;
  line-height: 1.4;
  word-break: break-word;
}

.ticket-meta-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}

.level-pill,
.status-pill {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 3px 9px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 500;
  line-height: 1.2;
  white-space: nowrap;
}

.level-pill.is-low {
  background: #edf6f3;
  color: #1f6b5b;
}

.level-pill.is-medium {
  background: #fef6e8;
  color: #b47314;
}

.level-pill.is-high {
  background: #fdf0f0;
  color: #c54949;
}

.status-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  flex-shrink: 0;
}

.status-pill.is-waiting {
  background: #fef6e8;
  color: #b47314;
}

.status-pill.is-waiting .status-dot {
  background: #d99a2b;
}

.status-pill.is-replied {
  background: #edf6f3;
  color: #1f6b5b;
}

.status-pill.is-replied .status-dot {
  background: #298773;
}

.status-pill.is-closed {
  background: #eef2f5;
  color: #64748b;
}

.status-pill.is-closed .status-dot {
  background: #94a3b8;
}

.ticket-meta-text {
  font-size: 12px;
  color: #64748b;
  font-variant-numeric: tabular-nums;
}

.ticket-refresh-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 11px;
  border-radius: 8px;
  border: 1px solid rgba(15, 23, 42, 0.09);
  background: #ffffff;
  color: #334155;
  font-size: 12.5px;
  font-weight: 500;
  cursor: pointer;
  flex-shrink: 0;
  transition: all 0.16s ease;
}

.ticket-refresh-btn:hover:not(:disabled) {
  border-color: rgba(41, 135, 115, 0.36);
  color: #1f6b5b;
  background: #f4faf8;
}

.ticket-refresh-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.ticket-refresh-btn svg {
  width: 13.5px;
  height: 13.5px;
}

.ticket-refresh-btn svg.is-spinning {
  animation: ticket-spin 0.8s linear infinite;
}

@keyframes ticket-spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

/* 对话消息流独立柔和画布 */
.chat-stage {
  min-height: 200px;
  max-height: 360px;
  overflow-y: auto;
  padding: 16px;
  border-radius: 12px;
  background: #f8faf9;
  border: 1px solid #e9efed;
}

.chat-stage::-webkit-scrollbar {
  width: 5px;
}

.chat-stage::-webkit-scrollbar-thumb {
  background: rgba(15, 23, 42, 0.14);
  border-radius: 999px;
}

.chat-loading,
.chat-empty {
  min-height: 168px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  color: #64748b;
  font-size: 13px;
}

.loading-text {
  margin: 0;
  color: #64748b;
  font-size: 13px;
}

.chat-empty-icon {
  width: 42px;
  height: 42px;
  border-radius: 11px;
  background: #eef4f2;
  color: #94a3b8;
  display: flex;
  align-items: center;
  justify-content: center;
}

.chat-empty-icon svg {
  width: 20px;
  height: 20px;
}

.messages-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.message-row {
  display: flex;
}

.message-row.is-me {
  justify-content: flex-end;
}

.message-row.is-other {
  justify-content: flex-start;
}

.message-bubble {
  max-width: 78%;
  padding: 11px 14px;
  line-height: 1.55;
  font-size: 13.5px;
  word-break: break-word;
}

.message-row.is-me .message-bubble {
  background: #298773;
  color: #ffffff;
  border-radius: 14px 4px 14px 14px;
  box-shadow: 0 2px 8px rgba(41, 135, 115, 0.18);
}

.message-row.is-other .message-bubble {
  background: #ffffff;
  color: #1e293b;
  border: 1px solid #e4ece9;
  border-radius: 4px 14px 14px 14px;
  box-shadow: 0 1px 3px rgba(15, 23, 42, 0.04);
}

.message-text {
  white-space: pre-wrap;
}

.message-time {
  margin-top: 6px;
  font-size: 11px;
  font-variant-numeric: tabular-nums;
}

.message-row.is-me .message-time {
  color: rgba(255, 255, 255, 0.78);
  text-align: right;
}

.message-row.is-other .message-time {
  color: #94a3b8;
  text-align: left;
}

/* 回复输入区 */
.reply-section {
  flex-shrink: 0;
}

.reply-form-item {
  margin-bottom: 0 !important;
}

.reply-section :deep(.n-form-item-blank) {
  display: block;
}

.reply-section :deep(.n-input) {
  border-radius: 10px;
}

/* 已关闭工单克制提示条 */
.closed-banner {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 11px 14px;
  border-radius: 10px;
  background: #f4f7f6;
  border: 1px solid #e5ecea;
  color: #475569;
  font-size: 13px;
}

.closed-banner-icon {
  width: 28px;
  height: 28px;
  border-radius: 8px;
  background: #ffffff;
  border: 1px solid #e2eae7;
  color: #64748b;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.closed-banner-icon svg {
  width: 14px;
  height: 14px;
}

.closed-banner-text {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
  line-height: 1.45;
}

.closed-banner-title {
  font-weight: 600;
  color: #334155;
}

.closed-banner-sep {
  color: #cbd5e1;
}

.closed-banner-desc {
  color: #64748b;
}

/* 底部操作栏 */
.ticket-modal-footer {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 10px;
}

/* ============================================================
 * 深色模式适配
 * ============================================================ */
:global(html.dark) .ticket-summary-card,
:global(html.dark) .chat-stage {
  background: #0e151e;
  border-color: rgba(148, 163, 184, 0.14);
}

:global(html.dark) .ticket-subject {
  color: #f1f5f9;
}

:global(html.dark) .ticket-meta-text,
:global(html.dark) .closed-banner-desc,
:global(html.dark) .loading-text {
  color: #94a3b8;
}

:global(html.dark) .level-pill.is-low,
:global(html.dark) .status-pill.is-replied {
  background: rgba(41, 135, 115, 0.22);
  color: #7cd4c0;
}

:global(html.dark) .level-pill.is-medium,
:global(html.dark) .status-pill.is-waiting {
  background: rgba(217, 154, 43, 0.2);
  color: #f0b956;
}

:global(html.dark) .level-pill.is-high {
  background: rgba(226, 104, 104, 0.2);
  color: #f38b8b;
}

:global(html.dark) .status-pill.is-closed {
  background: rgba(148, 163, 184, 0.16);
  color: #94a3b8;
}

:global(html.dark) .ticket-refresh-btn {
  background: #16212e;
  border-color: rgba(148, 163, 184, 0.18);
  color: #cbd5e1;
}

:global(html.dark) .ticket-refresh-btn:hover:not(:disabled) {
  border-color: rgba(102, 201, 179, 0.4);
  color: #7cd4c0;
  background: rgba(41, 135, 115, 0.2);
}

:global(html.dark) .message-row.is-other .message-bubble {
  background: #16212e;
  border-color: rgba(148, 163, 184, 0.16);
  color: #e2e8f0;
}

:global(html.dark) .closed-banner {
  background: #111a24;
  border-color: rgba(148, 163, 184, 0.14);
}

:global(html.dark) .closed-banner-icon {
  background: #182330;
  border-color: rgba(148, 163, 184, 0.16);
  color: #94a3b8;
}

:global(html.dark) .closed-banner-title {
  color: #e2e8f0;
}

:global(html.dark) .chat-empty-icon {
  background: rgba(30, 41, 59, 0.8);
  color: #64748b;
}

@media (max-width: 640px) {
  .ticket-summary-card {
    flex-direction: column;
    align-items: stretch;
    gap: 10px;
  }

  .ticket-refresh-btn {
    align-self: flex-end;
  }

  .message-bubble {
    max-width: 88%;
  }
}
</style>
