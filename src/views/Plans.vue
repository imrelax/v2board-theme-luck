<template>
  <div class="plans-container">
    <!-- 主要内容 -->
    <div class="content">
      <div class="content-wrapper">
        <!-- 套餐类型筛选 -->
        <div v-if="allPlans.length > 0" class="plan-type-filter">
          <div class="plan-type-tabs">
            <button
              class="plan-type-button"
              :class="{ 'plan-type-active': planType === 'regular' }"
              @click="setPlanType('regular')"
            >
              <span class="plan-type-label">常规套餐</span>
              <span class="plan-type-badge">{{ regularPlans.length }}</span>
            </button>
            <button
              class="plan-type-button"
              :class="{ 'plan-type-active': planType === 'onetime' }"
              @click="setPlanType('onetime')"
            >
              <span class="plan-type-label">不限时套餐</span>
              <span class="plan-type-badge">{{ onetimePlans.length }}</span>
            </button>
          </div>
        </div>



        <!-- 加载状态 -->
        <div v-if="loading" class="loading-state">
          <n-spin size="large">
            <template #description>加载套餐列表中...</template>
          </n-spin>
        </div>

        <!-- 套餐列表 -->
        <div v-else-if="plans.length > 0" class="plans-grid">
          <div v-for="plan in plans" :key="plan.id" class="plan-card-wrapper">
            <div class="plan-card" :class="{ 'current-plan': isCurrentPlan(plan) }">
              <!-- 当前套餐角标 -->
              <div v-if="isCurrentPlan(plan)" class="current-plan-corner">
                <div class="corner-triangle"></div>
                <div class="corner-icon">
                  <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M9 12L11 14L15 10" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
                  </svg>
                </div>
              </div>

              <!-- 套餐头部 -->
              <div class="plan-header" :class="{ 'has-badge': isCurrentPlan(plan) }">
                <div class="plan-title-section">
                  <h3 class="plan-name">{{ plan.name }}</h3>
                  <div class="plan-badges">
                    <div class="plan-traffic-badge" :class="`traffic-${getTrafficColorClass(plan.transfer_enable)}`">
                      {{ formatTraffic(plan.transfer_enable) }}
                    </div>
                    <!-- 已售罄标签 -->
                    <div v-if="isSoldOut(plan)" class="plan-status-badge sold-out">
                      已售罄
                    </div>
                    <!-- 即将售罄标签 -->
                    <div v-else-if="isAlmostSoldOut(plan)" class="plan-status-badge almost-sold-out">
                      即将售罄
                    </div>
                  </div>
                </div>
              </div>

              <!-- 价格展示区域 -->
              <div class="plan-pricing">
                <div class="price-main">
                  <span class="price-value">{{ getMainPriceValue(plan) }}</span>
                  <span class="price-period">{{ getMainPriceLabel(plan) }}</span>
                </div>
              </div>

              <!-- 特性展示区域 -->
              <div class="plan-features">
                <div class="feature-row">
                  <div class="feature-item">
                    <div class="feature-icon-wrapper device-icon">
                      <svg class="feature-icon" viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg">
                        <path d="M275.70176 865.42336h472.58112v74.27584H275.70176zM933.9904 779.92448H97.50016c-49.63328 0-90.01472-40.37632-90.01472-90.01472V164.20864c0-49.63328 40.37632-90.0096 90.01472-90.0096H933.9904c49.63328 0 90.0096 40.37632 90.0096 90.0096v525.70624c0 49.63328-40.37632 90.0096-90.0096 90.0096zM97.50016 134.20032a30.04416 30.04416 0 0 0-30.0032 30.0032v525.70624a30.04416 30.04416 0 0 0 30.0032 30.0032H933.9904a30.04416 30.04416 0 0 0 30.0032-30.0032V164.20864a30.04416 30.04416 0 0 0-30.0032-30.0032H97.50016v-0.00512z" fill="currentColor"/>
                        <path d="M386.81088 754.04288h250.35776v115.46624H386.81088v-115.46624z" fill="currentColor"/>
                        <path d="M430.81216 619.8016a23.55712 23.55712 0 0 1-16.68608-6.91712L245.71392 444.47232a23.59296 23.59296 0 1 1 33.3568-33.3824l0.01536 0.01536 151.72096 151.72608 321.60256-321.60256a23.59296 23.59296 0 0 1 33.36704 0 23.58784 23.58784 0 0 1 0.01024 33.36192l-0.01024 0.01024-338.2784 338.28352a23.58784 23.58784 0 0 1-16.68608 6.91712z" fill="currentColor"/>
                      </svg>
                    </div>
                    <div class="feature-info">
                      <div class="feature-label">设备数量</div>
                      <div class="feature-value" :class="`device-${getDeviceColorClass(plan.device_limit)}`">
                        {{ plan.device_limit || '无限制' }}
                      </div>
                    </div>
                  </div>

                  <div class="feature-item">
                    <div class="feature-icon-wrapper speed-icon">
                      <svg class="feature-icon" viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg">
                        <path d="M403.499 602.453H243.243a29.696 29.696 0 0 1-27.904-40.192L371.37 155.392A42.667 42.667 0 0 1 411.22 128h260.011c21.205 0 35.67 21.333 27.69 40.832L606.166 394.88H780.8c25.685 0 39.381 30.037 22.443 49.195L375.168 928.427c-20.821 23.552-59.392 3.114-51.328-27.136l79.659-298.838z" fill="currentColor"/>
                      </svg>
                    </div>
                    <div class="feature-info">
                      <div class="feature-label">网络速度</div>
                      <div class="feature-value" :class="`speed-${getSpeedColorClass(plan.speed_limit)}`">
                        {{ plan.speed_limit ? formatSpeed(plan.speed_limit) : '无限速' }}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <!-- 套餐介绍 -->
              <div v-if="plan.content" class="plan-description">
                <div class="description-content" v-html="plan.content"></div>
              </div>

              <!-- 购买按钮 -->
              <div class="plan-action">
                <button
                  class="purchase-button"
                  :class="{
                    'current-plan-button': isCurrentPlan(plan),
                    'disabled-button': planPurchaseStatus[plan.id] && !planPurchaseStatus[plan.id].canPurchase,
                    'sold-out-button': isSoldOut(plan)
                  }"
                  @click="goToPurchasePage(plan)"
                  :disabled="!hasAnyPrice(plan) || (isCurrentPlan(plan) && !plan.renew) || (planPurchaseStatus[plan.id] && !planPurchaseStatus[plan.id].canPurchase) || isSoldOut(plan)"
                >
                  <span v-if="isSoldOut(plan)">已售罄</span>
                  <span v-else-if="isCurrentPlan(plan) && plan.renew">续费套餐</span>
                  <span v-else-if="isCurrentPlan(plan)">当前套餐</span>
                  <span v-else-if="planPurchaseStatus[plan.id] && !planPurchaseStatus[plan.id].canPurchase">已拥有该套餐</span>
                  <span v-else-if="planPurchaseStatus[plan.id] && planPurchaseStatus[plan.id].hasActivePlan">重新购买</span>
                  <span v-else>立即购买</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- 空状态 -->
        <div v-else class="empty-state">
          <n-empty description="暂无可用套餐" />
        </div>
      </div>
    </div>












    <!-- 支付方式选择模态框 - 桌面端 -->
    <DesktopModal
      v-if="showPaymentMethodModal && !shouldUseMobileLayout()"
      :show="true"
      title="选择支付方式"
      max-width="480px"
      @update:show="showPaymentMethodModal = false"
      @close="showPaymentMethodModal = false"
    >
      <div class="payment-methods-list">
        <div v-if="paymentMethods.length === 0" class="no-payment-methods">
          <p>暂无可用的支付方式</p>
        </div>
        <div
          v-for="method in paymentMethods"
          :key="method.id"
          class="payment-method-item"
          @click="selectPaymentMethod(method)"
        >
          <div class="method-icon">
            <svg v-if="method.name.includes('支付宝')" width="24" height="24" viewBox="0 0 24 24" fill="none">
              <rect x="2" y="4" width="20" height="16" rx="2" fill="#1677FF"/>
              <path d="M8 12h8M8 8h8M8 16h4" stroke="white" stroke-width="1.5" stroke-linecap="round"/>
            </svg>
            <svg v-else-if="method.name.includes('微信')" width="24" height="24" viewBox="0 0 24 24" fill="none">
              <rect x="2" y="4" width="20" height="16" rx="2" fill="#07C160"/>
              <path d="M8 12h8M8 8h8M8 16h4" stroke="white" stroke-width="1.5" stroke-linecap="round"/>
            </svg>
            <svg v-else width="24" height="24" viewBox="0 0 24 24" fill="none">
              <rect x="2" y="4" width="20" height="16" rx="2" fill="#666"/>
              <path d="M8 12h8M8 8h8M8 16h4" stroke="white" stroke-width="1.5" stroke-linecap="round"/>
            </svg>
          </div>
          <div class="method-info">
            <div class="method-name">{{ method.name }}</div>
            <div class="method-desc">{{ method.description || '快速安全的支付方式' }}</div>
          </div>
          <div class="method-arrow">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
              <path d="M9 18l6-6-6-6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </div>
        </div>
      </div>

      <template #footer>
        <div class="modal-actions">
          <button class="btn-base btn-large btn-danger" @click="showPaymentMethodModal = false">
            取消支付
          </button>
        </div>
      </template>
    </DesktopModal>

    <!-- 支付方式选择模态框 - 移动端 -->
    <MobileSheet
      v-if="showPaymentMethodModal && shouldUseMobileLayout()"
      :show="true"
      title="选择支付方式"
      @update:show="showPaymentMethodModal = false"
      @close="showPaymentMethodModal = false"
    >
      <div class="mobile-payment-methods">
        <div
          v-for="method in paymentMethods"
          :key="method.id"
          class="mobile-payment-method"
          @click="selectPaymentMethod(method)"
        >
          <div class="mobile-method-icon">
            <svg v-if="method.name.includes('支付宝')" width="32" height="32" viewBox="0 0 24 24" fill="none">
              <rect x="2" y="4" width="20" height="16" rx="2" fill="#1677FF"/>
              <path d="M8 12h8M8 8h8M8 16h4" stroke="white" stroke-width="1.5" stroke-linecap="round"/>
            </svg>
            <svg v-else-if="method.name.includes('微信')" width="32" height="32" viewBox="0 0 24 24" fill="none">
              <rect x="2" y="4" width="20" height="16" rx="2" fill="#07C160"/>
              <path d="M8 12h8M8 8h8M8 16h4" stroke="white" stroke-width="1.5" stroke-linecap="round"/>
            </svg>
            <svg v-else width="32" height="32" viewBox="0 0 24 24" fill="none">
              <rect x="2" y="4" width="20" height="16" rx="2" fill="#666"/>
              <path d="M8 12h8M8 8h8M8 16h4" stroke="white" stroke-width="1.5" stroke-linecap="round"/>
            </svg>
          </div>
          <div class="mobile-method-info">
            <div class="mobile-method-name">{{ method.name }}</div>
            <div class="mobile-method-desc">{{ method.description || '快速安全的支付方式' }}</div>
          </div>
          <div class="mobile-method-check">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path d="M9 18l6-6-6-6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </div>
        </div>
      </div>
    </MobileSheet>

    <!-- 购买提醒模态框 -->
    <DesktopModal
      v-if="showPurchaseWarningModal && !shouldUseMobileLayout()"
      :show="true"
      title="购买套餐提醒"
      max-width="520px"
      @update:show="showPurchaseWarningModal = false"
      @close="showPurchaseWarningModal = false"
    >
      <div class="purchase-warning-content">
        <PlanNotice
          type="warning"
          title="重要提醒"
          :bordered="false"
        >
          <div class="warning-text">
            <p>购买其他套餐将会<strong>重置您当前的流量使用情况</strong>，并立即生效新的套餐配置：</p>
            <ul class="warning-list">
              <li>当前未使用的流量将会被清零</li>
              <li>新套餐的流量配额将立即生效</li>
              <li>设备限制和速度限制将按新套餐执行</li>
              <li>如果是降级套餐，请确认您的使用需求</li>
            </ul>
            <p class="warning-tip">建议在月初或流量即将用完时购买新套餐，以避免浪费。</p>
          </div>
        </PlanNotice>

        <!-- 套餐对比信息 -->
        <div v-if="currentPlanInfo && pendingPurchase" class="plan-comparison">
          <h4>套餐对比</h4>
          <div class="comparison-container">
            <!-- 当前套餐 -->
            <div class="plan-column current">
              <div class="column-header">
                <span class="column-title">当前套餐</span>
                <span class="status-badge current">
                  <svg class="status-icon" viewBox="0 0 20 20" fill="currentColor">
                    <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd" />
                  </svg>
                  使用中
                </span>
              </div>
              <div class="plan-info">
                <div class="plan-name">{{ currentPlanInfo.name }}</div>
                <div class="plan-specs">
                  <div class="spec-item">
                    <span class="spec-label">流量</span>
                    <span class="spec-value">{{ formatTraffic(currentPlanInfo.transfer_enable) }}</span>
                  </div>
                  <div class="spec-item">
                    <span class="spec-label">设备</span>
                    <span class="spec-value">{{ currentPlanInfo.device_limit || '无限制' }}台</span>
                  </div>
                </div>
              </div>
            </div>

            <!-- 箭头 -->
            <div class="arrow-container">
              <svg class="arrow-icon" viewBox="0 0 20 20" fill="currentColor">
                <path fill-rule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clip-rule="evenodd" />
              </svg>
              <div class="arrow-text">切换到</div>
            </div>

            <!-- 新套餐 -->
            <div class="plan-column new">
              <div class="column-header">
                <span class="column-title">新套餐</span>
                <span class="status-badge new">
                  <svg class="status-icon" viewBox="0 0 20 20" fill="currentColor">
                    <path fill-rule="evenodd" d="M4 2a1 1 0 011 1v2.101a7.002 7.002 0 0111.601 2.566 1 1 0 11-1.885.666A5.002 5.002 0 005.999 7H9a1 1 0 010 2H4a1 1 0 01-1-1V3a1 1 0 011-1zm.008 9.057a1 1 0 011.276.61A5.002 5.002 0 0014.001 13H11a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0v-2.101a7.002 7.002 0 01-11.601-2.566 1 1 0 01.61-1.276z" clip-rule="evenodd" />
                  </svg>
                  即将购买
                </span>
              </div>
              <div class="plan-info">
                <div class="plan-name">{{ pendingPurchase.plan.name }}</div>
                <div class="plan-specs">
                  <div class="spec-item">
                    <span class="spec-label">流量</span>
                    <span class="spec-value">{{ formatTraffic(pendingPurchase.plan.transfer_enable) }}</span>
                  </div>
                  <div class="spec-item">
                    <span class="spec-label">设备</span>
                    <span class="spec-value">{{ pendingPurchase.plan.device_limit || '无限制' }}台</span>
                  </div>
                  <div class="spec-item">
                    <span class="spec-label">价格</span>
                    <span class="spec-value price">¥{{ formatMoney(pendingPurchase.originalPrice) }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <template #footer>
        <div class="modal-actions">
          <button class="btn-base btn-large btn-danger" @click="cancelPurchaseWarning">
            取消购买
          </button>
          <button class="btn-base btn-large btn-primary" @click="confirmPurchaseWarning">
            确认购买
          </button>
        </div>
      </template>
    </DesktopModal>

    <!-- 购买提醒模态框 - 移动端 -->
    <div
      v-if="showPurchaseWarningModal && shouldUseMobileLayout()"
      style="position: fixed; top: 0; left: 0; width: 100vw; height: 100vh; background: rgba(0,0,0,0.5); z-index: 9999; display: flex; align-items: center; justify-content: center; padding: 20px;"
      @click="showPurchaseWarningModal = false"
    >
      <div style="background: white; border-radius: 16px; max-width: 400px; width: 90%; max-height: 80vh; overflow-y: auto;" @click.stop>
        <div style="padding: 20px 24px 16px; border-bottom: 1px solid #f0f0f0;">
          <h3 style="margin: 0; font-size: 18px; font-weight: 600;">购买套餐提醒</h3>
        </div>
        <div style="padding: 24px;">
          <div class="mobile-warning-content">
        <PlanNotice
          type="warning"
          title="重要提醒"
          :bordered="false"
        >
          <div class="warning-text">
            <p>购买其他套餐将会<strong>重置您当前的流量使用情况</strong>，并立即生效新的套餐配置：</p>
            <ul class="warning-list">
              <li>当前未使用的流量将会被清零</li>
              <li>新套餐的流量配额将立即生效</li>
              <li>设备限制和速度限制将按新套餐执行</li>
              <li>如果是降级套餐，请确认您的使用需求</li>
            </ul>
            <p class="warning-tip">建议在月初或流量即将用完时购买新套餐，以避免浪费。</p>
          </div>
        </PlanNotice>

        <!-- 套餐对比信息 - 移动端 -->
        <div v-if="currentPlanInfo && pendingPurchase" class="plan-comparison mobile">
          <h4>套餐对比</h4>
          <div class="comparison-container mobile">
            <!-- 当前套餐 -->
            <div class="plan-column current">
              <div class="column-header">
                <span class="column-title">当前套餐</span>
                <span class="status-badge current">
                  <svg class="status-icon" viewBox="0 0 20 20" fill="currentColor">
                    <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd" />
                  </svg>
                </span>
              </div>
              <div class="plan-info">
                <div class="plan-name">{{ currentPlanInfo.name }}</div>
                <div class="plan-specs">
                  <span class="spec-item">{{ formatTraffic(currentPlanInfo.transfer_enable) }}</span>
                  <span class="spec-item">{{ currentPlanInfo.device_limit || '无限制' }}台</span>
                </div>
              </div>
            </div>

            <!-- 箭头 -->
            <div class="arrow-container mobile">
              <svg class="arrow-icon mobile" viewBox="0 0 20 20" fill="currentColor">
                <path fill-rule="evenodd" d="M15.707 4.293a1 1 0 010 1.414l-5 5a1 1 0 01-1.414 0l-5-5a1 1 0 011.414-1.414L10 8.586l4.293-4.293a1 1 0 011.414 0zm0 6a1 1 0 010 1.414l-5 5a1 1 0 01-1.414 0l-5-5a1 1 0 111.414-1.414L10 14.586l4.293-4.293a1 1 0 011.414 0z" clip-rule="evenodd" />
              </svg>
            </div>

            <!-- 新套餐 -->
            <div class="plan-column new">
              <div class="column-header">
                <span class="column-title">新套餐</span>
                <span class="status-badge new">
                  <svg class="status-icon" viewBox="0 0 20 20" fill="currentColor">
                    <path fill-rule="evenodd" d="M4 2a1 1 0 011 1v2.101a7.002 7.002 0 0111.601 2.566 1 1 0 11-1.885.666A5.002 5.002 0 005.999 7H9a1 1 0 010 2H4a1 1 0 01-1-1V3a1 1 0 011-1zm.008 9.057a1 1 0 011.276.61A5.002 5.002 0 0014.001 13H11a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0v-2.101a7.002 7.002 0 01-11.601-2.566 1 1 0 01.61-1.276z" clip-rule="evenodd" />
                  </svg>
                </span>
              </div>
              <div class="plan-info">
                <div class="plan-name">{{ pendingPurchase.plan.name }}</div>
                <div class="plan-specs">
                  <span class="spec-item">{{ formatTraffic(pendingPurchase.plan.transfer_enable) }}</span>
                  <span class="spec-item">{{ pendingPurchase.plan.device_limit || '无限制' }}台</span>
                  <span class="spec-item price">¥{{ formatMoney(pendingPurchase.originalPrice) }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="mobile-actions">
          <button class="btn-base btn-large btn-danger btn-block" @click="cancelPurchaseWarning">
            取消购买
          </button>
          <button class="btn-base btn-large btn-primary btn-block" @click="confirmPurchaseWarning">
            确认购买
          </button>
        </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 支付二维码模态框 - 桌面端 -->
    <DesktopModal
      v-if="showPaymentModal && !shouldUseMobileLayout()"
      :show="true"
      title="扫码支付"
      max-width="400px"
      @update:show="showPaymentModal = false"
      @close="showPaymentModal = false"
    >
      <div class="payment-info">
        <div class="payment-amount">
          <span class="amount-label">支付金额</span>
          <span class="amount-value">¥{{ formatPrice(paymentAmount) }}</span>
        </div>
        <div class="payment-order">
          <span class="order-label">订单号</span>
          <span class="order-value">{{ paymentTradeNo }}</span>
        </div>
      </div>
      <div class="qrcode-container">
        <div class="qrcode-wrapper">
          <img
            v-if="qrCodeImageUrl"
            :src="qrCodeImageUrl"
            alt="支付二维码"
            class="qrcode-image"
            @error="handleQrCodeError"
          />
          <div v-if="!paymentQrCode" class="qrcode-error">
            二维码URL为空
          </div>
          <div v-if="qrCodeError" class="qrcode-error">
            二维码生成失败
            <button @click="retryQrCode" class="btn-base btn-small btn-warning">重试</button>
          </div>
          <div v-if="paymentQrCode && !qrCodeImageUrl && !qrCodeError" class="qrcode-loading">
            正在生成二维码...
          </div>
        </div>
        <p class="qrcode-tip">请使用支付宝扫描上方二维码完成支付</p>
        <div class="qrcode-fallback">
          <p class="fallback-text">如果二维码无法显示，请点击下方链接：</p>
          <button @click="openPaymentUrl" class="btn-base btn-medium btn-primary">
            打开支付链接
          </button>
        </div>
      </div>
      <div class="payment-status">
        <div class="status-checking">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" class="loading-icon">
            <circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="2" fill="none" stroke-dasharray="31.416" stroke-dashoffset="31.416">
              <animate attributeName="stroke-dasharray" dur="2s" values="0 31.416;15.708 15.708;0 31.416" repeatCount="indefinite"/>
              <animate attributeName="stroke-dashoffset" dur="2s" values="0;-15.708;-31.416" repeatCount="indefinite"/>
            </circle>
          </svg>
          <span>等待支付中...</span>
        </div>
      </div>

      <template #footer>
        <div class="modal-actions">
          <button class="btn-base btn-large btn-danger" @click="showPaymentModal = false">
            取消支付
          </button>
          <button class="btn-base btn-large btn-primary" @click="checkPaymentStatus">
            检查支付状态
          </button>
        </div>
      </template>
    </DesktopModal>

    <!-- 支付二维码模态框 - 移动端 -->
    <MobileSheet
      v-if="showPaymentModal && shouldUseMobileLayout()"
      :show="true"
      title="扫码支付"
      @update:show="showPaymentModal = false"
      @close="showPaymentModal = false"
    >
      <div class="mobile-qrcode-content">
        <div class="payment-info">
          <div class="payment-amount">
            <span class="amount-label">支付金额</span>
            <span class="amount-value">¥{{ formatPrice(paymentAmount) }}</span>
          </div>
          <div class="payment-order">
            <span class="order-label">订单号</span>
            <span class="order-value">{{ paymentTradeNo }}</span>
          </div>
        </div>
        <div class="qrcode-container">
          <div class="qrcode-wrapper">
            <img
              v-if="qrCodeImageUrl"
              :src="qrCodeImageUrl"
              alt="支付二维码"
              class="qrcode-image"
              @error="handleQrCodeError"
            />
            <div v-if="!paymentQrCode" class="qrcode-error">
              二维码URL为空
            </div>
            <div v-if="qrCodeError" class="qrcode-error">
              二维码生成失败
              <button @click="retryQrCode" class="btn-base btn-small btn-warning">重试</button>
            </div>
            <div v-if="paymentQrCode && !qrCodeImageUrl && !qrCodeError" class="qrcode-loading">
              正在生成二维码...
            </div>
          </div>
          <p class="qrcode-tip">请使用支付宝扫描上方二维码完成支付</p>
          <div class="qrcode-fallback">
            <button @click="openPaymentUrl" class="btn-base btn-large btn-primary btn-block">
              打开支付宝APP
            </button>
          </div>
        </div>
        <div class="mobile-actions">
          <button class="btn-base btn-large btn-danger btn-block" @click="showPaymentModal = false">
            取消支付
          </button>
          <button class="btn-base btn-large btn-primary btn-block" @click="checkPaymentStatus">
            检查支付状态
          </button>
        </div>
      </div>
    </MobileSheet>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useMessage } from '@/composables/useToast'
import { useAuthStore } from '@/stores/auth'
import PlanNotice from '@/components/PlanNotice.vue'
import DesktopModal from '@/components/DesktopModal.vue'
import MobileSheet from '@/components/MobileSheet.vue'
import { apiClient, type Plan } from '@/api/client'
import QRCode from 'qrcode'

const router = useRouter()
const message = useMessage()
const authStore = useAuthStore()

// 状态
const loading = ref(false)
const allPlans = ref<Plan[]>([])
const planType = ref<'regular' | 'onetime'>('regular')
const showPurchaseWarningModal = ref(false)
const pendingPurchase = ref<any>(null)

// 套餐购买状态
const planPurchaseStatus = ref<Record<number, {
  canPurchase: boolean
  reason: string
  hasActivePlan?: boolean
  expiredAt?: number
}>>({})
const checkingPurchaseStatus = ref(false)

// 优惠券相关状态
// const couponCode = ref('')
// const couponApplied = ref(false)
// const couponDiscount = ref(0)
// const couponInfo = ref<CouponCheckResponse | null>(null)
// const applyingCoupon = ref(false)

// 购买流程相关状态
// const selectedPlan = ref<Plan | null>(null)
// const selectedPeriod = ref<string>('')
// const showPurchaseModal = ref(false)
// const showConfirmModal = ref(false)
// const confirmModalData = ref<{
//   type: 'free' | 'purchase'
//   plan: Plan | null
//   period: string
//   originalPrice: number
//   finalPrice: number
//   couponCode: string
//   couponDiscount: number
// }>({
//   type: 'purchase',
//   plan: null,
//   period: '',
//   originalPrice: 0,
//   finalPrice: 0,
//   couponCode: '',
//   couponDiscount: 0
// })



// 计算属性 - 筛选不同类型的套餐（完全按照V2Board原版逻辑）
const regularPlans = computed(() => {
  return allPlans.value.filter(plan => {
    // 按周期套餐：有任何周期性价格字段不为null的套餐（包括0值）
    return plan.month_price !== null || plan.quarter_price !== null || plan.half_year_price !== null ||
           plan.year_price !== null || plan.two_year_price !== null || plan.three_year_price !== null
  })
})

const onetimePlans = computed(() => {
  return allPlans.value.filter(plan => {
    // 按流量套餐：有一次性价格字段不为null的套餐（包括0值）
    return plan.onetime_price !== null
  })
})

const plans = computed(() => {
  return planType.value === 'regular' ? regularPlans.value : onetimePlans.value
})

// 添加CSS样式
const planBadgeStyles = `
.plan-badges {
  display: flex;
  flex-direction: column;
  gap: 8px;
  align-items: flex-start;
}

.plan-status-badge {
  padding: 4px 8px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;
  white-space: nowrap;
}

.sold-out {
  background-color: #f8d7da;
  color: #721c24;
  border: 1px solid #f5c6cb;
}

.almost-sold-out {
  background-color: #fff3cd;
  color: #856404;
  border: 1px solid #ffeaa7;
}

/* 已售罄按钮样式 - 使用最高优先级 */
button.purchase-button.sold-out-button,
.purchase-button.sold-out-button {
  background: #6c757d !important;
  background-color: #6c757d !important;
  background-image: none !important;
  border: 1px solid #6c757d !important;
  border-color: #6c757d !important;
  color: #ffffff !important;
  cursor: not-allowed !important;
  opacity: 0.8 !important;
}

button.purchase-button.sold-out-button:hover,
.purchase-button.sold-out-button:hover {
  background: #6c757d !important;
  background-color: #6c757d !important;
  background-image: none !important;
  border-color: #6c757d !important;
  color: #ffffff !important;
  transform: none !important;
  box-shadow: none !important;
}

button.purchase-button.sold-out-button:active,
.purchase-button.sold-out-button:active {
  background: #6c757d !important;
  background-color: #6c757d !important;
  background-image: none !important;
  border-color: #6c757d !important;
  color: #ffffff !important;
  transform: none !important;
  box-shadow: none !important;
}

button.purchase-button.sold-out-button:focus,
.purchase-button.sold-out-button:focus {
  background: #6c757d !important;
  background-color: #6c757d !important;
  background-image: none !important;
  border-color: #6c757d !important;
  color: #ffffff !important;
  box-shadow: none !important;
  outline: none !important;
}

button.purchase-button.sold-out-button:disabled,
.purchase-button.sold-out-button:disabled {
  background: #6c757d !important;
  background-color: #6c757d !important;
  background-image: none !important;
  border-color: #6c757d !important;
  color: #ffffff !important;
  cursor: not-allowed !important;
  opacity: 0.8 !important;
}
`

// 动态添加样式
if (typeof document !== 'undefined') {
  const styleElement = document.createElement('style')
  styleElement.textContent = planBadgeStyles
  document.head.appendChild(styleElement)
}

// 当前套餐信息
const currentPlanInfo = computed(() => {
  if (!authStore.user?.plan_id) return null
  return allPlans.value.find(plan => plan.id === authStore.user?.plan_id) || null
})



// 支付相关状态
const showPaymentMethodModal = ref(false) // 支付方式选择模态框
const showPaymentModal = ref(false) // 二维码支付模态框
const paymentMethods = ref<any[]>([]) // 可用支付方式
const selectedPaymentMethod = ref<any>(null) // 选择的支付方式
const paymentQrCode = ref('')
const paymentTradeNo = ref('')
const paymentAmount = ref(0)
const qrCodeError = ref(false)
const qrCodeImageUrl = ref('')
// const currentOrderTradeNo = ref('') // 当前支付的订单号

// 待创建的订单数据
const pendingOrderData = ref<{
  plan: Plan | null
  period: string
  originalPrice: number
  finalPrice: number
  couponCode: string
} | null>(null)

// 计算属性（已删除，保留注释供参考）
// const availablePeriods = computed(() => {
//   if (!selectedPlan.value) return []

//   const periods = []

//   if (selectedPlan.value.month_price !== null) {
//     periods.push({
//       key: 'month',
//       name: '月付',
//       price: `¥${formatPrice(selectedPlan.value.month_price)}`
//     })
//   }

//   if (selectedPlan.value.quarter_price !== null) {
//     periods.push({
//       key: 'quarter',
//       name: '季付',
//       price: `¥${formatPrice(selectedPlan.value.quarter_price)}`
//     })
//   }

//   if (selectedPlan.value.half_year_price !== null) {
//     periods.push({
//       key: 'half_year',
//       name: '半年付',
//       price: `¥${formatPrice(selectedPlan.value.half_year_price)}`
//     })
//   }

//   if (selectedPlan.value.year_price !== null) {
//     periods.push({
//       key: 'year',
//       name: '年付',
//       price: `¥${formatPrice(selectedPlan.value.year_price)}`
//     })
//   }

//   if (selectedPlan.value.two_year_price !== null) {
//     periods.push({
//       key: 'two_year',
//       name: '两年付',
//       price: `¥${formatPrice(selectedPlan.value.two_year_price)}`
//     })
//   }

//   if (selectedPlan.value.three_year_price !== null) {
//     periods.push({
//       key: 'three_year',
//       name: '三年付',
//       price: `¥${formatPrice(selectedPlan.value.three_year_price)}`
//     })
//   }

//   if (selectedPlan.value.onetime_price !== null) {
//     periods.push({
//       key: 'onetime',
//       name: '一次性',
//       price: `¥${formatPrice(selectedPlan.value.onetime_price)}`
//     })
//   }

//   return periods
// })

// 初始化
onMounted(async () => {
  if (!authStore.isAuthenticated) {
    router.push('/login')
    return
  }



  loading.value = true
  try {
    // 并行执行用户信息刷新和套餐加载，避免延迟
    await Promise.all([
      authStore.fetchUserInfo(),
      loadPlans()
    ])
  } catch (error) {
    message.error('页面加载失败，请刷新重试')
  } finally {
    loading.value = false
  }
})

// 加载套餐列表
const loadPlans = async () => {
  allPlans.value = await apiClient.getPlans()
  // 加载完套餐后检查购买状态
  await checkPlansPurchaseStatus()
}

// 检查套餐购买状态（仅对有购买限制的套餐）
const checkPlansPurchaseStatus = async () => {
  if (!authStore.isAuthenticated || checkingPurchaseStatus.value) return

  try {
    checkingPurchaseStatus.value = true

    // 只检查有购买限制的套餐（通过后端API判断）
    for (const plan of allPlans.value) {
      try {
        const status = await apiClient.checkPlanPurchaseStatus(plan.id)
        // 只有当不能购买时才记录状态，避免显示不必要的信息
        if (!status.canPurchase) {
          planPurchaseStatus.value[plan.id] = status
        }
      } catch (error) {
        // 忽略单个套餐的检查错误，不影响其他套餐
        console.warn(`检查套餐 ${plan.id} 购买状态失败:`, error)
      }
    }
  } catch (error) {
    console.error('检查套餐购买状态失败:', error)
  } finally {
    checkingPurchaseStatus.value = false
  }
}

// 判断是否为当前套餐
const isCurrentPlan = (plan: Plan) => {
  const userPlanId = authStore.user?.plan_id
  return userPlanId === plan.id
}

// 判断套餐是否已售罄（与V2Board原版逻辑一致）
const isSoldOut = (plan: Plan) => {
  return plan.capacity_limit !== null && plan.capacity_limit <= 0
}

// 判断套餐是否即将售罄（与V2Board原版逻辑一致）
const isAlmostSoldOut = (plan: Plan) => {
  return plan.capacity_limit !== null && plan.capacity_limit <= 5 && plan.capacity_limit >= 1
}





// 格式化价格
const formatPrice = (price: number) => {
  if (price === null || price === undefined) return '0.00'
  // V2Board价格以分为单位存储，需要除以100转换为元
  return (price / 100).toFixed(2)
}

// 检查是否有任何价格（包括免费）
const hasAnyPrice = (plan: Plan) => {
  return plan.month_price !== null ||
         plan.quarter_price !== null ||
         plan.half_year_price !== null ||
         plan.year_price !== null ||
         plan.two_year_price !== null ||
         plan.three_year_price !== null ||
         plan.onetime_price !== null
}

// 购买套餐（直接执行，确认已在iOS对话框中完成）
// const purchasePlan = async (plan: Plan, period: string) => {
//   // 转换为API期望的cycle格式
//   const cycleMap = {
//     month: 'month_price',
//     quarter: 'quarter_price',
//     half_year: 'half_year_price',
//     year: 'year_price',
//     two_year: 'two_year_price',
//     three_year: 'three_year_price',
//     onetime: 'onetime_price'
//   }

//   const cycle = cycleMap[period as keyof typeof cycleMap]
//   const priceField = `${period}_price` as keyof Plan
//   const price = plan[priceField] as number

//   // 计算最终价格（考虑优惠券）
//   const finalPrice = couponApplied.value && couponDiscount.value > 0
//     ? Math.max(0, price - couponDiscount.value)
//     : price

//   try {
//     loading.value = true
//     message.loading(`正在创建订单...`)

//     // 创建订单
//     const orderData: CreateOrderRequest = {
//       plan_id: plan.id,
//       period: cycle
//     }

//     // 如果有优惠券代码，添加到订单数据中
//     if (couponCode.value.trim()) {
//       orderData.coupon_code = couponCode.value.trim()
//     }

//     const tradeNo = await apiClient.createOrder(orderData)

//     message.destroyAll()

//     // 如果最终价格为0（包括优惠券导致的0元），自动完成支付
//     if (finalPrice === 0) {
//       message.success(`订单创建成功！订单号: ${tradeNo}`)
//       message.loading('正在激活免费订单...')

//       try {
//         // 对于0元订单，尝试多种支付方式

//         // 方案1: 尝试使用余额支付 (method: 0 通常表示余额)
//         try {
//           await apiClient.checkoutOrder(tradeNo, 0)

//           message.destroyAll()
//           if (couponApplied.value && couponDiscount.value > 0) {
//             message.success('优惠券订单已激活！享受免费服务！')
//           } else {
//             message.success('免费套餐已激活！')
//           }

//           // 刷新用户信息
//           await authStore.fetchUserInfo()
//           // 跳转到仪表板页面
//           router.push('/dashboard')
//           return
//         } catch (balanceError) {
//           // 余额支付失败，尝试其他方式
//         }

//         // 方案2: 获取支付方式列表
//         const paymentMethods = await apiClient.getPaymentMethods()

//         if (paymentMethods && paymentMethods.length > 0) {
//           await apiClient.checkoutOrder(tradeNo, paymentMethods[0].id)

//           message.destroyAll()
//           if (couponApplied.value && couponDiscount.value > 0) {
//             message.success('优惠券订单已激活！享受免费服务！')
//           } else {
//             message.success('免费套餐已激活！')
//           }

//           // 刷新用户信息
//           await authStore.fetchUserInfo()
//           // 跳转到仪表板页面
//           router.push('/dashboard')
//         } else {
//           // 方案3: 提示用户手动处理
//           message.destroyAll()
//           if (couponApplied.value && couponDiscount.value > 0) {
//             message.warning('优惠券订单已创建，请到后台手动激活订单，或联系管理员配置支付方式')
//           } else {
//             message.warning('免费套餐订单已创建，请到后台手动激活订单，或联系管理员配置支付方式')
//           }
//         }
//       } catch (error: any) {
//         message.destroyAll()
//         if (couponApplied.value && couponDiscount.value > 0) {
//           message.error(`优惠券订单激活失败: ${error.response?.data?.message || error.message}`)
//         } else {
//           message.error(`免费套餐激活失败: ${error.response?.data?.message || error.message}`)
//         }
//       }
//     } else {
//       // 付费套餐，直接调用支付处理（订单已在支付方式选择后创建）
//       // 这里的逻辑已经移动到 createOrderAndPay 函数中
//     }

//   } catch (error: any) {
//     message.destroyAll()

//     if (error.response?.status === 500) {
//       message.error(error.response.data?.message || '创建订单失败')
//     } else {
//       message.error('创建订单失败，请稍后重试')
//     }
//   } finally {
//     loading.value = false
//   }
// }

// 选择支付方式
const selectPaymentMethod = async (method: any) => {
  selectedPaymentMethod.value = method
  showPaymentMethodModal.value = false

  // 对现有订单进行支付（现在所有支付都是对现有订单的）
  if (paymentTradeNo.value) {
    await processPayment(paymentTradeNo.value, method)
  } else {
    message.error('没有可支付的订单，请重试')
  }
}



// 处理支付
const processPayment = async (tradeNo: string, method: any) => {
  try {
    // 特殊处理余额支付
    if (method.id === 0) {
      message.loading('正在使用余额支付...')

      // 对于余额支付，我们需要先检查后端是否支持直接余额支付
      // 如果不支持，可能需要使用其他方式
      try {
        const paymentResult = await apiClient.checkoutOrder(tradeNo, 0)

        message.destroyAll()

        // 处理余额支付结果
        if (paymentResult.type === -1) {
          message.success('余额支付成功！')
          await authStore.fetchUserInfo()
          router.push('/dashboard')
          return
        } else if (paymentResult.type === 2) {
          // 余额部分支付，需要继续支付剩余金额
          message.success('已使用余额支付部分金额，请选择其他支付方式完成剩余支付')

          const remainingAmount = paymentResult.data || 0
          if (remainingAmount > 0) {
            message.info(`剩余需要支付：¥${(remainingAmount / 100).toFixed(2)}`)

            // 获取其他支付方式（排除余额支付）
            try {
              const methods = await apiClient.getPaymentMethods()
              if (methods && methods.length > 0) {
                paymentAmount.value = remainingAmount
                paymentMethods.value = methods
                showPaymentMethodModal.value = true
                pendingOrderData.value = {
                  plan: pendingOrderData.value?.plan || null,
                  period: pendingOrderData.value?.period || '',
                  originalPrice: pendingOrderData.value?.originalPrice || 0,
                  finalPrice: remainingAmount,
                  couponCode: pendingOrderData.value?.couponCode || ''
                }
              } else {
                message.error('没有其他支付方式可用，请联系管理员')
              }
            } catch (error) {
              message.error('获取支付方式失败，请重试')
            }
          }
          return
        } else {
          message.error('余额支付失败，请尝试其他支付方式')
          return
        }
      } catch (error: any) {
        message.destroyAll()
        message.error(`余额支付失败：${error.response?.data?.message || error.message || '未知错误'}`)
        return
      }
    }

    // 非余额支付的正常处理
    message.loading('正在跳转支付...')

    const paymentResult = await apiClient.checkoutOrder(tradeNo, method.id)

    message.destroyAll()

    // 根据支付类型处理
    if (paymentResult.type === 0) {
      // 二维码支付
      if (!paymentResult.data) {
        message.error('二维码URL为空，请重试')
        return
      }

      // 检测是否为移动端
      if (shouldUseMobileLayout()) {
        // 移动端直接跳转到支付宝
        window.location.href = paymentResult.data
        message.info('正在跳转到支付宝，请完成支付')
      } else {
        // 桌面端显示二维码模态框
        paymentQrCode.value = paymentResult.data
        paymentTradeNo.value = tradeNo

        // 获取订单详情以确定实际支付金额
        try {
          const orderDetail = await apiClient.getOrderDetail(tradeNo)
          // 使用订单的实际剩余金额（不需要除以100，formatPrice函数会处理）
          paymentAmount.value = orderDetail.total_amount
        } catch (error) {
          // 如果获取失败，保持当前值
        }

        qrCodeError.value = false
        qrCodeImageUrl.value = '' // 重置图片URL
        showPaymentModal.value = true

        // 异步生成二维码图片
        generateQrCodeUrl(paymentResult.data).then(imageUrl => {
          qrCodeImageUrl.value = imageUrl
        }).catch(() => {
          qrCodeError.value = true
        })

        message.info('请使用支付宝扫描二维码完成支付')
      }

    } else if (paymentResult.type === 1) {
      // 跳转支付
      if (!paymentResult.data) {
        message.error('跳转URL为空，请重试')
        return
      }

      window.open(paymentResult.data, '_blank')
      message.info('已打开支付页面，请完成支付')
    } else if (paymentResult.type === -1) {
      // 免费订单或余额支付成功
      if (method.id === 0) {
        message.success('余额支付成功！')
      } else {
        message.success('免费订单处理成功')
      }
      // 刷新用户信息
      await authStore.fetchUserInfo()
      // 跳转到仪表板页面
      router.push('/dashboard')
    } else if (paymentResult.type === 2) {
      // 余额部分支付，需要继续支付剩余金额
      message.success('已使用余额支付部分金额，请选择其他支付方式完成剩余支付')

      // 获取剩余需要支付的金额
      const remainingAmount = paymentResult.data || 0

      if (remainingAmount > 0) {
        message.info(`剩余需要支付：¥${(remainingAmount / 100).toFixed(2)}`)

        // 获取支付方式并直接弹出选择模态框
        try {
          const methods = await apiClient.getPaymentMethods()
          if (methods && methods.length > 0) {
            // 更新支付金额和订单信息（保持分为单位）
            paymentAmount.value = remainingAmount
            paymentTradeNo.value = tradeNo

            // 直接显示支付方式选择（不包含余额支付）
            paymentMethods.value = methods
            showPaymentMethodModal.value = true
          } else {
            message.error('没有其他支付方式可用，请联系管理员')
          }
        } catch (error) {
          message.error('获取支付方式失败，请重试')
        }
      } else {
        // 余额已完全支付
        message.success('余额支付成功！')
        await authStore.fetchUserInfo()
        router.push('/dashboard')
      }
    } else {
      // 其他情况
      if (method.id === 0) {
        // 余额支付的其他情况，可能是余额不足
        message.error('余额支付失败，可能是余额不足')
      } else {
        message.warning(`支付类型未知 (type: ${paymentResult.type})，请检查支付配置`)
      }
    }

  } catch (error: any) {
    message.destroyAll()

    const errorMessage = error.response?.data?.message || error.message || '支付失败'
    message.error(`支付失败: ${errorMessage}`)
  }
}

// 生成二维码图片URL（使用本地生成）
const generateQrCodeUrl = async (url: string) => {
  try {
    // 使用本地qrcode库生成base64格式的二维码
    const qrCodeDataUrl = await QRCode.toDataURL(url, {
      width: 300,
      margin: 2,
      color: {
        dark: '#000000',
        light: '#FFFFFF'
      },
      errorCorrectionLevel: 'M'
    })
    return qrCodeDataUrl
  } catch (error) {
    // 如果本地生成失败，回退到外部服务
    const encodedUrl = encodeURIComponent(url)
    return `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodedUrl}`
  }
}

// 处理二维码加载错误
const handleQrCodeError = () => {
  qrCodeError.value = true
  message.error('二维码生成失败，请尝试点击下方按钮直接打开支付链接')
}

// 重试生成二维码
const retryQrCode = async () => {
  qrCodeError.value = false
  qrCodeImageUrl.value = ''

  if (paymentQrCode.value) {
    try {
      const imageUrl = await generateQrCodeUrl(paymentQrCode.value)
      qrCodeImageUrl.value = imageUrl
    } catch (error) {
      qrCodeError.value = true
    }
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

// 检查支付状态
const checkPaymentStatus = async () => {
  if (!paymentTradeNo.value) return

  try {
    message.loading('正在检查支付状态...')

    const status = await apiClient.checkOrderStatus(paymentTradeNo.value)

    message.destroyAll()

    if (status === 1 || status === 3) {
      // 支付成功
      message.success('支付成功！')
      showPaymentModal.value = false

      // 刷新用户信息
      await authStore.fetchUserInfo()
      // 跳转到仪表板页面
      router.push('/dashboard')
    } else if (status === 0) {
      // 仍未支付
      message.warning('订单尚未支付，请继续扫码支付')
    } else if (status === 2) {
      // 订单已取消
      message.error('订单已取消')
      showPaymentModal.value = false
    } else {
      message.info('订单状态未知，请稍后再试')
    }

  } catch (error: any) {
    message.destroyAll()

    const errorMessage = error.response?.data?.message || error.message || '检查支付状态失败'
    message.error(`检查支付状态失败: ${errorMessage}`)
  }
}



// 格式化流量
const formatTraffic = (transferEnable: number) => {
  if (!transferEnable) return '0GB'

  // V2Board中transfer_enable通常是字节数，需要转换
  // 如果数值很大（>1000000000），说明是字节数，需要转换
  // 如果数值较小（<10000），说明可能已经是GB数值
  if (transferEnable > 1000000000) {
    // 字节数转换
    const gb = transferEnable / (1024 * 1024 * 1024)
    if (gb >= 1024) {
      return `${(gb / 1024).toFixed(1)}TB`
    }
    return `${gb.toFixed(0)}GB`
  } else {
    // 已经是GB数值
    if (transferEnable >= 1024) {
      return `${(transferEnable / 1024).toFixed(1)}TB`
    }
    return `${transferEnable}GB`
  }
}

// 格式化速度
const formatSpeed = (mbps: number) => {
  // 后台存储的已经是Mbps单位，直接显示
  return `${mbps >= 10 ? mbps.toFixed(0) : mbps.toFixed(1)} Mbps`
}

// 获取设备数量颜色等级
const getDeviceColorClass = (deviceLimit: number | null) => {
  if (!deviceLimit) return 'unlimited' // 金色 - 无限制 (最高级)
  if (deviceLimit >= 10) return 'high' // 绿色 - 10台+
  if (deviceLimit >= 5) return 'medium' // 黄色 - 5-9台
  if (deviceLimit >= 3) return 'low' // 橙色 - 3-4台
  return 'very-low' // 红色 - 1-2台
}

// 获取速度颜色等级
const getSpeedColorClass = (speedLimit: number | null) => {
  if (!speedLimit) return 'unlimited' // 金色 - 无限速 (最高级)
  if (speedLimit >= 1000) return 'high' // 绿色 - 1000Mbps+
  if (speedLimit >= 100) return 'medium' // 黄色 - 100-999Mbps
  if (speedLimit >= 10) return 'low' // 橙色 - 10-99Mbps
  return 'very-low' // 红色 - <10Mbps
}

// 获取流量颜色等级
const getTrafficColorClass = (transferEnable: number) => {
  if (transferEnable >= 1000) return 'high'
  if (transferEnable >= 500) return 'medium'
  if (transferEnable >= 100) return 'low'
  return 'very-low'
}

// 获取主要价格标签
const getMainPriceLabel = (plan: Plan) => {
  if (plan.month_price !== null) return '月付'
  if (plan.quarter_price !== null) return '季付'
  if (plan.half_year_price !== null) return '半年付'
  if (plan.year_price !== null) return '年付'
  if (plan.onetime_price !== null) return '一次性'
  return '价格'
}

// 获取主要价格值
const getMainPriceValue = (plan: Plan) => {
  if (plan.month_price !== null) {
    return plan.month_price === 0 ? '免费' : '¥' + formatPrice(plan.month_price)
  }
  if (plan.quarter_price !== null) {
    return plan.quarter_price === 0 ? '免费' : '¥' + formatPrice(plan.quarter_price)
  }
  if (plan.half_year_price !== null) {
    return plan.half_year_price === 0 ? '免费' : '¥' + formatPrice(plan.half_year_price)
  }
  if (plan.year_price !== null) {
    return plan.year_price === 0 ? '免费' : '¥' + formatPrice(plan.year_price)
  }
  if (plan.onetime_price !== null) {
    return plan.onetime_price === 0 ? '免费' : '¥' + formatPrice(plan.onetime_price)
  }
  return '请联系客服'
}

// 处理购买按钮点击
const goToPurchasePage = (plan: Plan) => {
  // 检查是否是购买其他套餐（不是当前套餐）
  const isCurrentPlan = authStore.user?.plan_id === plan.id
  const hasCurrentPlan = authStore.user?.plan_id && authStore.user?.plan_id > 0

  // 如果用户有当前套餐且购买的不是当前套餐，显示提醒
  if (hasCurrentPlan && !isCurrentPlan) {

    // 获取套餐的基础价格（不考虑优惠券，因为用户还没有输入）
    const basePrice = plan.month_price || plan.quarter_price || plan.year_price || plan.onetime_price || 0

    // 设置待购买的套餐信息
    pendingPurchase.value = {
      plan: plan,
      period: 'month', // 默认显示，用户在购买页面可以选择
      originalPrice: basePrice,
      finalPrice: basePrice, // 在提醒阶段，原价和最终价格相同
      couponCode: '',
      couponDiscount: 0
    }

    showPurchaseWarningModal.value = true
    return
  }

  // 如果是当前套餐或没有当前套餐，正常跳转到购买页面
  router.push(`/plans/purchase/${plan.id}`)
}


// 切换套餐类型
const setPlanType = (type: 'regular' | 'onetime') => {
  planType.value = type
}

// 检测是否为移动端布局
const shouldUseMobileLayout = () => {
  return window.innerWidth <= 768
}



// 取消购买提醒
const cancelPurchaseWarning = () => {
  showPurchaseWarningModal.value = false
  pendingPurchase.value = null
}

// 确认购买提醒
const confirmPurchaseWarning = () => {
  if (!pendingPurchase.value) return

  // 关闭提醒模态框
  showPurchaseWarningModal.value = false

  // 跳转到购买页面
  router.push(`/plans/purchase/${pendingPurchase.value.plan.id}`)

  // 清空待购买信息
  pendingPurchase.value = null
}

// 格式化金额
const formatMoney = (amount?: number) => {
  if (!amount) return '0.00'
  return (amount / 100).toFixed(2)
}


// 处理确认购买（内部功能，已删除）
// const handleConfirmPurchase = async () => {
//   if (!confirmModalData.value.plan || !confirmModalData.value.period) return

//   showConfirmModal.value = false

//   // 如果是免费订单，直接创建订单并激活
//   if (confirmModalData.value.finalPrice === 0) {
//     await purchasePlan(confirmModalData.value.plan, confirmModalData.value.period)
//     return
//   }

//   // 付费订单：直接创建订单，V2Board后端会自动处理余额

//   // 直接创建订单，让V2Board后端自动处理余额
//   try {
//     message.loading('正在创建订单...')

//     // 转换为API期望的cycle格式
//     const cycleMap = {
//       month: 'month_price',
//       quarter: 'quarter_price',
//       half_year: 'half_year_price',
//       year: 'year_price',
//       two_year: 'two_year_price',
//       three_year: 'three_year_price',
//       onetime: 'onetime_price'
//     }

//     const cycle = cycleMap[confirmModalData.value.period as keyof typeof cycleMap]
//     if (!cycle) {
//       message.destroyAll()
//       message.error('无效的订阅周期')
//       return
//     }

//     const createOrderRequest: CreateOrderRequest = {
//       plan_id: confirmModalData.value.plan.id,
//       period: cycle
//     }

//     // 如果有优惠券代码，添加到订单数据中
//     if (confirmModalData.value.couponCode.trim()) {
//       createOrderRequest.coupon_code = confirmModalData.value.couponCode.trim()
//     }

//     const tradeNo = await apiClient.createOrder(createOrderRequest)

//     message.destroyAll()

//     // 获取订单详情，检查V2Board自动处理的余额使用情况
//     try {
//       const orderDetail = await apiClient.getOrderDetail(tradeNo)

//       if ((orderDetail.balance_amount || 0) > 0 && orderDetail.total_amount === 0) {
//         // 余额完全支付，但需要调用支付接口完成订单
//         message.loading('正在完成余额支付...')

//         try {
//           // 调用支付接口完成0元订单
//           await apiClient.checkoutOrder(tradeNo, 0)

//           message.destroyAll()
//           message.success(`余额支付成功！已使用余额 ¥${((orderDetail.balance_amount || 0) / 100).toFixed(2)}`)
//           await authStore.fetchUserInfo()
//           router.push('/dashboard')
//           return
//         } catch (error) {
//           message.destroyAll()
//           message.error('余额支付失败，请重试')
//           return
//         }
//       } else if ((orderDetail.balance_amount || 0) > 0 && orderDetail.total_amount > 0) {
//         // 使用了部分余额，还需要支付剩余金额
//         message.success(`已使用余额支付 ¥${((orderDetail.balance_amount || 0) / 100).toFixed(2)}，剩余需要支付：¥${(orderDetail.total_amount / 100).toFixed(2)}`)

//         // 获取支付方式并直接弹出选择模态框，使用同一个订单继续支付
//         try {
//           const methods = await apiClient.getPaymentMethods()
//           if (methods && methods.length > 0) {
//             // 设置支付信息，使用同一个订单号（保持分为单位）
//             paymentAmount.value = orderDetail.total_amount
//             paymentTradeNo.value = tradeNo
//             currentOrderTradeNo.value = tradeNo

//             // 显示支付方式选择，支付剩余金额
//             paymentMethods.value = methods
//             showPaymentMethodModal.value = true
//             return
//           } else {
//             message.error('没有可用的支付方式，请联系管理员')
//             return
//           }
//         } catch (error) {
//           message.error('获取支付方式失败，请重试')
//           return
//         }
//       } else {
//         // 没有使用余额，需要正常支付
//         message.success(`订单创建成功！订单号: ${tradeNo}`)

//         // 获取支付方式并显示选择
//         try {
//           const methods = await apiClient.getPaymentMethods()
//           if (methods && methods.length > 0) {
//             paymentAmount.value = orderDetail.total_amount
//             paymentTradeNo.value = tradeNo
//             currentOrderTradeNo.value = tradeNo

//             paymentMethods.value = methods
//             showPaymentMethodModal.value = true
//             return
//           } else {
//             message.error('没有可用的支付方式，请联系管理员')
//             return
//           }
//         } catch (error) {
//           message.error('获取支付方式失败，请重试')
//           return
//         }
//       }
//     } catch (error) {
//       message.error('获取订单详情失败，请重试')
//       return
//     }

//   } catch (error: any) {
//     message.destroyAll()
//     message.error(`创建订单失败: ${error.response?.data?.message || error.message}`)
//   }
// }


// 优惠券相关功能（已删除）
// const applyCoupon = async () => {
//   if (!couponCode.value.trim()) return

//   applyingCoupon.value = true
//   try {
//     // 调用API验证优惠券
//     const planId = selectedPlan.value?.id
//     const couponData = await apiClient.checkCoupon(couponCode.value.trim(), planId)

//     // 保存优惠券信息
//     couponInfo.value = couponData
//     couponApplied.value = true

//     // 计算折扣金额
//     if (selectedPeriod.value) {
//       const originalPrice = getSelectedPrice()
//       if (couponData.type === 1) {
//         // 固定金额折扣
//         couponDiscount.value = couponData.value
//       } else if (couponData.type === 2) {
//         // 百分比折扣
//         couponDiscount.value = Math.floor(originalPrice * couponData.value / 100)
//       }
//     }

//     message.success(`优惠券"${couponData.name}"验证成功！`)
//   } catch (error: any) {
//     couponApplied.value = false
//     couponInfo.value = null
//     couponDiscount.value = 0

//     // 显示具体的错误信息
//     const errorMsg = error.response?.data?.message || error.message || '优惠券验证失败'
//     message.error(errorMsg)
//   } finally {
//     applyingCoupon.value = false
//   }
// }

// 获取选中的价格
// const getSelectedPrice = () => {
//   if (!selectedPlan.value || !selectedPeriod.value) return 0

//   switch (selectedPeriod.value) {
//     case 'month':
//       return selectedPlan.value.month_price || 0
//     case 'quarter':
//       return selectedPlan.value.quarter_price || 0
//     case 'half_year':
//       return selectedPlan.value.half_year_price || 0
//     case 'year':
//       return selectedPlan.value.year_price || 0
//     case 'two_year':
//       return selectedPlan.value.two_year_price || 0
//     case 'three_year':
//       return selectedPlan.value.three_year_price || 0
//     case 'onetime':
//       return selectedPlan.value.onetime_price || 0
//     default:
//       return 0
//   }
// }

// 计算最终价格（应用优惠券后）
// const calculateFinalPrice = (originalPrice: number) => {
//   if (couponApplied.value && couponDiscount.value > 0) {
//     const finalPrice = Math.max(0, originalPrice - couponDiscount.value)
//     return finalPrice
//   }
//   return originalPrice
// }
</script>

<style scoped>
/* 防止布局偏移 */
* {
  box-sizing: border-box;
}
.plans-container {
  min-height: 100vh;
  background-color: #f5f5f5;
  position: relative;
  overflow-x: hidden;
}

.content {
  padding: 20px;
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
  min-height: 100vh;
}

.content-wrapper {
  max-width: 100%;
  margin: 0 auto;
  width: 100%;
  padding: 0;
}





/* 购买提醒模态框样式 */
.purchase-warning-content {
  padding: 0;
}

.warning-text {
  line-height: 1.7;
  font-size: 15px;
}

.warning-text p {
  margin: 0 0 16px 0;
  color: #2c3e50;
}

.warning-text p:last-child {
  margin-bottom: 0;
}

.warning-text strong {
  color: #e74c3c;
  font-weight: 600;
}

.warning-list {
  margin: 16px 0;
  padding-left: 0;
  list-style: none;
}

.warning-list li {
  position: relative;
  margin-bottom: 10px;
  padding-left: 24px;
  color: #34495e;
  font-size: 14px;
  line-height: 1.5;
}

.warning-list li::before {
  content: '⚠️';
  position: absolute;
  left: 0;
  top: 0;
  font-size: 14px;
}

.warning-tip {
  font-size: 13px;
  color: #7f8c8d;
  font-style: italic;
  background: #f8f9fa;
  padding: 12px;
  border-radius: 8px;
  border-left: 4px solid #f39c12;
  margin-top: 16px;
}

/* 套餐对比样式 */
.plan-comparison {
  margin-bottom: 20px;
  padding: 20px;
  background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
  border-radius: 16px;
  border: 1px solid #dee2e6;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
}

.plan-comparison h4 {
  margin: 0 0 16px 0;
  font-size: 16px;
  font-weight: 700;
  color: #2c3e50;
  display: flex;
  align-items: center;
  gap: 8px;
}

.plan-comparison h4::before {
  content: '';
  display: inline-block;
  width: 20px;
  height: 20px;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 20' fill='%232c3e50'%3E%3Cpath fill-rule='evenodd' d='M10 2a1 1 0 011 1v1.323l3.954 1.582 1.599-.8a1 1 0 01.894 1.79l-1.233.616 1.738 5.42a1 1 0 01-.285 1.05A3.989 3.989 0 0115 14a3.989 3.989 0 01-2.667-1.019 1 1 0 01-.285-1.05l1.715-5.349L11 7.618V16a1 1 0 11-2 0V7.618L6.237 6.582l1.715 5.349a1 1 0 01-.285 1.05A3.989 3.989 0 015 14a3.989 3.989 0 01-2.667-1.019 1 1 0 01-.285-1.05l1.738-5.42-1.233-.617a1 1 0 01.894-1.788l1.599.799L9 4.323V3a1 1 0 011-1zm-5 8.274l-.818 2.552c.25.112.526.174.818.174.292 0 .569-.062.818-.174L5 10.274zm10 0l-.818 2.552c.25.112.526.174.818.174.292 0 .569-.062.818-.174L15 10.274z' clip-rule='evenodd'/%3E%3C/svg%3E");
  background-size: contain;
  background-repeat: no-repeat;
}

.comparison-container {
  display: flex;
  align-items: center;
  gap: 16px;
}

.plan-column {
  flex: 1;
  background: white;
  border-radius: 12px;
  padding: 16px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  border: 2px solid transparent;
  transition: all 0.3s ease;
}

.plan-column.current {
  border-color: #28a745;
  background: linear-gradient(135deg, #f8fff8 0%, #e8f5e8 100%);
}

.plan-column.new {
  border-color: #007AFF;
  background: linear-gradient(135deg, #f0f8ff 0%, #e6f3ff 100%);
}

.column-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.column-title {
  font-size: 14px;
  font-weight: 600;
  color: #495057;
}

.status-badge {
  font-size: 11px;
  padding: 4px 8px;
  border-radius: 12px;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 4px;
}

.status-icon {
  width: 14px;
  height: 14px;
  flex-shrink: 0;
}

.status-badge.current {
  background: rgba(40, 167, 69, 0.1);
  color: #28a745;
}

.status-badge.new {
  background: rgba(0, 122, 255, 0.1);
  color: #007AFF;
}

.plan-info .plan-name {
  font-size: 16px;
  font-weight: 700;
  margin-bottom: 12px;
  color: #2c3e50;
}

.plan-specs {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.spec-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 6px 0;
  border-bottom: 1px solid rgba(0, 0, 0, 0.05);
  font-size: 14px;
}

.spec-item:last-child {
  border-bottom: none;
}

.spec-label {
  color: #6c757d;
  font-weight: 500;
}

.spec-value {
  font-weight: 600;
  color: #2c3e50;
}

.spec-value.price {
  color: #e74c3c;
  font-weight: 700;
  font-size: 15px;
}

.arrow-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  flex-shrink: 0;
}

.arrow-icon {
  width: 24px;
  height: 24px;
  color: #6c757d;
}

.arrow-icon.mobile {
  width: 20px;
  height: 20px;
}

.arrow-text {
  font-size: 12px;
  color: #6c757d;
  font-weight: 500;
}

/* 移动端对比样式 */
.plan-comparison.mobile {
  padding: 16px;
}

.comparison-container.mobile {
  flex-direction: column;
  gap: 12px;
}

.comparison-container.mobile .plan-column {
  width: 100%;
}

.comparison-container.mobile .plan-specs {
  flex-direction: row;
  flex-wrap: wrap;
  gap: 8px;
}

.comparison-container.mobile .spec-item {
  background: rgba(0, 0, 0, 0.03);
  padding: 6px 10px;
  border-radius: 8px;
  border-bottom: none;
  font-size: 13px;
  flex: none;
}

.comparison-container.mobile .spec-item.price {
  background: rgba(231, 76, 60, 0.1);
  color: #e74c3c;
  font-weight: 700;
}



.purchase-summary {
  margin-top: 24px;
  padding: 20px;
  background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
  border-radius: 12px;
  border: 1px solid #dee2e6;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.purchase-summary h4 {
  margin: 0 0 16px 0;
  font-size: 16px;
  font-weight: 700;
  color: #2c3e50;
  display: flex;
  align-items: center;
  gap: 8px;
}

.purchase-summary h4::before {
  content: '📋';
  font-size: 16px;
}

.summary-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
  padding: 8px 0;
  font-size: 14px;
  border-bottom: 1px solid rgba(0, 0, 0, 0.05);
}

.summary-item:last-child {
  margin-bottom: 0;
  border-bottom: none;
}

.summary-item .label {
  color: #6c757d;
  font-weight: 500;
}

.summary-item .value {
  font-weight: 600;
  color: #2c3e50;
}

.summary-item .price {
  color: #e74c3c;
  font-weight: 700;
  font-size: 16px;
}

.summary-item .original-price {
  color: #dc3545;
  text-decoration: line-through;
}

.summary-item .final-price {
  color: #27ae60;
  font-weight: 700;
  font-size: 16px;
}

/* 移动端购买提醒样式 */
.mobile-warning-content {
  padding: 0 0 20px 0;
}

.mobile-warning-content .purchase-summary {
  margin: 20px 0;
  padding: 16px;
}

.mobile-warning-content .mobile-actions {
  display: flex;
  gap: 24px !important;
  margin-top: 24px;
  justify-content: center;
  align-items: center;
}

.mobile-btn {
  flex: 1;
  padding: 14px 20px;
  border: none;
  border-radius: 12px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.mobile-btn.secondary {
  background: #f8f9fa;
  color: #6c757d;
  border: 1px solid #dee2e6;
}

.mobile-btn.secondary:hover {
  background: #e9ecef;
  color: #495057;
}

.mobile-btn.primary {
  background: #007AFF;
  color: white;
  box-shadow: 0 2px 8px rgba(0, 122, 255, 0.3);
}

.mobile-btn.primary:hover {
  background: #0056CC;
  box-shadow: 0 4px 12px rgba(0, 122, 255, 0.4);
}

.plans-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 380px));
  gap: 30px;
  width: 100%;
  margin: 0;
  padding: 0;
  justify-content: center;
}

/* 响应式布局 */
@media (max-width: 768px) {
  .plans-grid {
    grid-template-columns: repeat(auto-fill, minmax(280px, 320px));
    gap: 20px;
    justify-content: center;
  }

  .content {
    padding: 20px;
  }
}

@media (min-width: 769px) and (max-width: 1024px) {
  .plans-grid {
    grid-template-columns: repeat(auto-fill, minmax(300px, 350px));
    gap: 25px;
    justify-content: center;
  }
}

@media (min-width: 1025px) and (max-width: 1400px) {
  .plans-grid {
    grid-template-columns: repeat(auto-fill, minmax(320px, 380px));
    gap: 30px;
    justify-content: center;
  }
}

@media (min-width: 1401px) {
  .plans-grid {
    grid-template-columns: repeat(auto-fill, minmax(320px, 380px));
    gap: 35px;
    justify-content: center;
  }
}

.plan-card-wrapper {
  position: relative;
}

.plan-card {
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(30px);
  border-radius: 24px;
  border: 0.5px solid rgba(255, 255, 255, 0.4);
  padding: 0;
  transition: all 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94);
  position: relative;
  box-shadow:
    0 4px 20px rgba(0, 0, 0, 0.08),
    0 1px 3px rgba(0, 0, 0, 0.05),
    inset 0 1px 0 rgba(255, 255, 255, 0.6);
  overflow: hidden;
  min-height: 420px;
  display: flex;
  flex-direction: column;
}

.plan-card:hover {
  transform: translateY(-4px);
  box-shadow:
    0 8px 40px rgba(0, 0, 0, 0.12),
    0 2px 8px rgba(0, 0, 0, 0.08),
    inset 0 1px 0 rgba(255, 255, 255, 0.8);
  background: rgba(255, 255, 255, 0.98);
}

.plan-card.current-plan {
  background: rgba(255, 255, 255, 0.95);
  border-color: rgba(52, 199, 89, 0.3);
  box-shadow:
    0 4px 20px rgba(52, 199, 89, 0.15),
    0 1px 3px rgba(52, 199, 89, 0.1),
    inset 0 1px 0 rgba(255, 255, 255, 0.6);
  position: relative;
}

.plan-card.current-plan::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(135deg, rgba(52, 199, 89, 0.06) 0%, rgba(52, 199, 89, 0.02) 100%);
  border-radius: 24px;
  pointer-events: none;
  z-index: 0;
}

.plan-card.current-plan > *:not(.current-plan-corner) {
  position: relative;
  z-index: 1;
}

/* 当前套餐角标设计 */
.current-plan-corner {
  position: absolute;
  top: 0;
  right: 0;
  width: 40px;
  height: 40px;
  background: #34C759;
  z-index: 100;
  clip-path: polygon(100% 0%, 0% 0%, 100% 100%);
  box-shadow: 0 2px 8px rgba(52, 199, 89, 0.4);
}

.corner-triangle {
  display: none;
}

.corner-icon {
  position: absolute;
  top: 6px;
  right: 6px;
  width: 12px;
  height: 12px;
  color: white;
  z-index: 101;
}

.corner-icon svg {
  width: 100%;
  height: 100%;
}

/* 套餐头部区域 */
.plan-header {
  padding: 24px 24px 20px;
  border-bottom: 0.5px solid rgba(0, 0, 0, 0.05);
}

.plan-header.has-badge {
  padding-top: 32px; /* 为角标留出空间 */
  padding-right: 32px; /* 避免内容与角标重叠 */
}

.plan-title-section {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.plan-name {
  font-size: 22px;
  font-weight: 700;
  color: #1D1D1F;
  margin: 0;
  letter-spacing: -0.02em;
  line-height: 1.2;
}

.plan-traffic-badge {
  padding: 6px 12px;
  background: rgba(0, 122, 255, 0.1);
  border: 0.5px solid rgba(0, 122, 255, 0.2);
  border-radius: 8px;
  color: #007AFF;
  font-size: 13px;
  font-weight: 600;
  white-space: nowrap;
}

/* 价格展示区域 */
.plan-pricing {
  padding: 20px 24px;
  text-align: center;
}

.price-main {
  display: flex;
  align-items: baseline;
  justify-content: center;
  gap: 8px;
}

.price-value {
  font-size: 32px;
  font-weight: 700;
  color: #1D1D1F;
  letter-spacing: -0.02em;
  line-height: 1;
}

.price-period {
  font-size: 16px;
  font-weight: 500;
  color: #8E8E93;
  margin-left: 4px;
}

/* 特性展示区域 */
.plan-features {
  padding: 0 24px 20px;
}

.feature-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

.feature-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px;
  background: rgba(0, 0, 0, 0.02);
  border-radius: 16px;
  border: 0.5px solid rgba(0, 0, 0, 0.04);
  transition: all 0.2s ease;
}

.feature-item:hover {
  background: rgba(0, 0, 0, 0.04);
  transform: translateY(-1px);
}

.feature-icon-wrapper {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.device-icon {
  background: linear-gradient(135deg, #007AFF 0%, #5AC8FA 100%);
}

.speed-icon {
  background: linear-gradient(135deg, #FF9500 0%, #FFCC02 100%);
}

.feature-icon {
  width: 18px;
  height: 18px;
  color: white;
}

.feature-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
  flex: 1;
  min-width: 0;
  align-items: center;
  text-align: center;
}

.feature-label {
  font-size: 13px;
  font-weight: 600;
  color: #1D1D1F;
  line-height: 1.2;
  margin-bottom: 2px;
}

.feature-value {
  font-size: 15px;
  font-weight: 700;
  line-height: 1.2;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* 设备数量颜色等级 */
.device-very-low { color: #FF3B30; }  /* 红色 - 1-2台 */
.device-low { color: #FF9500; }       /* 橙色 - 3-4台 */
.device-medium { color: #FFCC02; }    /* 黄色 - 5-9台 */
.device-high { color: #34C759; }      /* 绿色 - 10台+ */
.device-unlimited {
  background: linear-gradient(135deg, #FFD700 0%, #FFA500 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  font-weight: 800;
} /* 金色渐变 - 无限制 */

/* 网络速度颜色等级 */
.speed-very-low { color: #FF3B30; }   /* 红色 - <10Mbps */
.speed-low { color: #FF9500; }        /* 橙色 - 10-99Mbps */
.speed-medium { color: #FFCC02; }     /* 黄色 - 100-999Mbps */
.speed-high { color: #34C759; }       /* 绿色 - 1000Mbps+ */
.speed-unlimited {
  background: linear-gradient(135deg, #FFD700 0%, #FFA500 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  font-weight: 800;
} /* 金色渐变 - 无限速 */

/* 流量颜色等级 */
.traffic-very-low {
  background: linear-gradient(135deg, #FF3B30 0%, #FF6B6B 100%);
  color: white;
}
.traffic-low {
  background: linear-gradient(135deg, #FF9500 0%, #FFAD33 100%);
  color: white;
}
.traffic-medium {
  background: linear-gradient(135deg, #FFCC02 0%, #FFD700 100%);
  color: #1D1D1F;
}
.traffic-high {
  background: linear-gradient(135deg, #34C759 0%, #30D158 100%);
  color: white;
}

.indicator-dot {
  width: 8px;
  height: 8px;
  background: #34c759;
  border-radius: 50%;
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0% { opacity: 1; }
  50% { opacity: 0.5; }
  100% { opacity: 1; }
}

.indicator-text {
  font-size: 13px;
  color: #34c759;
  font-weight: 600;
}





/* 套餐介绍区域 */
.plan-description {
  margin: 0 24px 20px;
  padding: 16px;
  background: rgba(0, 0, 0, 0.02);
  border-radius: 12px;
  border: 0.5px solid rgba(0, 0, 0, 0.04);
}

.description-content {
  font-size: 14px;
  line-height: 1.5;
  color: #666;
  text-align: left;
}

.description-content p {
  margin: 0 0 10px 0;
}

.description-content p:last-child {
  margin-bottom: 0;
}

.description-content ul, .description-content ol {
  margin: 10px 0;
  padding-left: 18px;
}

.description-content li {
  margin: 6px 0;
}

.description-content strong {
  color: #1D1D1F;
  font-weight: 600;
}

.description-content em {
  color: #007AFF;
  font-style: normal;
  font-weight: 500;
}

/* 购买按钮区域 */
.plan-action {
  margin-top: auto;
  padding: 0 24px 24px;
}

.subscribe-button {
  width: 100%;
  padding: 16px 24px;
  background: linear-gradient(135deg, #007AFF 0%, #5AC8FA 100%);
  border: none;
  border-radius: 14px;
  color: white;
  font-size: 17px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94);
  box-shadow:
    0 4px 16px rgba(0, 122, 255, 0.25),
    0 1px 3px rgba(0, 122, 255, 0.15),
    inset 0 1px 0 rgba(255, 255, 255, 0.2);
  position: relative;
  overflow: hidden;
}

.subscribe-button::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(135deg, rgba(255, 255, 255, 0.1) 0%, rgba(255, 255, 255, 0.05) 100%);
  opacity: 0;
  transition: opacity 0.3s ease;
}

.subscribe-button:hover::before {
  opacity: 1;
}

.subscribe-button:hover {
  transform: translateY(-2px);
  box-shadow:
    0 8px 24px rgba(0, 122, 255, 0.35),
    0 2px 6px rgba(0, 122, 255, 0.2),
    inset 0 1px 0 rgba(255, 255, 255, 0.3);
}

.subscribe-button:active {
  transform: translateY(-1px);
  box-shadow:
    0 4px 16px rgba(0, 122, 255, 0.25),
    0 1px 3px rgba(0, 122, 255, 0.15);
}

.subscribe-button.current-plan-button {
  background: linear-gradient(135deg, #34C759 0%, #30D158 100%);
  box-shadow:
    0 4px 16px rgba(52, 199, 89, 0.25),
    0 1px 3px rgba(52, 199, 89, 0.15),
    inset 0 1px 0 rgba(255, 255, 255, 0.2);
}

.subscribe-button.current-plan-button:hover {
  box-shadow:
    0 8px 24px rgba(52, 199, 89, 0.35),
    0 2px 6px rgba(52, 199, 89, 0.2),
    inset 0 1px 0 rgba(255, 255, 255, 0.3);
}

/* 当前套餐不可续费时的样式 */
.subscribe-button.current-plan-button:disabled {
  background: linear-gradient(135deg, #8E8E93 0%, #AEAEB2 100%);
  box-shadow:
    0 2px 8px rgba(142, 142, 147, 0.15),
    0 1px 3px rgba(142, 142, 147, 0.1);
  cursor: not-allowed;
}

.subscribe-button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
  transform: none !important;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1) !important;
}

/* iOS风格模态框样式 */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.4);
  z-index: 1000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.purchase-modal-ios {
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(20px);
  border-radius: 20px;
  border: 1px solid rgba(255, 255, 255, 0.2);
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
  max-width: 500px;
  width: 100%;
  max-height: 80vh;
  overflow-y: auto;
  position: relative;
}

.modal-header {
  padding: 20px 20px 16px;
  display: flex;
  align-items: flex-start;
  gap: 16px;
  border-bottom: 1px solid rgba(142, 142, 147, 0.2);
}

.modal-close-btn {
  width: 32px;
  height: 32px;
  background: rgba(142, 142, 147, 0.1);
  border: 1px solid rgba(142, 142, 147, 0.2);
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s ease;
  color: #8e8e93;
  flex-shrink: 0;
}

.modal-close-btn:hover {
  background: rgba(142, 142, 147, 0.15);
  border-color: rgba(142, 142, 147, 0.3);
}

.modal-title {
  flex: 1;
}

.modal-title h3 {
  margin: 0 0 4px 0;
  font-size: 20px;
  font-weight: 700;
  color: #1d1d1f;
}

.modal-title p {
  margin: 0;
  font-size: 14px;
  color: #8e8e93;
  font-weight: 500;
}

.plan-info-card {
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 16px;
  border-bottom: 1px solid rgba(142, 142, 147, 0.2);
}

.plan-icon-large {
  width: 60px;
  height: 60px;
  background: linear-gradient(135deg, #007AFF 0%, #5856D6 100%);
  border-radius: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 24px;
  font-weight: 700;
  box-shadow: 0 4px 16px rgba(0, 122, 255, 0.3);
  flex-shrink: 0;
}

.plan-details h4 {
  margin: 0 0 8px 0;
  font-size: 18px;
  font-weight: 700;
  color: #1d1d1f;
}

.plan-specs {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.spec-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 14px;
}

.spec-label {
  color: #8e8e93;
  font-weight: 500;
}

.spec-value {
  color: #1d1d1f;
  font-weight: 600;
}

/* 优惠券部分 */
.coupon-section {
  padding: 20px;
  border-bottom: 1px solid rgba(142, 142, 147, 0.2);
}

.coupon-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
  font-size: 16px;
  font-weight: 600;
  color: #1d1d1f;
}

.coupon-input-group {
  display: flex;
  gap: 8px;
  margin-bottom: 12px;
}

.coupon-input {
  flex: 1;
  padding: 12px 16px;
  border: 1px solid rgba(142, 142, 147, 0.3);
  border-radius: 12px;
  font-size: 14px;
  background: rgba(255, 255, 255, 0.8);
  transition: all 0.2s ease;
}

.coupon-input:focus {
  outline: none;
  border-color: #007AFF;
  background: white;
}

.coupon-input:disabled {
  background: rgba(142, 142, 147, 0.1);
  color: #8e8e93;
}

.coupon-apply-btn {
  padding: 12px 20px;
  background: #007AFF;
  border: none;
  border-radius: 12px;
  color: white;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
  white-space: nowrap;
}

.coupon-apply-btn:hover:not(:disabled) {
  background: #0056CC;
}

.coupon-apply-btn:disabled {
  background: rgba(142, 142, 147, 0.3);
  cursor: not-allowed;
}

.coupon-success {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  background: rgba(52, 199, 89, 0.1);
  border: 1px solid rgba(52, 199, 89, 0.2);
  border-radius: 8px;
  color: #34C759;
  font-size: 13px;
  font-weight: 500;
}

/* 购买选项 */
.purchase-options-ios {
  padding: 20px;
  border-bottom: 1px solid rgba(142, 142, 147, 0.2);
}

.purchase-options-ios h4 {
  margin: 0 0 16px 0;
  font-size: 16px;
  font-weight: 600;
  color: #1d1d1f;
}

.selection-hint {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 16px;
  background: rgba(255, 149, 0, 0.1);
  border: 1px solid rgba(255, 149, 0, 0.2);
  border-radius: 8px;
  color: #FF9500;
  font-size: 14px;
  font-weight: 500;
  margin-bottom: 16px;
}

.options-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.option-item {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px;
  border: 2px solid rgba(142, 142, 147, 0.2);
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.2s ease;
  position: relative;
}

.option-item:hover {
  border-color: rgba(0, 122, 255, 0.3);
  background: rgba(0, 122, 255, 0.05);
}

.option-item.selected {
  border-color: #007AFF;
  background: rgba(0, 122, 255, 0.1);
}

.option-item.recommended {
  border-color: #34C759;
  background: rgba(52, 199, 89, 0.05);
}

.option-item.recommended.selected {
  border-color: #34C759;
  background: rgba(52, 199, 89, 0.1);
}

.recommended-badge {
  position: absolute;
  top: -8px;
  left: 16px;
  background: #34C759;
  color: white;
  font-size: 10px;
  font-weight: 600;
  padding: 4px 8px;
  border-radius: 6px;
}

.option-info {
  flex: 1;
}

.option-period {
  font-size: 16px;
  font-weight: 600;
  color: #1d1d1f;
  margin-bottom: 2px;
}

.option-desc {
  font-size: 13px;
  color: #8e8e93;
  font-weight: 500;
}

.option-pricing {
  text-align: right;
}

.original-price {
  font-size: 12px;
  color: #8e8e93;
  text-decoration: line-through;
  margin-bottom: 2px;
}

.final-price {
  font-size: 16px;
  font-weight: 700;
  color: #1d1d1f;
}

.option-radio {
  width: 20px;
  height: 20px;
  border: 2px solid rgba(142, 142, 147, 0.3);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
}

.option-item.selected .option-radio {
  border-color: #007AFF;
}

.option-item.recommended.selected .option-radio {
  border-color: #34C759;
}

.radio-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: transparent;
  transition: all 0.2s ease;
}

.radio-dot.active {
  background: #007AFF;
}

.option-item.recommended .radio-dot.active {
  background: #34C759;
}

/* 价格汇总 */
.price-summary {
  padding: 20px;
  border-bottom: 1px solid rgba(142, 142, 147, 0.2);
}

.summary-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
  font-size: 14px;
}

.summary-row:last-child {
  margin-bottom: 0;
}

.summary-row.discount {
  color: #FF3B30;
}

.summary-row.total {
  font-size: 16px;
  font-weight: 700;
  color: #1d1d1f;
  margin-top: 8px;
}

.summary-divider {
  height: 1px;
  background: rgba(142, 142, 147, 0.2);
  margin: 12px 0;
}

.coupon-note {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  background: rgba(0, 122, 255, 0.1);
  border: 1px solid rgba(0, 122, 255, 0.2);
  border-radius: 8px;
  color: #007AFF;
  font-size: 12px;
  font-weight: 500;
  margin-top: 12px;
}

.summary-row.total.free {
  color: #34C759;
  font-weight: 700;
}

.free-notice {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  background: rgba(52, 199, 89, 0.1);
  border: 1px solid rgba(52, 199, 89, 0.2);
  border-radius: 8px;
  color: #34C759;
  font-size: 12px;
  font-weight: 500;
  margin-top: 12px;
}



/* 操作按钮 */
.modal-actions {
  padding: 20px;
  display: flex;
  gap: 24px !important;
  justify-content: center;
  align-items: center;
}

.cancel-btn {
  flex: 1;
  padding: 14px 20px;
  background: rgba(142, 142, 147, 0.1);
  border: 1px solid rgba(142, 142, 147, 0.2);
  border-radius: 12px;
  color: #8e8e93;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
}

.cancel-btn:hover {
  background: rgba(142, 142, 147, 0.15);
  border-color: rgba(142, 142, 147, 0.3);
}

.confirm-btn {
  flex: 2;
  padding: 14px 20px;
  background: #007AFF;
  border: none;
  border-radius: 12px;
  color: white;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
  box-shadow: 0 4px 12px rgba(0, 122, 255, 0.3);
}

.confirm-btn:hover:not(:disabled) {
  background: #0056CC;
  transform: translateY(-1px);
  box-shadow: 0 6px 16px rgba(0, 122, 255, 0.4);
}

.confirm-btn:disabled {
  background: rgba(142, 142, 147, 0.3);
  cursor: not-allowed;
  transform: none;
  box-shadow: none;
}

.confirm-btn.loading {
  background: rgba(0, 122, 255, 0.7);
  cursor: not-allowed;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .modal-overlay {
    padding: 10px;
  }

  .purchase-modal-ios {
    max-height: 90vh;
  }

  .plan-info-card {
    flex-direction: column;
    text-align: center;
  }

  .plan-specs {
    width: 100%;
  }

  .spec-item {
    justify-content: center;
    gap: 8px;
  }

  .option-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }

  .option-pricing {
    text-align: left;
    width: 100%;
  }

  .option-radio {
    position: absolute;
    top: 16px;
    right: 16px;
  }

  /* 移动端套餐卡片特性信息优化 */
  .feature-info {
    flex-direction: column !important;
    gap: 4px !important;
    align-items: center !important;
    text-align: center !important;
  }

  .feature-label {
    font-size: 11px !important;
    margin-bottom: 0 !important;
    color: #8E8E93 !important;
    font-weight: 500 !important;
  }

  .feature-value {
    font-size: 13px !important;
    font-weight: 600 !important;
    white-space: normal !important;
    word-break: break-word !important;
    overflow: visible !important;
    text-overflow: unset !important;
  }

  /* 移动端特性项目容器优化 */
  .feature-item {
    padding: 12px !important;
    min-height: 60px !important;
    align-items: flex-start !important;
  }

  .feature-icon-wrapper {
    width: 32px !important;
    height: 32px !important;
    margin-top: 2px !important;
  }

  .feature-icon {
    width: 16px !important;
    height: 16px !important;
  }
}

.modal-plan-info {
  margin-bottom: 24px;
}

.purchase-options h4 {
  margin: 0 0 16px 0;
  font-size: 16px;
  font-weight: 600;
  color: #1f2937;
}

.options-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 12px;
  margin-bottom: 24px;
}

.purchase-option {
  padding: 16px;
  border: 2px solid #e5e7eb;
  border-radius: 8px;
  text-align: center;
  cursor: pointer;
  transition: all 0.2s ease;
}

.purchase-option:hover {
  border-color: #3b82f6;
  background-color: #f8fafc;
}

.purchase-option.selected {
  border-color: #3b82f6;
  background-color: #eff6ff;
}

.purchase-option.onetime-option {
  border-color: #f59e0b;
}

.purchase-option.onetime-option:hover,
.purchase-option.onetime-option.selected {
  border-color: #d97706;
  background-color: #fffbeb;
}

.option-period {
  font-size: 14px;
  font-weight: 600;
  color: #374151;
  margin-bottom: 4px;
}

.option-price {
  font-size: 18px;
  font-weight: 700;
  color: #1f2937;
  margin-bottom: 4px;
}

.option-desc {
  font-size: 12px;
  color: #6b7280;
}

.modal-plan-description {
  margin-top: 24px;
}

.plan-content-html {
  font-size: 14px;
  line-height: 1.6;
  color: #6b7280;
}

.plan-content-html ul,
.plan-content-html ol {
  margin: 8px 0;
  padding-left: 20px;
}

.plan-content-html li {
  margin: 4px 0;
}

.loading-state,
.empty-state {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 400px;
}

/* 支付方式列表样式 */
.payment-methods-list {
  padding: 20px;
}

.payment-method-item {
  display: flex;
  align-items: center;
  padding: 16px;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.3s ease;
  border: 1px solid rgba(142, 142, 147, 0.2);
  margin-bottom: 12px;
}

.payment-method-item:hover {
  background: rgba(0, 122, 255, 0.1);
  border-color: rgba(0, 122, 255, 0.3);
  transform: translateY(-1px);
}

.method-icon {
  flex-shrink: 0;
  margin-right: 16px;
  width: 40px;
  height: 40px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(142, 142, 147, 0.1);
}

.method-info {
  flex: 1;
}

.method-name {
  font-size: 16px;
  font-weight: 600;
  color: #1d1d1f;
  margin-bottom: 4px;
}

.method-desc {
  font-size: 14px;
  color: #8e8e93;
}

.method-arrow {
  flex-shrink: 0;
  color: #8e8e93;
}

/* 支付信息样式 */
.payment-info {
  padding: 20px;
  border-bottom: 1px solid rgba(142, 142, 147, 0.2);
}

.payment-amount {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.amount-label {
  color: #666;
  font-size: 14px;
}

.amount-value {
  color: #ff6b6b;
  font-size: 24px;
  font-weight: 700;
}

.payment-order {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.order-label {
  color: #666;
  font-size: 14px;
}

.order-value {
  color: #333;
  font-size: 14px;
  font-family: monospace;
}

/* 二维码样式 */
.qrcode-container {
  padding: 30px;
  text-align: center;
}

.qrcode-wrapper {
  display: inline-block;
  padding: 20px;
  background: white;
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  margin-bottom: 20px;
}

.qrcode-image {
  width: 200px;
  height: 200px;
  display: block;
}

.qrcode-error {
  width: 200px;
  height: 200px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f5f5f5;
  color: #999;
  border-radius: 8px;
}

.qrcode-loading {
  width: 200px;
  height: 200px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg,
    rgba(102, 201, 179, 0.1) 0%,
    rgba(240, 253, 250, 0.8) 100%);
  color: #66c9b3;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
}

.qrcode-tip {
  color: #666;
  font-size: 14px;
  margin: 0;
}

/* 二维码备用方案样式 */
.qrcode-fallback {
  margin-top: 20px;
  text-align: center;
}

.fallback-text {
  font-size: 12px;
  color: #999;
  margin: 0 0 10px 0;
}

.payment-url-btn {
  padding: 8px 16px;
  background: #1890ff;
  color: white;
  border: none;
  border-radius: 6px;
  font-size: 14px;
  cursor: pointer;
  transition: background-color 0.2s ease;
}

.payment-url-btn:hover {
  background: #40a9ff;
}

.retry-btn {
  display: block;
  margin: 10px auto 0;
  padding: 6px 12px;
  background: #52c41a;
  color: white;
  border: none;
  border-radius: 4px;
  font-size: 12px;
  cursor: pointer;
  transition: background-color 0.2s ease;
}

.retry-btn:hover {
  background: #73d13d;
}

/* 支付状态样式 */
.payment-status {
  padding: 0 20px 20px;
  text-align: center;
}

.status-checking {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  color: #1890ff;
  font-size: 14px;
}

.loading-icon {
  animation: spin 1s linear infinite;
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

/* 模态框按钮 */
.modal-btn {
  flex: 1;
  padding: 14px 24px;
  border-radius: 12px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
  border: none;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', 'Helvetica Neue', Helvetica, Arial, sans-serif;
  letter-spacing: 0.5px;
  min-height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  white-space: nowrap;
  min-width: 120px;
}

.modal-btn.primary {
  background: #007AFF;
  color: white;
  font-weight: 700;
  box-shadow: 0 2px 8px rgba(0, 122, 255, 0.3);
}

.modal-btn.primary:hover {
  background: #0056CC;
  box-shadow: 0 4px 12px rgba(0, 122, 255, 0.4);
  transform: translateY(-1px);
}

.modal-btn.secondary {
  background: rgba(142, 142, 147, 0.1);
  color: #1d1d1f;
  font-weight: 600;
  border: 1px solid rgba(142, 142, 147, 0.2);
}

.modal-btn.secondary:hover {
  background: rgba(142, 142, 147, 0.2);
  border-color: rgba(142, 142, 147, 0.3);
}

/* 移动端支付方式样式 */
.mobile-payment-methods {
  padding: 16px 24px;
}

.mobile-payment-method {
  display: flex;
  align-items: center;
  padding: 16px 20px;
  background: #f8f9fa;
  border-radius: 16px;
  cursor: pointer;
  transition: all 0.2s ease;
  margin-bottom: 12px;
  border: 1px solid rgba(0, 0, 0, 0.04);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
}

.mobile-payment-method:last-child {
  margin-bottom: 0;
}

.mobile-payment-method:active {
  background: #e8f4fd;
  border-color: rgba(0, 122, 255, 0.2);
  transform: scale(0.98);
}

.mobile-method-icon {
  flex-shrink: 0;
  margin-right: 16px;
  width: 52px;
  height: 52px;
  border-radius: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(142, 142, 147, 0.1);
}

.mobile-method-info {
  flex: 1;
}

.mobile-method-name {
  font-size: 17px;
  font-weight: 600;
  color: #1d1d1f;
  margin-bottom: 4px;
  font-family: -apple-system, BlinkMacSystemFont, 'SF Pro Display', 'PingFang SC', sans-serif;
}

.mobile-method-desc {
  font-size: 15px;
  color: #8e8e93;
  font-family: -apple-system, BlinkMacSystemFont, 'SF Pro Text', 'PingFang SC', sans-serif;
}

.mobile-method-check {
  flex-shrink: 0;
  color: #8e8e93;
}

/* 移动端购买模态框 - 使用通用样式，只定义特殊布局 */
.mobile-purchase-content {
  padding: 0 24px 24px;
}

/* 套餐类型筛选器样式 - 统一命名 */
.plan-type-filter {
  margin-bottom: 40px;
  padding: 0 20px;
}

.plan-type-tabs {
  display: flex;
  gap: 0;
  position: relative;
  width: 100%;
}

button.plan-type-button.plan-type-button {
  /* 使用最高优先级重置所有默认样式 */
  all: unset !important;

  /* 自定义样式 - 使用!important确保优先级 */
  flex: 1 !important;
  display: flex !important;
  align-items: center !important;
  justify-content: center !important;
  gap: 8px !important;
  padding: 20px 16px 16px !important;
  border: none !important;
  background: rgba(255, 255, 255, 0.8) !important;
  color: #999 !important;
  cursor: pointer !important;
  transition: all 0.3s ease !important;
  font-size: 16px !important;
  font-weight: 500 !important;
  position: relative !important;
  border-bottom: 2px solid transparent !important;
  box-sizing: border-box !important;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif !important;
  border-radius: 12px !important;
  outline: none !important;
  box-shadow: none !important;
  text-shadow: none !important;
  letter-spacing: normal !important;
  line-height: normal !important;
  height: auto !important;
  width: auto !important;
  min-height: auto !important;
  min-width: auto !important;
  max-height: none !important;
  max-width: none !important;
  margin: 0 !important;
  text-decoration: none !important;
  text-transform: none !important;
  vertical-align: baseline !important;
  white-space: normal !important;
  word-spacing: normal !important;
  appearance: none !important;
  -webkit-appearance: none !important;
  -moz-appearance: none !important;
}

button.plan-type-button.plan-type-button:hover {
  color: #66c9b3 !important;
  background: rgba(102, 201, 179, 0.05) !important;
}

button.plan-type-button.plan-type-button.plan-type-active {
  color: #10b981 !important;
  background: linear-gradient(135deg, rgba(16, 185, 129, 0.15) 0%, rgba(16, 185, 129, 0.08) 100%) !important;
  border: 1px solid rgba(16, 185, 129, 0.3) !important;
  border-bottom-color: transparent !important;
  box-shadow: 0 2px 8px rgba(16, 185, 129, 0.2) !important;
  transform: translateY(-1px) !important;
}

.plan-type-label {
  font-weight: 500;
  line-height: 1.2;
}

.plan-type-badge {
  background: rgba(153, 153, 153, 0.1);
  color: #999;
  padding: 2px 8px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 600;
  min-width: 20px;
  height: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  text-align: center;
  transition: all 0.3s ease;
  line-height: 1.2;
}

.plan-type-button.plan-type-active .plan-type-badge {
  background: rgba(102, 201, 179, 0.1);
  color: #66c9b3;
}

.plan-type-button:hover .plan-type-badge {
  background: rgba(102, 201, 179, 0.1);
  color: #66c9b3;
}

/* 禁用状态的购买按钮 */
.purchase-button.disabled-button {
  background: #f5f5f5 !important;
  color: #999 !important;
  cursor: not-allowed !important;
  border-color: #e5e5e5 !important;
}

.purchase-button.disabled-button:hover {
  background: #f5f5f5 !important;
  color: #999 !important;
  transform: none !important;
}
</style>
