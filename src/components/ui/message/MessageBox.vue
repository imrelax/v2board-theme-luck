<template>
  <div 
    v-if="show" 
    :class="getMessageClass(severity)"
    class="p-4 rounded-lg border-l-4 flex items-center transition-all duration-300"
    style="box-shadow: 0 2px 8px rgba(0,0,0,0.1);"
  >
    <i :class="getMessageIcon(severity)" class="mr-3 text-lg"></i>
    <span class="flex-1">{{ content }}</span>
    <button 
      v-if="closable"
      @click="$emit('close')"
      class="ml-3 text-gray-500 hover:text-gray-700 transition-colors"
    >
      <i class="pi pi-times"></i>
    </button>
  </div>
</template>

<script setup lang="ts">
interface Props {
  show: boolean
  severity: 'success' | 'error' | 'info' | 'warn'
  content: string
  closable?: boolean
}

defineProps<Props>()

defineEmits<{
  close: []
}>()

// 获取消息图标
const getMessageIcon = (severity: string) => {
  const iconMap = {
    'success': 'pi pi-check-circle',
    'error': 'pi pi-times-circle',
    'info': 'pi pi-info-circle',
    'warn': 'pi pi-exclamation-triangle'
  }
  return iconMap[severity as keyof typeof iconMap] || 'pi pi-info-circle'
}

// 获取消息样式类
const getMessageClass = (severity: string) => {
  const classMap = {
    'success': 'bg-green-50 border-green-500 text-green-800',
    'error': 'bg-red-50 border-red-500 text-red-800',
    'info': 'bg-blue-50 border-blue-500 text-blue-800',
    'warn': 'bg-yellow-50 border-yellow-500 text-yellow-800'
  }
  return classMap[severity as keyof typeof classMap] || 'bg-blue-50 border-blue-500 text-blue-800'
}
</script>
