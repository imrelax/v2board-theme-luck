<template>
  <div class="invite-page">
    <!-- 全局加载状态 -->
    <div v-if="loading" class="loading-state">
      <n-spin size="large">
        <template #description>正在加载邀请数据...</template>
      </n-spin>
    </div>

    <!-- 页面内容 -->
    <div v-else>
      <!-- 页面标题 -->
      <div class="page-header">
      <h1>
        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" class="title-icon">
          <path d="M16 7C16 9.20914 14.2091 11 12 11C9.79086 11 8 9.20914 8 7C8 4.79086 9.79086 3 12 3C14.2091 3 16 4.79086 16 7Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M12 14C16.4183 14 20 17.5817 20 22H4C4 17.5817 7.58172 14 12 14Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M19 8V13M16.5 10.5L21.5 10.5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
        我的邀请
      </h1>
    </div>

    <!-- 佣金余额卡片 -->
    <div class="commission-card" :class="getCommissionCardClass(inviteStats.commission_balance)">
      <div class="commission-amount">
        <span class="amount" :class="getCommissionAmountClass(inviteStats.commission_balance)">{{ formatMoney(inviteStats.commission_balance || 0) }}</span>
        <span class="currency">CNY</span>
      </div>
      <div class="commission-label">当前剩余佣金</div>

      <div class="commission-actions">
        <n-button type="primary" class="action-btn" @click="showTransferModal = true">
          划转到余额
        </n-button>
        <n-button type="default" class="action-btn" @click="openWithdrawModalWrapper">
          推广佣金提现
        </n-button>
      </div>
    </div>

    <!-- 统计信息卡片网格 -->
    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-icon">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <path d="M16 7C16 9.20914 14.2091 11 12 11C9.79086 11 8 9.20914 8 7C8 4.79086 9.79086 3 12 3C14.2091 3 16 4.79086 16 7Z" stroke="currentColor" stroke-width="2"/>
            <path d="M12 14C16.4183 14 20 17.5817 20 22H4C4 17.5817 7.58172 14 12 14Z" stroke="currentColor" stroke-width="2"/>
          </svg>
        </div>
        <div class="stat-value">{{ inviteStats.total_users || 0 }}</div>
        <div class="stat-label">已注册用户</div>
      </div>

      <div class="stat-card">
        <div class="stat-icon">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <path d="M9 12L11 14L15 10M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z" stroke="currentColor" stroke-width="2"/>
          </svg>
        </div>
        <div class="stat-value">{{ inviteStats.commission_rate || 0 }}%</div>
        <div class="stat-label">佣金比例</div>
      </div>

      <div class="stat-card">
        <div class="stat-icon">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <path d="M12 2V6M12 18V22M4.93 4.93L7.76 7.76M16.24 16.24L19.07 19.07M2 12H6M18 12H22M4.93 19.07L7.76 16.24M16.24 7.76L19.07 4.93" stroke="currentColor" stroke-width="2"/>
          </svg>
        </div>
        <div class="stat-value">¥{{ formatMoney(inviteStats.pending_commission || 0) }}</div>
        <div class="stat-label">
          确认中佣金
          <n-tooltip trigger="hover" placement="top">
            <template #trigger>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" class="info-tooltip-icon">
                <circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="2"/>
                <path d="M12 16v-4M12 8h.01" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            </template>
            佣金将会在确认后到达您的佣金账户。
          </n-tooltip>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-icon">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <path d="M12 2L3.09 8.26L12 14L20.91 8.26L12 2Z" stroke="currentColor" stroke-width="2"/>
            <path d="M3.09 15.74L12 22L20.91 15.74" stroke="currentColor" stroke-width="2"/>
            <path d="M3.09 8.26L12 14.52L20.91 8.26" stroke="currentColor" stroke-width="2"/>
          </svg>
        </div>
        <div class="stat-value">¥{{ formatMoney(inviteStats.total_commission || 0) }}</div>
        <div class="stat-label">累计佣金</div>
      </div>
    </div>

    <!-- 邀请码管理卡片 -->
    <div class="invite-codes-section">
      <div class="section-header">
        <h3>邀请码管理</h3>
        <n-button
          type="primary"
          @click="generateInviteCode"
          :loading="generating"
          class="generate-btn"
        >
          生成邀请码
        </n-button>
      </div>

      <div v-if="inviteCodes.length > 0" class="codes-grid">
        <div
          v-for="code in inviteCodes"
          :key="code.id"
          class="code-card"
        >
          <div class="code-header">
            <div class="code-icon">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                <rect x="3" y="3" width="18" height="18" rx="2" ry="2" stroke="currentColor" stroke-width="2"/>
                <path d="M7 12h10M12 7v10" stroke="currentColor" stroke-width="2"/>
              </svg>
            </div>
            <div class="code-status">
              <!-- V2Board: 0=有效/1=禁用；Xboard: false=有效/true=禁用 -->
              <span v-if="code.status === 0 || code.status === false" class="status-active">有效</span>
              <span v-else class="status-inactive">已禁用</span>
            </div>
          </div>

          <div class="code-content">
            <div class="code-text">{{ code.code }}</div>
            <div class="code-meta">
              <span>访问量: {{ code.pv || 0 }}</span>
              <span>{{ formatDate(code.created_at) }}</span>
            </div>
          </div>

          <div class="code-actions">
            <n-button
              size="small"
              @click="copyInviteLink(code.code)"
              type="primary"
              class="action-btn-small"
            >
              复制链接
            </n-button>
            <n-button
              size="small"
              @click="generateQRCode(code.code)"
              type="tertiary"
              class="action-btn-small"
            >
              二维码
            </n-button>
          </div>
        </div>
      </div>

      <div v-else class="empty-card">
        <div class="empty-icon">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none">
            <rect x="3" y="3" width="18" height="18" rx="2" ry="2" stroke="currentColor" stroke-width="2"/>
            <path d="M9 9h6v6H9z" stroke="currentColor" stroke-width="2"/>
          </svg>
        </div>
        <p>暂无邀请码</p>
        <p class="empty-tip">点击上方按钮生成邀请码</p>
      </div>
    </div>

    <!-- 佣金发放记录卡片 -->
    <div class="commission-records-section">
      <h3>佣金发放记录</h3>

      <div v-if="inviteRecords.length > 0" class="records-grid">
        <div
          v-for="record in inviteRecords"
          :key="record.id"
          class="record-card"
        >
          <div class="record-header">
            <div class="record-icon">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="2"/>
                <path d="M9 12l2 2 4-4" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            </div>
            <div class="record-amount">¥{{ formatMoney(record.get_amount || record.commission_amount) }}</div>
          </div>

          <div class="record-content">
            <div class="record-time">{{ formatDate(record.created_at) }}</div>
            <div class="record-source">邀请佣金</div>
          </div>
        </div>
      </div>

      <div v-else class="empty-card">
        <div class="empty-icon">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="2"/>
            <path d="M8 12h8M12 8v8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
          </svg>
        </div>
        <p>暂无佣金记录</p>
        <p class="empty-tip">邀请好友注册付费后获得佣金</p>
      </div>
    </div>



    <!-- 响应式二维码模态框 -->
    <!-- 桌面端模态框 -->
    <DesktopModal
      v-if="!isMobileLayout"
      :show="showQRModal"
      @update:show="showQRModal = $event"
      title="邀请链接二维码"
      :width="480"
    >
      <div class="qr-content">
        <div class="qr-header">
          <div class="qr-header-icon">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none">
              <rect x="3" y="3" width="7" height="7" rx="1" stroke="url(#qrGradient)" stroke-width="2"/>
              <rect x="14" y="3" width="7" height="7" rx="1" stroke="url(#qrGradient)" stroke-width="2"/>
              <rect x="3" y="14" width="7" height="7" rx="1" stroke="url(#qrGradient)" stroke-width="2"/>
              <rect x="5" y="5" width="3" height="3" fill="url(#qrGradient)"/>
              <rect x="16" y="5" width="3" height="3" fill="url(#qrGradient)"/>
              <rect x="5" y="16" width="3" height="3" fill="url(#qrGradient)"/>
              <rect x="14" y="14" width="2" height="2" fill="url(#qrGradient)"/>
              <rect x="18" y="14" width="2" height="2" fill="url(#qrGradient)"/>
              <rect x="16" y="18" width="2" height="2" fill="url(#qrGradient)"/>
              <defs>
                <linearGradient id="qrGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" style="stop-color:#34C759"/>
                  <stop offset="50%" style="stop-color:#30B0C7"/>
                  <stop offset="100%" style="stop-color:#007AFF"/>
                </linearGradient>
              </defs>
            </svg>
          </div>
          <h3 class="qr-header-title">邀请链接二维码</h3>
          <p class="qr-header-subtitle">分享给好友，获得推广佣金</p>
        </div>

        <div v-if="qrCodeData" class="qr-image">
          <div class="qr-image-container">
            <img :src="getQRCodeUrl(qrCodeData)" alt="邀请二维码" @error="handleQRErrorWrapper" />
          </div>
        </div>

        <div class="qr-info">
          <p class="qr-description">扫描二维码或保存图片分享给好友</p>
        </div>
      </div>

      <template #footer>
        <div class="qr-footer">
          <n-button @click="copyToClipboard(qrCodeData)" type="tertiary">
            复制链接
          </n-button>
          <n-button @click="downloadQRCode" type="primary">
            下载二维码
          </n-button>
        </div>
      </template>
    </DesktopModal>

    <!-- 移动端底部弹出框 -->
    <MobileSheet
      v-if="isMobileLayout"
      :show="showQRModal"
      @update:show="showQRModal = $event"
      title="邀请链接二维码"
    >
      <div class="qr-content mobile">
        <div class="qr-header">
          <div class="qr-header-icon">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
              <rect x="3" y="3" width="7" height="7" rx="1" stroke="url(#qrGradientMobile)" stroke-width="2"/>
              <rect x="14" y="3" width="7" height="7" rx="1" stroke="url(#qrGradientMobile)" stroke-width="2"/>
              <rect x="3" y="14" width="7" height="7" rx="1" stroke="url(#qrGradientMobile)" stroke-width="2"/>
              <rect x="5" y="5" width="3" height="3" fill="url(#qrGradientMobile)"/>
              <rect x="16" y="5" width="3" height="3" fill="url(#qrGradientMobile)"/>
              <rect x="5" y="16" width="3" height="3" fill="url(#qrGradientMobile)"/>
              <rect x="14" y="14" width="2" height="2" fill="url(#qrGradientMobile)"/>
              <rect x="18" y="14" width="2" height="2" fill="url(#qrGradientMobile)"/>
              <rect x="16" y="18" width="2" height="2" fill="url(#qrGradientMobile)"/>
              <defs>
                <linearGradient id="qrGradientMobile" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" style="stop-color:#34C759"/>
                  <stop offset="50%" style="stop-color:#30B0C7"/>
                  <stop offset="100%" style="stop-color:#007AFF"/>
                </linearGradient>
              </defs>
            </svg>
          </div>
          <h3 class="qr-header-title">邀请链接二维码</h3>
          <p class="qr-header-subtitle">分享给好友，获得推广佣金</p>
        </div>

        <div v-if="qrCodeData" class="qr-image">
          <div class="qr-image-container">
            <img :src="getQRCodeUrl(qrCodeData)" alt="邀请二维码" @error="handleQRErrorWrapper" />
          </div>
        </div>

        <div class="qr-info">
          <p class="qr-description">扫描二维码或长按保存图片分享给好友</p>
        </div>

        <div class="qr-footer mobile">
          <n-button @click="copyToClipboard(qrCodeData)" type="tertiary" block>
            复制链接
          </n-button>
          <n-button @click="downloadQRCode" type="primary" block>
            保存二维码
          </n-button>
        </div>
      </div>
    </MobileSheet>

    <!-- 划转模态框 -->
    <DesktopModal
      v-if="!isMobileLayout"
      :show="showTransferModal"
      @update:show="showTransferModal = $event"
      title="佣金划转"
      :width="480"
    >
      <div class="transfer-content">
        <div class="transfer-info">
          <div class="balance-display">
            <span class="balance-label">当前佣金余额</span>
            <span class="balance-amount">¥{{ formatMoney(inviteStats.commission_balance || 0) }}</span>
          </div>
        </div>

        <div class="transfer-form">
          <div class="form-item">
            <label class="form-label">划转金额</label>
            <div class="amount-input-group">
              <span class="currency-symbol">¥</span>
              <n-input
                v-model:value="transferAmount"
                placeholder="请输入划转金额"
                type="number"
                class="amount-input"
                :min="0"
                :max="parseFloat(formatMoney(inviteStats.commission_balance || 0))"
              />
            </div>
            <div class="quick-amounts">
              <n-button
                size="small"
                type="tertiary"
                @click="setTransferAmountWrapper(25)"
                class="quick-btn"
              >
                ¥25
              </n-button>
              <n-button
                size="small"
                type="tertiary"
                @click="setTransferAmountWrapper(50)"
                class="quick-btn"
              >
                ¥50
              </n-button>
              <n-button
                size="small"
                type="tertiary"
                @click="setTransferAmountWrapper(100)"
                class="quick-btn"
              >
                ¥100
              </n-button>
              <n-button
                size="small"
                type="tertiary"
                @click="setAllAmountWrapper"
                class="quick-btn"
              >
                全部
              </n-button>
            </div>
          </div>

          <div class="form-item">
            <label class="form-label">划转说明</label>
            <div class="transfer-note">
              <p>• 佣金将划转到您的账户余额</p>
              <p>• 划转后可用于购买套餐或其他消费</p>
              <p>• 划转操作不可撤销，请确认金额</p>
            </div>
          </div>
        </div>
      </div>

      <template #footer>
        <div class="transfer-footer">
          <n-button @click="showTransferModal = false" type="tertiary">
            取消
          </n-button>
          <n-button
            @click="confirmTransfer"
            type="primary"
            :disabled="!transferAmount || parseFloat(transferAmount) <= 0"
            :loading="transferring"
          >
            确认划转
          </n-button>
        </div>
      </template>
    </DesktopModal>

    <!-- 移动端划转模态框 -->
    <MobileSheet
      v-if="isMobileLayout"
      :show="showTransferModal"
      @update:show="showTransferModal = $event"
      title="佣金划转"
    >
      <div class="transfer-content mobile">
        <div class="transfer-info">
          <div class="balance-display">
            <span class="balance-label">当前佣金余额</span>
            <span class="balance-amount">¥{{ formatMoney(inviteStats.commission_balance || 0) }}</span>
          </div>
        </div>

        <div class="transfer-form">
          <div class="form-item">
            <label class="form-label">划转金额</label>
            <div class="amount-input-group">
              <span class="currency-symbol">¥</span>
              <n-input
                v-model:value="transferAmount"
                placeholder="请输入划转金额"
                type="number"
                class="amount-input"
                :min="0"
                :max="parseFloat(formatMoney(inviteStats.commission_balance || 0))"
              />
            </div>
            <div class="quick-amounts">
              <n-button
                size="small"
                type="tertiary"
                @click="setTransferAmountWrapper(25)"
                class="quick-btn"
                block
              >
                ¥25
              </n-button>
              <n-button
                size="small"
                type="tertiary"
                @click="setTransferAmountWrapper(50)"
                class="quick-btn"
                block
              >
                ¥50
              </n-button>
              <n-button
                size="small"
                type="tertiary"
                @click="setTransferAmountWrapper(100)"
                class="quick-btn"
                block
              >
                ¥100
              </n-button>
              <n-button
                size="small"
                type="tertiary"
                @click="setAllAmountWrapper"
                class="quick-btn"
                block
              >
                全部
              </n-button>
            </div>
          </div>

          <div class="form-item">
            <label class="form-label">划转说明</label>
            <div class="transfer-note">
              <p>• 佣金将划转到您的账户余额</p>
              <p>• 划转后可用于购买套餐或其他消费</p>
              <p>• 划转操作不可撤销，请确认金额</p>
            </div>
          </div>
        </div>

        <div class="transfer-footer mobile">
          <n-button @click="showTransferModal = false" type="tertiary" block>
            取消
          </n-button>
          <n-button
            @click="confirmTransfer"
            type="primary"
            :disabled="!transferAmount || parseFloat(transferAmount) <= 0"
            :loading="transferring"
            block
          >
            确认划转
          </n-button>
        </div>
      </div>
    </MobileSheet>

    <!-- 划转确认模态框 -->
    <DesktopModal
      v-if="!isMobileLayout"
      :show="showConfirmModal"
      @update:show="showConfirmModal = $event"
      title="确认划转"
      :width="420"
    >
      <div class="confirm-content">
        <div class="confirm-icon">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="12" r="10" stroke="#FF9500" stroke-width="2"/>
            <path d="M12 8v4M12 16h.01" stroke="#FF9500" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </div>

        <div class="confirm-info">
          <h3 class="confirm-title">确认佣金划转</h3>
          <div class="confirm-details">
            <p class="transfer-summary">
              您即将划转 <span class="amount-highlight">¥{{ transferAmount }}</span> 到账户余额
            </p>
            <div class="warning-notice">
              <div class="warning-item">
                <span class="warning-icon">⚠️</span>
                <span>划转操作完成后不可撤销</span>
              </div>
              <div class="warning-item">
                <span class="warning-icon">💰</span>
                <span>资金将立即转入您的账户余额</span>
              </div>
              <div class="warning-item">
                <span class="warning-icon">📝</span>
                <span>系统将自动生成划转记录</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <template #footer>
        <div class="confirm-footer">
          <n-button @click="showConfirmModal = false" type="tertiary">
            取消
          </n-button>
          <n-button
            @click="executeTransferWrapper"
            type="warning"
            :loading="transferring"
          >
            确认划转
          </n-button>
        </div>
      </template>
    </DesktopModal>

    <!-- 移动端划转确认模态框 -->
    <MobileSheet
      v-if="isMobileLayout"
      :show="showConfirmModal"
      @update:show="showConfirmModal = $event"
      title="确认划转"
    >
      <div class="confirm-content mobile">
        <div class="confirm-icon">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="12" r="10" stroke="#FF9500" stroke-width="2"/>
            <path d="M12 8v4M12 16h.01" stroke="#FF9500" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </div>

        <div class="confirm-info">
          <h3 class="confirm-title">确认佣金划转</h3>
          <div class="confirm-details">
            <p class="transfer-summary">
              您即将划转 <span class="amount-highlight">¥{{ transferAmount }}</span> 到账户余额
            </p>
            <div class="warning-notice">
              <div class="warning-item">
                <span class="warning-icon">⚠️</span>
                <span>划转操作完成后不可撤销</span>
              </div>
              <div class="warning-item">
                <span class="warning-icon">💰</span>
                <span>资金将立即转入您的账户余额</span>
              </div>
              <div class="warning-item">
                <span class="warning-icon">📝</span>
                <span>系统将自动生成划转记录</span>
              </div>
            </div>
          </div>
        </div>

        <div class="confirm-footer mobile">
          <n-button @click="showConfirmModal = false" type="tertiary" block>
            取消
          </n-button>
          <n-button
            @click="executeTransferWrapper"
            type="warning"
            :loading="transferring"
            block
          >
            确认划转
          </n-button>
        </div>
      </div>
    </MobileSheet>

    <!-- 佣金提现模态框 -->
    <DesktopModal
      v-if="!isMobileLayout"
      :show="showWithdrawModal"
      @update:show="showWithdrawModal = $event"
      title="申请提现"
      :width="520"
    >
      <div class="withdraw-content">
        <div class="withdraw-header">
          <div class="withdraw-icon">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none">
              <!-- 钱包图标 -->
              <rect x="3" y="6" width="18" height="12" rx="2" stroke="url(#withdrawGradient)" stroke-width="2" fill="none"/>
              <path d="M3 10h18" stroke="url(#withdrawGradient)" stroke-width="2"/>
              <circle cx="17" cy="14" r="1" fill="url(#withdrawGradient)"/>
              <!-- 钱币图标 -->
              <circle cx="8" cy="4" r="2" stroke="url(#withdrawGradient)" stroke-width="1.5" fill="none"/>
              <path d="M7 4h2" stroke="url(#withdrawGradient)" stroke-width="1.5"/>
              <defs>
                <linearGradient id="withdrawGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" style="stop-color:#18a058"/>
                  <stop offset="100%" style="stop-color:#36ad6a"/>
                </linearGradient>
              </defs>
            </svg>
          </div>
          <div class="withdraw-description">
            <p>请填写提现信息，我们将在1-3个工作日内处理您的申请</p>
          </div>
        </div>

        <div class="withdraw-form">
          <div class="form-item">
            <label class="form-label">提现方式</label>
            <n-select
              v-model:value="withdrawMethod"
              placeholder="请选择提现方式"
              :options="withdrawMethodOptions"
              class="withdraw-select"
              size="large"
            />
          </div>

          <div class="form-item">
            <label class="form-label">提现账号</label>
            <n-input
              v-model:value="withdrawAccount"
              placeholder="请输入提现账号"
              class="withdraw-input"
              size="large"
            />
            <div class="form-hint">
              <span class="hint-icon">💡</span>
              <span>请确保账号信息准确，提现后无法修改</span>
            </div>
          </div>
        </div>
      </div>

      <template #footer>
        <div class="withdraw-footer">
          <n-button @click="showWithdrawModal = false" type="tertiary" size="large">
            取消
          </n-button>
          <n-button
            @click="submitWithdrawWrapper"
            type="primary"
            size="large"
            :disabled="!withdrawMethod || !withdrawAccount"
            :loading="withdrawing"
          >
            <template #icon>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                <path d="M5 12L10 17L20 7" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            </template>
            提交申请
          </n-button>
        </div>
      </template>
    </DesktopModal>

    <!-- 移动端佣金提现模态框 -->
    <MobileSheet
      v-if="isMobileLayout"
      :show="showWithdrawModal"
      @update:show="showWithdrawModal = $event"
      title="申请提现"
    >
      <div class="withdraw-content mobile">
        <div class="withdraw-header">
          <div class="withdraw-icon">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
              <!-- 钱包图标 -->
              <rect x="3" y="6" width="18" height="12" rx="2" stroke="url(#withdrawGradientMobile)" stroke-width="2" fill="none"/>
              <path d="M3 10h18" stroke="url(#withdrawGradientMobile)" stroke-width="2"/>
              <circle cx="17" cy="14" r="1" fill="url(#withdrawGradientMobile)"/>
              <!-- 钱币图标 -->
              <circle cx="8" cy="4" r="2" stroke="url(#withdrawGradientMobile)" stroke-width="1.5" fill="none"/>
              <path d="M7 4h2" stroke="url(#withdrawGradientMobile)" stroke-width="1.5"/>
              <defs>
                <linearGradient id="withdrawGradientMobile" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" style="stop-color:#18a058"/>
                  <stop offset="100%" style="stop-color:#36ad6a"/>
                </linearGradient>
              </defs>
            </svg>
          </div>
          <div class="withdraw-description">
            <p>请填写提现信息，我们将在1-3个工作日内处理您的申请</p>
          </div>
        </div>

        <div class="withdraw-form">
          <div class="form-item">
            <label class="form-label">提现方式</label>
            <n-select
              v-model:value="withdrawMethod"
              placeholder="请选择提现方式"
              :options="withdrawMethodOptions"
              class="withdraw-select"
              size="large"
            />
          </div>

          <div class="form-item">
            <label class="form-label">提现账号</label>
            <n-input
              v-model:value="withdrawAccount"
              placeholder="请输入提现账号"
              class="withdraw-input"
              size="large"
            />
            <div class="form-hint">
              <span class="hint-icon">💡</span>
              <span>请确保账号信息准确，提现后无法修改</span>
            </div>
          </div>
        </div>

        <div class="withdraw-footer mobile">
          <n-button @click="showWithdrawModal = false" type="tertiary" size="large" block>
            取消
          </n-button>
          <n-button
            @click="submitWithdrawWrapper"
            type="primary"
            size="large"
            :disabled="!withdrawMethod || !withdrawAccount"
            :loading="withdrawing"
            block
          >
            <template #icon>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                <path d="M5 12L10 17L20 7" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            </template>
            提交申请
          </n-button>
        </div>
      </div>
    </MobileSheet>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, computed, ref } from 'vue'
import { useMessage } from '@/composables/useToast'
import { useInvite } from '@/composables/Invite'
import { shouldUseMobileLayout } from '@/utils/deviceDetection'
import { useAuthStore } from '@/stores/auth'
import DesktopModal from '@/components/DesktopModal.vue'
import MobileSheet from '@/components/MobileSheet.vue'

// 设备类型检测
const isMobileLayout = computed(() => shouldUseMobileLayout())

// 消息提示
const message = useMessage()

// 认证状态
const authStore = useAuthStore()

// 划转相关状态
const showTransferModal = ref(false)
const showConfirmModal = ref(false)
const transferAmount = ref('')
const transferring = ref(false)

// 提现相关状态
const showWithdrawModal = ref(false)
const withdrawMethod = ref('')
const withdrawAccount = ref('')
const withdrawing = ref(false)
const withdrawMethods = ref<string[]>([])
const withdrawConfig = ref<any>({})

// 使用邀请功能组合式函数
const {
  // 响应式数据
  loading,
  generating,
  inviteStats,
  inviteCodes,
  inviteRecords,
  showQRModal,
  qrCodeData,
  
  // 工具函数
  formatMoney,
  formatDate,
  getCommissionAmountClass,
  getCommissionCardClass,
  
  // API函数
  generateInviteCode,
  
  // 交互函数
  copyToClipboard,
  copyInviteLink,
  generateQRCode,
  downloadQRCode,
  transferCommission,
  withdrawCommission,
  getWithdrawConfig,

  // 二维码函数
  getQRCodeUrl,
  handleQRError,

  // 划转函数
  setTransferAmount,
  setAllAmount,
  validateTransferAmount,
  executeTransfer,

  // 提现函数
  createWithdrawMethodOptions,
  openWithdrawModal,
  submitWithdraw,

  // 初始化函数
  initInvite
} = useInvite()

// 二维码错误处理包装函数
const handleQRErrorWrapper = (event: Event) => {
  handleQRError(event, qrCodeData.value, message)
}

// 划转相关包装方法
const setTransferAmountWrapper = (amount: number) => {
  setTransferAmount(amount, transferAmount, inviteStats.value.commission_balance, formatMoney)
}

const setAllAmountWrapper = () => {
  setAllAmount(transferAmount, inviteStats.value.commission_balance, formatMoney)
}

const confirmTransfer = () => {
  if (validateTransferAmount(transferAmount.value, inviteStats.value.commission_balance, formatMoney, message)) {
    showConfirmModal.value = true
  }
}

const executeTransferWrapper = async () => {
  transferring.value = true

  try {
    await executeTransfer(
      transferAmount.value,
      transferCommission,
      inviteStats,
      authStore,
      message,
      showTransferModal,
      showConfirmModal,
      transferAmount
    )
  } catch (error) {
    // 错误已在executeTransfer中处理
  } finally {
    transferring.value = false
  }
}

// 提现相关包装方法
const withdrawMethodOptions = computed(() => {
  return createWithdrawMethodOptions(withdrawMethods.value)
})

const openWithdrawModalWrapper = async () => {
  await openWithdrawModal(
    getWithdrawConfig,
    withdrawConfig,
    withdrawMethods,
    showWithdrawModal,
    message
  )
}

const submitWithdrawWrapper = async () => {
  withdrawing.value = true

  try {
    await submitWithdraw(
      withdrawMethod.value,
      withdrawAccount.value,
      withdrawCommission,
      showWithdrawModal,
      withdrawMethod,
      withdrawAccount,
      message
    )
  } catch (error) {
    // 错误已在submitWithdraw中处理
  } finally {
    withdrawing.value = false
  }
}

// 初始化
onMounted(async () => {
  try {
    // 并行执行数据加载，包括强制刷新用户信息
    await Promise.all([
      authStore.fetchUserInfo(), // 强制刷新用户信息
      initInvite() // 初始化邀请数据
    ])
  } catch (error) {
    console.error('邀请页面初始化失败:', error)
    message.error('页面加载失败，请刷新重试')
  }
})
</script>

<style scoped>
@import '@/styles/invite.css';
</style>
