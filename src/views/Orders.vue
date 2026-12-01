<template>
  <div class="orders-page">
    <!-- 顶部筛选区域 -->
    <div class="filter-section">
      <div class="filter-tabs">
        <button
          v-for="filter in statusFilters"
          :key="filter.value"
          :class="['filter-tab', { active: statusFilter === filter.value }]"
          @click="setStatusFilter(filter.value)"
        >
          {{ filter.label }}
          <span v-if="filter.count > 0" class="count">{{ filter.count }}</span>
        </button>
      </div>
    </div>

    <!-- 订单表格 -->
    <div class="orders-table-container">
      <div v-if="loading" class="loading-state">
        <div class="loading-spinner"></div>
        <p>{{ tString('app.orders.loading') }}</p>
      </div>

      <div v-else-if="orders.length === 0" class="empty-state">
        <div class="empty-icon">📋</div>
        <h3>{{ tString('app.orders.empty') }}</h3>
        <p>{{ tString('app.orders.emptyDesc') }}</p>
      </div>

      <div v-else class="orders-table">
        <div class="table-header">
          <div class="header-cell">{{ tString('app.orders.colType') }}</div>
          <div class="header-cell">{{ tString('app.orders.colInfo') }}</div>
          <div class="header-cell">{{ tString('app.orders.colDetail') }}</div>
          <div class="header-cell">{{ tString('app.orders.colAmount') }}</div>
          <div class="header-cell">{{ tString('app.orders.colStatus') }}</div>
          <div class="header-cell">{{ tString('app.orders.colTime') }}</div>
          <div class="header-cell">{{ tString('app.orders.colActions') }}</div>
        </div>

        <div class="table-body">
          <div
            v-for="order in orders"
            :key="order.trade_no"
            class="table-row"
            @click="viewOrderDetail(order)"
          >
            <!-- 订单类型 -->
            <div class="table-cell type-info" :data-label="tString('app.orders.colType')">
              <div :class="['order-type', getOrderTypeClass(order.type)]">{{ getOrderTypeText(order.type) }}</div>
            </div>

            <!-- 订单信息 -->
            <div class="table-cell order-info" :data-label="tString('app.orders.orderNo')">
              <div class="order-number">{{ order.trade_no }}</div>
            </div>

            <!-- 套餐详情 -->
            <div class="table-cell plan-info" :data-label="tString('app.orders.planLabel')">
              <div class="plan-name">{{ getOrderTitle(order) }}</div>
              <div class="plan-details">
                <template v-if="order.type === 9 || order.period === 'deposit'">
                  <span class="plan-deposit">{{ tString('app.orders.depositTitle') }}</span>
                  <span class="plan-amount">¥{{ formatPrice(order.total_amount) }}</span>
                </template>
                <template v-else>
                  <span class="plan-traffic">{{ formatBytes(getOrderTransferEnable(order)) }}</span>
                  <span class="plan-period">{{ getPeriodText(order.period) }}</span>
                </template>
              </div>
            </div>

            <!-- 金额 -->
            <div class="table-cell amount-info" :data-label="tString('app.orders.colAmount')">
              <div class="amount-main">¥{{ formatPrice(getFinalAmount(order)) }}</div>
              <div class="amount-details">
                <div v-if="order.discount_amount && order.discount_amount > 0" class="amount-discount">
                  {{ tString('app.orders.discountTag') }}¥{{ formatPrice(order.discount_amount) }}
                </div>
                <div v-if="order.balance_amount && order.balance_amount > 0" class="amount-balance">
                  {{ tString('app.orders.balanceTag') }}¥{{ formatPrice(order.balance_amount) }}
                </div>
              </div>
            </div>

            <!-- 状态 -->
            <div class="table-cell status-info" :data-label="tString('app.orders.colStatus')">
              <span :class="['status-badge', getStatusClass(order.status)]">
                {{ getStatusText(order.status) }}
              </span>
            </div>

            <!-- 创建时间 -->
            <div class="table-cell time-info" :data-label="tString('app.orders.timeLabel')">
              <div class="time-date">{{ formatDate(order.created_at) }}</div>
              <div class="time-time">{{ formatTime(order.created_at) }}</div>
            </div>

            <!-- 操作 -->
            <div class="table-cell actions" :data-label="tString('app.orders.colActions')" style="display: flex !important; flex-direction: row !important; gap: 6px; align-items: center;" @click.stop>
              <AppButton
                variant="secondary"
                size="sm"
                @click.stop="viewOrderDetail(order)"
              >
                {{ tString('app.orders.detailBtn') }}
              </AppButton>
              <AppButton
                v-if="order.status === 0"
                variant="primary"
                size="sm"
                @click.stop="payOrder(order)"
              >
                {{ tString('app.orders.payBtn') }}
              </AppButton>
              <AppButton
                v-if="order.status === 0"
                variant="danger"
                size="sm"
                @click.stop="cancelOrder(order)"
              >
                {{ tString('app.orders.cancelBtn') }}
              </AppButton>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>

  <!-- 订单详情模态框 -->
  <Teleport to="body">
    <div v-if="showDetailModal" class="modal-overlay" @click="showDetailModal = false">
      <div class="modal-content" @click.stop>
      <div class="modal-header">
        <h3>{{ tString('app.orders.detailTitle') }}</h3>
        <button class="modal-close-btn" @click="showDetailModal = false">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <path d="M18 6L6 18M6 6L18 18" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path>
          </svg>
        </button>
      </div>
      
      <div class="modal-body">
        <div v-if="selectedOrder">
          <!-- 基本信息 -->
          <div class="detail-section">
            <h4>{{ tString('app.orders.basicInfo') }}</h4>
            <div class="detail-grid">
              <div class="detail-item">
                <span class="label">{{ tString('app.orders.orderNo') }}</span>
                <span class="value">{{ selectedOrder.trade_no }}</span>
              </div>
              <div class="detail-item">
                <span class="label">{{ tString('app.orders.colStatus') }}</span>
                <span :class="['value', 'status', getStatusClass(selectedOrder.status)]">
                  {{ getStatusText(selectedOrder.status) }}
                </span>
              </div>
              <div class="detail-item">
                <span class="label">{{ tString('app.orders.colTime') }}</span>
                <span class="value">{{ formatDateTime(selectedOrder.created_at) }}</span>
              </div>
              <div class="detail-item">
                <span class="label">{{ selectedOrder.type === 9 || selectedOrder.period === 'deposit' ? tString('app.orders.depositType') : tString('app.orders.periodLabel') }}</span>
                <span class="value">{{ selectedOrder.type === 9 || selectedOrder.period === 'deposit' ? tString('app.orders.depositTitle') : getPeriodText(selectedOrder.period) }}</span>
              </div>
            </div>
          </div>

          <!-- 套餐信息 / 充值信息 -->
          <div class="detail-section">
            <h4>{{ selectedOrder.type === 9 || selectedOrder.period === 'deposit' ? tString('app.orders.depositInfo') : tString('app.orders.planInfo') }}</h4>

            <!-- 余额充值订单 -->
            <div v-if="selectedOrder.type === 9 || selectedOrder.period === 'deposit'" class="plan-detail-card">
              <div class="plan-title">{{ tString('app.orders.depositTitle') }}</div>
              <div class="plan-specs">
                <div class="spec-item">
                  <span class="spec-label">{{ tString('app.orders.depositAmount') }}</span>
                  <span class="spec-value">¥{{ formatPrice(getOriginalAmount(selectedOrder)) }}</span>
                </div>
                <div class="spec-item">
                  <span class="spec-label">{{ tString('app.orders.depositDescLabel') }}</span>
                  <span class="spec-value">{{ tString('app.orders.depositDescValue') }}</span>
                </div>
              </div>
            </div>

            <!-- 套餐订单 -->
            <div v-else class="plan-detail-card">
              <div class="plan-title">{{ getOrderTitle(selectedOrder) }}</div>
              <div class="plan-specs">
                <div class="spec-item">
                  <span class="spec-label">{{ tString('app.purchase.trafficQuota') }}</span>
                  <span class="spec-value">{{ formatBytes(getOrderTransferEnable(selectedOrder)) }}</span>
                </div>
                <div class="spec-item">
                  <span class="spec-label">{{ tString('app.purchase.deviceLimit') }}</span>
                  <span class="spec-value">{{ getOrderDeviceLimit(selectedOrder) ? `${getOrderDeviceLimit(selectedOrder)} ${tString('app.common.devicesUnit')}` : tString('app.common.unlimited') }}</span>
                </div>
              </div>
            </div>
          </div>

          <!-- 费用明细 -->
          <div class="detail-section">
            <h4>{{ tString('app.orders.costBreakdown') }}</h4>
            <div class="cost-breakdown">
              <div class="cost-item">
                <span class="cost-label">{{ selectedOrder.type === 9 || selectedOrder.period === 'deposit' ? tString('app.orders.depositAmount') : tString('app.orders.planCost') }}</span>
                <span class="cost-value">¥{{ formatPrice(getOriginalAmount(selectedOrder)) }}</span>
              </div>
              <div v-if="selectedOrder.discount_amount && selectedOrder.discount_amount > 0" class="cost-item">
                <span class="cost-label">{{ tString('app.orders.discountAmount') }}</span>
                <span class="cost-value discount-amount">-¥{{ formatPrice(selectedOrder.discount_amount) }}</span>
              </div>
              <div v-if="selectedOrder.balance_amount && selectedOrder.balance_amount > 0" class="cost-item">
                <span class="cost-label">{{ tString('app.orders.balancePay') }}</span>
                <span class="cost-value balance">-¥{{ formatPrice(selectedOrder.balance_amount) }}</span>
              </div>
              <div v-if="selectedOrder.handling_amount && selectedOrder.handling_amount > 0" class="cost-item">
                <span class="cost-label">{{ tString('app.orders.handlingFee') }}</span>
                <span class="cost-value">¥{{ formatPrice(selectedOrder.handling_amount) }}</span>
              </div>
              <div v-if="selectedOrder.surplus_amount && selectedOrder.surplus_amount > 0" class="cost-item">
                <span class="cost-label">{{ tString('app.orders.surplusAmount') }}</span>
                <span class="cost-value surplus">-¥{{ formatPrice(selectedOrder.surplus_amount) }}</span>
              </div>
              <div v-if="selectedOrder.refund_amount && selectedOrder.refund_amount > 0" class="cost-item">
                <span class="cost-label">{{ tString('app.orders.refundAmount') }}</span>
                <span class="cost-value refund">-¥{{ formatPrice(selectedOrder.refund_amount) }}</span>
              </div>
              <div class="cost-item total">
                <span class="cost-label">{{ tString('app.orders.finalAmount') }}</span>
                <span class="cost-value final-amount">¥{{ formatPrice(getFinalAmount(selectedOrder)) }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="modal-footer detail-modal-footer">
        <AppButton variant="secondary" size="md" @click="showDetailModal = false">
          {{ tString('app.common.close') }}
        </AppButton>
        <AppButton
          v-if="selectedOrder?.status === 0"
          variant="primary"
          size="md"
          @click="payOrder(selectedOrder)"
        >
          {{ tString('app.orders.payNow') }}
        </AppButton>
      </div>
    </div>
  </div>
  </Teleport>

  <!-- 取消订单确认模态框 -->
  <Teleport to="body">
    <div v-if="showCancelModal" class="modal-overlay" @click="showCancelModal = false">
      <div class="modal-content cancel-modal-small" @click.stop>
        <div class="cancel-modal-header">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" class="cancel-warning-icon">
            <path d="M12 9V13M12 17H12.01M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z" stroke="#f59e0b" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
          <span class="cancel-modal-title">{{ tString('app.orders.cancelModalTitle') }}</span>
          <button class="cancel-close-btn" @click="showCancelModal = false">×</button>
        </div>

        <div class="cancel-modal-body">
          <div v-if="cancelOrderInfo" class="cancel-order-summary">
            <div class="order-info-section">
              <div class="order-main-info">
                <div class="order-title">{{ getOrderTitle(cancelOrderInfo) }}</div>
                <div class="order-number-full">{{ cancelOrderInfo.trade_no }}</div>
              </div>

              <div class="order-details-row">
                <div class="detail-item">
                  <span class="detail-label">{{ tString('app.orders.colType') }}</span>
                  <span :class="['order-type-badge', getOrderTypeClass(cancelOrderInfo.type)]">
                    {{ getOrderTypeText(cancelOrderInfo.type) }}
                  </span>
                </div>
                <div class="detail-item">
                  <span class="detail-label">{{ tString('app.orders.colAmount') }}</span>
                  <span class="detail-value">¥{{ formatPrice(getFinalAmount(cancelOrderInfo)) }}</span>
                </div>
              </div>

              <div v-if="cancelOrderInfo.discount_amount || cancelOrderInfo.balance_amount" class="payment-breakdown">
                <div v-if="cancelOrderInfo.discount_amount && cancelOrderInfo.discount_amount > 0" class="breakdown-item">
                  <span class="breakdown-label">{{ tString('app.orders.discountAmount') }}</span>
                  <span class="breakdown-value discount">-¥{{ formatPrice(cancelOrderInfo.discount_amount) }}</span>
                </div>
                <div v-if="cancelOrderInfo.balance_amount && cancelOrderInfo.balance_amount > 0" class="breakdown-item">
                  <span class="breakdown-label">{{ tString('app.orders.balancePay') }}</span>
                  <span class="breakdown-value balance">-¥{{ formatPrice(cancelOrderInfo.balance_amount) }}</span>
                </div>
              </div>
            </div>

            <div class="cancel-notice">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" class="notice-icon">
                <circle cx="12" cy="12" r="10" stroke="#f59e0b" stroke-width="2"/>
                <path d="M12 16v-4M12 8h.01" stroke="#f59e0b" stroke-width="2" stroke-linecap="round"/>
              </svg>
              <span>{{ tString('app.orders.cancelRefundNotice') }}</span>
            </div>
          </div>
        </div>

        <div class="cancel-modal-actions">
          <AppButton variant="secondary" size="md" @click="showCancelModal = false">
            {{ tString('app.orders.keepOrder') }}
          </AppButton>
          <AppButton variant="danger" size="md" @click="confirmCancelOrder">
            {{ tString('app.orders.confirmCancel') }}
          </AppButton>
        </div>
      </div>
    </div>
  </Teleport>

  <!-- 支付方式选择模态框 -->
  <Teleport to="body">
    <div v-if="showPaymentModal" class="modal-overlay" @click="showPaymentModal = false">
      <div class="modal-content payment-modal" @click.stop>
        <div class="modal-header">
          <h3>{{ tString('app.payment.selectMethod') }}</h3>
          <button class="modal-close-btn" @click="showPaymentModal = false">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path d="M18 6L6 18M6 6L18 18" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path>
            </svg>
          </button>
        </div>

        <div class="modal-body">
          <div v-if="paymentOrderInfo" class="payment-order-info">
            <div class="order-summary">
              <div class="summary-row">
                <span class="summary-label">{{ tString('app.payment.orderNo') }}</span>
                <span class="summary-value">{{ paymentOrderInfo.trade_no }}</span>
              </div>
              <div class="summary-row">
                <span class="summary-label">{{ tString('app.orders.orderType') }}</span>
                <span :class="['order-type-badge', getOrderTypeClass(paymentOrderInfo.type)]">
                  {{ getOrderTypeText(paymentOrderInfo.type) }}
                </span>
              </div>
              <div class="summary-row">
                <span class="summary-label">{{ tString('app.payment.payAmount') }}</span>
                <span class="payment-amount">¥{{ formatPrice(getFinalAmount(paymentOrderInfo)) }}</span>
              </div>
            </div>
          </div>

          <div class="payment-methods-section">
            <h4>{{ tString('app.payment.chooseMethodTitle') }}</h4>
            <div class="payment-methods-grid">
              <button
                v-for="method in paymentMethods"
                :key="method.id"
                :class="['payment-method-item', { 'selected': selectedPaymentMethod?.id === method.id }]"
                @click="handlePaymentMethodSelect(method)"
                :disabled="paymentLoading"
              >
                <div class="payment-method-icon">
                  <img v-if="method.icon" :src="method.icon" :alt="method.name" />
                  <div v-else class="payment-method-placeholder">
                    {{ method.name.charAt(0) }}
                  </div>
                </div>
                <div class="payment-method-info">
                  <div class="payment-method-name">{{ method.name }}</div>
                  <div v-if="method.handling_fee_fixed || method.handling_fee_percent" class="payment-method-fee">
                    <span v-if="method.handling_fee_fixed">{{ tString('app.payment.feeFixed', { amount: formatPrice(method.handling_fee_fixed) }) }}</span>
                    <span v-if="method.handling_fee_percent">{{ tString('app.payment.feePercent', { percent: method.handling_fee_percent }) }}</span>
                  </div>
                </div>
                <div v-if="selectedPaymentMethod?.id === method.id" class="payment-method-check">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                    <path d="M20 6L9 17L4 12" stroke="#66c9b3" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                  </svg>
                </div>
              </button>
            </div>
          </div>
        </div>

        <div class="modal-footer payment-modal-footer">
          <AppButton variant="secondary" size="md" :disabled="paymentLoading" @click="showPaymentModal = false">
            {{ tString('app.payment.cancelPay') }}
          </AppButton>
          <AppButton
            variant="primary"
            size="md"
            :loading="paymentLoading"
            :disabled="!selectedPaymentMethod"
            @click="confirmPayment"
          >
            {{ paymentLoading ? tString('app.common.processing') : tString('app.payment.confirmPay') }}
          </AppButton>
        </div>
      </div>
    </div>
  </Teleport>

  <!-- 支付二维码模态框 - 桌面端 -->
  <DesktopModal
    v-if="showQRCodeModal && !shouldUseMobileLayout()"
    :show="true"
    :title="tString('app.payment.scanPayTitle')"
    max-width="400px"
    @update:show="showQRCodeModal = false"
    @close="showQRCodeModal = false"
  >
    <div class="payment-info">
      <div class="payment-amount">
        <span class="amount-label">{{ tString('app.payment.payAmount') }}</span>
        <span class="amount-value">¥{{ formatPrice(paymentOrderInfo?.total_amount || 0) }}</span>
      </div>
      <div class="payment-order">
        <span class="order-label">{{ tString('app.payment.orderNo') }}</span>
        <span class="order-value">{{ paymentOrderInfo?.trade_no || '' }}</span>
      </div>
    </div>
    <div class="qrcode-container">
      <div class="qrcode-wrapper">
        <img
          v-if="qrCodeDataUrl"
          :src="qrCodeDataUrl"
          :alt="tString('app.payment.qrAlt')"
          class="qrcode-image"
          @error="handleQrCodeError"
        />
        <div v-if="!qrCodeDataUrl" class="qrcode-error">
          {{ tString('app.payment.qrEmpty') }}
        </div>
        <div v-if="qrCodeError" class="qrcode-error">
          {{ tString('app.payment.qrFailed') }}
          <AppButton variant="warning" size="sm" @click="retryQrCode">{{ tString('app.common.retry') }}</AppButton>
        </div>
        <div v-if="paymentQrCode && !qrCodeDataUrl && !qrCodeError" class="qrcode-loading">
          {{ tString('app.payment.qrGenerating') }}
        </div>
      </div>
      <p class="qrcode-tip">{{ tString('app.payment.qrScanTip') }}</p>
      <div class="qrcode-fallback">
        <p class="fallback-text">{{ tString('app.payment.qrFallbackTip') }}</p>
        <AppButton variant="soft" size="sm" @click="openPaymentUrl">
          {{ tString('app.payment.openPayLink') }}
        </AppButton>
      </div>
    </div>

    <template #footer>
      <div class="qrcode-modal-actions">
        <AppButton variant="secondary" size="md" @click="showQRCodeModal = false">
          {{ tString('app.payment.closePay') }}
        </AppButton>
        <AppButton variant="primary" size="md" @click="refreshPaymentStatus">
          {{ tString('app.payment.checkStatus') }}
        </AppButton>
      </div>
    </template>
  </DesktopModal>

  <!-- 支付二维码模态框 - 移动端 -->
  <MobileSheet
    v-if="showQRCodeModal && shouldUseMobileLayout()"
    :show="true"
    :title="tString('app.payment.scanPayTitle')"
    @update:show="showQRCodeModal = false"
    @close="showQRCodeModal = false"
  >
    <div class="mobile-qrcode-content">
      <div class="payment-info">
        <div class="payment-amount">
          <span class="amount-label">{{ tString('app.payment.payAmount') }}</span>
          <span class="amount-value">¥{{ formatPrice(paymentOrderInfo?.total_amount || 0) }}</span>
        </div>
        <div class="payment-order">
          <span class="order-label">{{ tString('app.payment.orderNo') }}</span>
          <span class="order-value">{{ paymentOrderInfo?.trade_no || '' }}</span>
        </div>
      </div>
      <div class="qrcode-container">
        <div class="qrcode-wrapper">
          <img
            v-if="qrCodeDataUrl"
            :src="qrCodeDataUrl"
            :alt="tString('app.payment.qrAlt')"
            class="qrcode-image"
            @error="handleQrCodeError"
          />
          <div v-if="!qrCodeDataUrl" class="qrcode-error">
            {{ tString('app.payment.qrEmpty') }}
          </div>
          <div v-if="qrCodeError" class="qrcode-error">
            {{ tString('app.payment.qrFailed') }}
            <AppButton variant="warning" size="sm" @click="retryQrCode">{{ tString('app.common.retry') }}</AppButton>
          </div>
          <div v-if="paymentQrCode && !qrCodeDataUrl && !qrCodeError" class="qrcode-loading">
            {{ tString('app.payment.qrGenerating') }}
          </div>
        </div>
        <p class="qrcode-tip">{{ tString('app.payment.qrScanTip') }}</p>
        <div class="qrcode-fallback">
          <AppButton variant="soft" size="md" block @click="openPaymentUrl">
            {{ tString('app.payment.openAlipayApp') }}
          </AppButton>
        </div>
      </div>
      <div class="mobile-qrcode-actions">
        <AppButton variant="secondary" size="md" block @click="showQRCodeModal = false">
          {{ tString('app.payment.closePay') }}
        </AppButton>
        <AppButton variant="primary" size="md" block @click="refreshPaymentStatus">
          {{ tString('app.payment.checkStatus') }}
        </AppButton>
      </div>
    </div>
  </MobileSheet>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useMessage } from '@/composables/useToast'
import { useRoute } from 'vue-router'
import { apiClient, type Order, type Plan, type PaymentMethod } from '@/api/client'
import { shouldUseMobileLayout } from '@/utils/deviceDetection'
import DesktopModal from '@/components/DesktopModal.vue'
import MobileSheet from '@/components/MobileSheet.vue'
import AppButton from '@/components/ui/AppButton.vue'
import { useGlobalI18n } from '@/i18n'
import QRCode from 'qrcode'

const { tString } = useGlobalI18n()
const message = useMessage()
const route = useRoute()

// 状态
const loading = ref(false)
const allOrders = ref<Order[]>([])
const orders = ref<Order[]>([])
const plans = ref<Plan[]>([])
const statusFilter = ref<number | undefined>(undefined)
const showDetailModal = ref(false)
const selectedOrder = ref<Order | null>(null)
const showCancelModal = ref(false)
const cancelOrderInfo = ref<Order | null>(null)
const showPaymentModal = ref(false)
const paymentOrderInfo = ref<Order | null>(null)
const paymentMethods = ref<PaymentMethod[]>([])
const paymentLoading = ref(false)
const selectedPaymentMethod = ref<PaymentMethod | null>(null)
const showQRCodeModal = ref(false)
const qrCodeDataUrl = ref('')
const qrCodeError = ref(false)
const paymentQrCode = ref('')

// 状态筛选选项（响应式随语言与订单变化自动更新）
const statusFilters = computed(() => [
  { label: tString('app.common.all'), value: undefined, count: allOrders.value.length },
  { label: tString('app.orders.statusPending'), value: 0, count: allOrders.value.filter(o => o.status === 0).length },
  { label: tString('app.orders.statusProcessing'), value: 1, count: allOrders.value.filter(o => o.status === 1).length },
  { label: tString('app.orders.statusCancelled'), value: 2, count: allOrders.value.filter(o => o.status === 2).length },
  { label: tString('app.orders.statusCompleted'), value: 3, count: allOrders.value.filter(o => o.status === 3).length },
  { label: tString('app.orders.statusDiscounted'), value: 4, count: allOrders.value.filter(o => o.status === 4).length }
])

// 加载订单列表
const loadOrders = async () => {
  loading.value = true
  try {
    const [ordersData, plansData] = await Promise.all([
      apiClient.getOrders(),
      apiClient.getPlans()
    ])

    allOrders.value = ordersData || []
    plans.value = plansData || []

    updateFilterCounts()
    applyStatusFilter()
  } catch (error) {
    console.error('加载订单列表失败:', error)
    message.error('加载订单列表失败，请刷新重试')
  } finally {
    loading.value = false
  }
}

// 更新筛选计数（已由 computed 自动计算，保留函数兼容现有调用点）
const updateFilterCounts = () => {}

// 设置状态筛选
const setStatusFilter = (status: number | undefined) => {
  statusFilter.value = status
  applyStatusFilter()
}

// 应用状态筛选
const applyStatusFilter = () => {
  if (statusFilter.value === undefined) {
    orders.value = allOrders.value
  } else {
    orders.value = allOrders.value.filter(order => order.status === statusFilter.value)
  }
}

// 查看订单详情
const viewOrderDetail = (order: Order) => {
  selectedOrder.value = order
  showDetailModal.value = true
}

// 支付订单
const payOrder = async (order: Order) => {
  try {
    paymentLoading.value = true

    // 获取支付方式
    const methods = await apiClient.getPaymentMethods()

    if (!methods || methods.length === 0) {
      message.error('没有可用的支付方式，请联系管理员')
      return
    }

    // 关闭订单详情模态框
    showDetailModal.value = false
    selectedOrder.value = null

    // 设置支付订单信息
    paymentOrderInfo.value = order
    paymentMethods.value = methods
    selectedPaymentMethod.value = null // 重置选择状态
    showPaymentModal.value = true

  } catch (error: any) {
    console.error('获取支付方式失败:', error)
    const errorMessage = translateError(error, '获取支付方式失败，请重试')
    message.error(errorMessage)
  } finally {
    paymentLoading.value = false
  }
}

// 处理支付方式选择
const handlePaymentMethodSelect = (method: PaymentMethod) => {
  selectedPaymentMethod.value = method
}

// 确认支付
const confirmPayment = async () => {
  if (!paymentOrderInfo.value || !selectedPaymentMethod.value) return

  try {
    paymentLoading.value = true
    message.loading('正在处理支付...')

    // 调用支付API
    const paymentResult = await apiClient.checkoutOrder(paymentOrderInfo.value.trade_no, selectedPaymentMethod.value.id)

    message.destroyAll()

    // 检测设备类型
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)

    if (paymentResult.type === 1) {
      // 跳转支付 - 移动端和桌面端都直接跳转
      window.location.href = paymentResult.data
      message.info('正在跳转到支付页面，请完成支付')
    } else if (paymentResult.type === 0) {
      // 二维码支付
      if (!paymentResult.data) {
        throw new Error('支付链接为空，请重试')
      }

      if (isMobile) {
        // 移动端直接跳转到支付链接
        window.location.href = paymentResult.data
        message.info('正在跳转到支付应用，请完成支付')
      } else {
        // 桌面端生成二维码
        await generatePaymentQRCode(paymentResult.data)
      }
    } else {
      message.error('未知的支付类型，请重试')
    }

    // 关闭支付方式选择模态框
    showPaymentModal.value = false

  } catch (error: any) {
    console.error('支付处理失败:', error)
    message.destroyAll()
    const errorMessage = translateError(error, '支付处理失败，请重试')
    message.error(errorMessage)
  } finally {
    paymentLoading.value = false
  }
}

// 生成支付二维码
const generatePaymentQRCode = async (paymentUrl: string) => {
  try {
    // 设置支付相关状态
    paymentQrCode.value = paymentUrl
    qrCodeError.value = false

    const qrCodeData = await QRCode.toDataURL(paymentUrl, {
      width: 200,
      margin: 2,
      color: {
        dark: '#000000',
        light: '#FFFFFF'
      },
      errorCorrectionLevel: 'M'
    })

    qrCodeDataUrl.value = qrCodeData
    showQRCodeModal.value = true
    message.info('请使用支付宝扫描二维码完成支付')

  } catch (error) {
    console.error('生成二维码失败:', error)
    qrCodeError.value = true
    paymentQrCode.value = paymentUrl

    // 即使生成失败也显示模态框，用户可以使用备用方案
    showQRCodeModal.value = true
    message.warning('二维码生成失败，请点击下方按钮直接打开支付链接')
  }
}

// 刷新支付状态
const refreshPaymentStatus = async () => {
  if (!paymentOrderInfo.value) return

  try {
    message.loading('正在检查支付状态...')

    // 只检查当前订单的状态，不重新加载整个订单列表
    const orderStatus = await apiClient.checkOrderStatus(paymentOrderInfo.value.trade_no)

    message.destroyAll()

    if (orderStatus === 3) {
      // 支付成功
      message.success('支付成功！订单已完成')
      showQRCodeModal.value = false
      paymentOrderInfo.value = null

      // 只更新当前订单在列表中的状态，不重新加载整个列表
      const orderIndex = orders.value.findIndex(order => order.trade_no === paymentOrderInfo.value!.trade_no)
      if (orderIndex !== -1) {
        orders.value[orderIndex].status = 3
        // 更新筛选计数
        updateFilterCounts()
        applyStatusFilter()
      }
    } else if (orderStatus === 2) {
      // 订单已取消
      message.warning('订单已被取消')
      showQRCodeModal.value = false
      paymentOrderInfo.value = null

      // 更新订单状态
      const orderIndex = orders.value.findIndex(order => order.trade_no === paymentOrderInfo.value!.trade_no)
      if (orderIndex !== -1) {
        orders.value[orderIndex].status = 2
        updateFilterCounts()
        applyStatusFilter()
      }
    } else if (orderStatus === 0) {
      // 仍在等待支付
      message.info('订单仍在等待支付，请继续扫码支付')
    } else if (orderStatus === 1) {
      // 开通中
      message.info('订单正在开通中，请稍候')

      // 更新订单状态
      const orderIndex = orders.value.findIndex(order => order.trade_no === paymentOrderInfo.value!.trade_no)
      if (orderIndex !== -1) {
        orders.value[orderIndex].status = 1
        updateFilterCounts()
        applyStatusFilter()
      }
    } else {
      message.info(`订单状态已更新: ${getStatusText(orderStatus)}`)
    }

  } catch (error: any) {
    console.error('刷新支付状态失败:', error)
    message.destroyAll()
    const errorMessage = translateError(error, '刷新支付状态失败，请重试')
    message.error(errorMessage)
  }
}

// 处理二维码错误
const handleQrCodeError = () => {
  qrCodeError.value = true
}

// 重试生成二维码
const retryQrCode = async () => {
  if (!paymentQrCode.value) return

  qrCodeError.value = false
  try {
    const qrCodeData = await QRCode.toDataURL(paymentQrCode.value, {
      width: 300,
      margin: 2,
      color: {
        dark: '#000000',
        light: '#FFFFFF'
      },
      errorCorrectionLevel: 'M'
    })
    qrCodeDataUrl.value = qrCodeData
  } catch (error) {
    qrCodeError.value = true
    message.error('重试生成二维码失败')
  }
}

// 打开支付链接
const openPaymentUrl = () => {
  if (!paymentQrCode.value) {
    message.error('支付链接为空')
    return
  }
  window.open(paymentQrCode.value, '_blank')
  message.info('已在新窗口打开支付链接')
}

// 取消订单
const cancelOrder = async (order: Order) => {
  // 设置取消确认模态框的订单信息
  cancelOrderInfo.value = order
  showCancelModal.value = true
}

// 确认取消订单
const confirmCancelOrder = async () => {
  if (!cancelOrderInfo.value) return

  try {
    // 调用取消订单API
    await apiClient.cancelOrder(cancelOrderInfo.value.trade_no)

    message.success('订单已成功取消')

    // 关闭模态框
    showCancelModal.value = false
    cancelOrderInfo.value = null

    // 重新加载订单列表
    await loadOrders()

  } catch (error: any) {
    console.error('取消订单失败:', error)
    const errorMessage = error?.response?.data?.message || error?.message || '取消订单失败，请重试'
    message.error(errorMessage)
  }
}

// 格式化时间
const formatDateTime = (timestamp: number) => {
  const date = new Date(timestamp * 1000)
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

// 格式化日期
const formatDate = (timestamp: number) => {
  const date = new Date(timestamp * 1000)
  return date.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  })
}

// 格式化时间
const formatTime = (timestamp: number) => {
  const date = new Date(timestamp * 1000)
  return date.toLocaleTimeString('zh-CN', {
    hour: '2-digit',
    minute: '2-digit'
  })
}

// 获取订单类型文本
const getOrderTypeText = (type: number) => {
  const typeMap: Record<number, string> = {
    1: tString('app.orders.typeNew'),
    2: tString('app.orders.typeRenew'),
    3: tString('app.orders.typeUpgrade'),
    4: tString('app.orders.typeReset'),
    9: tString('app.orders.typeDeposit')
  }
  return typeMap[type] || tString('app.orders.unknown')
}

// 获取订单类型样式类
const getOrderTypeClass = (type: number) => {
  const classMap: Record<number, string> = {
    1: 'type-new',
    2: 'type-renew',
    3: 'type-upgrade',
    4: 'type-reset',
    9: 'type-deposit'
  }
  return classMap[type] || 'type-unknown'
}

// 格式化字节数（后端返回的是GB单位）
const formatBytes = (gb: number) => {
  if (gb === 0) return '0 GB'
  if (gb < 1) {
    return (gb * 1024).toFixed(0) + ' MB'
  }
  if (gb >= 1024) {
    return (gb / 1024).toFixed(1) + ' TB'
  }
  return gb.toFixed(0) + ' GB'
}

// 格式化价格
const formatPrice = (price: number) => {
  return (price / 100).toFixed(2)
}

// 获取订单标题
const getOrderTitle = (order: Order) => {
  // 充值订单特殊处理
  if (order.type === 9 || order.period === 'deposit') {
    return tString('app.orders.accountRecharge')
  }

  // 优先使用订单中附带的plan信息
  if (order.plan?.name) {
    return order.plan.name
  }
  // 备用：使用plan_name字段
  if (order.plan_name) {
    return order.plan_name
  }
  // 最后备用：从plans列表中查找
  const plan = plans.value.find(p => p.id === order.plan_id)
  return plan?.name || tString('app.orders.unknownPlan')
}

// 获取订单流量配额
const getOrderTransferEnable = (order: Order) => {
  // 优先使用订单中附带的plan信息
  if (order.plan?.transfer_enable) {
    return order.plan.transfer_enable
  }
  // 备用：从plans列表中查找
  const plan = plans.value.find(p => p.id === order.plan_id)
  return plan?.transfer_enable || 0
}

// 获取订单设备限制
const getOrderDeviceLimit = (order: Order) => {
  // 优先使用订单中附带的plan信息
  if (order.plan?.device_limit) {
    return order.plan.device_limit
  }
  // 备用：从plans列表中查找
  const plan = plans.value.find(p => p.id === order.plan_id)
  return plan?.device_limit || 0
}

// 获取周期文本
const getPeriodText = (period: string) => {
  const periodMap: Record<string, string> = {
    'month_price': tString('app.period.month_price'),
    'quarter_price': tString('app.period.quarter_price'),
    'half_year_price': tString('app.period.half_year_price'),
    'year_price': tString('app.period.year_price'),
    'two_year_price': tString('app.period.two_year_price'),
    'three_year_price': tString('app.period.three_year_price'),
    'onetime_price': tString('app.period.onetime_price'),
    'reset_price': tString('app.period.reset_price'),
    'deposit': tString('app.period.deposit')
  }
  return periodMap[period] || period
}

// 获取状态文本
const getStatusText = (status: number) => {
  const statusMap: Record<number, string> = {
    0: tString('app.orders.statusPending'),
    1: tString('app.orders.statusProcessing'),
    2: tString('app.orders.statusCancelled'),
    3: tString('app.orders.statusCompleted'),
    4: tString('app.orders.statusDiscounted')
  }
  return statusMap[status] || tString('app.orders.statusUnknown')
}

// 获取状态样式类
const getStatusClass = (status: number) => {
  const classMap: Record<number, string> = {
    0: 'pending',
    1: 'processing',
    2: 'cancelled',
    3: 'completed',
    4: 'discounted'
  }
  return classMap[status] || 'unknown'
}

// 计算原始套餐价格（未使用任何优惠前的价格）
const getOriginalAmount = (order: Order) => {
  let amount = order.total_amount || 0

  // 加回优惠金额
  if (order.discount_amount) {
    amount += order.discount_amount
  }

  // 加回余额支付金额
  if (order.balance_amount) {
    amount += order.balance_amount
  }

  // 加回剩余价值
  if (order.surplus_amount) {
    amount += order.surplus_amount
  }

  // 减去手续费（手续费不是套餐本身的费用）
  if (order.handling_amount) {
    amount -= order.handling_amount
  }

  return Math.max(0, amount)
}

// 计算最终金额（实际需要支付的金额）
const getFinalAmount = (order: Order) => {
  // 从原始套餐价格开始计算
  let amount = getOriginalAmount(order)

  // 减去优惠金额
  if (order.discount_amount) {
    amount -= order.discount_amount
  }

  // 减去余额支付金额
  if (order.balance_amount) {
    amount -= order.balance_amount
  }

  // 减去剩余价值
  if (order.surplus_amount) {
    amount -= order.surplus_amount
  }

  // 加上手续费
  if (order.handling_amount) {
    amount += order.handling_amount
  }

  // 减去已退款金额
  if (order.refund_amount) {
    amount -= order.refund_amount
  }

  return Math.max(0, amount)
}

// 翻译错误信息
const translateError = (error: any, defaultMessage: string = '操作失败，请重试') => {
  let errorMessage = error?.response?.data?.message || error?.message || defaultMessage

  if (typeof errorMessage === 'string') {
    // 网络超时错误
    if (errorMessage.includes('timeout') && errorMessage.includes('exceeded')) {
      return '网络请求超时，请检查网络连接后重试'
    }
    // 网络连接错误
    if (errorMessage.includes('Network Error')) {
      return '网络连接失败，请检查网络后重试'
    }
    // 请求失败
    if (errorMessage.includes('Request failed')) {
      return '请求失败，请稍后重试'
    }
    // HTTP状态码错误
    if (errorMessage.includes('500')) {
      return '服务器内部错误，请稍后重试'
    }
    if (errorMessage.includes('404')) {
      return '请求的资源不存在，请联系管理员'
    }
    if (errorMessage.includes('403')) {
      return '没有权限访问，请重新登录'
    }
    if (errorMessage.includes('401')) {
      return '登录已过期，请重新登录'
    }
    // CORS错误
    if (errorMessage.includes('CORS')) {
      return '跨域请求被阻止，请联系管理员'
    }
    // 连接被拒绝
    if (errorMessage.includes('Connection refused') || errorMessage.includes('ECONNREFUSED')) {
      return '无法连接到服务器，请稍后重试'
    }
  }

  return errorMessage
}

// 页面加载时获取数据
onMounted(async () => {
  await loadOrders()

  // 检查URL参数，如果有trade_no则自动显示支付界面
  const tradeNo = route.query.trade_no as string
  if (tradeNo) {
    const order = allOrders.value.find(o => o.trade_no === tradeNo)
    if (order && order.status === 0) { // 只有待支付订单才显示支付界面
      payOrder(order)
    }
  }
})
</script>

<style scoped>
.orders-page {
  padding: 24px;
  max-width: 1200px;
  margin: 0 auto;
  height: 100vh;
  display: flex;
  flex-direction: column;
}

/* 筛选区域 */
.filter-section {
  margin-bottom: 24px;
}

.filter-tabs {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.filter-tab {
  padding: 8px 16px;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  background: white;
  color: #6b7280;
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
  outline: none;
}

.filter-tab:hover {
  border-color: #66c9b3;
  color: #66c9b3;
}

.filter-tab:focus {
  border-color: #66c9b3;
  box-shadow: 0 0 0 2px rgba(102, 201, 179, 0.2);
}

.filter-tab.active {
  background: #66c9b3;
  border-color: #66c9b3;
  color: white;
}

.filter-tab.active:focus {
  box-shadow: 0 0 0 2px rgba(255, 255, 255, 0.3);
}

.count {
  background: rgba(255, 255, 255, 0.2);
  padding: 2px 6px;
  border-radius: 10px;
  font-size: 12px;
  min-width: 18px;
  text-align: center;
}

.filter-tab.active .count {
  background: rgba(255, 255, 255, 0.3);
}

/* 表格容器 */
.orders-table-container {
  background: white;
  border-radius: 12px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  overflow: hidden;
  flex: 1;
  display: flex;
  flex-direction: column;
}

/* 加载状态 */
.loading-state {
  padding: 60px 20px;
  text-align: center;
  color: #6b7280;
}

.loading-spinner {
  width: 32px;
  height: 32px;
  border: 3px solid #f3f4f6;
  border-top: 3px solid #66c9b3;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 0 auto 16px;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

/* 空状态 */
.empty-state {
  padding: 60px 20px;
  text-align: center;
  color: #6b7280;
}

.empty-icon {
  font-size: 48px;
  margin-bottom: 16px;
}

.empty-state h3 {
  margin: 0 0 8px 0;
  color: #374151;
  font-size: 18px;
}

.empty-state p {
  margin: 0;
  font-size: 14px;
}

/* 表格 */
.orders-table {
  width: 100%;
  flex: 1;
  display: flex;
  flex-direction: column;
}

.table-header {
  display: grid;
  grid-template-columns: 0.2fr 1.2fr 1fr 0.8fr 0.6fr 0.8fr 1fr;
  gap: 16px;
  padding: 16px 20px;
  background: #f9fafb;
  border-bottom: 1px solid #e5e7eb;
}

.header-cell {
  font-weight: 600;
  color: #374151;
  font-size: 14px;
}

.header-cell:first-child,
.header-cell:nth-child(2) {
  text-align: center;
}

.table-body {
  flex: 1;
  overflow-y: auto;
  min-height: 0;
  max-height: calc(100vh - 200px); /* 确保有最大高度限制 */
}

.table-row {
  display: grid;
  grid-template-columns: 0.2fr 1.2fr 1fr 0.8fr 0.6fr 0.8fr 1fr;
  gap: 16px;
  padding: 4px 20px;
  border-bottom: 1px solid #f3f4f6;
  transition: background-color 0.2s ease;
  cursor: pointer;
}

.table-row:hover {
  background: #f9fafb;
}

.table-cell {
  display: flex;
  flex-direction: column;
  justify-content: center;
}

/* 订单类型 */
.type-info {
  display: flex !important;
  justify-content: center !important;
  align-items: center !important;
  flex-direction: column !important;
}

/* 订单信息 */
.order-info {
  display: flex !important;
  justify-content: center !important;
  align-items: center !important;
  flex-direction: column !important;
}

.order-number {
  font-family: 'SF Mono', 'Monaco', 'Inconsolata', 'Roboto Mono', 'Consolas', monospace;
  font-size: 13px;
  color: #0e1927;
  font-weight: 600;
  word-break: break-all;
  letter-spacing: 0.5px;
  text-align: center;
}

.order-type {
  font-size: 12px;
  padding: 2px 6px;
  border-radius: 4px;
  display: inline-block;
  font-weight: 500;
}

/* 订单类型颜色 */
.order-type.type-new {
  background: #e0f2fe;
  color: #0277bd;
}

.order-type.type-renew {
  background: #f3e5f5;
  color: #7b1fa2;
}

.order-type.type-upgrade {
  background: #fff3e0;
  color: #f57c00;
}

.order-type.type-reset {
  background: #fce4ec;
  color: #c2185b;
}

.order-type.type-deposit {
  background: #e8f5e8;
  color: #2e7d32;
}

.order-type.type-unknown {
  background: #f3f4f6;
  color: #6b7280;
}

/* 套餐信息 */
.plan-name {
  font-size: 14px;
  color: #374151;
  font-weight: 500;
  margin-bottom: 4px;
}

.plan-details {
  display: flex;
  gap: 8px;
  font-size: 12px;
  color: #6b7280;
  flex-wrap: wrap;
}

.plan-traffic {
  background: #e0f2fe;
  color: #0277bd;
  padding: 2px 6px;
  border-radius: 4px;
  font-weight: 500;
}

.plan-period {
  background: #f3e5f5;
  color: #7b1fa2;
  padding: 2px 6px;
  border-radius: 4px;
  font-weight: 500;
}

.plan-deposit {
  background: #e8f5e8;
  color: #2e7d32;
  padding: 2px 6px;
  border-radius: 4px;
  font-weight: 500;
}

.plan-amount {
  background: #fff3e0;
  color: #f57c00;
  padding: 2px 6px;
  border-radius: 4px;
  font-weight: 500;
}

/* 金额信息 */
.amount-main {
  font-size: 16px;
  color: #ef4444; /* 普通金额使用红色 */
  font-weight: 600;
  margin-bottom: 4px;
}

.amount-details {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.amount-discount {
  font-size: 12px;
  color: #22c55e; /* 优惠金额使用绿色 */
  background: #f0f9ff;
  padding: 2px 4px;
  border-radius: 4px;
  display: inline-block;
  width: fit-content;
}

.amount-balance {
  font-size: 12px;
  color: #2563eb; /* 余额支付使用蓝色 */
  background: #eff6ff;
  padding: 2px 4px;
  border-radius: 4px;
  display: inline-block;
  width: fit-content;
}

/* 时间信息 */
.time-date {
  font-size: 14px;
  color: #374151;
  font-weight: 500;
  margin-bottom: 2px;
}

.time-time {
  font-size: 12px;
  color: #6b7280;
}

/* 状态 */
.status-info {
  justify-content: center !important;
  align-items: flex-start !important;
}

.status-badge {
  display: inline-block;
  padding: 4px 8px;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 500;
  text-align: center;
}

.status-badge.pending {
  background: #fef3c7;
  color: #d97706;
}

.status-badge.processing {
  background: #dbeafe;
  color: #2563eb;
}

.status-badge.cancelled {
  background: #fee2e2;
  color: #dc2626;
}

.status-badge.completed {
  background: #d1fae5;
  color: #059669;
}

.status-badge.discounted {
  background: #e0e7ff;
  color: #7c3aed;
}

/* 操作按钮 */
.actions {
  display: flex !important;
  flex-direction: row !important;
  gap: 6px;
  align-items: center;
  justify-content: flex-start;
  flex-wrap: nowrap;
}

.actions button,
.actions .btn-base,
.actions .btn,
.actions .btn-small,
.actions .btn-primary,
.actions .btn-secondary,
.actions .btn-danger {
  display: inline-flex !important;
  flex-direction: row !important;
  flex-shrink: 0 !important;
  flex-grow: 0 !important;
  white-space: nowrap !important;
  width: auto !important;
  min-width: auto !important;
  max-width: none !important;
  margin: 0 !important;
  float: none !important;
}

/* 模态框 */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background: rgba(0, 0, 0, 0.5);
  z-index: 1000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  margin: 0;
}

.modal-content {
  background: white;
  width: 100%;
  max-width: 600px;
  max-height: 80vh;
  border-radius: 16px;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.15);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 24px;
  border-bottom: 1px solid #f3f4f6;
}

.modal-header h3 {
  margin: 0;
  font-size: 20px;
  font-weight: 600;
  color: #1d1d1f;
}

.modal-close-btn {
  background: none;
  border: none;
  padding: 8px;
  cursor: pointer;
  color: #8e8e93;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background-color 0.2s ease;
}

.modal-close-btn:hover {
  background: rgba(142, 142, 147, 0.1);
}

.modal-body {
  flex: 1;
  overflow-y: auto;
  padding: 24px;
}

.modal-footer {
  padding: 24px;
  border-top: 1px solid #f3f4f6;
  display: flex;
  gap: 12px;
  justify-content: flex-end;
}

/* 详情内容 */
.detail-section {
  margin-bottom: 24px;
}

.detail-section:last-child {
  margin-bottom: 0;
}

.detail-section h4 {
  margin: 0 0 16px 0;
  font-size: 16px;
  font-weight: 600;
  color: #374151;
}

.detail-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

.detail-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.detail-item .label {
  font-size: 14px;
  color: #6b7280;
  font-weight: 500;
}

.detail-item .value {
  font-size: 14px;
  color: #1f2937;
  font-weight: 500;
}

.detail-item .value.status {
  display: inline-block;
  padding: 4px 8px;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 500;
  width: fit-content;
}

.detail-item .value.status.pending {
  background: #fef3c7;
  color: #d97706;
}

.detail-item .value.status.processing {
  background: #dbeafe;
  color: #2563eb;
}

.detail-item .value.status.cancelled {
  background: #fee2e2;
  color: #dc2626;
}

.detail-item .value.status.completed {
  background: #d1fae5;
  color: #059669;
}

.detail-item .value.status.discounted {
  background: #e0e7ff;
  color: #7c3aed;
}

/* 套餐详情卡片 */
.plan-detail-card {
  background: #f9fafb;
  border-radius: 12px;
  padding: 16px;
}

.plan-title {
  font-size: 16px;
  font-weight: 600;
  color: #1f2937;
  margin-bottom: 12px;
}

.plan-specs {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}

.spec-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.spec-label {
  font-size: 13px;
  color: #6b7280;
}

.spec-value {
  font-size: 14px;
  color: #1f2937;
  font-weight: 500;
}

/* 费用明细 */
.cost-breakdown {
  background: #f9fafb;
  border-radius: 12px;
  padding: 16px;
}

.cost-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.cost-item:last-child {
  margin-bottom: 0;
}

.cost-item.total {
  border-top: 1px solid #e5e7eb;
  padding-top: 8px;
  margin-top: 8px;
}

.cost-label {
  font-size: 14px;
  color: #6b7280;
}

.cost-item.total .cost-label {
  font-size: 16px;
  color: #1f2937;
  font-weight: 600;
}

.cost-value {
  font-size: 14px;
  color: #1f2937;
  font-weight: 500;
}

.cost-value.discount {
  color: #dc2626;
}

.cost-value.balance {
  color: #2563eb;
}

.cost-value.surplus {
  color: #7c3aed;
}

.cost-value.refund {
  color: #dc2626;
}

.cost-item.total .cost-value {
  font-size: 18px;
  color: #22c55e;
  font-weight: 700;
}

/* 取消订单模态框 - 小尺寸主题风格 */
.cancel-modal-small {
  max-width: 360px !important;
  width: 360px !important;
}

.cancel-modal-header {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 16px 20px 12px;
  border-bottom: none;
}

.cancel-warning-icon {
  flex-shrink: 0;
  color: #f59e0b;
}

.cancel-modal-title {
  font-size: 16px;
  font-weight: 600;
  color: #374151;
  flex: 1;
}

.cancel-close-btn {
  background: none;
  border: none;
  font-size: 20px;
  color: #9ca3af;
  cursor: pointer;
  padding: 0;
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 4px;
  transition: all 0.2s ease;
}

.cancel-close-btn:hover {
  color: #374151;
  background: #f3f4f6;
}

.cancel-modal-body {
  padding: 0 20px 16px;
}

.cancel-order-summary {
  /* 移除 text-align: center，让内容左对齐更易读 */
}

.order-info-section {
  background: #f9fafb;
  border-radius: 8px;
  padding: 16px;
  margin-bottom: 12px;
  border: 1px solid #f3f4f6;
}

.order-main-info {
  margin-bottom: 12px;
  padding-bottom: 12px;
  border-bottom: 1px solid #e5e7eb;
}

.order-title {
  font-size: 15px;
  font-weight: 600;
  color: #374151;
  margin-bottom: 6px;
}

.order-number-full {
  font-family: 'SF Mono', 'Monaco', 'Inconsolata', 'Roboto Mono', 'Consolas', monospace;
  font-size: 12px;
  color: #6b7280;
  font-weight: 500;
  letter-spacing: 0.5px;
}

.order-details-row {
  display: flex;
  justify-content: space-between;
  margin-bottom: 12px;
}

.detail-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.detail-label {
  font-size: 12px;
  color: #6b7280;
  font-weight: 500;
}

.order-type-badge {
  font-size: 11px;
  padding: 3px 6px;
  border-radius: 4px;
  font-weight: 500;
  align-self: flex-start;
}

/* 订单类型徽章颜色 - 与 order-type 保持一致 */
.order-type-badge.type-new {
  background: #e0f2fe;
  color: #0277bd;
}

.order-type-badge.type-renew {
  background: #f3e5f5;
  color: #7b1fa2;
}

.order-type-badge.type-upgrade {
  background: #fff3e0;
  color: #f57c00;
}

.order-type-badge.type-reset {
  background: #fce4ec;
  color: #c2185b;
}

.order-type-badge.type-deposit {
  background: #e8f5e8;
  color: #2e7d32;
}

.order-type-badge.type-unknown {
  background: #f3f4f6;
  color: #6b7280;
}

.detail-value {
  font-size: 16px;
  font-weight: 600;
  color: #ef4444;
}

.payment-breakdown {
  border-top: 1px solid #e5e7eb;
  padding-top: 8px;
}

.breakdown-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 4px;
}

.breakdown-item:last-child {
  margin-bottom: 0;
}

.breakdown-label {
  font-size: 12px;
  color: #6b7280;
}

.breakdown-value {
  font-size: 12px;
  font-weight: 500;
}

.breakdown-value.discount {
  color: #22c55e;
}

.breakdown-value.balance {
  color: #2563eb;
}

.cancel-notice {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  background: #fef3c7;
  padding: 10px 12px;
  border-radius: 6px;
  border-left: 3px solid #f59e0b;
}

.notice-icon {
  flex-shrink: 0;
  margin-top: 1px;
}

.cancel-notice span {
  font-size: 12px;
  color: #92400e;
  line-height: 1.4;
}

.cancel-modal-actions {
  display: flex;
  justify-content: center;
  gap: 12px;
  padding: 16px 20px 20px;
  border-top: 1px solid #f3f4f6;
}

.cancel-modal-actions .btn-base {
  min-width: 100px;
}

/* 支付方式模态框样式 */
.payment-modal {
  max-width: 500px !important;
  width: 500px !important;
}

.payment-order-info {
  margin-bottom: 24px;
}

.order-summary {
  background: #f9fafb;
  border-radius: 8px;
  padding: 16px;
  border: 1px solid #f3f4f6;
}

.summary-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.summary-row:last-child {
  margin-bottom: 0;
}

.summary-label {
  font-size: 14px;
  color: #6b7280;
  font-weight: 500;
}

.summary-value {
  font-family: 'SF Mono', 'Monaco', 'Inconsolata', 'Roboto Mono', 'Consolas', monospace;
  font-size: 13px;
  color: #374151;
  font-weight: 500;
}

.payment-amount {
  font-size: 18px;
  font-weight: 700;
  color: #ef4444;
}

.payment-methods-section h4 {
  font-size: 16px;
  font-weight: 600;
  color: #374151;
  margin: 0 0 16px 0;
}

.payment-methods-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 12px;
}

.payment-method-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px;
  border: 2px solid #e5e7eb;
  border-radius: 8px;
  background: white;
  cursor: pointer;
  transition: all 0.2s ease;
  text-align: left;
}

.payment-method-item:hover {
  border-color: #66c9b3;
  background: #f0fdf4;
}

.payment-method-item:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.payment-method-item.selected {
  border-color: #66c9b3;
  background: #f0fdf4;
}

.payment-method-check {
  margin-left: auto;
  display: flex;
  align-items: center;
  justify-content: center;
}

.payment-method-icon {
  width: 40px;
  height: 40px;
  border-radius: 6px;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f3f4f6;
}

.payment-method-icon img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.payment-method-placeholder {
  font-size: 18px;
  font-weight: 600;
  color: #6b7280;
}

.payment-method-info {
  flex: 1;
}

.payment-method-name {
  font-size: 16px;
  font-weight: 600;
  color: #374151;
  margin-bottom: 4px;
}

.payment-method-fee {
  font-size: 12px;
  color: #6b7280;
}

/* 二维码模态框样式 */
.qrcode-modal {
  max-width: 400px !important;
  width: 400px !important;
}

.qrcode-container {
  text-align: center;
  padding: 20px 0;
}

.qrcode-image {
  margin-bottom: 20px;
  display: flex;
  justify-content: center;
}

.qrcode-image img {
  width: 300px;
  height: 300px;
  border-radius: 8px;
  border: 1px solid #e5e7eb;
}

.qrcode-tips {
  color: #6b7280;
}

.qrcode-tips p {
  margin: 0 0 8px 0;
  font-size: 14px;
}

.qrcode-note {
  font-size: 12px !important;
  color: #9ca3af !important;
}

.qrcode-modal-footer {
  display: flex;
  justify-content: center;
  gap: 16px;
  padding: 8px 0;
}

.qrcode-modal-footer .btn-base {
  min-width: 120px;
}

/* 二维码模态框按钮样式 - 与PurchasePlan.vue保持一致 */
.qrcode-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 12px 24px;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  min-width: 140px;
  text-decoration: none;
}

.qrcode-btn-primary {
  background: linear-gradient(135deg, #66c9b3 0%, #5bb8a5 100%);
  color: white;
  box-shadow: 0 2px 8px rgba(102, 201, 179, 0.3);
}

.qrcode-btn-primary:hover {
  background: linear-gradient(135deg, #5bb8a5 0%, #4fa896 100%);
  box-shadow: 0 4px 12px rgba(102, 201, 179, 0.4);
  transform: translateY(-1px);
}

.qrcode-btn-primary:active {
  transform: translateY(0);
  box-shadow: 0 2px 6px rgba(102, 201, 179, 0.3);
}

.qrcode-btn-secondary {
  background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
  color: white;
  border: none;
  box-shadow: 0 2px 8px rgba(239, 68, 68, 0.3);
}

.qrcode-btn-secondary:hover {
  background: linear-gradient(135deg, #dc2626 0%, #b91c1c 100%);
  color: white;
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(239, 68, 68, 0.4);
}

.qrcode-btn-secondary:active {
  transform: translateY(0);
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.1);
}

/* 支付信息样式 - 与PurchasePlan.vue保持一致 */
.payment-info {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 16px 0;
  border-bottom: 1px solid #e5e7eb;
  margin-bottom: 20px;
}

.payment-amount, .payment-order {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.amount-label, .order-label {
  font-size: 14px;
  color: #6b7280;
  font-weight: 500;
}

.amount-value {
  font-size: 18px;
  font-weight: 700;
  color: #ef4444;
}

.order-value {
  font-size: 12px;
  color: #333;
  font-family: monospace;
}

.qrcode-wrapper {
  margin-bottom: 16px;
  min-height: 200px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f8f9fa;
  border-radius: 8px;
}

.qrcode-image {
  max-width: 200px;
  max-height: 200px;
  border-radius: 8px;
}

.qrcode-error, .qrcode-loading {
  color: #666;
  padding: 20px;
}

.qrcode-fallback {
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid #e0e0e0;
}

.fallback-text {
  color: #666;
  font-size: 14px;
  margin: 0 0 12px 0;
}

.qrcode-tip {
  color: #666;
  font-size: 14px;
  margin: 0;
}

.qrcode-modal-actions {
  display: flex;
  justify-content: center;
  gap: 16px;
  padding: 8px 0;
}

.mobile-qrcode-content {
  padding: 16px;
}

.mobile-qrcode-actions {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 16px 0;
}

.qrcode-btn-mobile {
  width: 100%;
  min-width: auto;
  padding: 14px 20px;
  font-size: 15px;
}

/* 移动端按钮优化 */
@media (max-width: 768px) {
  .qrcode-btn-mobile {
    padding: 16px 20px;
    font-size: 16px;
    border-radius: 10px;
  }

  .mobile-qrcode-actions {
    gap: 16px;
    padding: 20px 0;
  }
}

.payment-modal-footer {
  display: flex;
  justify-content: center;
  gap: 12px;
}

.payment-modal-footer .btn-base {
  min-width: 120px;
}

.detail-modal-footer {
  display: flex;
  justify-content: center;
  gap: 12px;
}

.detail-modal-footer .btn-base {
  min-width: 120px;
}

/* 优惠金额颜色 - 绿色 */
.cost-value.discount-amount {
  color: #22c55e !important;
  font-weight: 600;
}

/* 实付金额颜色 - 红色 */
.cost-value.final-amount {
  color: #ef4444 !important;
  font-weight: 700;
  font-size: 16px;
}

/* 取消订单模态框样式 */
.cancel-confirm-content {
  padding: 16px 0;
}

.cancel-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 16px;
  justify-content: center;
}

.warning-icon-small {
  flex-shrink: 0;
}

.cancel-title {
  font-size: 16px;
  font-weight: 600;
  color: #374151;
  margin: 0;
}

.order-info-compact {
  background: #f9fafb;
  border-radius: 6px;
  padding: 12px;
  margin-bottom: 12px;
  text-align: center;
}

.order-number {
  font-family: 'SF Mono', 'Monaco', 'Inconsolata', 'Roboto Mono', 'Consolas', monospace;
  font-size: 13px;
  color: #6b7280;
  margin-bottom: 8px;
  word-break: break-all;
}

.order-meta {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
}

.order-type-small {
  font-size: 11px;
  padding: 2px 6px;
  border-radius: 4px;
  font-weight: 500;
}

.order-amount {
  font-size: 14px;
  font-weight: 600;
  color: #ef4444;
}

.cancel-notice-compact {
  background: #fef3c7;
  border-radius: 4px;
  padding: 8px 12px;
  color: #92400e;
  font-size: 12px;
  text-align: center;
}

/* 移动端适配 - 最佳小屏幕观感 */
@media (max-width: 768px) {
  .orders-page {
    padding: 16px 12px;
    height: auto;
    min-height: 100vh;
  }

  .page-header {
    margin-bottom: 16px;
  }

  .page-title {
    font-size: 20px;
    margin-bottom: 8px;
  }

  .page-subtitle {
    font-size: 13px;
  }

  /* 筛选器移动端优化 */
  .filters {
    flex-direction: column;
    gap: 12px;
    margin-bottom: 16px;
  }

  .filter-group {
    width: 100%;
  }

  .filter-buttons {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(80px, 1fr));
    gap: 8px;
    width: 100%;
  }

  .filter-btn {
    padding: 8px 12px;
    font-size: 12px;
    white-space: nowrap;
  }

  /* 表格移动端卡片化 */
  .orders-table {
    display: block;
  }

  .table-header {
    display: none; /* 隐藏表头 */
  }

  .table-body {
    display: block;
    gap: 12px;
  }

  .table-row {
    display: block;
    background: white;
    border-radius: 12px;
    padding: 16px;
    margin-bottom: 12px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
    border: 1px solid #f0f0f0;
    cursor: pointer;
    transition: all 0.2s ease;
  }

  .table-row:hover {
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.12);
    transform: translateY(-1px);
  }

  .table-cell {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 8px 0;
    border-bottom: 1px solid #f5f5f5;
    min-height: auto;
  }

  .table-cell:last-child {
    border-bottom: none;
    padding-bottom: 0;
  }

  .table-cell::before {
    content: attr(data-label);
    font-weight: 600;
    color: #666;
    font-size: 12px;
    flex-shrink: 0;
    width: 80px;
  }

  /* 订单类型 - 居中显示 */
  .type-info {
    justify-content: center !important;
  }

  .type-info::before {
    display: none; /* 隐藏标签，让类型徽章居中 */
  }

  .order-type {
    font-size: 11px;
    padding: 4px 8px;
    margin: 0 auto;
  }

  /* 订单信息 - 居中显示 */
  .order-info {
    flex-direction: column !important;
    align-items: center !important;
    text-align: center;
    padding: 8px 0 !important;
  }

  .order-info::before {
    content: "订单号";
    text-align: center;
    margin-bottom: 4px;
    width: 100%;
  }

  .order-number {
    font-size: 12px;
    font-family: monospace;
    text-align: center !important;
    color: #666;
    letter-spacing: 0.5px;
  }

  /* 套餐详情 */
  .plan-info {
    flex-direction: column !important;
    align-items: center !important;
    text-align: center;
    padding: 12px 0 !important;
  }

  .plan-info::before {
    content: "套餐详情";
    text-align: center;
    margin-bottom: 8px;
    width: 100%;
  }

  .plan-name {
    font-size: 14px;
    font-weight: 600;
    margin-bottom: 6px;
    text-align: center !important;
    color: #333;
    width: 100%;
  }

  .plan-details {
    font-size: 12px;
    text-align: center !important;
    color: #666;
    width: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 2px;
  }

  .plan-details > * {
    text-align: center !important;
  }

  /* 金额信息 - 突出显示 */
  .amount-info {
    flex-direction: column !important;
    align-items: center !important;
    text-align: center;
    padding: 12px 0 !important;
    background: rgba(34, 197, 94, 0.05);
    border-radius: 8px;
    margin: 4px 0;
  }

  .amount-info::before {
    content: "支付金额";
    text-align: center;
    margin-bottom: 6px;
    color: #059669;
    font-weight: 700;
  }

  .amount-main {
    font-size: 18px;
    font-weight: 700;
    color: #059669;
    margin-bottom: 4px;
  }

  .amount-details {
    font-size: 10px;
    text-align: center;
    color: #666;
  }

  /* 状态信息 - 居中显示 */
  .status-info {
    justify-content: center !important;
    align-items: center !important;
    padding: 8px 0 !important;
  }

  .status-info::before {
    display: none; /* 隐藏标签，让状态徽章居中 */
  }

  .status-badge {
    font-size: 12px;
    padding: 6px 12px;
    margin: 0 auto;
  }

  /* 时间信息 - 居中显示 */
  .time-info {
    flex-direction: column !important;
    align-items: center !important;
    text-align: center;
    padding: 8px 0 !important;
  }

  .time-info::before {
    content: "创建时间";
    text-align: center;
    margin-bottom: 6px;
    width: 100%;
  }

  .time-date {
    font-size: 13px;
    margin-bottom: 2px;
    font-weight: 500;
    color: #333;
  }

  .time-time {
    font-size: 11px;
    color: #666;
  }

  /* 操作按钮 - 居中显示 */
  .actions {
    justify-content: center !important;
    gap: 8px !important;
    padding: 12px 0 !important;
  }

  .actions::before {
    display: none; /* 隐藏标签，让按钮居中 */
  }

  .btn-small {
    padding: 8px 16px;
    font-size: 12px;
    min-width: 80px;
    border-radius: 6px;
  }

  /* 空状态优化 */
  .empty-state {
    padding: 40px 20px;
  }

  .empty-state h3 {
    font-size: 18px;
  }

  .empty-state p {
    font-size: 14px;
  }
}

/* 超小屏幕优化 */
@media (max-width: 480px) {
  .orders-page {
    padding: 12px 8px;
  }

  .table-row {
    padding: 12px;
    margin-bottom: 8px;
  }

  .table-cell {
    padding: 6px 0;
  }

  .table-cell::before {
    width: 70px;
    font-size: 11px;
  }

  .filter-buttons {
    grid-template-columns: repeat(auto-fit, minmax(70px, 1fr));
    gap: 6px;
  }

  .filter-btn {
    padding: 6px 8px;
    font-size: 11px;
  }

  .btn-small {
    padding: 4px 8px;
    font-size: 10px;
  }
}
</style>
