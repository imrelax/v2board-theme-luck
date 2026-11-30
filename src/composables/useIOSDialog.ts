import { ref, createApp, h } from 'vue'
import IOSDialog from '@/components/IOSDialog.vue'

// 对话框配置接口
export interface IOSDialogOptions {
  type?: 'success' | 'warning' | 'info' | 'purchase'
  title: string
  subtitle?: string
  content?: string
  positiveText?: string
  negativeText?: string
  maskClosable?: boolean
  onPositive?: () => void | Promise<void>
  onNegative?: () => void
}

// 对话框实例管理
class IOSDialogManager {
  private instances: Array<{
    app: any
    container: HTMLElement
    resolve: (value: boolean) => void
  }> = []

  // 显示对话框
  show(options: IOSDialogOptions): Promise<boolean> {
    return new Promise((resolve) => {
      // 创建容器
      const container = document.createElement('div')
      document.body.appendChild(container)

      // 创建响应式状态
      const show = ref(true)
      const loading = ref(false)

      // 处理确认按钮
      const handlePositive = async () => {
        if (options.onPositive) {
          loading.value = true
          try {
            await options.onPositive()
            this.close(instance, true)
          } catch (error) {
            loading.value = false
            console.error('对话框确认操作失败:', error)
          }
        } else {
          this.close(instance, true)
        }
      }

      // 处理取消按钮
      const handleNegative = () => {
        if (options.onNegative) {
          options.onNegative()
        }
        this.close(instance, false)
      }

      // 处理显示状态变化
      const handleShowChange = (value: boolean) => {
        if (!value) {
          this.close(instance, false)
        }
      }

      // 创建Vue应用实例
      const app = createApp({
        render() {
          return h(IOSDialog, {
            show: show.value,
            type: options.type || 'info',
            title: options.title,
            subtitle: options.subtitle,
            content: options.content,
            positiveText: options.positiveText,
            negativeText: options.negativeText,
            loading: loading.value,
            maskClosable: options.maskClosable !== false,
            'onUpdate:show': handleShowChange,
            onPositive: handlePositive,
            onNegative: handleNegative
          })
        }
      })

      // 挂载应用
      app.mount(container)

      // 创建实例记录
      const instance = {
        app,
        container,
        resolve
      }

      this.instances.push(instance)
    })
  }

  // 关闭对话框
  private close(instance: any, result: boolean) {
    const index = this.instances.indexOf(instance)
    if (index > -1) {
      // 移除实例
      this.instances.splice(index, 1)
      
      // 卸载应用
      instance.app.unmount()
      
      // 移除容器
      if (instance.container.parentNode) {
        instance.container.parentNode.removeChild(instance.container)
      }
      
      // 返回结果
      instance.resolve(result)
    }
  }

  // 关闭所有对话框
  closeAll() {
    while (this.instances.length > 0) {
      this.close(this.instances[0], false)
    }
  }
}

// 创建全局实例
const dialogManager = new IOSDialogManager()

// 导出使用函数
export function useIOSDialog() {
  // 成功对话框
  const success = (options: Omit<IOSDialogOptions, 'type'>) => {
    return dialogManager.show({
      ...options,
      type: 'success',
      positiveText: options.positiveText || '确定'
    })
  }

  // 警告对话框
  const warning = (options: Omit<IOSDialogOptions, 'type'>) => {
    return dialogManager.show({
      ...options,
      type: 'warning',
      positiveText: options.positiveText || '确定',
      negativeText: options.negativeText || '取消'
    })
  }

  // 信息对话框
  const info = (options: Omit<IOSDialogOptions, 'type'>) => {
    return dialogManager.show({
      ...options,
      type: 'info',
      positiveText: options.positiveText || '确定'
    })
  }

  // 购买确认对话框
  const purchase = (options: Omit<IOSDialogOptions, 'type'>) => {
    return dialogManager.show({
      ...options,
      type: 'purchase',
      positiveText: options.positiveText || '确认购买',
      negativeText: options.negativeText || '取消'
    })
  }

  // 关闭所有对话框
  const closeAll = () => {
    dialogManager.closeAll()
  }

  return {
    success,
    warning,
    info,
    purchase,
    closeAll
  }
}

// 导出默认实例（用于全局调用）
export const $iosDialog = {
  success: (options: Omit<IOSDialogOptions, 'type'>) => dialogManager.show({ ...options, type: 'success', positiveText: options.positiveText || '确定' }),
  warning: (options: Omit<IOSDialogOptions, 'type'>) => dialogManager.show({ ...options, type: 'warning', positiveText: options.positiveText || '确定', negativeText: options.negativeText || '取消' }),
  info: (options: Omit<IOSDialogOptions, 'type'>) => dialogManager.show({ ...options, type: 'info', positiveText: options.positiveText || '确定' }),
  purchase: (options: Omit<IOSDialogOptions, 'type'>) => dialogManager.show({ ...options, type: 'purchase', positiveText: options.positiveText || '确认购买', negativeText: options.negativeText || '取消' }),
  closeAll: () => dialogManager.closeAll()
}
