<template>
  <div class="captcha-widget" v-if="hasCaptcha">
    <!-- Cloudflare Turnstile -->
    <div
      v-if="captchaConfig.turnstile.enabled"
      ref="turnstileRef"
      class="turnstile-widget"
    ></div>

    <!-- Google reCAPTCHA v2 -->
    <div
      v-if="captchaConfig.recaptcha.enabled && captchaConfig.recaptcha.version === 'v2'"
      ref="recaptchaRef"
      class="recaptcha-widget"
    ></div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed, watch, nextTick } from 'vue'
import { resolveCaptchaConfig } from '@/utils/captchaConfig'

interface Props {
  modelValue?: string
  page?: 'login' | 'register'
}

const props = withDefaults(defineProps<Props>(), {
  page: 'login'
})

const emit = defineEmits<{
  'update:modelValue': [value: string]
  'verified': [token: string, type: string]
  'expired': []
  'error': [error: string]
}>()

// 统一解析验证码配置（本地配置优先，未配置/none 时自动跟随后端 V2Board/Xboard）
const captchaConfig = computed(() => {
  const config = resolveCaptchaConfig()
  const service = config.SERVICE || 'none'
  const pageKey = props.page.toUpperCase() as 'LOGIN' | 'REGISTER'
  const pageEnabled = Boolean(config.PAGES?.[pageKey])

  return {
    service,
    source: config.SOURCE,
    pageEnabled,
    turnstile: {
      enabled: service === 'turnstile' && pageEnabled && Boolean(config.TURNSTILE?.SITE_KEY),
      siteKey: config.TURNSTILE?.SITE_KEY || '',
      theme: config.TURNSTILE?.THEME || 'auto',
      size: config.TURNSTILE?.SIZE || 'flexible'
    },
    recaptcha: {
      enabled: (service === 'recaptcha' || service === 'recaptcha-v3') && pageEnabled && Boolean(config.RECAPTCHA?.SITE_KEY),
      version: service === 'recaptcha-v3' ? 'v3' : 'v2',
      siteKey: config.RECAPTCHA?.SITE_KEY || '',
      theme: config.RECAPTCHA?.THEME || 'light',
      size: config.RECAPTCHA?.SIZE || 'normal'
    }
  }
})

const hasCaptcha = computed(() => {
  return captchaConfig.value.turnstile.enabled || captchaConfig.value.recaptcha.enabled
})

const turnstileRef = ref<HTMLElement>()
const recaptchaRef = ref<HTMLElement>()

let turnstileWidgetId: string | null = null
let recaptchaWidgetId: number | null = null

const currentToken = ref('')
const currentType = ref('')

watch(currentToken, (newToken) => {
  emit('update:modelValue', newToken)
  if (newToken) {
    emit('verified', newToken, currentType.value)
  }
})

const loadTurnstileScript = (): Promise<void> => {
  return new Promise((resolve, reject) => {
    if ((window as any).turnstile) {
      resolve()
      return
    }
    const existing = document.querySelector('script[src*="challenges.cloudflare.com/turnstile"]') as HTMLScriptElement | null
    if (existing) {
      existing.addEventListener('load', () => resolve(), { once: true })
      existing.addEventListener('error', () => reject(new Error('Failed to load Turnstile script')), { once: true })
      return
    }
    const script = document.createElement('script')
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js'
    script.async = true
    script.defer = true
    script.onload = () => resolve()
    script.onerror = () => reject(new Error('Failed to load Turnstile script'))
    document.head.appendChild(script)
  })
}

const loadRecaptchaScript = (v3SiteKey?: string): Promise<void> => {
  const buildUrl = (base: string) =>
    v3SiteKey ? `${base}/recaptcha/api.js?render=${encodeURIComponent(v3SiteKey)}` : `${base}/recaptcha/api.js`

  const loadFrom = (src: string): Promise<void> =>
    new Promise((resolve, reject) => {
      if ((window as any).grecaptcha?.ready) {
        ;(window as any).grecaptcha.ready(() => resolve())
        return
      }
      const script = document.createElement('script')
      script.src = src
      script.async = true
      script.defer = true
      script.onload = () => {
        if ((window as any).grecaptcha?.ready) {
          ;(window as any).grecaptcha.ready(() => resolve())
        } else {
          resolve()
        }
      }
      script.onerror = () => reject(new Error(`Failed to load ${src}`))
      document.head.appendChild(script)
    })

  return loadFrom(buildUrl('https://www.google.com')).catch(() => loadFrom(buildUrl('https://www.recaptcha.net')))
}

const cleanupWidgets = () => {
  if (turnstileWidgetId && (window as any).turnstile) {
    try {
      ;(window as any).turnstile.remove(turnstileWidgetId)
    } catch (_err) {
      // 忽略清理异常
    }
    turnstileWidgetId = null
  }
  recaptchaWidgetId = null
}

const initTurnstile = async () => {
  if (!turnstileRef.value || !captchaConfig.value.turnstile.siteKey || turnstileWidgetId) return

  try {
    await loadTurnstileScript()
    if (!turnstileRef.value || turnstileWidgetId) return

    turnstileWidgetId = (window as any).turnstile.render(turnstileRef.value, {
      sitekey: captchaConfig.value.turnstile.siteKey,
      theme: captchaConfig.value.turnstile.theme,
      size: captchaConfig.value.turnstile.size,
      callback: (token: string) => {
        currentType.value = 'turnstile'
        currentToken.value = token
      },
      'expired-callback': () => {
        currentToken.value = ''
        currentType.value = ''
        emit('expired')
      },
      'error-callback': (error: string) => {
        currentToken.value = ''
        currentType.value = ''
        emit('error', error)
      }
    })
  } catch (error) {
    console.error('Failed to initialize Turnstile:', error)
    emit('error', 'Failed to load Turnstile')
  }
}

const initRecaptcha = async () => {
  const recaptcha = captchaConfig.value.recaptcha
  if (!recaptcha.siteKey) return

  if (recaptcha.version === 'v3') {
    try {
      await loadRecaptchaScript(recaptcha.siteKey)
    } catch (error) {
      console.error('Failed to initialize reCAPTCHA v3:', error)
      emit('error', 'Failed to load reCAPTCHA')
    }
    return
  }

  if (!recaptchaRef.value || recaptchaWidgetId !== null) return

  try {
    await loadRecaptchaScript()
    if (!recaptchaRef.value || recaptchaWidgetId !== null) return

    recaptchaWidgetId = (window as any).grecaptcha.render(recaptchaRef.value, {
      sitekey: recaptcha.siteKey,
      theme: recaptcha.theme,
      size: recaptcha.size,
      callback: (token: string) => {
        currentType.value = 'recaptcha'
        currentToken.value = token
      },
      'expired-callback': () => {
        currentToken.value = ''
        currentType.value = ''
        emit('expired')
      },
      'error-callback': () => {
        currentToken.value = ''
        currentType.value = ''
        emit('error', 'reCAPTCHA verification failed')
      }
    })
  } catch (error) {
    console.error('Failed to initialize reCAPTCHA:', error)
    emit('error', 'Failed to load reCAPTCHA')
  }
}

const initActiveWidget = async () => {
  await nextTick()
  if (captchaConfig.value.turnstile.enabled) {
    await initTurnstile()
  } else if (captchaConfig.value.recaptcha.enabled) {
    await initRecaptcha()
  }
}

// 执行验证（主要用于无感 reCAPTCHA v3）
const execute = async (action?: string): Promise<{ token: string; type: string }> => {
  const recaptcha = captchaConfig.value.recaptcha
  if (recaptcha.enabled && recaptcha.version === 'v3' && recaptcha.siteKey) {
    await loadRecaptchaScript(recaptcha.siteKey)
    const token: string = await (window as any).grecaptcha.execute(recaptcha.siteKey, {
      action: action || props.page
    })
    currentType.value = 'recaptcha-v3'
    currentToken.value = token
    return { token, type: 'recaptcha-v3' }
  }
  return { token: currentToken.value, type: currentType.value }
}

const reset = () => {
  currentToken.value = ''
  currentType.value = ''

  if (captchaConfig.value.turnstile.enabled && turnstileWidgetId && (window as any).turnstile) {
    ;(window as any).turnstile.reset(turnstileWidgetId)
  }

  if (captchaConfig.value.recaptcha.enabled && captchaConfig.value.recaptcha.version === 'v2' && recaptchaWidgetId !== null && (window as any).grecaptcha) {
    ;(window as any).grecaptcha.reset(recaptchaWidgetId)
  }
}

const getToken = () => currentToken.value
const getType = () => currentType.value

defineExpose({
  execute,
  reset,
  getToken,
  getType
})

watch(
  () => `${captchaConfig.value.service}:${captchaConfig.value.turnstile.siteKey}:${captchaConfig.value.recaptcha.siteKey}:${captchaConfig.value.pageEnabled}`,
  () => {
    cleanupWidgets()
    initActiveWidget()
  }
)

onMounted(() => {
  initActiveWidget()
})

onUnmounted(() => {
  cleanupWidgets()
})
</script>

<style scoped>
.captcha-widget {
  display: flex;
  justify-content: center;
  margin: 16px 0;
}

.turnstile-widget :deep(.cf-turnstile),
.recaptcha-widget :deep(.g-recaptcha) {
  border-radius: 12px !important;
  overflow: hidden !important;
}

@media (max-width: 480px) {
  .captcha-widget {
    margin: 12px 0;
  }

  .turnstile-widget :deep(.cf-turnstile),
  .recaptcha-widget :deep(.g-recaptcha) {
    border-radius: 10px !important;
  }
}
</style>
