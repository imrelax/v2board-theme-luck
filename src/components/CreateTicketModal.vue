<template>
  <DesktopModal
    v-model:show="visible"
    :title="tString('app.tickets.createBtn')"
    width="600px"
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
          />
        </n-form-item>

        <n-form-item :label="tString('app.tickets.priorityLabel')" path="level">
          <n-select
            v-model:value="formData.level"
            :options="levelOptions"
            :placeholder="tString('app.tickets.priorityPlaceholder')"
            :disabled="creating"
          />
        </n-form-item>

        <n-form-item :label="tString('app.tickets.messageLabel')" path="message">
          <n-input
            v-model:value="formData.message"
            type="textarea"
            :rows="6"
            :placeholder="tString('app.tickets.messagePlaceholder')"
            :disabled="creating"
          />
        </n-form-item>
      </n-form>
    </div>

    <template #footer>
      <n-space justify="end">
        <AppButton variant="secondary" size="md" :disabled="creating" @click="visible = false">
          {{ tString('app.common.cancel') }}
        </AppButton>
        <AppButton variant="primary" size="md" :loading="creating" @click="handleSubmit">
          {{ tString('app.tickets.createBtn') }}
        </AppButton>
      </n-space>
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
  { label: tString('app.tickets.levelLowOption'), value: 0 },
  { label: tString('app.tickets.levelMediumOption'), value: 1 },
  { label: tString('app.tickets.levelHighOption'), value: 2 }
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

// 监听显示状态
watch(() => props.show, (newVal) => {
  visible.value = newVal
})

watch(visible, (newVal) => {
  emit('update:show', newVal)
  if (!newVal) {
    // 关闭时重置表单
    resetForm()
  }
})

// 重置表单
const resetForm = () => {
  formData.value = {
    subject: '',
    level: 0,
    message: ''
  }
  formRef.value?.restoreValidation()
}

// 提交表单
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
    // 友好化处理数据库约束报错（兼容旧库 last_reply_user_id 非空无默认值导致的 1364 错误）
    const rawMsg: string = error?.response?.data?.message || ''
    const sql1364 = /SQLSTATE\[HY000\].*1364/i.test(rawMsg)
    const lastReplyField = /last_reply\s*_?user\s*_?id/i.test(rawMsg)
    if (sql1364 && lastReplyField) {
      // AURA-X: Modify - 前端拦截友好提示，避免SQL错误直出。Confirmed via 寸止
      message.error('创建失败：工单系统配置需管理员修复，请稍后再试')
    } else {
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
  padding: 8px 0;
}

/* 表单项间距优化 */
:deep(.n-form-item) {
  margin-bottom: 24px;
}

:deep(.n-form-item:last-child) {
  margin-bottom: 0;
}

/* 输入框样式优化 */
:deep(.n-input) {
  border-radius: 8px;
}

:deep(.n-select) {
  border-radius: 8px;
}

/* 文本域样式 */
:deep(.n-input--textarea .n-input__textarea) {
  border-radius: 8px;
  resize: vertical;
  min-height: 120px;
}

/* 标签样式 */
:deep(.n-form-item-label) {
  font-weight: 600;
  color: #1d1d1f;
  margin-bottom: 8px;
}
</style>
