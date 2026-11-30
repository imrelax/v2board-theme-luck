export const LANDING_THEME_CACHE_KEY = 'nexgen_landing_theme'
export const LANDING_SITE_NAME_CACHE_KEY = 'nexgen_landing_site_name'

const SUPPORTED_THEMES = new Set([
  'wukong',
  'jobfolio',
  'cool',
  'astra',
  'global-proxy',
  'malio',
  'zujike',
  'logoisum'
])

/** 规范化落地页主题名称，合并别名并校验白名单 */
export const normalizeLandingTheme = (theme?: string | null): string => {
  if (!theme) return ''
  const raw = theme.trim().toLowerCase()
  if (raw === 'nebula') return 'global-proxy'
  if (raw === 'zhujike') return 'zujike'
  return SUPPORTED_THEMES.has(raw) ? raw : ''
}

export const readCachedLandingTheme = (): string => {
  try {
    return normalizeLandingTheme(localStorage.getItem(LANDING_THEME_CACHE_KEY))
  } catch {
    return ''
  }
}

export const readCachedLandingSiteName = (): string => {
  try {
    return (localStorage.getItem(LANDING_SITE_NAME_CACHE_KEY) || '').trim()
  } catch {
    return ''
  }
}

export const saveLandingThemeCache = (theme?: string | null, siteName?: string | null): void => {
  try {
    const normalized = normalizeLandingTheme(theme)
    if (normalized) {
      localStorage.setItem(LANDING_THEME_CACHE_KEY, normalized)
    }
    const cleanName = (siteName || '').trim()
    if (cleanName) {
      localStorage.setItem(LANDING_SITE_NAME_CACHE_KEY, cleanName)
    }
  } catch {
    // 无痕模式或存储受限时静默降级
  }
}
