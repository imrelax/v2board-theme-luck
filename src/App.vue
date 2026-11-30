<template>
  <n-config-provider
    :theme="naiveTheme"
    :theme-overrides="naiveThemeOverrides"
    :locale="naiveLocale"
    :date-locale="naiveDateLocale"
  >
    <n-loading-bar-provider>
      <n-dialog-provider>
        <n-notification-provider>
          <n-message-provider>
            <router-view />
            <ToastContainer />
          </n-message-provider>
        </n-notification-provider>
      </n-dialog-provider>
    </n-loading-bar-provider>
  </n-config-provider>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import {
  darkTheme,
  zhCN,
  dateZhCN,
  zhTW,
  dateZhTW,
  enUS,
  dateEnUS,
  jaJP,
  dateJaJP,
  koKR,
  dateKoKR,
  type GlobalThemeOverrides
} from 'naive-ui'
import ToastContainer from '@/components/ui/ToastContainer.vue'
import { useGlobalDarkMode } from '@/composables/useDarkMode'
import { useGlobalI18n } from '@/locales'

const { isDark } = useGlobalDarkMode()
const { currentLocale } = useGlobalI18n()

const naiveTheme = computed(() => (isDark.value ? darkTheme : null))

const naiveThemeOverrides = computed<GlobalThemeOverrides>(() => {
  if (isDark.value) {
    return {
      common: {
        primaryColor: '#66c9b3',
        primaryColorHover: '#7ad3bf',
        primaryColorPressed: '#43b39c',
        primaryColorSuppl: '#66c9b3',
        bodyColor: '#0b1117',
        cardColor: '#131c26',
        modalColor: '#131c26',
        popoverColor: '#182432',
        tableColor: '#131c26',
        inputColor: '#0f1720',
        borderColor: 'rgba(148, 163, 184, 0.18)',
        textColorBase: '#f1f5f9',
        textColor1: '#f1f5f9',
        textColor2: '#cbd5e1',
        textColor3: '#94a3b8'
      }
    }
  }
  return {
    common: {
      primaryColor: '#43b39c',
      primaryColorHover: '#66c9b3',
      primaryColorPressed: '#369a85',
      primaryColorSuppl: '#66c9b3'
    }
  }
})

const naiveLocale = computed(() => {
  switch (currentLocale.value) {
    case 'zh-TW':
      return zhTW
    case 'en-US':
      return enUS
    case 'ja-JP':
      return jaJP
    case 'ko-KR':
      return koKR
    default:
      return zhCN
  }
})

const naiveDateLocale = computed(() => {
  switch (currentLocale.value) {
    case 'zh-TW':
      return dateZhTW
    case 'en-US':
      return dateEnUS
    case 'ja-JP':
      return dateJaJP
    case 'ko-KR':
      return dateKoKR
    default:
      return dateZhCN
  }
})
</script>

<style>
body {
  margin: 0;
  padding: 0;
  font-family: -apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Segoe UI', Roboto, 'PingFang SC', sans-serif;
  transition: background-color 0.25s ease, color 0.25s ease;
}

html.dark body {
  background-color: #0b1117;
  color: #f1f5f9;
}

#app {
  min-height: 100vh;
}
</style>
