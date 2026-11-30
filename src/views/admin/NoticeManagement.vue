<template>
  <div class="notice-management">
    <!-- 页面头部操作区 -->
    <div class="header-actions">
      <n-button type="primary" @click="handleAdd">
        <template #icon>
          <n-icon><Plus /></n-icon>
        </template>
        添加公告
      </n-button>
    </div>

    <!-- 公告列表表格 -->
    <n-card class="table-card">
      <n-data-table
        :columns="columns"
        :data="adminStore.notices"
        :loading="adminStore.noticeLoading"
        :pagination="false"
        :scroll-x="1200"
        size="small"
        striped
      />
    </n-card>

    <!-- 新建/编辑模态框 -->
    <n-modal
      v-model:show="showModal"
      :title="modalTitle"
      preset="card"
      style="width: 90%; max-width: 800px;"
      :mask-closable="false"
    >
      <n-form
        ref="formRef"
        :model="formData"
        :rules="rules"
        label-placement="top"
        label-width="auto"
      >
        <n-form-item label="标题" path="title">
          <n-input
            v-model:value="formData.title"
            placeholder="请输入公告标题"
            maxlength="100"
            show-count
          />
        </n-form-item>
        
        <n-form-item label="内容" path="content">
          <n-input
            v-model:value="formData.content"
            type="textarea"
            :rows="12"
            placeholder="请输入公告内容，支持Markdown格式"
            maxlength="5000"
            show-count
          />
        </n-form-item>
        
        <n-form-item label="标签" path="tags">
          <n-dynamic-tags
            v-model:value="formData.tags"
            :max="10"
            placeholder="输入后回车添加标签"
          />
        </n-form-item>
        
        <n-form-item label="图片URL" path="img_url">
          <n-input
            v-model:value="formData.img_url"
            placeholder="请输入图片URL（可选）"
          />
        </n-form-item>
        
        <n-form-item label="显示状态" path="show">
          <n-switch
            v-model:value="formData.show"
            :checked-value="1"
            :unchecked-value="0"
          >
            <template #checked>显示</template>
            <template #unchecked>隐藏</template>
          </n-switch>
        </n-form-item>
      </n-form>
      
      <template #footer>
        <n-space justify="end">
          <n-button @click="handleCancel">取消</n-button>
          <n-button
            type="primary"
            @click="handleSave"
            :loading="adminStore.noticeSaveLoading"
          >
            {{ adminStore.noticeSaveLoading ? '保存中...' : '保存' }}
          </n-button>
        </n-space>
      </template>
    </n-modal>
  </div>
</template>

<script setup lang="ts">
import { ref, h, onMounted, computed } from 'vue'
import {
  NButton,
  NCard,
  NDataTable,
  NModal,
  NForm,
  NFormItem,
  NInput,
  NDynamicTags,
  NSwitch,
  NSpace,
  NIcon,
  NTag,
  NPopconfirm,
  type DataTableColumns,
  type FormInst,
  type FormRules
} from 'naive-ui'
import { useMessage } from '@/composables/useToast'
import { Plus, Edit, Trash } from '@vicons/tabler'
import { useAdminStore } from '@/stores/admin'
import type { Notice } from '@/api/admin'
import dayjs from 'dayjs'

// 组件状态
const adminStore = useAdminStore()
const message = useMessage()
const showModal = ref(false)
const formRef = ref<FormInst>()

// 表单数据
const formData = ref<Notice>({
  title: '',
  content: '',
  tags: [],
  img_url: '',
  show: 1
})

// 表单验证规则
const rules: FormRules = {
  title: {
    required: true,
    message: '请输入公告标题',
    trigger: 'blur'
  },
  content: {
    required: true,
    message: '请输入公告内容',
    trigger: 'blur'
  }
}

// 模态框标题
const modalTitle = computed(() => {
  return formData.value.id ? '编辑公告' : '新建公告'
})

// 表格列定义
const columns: DataTableColumns<Notice> = [
  {
    title: '#',
    key: 'id',
    width: 80,
    align: 'center'
  },
  {
    title: '显示',
    key: 'show',
    width: 100,
    align: 'center',
    render: (row: Notice) => h(NSwitch, {
      value: row.show === 1,
      size: 'small',
      onUpdateValue: () => handleToggleShow(row.id!)
    })
  },
  {
    title: '标题',
    key: 'title',
    minWidth: 200,
    ellipsis: {
      tooltip: true
    }
  },
  {
    title: '标签',
    key: 'tags',
    width: 200,
    render: (row: Notice) => {
      if (!row.tags || row.tags.length === 0) return '-'
      return h('div', { class: 'tags-container' }, 
        row.tags.slice(0, 3).map(tag => 
          h(NTag, { 
            type: 'info', 
            size: 'small',
            style: { marginRight: '4px', marginBottom: '2px' }
          }, { default: () => tag })
        ).concat(
          row.tags.length > 3 ? [h(NTag, { 
            type: 'default', 
            size: 'small' 
          }, { default: () => `+${row.tags!.length - 3}` })] : []
        )
      )
    }
  },
  {
    title: '创建时间',
    key: 'created_at',
    width: 180,
    align: 'center',
    render: (row: Notice) => row.created_at ? 
      dayjs(row.created_at * 1000).format('YYYY/MM/DD HH:mm') : '-'
  },
  {
    title: '操作',
    key: 'actions',
    width: 150,
    align: 'center',
    fixed: 'right',
    render: (row: Notice) => h('div', {
      style: {
        display: 'flex',
        gap: '8px',
        justifyContent: 'center',
        alignItems: 'center'
      }
    }, [
      h(NButton, {
        size: 'small',
        type: 'primary',
        ghost: true,
        onClick: () => handleEdit(row)
      }, {
        default: () => '编辑',
        icon: () => h(NIcon, null, { default: () => h(Edit) })
      }),
      h(NPopconfirm, {
        onPositiveClick: () => handleDelete(row.id!)
      }, {
        trigger: () => h(NButton, {
          size: 'small',
          type: 'error',
          ghost: true
        }, {
          default: () => '删除',
          icon: () => h(NIcon, null, { default: () => h(Trash) })
        }),
        default: () => '确定删除这条公告吗？'
      })
    ])
  }
]

// 方法
const handleAdd = () => {
  resetForm()
  showModal.value = true
}

const handleEdit = (notice: Notice) => {
  formData.value = { 
    ...notice,
    tags: notice.tags ? [...notice.tags] : []
  }
  showModal.value = true
}

const handleCancel = () => {
  showModal.value = false
  resetForm()
}

const resetForm = () => {
  formData.value = {
    title: '',
    content: '',
    tags: [],
    img_url: '',
    show: 1
  }
}

const handleSave = async () => {
  try {
    await formRef.value?.validate()
    const result = await adminStore.saveNotice(formData.value)
    if (result) {
      message.success('保存成功')
      showModal.value = false
      resetForm()
    } else {
      message.error('保存失败')
    }
  } catch (error) {
    // 验证失败，不需要处理
  }
}

const handleDelete = async (id: number) => {
  const result = await adminStore.deleteNotice(id)
  if (result) {
    message.success('删除成功')
  } else {
    message.error('删除失败')
  }
}

const handleToggleShow = async (id: number) => {
  const result = await adminStore.toggleNoticeShow(id)
  if (!result) {
    message.error('操作失败')
  }
}

// 生命周期
onMounted(() => {
  adminStore.loadNotices()
})
</script>

<style scoped>
.notice-management {
  padding: 20px;
}

.header-actions {
  margin-bottom: 20px;
  display: flex;
  justify-content: flex-end;
}

.table-card {
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.tags-container {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}

.action-buttons {
  display: flex;
  align-items: center;
  justify-content: center;
}

/* 移动端适配 */
@media (max-width: 768px) {
  .notice-management {
    padding: 16px;
  }
  
  .header-actions {
    margin-bottom: 16px;
  }
}
</style>
