<template>
  <div v-if="show" class="desktop-modal-overlay" @click="handleOverlayClick">
    <div class="desktop-modal" :class="modalClass" @click.stop>
      <!-- 标题区域 -->
      <div v-if="title || showCloseButton" class="modal-header">
        <h3 v-if="title" class="modal-title">{{ title }}</h3>
        <button v-if="showCloseButton" class="modal-close-btn" @click="handleClose">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <path d="M18 6L6 18M6 6L18 18" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </button>
      </div>

      <!-- 内容区域 -->
      <div class="modal-content" :class="contentClass">
        <slot></slot>
      </div>

      <!-- 底部按钮区域 -->
      <div v-if="$slots.footer" class="modal-footer">
        <slot name="footer"></slot>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, watch, ref, onMounted, nextTick } from 'vue'
import { useIOSDialog } from '@/composables/useIOSDialog'

// Props
interface Props {
  show: boolean
  title?: string
  showCloseButton?: boolean
  maskClosable?: boolean
  width?: string | number
  maxWidth?: string | number
  height?: string | number
  maxHeight?: string | number
  contentClass?: string
}

const props = withDefaults(defineProps<Props>(), {
  showCloseButton: false,
  maskClosable: true,
  maxWidth: '90vw',
  maxHeight: '90vh'
})

// Emits
const emit = defineEmits<{
  'update:show': [value: boolean]
  'close': []
}>()

// 获取IOSDialog实例
const iosDialog = useIOSDialog()

// 注释掉content-wrapper插入逻辑，使用全屏模态框
// const insertModalIntoContentWrapper = () => {
//   const contentWrapper = document.querySelector('.content-wrapper')
//   const modalOverlay = document.querySelector('.desktop-modal-overlay')

//   if (contentWrapper && modalOverlay) {
//     // 设置content-wrapper为relative定位
//     contentWrapper.style.position = 'relative'

//     // 将模态框移动到content-wrapper内部
//     contentWrapper.appendChild(modalOverlay)

//     console.log('Modal inserted into content-wrapper')
//   }
// }

// onMounted(() => {
//   nextTick(() => {
//     insertModalIntoContentWrapper()
//   })
// })

// 强制确保模态框在body级别
onMounted(() => {
  nextTick(() => {
    const modalOverlay = document.querySelector('.desktop-modal-overlay')
    if (modalOverlay && modalOverlay.parentElement !== document.body) {
      document.body.appendChild(modalOverlay)
    }
  })
})

// 监听show属性变化，当显示时关闭所有IOSDialog
watch(() => props.show, (newShow) => {
  if (newShow) {
    iosDialog.closeAll()

    // 再次确保模态框在正确位置
    nextTick(() => {
      const modalOverlay = document.querySelector('.desktop-modal-overlay')
      if (modalOverlay && modalOverlay.parentElement !== document.body) {
        document.body.appendChild(modalOverlay)
      }
    })
  }
}, { immediate: true })

// 计算模态框的CSS类
const modalClass = computed(() => {
  return {}
})

// 处理遮罩点击
const handleOverlayClick = () => {
  if (props.maskClosable) {
    handleClose()
  }
}

// 处理关闭
const handleClose = () => {
  emit('update:show', false)
  emit('close')
}
</script>

<style scoped>
/* 桌面端模态框遮罩 - 强制全屏覆盖 */
.desktop-modal-overlay {
  position: fixed !important;
  top: 0 !important;
  left: 0 !important;
  right: 0 !important;
  bottom: 0 !important;
  width: 100vw !important;
  height: 100vh !important;
  background: linear-gradient(135deg,
    rgba(0, 0, 0, 0.4) 0%,
    rgba(0, 0, 0, 0.5) 50%,
    rgba(0, 0, 0, 0.4) 100%) !important;
  backdrop-filter: blur(8px) saturate(1.1) brightness(0.9) !important;
  display: flex !important;
  align-items: center !important;
  justify-content: center !important;
  padding: 20px !important;
  z-index: 1000 !important;
  box-sizing: border-box !important;
  /* 强制覆盖任何可能的父级定位影响 */
  transform: none !important;
  margin: 0 !important;
  inset: 0 !important;
}

/* 侧边栏收缩状态适配 */
@media (max-width: 768px) {
  .desktop-modal-overlay {
    padding: 16px !important;
  }
}

/* 桌面端模态框主体 - 在content-wrapper内居中 */
.desktop-modal {
  background: rgba(255, 255, 255, 0.98) !important;
  border-radius: 20px !important;
  border: 1px solid rgba(255, 255, 255, 0.3) !important;
  box-shadow: 0 24px 80px rgba(0, 0, 0, 0.25), 0 8px 32px rgba(0, 0, 0, 0.15) !important;
  position: relative !important;
  margin: 0 !important;
  max-width: v-bind('props.maxWidth') !important;
  max-height: v-bind('props.maxHeight') !important;
  width: v-bind('props.width || "auto"') !important;
  height: v-bind('props.height || "auto"') !important;
  display: flex !important;
  flex-direction: column !important;
  overflow: hidden !important;
  animation: modalFadeIn 0.5s cubic-bezier(0.25, 0.46, 0.45, 0.94) !important;
  /* 无偏移，在content-wrapper内居中 */
  transform: translateX(0) !important;
}

/* 进入动画 - 内容区域居中弹出 */
@keyframes modalFadeIn {
  0% {
    opacity: 0;
    transform: scale(0.85) translateY(-30px);
  }
  50% {
    opacity: 0.8;
    transform: scale(1.02) translateY(-10px);
  }
  100% {
    opacity: 1;
    transform: scale(1) translateY(0);
  }
}

/* 标题区域 */
.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 24px 24px 0;
  margin-bottom: 20px;
  flex-shrink: 0;
}

.modal-title {
  margin: 0;
  font-size: 20px;
  font-weight: 700;
  color: #1d1d1f;
}

.modal-close-btn {
  background: none;
  border: none;
  padding: 8px;
  cursor: pointer;
  color: #8e8e93;
  border-radius: 8px;
  transition: all 0.2s ease;
  flex-shrink: 0;
}

.modal-close-btn:hover {
  background: rgba(142, 142, 147, 0.1);
  color: #1d1d1f;
}

/* 内容区域 */
.modal-content {
  flex: 1;
  overflow-y: auto;
  -webkit-overflow-scrolling: touch;
  min-height: 0; /* 确保flex子元素可以收缩 */
  padding: 0 24px;
}

/* 底部区域 */
.modal-footer {
  padding: 20px 24px 24px;
  flex-shrink: 0;
  border-top: 1px solid rgba(142, 142, 147, 0.1);
  margin-top: 20px;
  display: flex;
  justify-content: center;
  align-items: center;
}

/* 响应式优化 */
@media (max-width: 768px) {
  .desktop-modal-overlay {
    padding: 20px !important;
  }

  .desktop-modal {
    max-width: 100%;
    max-height: 85vh;
    width: 100%;
    /* 确保在小屏幕上居中 */
    margin: auto;
  }

  .modal-header {
    padding: 20px 20px 0;
    margin-bottom: 16px;
  }

  .modal-title {
    font-size: 18px;
  }

  .modal-content {
    padding: 0 20px;
  }

  .modal-footer {
    padding: 16px 20px 20px;
  }
}

/* 小屏幕优化 */
@media (max-width: 480px) {
  .desktop-modal-overlay {
    padding: 16px !important;
  }

  .desktop-modal {
    /* 小屏幕上的特殊处理 */
    max-height: 90vh;
    width: 100%;
  }

  .modal-header {
    padding: 16px 16px 0;
  }

  .modal-content {
    padding: 0 16px;
  }

  .modal-footer {
    padding: 12px 16px 16px;
  }
}

/* 超大屏幕优化 */
@media (min-width: 1200px) {
  .desktop-modal-overlay {
    padding: 60px !important;
  }
}

/* 高度较小的屏幕优化 */
@media (max-height: 600px) {
  .desktop-modal-overlay {
    padding: 20px !important;
  }

  .desktop-modal {
    max-height: 80vh;
  }
}
</style>