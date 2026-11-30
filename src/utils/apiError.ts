/**
 * 统一后端错误响应透传与提取工具
 * 兼容 V2Board / Xboard / Laravel 422 errors / 标准 JSON message / 文本响应与网络异常
 */

const GENERIC_VALIDATION_MESSAGES = new Set([
  'the given data was invalid.',
  'the given data was invalid',
  'validation failed',
  'validation failed.',
  'unprocessable entity'
])

const AXIOS_STATUS_ERROR_RE = /^Request failed with status code \d{3}$/i

/**
 * 从 Laravel/V2Board/Xboard 的 errors 字段中提取第一条具体校验错误信息
 */
function extractFirstValidationError(errors: unknown): string {
  if (!errors) return ''

  if (typeof errors === 'string') {
    return errors.trim()
  }

  if (Array.isArray(errors)) {
    for (const item of errors) {
      const found = extractFirstValidationError(item)
      if (found) return found
    }
    return ''
  }

  if (typeof errors === 'object') {
    for (const value of Object.values(errors as Record<string, unknown>)) {
      const found = extractFirstValidationError(value)
      if (found) return found
    }
  }

  return ''
}

/**
 * 从响应体中提取后端真实错误文案
 */
export function extractMessageFromPayload(payload: unknown): string {
  if (!payload) return ''

  if (typeof payload === 'string') {
    const trimmed = payload.trim()
    if (!trimmed) return ''

    // 若响应体是 JSON 字符串，尝试解析后提取
    if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
      try {
        const parsed = JSON.parse(trimmed)
        const extracted = extractMessageFromPayload(parsed)
        if (extracted) return extracted
      } catch {
        // 非合法 JSON，继续按纯文本处理
      }
    }

    // 过滤整页 HTML（如网关/Cloudflare 错误页），避免直接把大段 HTML 弹进气泡
    if (/^<!doctype\s+html|^<html[\s>]/i.test(trimmed)) {
      return ''
    }

    return trimmed.length <= 240 ? trimmed : `${trimmed.slice(0, 240)}...`
  }

  if (typeof payload === 'object') {
    const data = payload as Record<string, unknown>

    // 1. 优先提取 Laravel / Xboard 422 的详细字段校验错误（errors）
    const validationMsg = extractFirstValidationError(data.errors)
    const rawMessage = typeof data.message === 'string' ? data.message.trim() : ''

    if (validationMsg) {
      // 当主 message 只是泛化的 "The given data was invalid." 或为空时，直接用具体字段报错
      if (!rawMessage || GENERIC_VALIDATION_MESSAGES.has(rawMessage.toLowerCase())) {
        return validationMsg
      }
      return rawMessage
    }

    // 2. 提取主错误消息字段
    if (rawMessage) return rawMessage

    if (typeof data.msg === 'string' && data.msg.trim()) {
      return data.msg.trim()
    }

    if (typeof data.error === 'string' && data.error.trim()) {
      return data.error.trim()
    }

    if (data.error && typeof data.error === 'object') {
      const nested = extractMessageFromPayload(data.error)
      if (nested) return nested
    }

    // 3. 部分接口把错误信息放在 data.data.message 中
    if (data.data && typeof data.data === 'object') {
      const nestedDataMsg = extractMessageFromPayload(data.data)
      if (nestedDataMsg) return nestedDataMsg
    }
  }

  return ''
}

/**
 * 从 AxiosError / Error 中提取最终展示给用户的后端真实错误消息
 */
export function extractBackendErrorMessage(error: any, fallback = '请求失败，请稍后重试'): string {
  if (!error) return fallback

  // 1. 优先透传后端响应体中的真实错误文案
  const backendMessage = extractMessageFromPayload(error?.response?.data)
  if (backendMessage) {
    return backendMessage
  }

  // 2. 兼容部分直接抛出响应对象的调用
  const directDataMessage = extractMessageFromPayload(error?.data)
  if (directDataMessage) {
    return directDataMessage
  }

  // 3. 网络超时与断网兜底
  if (error?.code === 'ECONNABORTED' || String(error?.message || '').toLowerCase().includes('timeout')) {
    return '请求超时，请检查网络后重试'
  }

  if (error?.message === 'Network Error' && !error?.response) {
    return '网络连接失败，请检查网络设置后重试'
  }

  // 4. 保留有意义的自定义 Error.message（屏蔽 Axios 默认英文状态码模板）
  if (typeof error?.message === 'string') {
    const msg = error.message.trim()
    if (msg && !AXIOS_STATUS_ERROR_RE.test(msg)) {
      return msg
    }
  }

  return fallback
}

/**
 * 在 Axios 响应拦截器中归一化错误对象：
 * - 将后端真实错误（含 Laravel 422 errors）同步写回 error.response.data.message 和 error.message
 * - 让全站任何读取 error.response?.data?.message 或 error.message 的代码都自动获得后端真实提示
 */
export function normalizeApiError(error: any): any {
  if (!error) return error

  const backendMessage = extractMessageFromPayload(error?.response?.data)

  if (backendMessage) {
    if (error.response && error.response.data && typeof error.response.data === 'object') {
      error.response.data.message = backendMessage
    }
    if (!error.rawMessage && error.message) {
      error.rawMessage = error.message
    }
    error.message = backendMessage
    return error
  }

  if (error?.code === 'ECONNABORTED' || String(error?.message || '').toLowerCase().includes('timeout')) {
    error.message = '请求超时，请检查网络后重试'
  } else if (error?.message === 'Network Error' && !error?.response) {
    error.message = '网络连接失败，请检查网络设置后重试'
  }

  return error
}
