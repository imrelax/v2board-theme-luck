<template>
  <!-- 使用Teleport将模态框传送到body，确保以整个屏幕为准 -->
  <Teleport to="body">
    <div
      v-if="show"
      class="modal-overlay"
      @click="handleOverlayClick"
    >
      <div
        class="notice-detail-modal"
        @click.stop
      >
        <!-- 模态框头部 -->
        <div class="modal-header">
          <div class="modal-title">
            <h3>通知详情</h3>
          </div>
          <!-- 桌面端关闭按钮 -->
          <button class="modal-close-btn desktop-only" @click="handleClose">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path d="M18 6L6 18M6 6L18 18" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </button>
        </div>

        <!-- 模态框内容 -->
        <div v-if="notice" class="modal-content">
          <!-- 通知图片 -->
          <div v-if="notice.img_url" class="notice-detail-image">
            <img
              :src="notice.img_url"
              :alt="notice.title"
              @error="handleImageError"
              @load="handleImageLoad"
              class="notice-detail-img"
            />
          </div>

          <!-- 通知标题 -->
          <div class="notice-detail-title">
            <h2>{{ notice.title }}</h2>
            <div class="notice-detail-time">
              {{ formatNoticeTime(notice.created_at) }}
            </div>
          </div>

          <!-- 通知标签 -->
          <div v-if="notice.tags && notice.tags.length > 0" class="notice-detail-tags">
            <span v-for="tag in notice.tags" :key="tag" class="notice-detail-tag">{{ tag }}</span>
          </div>

          <!-- 通知内容 -->
          <div class="notice-detail-content">
            <div class="content-text" v-html="formatNoticeContent(notice.content)"></div>
          </div>
        </div>

        <!-- 手机端底部关闭指示器 -->
        <div class="mobile-close-indicator" @click="handleClose">
          <div class="close-arrow">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <path d="M7 10L12 15L17 10" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </div>
          <span class="close-text">下拉关闭</span>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, watch, onUnmounted } from 'vue'
import { type Notice } from '@/api/client'

// Props
interface Props {
  show: boolean
  notice: Notice | null
}

const props = withDefaults(defineProps<Props>(), {
  show: false,
  notice: null
})

// Events
const emit = defineEmits<{
  'update:show': [value: boolean]
  'close': []
}>()



// 处理关闭
const handleClose = () => {
  emit('update:show', false)
  emit('close')
}

// 处理背景点击
const handleOverlayClick = () => {
  handleClose()
}



// 禁用/启用背景滚动
const disableBodyScroll = () => {
  document.body.style.overflow = 'hidden'
  document.body.style.position = 'fixed'
  document.body.style.width = '100%'
  document.body.style.top = `-${window.scrollY}px`
}

const enableBodyScroll = () => {
  const scrollY = document.body.style.top
  document.body.style.overflow = ''
  document.body.style.position = ''
  document.body.style.width = ''
  document.body.style.top = ''
  if (scrollY) {
    window.scrollTo(0, parseInt(scrollY || '0') * -1)
  }
}

// 监听模态框显示状态
watch(() => props.show, (newShow) => {
  if (newShow) {
    disableBodyScroll()
  } else {
    enableBodyScroll()
  }
})

// 组件卸载时确保恢复滚动
onUnmounted(() => {
  enableBodyScroll()
})

// 处理图片加载错误
const handleImageError = (event: Event) => {
  const img = event.target as HTMLImageElement
  img.style.display = 'none'
  console.log('通知图片加载失败:', img.src)
}

// 处理图片加载成功
const handleImageLoad = (event: Event) => {
  const img = event.target as HTMLImageElement
  img.style.opacity = '1'
}

// 格式化通知时间
const formatNoticeTime = (timestamp: number) => {
  const now = Date.now() / 1000
  const diff = now - timestamp
  
  if (diff < 60) {
    return '刚刚'
  } else if (diff < 3600) {
    return `${Math.floor(diff / 60)}分钟前`
  } else if (diff < 86400) {
    return `${Math.floor(diff / 3600)}小时前`
  } else if (diff < 2592000) {
    return `${Math.floor(diff / 86400)}天前`
  } else {
    const date = new Date(timestamp * 1000)
    return date.toLocaleDateString()
  }
}

// 格式化通知内容
const formatNoticeContent = (content: string) => {
  if (!content) return ''
  
  // 将换行符转换为HTML换行
  return content
    .replace(/\n/g, '<br>')
    .replace(/\r\n/g, '<br>')
    .replace(/\r/g, '<br>')
}
</script>

<style scoped>
/* 现代主题通知详情模态框 - 以当前屏幕为准 */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background: rgba(0, 0, 0, 0.4);
  z-index: 1000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  animation: overlayFadeIn 0.25s ease-out;
  /* 确保模态框相对于视口定位 */
  box-sizing: border-box;
}

@keyframes overlayFadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

.notice-detail-modal {
  background: rgba(255, 255, 255, 0.98);
  border-radius: 20px;
  border: 1px solid rgba(255, 255, 255, 0.3);
  box-shadow:
    0 20px 60px rgba(0, 0, 0, 0.15),
    0 8px 24px rgba(0, 0, 0, 0.1),
    0 4px 12px rgba(0, 0, 0, 0.05),
    inset 0 1px 0 rgba(255, 255, 255, 0.8);
  max-width: 600px;
  width: 100%;
  max-height: 85vh;
  overflow: hidden;
  position: relative;
  animation: modalSlideIn 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94);
  /* 下拉手势过渡效果 */
  transition: transform 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94);
}



@keyframes modalSlideIn {
  from {
    opacity: 0;
    transform: scale(0.9) translateY(20px);
  }
  to {
    opacity: 1;
    transform: scale(1) translateY(0);
  }
}

.modal-header {
  padding: 24px 24px 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1px solid rgba(0, 0, 0, 0.06);
  position: sticky;
  top: 0;
  background: rgba(255, 255, 255, 0.98);
  border-radius: 20px 20px 0 0;
  z-index: 10;
}

.modal-title h3 {
  margin: 0;
  font-size: 20px;
  font-weight: 700;
  color: #1c1c1e;
  letter-spacing: -0.4px;
  line-height: 1.2;
}

.modal-close-btn {
  width: 36px;
  height: 36px;
  background: rgba(0, 0, 0, 0.05);
  border: none;
  border-radius: 18px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s ease;
  color: #666;
  position: relative;
}

.modal-close-btn:hover {
  background: rgba(0, 0, 0, 0.1);
  color: #333;
}

.modal-close-btn:active {
  transform: scale(0.95);
}

/* 桌面端关闭按钮 */
.desktop-only {
  display: block;
}

/* 手机端底部关闭指示器 */
.mobile-close-indicator {
  display: none;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 16px;
  background: rgba(248, 249, 250, 0.95);
  border-top: 1px solid rgba(0, 0, 0, 0.06);
  border-radius: 0 0 20px 20px;
  cursor: pointer;
  transition: all 0.3s ease;
  user-select: none;
}

.mobile-close-indicator:hover {
  background: rgba(240, 241, 242, 0.95);
}

.mobile-close-indicator:active {
  background: rgba(232, 233, 234, 0.95);
  transform: scale(0.98);
}

.close-arrow {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  background: rgba(0, 0, 0, 0.08);
  border-radius: 20px;
  margin-bottom: 8px;
}

.close-text {
  font-size: 12px;
  color: #666;
  font-weight: 500;
}

.modal-content {
  padding: 0 28px 28px;
  overflow-y: auto;
  max-height: calc(88vh - 96px);
}

/* 通知详情图片 */
.notice-detail-image {
  margin-bottom: 28px;
  border-radius: 16px;
  overflow: hidden;
  background: linear-gradient(145deg,
    rgba(248, 250, 252, 0.9) 0%,
    rgba(241, 245, 249, 0.8) 100%);
  box-shadow:
    0 8px 24px rgba(0, 0, 0, 0.08),
    0 4px 12px rgba(0, 0, 0, 0.04),
    0 0 0 1px rgba(255, 255, 255, 0.8) inset;
  position: relative;
}

.notice-detail-img {
  width: 100%;
  height: auto;
  max-height: 320px;
  object-fit: cover;
  opacity: 0;
  transition: all 0.5s cubic-bezier(0.25, 0.46, 0.45, 0.94);
  transform: scale(1.02);
}

.notice-detail-img[style*="opacity: 1"] {
  transform: scale(1);
}

/* 通知详情标题 */
.notice-detail-title {
  margin-bottom: 24px;
}

.notice-detail-title h2 {
  margin: 0 0 12px 0;
  font-size: 32px;
  font-weight: 800;
  background: linear-gradient(135deg, #1c1c1e 0%, #374151 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  line-height: 1.2;
  letter-spacing: -0.8px;
}

.notice-detail-time {
  font-size: 16px;
  color: #6b7280;
  font-weight: 500;
  letter-spacing: -0.3px;
  opacity: 0.8;
}

/* 通知详情标签 */
.notice-detail-tags {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
  margin-bottom: 28px;
}

.notice-detail-tag {
  padding: 6px 12px;
  background: #007AFF;
  color: white;
  font-size: 12px;
  border-radius: 16px;
  font-weight: 600;
  box-shadow: 0 2px 8px rgba(0, 122, 255, 0.3);
  transition: all 0.2s ease;
}

.notice-detail-tag:hover {
  background: #0056CC;
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(0, 122, 255, 0.4);
}

/* 通知详情内容 */
.notice-detail-content {
  line-height: 1.6;
  background: rgba(248, 250, 252, 0.5);
  border-radius: 12px;
  padding: 20px;
  border: 1px solid rgba(0, 0, 0, 0.06);
}

.content-text {
  font-size: 18px;
  color: #374151;
  word-wrap: break-word;
  letter-spacing: -0.4px;
  line-height: 1.6;
  font-weight: 400;
}

.content-text br {
  margin-bottom: 16px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .modal-overlay {
    padding: 8px;
  }

  .notice-detail-modal {
    max-width: 100%;
    border-radius: 16px;
    max-height: 92vh;
  }

  .modal-header {
    padding: 16px 20px 12px;
    border-radius: 16px 16px 0 0;
    position: relative;
  }

  .modal-content {
    padding: 0 20px 20px;
    max-height: calc(92vh - 64px);
  }

  .notice-detail-title h2 {
    font-size: 22px;
    letter-spacing: -0.5px;
  }

  .content-text {
    font-size: 16px;
    letter-spacing: -0.3px;
  }

  /* 隐藏桌面端关闭按钮 */
  .desktop-only {
    display: none;
  }

  /* 显示手机端关闭指示器 */
  .mobile-close-indicator {
    display: flex;
  }

  /* 调整标题样式 */
  .modal-title h3 {
    font-size: 18px;
    font-weight: 600;
    text-align: center;
  }

  /* 调整内容区域高度，为底部指示器留出空间 */
  .modal-content {
    max-height: calc(92vh - 64px - 80px); /* 减去头部和底部指示器的高度 */
  }
}
</style>
