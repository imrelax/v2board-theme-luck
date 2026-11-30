import { readonly, ref } from 'vue'

export type ToastType = 'success' | 'error' | 'warning' | 'info' | 'loading'

export interface ToastOptions {
  title?: string
  duration?: number
  closable?: boolean
}

export interface ToastItem {
  id: number
  type: ToastType
  title?: string
  content: string
  duration: number
  closable: boolean
  createdAt: number
  /** 重复触发同一消息时递增，用于触发轻微提醒动效 */
  pulseKey: number
}

export interface ToastHandle {
  id: number
  destroy: () => void
}

const MAX_TOASTS = 5
const DEFAULT_DURATION: Record<ToastType, number> = {
  success: 3000,
  info: 3200,
  warning: 3800,
  error: 4200,
  loading: 0
}

const toasts = ref<ToastItem[]>([])
let nextId = 1

interface TimerRecord {
  timer: ReturnType<typeof setTimeout> | null
  remaining: number
  startedAt: number
}

const timers = new Map<number, TimerRecord>()

const clearTimer = (id: number) => {
  const record = timers.get(id)
  if (record?.timer) {
    clearTimeout(record.timer)
  }
  timers.delete(id)
}

const removeToast = (id: number) => {
  clearTimer(id)
  const index = toasts.value.findIndex((item) => item.id === id)
  if (index !== -1) {
    toasts.value.splice(index, 1)
  }
}

const startTimer = (id: number, duration: number) => {
  clearTimer(id)
  if (duration <= 0) return

  const startedAt = Date.now()
  const timer = setTimeout(() => {
    removeToast(id)
  }, duration)

  timers.set(id, {
    timer,
    remaining: duration,
    startedAt
  })
}

export const pauseToastTimer = (id: number) => {
  const record = timers.get(id)
  if (!record || !record.timer) return

  clearTimeout(record.timer)
  const elapsed = Date.now() - record.startedAt
  record.remaining = Math.max(400, record.remaining - elapsed)
  record.timer = null
}

export const resumeToastTimer = (id: number) => {
  const record = timers.get(id)
  if (!record || record.timer || record.remaining <= 0) return

  record.startedAt = Date.now()
  record.timer = setTimeout(() => {
    removeToast(id)
  }, record.remaining)
}

const normalizeOptions = (
  type: ToastType,
  optionsOrDuration?: number | ToastOptions
): Required<Pick<ToastOptions, 'duration' | 'closable'>> & Pick<ToastOptions, 'title'> => {
  if (typeof optionsOrDuration === 'number') {
    return {
      duration: optionsOrDuration,
      closable: type !== 'loading'
    }
  }
  return {
    title: optionsOrDuration?.title,
    duration: optionsOrDuration?.duration ?? DEFAULT_DURATION[type],
    closable: optionsOrDuration?.closable ?? (type !== 'loading')
  }
}

const showToast = (
  type: ToastType,
  content: string,
  optionsOrDuration?: number | ToastOptions
): ToastHandle => {
  const text = String(content ?? '').trim()
  if (!text) {
    return { id: -1, destroy: () => {} }
  }

  const normalized = normalizeOptions(type, optionsOrDuration)
  const now = Date.now()

  // 短时间内重复提示同类型同文案时，更新原气泡计时而非重复堆叠
  const existing = toasts.value.find(
    (item) =>
      item.type === type &&
      item.content === text &&
      item.title === normalized.title &&
      now - item.createdAt < 2500
  )

  if (existing) {
    existing.createdAt = now
    existing.duration = normalized.duration
    existing.pulseKey += 1
    startTimer(existing.id, normalized.duration)
    return {
      id: existing.id,
      destroy: () => removeToast(existing.id)
    }
  }

  const id = nextId++
  const item: ToastItem = {
    id,
    type,
    title: normalized.title,
    content: text,
    duration: normalized.duration,
    closable: normalized.closable,
    createdAt: now,
    pulseKey: 0
  }

  // 超出最大显示条数时优先移除最早的非 loading 气泡
  if (toasts.value.length >= MAX_TOASTS) {
    const oldestNonLoading = toasts.value.find((t) => t.type !== 'loading')
    const target = oldestNonLoading || toasts.value[0]
    if (target) {
      removeToast(target.id)
    }
  }

  toasts.value.push(item)
  startTimer(id, normalized.duration)

  return {
    id,
    destroy: () => removeToast(id)
  }
}

const destroyAllToasts = () => {
  for (const id of Array.from(timers.keys())) {
    clearTimer(id)
  }
  toasts.value = []
}

export const toast = {
  show: showToast,
  success: (content: string, optionsOrDuration?: number | ToastOptions) =>
    showToast('success', content, optionsOrDuration),
  error: (content: string, optionsOrDuration?: number | ToastOptions) =>
    showToast('error', content, optionsOrDuration),
  warning: (content: string, optionsOrDuration?: number | ToastOptions) =>
    showToast('warning', content, optionsOrDuration),
  warn: (content: string, optionsOrDuration?: number | ToastOptions) =>
    showToast('warning', content, optionsOrDuration),
  info: (content: string, optionsOrDuration?: number | ToastOptions) =>
    showToast('info', content, optionsOrDuration),
  loading: (content: string, optionsOrDuration?: number | ToastOptions) =>
    showToast('loading', content, optionsOrDuration),
  create: (
    content: string,
    options?: ToastOptions & { type?: ToastType }
  ) => showToast(options?.type ?? 'info', content, options),
  remove: removeToast,
  destroyAll: destroyAllToasts
}

export function useToast() {
  return toast
}

/** 与 naive-ui useMessage 保持同名同签名，方便全站无缝切换 */
export function useMessage() {
  return toast
}

export function useToastState() {
  return {
    toasts: readonly(toasts),
    removeToast,
    pauseToastTimer,
    resumeToastTimer
  }
}
