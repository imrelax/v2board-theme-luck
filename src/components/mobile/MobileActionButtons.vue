<template>
  <div class="mobile-button-group">
    <button 
      class="mobile-btn secondary" 
      @click="$emit('cancel')"
      :disabled="loading"
    >
      {{ cancelText }}
    </button>
    <button
      class="mobile-btn primary"
      @click="$emit('confirm')"
      :disabled="disabled || loading"
      :class="{ 'loading': loading }"
    >
      <span v-if="loading">{{ loadingText }}</span>
      <span v-else>{{ confirmText }}</span>
    </button>
  </div>
</template>

<script setup lang="ts">
interface Props {
  confirmText?: string
  cancelText?: string
  loadingText?: string
  disabled?: boolean
  loading?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  confirmText: '确认',
  cancelText: '取消',
  loadingText: '处理中...',
  disabled: false,
  loading: false
})

defineEmits<{
  'confirm': []
  'cancel': []
}>()
</script>

<style scoped>
/* 使用通用样式，无需额外定义 */
</style>
