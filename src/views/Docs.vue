<template>
  <div class="docs-page">
    <div class="docs-container">
      <!-- 页面标题 -->
      <div class="page-header">
        <div class="header-content">
          <div class="header-icon">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
              <polyline points="14,2 14,8 20,8"/>
              <line x1="16" y1="13" x2="8" y2="13"/>
              <line x1="16" y1="17" x2="8" y2="17"/>
              <polyline points="10,9 9,9 8,9"/>
            </svg>
          </div>
          <div class="header-text">
            <h1 class="page-title">{{ tString('app.docs.title') }}</h1>
            <p class="page-subtitle">{{ tString('app.docs.subtitle') }}</p>
          </div>
        </div>
      </div>

      <!-- 文档内容 -->
      <div class="docs-content">
        <!-- 加载状态 -->
        <div v-if="loading" class="loading-container">
          <div class="loading-spinner"></div>
          <p>{{ tString('app.docs.loading') }}</p>
        </div>

        <!-- 错误状态 -->
        <div v-else-if="error" class="error-container">
          <div class="error-icon">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="12" cy="12" r="10"/>
              <line x1="12" y1="8" x2="12" y2="12"/>
              <line x1="12" y1="16" x2="12.01" y2="16"/>
            </svg>
          </div>
          <h3>{{ tString('app.common.loadFailed') }}</h3>
          <p>{{ error }}</p>
          <AppButton variant="primary" size="md" @click="loadDocuments">
            {{ tString('app.common.reload') }}
          </AppButton>
        </div>

        <!-- 文档列表 -->
        <div v-else-if="documents.length > 0" class="docs-container">


          <!-- 分类筛选 -->
          <div class="category-filter">
            <button
              v-for="category in categories"
              :key="category"
              class="category-btn"
              :class="{ 'active': selectedCategory === category }"
              @click="selectedCategory = category"
            >
              {{ category || tString('app.common.all') }}
            </button>
          </div>

          <!-- 文档网格 -->
          <div class="docs-grid">
            <div
              v-for="doc in filteredDocuments"
              :key="doc.id"
              class="doc-card"
              @click="selectDocument(doc)"
            >
              <div class="doc-card-header">
                <h4 class="doc-card-title">{{ doc.title }}</h4>
                <div class="doc-card-meta">
                  <span class="doc-card-category" v-if="doc.category">{{ doc.category }}</span>
                  <span class="doc-card-date">{{ formatDate(doc.updated_at) }}</span>
                </div>
              </div>
              <div class="doc-card-preview">
                {{ tString('app.docs.clickToView') }}
              </div>
              <div class="doc-card-action">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M9 18l6-6-6-6"/>
                </svg>
              </div>
            </div>
          </div>
        </div>

        <!-- 空状态 -->
        <div v-else class="empty-container">
          <div class="empty-icon">
            <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
              <polyline points="14,2 14,8 20,8"/>
            </svg>
          </div>
          <h3>{{ tString('app.docs.empty') }}</h3>
          <p>{{ tString('app.docs.emptyDesc') }}</p>
        </div>

        <!-- 文档模态框 -->
        <div v-if="showModal" class="modal-backdrop" @click="closeModal">
          <div class="modal-dialog" @click.stop>
            <div class="modal-content">
              <!-- 模态框头部 -->
              <div class="modal-header">
                <h4 class="modal-title">{{ modalDocument?.title }}</h4>
              </div>

              <!-- 模态框元信息 -->
              <div class="modal-meta" v-if="modalDocument">
                <span class="badge bg-primary" v-if="modalDocument.category">{{ modalDocument.category }}</span>
                <small class="text-muted">{{ tString('app.docs.updatedPrefix') }}{{ formatDate(modalDocument.updated_at) }}</small>
              </div>

              <!-- 模态框主体 -->
              <div class="modal-body">
                <div v-if="modalLoading" class="text-center py-4">
                  <div class="spinner-border text-primary" role="status">
                    <span class="visually-hidden">{{ tString('app.common.loading') }}</span>
                  </div>
                  <p class="mt-2 text-muted">{{ tString('app.docs.loadingContent') }}</p>
                </div>
                <div v-else-if="modalDocument?.content" class="document-content" v-html="modalDocument.content"></div>
                <div v-else class="text-center py-4">
                  <p class="text-muted">{{ tString('app.docs.emptyContent') }}</p>
                </div>
              </div>

              <!-- 模态框底部 -->
              <div class="modal-footer">
                <AppButton variant="secondary" size="md" @click="closeModal">{{ tString('app.common.close') }}</AppButton>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { apiClient, type DocumentInfo } from '@/api/client'
import AppButton from '@/components/ui/AppButton.vue'
import { useGlobalI18n } from '@/i18n'

const { tString } = useGlobalI18n()

// 响应式数据
const loading = ref(true)
const error = ref('')
const documents = ref<DocumentInfo[]>([])
const selectedCategory = ref('')
const showModal = ref(false)
const modalDocument = ref<DocumentInfo | null>(null)
const modalLoading = ref(false)

// 计算属性
const categories = computed(() => {
  const cats = [''] // 空字符串表示"全部"
  documents.value.forEach(doc => {
    if (doc.category && !cats.includes(doc.category)) {
      cats.push(doc.category)
    }
  })
  return cats
})

const filteredDocuments = computed(() => {
  if (!selectedCategory.value) {
    return documents.value
  }
  return documents.value.filter(doc => doc.category === selectedCategory.value)
})

// 方法
const loadDocuments = async () => {
  try {
    loading.value = true
    error.value = ''
    documents.value = await apiClient.getDocuments()

    // 按排序字段和更新时间排序
    documents.value.sort((a, b) => {
      if (a.sort !== b.sort) {
        return a.sort - b.sort
      }
      return b.updated_at - a.updated_at
    })

    // 不再默认选择文档，让用户主动点击
  } catch (err: any) {
    error.value = err.message || '加载文档失败'
  } finally {
    loading.value = false
  }
}

const selectDocument = async (doc: DocumentInfo) => {
  try {
    showModal.value = true
    modalDocument.value = doc

    // 如果文档没有内容，则从API获取详情
    if (!doc.content) {
      modalLoading.value = true
      const fullDoc = await apiClient.getDocumentById(doc.id)
      modalDocument.value = fullDoc
    }
  } catch (err: any) {
    error.value = err.message || '获取文档详情失败'
  } finally {
    modalLoading.value = false
  }
}

const closeModal = () => {
  showModal.value = false
  modalDocument.value = null
  modalLoading.value = false
}

const formatDate = (timestamp: number) => {
  return new Date(timestamp * 1000).toLocaleDateString('zh-CN')
}


// 生命周期
onMounted(() => {
  loadDocuments()
})


</script>

<style scoped>


.docs-page {
  min-height: auto;
  background: transparent;
  padding: 0;
}

.docs-container {
  max-width: 1400px;
  margin: 0 auto;
}

/* 加载状态 */
.loading-container {
  padding: 80px 40px;
  text-align: center;
}

.loading-spinner {
  width: 40px;
  height: 40px;
  border: 4px solid #f0f0f0;
  border-top: 4px solid #66c9b3;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 0 auto 20px;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

/* 错误状态 */
.error-container {
  padding: 80px 40px;
  text-align: center;
}

.error-icon {
  color: #ff6b6b;
  margin-bottom: 20px;
}

.error-container h3 {
  margin: 0 0 12px 0;
  font-size: 20px;
  color: #1d1d1f;
}

.error-container p {
  margin: 0 0 24px 0;
  color: #666;
}

/* 加载状态 */
.loading-state,
.loading-content {
  padding: 80px 40px;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.loading-spinner {
  width: 40px;
  height: 40px;
  border: 3px solid #f3f3f3;
  border-top: 3px solid #66c9b3;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 20px;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.loading-state p,
.loading-content p {
  margin: 0;
  font-size: 16px;
  color: #666;
}

/* 空状态 */
.empty-container {
  padding: 80px 40px;
  text-align: center;
}

.empty-icon {
  color: #ccc;
  margin-bottom: 20px;
}

.empty-container h3 {
  margin: 0 0 12px 0;
  font-size: 20px;
  color: #1d1d1f;
}

.empty-container p {
  margin: 0;
  color: #666;
}

/* 文档容器 */
.docs-container {
  background: white;
  border-radius: 16px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
  overflow: hidden;
}



/* 分类筛选 */
.category-filter {
  padding: 24px 32px;
  border-bottom: 1px solid #f0f0f0;
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
  justify-content: center;
}

.category-btn {
  padding: 8px 16px;
  border: 2px solid #e9ecef;
  background: white;
  color: #666;
  border-radius: 20px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}

.category-btn:hover {
  border-color: #66c9b3;
  color: #66c9b3;
}

.category-btn.active {
  background: linear-gradient(135deg, #66c9b3 0%, #84d2c1 100%);
  border-color: #66c9b3;
  color: white;
}

/* 文档网格 */
.docs-grid {
  padding: 32px;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 24px;
}

/* 文档卡片 */
.doc-card {
  background: white;
  border: 1px solid #f0f0f0;
  border-radius: 12px;
  padding: 24px;
  cursor: pointer;
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;
}

.doc-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.1);
  border-color: #66c9b3;
}

.doc-card-header {
  margin-bottom: 16px;
}

.doc-card-title {
  margin: 0 0 12px 0;
  font-size: 18px;
  font-weight: 600;
  color: #1d1d1f;
  line-height: 1.4;
}

.doc-card-meta {
  display: flex;
  gap: 12px;
  align-items: center;
  flex-wrap: wrap;
}

.doc-card-category {
  background: linear-gradient(135deg, #66c9b3 0%, #84d2c1 100%);
  color: white;
  padding: 4px 12px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;
}

.doc-card-date {
  color: #666;
  font-size: 14px;
}

.doc-card-preview {
  color: #666;
  font-size: 14px;
  margin-bottom: 16px;
  padding: 12px;
  background: #f8f9fa;
  border-radius: 8px;
  text-align: center;
}

.doc-card-action {
  position: absolute;
  top: 24px;
  right: 24px;
  color: #ccc;
  transition: all 0.2s;
}

.doc-card:hover .doc-card-action {
  color: #66c9b3;
  transform: translateX(4px);
}



.doc-title {
  margin: 0 0 8px 0;
  font-size: 16px;
  font-weight: 600;
  color: #1d1d1f;
  line-height: 1.4;
}

.doc-meta {
  display: flex;
  gap: 12px;
  align-items: center;
}

.doc-category {
  background: #66c9b3;
  color: white;
  padding: 2px 8px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;
}

.doc-date {
  font-size: 12px;
  color: #8e8e93;
}

.doc-preview {
  font-size: 14px;
  color: #666;
  line-height: 1.5;
}

/* 文档详情 */
.document-detail {
  flex: 1;
  padding: 32px;
  overflow-y: auto;
}

.detail-header {
  margin-bottom: 32px;
  padding-bottom: 20px;
  border-bottom: 1px solid #f0f0f0;
}

.detail-title {
  margin: 0 0 12px 0;
  font-size: 28px;
  font-weight: 700;
  color: #1d1d1f;
}

.detail-meta {
  display: flex;
  gap: 16px;
  align-items: center;
}

.detail-category {
  background: #66c9b3;
  color: white;
  padding: 4px 12px;
  border-radius: 16px;
  font-size: 14px;
  font-weight: 500;
}

.detail-date {
  font-size: 14px;
  color: #8e8e93;
}

.detail-content {
  font-size: 16px;
  line-height: 1.8;
  color: #333;
}

/* 文档内容样式 */
.detail-content h1,
.detail-content h2,
.detail-content h3,
.detail-content h4,
.detail-content h5,
.detail-content h6 {
  margin: 32px 0 16px 0;
  color: #1d1d1f;
  font-weight: 600;
}

.detail-content h1 { font-size: 24px; }
.detail-content h2 { font-size: 22px; }
.detail-content h3 { font-size: 20px; }
.detail-content h4 { font-size: 18px; }

.detail-content p {
  margin: 16px 0;
}

.detail-content ul,
.detail-content ol {
  margin: 16px 0;
  padding-left: 24px;
}

.detail-content li {
  margin: 8px 0;
}

.detail-content code {
  background: #f5f5f5;
  padding: 2px 6px;
  border-radius: 4px;
  font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
  font-size: 14px;
}

.detail-content pre {
  background: #f5f5f5;
  padding: 16px;
  border-radius: 8px;
  overflow-x: auto;
  margin: 16px 0;
}

.detail-content blockquote {
  border-left: 4px solid #66c9b3;
  padding-left: 16px;
  margin: 16px 0;
  color: #666;
  font-style: italic;
}

.detail-content img {
  max-width: 100%;
  height: auto;
  border-radius: 8px;
  margin: 16px 0;
}

.detail-content table {
  width: 100%;
  border-collapse: collapse;
  margin: 16px 0;
}

.detail-content th,
.detail-content td {
  border: 1px solid #e0e0e0;
  padding: 12px;
  text-align: left;
}

.detail-content th {
  background: #f8f9fa;
  font-weight: 600;
}

/* 页面标题 */
.page-header {
  background: white;
  border-radius: 16px;
  padding: 32px;
  margin-bottom: 24px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.header-content {
  display: flex;
  align-items: center;
  gap: 20px;
}

.header-icon {
  width: 64px;
  height: 64px;
  background: linear-gradient(135deg, #66c9b3 0%, #84d2c1 100%);
  border-radius: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  flex-shrink: 0;
}

.header-text {
  flex: 1;
}

.page-title {
  margin: 0 0 8px 0;
  font-size: 32px;
  font-weight: 700;
  color: #1d1d1f;
}

.page-subtitle {
  margin: 0;
  font-size: 16px;
  color: #8e8e93;
  font-weight: 500;
}



/* 桌面通用模态框样式 */
.modal-backdrop {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.5);
  z-index: 1050;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1rem;
}

.modal-dialog {
  position: relative;
  width: 100%;
  max-width: 900px;
  margin: 0 auto;
}

.modal-content {
  position: relative;
  display: flex;
  flex-direction: column;
  width: 100%;
  background-color: #fff;
  background-clip: padding-box;
  border: 1px solid rgba(0, 0, 0, 0.2);
  border-radius: 0.5rem;
  box-shadow: 0 0.5rem 1rem rgba(0, 0, 0, 0.15);
  max-height: 90vh;
  overflow: hidden;
}

.modal-header {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: space-between;
  padding: 1rem 1.5rem;
  border-bottom: 1px solid #dee2e6;
  border-top-left-radius: calc(0.5rem - 1px);
  border-top-right-radius: calc(0.5rem - 1px);
}

.modal-title {
  margin: 0;
  line-height: 1.5;
  font-size: 1.25rem;
  font-weight: 500;
  color: #212529;
}



.modal-meta {
  padding: 0.75rem 1.5rem;
  background-color: #f8f9fa;
  border-bottom: 1px solid #dee2e6;
  display: flex;
  align-items: center;
  gap: 1rem;
}

.badge {
  display: inline-block;
  padding: 0.35em 0.65em;
  font-size: 0.75em;
  font-weight: 700;
  line-height: 1;
  color: #fff;
  text-align: center;
  white-space: nowrap;
  vertical-align: baseline;
  border-radius: 0.375rem;
}

.bg-primary {
  background-color: #66c9b3 !important;
}

.text-muted {
  color: #6c757d !important;
}

.modal-body {
  position: relative;
  flex: 1 1 auto;
  padding: 1.5rem;
  overflow-y: auto;
}

.modal-footer {
  display: flex;
  flex-wrap: wrap;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  padding: 0.75rem 1.5rem;
  border-top: 1px solid #dee2e6;
  border-bottom-right-radius: calc(0.5rem - 1px);
  border-bottom-left-radius: calc(0.5rem - 1px);
}



.spinner-border {
  display: inline-block;
  width: 2rem;
  height: 2rem;
  vertical-align: -0.125em;
  border: 0.25em solid currentcolor;
  border-right-color: transparent;
  border-radius: 50%;
  animation: spinner-border 0.75s linear infinite;
}

.text-primary {
  color: #66c9b3 !important;
}

.text-center {
  text-align: center !important;
}

.py-4 {
  padding-top: 1.5rem !important;
  padding-bottom: 1.5rem !important;
}

.mt-2 {
  margin-top: 0.5rem !important;
}

.visually-hidden {
  position: absolute !important;
  width: 1px !important;
  height: 1px !important;
  padding: 0 !important;
  margin: -1px !important;
  overflow: hidden !important;
  clip: rect(0, 0, 0, 0) !important;
  white-space: nowrap !important;
  border: 0 !important;
}

@keyframes spinner-border {
  to {
    transform: rotate(360deg);
  }
}

/* 文档内容样式 */
.document-content {
  line-height: 1.8;
  color: #333;
  word-wrap: break-word;
  overflow-wrap: break-word;
}

.document-content h1,
.document-content h2,
.document-content h3,
.document-content h4,
.document-content h5,
.document-content h6 {
  margin-top: 1.5rem;
  margin-bottom: 1rem;
  font-weight: 600;
  color: #212529;
  line-height: 1.4;
}

.document-content h1 {
  font-size: 2rem;
}

.document-content h2 {
  font-size: 1.75rem;
}

.document-content h3 {
  font-size: 1.5rem;
}

.document-content p {
  margin-bottom: 1rem;
  line-height: 1.8;
}

.document-content br {
  line-height: 1.8;
}

.document-content div {
  margin-bottom: 0.5rem;
}

/* 处理换行和空白 */
.document-content {
  white-space: pre-wrap;
}

.document-content img {
  max-width: 100%;
  height: auto;
  border-radius: 0.375rem;
  margin: 1rem 0;
}

.document-content pre {
  background-color: #f8f9fa;
  border: 1px solid #e9ecef;
  border-radius: 0.375rem;
  padding: 1rem;
  overflow-x: auto;
  margin: 1rem 0;
}

.document-content code {
  background-color: #f8f9fa;
  color: #e83e8c;
  padding: 0.2rem 0.4rem;
  border-radius: 0.25rem;
  font-size: 0.875em;
}

.document-content blockquote {
  margin: 1rem 0;
  padding: 0.5rem 1rem;
  border-left: 0.25rem solid #66c9b3;
  background-color: #f8f9fa;
}

.document-content ul,
.document-content ol {
  margin-bottom: 1rem;
  padding-left: 2rem;
}

.document-content li {
  margin-bottom: 0.25rem;
}

.document-content table {
  width: 100%;
  margin-bottom: 1rem;
  border-collapse: collapse;
}

.document-content th,
.document-content td {
  padding: 0.75rem;
  border: 1px solid #dee2e6;
  text-align: left;
}

.document-content th {
  background-color: #f8f9fa;
  font-weight: 600;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .docs-page {
    padding: 16px;
  }

  .page-header {
    padding: 24px;
  }

  .header-content {
    flex-direction: column;
    text-align: center;
    gap: 16px;
  }

  .page-title {
    font-size: 24px;
  }

  .docs-section {
    padding: 24px;
  }

  .section-header {
    flex-direction: column;
    text-align: center;
    gap: 12px;
  }

  .step-item {
    flex-direction: column;
    text-align: center;
    gap: 16px;
  }

  .client-grid {
    grid-template-columns: 1fr;
  }

  .support-grid {
    grid-template-columns: 1fr;
  }

  /* 移动端模态框 */
  .modal-backdrop {
    padding: 0.5rem;
  }

  .modal-dialog {
    max-width: 100%;
    margin: 0;
  }

  .modal-content {
    max-height: 95vh;
  }

  .modal-header {
    padding: 1rem;
  }

  .modal-title {
    font-size: 1.1rem;
  }

  .modal-meta {
    padding: 0.75rem 1rem;
    flex-direction: column;
    align-items: flex-start;
    gap: 0.5rem;
  }

  .modal-body {
    padding: 1rem;
  }

  .modal-footer {
    padding: 0.75rem 1rem;
  }
}
</style>
