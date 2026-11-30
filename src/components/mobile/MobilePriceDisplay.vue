<template>
  <div class="mobile-price-display">
    <div class="mobile-price-row">
      <span>原价</span>
      <span>¥{{ formatPrice(originalPrice) }}</span>
    </div>
    <div v-if="discount > 0" class="mobile-price-row discount">
      <span>优惠</span>
      <span>-¥{{ formatPrice(discount) }}</span>
    </div>
    <div class="mobile-price-row total">
      <span>总计</span>
      <span>¥{{ formatPrice(finalPrice) }}</span>
    </div>
  </div>
</template>

<script setup lang="ts">
interface Props {
  originalPrice: number
  discount?: number
  finalPrice: number
}

const props = withDefaults(defineProps<Props>(), {
  discount: 0
})

// 格式化价格
const formatPrice = (amount: number) => {
  return (amount / 100).toFixed(2)
}
</script>

<style scoped>
/* 使用通用样式，无需额外定义 */
</style>
