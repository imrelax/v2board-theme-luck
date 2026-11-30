<template>
  <Teleport to="body">
    <div
      class="app-toast-viewport"
      role="region"
      aria-label="系统消息通知"
      aria-live="polite"
    >
      <TransitionGroup name="app-toast" tag="div" class="app-toast-stack">
        <div
          v-for="item in toasts"
          :key="item.id"
          class="app-toast-bubble"
          :class="[
            `app-toast--${item.type}`,
            { 'has-title': Boolean(item.title) }
          ]"
          role="status"
          @mouseenter="pauseToastTimer(item.id)"
          @mouseleave="resumeToastTimer(item.id)"
        >
          <!-- 左侧柔和渐变语义图标胶囊 -->
          <div class="app-toast-icon" aria-hidden="true">
            <Check v-if="item.type === 'success'" :size="15" :stroke-width="2.6" />
            <X v-else-if="item.type === 'error'" :size="15" :stroke-width="2.6" />
            <AlertTriangle v-else-if="item.type === 'warning'" :size="15" :stroke-width="2.3" />
            <Loader2
              v-else-if="item.type === 'loading'"
              :size="15"
              :stroke-width="2.4"
              class="app-toast-spinner"
            />
            <Info v-else :size="15" :stroke-width="2.4" />
          </div>

          <!-- 文本内容 -->
          <div class="app-toast-body">
            <div v-if="item.title" class="app-toast-title">{{ item.title }}</div>
            <div class="app-toast-content">{{ item.content }}</div>
          </div>

          <!-- 右侧轻量关闭按钮 -->
          <button
            v-if="item.closable"
            type="button"
            class="app-toast-close"
            aria-label="关闭消息"
            @click="removeToast(item.id)"
          >
            <X :size="13" :stroke-width="2.2" />
          </button>

          <!-- 底部极细倒计时进度条 -->
          <div
            v-if="item.duration > 0"
            :key="`${item.id}-${item.pulseKey}`"
            class="app-toast-progress"
            :style="{ animationDuration: `${item.duration}ms` }"
            aria-hidden="true"
          />
        </div>
      </TransitionGroup>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { Check, AlertTriangle, Info, Loader2, X } from 'lucide-vue-next'
import { useToastState } from '@/composables/useToast'

const { toasts, removeToast, pauseToastTimer, resumeToastTimer } = useToastState()
</script>

<style scoped>
.app-toast-viewport {
  position: fixed;
  top: 20px;
  right: 20px;
  z-index: 99999;
  pointer-events: none;
  max-width: min(380px, calc(100vw - 32px));
}

.app-toast-stack {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 10px;
}

/* 统一全站薄荷绿 + iOS 玻璃拟态卡片视觉语言 */
.app-toast-bubble {
  pointer-events: auto;
  position: relative;
  width: fit-content;
  min-width: 220px;
  max-width: min(380px, calc(100vw - 32px));
  display: flex;
  align-items: center;
  gap: 11px;
  padding: 12px 14px 13px 13px;
  border-radius: 20px;
  overflow: hidden;
  background: linear-gradient(
    145deg,
    rgba(255, 255, 255, 0.96) 0%,
    rgba(247, 251, 250, 0.93) 100%
  );
  backdrop-filter: blur(24px) saturate(140%);
  -webkit-backdrop-filter: blur(24px) saturate(140%);
  border: 1px solid rgba(255, 255, 255, 0.92);
  box-shadow:
    0 14px 36px rgba(15, 23, 42, 0.10),
    0 4px 14px rgba(102, 201, 179, 0.10),
    0 0 0 1px rgba(203, 213, 225, 0.45),
    inset 0 1px 0 rgba(255, 255, 255, 0.98);
  color: #1d1d1f;
  font-family: -apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Segoe UI', Roboto, 'PingFang SC', sans-serif;
  -webkit-font-smoothing: antialiased;
  transition: transform 0.22s ease, box-shadow 0.22s ease;
}

.app-toast-bubble.has-title {
  align-items: flex-start;
  padding: 14px 15px 15px 14px;
}

.app-toast-bubble:hover {
  transform: translateY(-1px);
  box-shadow:
    0 18px 42px rgba(15, 23, 42, 0.13),
    0 6px 18px rgba(102, 201, 179, 0.14),
    0 0 0 1px rgba(102, 201, 179, 0.35),
    inset 0 1px 0 rgba(255, 255, 255, 1);
}

.app-toast-bubble:hover .app-toast-progress {
  animation-play-state: paused;
}

/* 左侧圆形渐变微光图标徽章 */
.app-toast-icon {
  flex-shrink: 0;
  width: 28px;
  height: 28px;
  border-radius: 9999px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #ffffff;
}

.app-toast-bubble.has-title .app-toast-icon {
  margin-top: 1px;
}

/* 成功：主主题薄荷绿渐变 */
.app-toast--success {
  box-shadow:
    0 14px 36px rgba(15, 23, 42, 0.09),
    0 4px 16px rgba(102, 201, 179, 0.16),
    0 0 0 1px rgba(102, 201, 179, 0.32),
    inset 0 1px 0 rgba(255, 255, 255, 0.98);
}
.app-toast--success .app-toast-icon {
  background: linear-gradient(135deg, #43b39c 0%, #66c9b3 100%);
  box-shadow: 0 4px 12px rgba(102, 201, 179, 0.38);
}
.app-toast--success .app-toast-progress {
  background: linear-gradient(90deg, #43b39c 0%, #66c9b3 60%, #84d2c1 100%);
}

/* 错误：柔和珊瑚红渐变（避免刺眼深红底） */
.app-toast--error {
  background: linear-gradient(
    145deg,
    rgba(255, 255, 255, 0.96) 0%,
    rgba(255, 249, 249, 0.94) 100%
  );
  box-shadow:
    0 14px 36px rgba(15, 23, 42, 0.09),
    0 4px 16px rgba(239, 68, 68, 0.12),
    0 0 0 1px rgba(248, 113, 113, 0.28),
    inset 0 1px 0 rgba(255, 255, 255, 0.98);
}
.app-toast--error .app-toast-icon {
  background: linear-gradient(135deg, #ef4444 0%, #f87171 100%);
  box-shadow: 0 4px 12px rgba(239, 68, 68, 0.30);
}
.app-toast--error .app-toast-progress {
  background: linear-gradient(90deg, #ef4444 0%, #f87171 100%);
}

/* 警告：柔和暖琥珀渐变 */
.app-toast--warning {
  background: linear-gradient(
    145deg,
    rgba(255, 255, 255, 0.96) 0%,
    rgba(255, 252, 245, 0.94) 100%
  );
  box-shadow:
    0 14px 36px rgba(15, 23, 42, 0.09),
    0 4px 16px rgba(245, 158, 11, 0.12),
    0 0 0 1px rgba(251, 191, 36, 0.34),
    inset 0 1px 0 rgba(255, 255, 255, 0.98);
}
.app-toast--warning .app-toast-icon {
  background: linear-gradient(135deg, #f59e0b 0%, #fbbf24 100%);
  box-shadow: 0 4px 12px rgba(245, 158, 11, 0.30);
}
.app-toast--warning .app-toast-progress {
  background: linear-gradient(90deg, #f59e0b 0%, #fbbf24 100%);
}

/* 信息：柔和雾海蓝渐变 */
.app-toast--info {
  box-shadow:
    0 14px 36px rgba(15, 23, 42, 0.09),
    0 4px 16px rgba(59, 130, 246, 0.12),
    0 0 0 1px rgba(147, 197, 253, 0.38),
    inset 0 1px 0 rgba(255, 255, 255, 0.98);
}
.app-toast--info .app-toast-icon {
  background: linear-gradient(135deg, #3b82f6 0%, #60a5fa 100%);
  box-shadow: 0 4px 12px rgba(59, 130, 246, 0.28);
}
.app-toast--info .app-toast-progress {
  background: linear-gradient(90deg, #3b82f6 0%, #60a5fa 100%);
}

/* 加载中：淡薄荷圆环 */
.app-toast--loading .app-toast-icon {
  background: rgba(102, 201, 179, 0.16);
  color: #36a18b;
  box-shadow: none;
}

.app-toast-spinner {
  animation: app-toast-spin 0.85s linear infinite;
}

.app-toast-body {
  flex: 1;
  min-width: 0;
}

.app-toast-title {
  font-size: 13.5px;
  font-weight: 600;
  line-height: 1.35;
  color: #1d1d1f;
  margin-bottom: 2px;
  letter-spacing: -0.01em;
}

.app-toast-content {
  font-size: 13.5px;
  font-weight: 500;
  line-height: 1.45;
  color: #1d1d1f;
  word-break: break-word;
}

.app-toast-title + .app-toast-content {
  font-size: 12.5px;
  font-weight: 400;
  color: #64748b;
}

.app-toast-close {
  flex-shrink: 0;
  width: 24px;
  height: 24px;
  margin-right: -3px;
  border: none;
  border-radius: 9999px;
  background: rgba(148, 163, 184, 0.10);
  color: #86868b;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: background-color 0.18s ease, color 0.18s ease, transform 0.18s ease;
}

.app-toast-close:hover {
  background: rgba(102, 201, 179, 0.16);
  color: #1d1d1f;
  transform: scale(1.05);
}

.app-toast-progress {
  position: absolute;
  left: 16px;
  right: 16px;
  bottom: 0;
  height: 2px;
  border-radius: 9999px;
  transform-origin: left center;
  animation-name: app-toast-shrink;
  animation-timing-function: linear;
  animation-fill-mode: forwards;
  opacity: 0.72;
}

@keyframes app-toast-shrink {
  from {
    transform: scaleX(1);
  }
  to {
    transform: scaleX(0);
  }
}

@keyframes app-toast-spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

/* 右上角丝滑弹入 / 淡出 / 重排 */
.app-toast-enter-active {
  transition: all 0.36s cubic-bezier(0.22, 1, 0.36, 1);
}

.app-toast-leave-active {
  transition: all 0.24s cubic-bezier(0.4, 0, 1, 1);
  position: absolute;
  right: 0;
}

.app-toast-enter-from {
  opacity: 0;
  transform: translate3d(32px, -6px, 0) scale(0.95);
}

.app-toast-leave-to {
  opacity: 0;
  transform: translate3d(28px, -4px, 0) scale(0.95);
}

.app-toast-move {
  transition: transform 0.32s cubic-bezier(0.22, 1, 0.36, 1);
}

@media (max-width: 640px) {
  .app-toast-viewport {
    top: 14px;
    right: 14px;
    max-width: calc(100vw - 28px);
  }

  .app-toast-bubble {
    min-width: 0;
    max-width: calc(100vw - 28px);
  }
}

/* 深色模式气泡适配 */
:global(html.dark) .app-toast-bubble {
  background: linear-gradient(
    145deg,
    rgba(21, 31, 42, 0.96) 0%,
    rgba(15, 23, 33, 0.94) 100%
  );
  border-color: rgba(148, 163, 184, 0.22);
  box-shadow:
    0 18px 42px rgba(0, 0, 0, 0.52),
    0 4px 16px rgba(102, 201, 179, 0.12),
    inset 0 1px 0 rgba(255, 255, 255, 0.06);
  color: #f1f5f9;
}

:global(html.dark) .app-toast-title,
:global(html.dark) .app-toast-content {
  color: #f1f5f9;
}

:global(html.dark) .app-toast-title + .app-toast-content {
  color: #94a3b8;
}

:global(html.dark) .app-toast-close {
  background: rgba(148, 163, 184, 0.14);
  color: #94a3b8;
}

:global(html.dark) .app-toast-close:hover {
  background: rgba(102, 201, 179, 0.2);
  color: #f8fafc;
}
</style>
