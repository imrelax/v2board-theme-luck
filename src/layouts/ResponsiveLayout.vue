<template>
  <component :is="currentLayout" />
</template>

<script setup lang="ts">
import { shallowRef, onMounted, onUnmounted } from 'vue'
import { shouldUseMobileLayout, watchDeviceChange } from '@/utils/deviceDetection'
import DashboardLayout from './DashboardLayout.vue'
import MobileDashboardLayout from './MobileDashboardLayout.vue'

// 当前使用的布局组件 - 使用 shallowRef 避免组件被转换为响应式对象
const currentLayout = shallowRef(shouldUseMobileLayout() ? MobileDashboardLayout : DashboardLayout)

let unwatchDevice: (() => void) | null = null

onMounted(() => {
  // 监听设备变化，动态切换布局
  unwatchDevice = watchDeviceChange((useMobile: boolean) => {
    currentLayout.value = useMobile ? MobileDashboardLayout : DashboardLayout
  })
})

onUnmounted(() => {
  if (unwatchDevice) {
    unwatchDevice()
  }
})
</script>
