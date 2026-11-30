<template>
  <div class="ios-plan-config">

    <!-- iOS风格统计卡片 -->
    <div class="ios-stats-section">
      <div class="stats-container">
        <div class="stat-card ios-card">
          <div class="stat-icon-wrapper">
            <div class="stat-icon total">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
                <path d="M9 9h6v6H9z"/>
              </svg>
            </div>
          </div>
          <div class="stat-content">
            <div class="stat-value">{{ plans.length }}</div>
            <div class="stat-label">套餐总数</div>
          </div>
        </div>

        <div class="stat-card ios-card">
          <div class="stat-icon-wrapper">
            <div class="stat-icon success">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
                <polyline points="22,4 12,14.01 9,11.01"/>
              </svg>
            </div>
          </div>
          <div class="stat-content">
            <div class="stat-value">{{ plans.filter(p => p.show).length }}</div>
            <div class="stat-label">销售中</div>
          </div>
        </div>

        <div class="stat-card ios-card">
          <div class="stat-icon-wrapper">
            <div class="stat-icon warning">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="12" r="10"/>
                <line x1="12" y1="8" x2="12" y2="12"/>
                <line x1="12" y1="16" x2="12.01" y2="16"/>
              </svg>
            </div>
          </div>
          <div class="stat-content">
            <div class="stat-value">{{ plans.filter(p => !p.show).length }}</div>
            <div class="stat-label">已停售</div>
          </div>
        </div>

        <div class="stat-card ios-card">
          <div class="stat-icon-wrapper">
            <div class="stat-icon info">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
              </svg>
            </div>
          </div>
          <div class="stat-content">
            <div class="stat-value">{{ plans.filter(p => Boolean(p.renew)).length }}</div>
            <div class="stat-label">可续费</div>
          </div>
        </div>
      </div>
    </div>

    <!-- iOS风格套餐列表 -->
    <div class="ios-content-section">
      <div class="ios-card">
        <div class="card-header">
          <div>
            <h2 class="section-title">套餐列表</h2>
            <p class="section-subtitle">管理套餐信息和购买限制设置</p>
          </div>
          <div class="header-actions">
            <button class="ios-button primary" @click="handleAdd">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                <line x1="12" y1="5" x2="12" y2="19"/>
                <line x1="5" y1="12" x2="19" y2="12"/>
              </svg>
              新增套餐
            </button>
            <button class="ios-button ghost" @click="loadPlans">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polyline points="23,4 23,10 17,10"/>
                <polyline points="1,20 1,14 7,14"/>
                <path d="M20.49 9A9 9 0 0 0 5.64 5.64L1 10m22 4l-4.64 4.36A9 9 0 0 1 3.51 15"/>
              </svg>
              刷新
            </button>
          </div>
        </div>

        <div class="table-container">
          <!-- iOS风格卡片列表 -->
          <div v-if="!loading && plans.length > 0" class="plan-cards-container">
            <div
              v-for="plan in plans"
              :key="plan.id"
              class="plan-card"
            >
              <!-- 卡片头部 -->
              <div class="card-header-section">
                <div class="plan-title-section">
                  <h3 class="plan-title">{{ plan.name }}</h3>
                  <div class="plan-id">ID: {{ plan.id }}</div>
                </div>
                <div class="plan-status-badges">
                  <div class="status-badge" :class="{ active: plan.show }">
                    <div class="status-dot"></div>
                    {{ plan.show ? '销售中' : '已停售' }}
                  </div>
                </div>
              </div>

              <!-- 卡片内容 -->
              <div class="card-content-section">
                <!-- 套餐规格 -->
                <div class="spec-section">
                  <div class="spec-item">
                    <div class="spec-icon traffic">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/>
                      </svg>
                    </div>
                    <div class="spec-content">
                      <div class="spec-label">流量配额</div>
                      <div class="spec-value">{{ plan.transfer_enable ? `${plan.transfer_enable}GB` : '不限流量' }}</div>
                    </div>
                  </div>

                  <div class="spec-item">
                    <div class="spec-icon users">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
                        <circle cx="9" cy="7" r="4"/>
                        <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
                        <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
                      </svg>
                    </div>
                    <div class="spec-content">
                      <div class="spec-label">用户容量</div>
                      <div class="spec-value">{{ plan.capacity_limit ? `${plan.capacity_limit}人` : '不限人数' }}</div>
                    </div>
                  </div>

                  <div class="spec-item">
                    <div class="spec-icon limit">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <circle cx="12" cy="12" r="10"/>
                        <path d="M12 6v6l4 2"/>
                      </svg>
                    </div>
                    <div class="spec-content">
                      <div class="spec-label">购买限制</div>
                      <div class="spec-value">
                        {{ (!plan.purchase_limit_count || plan.purchase_limit_count === 0) ? '无限制' : `限购${plan.purchase_limit_count}次` }}
                      </div>
                    </div>
                  </div>
                </div>

                <!-- 价格展示 -->
                <div class="price-section">
                  <div class="price-header">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <line x1="12" y1="1" x2="12" y2="23"/>
                      <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>
                    </svg>
                    价格方案
                  </div>
                  <div class="price-tags">
                    <div v-if="plan.month_price && plan.month_price > 0" class="price-tag cycle">
                      <span class="period">月付</span>
                      <span class="amount">¥{{ (plan.month_price / 100).toFixed(0) }}</span>
                    </div>
                    <div v-if="plan.quarter_price && plan.quarter_price > 0" class="price-tag cycle">
                      <span class="period">季付</span>
                      <span class="amount">¥{{ (plan.quarter_price / 100).toFixed(0) }}</span>
                    </div>
                    <div v-if="plan.half_year_price && plan.half_year_price > 0" class="price-tag cycle">
                      <span class="period">半年</span>
                      <span class="amount">¥{{ (plan.half_year_price / 100).toFixed(0) }}</span>
                    </div>
                    <div v-if="plan.year_price && plan.year_price > 0" class="price-tag cycle featured">
                      <span class="period">年付</span>
                      <span class="amount">¥{{ (plan.year_price / 100).toFixed(0) }}</span>
                    </div>
                    <div v-if="plan.onetime_price !== null && plan.onetime_price !== undefined && plan.onetime_price >= 0" class="price-tag onetime">
                      <span class="period">一次性</span>
                      <span class="amount">¥{{ (plan.onetime_price / 100).toFixed(0) }}</span>
                    </div>
                    <!-- 当没有任何价格时显示占位内容 -->
                    <div v-if="!hasPrices(plan)" class="no-price-placeholder">
                      <div class="no-price-icon">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                          <circle cx="12" cy="12" r="10"/>
                          <path d="M8 12h8"/>
                        </svg>
                      </div>
                      <span class="no-price-text">暂未设置价格</span>
                    </div>
                  </div>
                </div>
              </div>

              <!-- 卡片底部控制 -->
              <div class="card-footer-section">
                <div class="controls-section">
                  <div class="control-group">
                    <label class="control-label">销售状态</label>
                    <n-switch
                      v-model:value="plan.show"
                      size="medium"
                      :loading="plan._updating"
                      @update:value="(value) => handleToggleStatus(plan.id, value)"
                    />
                  </div>
                  <div class="control-group">
                    <label class="control-label">允许续费</label>
                    <n-switch
                      :value="Boolean(plan.renew)"
                      size="medium"
                      :loading="plan._updating"
                      @update:value="(value) => handleToggleRenew(plan.id, value)"
                    />
                  </div>
                </div>

                <div class="actions-section">
                  <button class="action-btn primary" @click="handleEdit(plan)" title="编辑套餐">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                    </svg>
                    编辑
                  </button>
                  <button class="action-btn secondary" @click="handleEditLimit(plan)" title="编辑限制">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <circle cx="12" cy="12" r="3"/>
                      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1 1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/>
                    </svg>
                    限制
                  </button>
                  <button class="action-btn danger" @click="handleDelete(plan)" title="删除套餐">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <polyline points="3,6 5,6 21,6"/>
                      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                      <line x1="10" y1="11" x2="10" y2="17"/>
                      <line x1="14" y1="11" x2="14" y2="17"/>
                    </svg>
                    删除
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- 加载状态 -->
          <div v-if="loading" class="loading-container">
            <div class="loading-spinner"></div>
            <p class="loading-text">正在加载套餐数据...</p>
          </div>

          <!-- 空状态 -->
          <div v-if="!loading && plans.length === 0" class="empty-container">
            <div class="empty-icon">
              <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1">
                <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
                <path d="M9 9h6v6H9z"/>
              </svg>
            </div>
            <h3 class="empty-title">暂无套餐</h3>
            <p class="empty-description">点击右上角"新增套餐"按钮创建第一个套餐</p>
          </div>

          <!-- 分页 -->
          <div v-if="!loading && plans.length > 0" class="pagination-container">
            <n-pagination
              v-model:page="pagination.page"
              :page-size="pagination.pageSize"
              :item-count="plans.length"
              :show-size-picker="true"
              :page-sizes="pagination.pageSizes"
              :show-quick-jumper="true"
              size="large"
            />
          </div>
        </div>
      </div>
    </div>

    <!-- 套餐表单模态框 -->
    <PlanFormModal
      v-model:visible="showPlanModal"
      :plan="editingPlan as any"
      @success="handlePlanSuccess"
    />

    <!-- 编辑套餐模态框 -->
    <n-modal v-model:show="showEditModal" preset="dialog" title="编辑套餐购买限制">
      <template #header>
        <div>编辑套餐购买限制</div>
      </template>
      
      <n-form
        ref="formRef"
        :model="formData"
        :rules="rules"
        label-placement="left"
        label-width="120px"
        class="edit-form"
      >
        <n-form-item label="套餐名称">
          <n-input v-model:value="formData.name" disabled />
        </n-form-item>

        <n-form-item label="购买限制" path="purchase_limit_count">
          <n-input-number
            v-model:value="formData.purchase_limit_count"
            :min="0"
            :max="999"
            placeholder="0表示无限制"
          />
          <template #suffix>
            <span class="input-suffix">次</span>
          </template>
        </n-form-item>

        <n-form-item label="说明">
          <n-text depth="3" style="font-size: 12px;">
            设置为0表示无购买限制<br>
            设置为大于0的数字表示用户在套餐有效期内最多可购买的次数<br>
            套餐到期后，购买次数重置，可以重新购买
          </n-text>
        </n-form-item>
      </n-form>

      <template #action>
        <n-space>
          <n-button @click="showEditModal = false">取消</n-button>
          <n-button type="primary" :loading="saving" @click="handleSave">
            保存
          </n-button>
        </n-space>
      </template>
    </n-modal>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import {
  NButton,
  NModal,
  NForm,
  NFormItem,
  NInput,
  NInputNumber,
  NSwitch,
  NSpace,
  NText,
  useDialog,
  type FormInst
} from 'naive-ui'
import { useMessage } from '@/composables/useToast'
import { adminApiClient } from '@/api/admin'
import PlanFormModal from './components/PlanFormModal.vue'

// 类型定义
interface PlanItem {
  id: number
  name: string
  purchase_limit_count: number | null
  show: boolean
  renew?: number | boolean
  month_price?: number
  quarter_price?: number
  half_year_price?: number
  year_price?: number
  two_year_price?: number
  three_year_price?: number
  onetime_price?: number
  reset_price?: number
  transfer_enable?: number
  group_id?: number
  content?: string
  capacity_limit?: number
  speed_limit?: number
  device_limit?: number
  reset_traffic_method?: number
  _updating?: boolean // 用于状态切换时的loading状态
}

// 响应式数据
const loading = ref(true)
const saving = ref(false)
const showEditModal = ref(false)
const showPlanModal = ref(false)
const editingPlan = ref<PlanItem | null>(null)

const plans = ref<PlanItem[]>([])
const message = useMessage()
const dialog = useDialog()
const formRef = ref<FormInst | null>(null)

// 表单数据
const formData = reactive({
  id: 0,
  name: '',
  purchase_limit_count: 0
})

// 分页配置
const pagination = reactive({
  page: 1,
  pageSize: 10,
  showSizePicker: true,
  pageSizes: [10, 20, 50],
  showQuickJumper: true
})

// 表格列配置（已删除，使用卡片列表代替）
/*
const columns: DataTableColumns<PlanItem> = [
  {
    title: '套餐信息',
    key: 'plan_info',
    width: 280,
    render(row) {
      return h('div', { class: 'plan-info-cell' }, [
        h('div', { class: 'plan-name' }, row.name),
        h('div', { class: 'plan-details' }, [
          h('span', { class: 'detail-item' }, [
            h('svg', {
              width: '14',
              height: '14',
              viewBox: '0 0 24 24',
              fill: 'none',
              stroke: 'currentColor',
              'stroke-width': '2',
              class: 'detail-icon'
            }, [
              h('path', { d: 'M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z' })
            ]),
            row.transfer_enable ? `${row.transfer_enable}GB` : '不限流量'
          ]),
          h('span', { class: 'detail-item' }, [
            h('svg', {
              width: '14',
              height: '14',
              viewBox: '0 0 24 24',
              fill: 'none',
              stroke: 'currentColor',
              'stroke-width': '2',
              class: 'detail-icon'
            }, [
              h('path', { d: 'M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2' }),
              h('circle', { cx: '9', cy: '7', r: '4' }),
              h('path', { d: 'M23 21v-2a4 4 0 0 0-3-3.87' }),
              h('path', { d: 'M16 3.13a4 4 0 0 1 0 7.75' })
            ]),
            row.capacity_limit ? `${row.capacity_limit}人` : '不限人数'
          ])
        ])
      ])
    }
  },
  {
    title: '状态控制',
    key: 'status_controls',
    width: 200,
    render(row) {
      return h('div', { class: 'status-controls' }, [
        h('div', { class: 'control-item' }, [
          h('span', { class: 'control-label' }, '销售'),
          h(NSwitch, {
            size: 'small',
            value: row.show,
            checkedValue: true,
            uncheckedValue: false,
            loading: row._updating,
            onUpdateValue: (value: boolean) => handleToggleStatus(row.id, value)
          })
        ]),
        h('div', { class: 'control-item' }, [
          h('span', { class: 'control-label' }, '续费'),
          h(NSwitch, {
            size: 'small',
            value: Boolean(row.renew),
            checkedValue: true,
            uncheckedValue: false,
            loading: row._updating,
            onUpdateValue: (value: boolean) => handleToggleRenew(row.id, value)
          })
        ]),
        h('div', { class: 'control-item' }, [
          h('span', { class: 'control-label' }, '限购'),
          (!row.purchase_limit_count || row.purchase_limit_count === 0)
            ? h(NTag, { type: 'info', size: 'small' }, { default: () => '无限制' })
            : h(NTag, { type: 'warning', size: 'small' }, { default: () => `${row.purchase_limit_count}次` })
        ])
      ])
    }
  },
  {
    title: '价格信息',
    key: 'prices',
    width: 280,
    render(row) {
      const priceItems = []

      // 周期性价格
      if (row.month_price && row.month_price > 0) priceItems.push({ label: '月', price: row.month_price, type: 'cycle' })
      if (row.quarter_price && row.quarter_price > 0) priceItems.push({ label: '季', price: row.quarter_price, type: 'cycle' })
      if (row.half_year_price && row.half_year_price > 0) priceItems.push({ label: '半年', price: row.half_year_price, type: 'cycle' })
      if (row.year_price && row.year_price > 0) priceItems.push({ label: '年', price: row.year_price, type: 'cycle' })
      if (row.two_year_price && row.two_year_price > 0) priceItems.push({ label: '2年', price: row.two_year_price, type: 'cycle' })
      if (row.three_year_price && row.three_year_price > 0) priceItems.push({ label: '3年', price: row.three_year_price, type: 'cycle' })

      // 一次性价格
      if (row.onetime_price !== null && row.onetime_price !== undefined && row.onetime_price >= 0) {
        priceItems.push({ label: '一次性', price: row.onetime_price, type: 'onetime' })
      }
      if (row.reset_price && row.reset_price > 0) priceItems.push({ label: '重置', price: row.reset_price, type: 'reset' })

      if (priceItems.length === 0) {
        return h('span', { class: 'no-price' }, '暂无价格')
      }

      return h('div', { class: 'price-grid' },
        priceItems.map(item =>
          h('div', {
            class: `price-item ${item.type}`,
            key: item.label
          }, [
            h('span', { class: 'price-label' }, item.label),
            h('span', { class: 'price-value' }, `¥${(item.price / 100).toFixed(0)}`)
          ])
        )
      )
    }
  },
  {
    title: '操作',
    key: 'actions',
    width: 140,
    render(row) {
      return h('div', { class: 'ios-action-buttons' }, [
        h('button', {
          class: 'ios-action-btn primary',
          onClick: () => handleEdit(row),
          title: '编辑套餐'
        }, [
          h('svg', {
            width: '16',
            height: '16',
            viewBox: '0 0 24 24',
            fill: 'none',
            stroke: 'currentColor',
            'stroke-width': '2'
          }, [
            h('path', { d: 'M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7' }),
            h('path', { d: 'M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z' })
          ])
        ]),
        h('button', {
          class: 'ios-action-btn warning',
          onClick: () => handleEditLimit(row),
          title: '编辑限制'
        }, [
          h('svg', {
            width: '16',
            height: '16',
            viewBox: '0 0 24 24',
            fill: 'none',
            stroke: 'currentColor',
            'stroke-width': '2'
          }, [
            h('circle', { cx: '12', cy: '12', r: '3' }),
            h('path', { d: 'M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1 1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z' })
          ])
        ]),
        h('button', {
          class: 'ios-action-btn danger',
          onClick: () => handleDelete(row),
          title: '删除套餐'
        }, [
          h('svg', {
            width: '16',
            height: '16',
            viewBox: '0 0 24 24',
            fill: 'none',
            stroke: 'currentColor',
            'stroke-width': '2'
          }, [
            h('polyline', { points: '3,6 5,6 21,6' }),
            h('path', { d: 'M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2' }),
            h('line', { x1: '10', y1: '11', x2: '10', y2: '17' }),
            h('line', { x1: '14', y1: '11', x2: '14', y2: '17' })
          ])
        ])
      ])
    }
  }
]
*/
// 表单验证规则
const rules: any = {
  purchase_limit_count: [
    {
      type: 'number',
      min: 0,
      max: 999,
      message: '购买限制次数必须在0-999之间',
      trigger: ['input', 'blur']
    }
  ]
}

// 方法
const loadPlans = async () => {
  try {
    loading.value = true
    const data = await adminApiClient.getPlansForManagement()
    console.log('🔍 API返回的原始套餐数据:', data)

    // 检查每个套餐的show字段
    data.forEach((plan, index) => {
      console.log(`🔍 套餐${index + 1} [${plan.name}] show字段:`, plan.show, '类型:', typeof plan.show)
    })

    // 处理show字段的数据类型转换
    const processedData = data.map(plan => {
      const newShow = typeof plan.show === 'number' ? plan.show === 1 : Boolean(plan.show)
      console.log(`🔍 套餐 [${plan.name}] 转换: ${plan.show} (${typeof plan.show}) → ${newShow} (${typeof newShow})`)
      return {
        ...plan,
        show: newShow
      }
    })

    console.log('🔍 处理后的套餐数据:', processedData)

    // 再次验证每个套餐的show字段
    processedData.forEach((plan, index) => {
      console.log(`🔍 最终套餐${index + 1} [${plan.name}] show字段:`, plan.show, '类型:', typeof plan.show)
    })
    plans.value = processedData as any
  } catch (error: any) {
    console.error('加载套餐列表失败:', error)
    message.error(`加载套餐列表失败: ${error.message || '未知错误'}`)
  } finally {
    loading.value = false
  }
}

// 新增套餐
const handleAdd = () => {
  editingPlan.value = null
  showPlanModal.value = true
}

// 编辑套餐
const handleEdit = (plan: PlanItem) => {
  editingPlan.value = plan
  showPlanModal.value = true
}

// 编辑套餐限制
const handleEditLimit = (plan: PlanItem) => {
  editingPlan.value = plan
  formData.id = plan.id
  formData.name = plan.name
  formData.purchase_limit_count = plan.purchase_limit_count || 0
  showEditModal.value = true
}

// 删除套餐
const handleDelete = (plan: PlanItem) => {
  dialog.warning({
    title: '确认删除',
    content: `确定要删除套餐"${plan.name}"吗？此操作不可恢复。`,
    positiveText: '确定删除',
    negativeText: '取消',
    onPositiveClick: async () => {
      try {
        await adminApiClient.deletePlan(plan.id)
        message.success('套餐删除成功')
        await loadPlans()
      } catch (error: any) {
        message.error(`删除失败: ${error.message}`)
      }
    }
  })
}

// 切换销售状态
const handleToggleStatus = async (planId: number, newStatus: boolean) => {
  try {
    // 设置loading状态
    const planIndex = plans.value.findIndex(p => p.id === planId)
    if (planIndex !== -1) {
      plans.value[planIndex] = {
        ...plans.value[planIndex],
        _updating: true
      }
    }

    // 调用API更新状态
    await adminApiClient.updatePlanField(planId, 'show', newStatus ? 1 : 0)

    // 更新本地状态
    if (planIndex !== -1) {
      plans.value[planIndex] = {
        ...plans.value[planIndex],
        show: newStatus,
        _updating: false
      }
    }

    message.success(`套餐已${newStatus ? '开启销售' : '停止销售'}`)
  } catch (error: any) {
    // 恢复loading状态
    const planIndex = plans.value.findIndex(p => p.id === planId)
    if (planIndex !== -1) {
      plans.value[planIndex] = {
        ...plans.value[planIndex],
        _updating: false
      }
    }
    message.error(`状态切换失败: ${error.message}`)
  }
}

// 切换续费状态
const handleToggleRenew = async (planId: number, newStatus: boolean) => {
  try {
    // 设置loading状态
    const planIndex = plans.value.findIndex(p => p.id === planId)
    if (planIndex !== -1) {
      plans.value[planIndex] = {
        ...plans.value[planIndex],
        _updating: true
      }
    }

    // 调用API更新续费状态
    await adminApiClient.updatePlanField(planId, 'renew', newStatus ? 1 : 0)

    // 更新本地状态
    if (planIndex !== -1) {
      plans.value[planIndex] = {
        ...plans.value[planIndex],
        renew: newStatus ? 1 : 0,
        _updating: false
      }
    }

    message.success(`套餐续费已${newStatus ? '开启' : '关闭'}`)
  } catch (error: any) {
    // 恢复loading状态
    const planIndex = plans.value.findIndex(p => p.id === planId)
    if (planIndex !== -1) {
      plans.value[planIndex] = {
        ...plans.value[planIndex],
        _updating: false
      }
    }
    message.error(`续费状态切换失败: ${error.message}`)
  }
}

// 套餐表单成功回调
const handlePlanSuccess = async () => {
  await loadPlans()
}

const handleSave = async () => {
  if (!formRef.value) return

  try {
    await formRef.value.validate()
    saving.value = true

    // 调用API更新套餐
    await adminApiClient.updatePlanField(formData.id, 'purchase_limit_count', formData.purchase_limit_count)

    message.success('套餐购买限制更新成功')
    showEditModal.value = false

    // 更新本地数据
    if (editingPlan.value) {
      editingPlan.value.purchase_limit_count = formData.purchase_limit_count
    }

  } catch (error: any) {
    message.error(`保存失败: ${error.message || '未知错误'}`)
  } finally {
    saving.value = false
  }
}

// 检查套餐是否有价格
const hasPrices = (plan: PlanItem) => {
  return (plan.month_price && plan.month_price > 0) ||
         (plan.quarter_price && plan.quarter_price > 0) ||
         (plan.half_year_price && plan.half_year_price > 0) ||
         (plan.year_price && plan.year_price > 0) ||
         (plan.two_year_price && plan.two_year_price > 0) ||
         (plan.three_year_price && plan.three_year_price > 0) ||
         (plan.onetime_price !== null && plan.onetime_price !== undefined && plan.onetime_price >= 0) ||
         (plan.reset_price && plan.reset_price > 0)
}

// 生命周期
onMounted(() => {
  loadPlans()
})
</script>

<style scoped>
.ios-plan-config {
  background: #f2f2f7;
  min-height: 100vh;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
}

/* 保留action-buttons样式，因为表格操作按钮还在使用 */
.action-buttons {
  display: flex;
  gap: 8px;
  align-items: center;
}

.card-header {
  padding: 4px 0;
}

.card-title {
  margin: 0 0 4px 0;
  font-size: 18px;
  font-weight: 600;
  color: #333;
}

.card-subtitle {
  margin: 0;
  font-size: 14px;
  color: #666;
}

.edit-form {
  margin-top: 16px;
}

/* iOS风格导航栏 */
.ios-navbar {
  background: rgba(255, 255, 255, 0.8);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border-bottom: 0.5px solid rgba(0, 0, 0, 0.1);
  position: sticky;
  top: 0;
  z-index: 100;
}

.navbar-content {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px 24px;
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
}

.navbar-title {
  flex: 1;
}

.title-large {
  font-size: 34px;
  font-weight: 700;
  color: #000;
  margin: 0 0 4px 0;
  line-height: 1.2;
  letter-spacing: -0.5px;
}

.title-subtitle {
  font-size: 17px;
  color: #6d6d70;
  margin: 0;
  font-weight: 400;
  line-height: 1.4;
}

.navbar-actions {
  margin-left: 24px;
  display: flex;
  align-items: center;
}

/* iOS风格按钮 */
.ios-button {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 12px 20px;
  border-radius: 12px;
  font-size: 16px;
  font-weight: 600;
  border: none;
  cursor: pointer;
  transition: all 0.2s ease;
  font-family: inherit;
}

.ios-button.primary {
  background: #007AFF;
  color: white;
}

.ios-button.primary:hover {
  background: #0056CC;
  transform: translateY(-1px);
}

.ios-button.ghost {
  background: rgba(0, 122, 255, 0.1);
  color: #007AFF;
  border: 1px solid rgba(0, 122, 255, 0.2);
}

.ios-button.ghost:hover {
  background: rgba(0, 122, 255, 0.15);
}

/* iOS风格统计区域 */
.ios-stats-section {
  padding: 24px;
  max-width: 1200px;
  margin: 0 auto;
}

.stats-container {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
}

/* iOS风格卡片 */
.ios-card {
  background: white;
  border-radius: 16px;
  border: 0.5px solid rgba(0, 0, 0, 0.1);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  overflow: hidden;
}

.stat-card {
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 16px;
}

.stat-icon-wrapper {
  flex-shrink: 0;
}

.stat-icon {
  width: 44px;
  height: 44px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
}

.stat-icon.total {
  background: linear-gradient(135deg, #007AFF, #5AC8FA);
}

.stat-icon.success {
  background: linear-gradient(135deg, #34C759, #30D158);
}

.stat-icon.warning {
  background: linear-gradient(135deg, #FF9500, #FFCC02);
}

.stat-icon.info {
  background: linear-gradient(135deg, #AF52DE, #BF5AF2);
}

.stat-content {
  flex: 1;
}

.stat-value {
  font-size: 28px;
  font-weight: 700;
  color: #000;
  line-height: 1;
  margin-bottom: 4px;
}

.stat-label {
  font-size: 15px;
  color: #6d6d70;
  font-weight: 500;
}

/* iOS风格内容区域 */
.ios-content-section {
  padding: 0 24px 24px 24px;
  max-width: 1200px;
  margin: 0 auto;
}

.card-header {
  padding: 24px 24px 16px 24px;
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  border-bottom: 0.5px solid rgba(0, 0, 0, 0.1);
}

.section-title {
  font-size: 22px;
  font-weight: 700;
  color: #000;
  margin: 0 0 4px 0;
  line-height: 1.2;
}

.section-subtitle {
  font-size: 15px;
  color: #6d6d70;
  margin: 0;
  font-weight: 400;
}

.table-container {
  padding: 0;
}

/* 表格样式优化 */
:deep(.n-data-table) {
  background: transparent;
}

:deep(.n-data-table-th) {
  background: #f8f9fa;
  font-weight: 600;
  color: #1d1d1f;
  border-bottom: 1px solid #e5e5ea;
}

:deep(.n-data-table-td) {
  border-bottom: 0.5px solid rgba(0, 0, 0, 0.1);
  padding: 16px 12px;
}

:deep(.n-data-table-tr:hover .n-data-table-td) {
  background: rgba(0, 122, 255, 0.05);
}

.input-suffix {
  color: #999;
  font-size: 12px;
}

/* iOS风格导航栏 */
.ios-navbar {
  background: rgba(255, 255, 255, 0.8);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border-bottom: 0.5px solid rgba(0, 0, 0, 0.1);
  position: sticky;
  top: 0;
  z-index: 100;
}

.navbar-content {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px 24px;
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
}

.navbar-title {
  flex: 1;
}

.title-large {
  font-size: 34px;
  font-weight: 700;
  color: #000;
  margin: 0 0 4px 0;
  line-height: 1.2;
  letter-spacing: -0.5px;
}

.title-subtitle {
  font-size: 17px;
  color: #6d6d70;
  margin: 0;
  font-weight: 400;
  line-height: 1.4;
}

.navbar-actions {
  margin-left: 24px;
  display: flex;
  align-items: center;
}

/* iOS风格按钮 */
.ios-button {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 12px 20px;
  border-radius: 12px;
  font-size: 16px;
  font-weight: 600;
  border: none;
  cursor: pointer;
  transition: all 0.2s ease;
  font-family: inherit;
}

.ios-button.primary {
  background: #007AFF;
  color: white;
}

.ios-button.primary:hover {
  background: #0056CC;
  transform: translateY(-1px);
}

.ios-button.ghost {
  background: rgba(0, 122, 255, 0.1);
  color: #007AFF;
  border: 1px solid rgba(0, 122, 255, 0.2);
}

.ios-button.ghost:hover {
  background: rgba(0, 122, 255, 0.15);
}

/* iOS风格统计区域 */
.ios-stats-section {
  padding: 24px;
  max-width: 1200px;
  margin: 0 auto;
}

.stats-container {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
}

/* iOS风格卡片 */
.ios-card {
  background: white;
  border-radius: 16px;
  border: 0.5px solid rgba(0, 0, 0, 0.1);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  overflow: hidden;
}

.stat-card {
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 16px;
}

.stat-icon-wrapper {
  flex-shrink: 0;
}

.stat-icon {
  width: 44px;
  height: 44px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
}

.stat-icon.total {
  background: linear-gradient(135deg, #007AFF, #5AC8FA);
}

.stat-icon.success {
  background: linear-gradient(135deg, #34C759, #30D158);
}

.stat-icon.warning {
  background: linear-gradient(135deg, #FF9500, #FFCC02);
}

.stat-icon.info {
  background: linear-gradient(135deg, #AF52DE, #BF5AF2);
}

.stat-content {
  flex: 1;
}

.stat-value {
  font-size: 28px;
  font-weight: 700;
  color: #000;
  line-height: 1;
  margin-bottom: 4px;
}

.stat-label {
  font-size: 15px;
  color: #6d6d70;
  font-weight: 500;
}

/* iOS风格内容区域 */
.ios-content-section {
  padding: 0 24px 24px 24px;
  max-width: 1200px;
  margin: 0 auto;
}

.ios-content-section .card-header {
  padding: 24px 24px 16px 24px;
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  border-bottom: 0.5px solid rgba(0, 0, 0, 0.1);
}

.header-actions {
  display: flex;
  gap: 12px;
  align-items: center;
}

.section-title {
  font-size: 22px;
  font-weight: 700;
  color: #000;
  margin: 0 0 4px 0;
  line-height: 1.2;
}

.section-subtitle {
  font-size: 15px;
  color: #6d6d70;
  margin: 0;
  font-weight: 400;
}

.table-container {
  padding: 0;
}

/* 表格样式优化 */
:deep(.n-data-table) {
  background: transparent;
}

:deep(.n-data-table-th) {
  background: #f8f9fa;
  font-weight: 600;
  color: #1d1d1f;
  border-bottom: 1px solid #e5e5ea;
}

:deep(.n-data-table-td) {
  border-bottom: 0.5px solid rgba(0, 0, 0, 0.1);
  padding: 16px 12px;
}

:deep(.n-data-table-tr:hover .n-data-table-td) {
  background: rgba(0, 122, 255, 0.05);
}

/* 表格内容样式优化 */
.plan-info-cell {
  padding: 4px 0;
}

.plan-name {
  font-size: 16px;
  font-weight: 600;
  color: #1d1d1f;
  margin-bottom: 6px;
  line-height: 1.3;
}

.plan-details {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.detail-item {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 13px;
  color: #6d6d70;
  background: rgba(0, 122, 255, 0.08);
  padding: 2px 6px;
  border-radius: 6px;
}

.detail-icon {
  color: #007AFF;
  flex-shrink: 0;
}

/* 状态控制样式 */
.status-controls {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.control-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.control-label {
  font-size: 13px;
  color: #6d6d70;
  font-weight: 500;
  min-width: 32px;
}

/* 价格网格样式 */
.price-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.price-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 4px 8px;
  border-radius: 8px;
  min-width: 50px;
  background: #f8f9fa;
  border: 1px solid #e5e5ea;
}

.price-item.cycle {
  background: linear-gradient(135deg, rgba(52, 199, 89, 0.1), rgba(48, 209, 88, 0.1));
  border-color: rgba(52, 199, 89, 0.3);
}

.price-item.onetime {
  background: linear-gradient(135deg, rgba(255, 149, 0, 0.1), rgba(255, 204, 2, 0.1));
  border-color: rgba(255, 149, 0, 0.3);
}

.price-item.reset {
  background: linear-gradient(135deg, rgba(175, 82, 222, 0.1), rgba(191, 90, 242, 0.1));
  border-color: rgba(175, 82, 222, 0.3);
}

.price-label {
  font-size: 11px;
  color: #6d6d70;
  font-weight: 500;
  line-height: 1;
}

.price-value {
  font-size: 14px;
  font-weight: 700;
  color: #1d1d1f;
  line-height: 1;
  margin-top: 2px;
}

.no-price {
  color: #8e8e93;
  font-style: italic;
  font-size: 14px;
}

/* iOS风格操作按钮 */
.ios-action-buttons {
  display: flex;
  gap: 6px;
  justify-content: center;
}

.ios-action-btn {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
  font-size: 0;
}

.ios-action-btn.primary {
  background: linear-gradient(135deg, #007AFF, #5AC8FA);
  color: white;
}

.ios-action-btn.primary:hover {
  background: linear-gradient(135deg, #0056CC, #4A9FE7);
  transform: translateY(-1px);
}

.ios-action-btn.warning {
  background: linear-gradient(135deg, #FF9500, #FFCC02);
  color: white;
}

.ios-action-btn.warning:hover {
  background: linear-gradient(135deg, #E6850E, #E6B800);
  transform: translateY(-1px);
}

.ios-action-btn.danger {
  background: linear-gradient(135deg, #FF3B30, #FF6B6B);
  color: white;
}

.ios-action-btn.danger:hover {
  background: linear-gradient(135deg, #E6342A, #E65A5A);
  transform: translateY(-1px);
}

/* 响应式设计 */
@media (max-width: 768px) {
  .navbar-content {
    padding: 16px 20px;
    flex-direction: column;
    gap: 16px;
    align-items: stretch;
  }

  .navbar-actions {
    margin-left: 0;
    justify-content: flex-start;
  }

  .title-large {
    font-size: 28px;
  }

  .title-subtitle {
    font-size: 16px;
  }

  .ios-stats-section {
    padding: 16px 20px;
  }

  .stats-container {
    grid-template-columns: repeat(2, 1fr);
    gap: 12px;
  }

  .ios-content-section {
    padding: 0 20px 20px 20px;
  }

  .ios-content-section .card-header {
    padding: 20px 20px 12px 20px;
    flex-direction: column;
    gap: 12px;
    align-items: stretch;
  }

  .header-actions {
    flex-direction: row;
    gap: 8px;
    justify-content: flex-start;
  }

  .section-title {
    font-size: 20px;
  }

  /* 移动端表格优化 */
  .plan-details {
    flex-direction: column;
    gap: 6px;
  }

  .detail-item {
    font-size: 12px;
    padding: 3px 6px;
  }

  .status-controls {
    gap: 6px;
  }

  .control-item {
    gap: 6px;
  }

  .control-label {
    font-size: 12px;
    min-width: 28px;
  }

  .price-grid {
    gap: 4px;
  }

  .price-item {
    padding: 3px 6px;
    min-width: 45px;
  }

  .price-label {
    font-size: 10px;
  }

  .price-value {
    font-size: 12px;
  }

  .ios-action-buttons {
    gap: 4px;
  }

  .ios-action-btn {
    width: 32px;
    height: 32px;
    border-radius: 8px;
  }
}

/* 世界顶级iOS风格卡片设计 */
.plan-cards-container {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(420px, 1fr));
  gap: 20px;
  padding: 0;
}

.plan-card {
  background: white;
  border-radius: 20px;
  border: 0.5px solid rgba(0, 0, 0, 0.04);
  box-shadow:
    0 1px 3px rgba(0, 0, 0, 0.05),
    0 20px 40px rgba(0, 0, 0, 0.03),
    0 1px 1px rgba(0, 0, 0, 0.05);
  overflow: hidden;
  transition: all 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94);
  position: relative;
  display: grid;
  grid-template-rows: auto 1fr auto;
  min-height: 480px;
}

.plan-card:hover {
  transform: translateY(-4px) scale(1.01);
  box-shadow:
    0 4px 20px rgba(0, 0, 0, 0.08),
    0 32px 64px rgba(0, 0, 0, 0.06),
    0 2px 6px rgba(0, 0, 0, 0.08);
}

/* 卡片头部 */
.card-header-section {
  padding: 24px 24px 16px 24px;
  background: linear-gradient(135deg, #f8f9fa 0%, #ffffff 100%);
  border-bottom: 0.5px solid rgba(0, 0, 0, 0.06);
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
}

.plan-title-section {
  flex: 1;
}

.plan-title {
  font-size: 22px;
  font-weight: 700;
  color: #1d1d1f;
  margin: 0 0 6px 0;
  line-height: 1.2;
  letter-spacing: -0.3px;
}

.plan-id {
  font-size: 13px;
  color: #8e8e93;
  font-weight: 500;
  font-variant-numeric: tabular-nums;
}

.plan-status-badges {
  display: flex;
  gap: 8px;
}

.status-badge {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border-radius: 12px;
  font-size: 13px;
  font-weight: 600;
  background: rgba(142, 142, 147, 0.12);
  color: #8e8e93;
  transition: all 0.3s ease;
}

.status-badge.active {
  background: rgba(52, 199, 89, 0.15);
  color: #30d158;
}

.status-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: currentColor;
}

/* 卡片内容 */
.card-content-section {
  padding: 20px 24px;
  display: flex;
  flex-direction: column;
  flex: 1;
}

.spec-section {
  display: grid;
  grid-template-columns: 1fr;
  gap: 16px;
  margin-bottom: 24px;
}

.spec-item {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px;
  background: rgba(0, 122, 255, 0.03);
  border-radius: 16px;
  border: 1px solid rgba(0, 122, 255, 0.08);
  transition: all 0.3s ease;
}

.spec-item:hover {
  background: rgba(0, 122, 255, 0.06);
  border-color: rgba(0, 122, 255, 0.15);
  transform: translateY(-1px);
}

.spec-icon {
  width: 44px;
  height: 44px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.spec-icon.traffic {
  background: linear-gradient(135deg, #007AFF, #5AC8FA);
  color: white;
}

.spec-icon.users {
  background: linear-gradient(135deg, #34C759, #30D158);
  color: white;
}

.spec-icon.limit {
  background: linear-gradient(135deg, #FF9500, #FFCC02);
  color: white;
}

.spec-content {
  flex: 1;
}

.spec-label {
  font-size: 13px;
  color: #8e8e93;
  font-weight: 500;
  margin-bottom: 4px;
}

.spec-value {
  font-size: 17px;
  font-weight: 600;
  color: #1d1d1f;
  line-height: 1.2;
}

/* 价格部分 */
.price-section {
  margin-bottom: 20px;
  display: flex;
  flex-direction: column;
  flex: 1;
  justify-content: flex-start;
}

.price-header {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 15px;
  font-weight: 600;
  color: #1d1d1f;
  margin-bottom: 16px;
}

.price-header svg {
  color: #007AFF;
}

.price-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  flex: 1;
  align-items: flex-start;
  align-content: flex-start;
  min-height: 80px;
}

.price-tag {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 12px 16px;
  border-radius: 14px;
  min-width: 80px;
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;
}

.price-tag.cycle {
  background: linear-gradient(135deg, rgba(52, 199, 89, 0.1), rgba(48, 209, 88, 0.05));
  border: 1.5px solid rgba(52, 199, 89, 0.2);
}

.price-tag.cycle.featured {
  background: linear-gradient(135deg, #34C759, #30D158);
  border: 1.5px solid #30D158;
  color: white;
  transform: scale(1.05);
}

.price-tag.cycle.featured::before {
  content: "推荐";
  position: absolute;
  top: -1px;
  right: -1px;
  background: #FF9500;
  color: white;
  font-size: 10px;
  font-weight: 700;
  padding: 2px 6px;
  border-radius: 0 14px 0 8px;
}

.price-tag.onetime {
  background: linear-gradient(135deg, rgba(175, 82, 222, 0.1), rgba(191, 90, 242, 0.05));
  border: 1.5px solid rgba(175, 82, 222, 0.2);
}

.price-tag:hover {
  transform: translateY(-2px) scale(1.02);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.1);
}

.price-tag.cycle.featured:hover {
  transform: translateY(-2px) scale(1.07);
}

.period {
  font-size: 12px;
  font-weight: 500;
  opacity: 0.8;
  margin-bottom: 4px;
}

.amount {
  font-size: 18px;
  font-weight: 700;
  line-height: 1;
  font-variant-numeric: tabular-nums;
}

/* 无价格占位符样式 */
.no-price-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 24px 16px;
  border: 2px dashed #d1d1d6;
  border-radius: 14px;
  background: rgba(142, 142, 147, 0.05);
  height: 80px;
  width: 100%;
  flex-shrink: 0;
}

.no-price-icon {
  color: #d1d1d6;
  margin-bottom: 8px;
}

.no-price-text {
  font-size: 14px;
  color: #8e8e93;
  font-weight: 500;
  text-align: center;
}

/* 卡片底部 */
.card-footer-section {
  padding: 20px 24px 24px 24px;
  background: rgba(248, 249, 250, 0.5);
  border-top: 0.5px solid rgba(0, 0, 0, 0.06);
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 20px;
}

.controls-section {
  display: flex;
  gap: 24px;
}

.control-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
  align-items: center;
}

.control-label {
  font-size: 13px;
  color: #8e8e93;
  font-weight: 500;
  text-align: center;
}

.actions-section {
  display: flex;
  gap: 8px;
}

.action-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 10px 16px;
  border-radius: 12px;
  border: none;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94);
  position: relative;
  overflow: hidden;
}

.action-btn::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.3), transparent);
  transition: left 0.5s;
}

.action-btn:hover::before {
  left: 100%;
}

.action-btn.primary {
  background: linear-gradient(135deg, #007AFF, #5AC8FA);
  color: white;
}

.action-btn.primary:hover {
  background: linear-gradient(135deg, #0056CC, #4A9FE7);
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(0, 122, 255, 0.3);
}

.action-btn.secondary {
  background: linear-gradient(135deg, #8E8E93, #AEAEB2);
  color: white;
}

.action-btn.secondary:hover {
  background: linear-gradient(135deg, #6D6D70, #8E8E93);
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(142, 142, 147, 0.3);
}

.action-btn.danger {
  background: linear-gradient(135deg, #FF3B30, #FF6B6B);
  color: white;
}

.action-btn.danger:hover {
  background: linear-gradient(135deg, #E6342A, #E65A5A);
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(255, 59, 48, 0.3);
}

/* 加载和空状态 */
.loading-container, .empty-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 80px 20px;
  text-align: center;
}

.loading-spinner {
  width: 40px;
  height: 40px;
  border: 3px solid rgba(0, 122, 255, 0.1);
  border-top: 3px solid #007AFF;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 20px;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.loading-text {
  font-size: 16px;
  color: #8e8e93;
  margin: 0;
}

.empty-icon {
  color: #d1d1d6;
  margin-bottom: 20px;
}

.empty-title {
  font-size: 22px;
  font-weight: 600;
  color: #1d1d1f;
  margin: 0 0 8px 0;
}

.empty-description {
  font-size: 16px;
  color: #8e8e93;
  margin: 0;
}

.pagination-container {
  display: flex;
  justify-content: center;
  padding: 32px 0;
  margin-top: 20px;
}

/* 中等屏幕优化 */
@media (max-width: 1024px) {
  .stats-container {
    grid-template-columns: repeat(2, 1fr);
    gap: 14px;
  }
}

/* 移动端优化 */
@media (max-width: 768px) {
  .plan-cards-container {
    grid-template-columns: 1fr;
    gap: 16px;
  }

  .plan-card {
    border-radius: 16px;
    min-height: 420px;
  }

  .card-header-section {
    padding: 20px 20px 12px 20px;
    flex-direction: column;
    gap: 12px;
    align-items: stretch;
  }

  .plan-title {
    font-size: 20px;
  }

  .card-content-section {
    padding: 16px 20px;
  }

  .spec-item {
    padding: 12px;
    gap: 12px;
  }

  .spec-icon {
    width: 36px;
    height: 36px;
  }

  .spec-value {
    font-size: 15px;
  }

  .price-tags {
    gap: 8px;
  }

  .price-tag {
    padding: 8px 12px;
    min-width: 70px;
  }

  .card-footer-section {
    padding: 16px 20px 20px 20px;
    flex-direction: column;
    gap: 16px;
    align-items: stretch;
  }

  .controls-section {
    justify-content: space-around;
    gap: 16px;
  }

  .actions-section {
    justify-content: center;
    gap: 6px;
  }

  .action-btn {
    padding: 8px 12px;
    font-size: 13px;
  }
}
</style>
