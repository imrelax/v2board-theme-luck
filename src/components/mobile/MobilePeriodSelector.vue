<template>
  <div class="mobile-section">
    <h4 class="mobile-section-title">{{ tString('app.purchase.selectPeriod') }}</h4>
    <div class="mobile-option-list">
      <div
        v-for="period in periods"
        :key="period.key"
        class="mobile-option-item"
        :class="{ 'selected': modelValue === period.key }"
        @click="$emit('update:modelValue', period.key)"
      >
        <div class="mobile-option-info">
          <span class="mobile-option-name">{{ period.name }}</span>
          <span class="mobile-option-desc">{{ period.price }}</span>
        </div>
        <div class="mobile-option-check">
          <svg v-if="modelValue === period.key" width="20" height="20" viewBox="0 0 24 24" fill="none">
            <path d="M20 6L9 17L4 12" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useGlobalI18n } from '@/i18n'

const { tString } = useGlobalI18n()
interface Period {
  key: string
  name: string
  price: string
}

interface Props {
  modelValue: string
  periods: Period[]
}

defineProps<Props>()

defineEmits<{
  'update:modelValue': [value: string]
}>()
</script>

<style scoped>
/* 使用通用样式，无需额外定义 */
</style>
