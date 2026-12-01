// 多语言类型定义

export type SupportedLocale = 'zh-CN' | 'zh-TW' | 'en-US' | 'ja-JP' | 'ko-KR'

export interface LanguageConfig {
  code: SupportedLocale
  name: string
  nativeName: string
  flag: string
  rtl?: boolean
}

export interface TranslationTree {
  [key: string]: string | TranslationTree
}

export type TranslationMessages = TranslationTree
