<template>
  <DesktopModal
    v-model:show="visible"
    :title="tString('app.tickets.detailTitle')"
    width="800px"
    max-height="80vh"
    :show-close-button="true"
    @close="visible = false"
  >
    <div v-if="ticket" class="ticket-detail">
      <!-- 工单基本信息 -->
      <div class="ticket-header">
        <n-space justify="space-between" align="center">
          <div>
            <h3 style="margin: 0;">{{ ticket.subject }}</h3>
            <n-space style="margin-top: 8px;">
              <n-tag size="small" :type="getLevelType(ticket.level)">
                {{ getLevelText(ticket.level) }}
              </n-tag>
              <n-tag size="small" :type="getStatusType(ticket.status, ticket.reply_status)">
                <span style="display: flex; align-items: center; gap: 4px;">
                  <svg width="12" height="12" viewBox="0 0 1024 1024" fill="none">
                    <!-- 待回复状态 - 时钟图标 (橙色) -->
                    <path v-if="ticket.status === 0 && (ticket.reply_status ?? 0) === 0"
                      d="M512 0c282.348308 0 512 229.651692 512 512s-229.651692 512-512 512S0 794.348308 0 512 229.651692 0 512 0z m0 73.334154C269.942154 73.334154 73.334154 270.178462 73.334154 512c0 241.821538 196.804923 438.665846 438.665846 438.665846 241.821538 0 438.665846-196.608 438.665846-438.665846S754.057846 73.334154 512 73.334154z m-36.391385 146.116923c20.283077 0 36.588308 16.502154 36.588308 36.745846V512h182.862769a36.667077 36.667077 0 1 1 0 73.334154h-219.451077a36.509538 36.509538 0 0 1-36.548923-36.548923V256.196923c0-20.243692 16.305231-36.785231 36.548923-36.785231z"
                      fill="#F06800" />
                    <!-- 已回复状态 - 勾选图标 (绿色) -->
                    <path v-else-if="ticket.status === 0 && (ticket.reply_status ?? 0) === 1"
                      d="M512 0a512 512 0 1 1 0 1024A512 512 0 0 1 512 0z m267.849143 361.472a54.857143 54.857143 0 0 0-77.531429 0L455.168 608.621714 343.771429 497.225143a54.857143 54.857143 0 0 0-77.531429 77.531428l150.162286 150.235429a54.857143 54.857143 0 0 0 77.604571 0l285.842286-285.915429a54.857143 54.857143 0 0 0 0-77.531428z"
                      fill="#42B10B" />
                    <!-- 已关闭状态 - X图标 (红色) -->
                    <template v-else-if="ticket.status === 1">
                      <path d="M512 1024a512 512 0 0 1-512-512 512 512 0 0 1 512-512 512 512 0 0 1 512 512 512 512 0 0 1-512 512zM512 48.786286C256.804571 48.786286 48.786286 256.731429 48.786286 512c0 255.268571 208.018286 463.286857 463.213714 463.286857 255.195429 0 463.213714-208.091429 463.213714-463.286857C975.213714 256.804571 767.268571 48.786286 512 48.786286z"
                        fill="#EB4542" />
                      <path d="M551.424 512l208.822857-207.506286c10.313143-10.24 10.313143-27.209143 0-39.131428l-1.682286-1.755429a27.062857 27.062857 0 0 0-37.668571 0L512 472.868571 303.104 265.362286a27.062857 27.062857 0 0 0-37.668571 0l-1.755429 1.755428c-10.24 10.166857-10.24 27.136 0 39.058286L472.576 512 263.753143 719.506286c-10.313143 10.24-10.313143 27.282286 0 39.131428l1.682286 1.755429a27.062857 27.062857 0 0 0 37.668571 0L512 551.204571l208.896 207.433143a27.062857 27.062857 0 0 0 37.668571 0l1.755429-1.682285c10.24-10.24 10.24-27.209143 0-39.131429L551.424 512z"
                        fill="#EB4542" />
                    </template>
                  </svg>
                  {{ getStatusText(ticket.status, ticket.reply_status) }}
                </span>
              </n-tag>
              <n-text depth="3" style="font-size: 12px;">
                #{{ ticket.id }} · {{ new Date(ticket.created_at * 1000).toLocaleString() }}
              </n-text>
            </n-space>
          </div>
          <n-space>
            <AppButton variant="secondary" size="sm" :loading="loading" @click="refreshDetail">
              {{ loading ? tString('app.common.loading') : tString('app.common.refresh') }}
            </AppButton>
          </n-space>
        </n-space>
      </div>

      <n-divider style="margin: 16px 0;" />

      <!-- 消息列表 -->
      <div class="messages-container" ref="messagesContainer">
        <div v-if="loading" class="loading-container">
          <n-spin size="medium" />
          <p class="loading-text">{{ tString('app.tickets.loadingContent') }}</p>
        </div>
        <div v-else-if="messages.length === 0" class="empty-messages">
          <n-empty :description="tString('app.tickets.emptyMessages')" />
        </div>
        <div v-else class="messages-list">
          <div 
            v-for="msg in messages" 
            :key="msg.id" 
            :class="['message-item', msg.is_me ? 'message-me' : 'message-other']"
          >
            <div class="message-content">
              <div class="message-text">{{ msg.message }}</div>
              <div class="message-time">
                {{ new Date(msg.created_at * 1000).toLocaleString() }}
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 回复区域 -->
      <div v-if="ticket.status === 0" class="reply-section">
        <n-divider style="margin: 16px 0;" />
        <n-form ref="replyFormRef" :model="replyForm" :rules="replyRules">
          <n-form-item path="message">
            <n-input
              v-model:value="replyForm.message"
              type="textarea"
              :rows="4"
              :placeholder="tString('app.tickets.replyPlaceholder')"
              :disabled="replying"
            />
          </n-form-item>
          <n-space justify="end">
            <AppButton variant="secondary" size="md" :disabled="replying" @click="visible = false">
              {{ tString('app.common.close') }}
            </AppButton>
            <AppButton variant="primary" size="md" :loading="replying" @click="sendReply">
              {{ tString('app.tickets.sendReply') }}
            </AppButton>
          </n-space>
        </n-form>
      </div>
      <div v-else class="closed-notice">
        <n-alert type="info" :title="tString('app.tickets.closedTitle')" show-icon>
          {{ tString('app.tickets.closedDesc') }}
        </n-alert>
        <n-space justify="end" style="margin-top: 16px;">
          <AppButton variant="secondary" size="md" @click="visible = false">{{ tString('app.common.close') }}</AppButton>
        </n-space>
      </div>
    </div>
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

// 监听显示状态
watch(() => props.show, (newVal) => {
  visible.value = newVal
  if (newVal && props.ticketId) {
    loadTicketDetail()
  }
})

watch(visible, (newVal) => {
  emit('update:show', newVal)
})

// 获取级别类型
const getLevelType = (level: number) => {
  const types = { 0: 'info', 1: 'warning', 2: 'error' }
  return types[level as keyof typeof types] || 'info'
}

// 获取级别文本
const getLevelText = (level: number) => {
  const texts = {
    0: tString('app.tickets.levelLow'),
    1: tString('app.tickets.levelMedium'),
    2: tString('app.tickets.levelHigh')
  }
  return texts[level as keyof typeof texts] || tString('app.tickets.unknown')
}

// 获取状态类型
const getStatusType = (status: number, replyStatus?: number) => {
  if (status === 1) {
    return 'default' // 已关闭
  } else if (status === 0) {
    const reply = replyStatus ?? 0
    return reply === 0 ? 'warning' : 'success' // 待回复 : 已回复
  }
  return 'default'
}

// 获取状态文本
const getStatusText = (status: number, replyStatus?: number) => {
  if (status === 1) {
    return tString('app.tickets.statusClosed')
  } else if (status === 0) {
    const reply = replyStatus ?? 0
    return reply === 0 ? tString('app.tickets.statusWaiting') : tString('app.tickets.statusReplied')
  }
  return tString('app.tickets.unknown')
}

// 加载工单详情
const loadTicketDetail = async () => {
  if (!props.ticketId) return
  
  loading.value = true
  try {
    const detail = await apiClient.getTicketDetail(props.ticketId)
    ticket.value = detail
    messages.value = detail.message || []
    
    // 滚动到底部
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

// 刷新详情
const refreshDetail = () => {
  loadTicketDetail()
}

// 发送回复
const sendReply = async () => {
  if (!replyFormRef.value || !ticket.value) return
  
  try {
    await replyFormRef.value.validate()
    replying.value = true
    
    await apiClient.replyTicket({
      id: ticket.value.id,
      message: replyForm.value.message
    })
    
    message.success('回复发送成功')
    replyForm.value.message = ''
    
    // 刷新消息列表
    await loadTicketDetail()
    emit('refresh')
    
  } catch (error: any) {
    message.error(error.response?.data?.message || '发送回复失败')
    console.error('发送回复失败:', error)
  } finally {
    replying.value = false
  }
}

// 滚动到底部
const scrollToBottom = () => {
  if (messagesContainer.value) {
    messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight
  }
}
</script>

<style scoped>
.ticket-detail {
  max-height: 70vh;
  display: flex;
  flex-direction: column;
}

.ticket-header {
  flex-shrink: 0;
}

.messages-container {
  flex: 1;
  max-height: 400px;
  overflow-y: auto;
  padding: 8px 0;
}

.loading-container {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  height: 200px;
  gap: 16px;
}

.loading-text {
  color: #666;
  font-size: 14px;
  margin: 0;
}

.empty-messages {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 200px;
}

.messages-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.message-item {
  display: flex;
}

.message-me {
  justify-content: flex-end;
}

.message-other {
  justify-content: flex-start;
}

.message-content {
  max-width: 70%;
  padding: 12px 16px;
  border-radius: 12px;
  position: relative;
}

.message-me .message-content {
  background: #18a058;
  color: white;
}

.message-other .message-content {
  background: #f6f6f6;
  color: #333;
}

.message-text {
  word-wrap: break-word;
  white-space: pre-wrap;
  line-height: 1.5;
}

.message-time {
  font-size: 11px;
  opacity: 0.7;
  margin-top: 4px;
  text-align: right;
}

.message-other .message-time {
  text-align: left;
}

.reply-section {
  flex-shrink: 0;
}

.closed-notice {
  flex-shrink: 0;
}
</style>
