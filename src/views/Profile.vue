<template>
  <div class="profile-page">
    <n-grid :cols="1" :x-gap="24" :y-gap="24">
      <!-- 安全设置 -->
      <n-grid-item>
        <n-card :title="tString('app.profile.securityTitle')">
          <n-form :model="securityForm" :rules="securityRules" ref="securityFormRef" label-placement="left" label-width="120px">
            <n-form-item :label="tString('app.profile.currentPassword')" path="currentPassword">
              <n-input
                v-model:value="securityForm.currentPassword"
                type="password"
                :placeholder="tString('app.profile.enterCurrentPassword')"
                show-password-on="mousedown"
              />
            </n-form-item>

            <n-form-item :label="tString('app.profile.newPassword')" path="newPassword">
              <n-input
                v-model:value="securityForm.newPassword"
                type="password"
                :placeholder="tString('app.profile.enterNewPassword')"
                show-password-on="mousedown"
              />
            </n-form-item>

            <n-form-item :label="tString('app.profile.confirmPassword')" path="confirmPassword">
              <n-input
                v-model:value="securityForm.confirmPassword"
                type="password"
                :placeholder="tString('app.profile.enterConfirmPassword')"
                show-password-on="mousedown"
              />
            </n-form-item>

            <n-form-item>
              <AppButton variant="primary" size="md" :loading="changingPassword" @click="changePassword">
                {{ tString('app.profile.changePasswordBtn') }}
              </AppButton>
            </n-form-item>
          </n-form>
        </n-card>
      </n-grid-item>

      <!-- 通知设置 -->
      <n-grid-item>
        <n-card :title="tString('app.profile.notificationTitle')">
          <n-form :model="notificationForm" label-placement="left" label-width="120px">
            <n-form-item :label="tString('app.profile.expireEmail')">
              <n-space align="center">
                <n-switch
                  v-model:value="notificationForm.remind_expire"
                  :checked-value="1"
                  :unchecked-value="0"
                  :loading="savingExpireNotification"
                  @update:value="(value: number) => handleNotificationChange('remind_expire', value)"
                />
                <n-text depth="3" style="font-size: 14px;">
                  {{ tString('app.profile.expireEmailDesc') }}
                </n-text>
              </n-space>
            </n-form-item>

            <n-form-item :label="tString('app.profile.trafficEmail')">
              <n-space align="center">
                <n-switch
                  v-model:value="notificationForm.remind_traffic"
                  :checked-value="1"
                  :unchecked-value="0"
                  :loading="savingTrafficNotification"
                  @update:value="(value: number) => handleNotificationChange('remind_traffic', value)"
                />
                <n-text depth="3" style="font-size: 14px;">
                  {{ tString('app.profile.trafficEmailDesc') }}
                </n-text>
              </n-space>
            </n-form-item>
          </n-form>
        </n-card>
      </n-grid-item>

      <!-- 订阅管理 -->
      <n-grid-item>
        <n-card :title="tString('app.profile.subscriptionTitle')">
          <n-space vertical>
            <n-alert type="warning">
              <strong>{{ tString('app.profile.resetSubTitle') }}</strong><br>
              {{ tString('app.profile.resetSubDesc') }}
            </n-alert>

            <AppButton variant="warning" size="md" :loading="resetting" @click="resetSubscription">
              {{ tString('app.profile.resetSubBtn') }}
            </AppButton>
          </n-space>
        </n-card>
      </n-grid-item>
    </n-grid>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useMessage } from '@/composables/useToast'
import type { FormInst, FormRules } from 'naive-ui'
import { useAuthStore } from '@/stores/auth'
import { useRouter } from 'vue-router'
import { apiClient } from '@/api/client'
import AppButton from '@/components/ui/AppButton.vue'
import { useGlobalI18n } from '@/i18n'

const { tString } = useGlobalI18n()

const message = useMessage()
const authStore = useAuthStore()
const router = useRouter()

// 状态
const changingPassword = ref(false)
const resetting = ref(false)
const savingExpireNotification = ref(false)
const savingTrafficNotification = ref(false)

// 表单引用
const securityFormRef = ref<FormInst | null>(null)

// 安全设置表单
const securityForm = reactive({
  currentPassword: '',
  newPassword: '',
  confirmPassword: ''
})

// 通知设置表单
const notificationForm = reactive({
  remind_expire: 1,    // 默认开启到期提醒
  remind_traffic: 1    // 默认开启流量提醒
})

// 安全设置验证规则
const securityRules: FormRules = {
  currentPassword: [
    { required: true, message: '请输入当前密码', trigger: 'blur' }
  ],
  newPassword: [
    { required: true, message: '请输入新密码', trigger: 'blur' },
    { min: 6, message: '密码长度不能少于6位', trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, message: '请确认新密码', trigger: 'blur' },
    {
      validator: (_rule: any, value: string) => {
        return value === securityForm.newPassword
      },
      message: '两次输入的密码不一致',
      trigger: 'blur'
    }
  ]
}



// 修改密码
const changePassword = async () => {
  if (!securityFormRef.value) return

  try {
    await securityFormRef.value.validate()
    changingPassword.value = true

    await apiClient.changePassword({
      old_password: securityForm.currentPassword,
      new_password: securityForm.newPassword
    })

    message.success('密码修改成功，即将跳转到登录页面')

    // 清除本地登录状态
    authStore.logout()

    // 延迟跳转，让用户看到成功消息
    setTimeout(() => {
      router.push('/login')
    }, 2000)

  } catch (error: any) {
    const errorMsg = error.response?.data?.message || '密码修改失败'
    message.error(errorMsg)
    console.error('修改密码失败:', error)
  } finally {
    changingPassword.value = false
  }
}

// 初始化通知设置
const initNotificationSettings = () => {
  const user = authStore.user
  if (user) {
    notificationForm.remind_expire = user.remind_expire ?? 1
    notificationForm.remind_traffic = user.remind_traffic ?? 1
  }
}

// 处理通知设置变化
const handleNotificationChange = async (type: 'remind_expire' | 'remind_traffic', value: number) => {
  // 根据类型设置对应的loading状态
  const loadingRef = type === 'remind_expire' ? savingExpireNotification : savingTrafficNotification
  loadingRef.value = true

  try {
    const updateData = { [type]: value }
    await apiClient.updateUserSettings(updateData)

    // 更新本地用户信息
    if (authStore.user) {
      authStore.user[type] = value
      authStore.persistUser()
    }

    // 显示对应的成功消息
    const messages = {
      remind_expire: value === 1 ? '到期邮件提醒已开启' : '到期邮件提醒已关闭',
      remind_traffic: value === 1 ? '流量邮件提醒已开启' : '流量邮件提醒已关闭'
    }
    message.success(messages[type])
  } catch (error: any) {
    // 如果保存失败，恢复原来的状态
    notificationForm[type] = notificationForm[type] === 1 ? 0 : 1
    const errorMsg = error.response?.data?.message || '设置通知失败'
    message.error(errorMsg)
    console.error('设置通知失败:', error)
  } finally {
    loadingRef.value = false
  }
}

// 重置订阅链接
const resetSubscription = async () => {
  resetting.value = true
  try {
    const newSubscribeUrl = await apiClient.resetSubscribe()
    message.success('订阅链接已重置，请及时更新客户端配置')
    console.log('新的订阅链接:', newSubscribeUrl)
  } catch (error: any) {
    const errorMsg = error.response?.data?.message || '重置订阅链接失败'
    message.error(errorMsg)
    console.error('重置失败:', error)
  } finally {
    resetting.value = false
  }
}

// 页面加载时初始化
onMounted(() => {
  initNotificationSettings()
})
</script>

<style scoped>
.profile-page {
  padding: 24px;
  max-width: 800px;
  margin: 0 auto;
}

:deep(.n-card) {
  border-radius: 16px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
  border: 1px solid rgba(0, 0, 0, 0.06);
}

:deep(.n-card-header) {
  padding: 24px 24px 0;
  font-weight: 600;
  font-size: 18px;
  color: #1f2937;
}

:deep(.n-card__content) {
  padding: 24px;
}

:deep(.n-form-item-label) {
  font-weight: 500;
  color: #374151;
}

:deep(.n-input) {
  border-radius: 8px;
}

:deep(.n-button) {
  border-radius: 8px;
  font-weight: 500;
}

:deep(.n-alert) {
  border-radius: 12px;
  border: none;
}

/* 移动端适配 */
@media (max-width: 768px) {
  .profile-page {
    padding: 16px;
  }

  :deep(.n-card-header) {
    padding: 20px 20px 0;
    font-size: 16px;
  }

  :deep(.n-card__content) {
    padding: 20px;
  }

  :deep(.n-form) {
    --n-label-width: 100px !important;
  }
}
</style>
