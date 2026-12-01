<template>
  <div class="mobile-price-display">
    <div class="mobile-price-row">
      <span>{{ tString('app.purchase.originalPrice') }}</span>
      <span>¥{{ formatPrice(originalPrice) }}</span>
    </div>
    <div v-if="discount > 0" class="mobile-price-row discount">
      <span>{{ tString('app.purchase.discountShort') }}</span>
      <span>-¥{{ formatPrice(discount) }}</span>
    </div>
    <div class="mobile-price-row total">
      <span>{{ tString('app.traffic.total') }}</span>
      <span>¥{{ formatPrice(finalPrice) }}</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useGlobalI18n } from '@/i18n'

const { tString } = useGlobalI18n()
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
