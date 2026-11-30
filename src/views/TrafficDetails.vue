<template>
  <div class="traffic-details-page">
    <n-grid :cols="1" :x-gap="24" :y-gap="24">
      <!-- 概览统计 -->
      <n-grid-item>
        <!-- 桌面端：4列网格 -->
        <div class="desktop-stats">
          <n-grid :cols="4" :x-gap="16" responsive="screen">
          <n-grid-item>
            <n-card>
              <div v-if="initialLoading" class="stat-loading">
                <n-skeleton height="60px" />
              </div>
              <n-statistic v-else label="今日流量" :value="Number((todayTraffic || 0).toFixed(2))">
                <template #prefix>
                  <n-icon color="#18a058">
                    <svg viewBox="0 0 24 24">
                      <path fill="currentColor" d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
                    </svg>
                  </n-icon>
                </template>
                <template #suffix>
                  <span style="color: #666; font-size: 14px;">GB</span>
                </template>
              </n-statistic>
            </n-card>
          </n-grid-item>
          
          <n-grid-item>
            <n-card>
              <div v-if="initialLoading" class="stat-loading">
                <n-skeleton height="60px" />
              </div>
              <n-statistic v-else label="本月流量" :value="Number((monthTraffic || 0).toFixed(2))">
                <template #prefix>
                  <n-icon color="#2080f0">
                    <svg viewBox="0 0 24 24">
                      <path fill="currentColor" d="M19 3h-1V1h-2v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V8h14v11zM7 10h5v5H7z"/>
                    </svg>
                  </n-icon>
                </template>
                <template #suffix>
                  <span style="color: #666; font-size: 14px;">GB</span>
                </template>
              </n-statistic>
            </n-card>
          </n-grid-item>

          <n-grid-item>
            <n-card>
              <div v-if="initialLoading" class="stat-loading">
                <n-skeleton height="60px" />
              </div>
              <n-statistic v-else label="剩余流量" :value="Number((remainingTraffic || 0).toFixed(2))">
                <template #prefix>
                  <n-icon color="#f0a020">
                    <svg viewBox="0 0 24 24">
                      <path fill="currentColor" d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm5 11h-4v4h-2v-4H7v-2h4V7h2v4h4v2z"/>
                    </svg>
                  </n-icon>
                </template>
                <template #suffix>
                  <span style="color: #666; font-size: 14px;">GB</span>
                </template>
              </n-statistic>
            </n-card>
          </n-grid-item>

          <n-grid-item>
            <n-card>
              <div v-if="initialLoading" class="stat-loading">
                <n-skeleton height="60px" />
              </div>
              <n-statistic v-else label="总流量" :value="Number((totalTraffic || 0).toFixed(2))">
                <template #prefix>
                  <n-icon color="#d03050">
                    <svg viewBox="0 0 24 24">
                      <path fill="currentColor" d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                    </svg>
                  </n-icon>
                </template>
                <template #suffix>
                  <span style="color: #666; font-size: 14px;">GB</span>
                </template>
              </n-statistic>
            </n-card>
          </n-grid-item>
          </n-grid>
        </div>

        <!-- 移动端：横向显示 -->
        <div class="mobile-stats">
          <div class="mobile-stats-container">
            <div v-if="initialLoading" class="mobile-stats-loading">
              <n-skeleton height="80px" />
            </div>
            <div v-else class="stats-vertical">
              <div class="stat-row primary">
                <div class="stat-icon">
                  <n-icon size="20" color="#18a058">
                    <svg viewBox="0 0 24 24">
                      <path fill="currentColor" d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
                    </svg>
                  </n-icon>
                </div>
                <div class="stat-info">
                  <span class="stat-label">今日流量</span>
                  <span class="stat-value">{{ Number((todayTraffic || 0).toFixed(2)) }} GB</span>
                </div>
              </div>

              <div class="stat-row">
                <div class="stat-icon">
                  <n-icon size="18" color="#2080f0">
                    <svg viewBox="0 0 24 24">
                      <path fill="currentColor" d="M19 3h-1V1h-2v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V8h14v11zM7 10h5v5H7z"/>
                    </svg>
                  </n-icon>
                </div>
                <div class="stat-info">
                  <span class="stat-label">本月流量</span>
                  <span class="stat-value">{{ Number((monthTraffic || 0).toFixed(2)) }} GB</span>
                </div>
              </div>

              <div class="stat-row">
                <div class="stat-icon">
                  <n-icon size="18" color="#f0a020">
                    <svg viewBox="0 0 24 24">
                      <path fill="currentColor" d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm5 11h-4v4h-2v-4H7v-2h4V7h2v4h4v2z"/>
                    </svg>
                  </n-icon>
                </div>
                <div class="stat-info">
                  <span class="stat-label">剩余流量</span>
                  <span class="stat-value">{{ Number((remainingTraffic || 0).toFixed(2)) }} GB</span>
                </div>
              </div>

              <div class="stat-row">
                <div class="stat-icon">
                  <n-icon size="18" color="#d03050">
                    <svg viewBox="0 0 24 24">
                      <path fill="currentColor" d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                    </svg>
                  </n-icon>
                </div>
                <div class="stat-info">
                  <span class="stat-label">总流量</span>
                  <span class="stat-value">{{ Number((totalTraffic || 0).toFixed(2)) }} GB</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </n-grid-item>

      <!-- 流量使用趋势图表 -->
      <n-grid-item>
        <n-card title="流量使用趋势">
          <!-- 桌面端图表 -->
          <div class="desktop-chart">
            <div v-if="initialLoading || chartLoading" class="chart-loading">
              <n-spin size="large" />
              <p>{{ initialLoading ? '正在加载图表数据...' : '流量数据加载中...' }}</p>
            </div>
            <div ref="chartRef" class="chart" style="height: 400px;" :style="{ display: (initialLoading || chartLoading) ? 'none' : 'block' }"></div>
          </div>

          <!-- 移动端专用简化图表 -->
          <div class="mobile-chart">
            <div v-if="initialLoading || chartLoading" class="mobile-chart-loading">
              <n-spin size="small" />
              <span>加载中...</span>
            </div>
            <div v-else class="simple-chart">
              <div class="chart-header">
                <span class="chart-title">最近7天流量</span>
                <span class="chart-total">总计: {{ formatTraffic(getRecentTotal()) }}</span>
              </div>
              <div class="chart-bars">
                <div
                  v-for="(item, index) in getRecentData()"
                  :key="index"
                  class="bar-item"
                >
                  <div class="bar-container">
                    <div
                      class="bar upload"
                      :style="{ height: `${getBarHeight(item.upload)}%` }"
                    ></div>
                    <div
                      class="bar download"
                      :style="{ height: `${getBarHeight(item.download)}%` }"
                    ></div>
                  </div>
                  <div class="bar-label">{{ item.date }}</div>
                  <div class="bar-value">{{ formatTraffic(item.total) }}</div>
                </div>
              </div>
              <div class="chart-legend">
                <div class="legend-item">
                  <div class="legend-color upload"></div>
                  <span>上传</span>
                </div>
                <div class="legend-item">
                  <div class="legend-color download"></div>
                  <span>下载</span>
                </div>
              </div>
            </div>
          </div>
        </n-card>
      </n-grid-item>

      <!-- 流量明细表格 -->
      <n-grid-item>
        <n-card title="流量明细记录">
          <template #header-extra>
            <n-space>
              <n-date-picker
                v-model:value="dateRange"
                type="daterange"
                clearable
                @update:value="handleDateChange"
                :disabled="initialLoading"
              />
              <n-button @click="refreshData" :loading="loading" :disabled="initialLoading">
                刷新数据
              </n-button>
            </n-space>
          </template>

          <!-- 初始加载状态 -->
          <div v-if="initialLoading" class="initial-loading">
            <n-spin size="large" />
            <p>正在加载流量数据表...</p>
          </div>

          <!-- 桌面端数据表格 -->
          <div v-else class="desktop-table">
            <n-data-table
              :columns="columns"
              :data="trafficData"
              :loading="loading"
              :pagination="pagination"
              :row-key="(row: any) => row.id"
              class="traffic-table"
            />
          </div>

          <!-- 移动端卡片列表 -->
          <div class="mobile-records">
            <div v-if="loading" class="mobile-records-loading">
              <n-spin size="small" />
              <span>加载中...</span>
            </div>
            <div v-else-if="trafficData.length === 0" class="mobile-records-empty">
              <div class="empty-icon">📊</div>
              <div class="empty-text">暂无流量记录</div>
            </div>
            <div v-else class="records-list">
              <div
                v-for="(record, index) in paginatedMobileData"
                :key="index"
                class="record-card"
              >
                <div class="record-header">
                  <div class="record-time">
                    {{ formatRecordTime(record.record_at) }}
                  </div>
                  <div class="record-rate">{{ record.server_rate }}x</div>
                </div>
                <div class="record-content">
                  <div class="traffic-row">
                    <div class="traffic-type upload">
                      <div class="type-icon">↑</div>
                      <div class="type-info">
                        <span class="type-label">上传</span>
                        <span class="type-value">{{ formatBytes(record.u) }}</span>
                      </div>
                    </div>
                    <div class="traffic-type download">
                      <div class="type-icon">↓</div>
                      <div class="type-info">
                        <span class="type-label">下载</span>
                        <span class="type-value">{{ formatBytes(record.d) }}</span>
                      </div>
                    </div>
                  </div>
                  <div class="record-total">
                    <span class="total-label">总计</span>
                    <span class="total-value">{{ formatBytes(record.u + record.d) }}</span>
                  </div>
                </div>
              </div>

              <!-- 移动端分页 -->
              <div v-if="trafficData.length > mobilePageSize" class="mobile-pagination">
                <n-pagination
                  v-model:page="mobilePage"
                  :page-count="Math.ceil(trafficData.length / mobilePageSize)"
                  :page-size="mobilePageSize"
                  size="small"
                  show-quick-jumper
                />
              </div>
            </div>
          </div>
        </n-card>
      </n-grid-item>
    </n-grid>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, nextTick, computed } from 'vue'
import { useMessage } from '@/composables/useToast'
import type { DataTableColumns } from 'naive-ui'
import * as echarts from 'echarts'
import { apiClient } from '@/api/client'
import type { TrafficLog } from '@/api/client'

const message = useMessage()

// 响应式状态
const loading = ref(false)
const chartLoading = ref(true) // 图表初始状态为加载中
const initialLoading = ref(true) // 初始加载状态
const chartRef = ref<HTMLElement>()
const dateRange = ref<[number, number] | null>(null)

// 统计数据
const todayTraffic = ref(0)
const monthTraffic = ref(0)
const remainingTraffic = ref(0)
const totalTraffic = ref(0)

// 流量明细数据
const trafficData = ref<TrafficLog[]>([])
const chartData = ref<TrafficLog[]>([])

// 移动端分页
const mobilePage = ref(1)
const mobilePageSize = 10

// 分页配置
const pagination = {
  page: 1,
  pageSize: 20,
  showSizePicker: true,
  pageSizes: [10, 20, 50, 100],
  onChange: (page: number) => {
    pagination.page = page
    loadTrafficData()
  },
  onUpdatePageSize: (pageSize: number) => {
    pagination.pageSize = pageSize
    pagination.page = 1
    loadTrafficData()
  }
}

// 表格列定义
const columns: DataTableColumns = [
  {
    title: '记录时间',
    key: 'record_at',
    width: 150,
    render: (row: any) => {
      return new Date(row.record_at * 1000).toLocaleDateString()
    }
  },
  {
    title: '实际上行',
    key: 'upload',
    width: 120,
    render: (row: any) => {
      // 显示原始上传流量
      const upload = row.u / 1024 / 1024 / 1024
      return `${upload.toFixed(3)} GB`
    }
  },
  {
    title: '实际下行',
    key: 'download',
    width: 120,
    render: (row: any) => {
      // 显示原始下载流量
      const download = row.d / 1024 / 1024 / 1024
      return `${download.toFixed(3)} GB`
    }
  },
  {
    title: '扣费流量',
    key: 'total',
    width: 120,
    render: (row: any) => {
      // 扣费流量 = 原始流量 × 倍率
      const total = ((row.u + row.d) * (row.server_rate || 1)) / 1024 / 1024 / 1024
      return `${total.toFixed(3)} GB`
    }
  },
  {
    title: '服务器倍率',
    key: 'server_rate',
    width: 100,
    render: (row: any) => {
      return `${row.server_rate}x`
    }
  }
]

// 加载统计数据
const loadStatistics = async () => {
  try {
    // 获取订阅信息（包含u和d字段）
    const subscribeInfo = await apiClient.getSubscribeInfo()

    // 计算流量数据（字节转GB）
    const usedTrafficGB = ((subscribeInfo.u || 0) + (subscribeInfo.d || 0)) / 1024 / 1024 / 1024
    const totalTrafficGB = (subscribeInfo.transfer_enable || 0) / 1024 / 1024 / 1024  // 总配额
    const remainingTrafficGB = Math.max(0, totalTrafficGB - usedTrafficGB)

    // 从流量日志计算今日和本月流量
    const logs = await apiClient.getTrafficLog()
    const now = new Date()

    // 获取今天的开始时间戳（00:00:00）
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime() / 1000

    // 获取本月的开始时间戳
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).getTime() / 1000

    let todayUsage = 0
    let monthUsage = 0

    logs.forEach(log => {
      // 扣费流量 = 原始流量 × 倍率
      const logTraffic = ((log.u + log.d) * (log.server_rate || 1)) / 1024 / 1024 / 1024

      // 统计今日流量（从今天00:00:00开始）
      if (log.record_at >= todayStart) {
        todayUsage += logTraffic
      }

      // 统计本月流量
      if (log.record_at >= monthStart) {
        monthUsage += logTraffic
      }
    })

    // 更新统计数据（确保数值有效）
    todayTraffic.value = isNaN(todayUsage) ? 0 : todayUsage
    monthTraffic.value = isNaN(monthUsage) ? 0 : monthUsage
    remainingTraffic.value = isNaN(remainingTrafficGB) ? 0 : remainingTrafficGB
    totalTraffic.value = isNaN(totalTrafficGB) ? 0 : totalTrafficGB  // 总配额，不是已使用流量

  } catch (error) {
    message.error('加载统计数据失败')
  }
}

// 加载流量明细数据
const loadTrafficData = async () => {
  loading.value = true
  try {
    const logs = await apiClient.getTrafficLog()

    // 根据日期范围过滤数据
    let filteredLogs = logs
    if (dateRange.value) {
      const [startTime, endTime] = dateRange.value
      filteredLogs = logs.filter(log => {
        const logTime = log.record_at * 1000
        return logTime >= startTime && logTime <= endTime
      })
    }

    // 按时间倒序排列
    filteredLogs.sort((a, b) => b.record_at - a.record_at)

    trafficData.value = filteredLogs
    chartData.value = logs // 图表使用全部数据

  } catch (error) {
    message.error('加载流量明细失败')
  } finally {
    loading.value = false
  }
}

// 初始化图表
const initChart = async () => {
  if (!chartRef.value) {
    chartLoading.value = false
    return
  }

  // 如果不是初始加载，则设置图表加载状态
  if (!initialLoading.value) {
    chartLoading.value = true
  }
  try {
    const chart = echarts.init(chartRef.value)

    // 处理图表数据
    const processedData = processChartData(chartData.value)


    const option = {
      title: {
        text: `流量使用趋势 (最近30天)`,
        textStyle: {
          fontSize: 16,
          fontWeight: 'normal'
        }
      },
      tooltip: {
        trigger: 'axis',
        formatter: function(params: any) {
          let result = params[0].name + '<br/>'
          params.forEach((item: any) => {
            result += `${item.seriesName}: ${item.value.toFixed(2)} GB<br/>`
          })
          return result
        }
      },
      legend: {
        data: ['上传流量', '下载流量'],
        top: 30
      },
      grid: {
        left: '3%',
        right: '4%',
        bottom: '3%',
        top: '15%',
        containLabel: true
      },
      xAxis: {
        type: 'category',
        boundaryGap: false,
        data: processedData.dates,
        axisLabel: {
          interval: 4, // 每5个标签显示一个，避免过于密集
          rotate: 0,
          formatter: function(value: string) {
            return value
          }
        }
      },
      yAxis: {
        type: 'value',
        name: '流量 (GB)',
        axisLabel: {
          formatter: '{value} GB'
        }
      },
      series: [
        {
          name: '上传流量',
          type: 'line',
          smooth: true,
          itemStyle: {
            color: '#ff6b6b'
          },
          areaStyle: {
            color: {
              type: 'linear',
              x: 0,
              y: 0,
              x2: 0,
              y2: 1,
              colorStops: [{
                offset: 0, color: 'rgba(255, 107, 107, 0.3)'
              }, {
                offset: 1, color: 'rgba(255, 107, 107, 0.1)'
              }]
            }
          },
          data: processedData.uploadData
        },
        {
          name: '下载流量',
          type: 'line',
          smooth: true,
          itemStyle: {
            color: '#4facfe'
          },
          areaStyle: {
            color: {
              type: 'linear',
              x: 0,
              y: 0,
              x2: 0,
              y2: 1,
              colorStops: [{
                offset: 0, color: 'rgba(79, 172, 254, 0.3)'
              }, {
                offset: 1, color: 'rgba(79, 172, 254, 0.1)'
              }]
            }
          },
          data: processedData.downloadData
        }
      ]
    }

    chart.setOption(option)

    // 确保图表正确渲染
    setTimeout(() => {
      chart.resize()
    }, 50)

    // 响应式调整
    const resizeHandler = () => {
      chart.resize()
    }
    window.addEventListener('resize', resizeHandler)

    // 组件卸载时清理
    // TODO: 在组件卸载时移除事件监听器

  } catch (error) {
    message.error('初始化图表失败')
  } finally {
    chartLoading.value = false
  }
}

// 处理图表数据
const processChartData = (logs: TrafficLog[]) => {
  // 按日期分组统计流量
  const dailyStats: { [key: string]: { upload: number, download: number } } = {}

  logs.forEach(log => {
    const date = new Date(log.record_at * 1000)
    const dateKey = `${date.getMonth() + 1}/${date.getDate()}`

    if (!dailyStats[dateKey]) {
      dailyStats[dateKey] = { upload: 0, download: 0 }
    }

    dailyStats[dateKey].upload += log.u / 1024 / 1024 / 1024
    dailyStats[dateKey].download += log.d / 1024 / 1024 / 1024
  })

  // 生成最近30天的数据
  const dates: string[] = []
  const uploadData: number[] = []
  const downloadData: number[] = []

  // 修复日期计算：从29天前到今天
  for (let i = 29; i >= 0; i--) {
    const date = new Date()
    date.setDate(date.getDate() - i)
    const month = date.getMonth() + 1
    const day = date.getDate()
    const dateKey = `${month}/${day}`

    // 为图表显示生成更清晰的日期格式
    let displayDate = `${month}/${day}`
    // 如果是月初或每5天，显示更详细的信息
    if (day === 1 || i % 5 === 0) {
      displayDate = `${month}月${day}日`
    }

    dates.push(displayDate)
    uploadData.push(dailyStats[dateKey]?.upload || 0)
    downloadData.push(dailyStats[dateKey]?.download || 0)
  }



  return { dates, uploadData, downloadData }
}

// 处理日期范围变化
const handleDateChange = () => {
  loadTrafficData()
}

// 刷新数据
const refreshData = () => {
  loadStatistics()
  loadTrafficData()
  initChart()
}

// 格式化流量
const formatTraffic = (bytes: number) => {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

// 获取最近7天数据（移动端图表用）
const getRecentData = () => {
  const recent = trafficData.value.slice(0, 7).reverse()
  return recent.map(item => {
    const date = new Date(item.record_at * 1000)
    const now = new Date()
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
    const recordDate = new Date(date.getFullYear(), date.getMonth(), date.getDate())

    let dateLabel = ''
    if (recordDate.getTime() === today.getTime()) {
      dateLabel = '今天'
    } else {
      const yesterday = new Date(today.getTime() - 24 * 60 * 60 * 1000)
      if (recordDate.getTime() === yesterday.getTime()) {
        dateLabel = '昨天'
      } else {
        dateLabel = `${date.getMonth() + 1}/${date.getDate()}`
      }
    }

    return {
      date: dateLabel,
      upload: item.u * (item.server_rate || 1),
      download: item.d * (item.server_rate || 1),
      total: (item.u + item.d) * (item.server_rate || 1)
    }
  })
}

// 获取最近总流量
const getRecentTotal = () => {
  const recent = trafficData.value.slice(0, 7)
  return recent.reduce((total, item) => total + (item.u + item.d) * (item.server_rate || 1), 0)
}

// 计算柱状图高度百分比
const getBarHeight = (bytes: number) => {
  const recentData = getRecentData()
  if (recentData.length === 0) return 0

  const maxValue = Math.max(...recentData.map(item => Math.max(item.upload, item.download)))
  if (maxValue === 0) return 0

  return Math.max((bytes / maxValue) * 100, 2) // 最小2%确保可见
}

// 移动端分页数据
const paginatedMobileData = computed(() => {
  const start = (mobilePage.value - 1) * mobilePageSize
  const end = start + mobilePageSize
  return trafficData.value.slice(start, end)
})

// 格式化记录时间
const formatRecordTime = (timestamp: number) => {
  const date = new Date(timestamp * 1000)
  const now = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const recordDate = new Date(date.getFullYear(), date.getMonth(), date.getDate())

  if (recordDate.getTime() === today.getTime()) {
    return `今天 ${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`
  } else {
    const yesterday = new Date(today.getTime() - 24 * 60 * 60 * 1000)
    if (recordDate.getTime() === yesterday.getTime()) {
      return `昨天 ${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`
    } else {
      return `${date.getMonth() + 1}月${date.getDate()}日 ${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`
    }
  }
}

// 格式化字节数
const formatBytes = (bytes: number) => {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  const value = parseFloat((bytes / Math.pow(k, i)).toFixed(i >= 2 ? 1 : 0))
  return `${value} ${sizes[i]}`
}

// 组件挂载
onMounted(async () => {
  try {
    await loadStatistics()
    await loadTrafficData()
    // 确保DOM完全渲染后再初始化图表
    await nextTick()
  } finally {
    // 先关闭初始加载状态，让图表容器显示
    initialLoading.value = false
    // 然后初始化图表
    await nextTick()
    setTimeout(async () => {
      await initChart()
    }, 100)
  }
})
</script>

<style scoped>
.traffic-details-page {
  padding: 0;
}

.chart-container {
  position: relative;
}

.chart-loading {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 400px;
  gap: 16px;
}

.initial-loading {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 300px;
  gap: 16px;
  color: #666;
}

.initial-loading p {
  margin: 0;
  font-size: 16px;
}

.stat-loading {
  padding: 16px 0;
}

.chart-loading p {
  color: #666;
  margin: 0;
}

.traffic-table {
  margin-top: 16px;
}

/* 移动端显示控制 */
.desktop-stats,
.desktop-chart,
.desktop-table {
  display: block;
}

.mobile-stats,
.mobile-chart,
.mobile-records {
  display: none;
}

/* 强制移动端显示 - 用于调试 */
@media (max-width: 768px) {
  .desktop-stats,
  .desktop-chart,
  .desktop-table {
    display: none !important;
  }

  .mobile-stats,
  .mobile-chart,
  .mobile-records {
    display: block !important;
  }
}

/* 移动端横向统计样式 */
.mobile-stats-container {
  background: white;
  border-radius: 12px;
  padding: 16px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  border: 1px solid rgba(0, 0, 0, 0.05);
}

.mobile-stats-loading {
  padding: 20px 0;
}

.stats-vertical {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.stat-row {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 0;
}

.stat-row.primary {
  padding: 12px 0;
  border-bottom: 1px solid rgba(0, 0, 0, 0.05);
  margin-bottom: 4px;
}

.stat-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: 8px;
  background: rgba(99, 102, 241, 0.1);
  flex-shrink: 0;
}

.stat-row.primary .stat-icon {
  width: 36px;
  height: 36px;
  background: rgba(24, 160, 88, 0.1);
}

.stat-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex: 1;
  min-width: 0;
}

.stat-label {
  font-size: 14px;
  color: #64748b;
  font-weight: 500;
}

.stat-value {
  font-size: 14px;
  font-weight: 600;
  color: #1e293b;
}

.stat-row.primary .stat-label {
  font-size: 16px;
  font-weight: 600;
  color: #1e293b;
}

.stat-row.primary .stat-value {
  font-size: 16px;
  font-weight: 700;
  color: #18a058;
}

/* 移动端简化图表样式 */
.mobile-chart-loading {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 20px;
  color: #64748b;
  font-size: 14px;
}

.simple-chart {
  padding: 16px;
}

.chart-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.chart-title {
  font-size: 16px;
  font-weight: 600;
  color: #1e293b;
}

.chart-total {
  font-size: 12px;
  color: #64748b;
  background: rgba(99, 102, 241, 0.1);
  padding: 4px 8px;
  border-radius: 6px;
}

.chart-bars {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  height: 120px;
  margin-bottom: 16px;
  padding: 0 8px;
}

.bar-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
}

.bar-container {
  display: flex;
  align-items: flex-end;
  justify-content: center;
  gap: 2px;
  height: 80px;
  width: 100%;
  max-width: 24px;
}

.bar {
  width: 8px;
  border-radius: 2px 2px 0 0;
  min-height: 2px;
  transition: all 0.3s ease;
}

.bar.upload {
  background: linear-gradient(to top, #ff6b6b, #ff8e8e);
}

.bar.download {
  background: linear-gradient(to top, #4facfe, #74c0fc);
}

.bar-label {
  font-size: 10px;
  color: #64748b;
  text-align: center;
  white-space: nowrap;
}

.bar-value {
  font-size: 9px;
  color: #94a3b8;
  text-align: center;
  font-weight: 500;
}

.chart-legend {
  display: flex;
  justify-content: center;
  gap: 16px;
  padding-top: 12px;
  border-top: 1px solid rgba(0, 0, 0, 0.05);
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: #64748b;
}

.legend-color {
  width: 12px;
  height: 8px;
  border-radius: 2px;
}

.legend-color.upload {
  background: linear-gradient(to right, #ff6b6b, #ff8e8e);
}

.legend-color.download {
  background: linear-gradient(to right, #4facfe, #74c0fc);
}

/* 移动端记录列表样式 */
.mobile-records-loading,
.mobile-records-empty {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 40px 20px;
  color: #64748b;
  font-size: 14px;
}

.mobile-records-empty {
  flex-direction: column;
}

.empty-icon {
  font-size: 32px;
  margin-bottom: 8px;
}

.empty-text {
  font-size: 14px;
}

.records-list {
  padding: 16px;
}

.record-card {
  background: white;
  border-radius: 12px;
  padding: 16px;
  margin-bottom: 12px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  border: 1px solid rgba(0, 0, 0, 0.05);
  transition: all 0.2s ease;
}

.record-card:last-child {
  margin-bottom: 0;
}

.record-card:active {
  transform: scale(0.98);
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.15);
}

.record-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
  padding-bottom: 8px;
  border-bottom: 1px solid rgba(0, 0, 0, 0.05);
}

.record-time {
  font-size: 14px;
  font-weight: 600;
  color: #1e293b;
}

.record-rate {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 4px 8px;
  border-radius: 6px;
  font-size: 11px;
  font-weight: 600;
}

.record-content {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.traffic-row {
  display: flex;
  gap: 16px;
}

.traffic-type {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: 1;
}

.type-icon {
  width: 24px;
  height: 24px;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  font-weight: 600;
  color: white;
}

.traffic-type.upload .type-icon {
  background: linear-gradient(135deg, #ff6b6b, #ff8e8e);
}

.traffic-type.download .type-icon {
  background: linear-gradient(135deg, #4facfe, #74c0fc);
}

.type-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.type-label {
  font-size: 11px;
  color: #64748b;
  font-weight: 500;
}

.type-value {
  font-size: 13px;
  font-weight: 600;
  color: #1e293b;
}

.record-total {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 8px;
  border-top: 1px solid rgba(0, 0, 0, 0.05);
}

.total-label {
  font-size: 12px;
  color: #64748b;
  font-weight: 500;
}

.total-value {
  font-size: 14px;
  font-weight: 700;
  color: #1e293b;
}

.mobile-pagination {
  display: flex;
  justify-content: center;
  margin-top: 20px;
  padding: 16px 0;
}

/* 响应式设计 */
@media (max-width: 768px) {
  :deep(.n-grid) {
    grid-template-columns: 1fr !important;
  }

  .chart {
    height: 300px !important;
  }

  /* 隐藏移动端不需要的控件 */
  :deep(.n-card-header__extra) {
    display: none !important;
  }
}

/* 统计卡片样式优化 */
:deep(.n-statistic .n-statistic-value) {
  font-weight: 600;
}

:deep(.n-statistic .n-statistic-label) {
  font-size: 14px;
  color: #666;
}

/* 表格样式优化 */
:deep(.n-data-table-tbody .n-data-table-tr:hover) {
  background-color: rgba(24, 160, 88, 0.05);
}
</style>
