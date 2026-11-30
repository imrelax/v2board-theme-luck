import { toast, type ToastOptions } from '@/composables/useToast'

export interface MessageOptions extends ToastOptions {
  type?: 'success' | 'error' | 'warning' | 'info'
  content: string
}

/**
 * 统一桥接到全局右上角 Toast 气泡组件
 */
class MessageService {
  success(content: string, options?: Partial<MessageOptions>) {
    return toast.success(content, options)
  }

  error(content: string, options?: Partial<MessageOptions>) {
    return toast.error(content, options)
  }

  warning(content: string, options?: Partial<MessageOptions>) {
    return toast.warning(content, options)
  }

  info(content: string, options?: Partial<MessageOptions>) {
    return toast.info(content, options)
  }

  loginSuccess() {
    return this.success('登录成功', {
      title: '欢迎回来',
      duration: 2000
    })
  }

  loginError(message: string) {
    let title = '登录失败'
    let content = message

    if (message.includes('密码错误') || message.includes('Incorrect email or password')) {
      title = '登录失败'
      content = '邮箱或密码错误，请检查后重试'
    } else if (message.includes('too many password errors') || message.includes('密码错误次数过多')) {
      title = '账户暂时锁定'
      content = '密码错误次数过多，请稍后再试'
    } else if (message.includes('suspended') || message.includes('账户被封禁')) {
      title = '账户已被封禁'
      content = '您的账户已被管理员封禁，请联系客服'
    } else if (message.includes('网络') || message.includes('连接')) {
      title = '网络连接失败'
      content = '请检查网络连接后重试'
    }

    return this.error(content, {
      title,
      duration: 5000
    })
  }

  registerSuccess() {
    return this.success('注册成功，正在为您登录...', {
      title: '欢迎加入',
      duration: 2000
    })
  }

  registerError(message: string) {
    let title = '注册失败'
    let content = message

    if (message.includes('Email already exists') || message.includes('邮箱已存在')) {
      title = '邮箱已被使用'
      content = '该邮箱已被注册，请使用其他邮箱或直接登录'
    } else if (message.includes('Invalid invitation code') || message.includes('邀请码无效')) {
      title = '邀请码无效'
      content = '请检查邀请码是否正确或联系邀请人'
    } else if (message.includes('Register frequently') || message.includes('注册频繁')) {
      title = '注册过于频繁'
      content = '请稍后再试'
    } else if (message.includes('Registration has closed') || message.includes('注册已关闭')) {
      title = '暂停注册'
      content = '当前暂停新用户注册，请联系管理员'
    }

    return this.error(content, {
      title,
      duration: 5000
    })
  }

  networkError() {
    return this.error('网络连接失败，请检查网络后重试', {
      title: '网络错误',
      duration: 4000
    })
  }

  serverError() {
    return this.error('服务器暂时无法响应，请稍后重试', {
      title: '服务器错误',
      duration: 4000
    })
  }

  clear() {
    toast.destroyAll()
  }

  destroy() {
    toast.destroyAll()
  }
}

export const customMessage = new MessageService()
export default customMessage
