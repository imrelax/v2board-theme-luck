<template>
  <div class="auto-speedlimit-config">
    <!-- 页面标题 -->
    <div class="page-header">
      <div class="header-content">
        <h1 class="page-title">自动限速管理</h1>
        <p class="page-description">
          基于用户流量使用情况自动调整限速，支持5级阈值配置和多种流量计算模式
        </p>
      </div>
    </div>

    <!-- 系统状态卡片 -->
    <div class="status-section">
      <div class="section-header">
        <h2 class="section-title">系统状态</h2>
        <div class="section-actions">
          <button class="btn btn-sm" @click="executeCheck" :disabled="executing">
            <n-icon v-if="!executing"><PlayIcon /></n-icon>
            <n-spin v-if="executing" size="small" />
            {{ executing ? '执行中...' : '手动执行检查' }}
          </button>
          <button class="btn-secondary btn-sm" @click="refreshStats" :disabled="loadingStats">
            <n-icon v-if="!loadingStats"><RefreshIcon /></n-icon>
            <n-spin v-if="loadingStats" size="small" />
            {{ loadingStats ? '刷新中...' : '刷新状态' }}
          </button>
        </div>
      </div>

      <div class="status-grid" v-if="!loadingConfig && !loadingStats">
        <div class="status-card">
          <div class="status-icon" :class="{ active: systemStats?.config_enabled }">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M12 2v10l3-3m-3 3l-3-3"/>
              <circle cx="12" cy="12" r="10"/>
            </svg>
          </div>
          <div class="status-content">
            <div class="status-label">功能状态</div>
            <div class="status-value" :class="{ active: systemStats?.config_enabled }">
              {{ systemStats?.config_enabled ? '已启用' : '已禁用' }}
            </div>
          </div>
        </div>

        <div class="status-card">
          <div class="status-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/>
              <circle cx="9" cy="7" r="4"/>
              <path d="M22 21v-2a4 4 0 0 0-3-3.87"/>
              <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
            </svg>
          </div>
          <div class="status-content">
            <div class="status-label">当前被限速用户</div>
            <div class="status-value">{{ systemStats?.current_limited_users || 0 }} 人</div>
          </div>
        </div>

        <div class="status-card">
          <div class="status-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M12 2v10l3-3m-3 3l-3-3"/>
              <circle cx="12" cy="12" r="10"/>
            </svg>
          </div>
          <div class="status-content">
            <div class="status-label">最近7天限速操作</div>
            <div class="status-value">{{ systemStats?.recent_stats?.limit_operations || 0 }} 次</div>
          </div>
        </div>

        <div class="status-card">
          <div class="status-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M9 11l3 3l8-8"/>
              <path d="M21 12c0 4.97-4.03 9-9 9s-9-4.03-9-9s4.03-9 9-9c1.51 0 2.93.37 4.18 1.03"/>
            </svg>
          </div>
          <div class="status-content">
            <div class="status-label">最近7天恢复操作</div>
            <div class="status-value">{{ systemStats?.recent_stats?.restore_operations || 0 }} 次</div>
          </div>
        </div>
      </div>

      <!-- 加载状态 -->
      <div v-if="loadingConfig || loadingStats" class="loading-container">
        <div class="loading-content">
          <n-spin size="large" />
          <div class="loading-text">
            {{ loadingConfig ? '正在加载配置...' : '正在加载统计数据...' }}
          </div>
        </div>
      </div>
    </div>

    <!-- 配置表单 -->
    <div class="config-section">
      <div class="section-header">
        <h2 class="section-title">配置管理</h2>
      </div>

      <div v-if="loadingConfig" class="config-loading">
        <n-spin size="large" />
        <div class="loading-text">正在加载配置...</div>
      </div>

      <n-form
        v-else
        ref="formRef"
        :model="formData"
        :rules="formRules"
        label-placement="left"
        label-width="120px"
        require-mark-placement="right-hanging"
      >
        <!-- 基本配置 -->
        <div class="basic-config-section">
          <h3 class="section-title">基本配置</h3>

          <div class="config-grid">
            <!-- 启用状态 -->
            <div class="config-item">
              <div class="config-label">
                <span class="label-text">启用状态</span>
                <span class="label-required">*</span>
              </div>
              <div class="config-control">
                <n-switch v-model:value="formData.enable" size="medium">
                  <template #checked>启用</template>
                  <template #unchecked>禁用</template>
                </n-switch>
              </div>
              <div class="config-help">
                启用后系统将每分钟自动检查用户流量并执行限速
              </div>
            </div>

            <!-- 流量计算模式 -->
            <div class="config-item">
              <div class="config-label">
                <span class="label-text">流量计算模式</span>
                <span class="label-required">*</span>
              </div>
              <div class="config-control">
                <n-radio-group v-model:value="formData.traffic_mode" size="medium">
                  <div class="radio-options">
                    <n-radio value="daily" class="radio-option">
                      <span class="radio-label">当日流量</span>
                    </n-radio>
                    <n-radio value="total" class="radio-option">
                      <span class="radio-label">总流量</span>
                    </n-radio>
                    <n-radio value="both" class="radio-option">
                      <span class="radio-label">双重检查</span>
                    </n-radio>
                  </div>
                </n-radio-group>
              </div>
              <div class="config-help">
                <div class="help-options">
                  <div class="help-option">
                    <strong>当日流量：</strong>基于今日使用流量计算
                  </div>
                  <div class="help-option">
                    <strong>总流量：</strong>基于总使用流量计算
                  </div>
                  <div class="help-option">
                    <strong>双重检查：</strong>取最严格的限制
                  </div>
                </div>
              </div>
            </div>

            <!-- 每日流量计算基准 -->
            <div
              class="config-item"
              v-show="formData.traffic_mode === 'daily' || formData.traffic_mode === 'both'"
            >
              <div class="config-label">
                <span class="label-text">每日流量计算基准</span>
                <span class="label-required">*</span>
              </div>
              <div class="config-control">
                <n-radio-group v-model:value="formData.daily_calc_mode" size="medium">
                  <div class="radio-options">
                    <n-radio value="total" class="radio-option">
                      <span class="radio-label">基于总配额</span>
                    </n-radio>
                    <n-radio value="remaining" class="radio-option">
                      <span class="radio-label">基于剩余流量</span>
                    </n-radio>
                  </div>
                </n-radio-group>
              </div>
              <div class="config-help">
                <div class="help-options">
                  <div class="help-option">
                    <strong>基于总配额：</strong>今日流量 ÷ 总配额
                  </div>
                  <div class="help-option">
                    <strong>基于剩余流量：</strong>今日流量 ÷ 昨日剩余流量
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 5级阈值配置 -->
        <n-divider title-placement="left">限速等级配置</n-divider>
        
        <div class="threshold-config">
          <div class="threshold-header">
            <div class="threshold-col">等级</div>
            <div class="threshold-col">流量阈值(%)</div>
            <div class="threshold-col">限速值(Mbps)</div>
            <div class="threshold-col">操作</div>
          </div>
          
          <div 
            v-for="level in 5" 
            :key="level" 
            class="threshold-row"
          >
            <div class="threshold-col">
              <n-tag type="info">等级{{ level }}</n-tag>
            </div>
            <div class="threshold-col">
              <n-form-item 
                :path="`threshold_${level}`"
                :show-label="false"
                :show-feedback="false"
              >
                <n-input-number
                  v-model:value="formData[`threshold_${level}`]"
                  :min="0"
                  :max="100"
                  :precision="2"
                  placeholder="阈值"
                  style="width: 100%"
                />
              </n-form-item>
            </div>
            <div class="threshold-col">
              <n-form-item 
                :path="`speed_${level}`"
                :show-label="false"
                :show-feedback="false"
              >
                <n-input-number
                  v-model:value="formData[`speed_${level}`]"
                  :min="1"
                  placeholder="限速"
                  style="width: 100%"
                />
              </n-form-item>
            </div>
            <div class="threshold-col">
              <n-button 
                size="small" 
                @click="clearLevel(level)"
                :disabled="!formData[`threshold_${level}`] && !formData[`speed_${level}`]"
              >
                清空
              </n-button>
            </div>
          </div>
        </div>

        <div class="form-help">
          <p><strong>配置说明：</strong></p>
          <ul>
            <li>阈值和限速必须成对配置，可以只配置部分等级</li>
            <li>系统会按阈值从小到大排序，取最严格的限制</li>
            <li>例如：70%→100Mbps, 80%→50Mbps, 90%→20Mbps</li>
            <li>当用户流量达到90%时，会被限速至20Mbps</li>
          </ul>
        </div>

        <!-- 操作按钮 -->
        <div class="form-actions">
          <button
            class="btn btn-lg"
            @click="saveConfig"
            :disabled="saving || !hasValidConfig"
          >
            <n-spin v-if="saving" size="small" />
            <span v-else>保存配置</span>
          </button>
          <button class="btn-secondary btn-lg" @click="resetForm" :disabled="saving">
            重置
          </button>
          <button class="btn-outline btn-lg" @click="loadDefaultConfig" :disabled="saving">
            加载默认配置
          </button>
        </div>
      </n-form>
    </div>

    <!-- 快捷操作 -->
    <div class="actions-section">
      <div class="section-header">
        <h2 class="section-title">快捷操作</h2>
      </div>

      <div class="action-grid">
        <button class="action-card" @click="showLimitedUsers = true">
          <div class="action-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/>
              <circle cx="9" cy="7" r="4"/>
              <path d="M22 21v-2a4 4 0 0 0-3-3.87"/>
              <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
            </svg>
          </div>
          <div class="action-content">
            <div class="action-title">被限速用户</div>
            <div class="action-subtitle">{{ systemStats?.current_limited_users || 0 }} 人</div>
          </div>
        </button>

        <button class="action-card" @click="showLogs = true">
          <div class="action-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
              <polyline points="14,2 14,8 20,8"/>
              <line x1="16" y1="13" x2="8" y2="13"/>
              <line x1="16" y1="17" x2="8" y2="17"/>
              <polyline points="10,9 9,9 8,9"/>
            </svg>
          </div>
          <div class="action-content">
            <div class="action-title">操作日志</div>
            <div class="action-subtitle">查看历史记录</div>
          </div>
        </button>

        <button class="action-card" @click="showCleanDialog = true">
          <div class="action-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="3,6 5,6 21,6"/>
              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
              <line x1="10" y1="11" x2="10" y2="17"/>
              <line x1="14" y1="11" x2="14" y2="17"/>
            </svg>
          </div>
          <div class="action-content">
            <div class="action-title">清理日志</div>
            <div class="action-subtitle">删除旧记录</div>
          </div>
        </button>
      </div>
    </div>

    <!-- 被限速用户弹窗 -->
    <n-modal v-model:show="showLimitedUsers" preset="card" title="当前被限速用户" style="width: 80%; max-width: 1000px;">
      <LimitedUsersTable @close="showLimitedUsers = false" />
    </n-modal>

    <!-- 操作日志弹窗 -->
    <n-modal v-model:show="showLogs" preset="card" title="自动限速操作日志" style="width: 90%; max-width: 1200px;">
      <SpeedlimitLogs @close="showLogs = false" />
    </n-modal>

    <!-- 清理日志弹窗 -->
    <n-modal v-model:show="showCleanDialog" preset="dialog" title="清理旧日志">
      <template #default>
        <p>请选择要保留的日志天数：</p>
        <n-input-number v-model:value="cleanDays" :min="1" :max="365" style="width: 100%; margin-top: 10px;" />
        <p style="margin-top: 10px; color: #999; font-size: 12px;">
          将删除 {{ cleanDays }} 天前的所有日志记录，此操作不可恢复
        </p>
      </template>
      <template #action>
        <n-space>
          <n-button @click="showCleanDialog = false">取消</n-button>
          <n-button type="primary" @click="cleanLogs" :loading="cleaning">确认清理</n-button>
        </n-space>
      </template>
    </n-modal>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useMessage } from '@/composables/useToast'
import { PlayOutline as PlayIcon, RefreshOutline as RefreshIcon, PeopleOutline as UsersIcon, TimeOutline as HistoryIcon, TrashOutline as TrashIcon } from '@vicons/ionicons5'
import { autoSpeedlimitApi } from '@/api/admin'
import LimitedUsersTable from '@/components/admin/LimitedUsersTable.vue'
import SpeedlimitLogs from '@/components/admin/SpeedlimitLogs.vue'

const message = useMessage()
const formRef = ref()

// 响应式数据
const formData = reactive({
  enable: false,
  traffic_mode: 'daily',
  daily_calc_mode: 'total',
  threshold_1: null,
  speed_1: null,
  threshold_2: null,
  speed_2: null,
  threshold_3: null,
  speed_3: null,
  threshold_4: null,
  speed_4: null,
  threshold_5: null,
  speed_5: null,
})

const systemStats = ref(null)
const saving = ref(false)
const executing = ref(false)
const loadingStats = ref(false)
const loadingConfig = ref(true) // 配置加载状态
const cleaning = ref(false)
const showLimitedUsers = ref(false)
const showLogs = ref(false)
const showCleanDialog = ref(false)
const cleanDays = ref(30)

// 表单验证规则
const formRules = {
  enable: { required: true, type: 'boolean', message: '请选择启用状态' },
  traffic_mode: { required: true, message: '请选择流量计算模式' },
  daily_calc_mode: { required: true, message: '请选择每日流量计算基准' },
}

// 计算属性
const hasValidConfig = computed(() => {
  for (let i = 1; i <= 5; i++) {
    const threshold = formData[`threshold_${i}`]
    const speed = formData[`speed_${i}`]
    if (threshold !== null && speed !== null && threshold > 0 && speed > 0) {
      return true
    }
  }
  return false
})

// 方法
const loadConfig = async () => {
  loadingConfig.value = true
  try {
    const response = await autoSpeedlimitApi.getConfig()
    if (response.data) {
      // 转换数据类型，确保数字字段为数字类型
      const data = { ...response.data }

      // 转换阈值字段为数字
      for (let i = 1; i <= 5; i++) {
        const thresholdKey = `threshold_${i}`
        const speedKey = `speed_${i}`

        if (data[thresholdKey] !== null && data[thresholdKey] !== undefined) {
          data[thresholdKey] = parseFloat(data[thresholdKey])
        }
        if (data[speedKey] !== null && data[speedKey] !== undefined) {
          data[speedKey] = parseInt(data[speedKey])
        }
      }

      Object.assign(formData, data)
    }
  } catch (error) {
    message.error('加载配置失败: ' + (error.response?.data?.message || error.message))
  } finally {
    loadingConfig.value = false
  }
}

const saveConfig = async () => {
  try {
    await formRef.value?.validate()
    saving.value = true
    
    await autoSpeedlimitApi.updateConfig(formData)
    message.success('配置保存成功')
    await refreshStats()
  } catch (error) {
    if (error.response?.data?.errors) {
      message.error('验证失败: ' + Object.values(error.response.data.errors).flat().join(', '))
    } else {
      message.error('保存失败: ' + (error.response?.data?.message || error.message))
    }
  } finally {
    saving.value = false
  }
}

const executeCheck = async () => {
  try {
    executing.value = true
    const response = await autoSpeedlimitApi.executeCheck()
    const stats = response.stats
    message.success(`检查完成：检查${stats.checked_users}人，限速${stats.limited_users}人，恢复${stats.restored_users}人`)
    await refreshStats()
  } catch (error) {
    message.error('执行失败: ' + (error.response?.data?.message || error.message))
  } finally {
    executing.value = false
  }
}

const refreshStats = async () => {
  try {
    loadingStats.value = true
    const response = await autoSpeedlimitApi.getStats()
    systemStats.value = response.data
  } catch (error) {
    message.error('获取统计失败: ' + (error.response?.data?.message || error.message))
  } finally {
    loadingStats.value = false
  }
}

const clearLevel = (level) => {
  formData[`threshold_${level}`] = null
  formData[`speed_${level}`] = null
}

const resetForm = () => {
  loadConfig()
}

const loadDefaultConfig = () => {
  Object.assign(formData, {
    enable: false,
    traffic_mode: 'daily',
    daily_calc_mode: 'total',
    threshold_1: 70.00,
    speed_1: 100,
    threshold_2: 80.00,
    speed_2: 50,
    threshold_3: 90.00,
    speed_3: 20,
    threshold_4: 95.00,
    speed_4: 10,
    threshold_5: 98.00,
    speed_5: 5,
  })
  message.info('已加载默认配置')
}

const cleanLogs = async () => {
  try {
    cleaning.value = true
    const response = await autoSpeedlimitApi.cleanLogs({ keep_days: cleanDays.value })
    message.success(response.message)
    showCleanDialog.value = false
  } catch (error) {
    message.error('清理失败: ' + (error.response?.data?.message || error.message))
  } finally {
    cleaning.value = false
  }
}

// 生命周期
onMounted(() => {
  loadConfig()
  refreshStats()
})
</script>

<style scoped>
.auto-speedlimit-config {
  padding: 24px;
  max-width: 1200px;
  margin: 0 auto;
  background: #f8f9fa;
  min-height: 100vh;
}

/* 页面标题 */
.page-header {
  margin-bottom: 32px;
  padding: 24px;
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.header-content {
  text-align: center;
}

.page-title {
  margin: 0 0 12px 0;
  color: #1a1a1a;
  font-size: 28px;
  font-weight: 700;
  letter-spacing: -0.5px;
}

.page-description {
  margin: 0;
  color: #666;
  font-size: 16px;
  line-height: 1.6;
  max-width: 600px;
  margin: 0 auto;
}

/* 通用按钮样式 */
.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 12px 24px;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  box-shadow: 0 2px 4px rgba(102, 126, 234, 0.3);
}

.btn:hover:not(:disabled) {
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
}

.btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
  transform: none;
}

.btn-secondary {
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
  box-shadow: 0 2px 4px rgba(240, 147, 251, 0.3);
}

.btn-secondary:hover:not(:disabled) {
  box-shadow: 0 4px 12px rgba(240, 147, 251, 0.4);
}

.btn-outline {
  background: white;
  color: #667eea;
  border: 2px solid #667eea;
  box-shadow: none;
}

.btn-outline:hover:not(:disabled) {
  background: #667eea;
  color: white;
}

.btn-sm {
  padding: 8px 16px;
  font-size: 13px;
}

.btn-lg {
  padding: 16px 32px;
  font-size: 16px;
  font-weight: 600;
}

/* 状态部分 */
.status-section,
.config-section,
.actions-section {
  margin-bottom: 32px;
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  overflow: hidden;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 24px;
  border-bottom: 1px solid #f0f0f0;
  background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
}

.section-title {
  margin: 0;
  color: #1a1a1a;
  font-size: 20px;
  font-weight: 600;
}

.section-actions {
  display: flex;
  gap: 12px;
}

.status-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 0;
  padding: 0;
}

.status-card {
  display: flex;
  align-items: center;
  padding: 24px;
  border-right: 1px solid #f0f0f0;
  border-bottom: 1px solid #f0f0f0;
  transition: all 0.2s ease;
}

.status-card:hover {
  background: #f8f9fa;
}

.status-card:nth-child(even) {
  border-right: none;
}

.status-icon {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 16px;
  background: linear-gradient(135deg, #e3f2fd 0%, #bbdefb 100%);
  color: #1976d2;
  transition: all 0.2s ease;
}

.status-icon.active {
  background: linear-gradient(135deg, #e8f5e8 0%, #c8e6c9 100%);
  color: #388e3c;
}

.status-content {
  flex: 1;
}

.status-label {
  font-size: 14px;
  color: #666;
  margin-bottom: 4px;
  font-weight: 500;
}

.status-value {
  font-size: 18px;
  font-weight: 700;
  color: #1a1a1a;
  transition: color 0.2s ease;
}

.status-value.active {
  color: #388e3c;
}

/* 配置表单 */
.config-section .n-form {
  padding: 24px;
}

.form-actions {
  display: flex;
  gap: 16px;
  justify-content: center;
  padding: 24px;
  border-top: 1px solid #f0f0f0;
  background: #f8f9fa;
  margin: 24px -24px -24px -24px;
}

.form-help {
  margin-top: 8px;
  padding: 12px;
  background: #f8f9fa;
  border-radius: 8px;
  font-size: 13px;
  color: #666;
  line-height: 1.5;
}

.form-help ul {
  margin: 8px 0 0 0;
  padding-left: 20px;
}

.form-help li {
  margin-bottom: 4px;
}

.form-help strong {
  color: #333;
  font-weight: 600;
}

/* 基本配置区域样式 */
.basic-config-section {
  margin-bottom: 32px;
}

.section-title {
  font-size: 18px;
  font-weight: 600;
  color: #1a1a1a;
  margin: 0 0 24px 0;
  padding-bottom: 12px;
  border-bottom: 2px solid #e5e7eb;
}

.config-grid {
  display: flex;
  flex-direction: column;
  gap: 32px;
}

.config-item {
  display: grid;
  grid-template-columns: 200px 1fr;
  grid-template-rows: auto auto;
  gap: 16px 24px;
  align-items: start;
  padding: 24px;
  background: white;
  border-radius: 12px;
  border: 1px solid #e5e7eb;
  transition: all 0.2s ease;
}

.config-item:hover {
  border-color: #d1d5db;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.config-label {
  display: flex;
  align-items: center;
  gap: 4px;
  grid-column: 1;
  grid-row: 1;
}

.label-text {
  font-size: 15px;
  font-weight: 500;
  color: #374151;
}

.label-required {
  color: #ef4444;
  font-weight: 600;
}

.config-control {
  grid-column: 2;
  grid-row: 1;
  display: flex;
  align-items: center;
}

.config-help {
  grid-column: 1 / -1;
  grid-row: 2;
  padding: 16px;
  background: #f8fafc;
  border-radius: 8px;
  font-size: 13px;
  color: #6b7280;
  line-height: 1.6;
}

.radio-options {
  display: flex;
  gap: 24px;
  flex-wrap: wrap;
}

.radio-option {
  display: flex;
  align-items: center;
}

.radio-label {
  font-size: 14px;
  font-weight: 500;
  color: #374151;
}

.help-options {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.help-option {
  display: flex;
  align-items: center;
  gap: 8px;
}

.help-option strong {
  color: #1f2937;
  font-weight: 600;
  min-width: 120px;
}

.threshold-config {
  border: 1px solid #e0e0e0;
  border-radius: 12px;
  overflow: hidden;
  margin: 16px 0;
}

.threshold-header {
  display: grid;
  grid-template-columns: 100px 1fr 1fr 100px;
  gap: 16px;
  padding: 16px;
  background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
  font-weight: 600;
  font-size: 14px;
  color: #333;
}

.threshold-row {
  display: grid;
  grid-template-columns: 100px 1fr 1fr 100px;
  gap: 16px;
  padding: 16px;
  border-top: 1px solid #f0f0f0;
  align-items: center;
  transition: background 0.2s ease;
}

.threshold-row:hover {
  background: #f8f9fa;
}

.threshold-col {
  display: flex;
  align-items: center;
  justify-content: center;
}

/* 加载状态 */
.loading-container {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 60px 20px;
}

.loading-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
}

.loading-text {
  font-size: 14px;
  color: #666;
  font-weight: 500;
}

.config-loading {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 80px 20px;
  gap: 16px;
}

/* 快捷操作 */
.action-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 0;
  padding: 0;
}

.action-card {
  display: flex;
  align-items: center;
  padding: 24px;
  border: none;
  border-right: 1px solid #f0f0f0;
  border-bottom: 1px solid #f0f0f0;
  background: white;
  cursor: pointer;
  transition: all 0.2s ease;
  text-align: left;
}

.action-card:hover {
  background: #f8f9fa;
  transform: translateY(-1px);
}

.action-card:last-child {
  border-right: none;
}

.action-icon {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 16px;
  background: linear-gradient(135deg, #e3f2fd 0%, #bbdefb 100%);
  color: #1976d2;
  transition: all 0.2s ease;
}

.action-card:hover .action-icon {
  background: linear-gradient(135deg, #1976d2 0%, #1565c0 100%);
  color: white;
}

.action-content {
  flex: 1;
}

.action-title {
  font-size: 16px;
  font-weight: 600;
  color: #1a1a1a;
  margin-bottom: 4px;
}

.action-subtitle {
  font-size: 14px;
  color: #666;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .auto-speedlimit-config {
    padding: 16px;
  }

  .page-header {
    padding: 20px;
    margin-bottom: 24px;
  }

  .page-title {
    font-size: 24px;
  }

  .section-header {
    flex-direction: column;
    gap: 16px;
    align-items: stretch;
  }

  .section-actions {
    justify-content: center;
  }

  .status-grid {
    grid-template-columns: 1fr;
  }

  .status-card {
    border-right: none;
  }

  .action-grid {
    grid-template-columns: 1fr;
  }

  .action-card {
    border-right: none;
  }

  .form-actions {
    flex-direction: column;
    align-items: stretch;
  }

  .threshold-header,
  .threshold-row {
    grid-template-columns: 80px 1fr 1fr 80px;
    gap: 12px;
    padding: 12px;
  }

  .btn {
    width: 100%;
    justify-content: center;
  }
}
</style>
