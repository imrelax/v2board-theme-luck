<template>
  <div class="plan-notice" :class="noticeClass">
    <div class="notice-icon">
      <svg v-if="type === 'info'" viewBox="0 0 24 24" fill="none">
        <circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="2"/>
        <path d="M12 8v4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
        <path d="M12 16h.01" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
      </svg>
      <svg v-else-if="type === 'warning'" viewBox="0 0 24 24" fill="none">
        <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" stroke="currentColor" stroke-width="2"/>
        <path d="M12 9v4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
        <path d="M12 17h.01" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
      </svg>
      <svg v-else-if="type === 'success'" viewBox="0 0 24 24" fill="none">
        <circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="2"/>
        <path d="M9 12l2 2 4-4" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
      <svg v-else viewBox="0 0 24 24" fill="none">
        <circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="2"/>
        <path d="M15 9l-6 6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
        <path d="M9 9l6 6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
      </svg>
    </div>
    
    <div class="notice-content">
      <div v-if="title" class="notice-title">{{ title }}</div>
      <div class="notice-message">
        <slot>{{ message }}</slot>
      </div>
    </div>
    
    <button v-if="closable" class="notice-close" @click="$emit('close')">
      <svg viewBox="0 0 24 24" fill="none">
        <path d="M18 6L6 18M6 6l12 12" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
      </svg>
    </button>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

interface Props {
  type?: 'info' | 'warning' | 'success' | 'error'
  title?: string
  message?: string
  closable?: boolean
  bordered?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  type: 'info',
  message: '',
  closable: false,
  bordered: true
})

defineEmits<{
  close: []
}>()

const noticeClass = computed(() => ({
  [`notice-${props.type}`]: true,
  'notice-bordered': props.bordered,
  'notice-closable': props.closable
}))
</script>

<style scoped>
.plan-notice {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 16px;
  border-radius: 12px;
  margin-bottom: 20px;
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;
}

.plan-notice::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  width: 4px;
  height: 100%;
  transition: all 0.3s ease;
}

/* 信息类型样式 */
.notice-info {
  background: rgba(59, 130, 246, 0.05);
  color: #1e40af;
}

.notice-info::before {
  background: #3b82f6;
}

.notice-warning {
  background: rgba(245, 158, 11, 0.05);
  color: #92400e;
}

.notice-warning::before {
  background: #f59e0b;
}

.notice-success {
  background: rgba(34, 197, 94, 0.05);
  color: #166534;
}

.notice-success::before {
  background: #22c55e;
}

.notice-error {
  background: rgba(239, 68, 68, 0.05);
  color: #dc2626;
}

.notice-error::before {
  background: #ef4444;
}

/* 边框样式 */
.notice-bordered.notice-info {
  border: 1px solid rgba(59, 130, 246, 0.2);
}

.notice-bordered.notice-warning {
  border: 1px solid rgba(245, 158, 11, 0.2);
}

.notice-bordered.notice-success {
  border: 1px solid rgba(34, 197, 94, 0.2);
}

.notice-bordered.notice-error {
  border: 1px solid rgba(239, 68, 68, 0.2);
}

/* 图标样式 */
.notice-icon {
  flex-shrink: 0;
  width: 20px;
  height: 20px;
  margin-top: 2px;
}

.notice-icon svg {
  width: 100%;
  height: 100%;
}

/* 内容样式 */
.notice-content {
  flex: 1;
  min-width: 0;
}

.notice-title {
  font-weight: 600;
  font-size: 14px;
  margin-bottom: 4px;
  line-height: 1.4;
}

.notice-message {
  font-size: 14px;
  line-height: 1.5;
  opacity: 0.9;
}

/* 关闭按钮 */
.notice-close {
  flex-shrink: 0;
  width: 20px;
  height: 20px;
  border: none;
  background: transparent;
  cursor: pointer;
  opacity: 0.6;
  transition: opacity 0.2s ease;
  padding: 0;
  margin-top: 2px;
}

.notice-close:hover {
  opacity: 1;
}

.notice-close svg {
  width: 100%;
  height: 100%;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .plan-notice {
    padding: 14px;
    gap: 10px;
  }
  
  .notice-icon {
    width: 18px;
    height: 18px;
  }
  
  .notice-close {
    width: 18px;
    height: 18px;
  }
  
  .notice-title {
    font-size: 13px;
  }
  
  .notice-message {
    font-size: 13px;
  }
}

/* 动画效果 */
.plan-notice:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

/* 特殊样式变体 */
.notice-compact {
  padding: 12px;
  margin-bottom: 16px;
}

.notice-large {
  padding: 20px;
  margin-bottom: 24px;
}

.notice-large .notice-icon {
  width: 24px;
  height: 24px;
}

.notice-large .notice-title {
  font-size: 16px;
}

.notice-large .notice-message {
  font-size: 15px;
}
</style>
