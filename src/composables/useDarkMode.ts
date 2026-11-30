import { computed, effectScope, watchEffect } from 'vue'
import { useColorMode, usePreferredDark } from '@vueuse/core'

export type ColorModeOption = 'light' | 'dark' | 'auto'

/**
 * 全局深浅色模式管理 Composable
 * 基于 @vueuse/core 的 useColorMode，支持 light / dark / auto（跟随系统）三种模式
 * 默认初始值为 light，用户切换后持久化到 localStorage('v2board_color_mode')
 */
export function useDarkMode() {
  const mode = useColorMode<ColorModeOption>({
    storageKey: 'v2board_color_mode',
    initialValue: 'light',
    attribute: 'class',
    emitAuto: true,
    modes: {
      light: 'light',
      dark: 'dark',
      auto: 'auto'
    }
  })

  // 系统偏好深色模式
  const prefersDark = usePreferredDark()

  // 实际是否处于深色模式（auto 模式下跟随系统偏好）
  const isDark = computed(() => {
    if (mode.value === 'dark') return true
    if (mode.value === 'light') return false
    return prefersDark.value
  })

  // 确保 html.dark / html.light 类与原生 color-scheme 始终与 isDark 同步（包含 auto 模式）
  watchEffect(() => {
    if (typeof document === 'undefined') return
    const root = document.documentElement
    root.classList.toggle('dark', isDark.value)
    root.classList.toggle('light', !isDark.value)
    root.style.colorScheme = isDark.value ? 'dark' : 'light'
  })

  return {
    mode,
    isDark,
    toggleDarkMode: () => {
      mode.value = isDark.value ? 'light' : 'dark'
    },
    setMode: (nextMode: ColorModeOption) => {
      mode.value = nextMode
    },
    setLightMode: () => {
      mode.value = 'light'
    },
    setDarkMode: () => {
      mode.value = 'dark'
    },
    setAutoMode: () => {
      mode.value = 'auto'
    }
  }
}

// 独立 effectScope，保证跨路由/组件卸载后全局状态与监听持续生效
const globalScope = effectScope(true)
let globalDarkMode: ReturnType<typeof useDarkMode> | null = null

export function useGlobalDarkMode() {
  if (!globalDarkMode) {
    globalDarkMode = globalScope.run(() => useDarkMode())!
  }
  return globalDarkMode
}
