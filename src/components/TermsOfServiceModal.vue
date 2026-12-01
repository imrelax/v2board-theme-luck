<template>
  <n-modal
    v-model:show="showModal"
    :mask-closable="true"
    :close-on-esc="true"
    preset="card"
    :title="termsConfig.title"
    class="terms-modal"
    :style="{ maxWidth: '600px', width: '90vw' }"
  >
    <div class="terms-content" v-html="termsConfig.content"></div>
    
    <template #footer>
      <div class="terms-footer">
        <n-button
          type="primary"
          size="large"
          @click="closeModal"
          class="terms-close-button"
        >
          {{ tString('app.common.agreeTerms') }}
        </n-button>
      </div>
    </template>
  </n-modal>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useGlobalI18n } from '@/i18n'

const { tString } = useGlobalI18n()

// Props
interface Props {
  show: boolean
}

const props = defineProps<Props>()

// Emits
const emit = defineEmits<{
  'update:show': [value: boolean]
}>()

// 服务条款配置
const termsConfig = computed(() => {
  const globalCfg = (window as any).V2BOARD_CONFIG
  const config = globalCfg?.TERMS_OF_SERVICE || globalCfg?.LOGIN_LOGO?.TERMS_OF_SERVICE
  return {
    title: config?.TITLE || tString('app.common.termsTitle'),
    content: config?.CONTENT || `<p>${tString('app.common.termsTitle')}</p>`
  }
})

// 模态框显示状态
const showModal = computed({
  get: () => props.show,
  set: (value: boolean) => emit('update:show', value)
})

// 关闭模态框
const closeModal = () => {
  showModal.value = false
}
</script>

<style scoped>
/* 服务条款内容样式 */
.terms-content {
  max-height: 60vh;
  overflow-y: auto;
  padding: 0 4px;
  line-height: 1.6;
  color: #3c3c43;
  
  /* iOS 风格的文字渲染 */
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  text-rendering: optimizeLegibility;
}

/* 标题样式 */
.terms-content :deep(h3) {
  font-size: 18px;
  font-weight: 600;
  color: #1d1d1f;
  margin: 24px 0 12px 0;
  padding-bottom: 8px;
  border-bottom: 1px solid rgba(0, 0, 0, 0.1);
}

.terms-content :deep(h3:first-child) {
  margin-top: 0;
}

/* 段落样式 */
.terms-content :deep(p) {
  margin: 12px 0;
  font-size: 15px;
  line-height: 1.5;
}

/* 列表样式 */
.terms-content :deep(ul) {
  margin: 12px 0;
  padding-left: 20px;
}

.terms-content :deep(li) {
  margin: 8px 0;
  font-size: 15px;
  line-height: 1.5;
}

/* 强调文本样式 */
.terms-content :deep(strong) {
  font-weight: 600;
  color: #1d1d1f;
}

/* 底部按钮区域 */
.terms-footer {
  display: flex;
  justify-content: center;
  padding-top: 16px;
}

/* iOS 风格关闭按钮 */
.terms-close-button {
  min-width: 160px;
  height: 44px;
  border-radius: 12px;
  font-size: 16px;
  font-weight: 600;
  background: linear-gradient(135deg, #007AFF 0%, #0056CC 100%);
  border: none;
  box-shadow: 
    0 8px 24px rgba(0, 122, 255, 0.3),
    0 4px 12px rgba(0, 122, 255, 0.2),
    inset 0 1px 0 rgba(255, 255, 255, 0.3);
  transition: all 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94);
}

.terms-close-button:hover {
  transform: translateY(-2px);
  box-shadow: 
    0 12px 32px rgba(0, 122, 255, 0.4),
    0 6px 16px rgba(0, 122, 255, 0.3),
    inset 0 1px 0 rgba(255, 255, 255, 0.4);
}

.terms-close-button:active {
  transform: translateY(0) scale(0.98);
  transition: all 0.1s ease;
}

/* 自定义滚动条 */
.terms-content::-webkit-scrollbar {
  width: 6px;
}

.terms-content::-webkit-scrollbar-track {
  background: rgba(0, 0, 0, 0.05);
  border-radius: 3px;
}

.terms-content::-webkit-scrollbar-thumb {
  background: rgba(0, 0, 0, 0.2);
  border-radius: 3px;
  transition: background 0.3s ease;
}

.terms-content::-webkit-scrollbar-thumb:hover {
  background: rgba(0, 0, 0, 0.3);
}

/* 响应式设计 */
@media (max-width: 480px) {
  .terms-content {
    max-height: 50vh;
    padding: 0 2px;
  }
  
  .terms-content :deep(h3) {
    font-size: 16px;
    margin: 20px 0 10px 0;
  }
  
  .terms-content :deep(p),
  .terms-content :deep(li) {
    font-size: 14px;
  }
  
  .terms-close-button {
    min-width: 140px;
    height: 42px;
    font-size: 15px;
  }
}
</style>

<style>
/* 全局模态框样式覆盖 */
.terms-modal .n-card {
  border-radius: 20px !important;
  box-shadow: 
    0 32px 64px rgba(0, 0, 0, 0.15),
    0 16px 32px rgba(0, 0, 0, 0.1),
    0 8px 16px rgba(0, 0, 0, 0.05) !important;
}

.terms-modal .n-card__header {
  padding: 24px 24px 16px 24px !important;
  border-bottom: 1px solid rgba(0, 0, 0, 0.08) !important;
}

.terms-modal .n-card__content {
  padding: 20px 24px !important;
}

.terms-modal .n-card__footer {
  padding: 16px 24px 24px 24px !important;
  border-top: 1px solid rgba(0, 0, 0, 0.08) !important;
}

.terms-modal .n-card__header .n-card__header__main {
  font-size: 20px !important;
  font-weight: 700 !important;
  color: #1d1d1f !important;
}

/* 移动端模态框优化 */
@media (max-width: 480px) {
  .terms-modal .n-card__header {
    padding: 20px 20px 12px 20px !important;
  }
  
  .terms-modal .n-card__content {
    padding: 16px 20px !important;
  }
  
  .terms-modal .n-card__footer {
    padding: 12px 20px 20px 20px !important;
  }
  
  .terms-modal .n-card__header .n-card__header__main {
    font-size: 18px !important;
  }
}
</style>
