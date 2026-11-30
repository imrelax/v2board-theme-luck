<template>
  <div class="ticket-detail">
    <div v-if="adminStore.currentTicket" class="ticket-info">
      <!-- 工单头部信息 -->
      <div class="ticket-header">
        <n-tag type="info" size="large">{{ adminStore.currentTicket.subject }}</n-tag>
        <n-space>
          <n-tag :type="levelColorMap[adminStore.currentTicket.level]" size="small">
            {{ levelMap[adminStore.currentTicket.level] }}级别
          </n-tag>
          <n-tag 
            :type="adminStore.currentTicket.status === 1 ? 'success' : 'default'" 
            size="small"
          >
            {{ adminStore.currentTicket.status === 1 ? '已关闭' : '进行中' }}
          </n-tag>
        </n-space>
      </div>

      <!-- 消息列表 -->
      <div class="messages-container" ref="messagesRef">
        <div 
          v-for="message in adminStore.currentTicket.message" 
          :key="message.id"
          :class="['message-item', message.is_me ? 'admin-message' : 'user-message']"
        >
          <div class="message-time">
            {{ dayjs(message.created_at! * 1000).format('YYYY/MM/DD HH:mm') }}
          </div>
          <div class="message-content">
            <div class="message-bubble">
              {{ message.message }}
            </div>
          </div>
        </div>
      </div>

      <!-- 回复区域 -->
      <div v-if="adminStore.currentTicket.status === 0" class="reply-section">
        <n-input
          v-model:value="replyMessage"
          type="textarea"
          placeholder="输入内容回复工单..."
          :rows="3"
          :disabled="adminStore.replyLoading"
          @keydown="handleKeyDown"
        />
        <div class="reply-actions">
          <n-space justify="end">
            <n-button 
              type="primary" 
              :loading="adminStore.replyLoading"
              :disabled="!replyMessage.trim()"
              @click="handleReply"
            >
              发送回复
            </n-button>
          </n-space>
        </div>
      </div>

      <!-- 已关闭提示 -->
      <div v-else class="closed-notice">
        <n-alert type="info" title="工单已关闭" show-icon>
          此工单已关闭，无法继续回复
        </n-alert>
      </div>
    </div>

    <div v-else class="loading-container">
      <n-spin size="large" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, nextTick, watch } from 'vue'
import { 
  NTag,
  NSpace,
  NInput,
  NButton,
  NSpin,
  NAlert
} from 'naive-ui'
import { useMessage } from '@/composables/useToast'
import { useAdminStore } from '@/stores/admin'
import dayjs from 'dayjs'

interface Props {
  ticketId: number
}

interface Emits {
  (e: 'close'): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

const adminStore = useAdminStore()
const message = useMessage()

// 响应式数据
const replyMessage = ref('')
const messagesRef = ref<HTMLElement>()
const refreshTimer = ref<NodeJS.Timeout>()

// 工单级别映射
const levelMap = ['低', '中', '高']
const levelColorMap = ['default', 'warning', 'error'] as const

// 方法
const loadTicketDetail = async () => {
  try {
    await adminStore.loadTicketDetail(props.ticketId)
    await nextTick()
    scrollToBottom()
  } catch (error: any) {
    message.error(error.message || '加载工单详情失败')
  }
}

const handleReply = async () => {
  if (!replyMessage.value.trim()) return

  try {
    await adminStore.replyTicket(props.ticketId, replyMessage.value.trim())
    replyMessage.value = ''
    message.success('回复成功')
    await nextTick()
    scrollToBottom()
  } catch (error: any) {
    message.error(error.message || '回复失败')
  }
}

const handleKeyDown = (e: KeyboardEvent) => {
  if (e.key === 'Enter' && !e.shiftKey && !adminStore.replyLoading) {
    e.preventDefault()
    handleReply()
  }
}

const scrollToBottom = () => {
  if (messagesRef.value) {
    messagesRef.value.scrollTop = messagesRef.value.scrollHeight
  }
}

const startAutoRefresh = () => {
  refreshTimer.value = setInterval(() => {
    if (adminStore.currentTicket?.status === 0) {
      loadTicketDetail()
    }
  }, 5000) // 每5秒刷新一次
}

const stopAutoRefresh = () => {
  if (refreshTimer.value) {
    clearInterval(refreshTimer.value)
    refreshTimer.value = undefined
  }
}

// 监听消息变化，自动滚动到底部
watch(
  () => adminStore.currentTicket?.message?.length,
  () => {
    nextTick(() => {
      scrollToBottom()
    })
  }
)

// 生命周期
onMounted(() => {
  loadTicketDetail()
  startAutoRefresh()
})

// 组件卸载时清理定时器
onUnmounted(() => {
  stopAutoRefresh()
})
</script>

<style scoped>
.ticket-detail {
  height: 60vh;
  display: flex;
  flex-direction: column;
}

.ticket-info {
  height: 100%;
  display: flex;
  flex-direction: column;
}

.ticket-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 0;
  border-bottom: 1px solid #f0f0f0;
  margin-bottom: 16px;
}

.messages-container {
  flex: 1;
  overflow-y: auto;
  padding: 0 8px;
  margin-bottom: 16px;
}

.message-item {
  margin-bottom: 16px;
}

.message-time {
  font-size: 12px;
  color: #999;
  margin-bottom: 4px;
}

.user-message .message-time {
  text-align: left;
}

.admin-message .message-time {
  text-align: right;
}

.message-content {
  display: flex;
}

.user-message .message-content {
  justify-content: flex-start;
}

.admin-message .message-content {
  justify-content: flex-end;
}

.message-bubble {
  max-width: 70%;
  padding: 12px 16px;
  border-radius: 12px;
  word-wrap: break-word;
  white-space: pre-wrap;
}

.user-message .message-bubble {
  background: #f0f2f5;
  color: #333;
}

.admin-message .message-bubble {
  background: #1890ff;
  color: white;
}

.reply-section {
  border-top: 1px solid #f0f0f0;
  padding-top: 16px;
}

.reply-actions {
  margin-top: 8px;
}

.closed-notice {
  border-top: 1px solid #f0f0f0;
  padding-top: 16px;
}

.loading-container {
  height: 200px;
  display: flex;
  justify-content: center;
  align-items: center;
}

/* 滚动条样式 */
.messages-container::-webkit-scrollbar {
  width: 6px;
}

.messages-container::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 3px;
}

.messages-container::-webkit-scrollbar-thumb {
  background: #c1c1c1;
  border-radius: 3px;
}

.messages-container::-webkit-scrollbar-thumb:hover {
  background: #a8a8a8;
}
</style>
