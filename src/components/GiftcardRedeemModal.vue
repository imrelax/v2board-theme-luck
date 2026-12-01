<template>
  <DesktopModal
    v-model:show="showModal"
    :title="tString('app.giftcard.title')"
    :show-close-button="true"
    :width="480"
    @close="handleClose"
  >
    <div class="giftcard-redeem-content">
      <!-- 礼品卡输入 -->
      <div class="input-section">
        <div class="input-label">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="input-icon">
            <rect x="3" y="8" width="18" height="4" rx="1"/>
            <path d="M12 8v13"/>
            <path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7"/>
            <path d="M7.5 8a2.5 2.5 0 0 1 0-5A4.8 8 0 0 1 12 8a4.8 8 0 0 1 4.5-5 2.5 2.5 0 0 1 0 5"/>
          </svg>
          {{ tString('app.giftcard.codeLabel') }}
        </div>
        <input
          v-model="giftcardCode"
          type="text"
          :placeholder="tString('app.giftcard.codePlaceholder')"
          class="giftcard-input"
          :disabled="redeeming"
          @keyup.enter="handleRedeem"
        />
        <div class="input-hint">
          {{ isXboard ? tString('app.giftcard.hintXboard') : tString('app.giftcard.hintV2board') }}
        </div>

        <!-- Xboard 礼品卡预览信息 -->
        <div v-if="isXboard && previewInfo" class="preview-card" :class="{ 'is-unavailable': !previewInfo.can_redeem }">
          <div class="preview-header">
            <span class="preview-name">{{ previewInfo.code_info?.template?.name || tString('app.giftcard.defaultName') }}</span>
            <span class="preview-status" :class="previewInfo.can_redeem ? 'ok' : 'disabled'">
              {{ previewInfo.can_redeem ? tString('app.giftcard.canRedeem') : (previewInfo.reason || tString('app.giftcard.cannotRedeem')) }}
            </span>
          </div>
          <div v-if="previewRewardsSummary.length > 0" class="preview-rewards">
            {{ tString('app.giftcard.rewardsPrefix') }}{{ previewRewardsSummary.join('、') }}
          </div>
        </div>
      </div>

      <!-- 兑换说明 -->
      <div class="info-section">
        <div class="info-title">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="info-icon">
            <circle cx="12" cy="12" r="10"/>
            <path d="M12 16v-4"/>
            <path d="M12 8h.01"/>
          </svg>
          {{ tString('app.giftcard.typesTitle') }}
        </div>
        <div class="info-list">
          <div class="info-item">
            <span class="type-badge balance">{{ tString('app.giftcard.typeBalance') }}</span>
            <span class="type-desc">{{ tString('app.giftcard.typeBalanceDesc') }}</span>
          </div>
          <div class="info-item">
            <span class="type-badge duration">{{ tString('app.giftcard.typeDuration') }}</span>
            <span class="type-desc">{{ tString('app.giftcard.typeDurationDesc') }}</span>
          </div>
          <div class="info-item">
            <span class="type-badge traffic">{{ tString('app.giftcard.typeTraffic') }}</span>
            <span class="type-desc">{{ tString('app.giftcard.typeTrafficDesc') }}</span>
          </div>
          <div class="info-item">
            <span class="type-badge reset">{{ tString('app.giftcard.typeReset') }}</span>
            <span class="type-desc">{{ tString('app.giftcard.typeResetDesc') }}</span>
          </div>
          <div class="info-item">
            <span class="type-badge plan">{{ tString('app.giftcard.typePlan') }}</span>
            <span class="type-desc">{{ tString('app.giftcard.typePlanDesc') }}</span>
          </div>
        </div>
      </div>
    </div>

    <template #footer>
      <div class="modal-footer">
        <AppButton
          variant="secondary"
          size="md"
          :disabled="redeeming || previewLoading"
          @click="handleClose"
        >
          {{ tString('app.common.cancel') }}
        </AppButton>
        <AppButton
          v-if="isXboard"
          variant="soft"
          size="md"
          :loading="previewLoading"
          :disabled="!giftcardCode.trim() || redeeming"
          @click="handlePreview"
        >
          {{ previewLoading ? tString('app.giftcard.previewing') : tString('app.giftcard.previewBtn') }}
        </AppButton>
        <AppButton
          variant="primary"
          size="md"
          :loading="redeeming"
          :disabled="!giftcardCode.trim()"
          @click="handleRedeem"
        >
          {{ redeeming ? tString('app.giftcard.redeeming') : tString('app.giftcard.redeemBtn') }}
        </AppButton>
      </div>
    </template>
  </DesktopModal>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useMessage } from '@/composables/useToast'
import {
  apiClient,
  type XboardGiftcardCheckResponse,
  type XboardGiftcardRewards,
  type XboardGiftcardResponse,
  type V2BoardGiftcardResponse
} from '@/api/client'
import { isXboardBackend } from '@/utils/configLoader'
import { extractBackendErrorMessage } from '@/utils/apiError'
import DesktopModal from '@/components/DesktopModal.vue'
import AppButton from '@/components/ui/AppButton.vue'
import { useGlobalI18n } from '@/i18n'

interface Props {
  show: boolean
}

interface Emits {
  (e: 'update:show', value: boolean): void
  (e: 'success', data: any): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

const message = useMessage()
const { tString } = useGlobalI18n()
const isXboard = computed(() => isXboardBackend((window as any).V2BOARD_CONFIG))

// 响应式数据
const giftcardCode = ref('')
const redeeming = ref(false)
const previewLoading = ref(false)
const previewInfo = ref<XboardGiftcardCheckResponse | null>(null)

// 计算属性
const showModal = computed({
  get: () => props.show,
  set: (value) => emit('update:show', value)
})

const formatXboardRewards = (rewards?: XboardGiftcardRewards | null): string[] => {
  if (!rewards) return []
  const items: string[] = []
  if (rewards.balance) {
    items.push(`余额 ¥${(rewards.balance / 100).toFixed(2)}`)
  }
  if (rewards.transfer_enable) {
    const gb = (rewards.transfer_enable / 1073741824).toFixed(2)
    items.push(`流量 ${gb}GB`)
  }
  if (rewards.device_limit) {
    items.push(`设备数 +${rewards.device_limit}`)
  }
  if (rewards.expire_days) {
    items.push(`有效期 +${rewards.expire_days}天`)
  }
  if (rewards.reset_package) {
    items.push('重置已用流量')
  }
  if (rewards.plan_id) {
    const days = rewards.plan_validity_days
    items.push(days ? `激活套餐(${days}天)` : '激活套餐')
  }
  return items
}

const previewRewardsSummary = computed(() =>
  formatXboardRewards(previewInfo.value?.reward_preview)
)

// 处理关闭
const handleClose = () => {
  if (!redeeming.value && !previewLoading.value) {
    giftcardCode.value = ''
    previewInfo.value = null
    emit('update:show', false)
  }
}

// 翻译 V2Board 英文错误消息（Xboard 原生中文错误直接透传）
const translateErrorMessage = (msg: string): string => {
  const translations: Record<string, string> = {
    'The gift card has already been used by this user': '该礼品卡已被您使用过',
    'The gift card does not exist': '礼品卡不存在',
    'The gift card is not yet valid': '礼品卡尚未生效',
    'The gift card has expired': '礼品卡已过期',
    'The gift card usage limit has been reached': '礼品卡使用次数已达上限',
    'Not suitable gift card type': '礼品卡类型不适用',
    'Unknown gift card type': '未知的礼品卡类型',
    'Save failed': '保存失败',
    'The user does not exist': '用户不存在'
  }
  return translations[msg] || msg
}

// Xboard 礼品卡预览
const handlePreview = async () => {
  const code = giftcardCode.value.trim()
  if (!code) {
    message.warning('请输入礼品卡兑换码')
    return
  }
  if (previewLoading.value) return

  try {
    previewLoading.value = true
    previewInfo.value = null
    const preview = await apiClient.checkGiftcard(code)
    previewInfo.value = preview
    if (!preview.can_redeem && preview.reason) {
      message.warning(preview.reason)
    }
  } catch (error: any) {
    const rawMsg = extractBackendErrorMessage(error, '查询失败，请检查兑换码是否正确')
    message.error(translateErrorMessage(rawMsg))
  } finally {
    previewLoading.value = false
  }
}

// 处理兑换（兼容 V2Board 与 Xboard 双后端）
const handleRedeem = async () => {
  const code = giftcardCode.value.trim()
  if (!code) {
    message.warning('请输入礼品卡卡密')
    return
  }

  if (redeeming.value) return

  try {
    redeeming.value = true

    const response = await apiClient.redeemGiftcard(code)

    // Xboard 响应格式：{ message, rewards, invite_rewards, template_name }
    if (response && typeof response === 'object' && 'rewards' in response) {
      const xboardResp = response as XboardGiftcardResponse
      const rewardItems = formatXboardRewards(xboardResp.rewards)
      const successMessage = rewardItems.length > 0
        ? `兑换成功：${rewardItems.join('、')}`
        : (xboardResp.message || '礼品卡兑换成功')

      message.success(successMessage)
      emit('success', xboardResp)
      handleClose()
      return
    }

    // V2Board 响应格式：{ data, type, value }
    const v2Resp = response as V2BoardGiftcardResponse
    if (v2Resp?.data !== false) {
      const typeMessages: Record<number, string> = {
        1: `成功兑换 ¥${((v2Resp.value || 0) / 100).toFixed(2)} 余额`,
        2: `成功延长 ${v2Resp.value} 天有效期`,
        3: `成功增加 ${v2Resp.value}GB 流量`,
        4: '成功重置已用流量',
        5: `成功激活 ${v2Resp.value} 天套餐`
      }

      const successMessage = typeMessages[v2Resp.type] || '礼品卡兑换成功'
      message.success(successMessage)
      emit('success', { type: v2Resp.type, value: v2Resp.value })
      handleClose()
    }
  } catch (error: any) {
    console.error('礼品卡兑换失败:', error)
    const rawMsg = extractBackendErrorMessage(error, '兑换失败，请稍后重试')
    message.error(translateErrorMessage(rawMsg))
  } finally {
    redeeming.value = false
  }
}
</script>

<style scoped>
.giftcard-redeem-content {
  padding: 24px;
  background: linear-gradient(135deg,
    rgba(240, 253, 250, 0.4) 0%,
    rgba(255, 255, 255, 0.9) 100%);
  border-radius: 16px;
  border: 1px solid rgba(102, 201, 179, 0.1);
  margin: -8px -24px 16px -24px;
}

.input-section {
  margin-bottom: 24px;
  padding: 20px;
  background: rgba(255, 255, 255, 0.8);
  border-radius: 12px;
  border: 1px solid rgba(102, 201, 179, 0.15);
}

.input-label {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  font-weight: 600;
  color: #374151;
  margin-bottom: 12px;
}

.input-icon {
  color: #66c9b3;
}

.giftcard-input {
  width: 100%;
  padding: 16px 20px;
  border: 2px solid rgba(102, 201, 179, 0.2);
  border-radius: 12px;
  font-size: 18px;
  font-family: 'SF Mono', 'Monaco', 'Inconsolata', 'Roboto Mono', monospace;
  letter-spacing: 2px;
  text-transform: uppercase;
  text-align: center;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  background: linear-gradient(135deg,
    rgba(255, 255, 255, 0.95) 0%,
    rgba(248, 250, 252, 0.9) 100%);
  box-shadow:
    inset 0 2px 4px rgba(102, 201, 179, 0.05),
    0 1px 3px rgba(0, 0, 0, 0.05);
}

.giftcard-input:focus {
  outline: none;
  border-color: #66c9b3;
  background: linear-gradient(135deg,
    rgba(255, 255, 255, 1) 0%,
    rgba(240, 253, 250, 0.8) 100%);
  box-shadow:
    0 0 0 4px rgba(102, 201, 179, 0.15),
    inset 0 2px 4px rgba(102, 201, 179, 0.08),
    0 4px 12px rgba(102, 201, 179, 0.1);
  transform: translateY(-1px);
}

.giftcard-input:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.input-hint {
  font-size: 12px;
  color: #9ca3af;
  margin-top: 8px;
}

.preview-card {
  margin-top: 12px;
  padding: 12px 14px;
  border-radius: 12px;
  background: rgba(102, 201, 179, 0.08);
  border: 1px solid rgba(102, 201, 179, 0.28);
}

.preview-card.is-unavailable {
  background: rgba(239, 68, 68, 0.06);
  border-color: rgba(239, 68, 68, 0.24);
}

.preview-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.preview-name {
  font-size: 13.5px;
  font-weight: 600;
  color: #1d1d1f;
}

.preview-status {
  font-size: 12px;
  font-weight: 500;
  padding: 2px 8px;
  border-radius: 9999px;
}

.preview-status.ok {
  background: rgba(102, 201, 179, 0.2);
  color: #2c8f7a;
}

.preview-status.disabled {
  background: rgba(239, 68, 68, 0.14);
  color: #dc2626;
}

.preview-rewards {
  margin-top: 6px;
  font-size: 12.5px;
  color: #475569;
  line-height: 1.5;
}

.btn-preview {
  background: rgba(102, 201, 179, 0.14);
  color: #2c8f7a;
  border: 1px solid rgba(102, 201, 179, 0.35);
}

.btn-preview:hover:not(:disabled) {
  background: rgba(102, 201, 179, 0.22);
}

.info-section {
  background: linear-gradient(135deg,
    rgba(102, 201, 179, 0.08) 0%,
    rgba(240, 253, 250, 0.9) 50%,
    rgba(255, 255, 255, 0.95) 100%);
  border-radius: 12px;
  padding: 24px;
  border: 2px solid rgba(102, 201, 179, 0.15);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.8),
    0 2px 8px rgba(102, 201, 179, 0.08);
}

.info-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  font-weight: 600;
  color: #374151;
  margin-bottom: 12px;
}

.info-icon {
  color: #66c9b3;
}

.info-list {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}

.info-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  background: rgba(255, 255, 255, 0.7);
  border-radius: 8px;
  border: 1px solid rgba(102, 201, 179, 0.1);
  transition: all 0.2s ease;
}

.info-item:hover {
  background: rgba(255, 255, 255, 0.9);
  border-color: rgba(102, 201, 179, 0.2);
  transform: translateY(-1px);
  box-shadow: 0 2px 8px rgba(102, 201, 179, 0.1);
}

.type-badge {
  padding: 6px 12px;
  border-radius: 8px;
  font-size: 12px;
  font-weight: 700;
  min-width: 48px;
  text-align: center;
  color: white;
  box-shadow:
    0 2px 4px rgba(0, 0, 0, 0.1),
    inset 0 1px 0 rgba(255, 255, 255, 0.2);
  flex-shrink: 0;
}

.type-badge.balance {
  background: linear-gradient(135deg, #f59e0b, #d97706);
}

.type-badge.duration {
  background: linear-gradient(135deg, #3b82f6, #2563eb);
}

.type-badge.traffic {
  background: linear-gradient(135deg, #10b981, #059669);
}

.type-badge.reset {
  background: linear-gradient(135deg, #8b5cf6, #7c3aed);
}

.type-badge.plan {
  background: linear-gradient(135deg, #ef4444, #dc2626);
}

.type-desc {
  font-size: 13px;
  font-weight: 500;
  color: #374151;
  flex: 1;
}

.modal-footer {
  display: flex;
  gap: 16px;
  justify-content: center;
  padding: 24px;
  border-top: 2px solid rgba(102, 201, 179, 0.15);
  background: linear-gradient(135deg,
    rgba(240, 253, 250, 0.6) 0%,
    rgba(255, 255, 255, 0.9) 50%,
    rgba(248, 250, 252, 0.8) 100%);
  margin: 24px -24px -24px -24px;
  border-radius: 0 0 16px 16px;
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.8),
    0 -2px 8px rgba(102, 201, 179, 0.05);
}

/* 取消按钮样式已移除，使用通用按钮样式 */

/* 取消按钮相关样式已移除 */

/* 兑换按钮样式已移除，使用通用按钮样式 */

/* 兑换按钮相关样式已移除 */

.loading-spinner {
  width: 18px;
  height: 18px;
  border: 2.5px solid rgba(255, 255, 255, 0.25);
  border-top: 2.5px solid rgba(255, 255, 255, 0.9);
  border-right: 2.5px solid rgba(255, 255, 255, 0.7);
  border-radius: 50%;
  animation: spin 0.8s cubic-bezier(0.68, -0.55, 0.265, 1.55) infinite;
  box-shadow:
    0 0 0 1px rgba(255, 255, 255, 0.1),
    inset 0 0 0 1px rgba(255, 255, 255, 0.1);
}

@keyframes spin {
  0% {
    transform: rotate(0deg);
    border-top-color: rgba(255, 255, 255, 0.9);
    border-right-color: rgba(255, 255, 255, 0.7);
  }
  25% {
    border-top-color: rgba(255, 255, 255, 0.7);
    border-right-color: rgba(255, 255, 255, 0.9);
  }
  50% {
    border-top-color: rgba(255, 255, 255, 0.5);
    border-right-color: rgba(255, 255, 255, 0.7);
  }
  75% {
    border-top-color: rgba(255, 255, 255, 0.7);
    border-right-color: rgba(255, 255, 255, 0.5);
  }
  100% {
    transform: rotate(360deg);
    border-top-color: rgba(255, 255, 255, 0.9);
    border-right-color: rgba(255, 255, 255, 0.7);
  }
}
</style>
