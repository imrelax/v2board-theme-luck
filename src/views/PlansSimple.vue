<template>
  <div class="plans-container">
    <h1>套餐页面测试</h1>
    <p>如果您能看到这个页面，说明路由工作正常</p>
    <n-button @click="goBack">返回</n-button>
    <n-button @click="testApi">测试API</n-button>
    
    <div v-if="plans.length > 0">
      <h2>套餐列表：</h2>
      <div v-for="plan in plans" :key="plan.id">
        <p>{{ plan.name }} - {{ formatTraffic(plan.transfer_enable) }}</p>
      </div>
    </div>
    
    <div v-else-if="loading">
      <p>加载中...</p>
    </div>
    
    <div v-else>
      <p>暂无套餐</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useMessage } from '@/composables/useToast'
import { apiClient, type Plan } from '@/api/client'

const router = useRouter()
const message = useMessage()

const loading = ref(false)
const plans = ref<Plan[]>([])

onMounted(() => {
  console.log('套餐页面已挂载')
  testApi()
})

const goBack = () => {
  router.push('/dashboard')
}

const testApi = async () => {
  loading.value = true
  try {
    console.log('开始获取套餐列表')
    plans.value = await apiClient.getPlans()
    console.log('获取到套餐列表:', plans.value)
    message.success('套餐加载成功')
  } catch (error) {
    console.error('获取套餐失败:', error)
    message.error('获取套餐失败')
  } finally {
    loading.value = false
  }
}

const formatTraffic = (bytes: number) => {
  if (!bytes) return '0 B'
  
  const units = ['B', 'KB', 'MB', 'GB', 'TB']
  let size = bytes
  let unitIndex = 0
  
  while (size >= 1024 && unitIndex < units.length - 1) {
    size /= 1024
    unitIndex++
  }
  
  return `${size.toFixed(2)} ${units[unitIndex]}`
}
</script>

<style scoped>
.plans-container {
  padding: 20px;
}
</style>
