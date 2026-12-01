<template>
  <DesktopModal
    v-model:show="visible"
    :title="tString('app.tickets.createBtn')"
    width="540px"
    :show-close-button="true"
    @close="visible = false"
  >
    <div class="create-ticket-form">
      <n-form ref="formRef" :model="formData" :rules="formRules" label-placement="top">
        <n-form-item :label="tString('app.tickets.subjectLabel')" path="subject">
          <n-input
            v-model:value="formData.subject"
            :placeholder="tString('app.tickets.subjectPlaceholder')"
            :disabled="creating"
            size="large"
          />
        </n-form-item>

        <!-- 可视化三段式优先级卡片选择器 -->
        <n-form-item :label="tString('app.tickets.priorityLabel')" path="level">
          <div class="priority-grid" role="radiogroup">
            <button
              v-for="option in levelOptions"
              :key="option.value"
              type="button"
              role="radio"
              :aria-checked="formData.level === option.value"
              :disabled="creating"
              class="priority-option"
              :class="[option.toneClass, { 'is-active': formData.level === option.value }]"
              @click="formData.level = option.value"
            >
              <span class="priority-dot" aria-hidden="true"></span>
              <span class="priority-text">{{ option.label }}</span>
            </button>
          </div>
        </n-form-item>

        <n-form-item :label="tString('app.tickets.messageLabel')" path="message">
          <n-input
            v-model:value="formData.message"
            type="textarea"
            :rows="5"
            :placeholder="tString('app.tickets.messagePlaceholder')"
            :disabled="creating"
          />
        </n-form-item>
      </n-form>
    </div>

    <template #footer>
      <div class="create-ticket-footer">
        <AppButton variant="secondary" size="md" :disabled="creating" @click="visible = false">
          {{ tString('app.common.cancel') }}
        </AppButton>
        <AppButton variant="primary" size="md" :loading="creating" @click="handleSubmit">
          {{ tString('app.tickets.createBtn') }}
        </AppButton>
      </div>
    </template>
  </DesktopModal>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useMessage } from '@/composables/useToast'
import type { FormInst, FormRules } from 'naive-ui'
import { apiClient } from '@/api/client'
import type { CreateTicketRequest } from '@/api/client'
import DesktopModal from '@/components/DesktopModal.vue'
import AppButton from '@/components/ui/AppButton.vue'
import { useGlobalI18n } from '@/i18n'

const { tString } = useGlobalI18n()

interface Props {
  show: boolean
}

interface Emits {
  (e: 'update:show', value: boolean): void
  (e: 'success'): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

const message = useMessage()

// 响应式状态
const visible = ref(false)
const creating = ref(false)

// 表单相关
const formRef = ref<FormInst | null>(null)
const formData = ref<CreateTicketRequest>({
  subject: '',
  level: 0,
  message: ''
})

// 优先级选项（响应式随语言切换更新）
const levelOptions = computed(() => [
  { label: tString('app.tickets.levelLowOption'), value: 0, toneClass: 'is-low' },
  { label: tString('app.tickets.levelMediumOption'), value: 1, toneClass: 'is-medium' },
  { label: tString('app.tickets.levelHighOption'), value: 2, toneClass: 'is-high' }
])

// 表单验证规则
const formRules: FormRules = {
  subject: [
    { required: true, message: '请输入工单主题', trigger: 'blur' },
    { min: 5, message: '主题不能少于5个字符', trigger: 'blur' },
    { max: 100, message: '主题不能超过100个字符', trigger: 'blur' }
  ],
  level: [
    { required: true, message: '请选择优先级', trigger: 'change', type: 'number' }
  ],
  message: [
    { required: true, message: '请输入问题描述', trigger: 'blur' },
    { min: 10, message: '问题描述不能少于10个字符', trigger: 'blur' },
    { max: 1000, message: '问题描述不能超过1000个字符', trigger: 'blur' }
  ]
}

watch(() => props.show, (newVal) => {
  visible.value = newVal
})

watch(visible, (newVal) => {
  emit('update:show', newVal)
  if (!newVal) {
    resetForm()
  }
})

const resetForm = () => {
  formData.value = {
    subject: '',
    level: 0,
    message: ''
  }
  formRef.value?.restoreValidation()
}

const handleSubmit = async () => {
  if (!formRef.value) return

  try {
    await formRef.value.validate()
    creating.value = true

    await apiClient.createTicket(formData.value)

    message.success('工单创建成功')
    visible.value = false
    emit('success')
  } catch (error: any) {
    // 友好化处理旧库 last_reply_user_id 非空无默认值导致的 1364 错误
    const rawMsg: string = error?.response?.data?.message || ''
    const sql1364 = /SQLSTATE\[HY000\].*1364/i.test(rawMsg)
    const lastReplyField = /last_reply\s*_?user\s*_?id/i.test(rawMsg)
    if (sql1364 && lastReplyField) {
      message.error('创建失败：工单系统配置需管理员修复，请稍后再试')
    } else if (rawMsg || error?.message) {
      message.error(rawMsg || '创建工单失败')
    }
    console.error('创建工单失败:', error)
  } finally {
    creating.value = false
  }
}
</script>

<style scoped>
.create-ticket-form {
  padding: 2px 0;
}

:deep(.n-form-item) {
  margin-bottom: 18px;
}

:deep(.n-form-item:last-child) {
  margin-bottom: 0;
}

:deep(.n-form-item-label) {
  font-size: 13px;
  font-weight: 600;
  color: #334155;
  padding-bottom: 6px;
}

:deep(.n-input) {
  border-radius: 10px;
}

:deep(.n-input--textarea .n-input__textarea) {
  border-radius: 10px;
  resize: vertical;
  min-height: 116px;
}

/* 三段式优先级卡片选择器 */
.priority-grid {
  width: 100%;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
}

.priority-option {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  padding: 10px 10px;
  border-radius: 10px;
  border: 1.5px solid #e5ecea;
  background: #f8faf9;
  color: #475569;
  font-size: 12.5px;
  font-weight: 500;
  cursor: pointer;
  transition: border-color 0.16s ease, background-color 0.16s ease, color 0.16s ease;
}

.priority-option:hover:not(:disabled) {
  border-color: rgba(41, 135, 115, 0.35);
  background: #ffffff;
}

.priority-option:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.priority-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  flex-shrink: 0;
}

.priority-option.is-low .priority-dot {
  background: #298773;
}

.priority-option.is-medium .priority-dot {
  background: #d99a2b;
}

.priority-option.is-high .priority-dot {
  background: #e26868;
}

.priority-option.is-active.is-low {
  border-color: #298773;
  background: #edf6f3;
  color: #1f6b5b;
  font-weight: 600;
}

.priority-option.is-active.is-medium {
  border-color: #d99a2b;
  background: #fef6e8;
  color: #a86b12;
  font-weight: 600;
}

.priority-option.is-active.is-high {
  border-color: #e26868;
  background: #fdf0f0;
  color: #c54949;
  font-weight: 600;
}

.priority-text {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.create-ticket-footer {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 10px;
}

/* 深色模式适配 */
:global(html.dark) .create-ticket-form :deep(.n-form-item-label) {
  color: #cbd5e1;
}

:global(html.dark) .priority-option {
  background: #0e151e;
  border-color: rgba(148, 163, 184, 0.16);
  color: #94a3b8;
}

:global(html.dark) .priority-option:hover:not(:disabled) {
  background: #16212e;
  border-color: rgba(102, 201, 179, 0.32);
  color: #e2e8f0;
}

:global(html.dark) .priority-option.is-active.is-low {
  border-color: #43b39c;
  background: rgba(41, 135, 115, 0.22);
  color: #7cd4c0;
}

:global(html.dark) .priority-option.is-active.is-medium {
  border-color: #d99a2b;
  background: rgba(217, 154, 43, 0.2);
  color: #f0b956;
}

:global(html.dark) .priority-option.is-active.is-high {
  border-color: #e26868;
  background: rgba(226, 104, 104, 0.2);
  color: #f38b8b;
}

@media (max-width: 560px) {
  .priority-grid {
    grid-template-columns: 1fr;
  }
}
</style>
