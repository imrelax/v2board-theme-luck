// 标准多语言系统（src/i18n）
import { ref, computed } from 'vue'
import type { SupportedLocale, LanguageConfig, TranslationMessages } from './types'

export type { SupportedLocale, LanguageConfig, TranslationMessages }

// 支持的语言列表
export const SUPPORTED_LANGUAGES: LanguageConfig[] = [
  {
    code: 'zh-CN',
    name: 'Chinese (Simplified)',
    nativeName: '简体中文',
    flag: 'CN'
  },
  {
    code: 'zh-TW',
    name: 'Chinese (Traditional)',
    nativeName: '繁體中文',
    flag: 'TW'
  },
  {
    code: 'en-US',
    name: 'English',
    nativeName: 'English',
    flag: 'US'
  },
  {
    code: 'ja-JP',
    name: 'Japanese',
    nativeName: '日本語',
    flag: 'JP'
  },
  {
    code: 'ko-KR',
    name: 'Korean',
    nativeName: '한국어',
    flag: 'KR'
  }
]

const STORAGE_KEY = 'v2board_locale'
const FALLBACK_LOCALE: SupportedLocale = 'zh-CN'

// 当前语言状态
const currentLocale = ref<SupportedLocale>(FALLBACK_LOCALE)
const messages = ref<Partial<Record<SupportedLocale, TranslationMessages>>>({})

// 静态可分析的语言包按需加载映射（兼容 Vite 开发与生产构建）
const MESSAGE_LOADERS: Record<SupportedLocale, () => Promise<{ default: TranslationMessages }>> = {
  'zh-CN': () => import('./locales/zh-CN'),
  'zh-TW': () => import('./locales/zh-TW'),
  'en-US': () => import('./locales/en-US'),
  'ja-JP': () => import('./locales/ja-JP'),
  'ko-KR': () => import('./locales/ko-KR')
}

// 获取浏览器默认语言
const getBrowserLanguage = (): SupportedLocale => {
  const browserLang = (navigator.language || (navigator as any).userLanguage || '').toLowerCase()

  if (browserLang.startsWith('zh')) {
    if (browserLang.includes('tw') || browserLang.includes('hk') || browserLang.includes('mo') || browserLang.includes('hant')) {
      return 'zh-TW'
    }
    return 'zh-CN'
  }
  if (browserLang.startsWith('en')) return 'en-US'
  if (browserLang.startsWith('ja')) return 'ja-JP'
  if (browserLang.startsWith('ko')) return 'ko-KR'

  return FALLBACK_LOCALE
}

// 从本地存储读取语言设置
const getStoredLanguage = (): SupportedLocale => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored && SUPPORTED_LANGUAGES.some(lang => lang.code === stored)) {
      return stored as SupportedLocale
    }
  } catch {
    // 忽略存储读取异常
  }
  return getBrowserLanguage()
}

// 持久化语言设置
const saveLanguageToStorage = (locale: SupportedLocale): void => {
  try {
    localStorage.setItem(STORAGE_KEY, locale)
  } catch {
    // 忽略存储写入异常
  }
}

// 按需加载指定语言包
const loadLanguageMessages = async (locale: SupportedLocale): Promise<TranslationMessages> => {
  try {
    const loader = MESSAGE_LOADERS[locale] || MESSAGE_LOADERS[FALLBACK_LOCALE]
    const module = await loader()
    return module.default
  } catch (error) {
    if (locale !== FALLBACK_LOCALE) {
      const fallbackModule = await MESSAGE_LOADERS[FALLBACK_LOCALE]()
      return fallbackModule.default
    }
    throw error
  }
}

// 从字典树按点路径读取字符串
const lookupKey = (dict: TranslationMessages | undefined, key: string): string | undefined => {
  if (!dict) return undefined
  const segments = key.split('.')
  let current: any = dict
  for (const segment of segments) {
    if (current && typeof current === 'object' && segment in current) {
      current = current[segment]
    } else {
      return undefined
    }
  }
  return typeof current === 'string' ? current : undefined
}

// 切换语言
const switchLanguage = async (locale: SupportedLocale): Promise<void> => {
  if (currentLocale.value === locale && messages.value[locale]) {
    return
  }

  if (!messages.value[locale]) {
    messages.value[locale] = await loadLanguageMessages(locale)
  }

  currentLocale.value = locale
  saveLanguageToStorage(locale)
  document.documentElement.lang = locale
}

// 获取翻译文本（缺失时自动回退到默认中文，避免裸露键名）
const getTranslation = (key: string, params?: Record<string, any>): string => {
  const raw =
    lookupKey(messages.value[currentLocale.value], key) ??
    lookupKey(messages.value[FALLBACK_LOCALE], key)

  if (raw === undefined) {
    return key
  }

  if (params) {
    return raw.replace(/\{(\w+)\}/g, (match, paramKey) => {
      return params[paramKey] !== undefined ? String(params[paramKey]) : match
    })
  }

  return raw
}

// 响应式翻译函数
const t = (key: string, params?: Record<string, any>) => {
  return computed(() => getTranslation(key, params))
}

// 模板/脚本直出字符串翻译函数
const tString = (key: string, params?: Record<string, any>): string => {
  return getTranslation(key, params)
}

// 初始化多语言系统
const initializeI18n = async (): Promise<void> => {
  try {
    const initialLocale = getStoredLanguage()
    const tasks: Promise<void>[] = [
      loadLanguageMessages(initialLocale).then(dict => {
        messages.value[initialLocale] = dict
      })
    ]

    // 同步预载默认语言包作为兜底，避免个别缺失键裸露
    if (initialLocale !== FALLBACK_LOCALE) {
      tasks.push(
        loadLanguageMessages(FALLBACK_LOCALE).then(dict => {
          messages.value[FALLBACK_LOCALE] = dict
        })
      )
    }

    await Promise.all(tasks)
    currentLocale.value = initialLocale
    document.documentElement.lang = initialLocale
  } catch {
    currentLocale.value = FALLBACK_LOCALE
    document.documentElement.lang = FALLBACK_LOCALE
  }
}

// 多语言 composable
export const useI18n = () => {
  const currentLanguageConfig = computed(() => {
    return SUPPORTED_LANGUAGES.find(lang => lang.code === currentLocale.value) || SUPPORTED_LANGUAGES[0]
  })

  const isRTL = computed(() => currentLanguageConfig.value.rtl || false)

  return {
    currentLocale: computed(() => currentLocale.value),
    currentLanguageConfig,
    supportedLanguages: SUPPORTED_LANGUAGES,
    isRTL,
    t,
    tString,
    switchLanguage,
    initializeI18n,
    isLanguageLoaded: (locale: SupportedLocale) => !!messages.value[locale],
    getLanguageConfig: (locale: SupportedLocale) => SUPPORTED_LANGUAGES.find(lang => lang.code === locale)
  }
}

// 全局单例
let globalI18n: ReturnType<typeof useI18n> | null = null

export const useGlobalI18n = () => {
  if (!globalI18n) {
    globalI18n = useI18n()
  }
  return globalI18n
}

export default useI18n
