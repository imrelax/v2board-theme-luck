<template>
  <div class="server-group-management">
    <!-- 页面标题和操作栏 -->
    <div class="page-header">
      <h2 class="page-title">权限组管理</h2>
      <div class="action-bar">
        <n-button 
          type="primary" 
          @click="showCreateModal"
        >
          <template #icon>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="12" y1="5" x2="12" y2="19"></line>
              <line x1="5" y1="12" x2="19" y2="12"></line>
            </svg>
          </template>
          添加权限组
        </n-button>
        <n-button @click="refreshGroups" :loading="loading">
          <template #icon>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="23 4 23 10 17 10"></polyline>
              <polyline points="1 20 1 14 7 14"></polyline>
              <path d="m3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"></path>
            </svg>
          </template>
          刷新
        </n-button>
      </div>
    </div>

    <!-- 权限组表格 -->
    <div class="table-container">
      <n-spin :show="loading">
        <n-data-table
          :columns="tableColumns"
          :data="groups"
          :pagination="false"
          :scroll-x="800"
        />

        <!-- 空状态 -->
        <div v-if="!loading && groups.length === 0" class="empty-state">
          <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1">
            <circle cx="12" cy="12" r="10"></circle>
            <line x1="12" y1="8" x2="12" y2="12"></line>
            <line x1="12" y1="16" x2="12.01" y2="16"></line>
          </svg>
          <h3>暂无权限组</h3>
          <p>还没有添加任何权限组</p>
          <n-button type="primary" @click="showCreateModal">
            添加第一个权限组
          </n-button>
        </div>
      </n-spin>
    </div>

    <!-- 新增/编辑权限组模态框 -->
    <n-modal
      v-model:show="showModal"
      :title="editingGroup ? '编辑权限组' : '创建权限组'"
      preset="card"
      style="width: 500px"
      :mask-closable="false"
    >
      <n-form
        ref="formRef"
        :model="formData"
        :rules="formRules"
        label-placement="top"
        require-mark-placement="right-hanging"
      >
        <n-form-item label="组名" path="name">
          <n-input
            v-model:value="formData.name"
            placeholder="请输入权限组名称"
            clearable
          />
        </n-form-item>
      </n-form>

      <template #footer>
        <div class="modal-footer">
          <n-button @click="closeModal">取消</n-button>
          <n-button 
            type="primary" 
            @click="handleSave"
            :loading="saving"
          >
            {{ editingGroup ? '更新' : '创建' }}
          </n-button>
        </div>
      </template>
    </n-modal>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, h } from 'vue'
import { 
  NButton,
  NDataTable,
  NSpin,
  NModal,
  NForm,
  NFormItem,
  NInput,
  NIcon,
  useDialog,
  type DataTableColumns,
  type FormInst,
  type FormRules
} from 'naive-ui'
import { useMessage } from '@/composables/useToast'
import { adminApiClient } from '@/api/admin'
import type { ServerGroup, ServerGroupRequest } from '@/api/admin'

// 响应式数据
const loading = ref(false)
const saving = ref(false)
const showModal = ref(false)
const groups = ref<ServerGroup[]>([])
const editingGroup = ref<ServerGroup | null>(null)
const formRef = ref<FormInst | null>(null)
const message = useMessage()
const dialog = useDialog()

// 表单数据
const formData = reactive<ServerGroupRequest>({
  name: ''
})

// 表单验证规则
const formRules: FormRules = {
  name: [
    { required: true, message: '请输入权限组名称', trigger: 'blur' },
    { min: 1, max: 50, message: '权限组名称长度应在1-50个字符之间', trigger: 'blur' }
  ]
}

// 表格列定义
const tableColumns: DataTableColumns<ServerGroup> = [
  {
    title: '组ID',
    key: 'id',
    width: 80,
    align: 'center'
  },
  {
    title: '组名称',
    key: 'name',
    minWidth: 150
  },
  {
    title: '用户数量',
    key: 'user_count',
    width: 120,
    align: 'center',
    render: (row) => {
      return h('div', { class: 'stat-cell' }, [
        h(NIcon, { size: 16, style: { marginRight: '4px', color: '#18a058' } }, {
          default: () => h('svg', {
            viewBox: '0 0 24 24',
            fill: 'none',
            stroke: 'currentColor',
            'stroke-width': '2'
          }, [
            h('path', { d: 'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2' }),
            h('circle', { cx: '12', cy: '7', r: '4' })
          ])
        }),
        h('span', row.user_count.toString())
      ])
    }
  },
  {
    title: '节点数量',
    key: 'server_count',
    width: 120,
    align: 'center',
    render: (row) => {
      return h('div', { class: 'stat-cell' }, [
        h(NIcon, { size: 16, style: { marginRight: '4px', color: '#2080f0' } }, {
          default: () => h('svg', {
            viewBox: '0 0 24 24',
            fill: 'none',
            stroke: 'currentColor',
            'stroke-width': '2'
          }, [
            h('ellipse', { cx: '12', cy: '5', rx: '9', ry: '3' }),
            h('path', { d: 'M3 5v14a9 3 0 0 0 18 0V5' }),
            h('path', { d: 'M3 12a9 3 0 0 0 18 0' })
          ])
        }),
        h('span', row.server_count.toString())
      ])
    }
  },
  {
    title: '操作',
    key: 'actions',
    width: 150,
    align: 'center',
    render: (row) => {
      return h('div', { class: 'action-buttons' }, [
        h(NButton, {
          size: 'small',
          type: 'primary',
          ghost: true,
          style: { marginRight: '8px' },
          onClick: () => handleEdit(row)
        }, { default: () => '编辑' }),
        h(NButton, {
          size: 'small',
          type: 'error',
          ghost: true,
          onClick: () => handleDelete(row)
        }, { default: () => '删除' })
      ])
    }
  }
]

// 获取权限组列表
const fetchGroups = async () => {
  try {
    loading.value = true
    groups.value = await adminApiClient.getServerGroups()
  } catch (error: any) {
    message.error(error.message || '获取权限组列表失败')
  } finally {
    loading.value = false
  }
}

// 刷新权限组列表
const refreshGroups = () => {
  fetchGroups()
}

// 显示创建模态框
const showCreateModal = () => {
  editingGroup.value = null
  formData.name = ''
  showModal.value = true
}

// 处理编辑
const handleEdit = (group: ServerGroup) => {
  editingGroup.value = group
  formData.id = group.id
  formData.name = group.name
  showModal.value = true
}

// 处理删除
const handleDelete = (group: ServerGroup) => {
  dialog.warning({
    title: '确认删除',
    content: `确定要删除权限组 "${group.name}" 吗？`,
    positiveText: '删除',
    negativeText: '取消',
    onPositiveClick: async () => {
      try {
        await adminApiClient.deleteServerGroup(group.id)
        message.success('删除成功')
        await fetchGroups()
      } catch (error: any) {
        message.error(error.message || '删除失败')
      }
    }
  })
}

// 处理保存
const handleSave = async () => {
  if (!formRef.value) return
  
  try {
    await formRef.value.validate()
    saving.value = true
    
    await adminApiClient.saveServerGroup(formData)
    message.success(editingGroup.value ? '更新成功' : '创建成功')
    closeModal()
    await fetchGroups()
  } catch (error: any) {
    if (error.message) {
      message.error(error.message)
    }
  } finally {
    saving.value = false
  }
}

// 关闭模态框
const closeModal = () => {
  showModal.value = false
  editingGroup.value = null
  formData.id = undefined
  formData.name = ''
}

// 组件挂载时获取数据
onMounted(() => {
  fetchGroups()
})
</script>

<style scoped>
.server-group-management {
  padding: 24px;
  background: #f5f5f5;
  min-height: 100vh;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  padding: 0 4px;
}

.page-title {
  margin: 0;
  font-size: 24px;
  font-weight: 600;
  color: #1a1a1a;
}

.action-bar {
  display: flex;
  gap: 12px;
}

.table-container {
  background: white;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.empty-state {
  text-align: center;
  padding: 60px 20px;
  color: #666;
}

.empty-state svg {
  margin-bottom: 16px;
  opacity: 0.5;
}

.empty-state h3 {
  margin: 0 0 8px 0;
  font-size: 18px;
  color: #333;
}

.empty-state p {
  margin: 0 0 24px 0;
  color: #666;
}

.stat-cell {
  display: flex;
  align-items: center;
  justify-content: center;
}

.action-buttons {
  display: flex;
  justify-content: center;
  align-items: center;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .server-group-management {
    padding: 16px;
  }
  
  .page-header {
    flex-direction: column;
    align-items: stretch;
    gap: 16px;
  }
  
  .action-bar {
    justify-content: center;
  }
  
  .table-container {
    padding: 16px;
    border-radius: 8px;
  }
}
</style>
