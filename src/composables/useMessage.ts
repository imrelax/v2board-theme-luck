import { ref } from 'vue'
import { toast, type ToastOptions } from './useToast'

export type MessageSeverity = 'success' | 'error' | 'info' | 'warn' | 'warning'

export interface MessageState {
  show: boolean
  severity: MessageSeverity
  content: string
}

/**
 * 统一桥接到全局右上角 Toast 气泡组件，兼容旧的 useMessage 接口
 */
export function useMessage() {
  const messageInfo = ref<MessageState>({
    show: false,
    severity: 'info',
    content: ''
  })

  const showMessage = (
    severity: MessageSeverity,
    content: string,
    durationOrOptions: number | ToastOptions = 3000
  ) => {
    const normalizedType = severity === 'warn' ? 'warning' : severity
    return toast.show(normalizedType, content, durationOrOptions)
  }

  const hideMessage = () => {
    toast.destroyAll()
  }

  const success = (content: string, durationOrOptions?: number | ToastOptions) =>
    toast.success(content, durationOrOptions)

  const error = (content: string, durationOrOptions?: number | ToastOptions) =>
    toast.error(content, durationOrOptions)

  const info = (content: string, durationOrOptions?: number | ToastOptions) =>
    toast.info(content, durationOrOptions)

  const warn = (content: string, durationOrOptions?: number | ToastOptions) =>
    toast.warning(content, durationOrOptions)

  const warning = (content: string, durationOrOptions?: number | ToastOptions) =>
    toast.warning(content, durationOrOptions)

  const loading = (content: string, durationOrOptions?: number | ToastOptions) =>
    toast.loading(content, durationOrOptions)

  return {
    messageInfo,
    showMessage,
    hideMessage,
    success,
    error,
    info,
    warn,
    warning,
    loading,
    destroyAll: toast.destroyAll
  }
}
