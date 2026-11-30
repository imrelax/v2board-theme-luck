<script lang="ts" setup>
import { Toaster as Sonner } from "vue-sonner"

const props = defineProps<{
  position?: 'top-left' | 'top-center' | 'top-right' | 'bottom-left' | 'bottom-center' | 'bottom-right'
  expand?: boolean
  richColors?: boolean
  closeButton?: boolean
  duration?: number
  visibleToasts?: number
  theme?: 'light' | 'dark' | 'system'
}>()
</script>

<template>
  <Sonner
    class="toaster group"
    v-bind="props"
    :style="{
      '--normal-bg': 'white',
      '--normal-text': '#1a202c',
      '--normal-border': '#e2e8f0',
      '--success-bg': '#f0fff4',
      '--success-text': '#22543d',
      '--success-border': '#68d391',
      '--error-bg': '#fed7d7',
      '--error-text': '#742a2a',
      '--error-border': '#fc8181',
      '--info-bg': '#ebf8ff',
      '--info-text': '#2a4365',
      '--info-border': '#63b3ed',
      '--warning-bg': '#fffbeb',
      '--warning-text': '#744210',
      '--warning-border': '#f6ad55',
    }"
  />
</template>

<style scoped>
:global(.toaster) {
  --width: 356px;
  --font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, "Noto Sans", sans-serif;
}

:global([data-sonner-toast]) {
  background: var(--normal-bg) !important;
  border: 2px solid var(--normal-border) !important;
  color: var(--normal-text) !important;
  border-radius: 8px !important;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15) !important;
  padding: 16px !important;
  font-family: var(--font-family) !important;
}

:global([data-sonner-toast][data-type="success"]) {
  background: var(--success-bg) !important;
  border-color: var(--success-border) !important;
  color: var(--success-text) !important;
}

:global([data-sonner-toast][data-type="error"]) {
  background: var(--error-bg) !important;
  border-color: var(--error-border) !important;
  color: var(--error-text) !important;
}

:global([data-sonner-toast][data-type="info"]) {
  background: var(--info-bg) !important;
  border-color: var(--info-border) !important;
  color: var(--info-text) !important;
}

:global([data-sonner-toast][data-type="warning"]) {
  background: var(--warning-bg) !important;
  border-color: var(--warning-border) !important;
  color: var(--warning-text) !important;
}
</style>
