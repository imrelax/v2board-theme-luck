<template>
  <div class="mobile-section">
    <h4 class="mobile-section-title">优惠券</h4>
    <div class="mobile-input-group">
      <input
        :value="modelValue"
        @input="$emit('update:modelValue', ($event.target as HTMLInputElement).value)"
        type="text"
        placeholder="请输入优惠券代码"
        class="mobile-input"
        :disabled="applied"
      />
      <button
        @click="$emit('apply')"
        :disabled="!modelValue.trim() || loading || applied"
        class="mobile-input-btn"
      >
        <span v-if="loading">验证中...</span>
        <span v-else-if="applied">已应用</span>
        <span v-else>应用</span>
      </button>
    </div>
    
    <!-- 优惠券信息 -->
    <div v-if="couponInfo" class="mobile-status success">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
        <path d="M20 6L9 17L4 12" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
      <span>{{ couponInfo.name }} - 优惠 ¥{{ formatDiscount(discount) }}</span>
    </div>
    
    <!-- 优惠券提示 -->
    <div v-if="!applied && modelValue.trim()" class="mobile-status warning">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
        <circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="2"/>
        <path d="M12 8V12" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
        <path d="M12 16H12.01" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
      </svg>
      <span>请点击"应用"按钮验证优惠券</span>
    </div>
  </div>
</template>

<script setup lang="ts">
interface CouponInfo {
  name: string
  type: number
  value: number
}

interface Props {
  modelValue: string
  loading?: boolean
  applied?: boolean
  couponInfo?: CouponInfo | null
  discount?: number
}

const props = withDefaults(defineProps<Props>(), {
  loading: false,
  applied: false,
  couponInfo: null,
  discount: 0
})

defineEmits<{
  'update:modelValue': [value: string]
  'apply': []
}>()

// 格式化折扣金额
const formatDiscount = (amount: number) => {
  return (amount / 100).toFixed(2)
}
</script>

<style scoped>
/* 使用通用样式，无需额外定义 */
</style>
