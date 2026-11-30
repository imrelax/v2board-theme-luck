<!-- Malio主题 - 统计展示组件 -->
<template>
  <div class="callout container">
    <div class="row">
      <!-- 左侧描述文字 -->
      <div class="col-md-6 col-12 mb-4 mb-lg-0">
        <div class="text-job text-muted text-14">{{ tString('malio.callout.subtitle') }}</div>
        <div class="h1 mb-0 font-weight-bold mt-1" style="font-size: 2rem;">{{ tString('malio.callout.title') }}</div>
      </div>

      <!-- 节点数量 -->
      <div class="col-4 col-md-2 text-center">
        <div class="h2 font-weight-bold">{{ isLoadingStats ? '...' : formatNumber(stats.servers) }}+</div>
        <div class="text-uppercase font-weight-bold ls-2 text-primary">{{ tString('malio.callout.servers') }}</div>
      </div>

      <!-- 地区数量 -->
      <div class="col-4 col-md-2 text-center">
        <div class="h2 font-weight-bold">{{ isLoadingStats ? '...' : formatNumber(stats.regions) }}+</div>
        <div class="text-uppercase font-weight-bold ls-2 text-primary">{{ tString('malio.callout.regions') }}</div>
      </div>

      <!-- 用户数量 -->
      <div class="col-4 col-md-2 text-center">
        <div class="h2 font-weight-bold">{{ isLoadingStats ? '...' : formatNumber(stats.users) }}+</div>
        <div class="text-uppercase font-weight-bold ls-2 text-primary">{{ tString('malio.callout.users') }}</div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useGlobalI18n } from '@/locales'

// {{ AURA-X: Add - 导入多语言支持. Confirmed via zhi___(ID:1737035400). }}
const { tString } = useGlobalI18n()

// 响应式状态
const isLoadingStats = ref(false)
const statsError = ref<string | null>(null)

// 统计数据
const stats = ref({
  servers: 0,
  regions: 0,
  users: 0
})

// API统计数据
const apiStats = ref({
  total_nodes: 0,
  total_countries: 0,
  total_users: 0
})

// 默认目标数据（作为后备）
const defaultTargetStats = {
  servers: 100,
  regions: 25,
  users: 6500
}

// API调用函数
const fetchGuestStats = async () => {
  isLoadingStats.value = true
  statsError.value = null

  try {
    // console.log('[MalioCallout] 开始获取统计数据...')

    const response = await fetch('/api/guest/stats')
    const result = await response.json()

    if (!response.ok) {
      throw new Error(result.message || `HTTP ${response.status}`)
    }

    if (result.success && result.data) {
      // console.log('[MalioCallout] 成功获取统计数据:', result.data)
      apiStats.value = {
        total_nodes: result.data.total_nodes || 100,
        total_countries: result.data.total_countries || 25,
        total_users: result.data.total_users || 6500
      }

      // 使用API数据启动动画
      startAnimationWithApiData()
    } else {
      throw new Error(result.message || '获取统计数据失败')
    }
  } catch (error: any) {
    // console.warn('[MalioCallout] 获取统计数据失败:', error)
    statsError.value = error.message || '获取统计数据失败'

    // 使用默认数据启动动画
    startAnimationWithDefaultData()
  } finally {
    isLoadingStats.value = false
  }
}

// 数字动画效果
const animateNumber = (key: keyof typeof stats.value, target: number, duration: number = 2000) => {
  const start = 0
  const increment = target / (duration / 16) // 60fps
  let current = start

  const timer = setInterval(() => {
    current += increment
    if (current >= target) {
      current = target
      clearInterval(timer)
    }
    stats.value[key] = Math.floor(current)
  }, 16)
}

// 使用API数据启动动画
const startAnimationWithApiData = () => {
  setTimeout(() => {
    animateNumber('servers', apiStats.value.total_nodes, 1500)
  }, 200)

  setTimeout(() => {
    animateNumber('regions', apiStats.value.total_countries, 1800)
  }, 400)

  setTimeout(() => {
    animateNumber('users', apiStats.value.total_users, 2200)
  }, 600)
}

// 使用默认数据启动动画
const startAnimationWithDefaultData = () => {
  setTimeout(() => {
    animateNumber('servers', defaultTargetStats.servers, 1500)
  }, 200)

  setTimeout(() => {
    animateNumber('regions', defaultTargetStats.regions, 1800)
  }, 400)

  setTimeout(() => {
    animateNumber('users', defaultTargetStats.users, 2200)
  }, 600)
}

// 格式化数字显示
const formatNumber = (num: number): string => {
  if (num >= 10000) {
    return (num / 1000).toFixed(0) + 'K'
  }
  return num.toString()
}

onMounted(() => {
  // 获取统计数据
  fetchGuestStats()
})
</script>

<style scoped>
.callout {
  padding: 80px 0;
  background-color: #fff;
}

.text-job {
  font-size: 14px;
  letter-spacing: 2px;
}

.text-14 {
  font-size: 14px !important;
  letter-spacing: 2px;
}

.text-muted {
  color: #6c757d !important;
}

.font-weight-bold {
  font-weight: 700 !important;
}

.ls-2 {
  letter-spacing: 2px;
}

.text-primary {
  color: #6777ef !important;
}

.text-uppercase {
  text-transform: uppercase !important;
}

.text-center {
  text-align: center !important;
}

.h1 {
  font-size: 2.5rem;
  font-weight: 300;
  line-height: 1.2;
}

.h2 {
  font-size: 2rem;
  font-weight: 500;
  line-height: 1.2;
}

.mt-1 {
  margin-top: 0.25rem !important;
}

.mb-0 {
  margin-bottom: 0 !important;
}

.mb-4 {
  margin-bottom: 1.5rem !important;
}

.mb-lg-0 {
  margin-bottom: 0 !important;
}

/* 响应式设计 */
@media (max-width: 991.98px) {
  .callout-section {
    padding: 60px 0;
  }
  
  .callout-card {
    padding: 1.5rem;
  }
  
  .callout-number {
    font-size: 2rem;
  }
}

@media (max-width: 767.98px) {
  .callout-section {
    padding: 40px 0;
  }
  
  .callout-card {
    flex-direction: column;
    text-align: center;
    padding: 2rem 1rem;
  }
  
  .callout-icon {
    margin-right: 0;
    margin-bottom: 1rem;
  }
  
  .callout-number {
    font-size: 2.5rem;
  }
}

/* 工具类 */
.row {
  display: flex;
  flex-wrap: wrap;
  margin-right: -15px;
  margin-left: -15px;
}

.col-lg-4,
.col-md-6,
.col-md-12 {
  position: relative;
  width: 100%;
  padding-right: 15px;
  padding-left: 15px;
}

@media (min-width: 768px) {
  .col-md-6 {
    flex: 0 0 50%;
    max-width: 50%;
  }
  
  .col-md-12 {
    flex: 0 0 100%;
    max-width: 100%;
  }
}

@media (min-width: 992px) {
  .col-lg-4 {
    flex: 0 0 33.333333%;
    max-width: 33.333333%;
  }
}

.bg-primary {
  background-color: #6777ef !important;
}

.bg-success {
  background-color: #63ed7a !important;
}

.bg-warning {
  background-color: #ffa426 !important;
}
</style>
