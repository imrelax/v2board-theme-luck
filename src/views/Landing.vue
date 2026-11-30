<template>
  <!-- 按主题动态加载对应落地页 -->
  <component
    :is="currentThemeComponent"
    v-if="config && currentThemeComponent"
    :config="config"
  />

  <!-- 配置加载中：按缓存主题展示专属加载动画 -->
  <LandingThemeLoader
    v-else-if="!config"
    :theme="cachedTheme"
    :site-name="cachedSiteName"
  />

  <!-- 配置加载错误或主题不匹配 -->
  <div v-else class="config-error">
    <div class="error-content">
      <h3>{{ tString('common.errorMessages.configLoadFailed') }}</h3>
      <p>{{ tString('common.errorMessages.configLoadFailedDesc') }}</p>
      <button type="button" @click="loadConfig" class="btn-primary">
        {{ tString('common.refresh') }}
      </button>
      <router-link to="/login" class="btn-secondary">
        {{ tString('common.back') }}
      </router-link>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, defineAsyncComponent } from 'vue'
import { useRouter } from 'vue-router'
import { getGlobalConfig, getLogoConfig, type AppConfig } from '@/utils/configLoader'
import LandingThemeLoader from '@/components/landing/LandingThemeLoader.vue'
import {
  normalizeLandingTheme,
  readCachedLandingTheme,
  readCachedLandingSiteName,
  saveLandingThemeCache
} from '@/utils/landingThemeCache'
import { useGlobalI18n } from '@/locales'

const MalioTheme = defineAsyncComponent(() => import('./themes/malio/index.vue'))
const ZujikeTheme = defineAsyncComponent(() => import('./themes/zujike/index.vue'))
const CoolTheme = defineAsyncComponent(() => import('./themes/cool/index.vue'))
const WukongTheme = defineAsyncComponent(() => import('./themes/WukongTheme.vue'))

const router = useRouter()
const { tString } = useGlobalI18n()

// 首屏加载前读取上次缓存的主题与站点名，减少白屏与闪烁
const cachedTheme = ref(readCachedLandingTheme() || 'malio')
const cachedSiteName = ref(readCachedLandingSiteName())
const config = ref<AppConfig | null>(null)

const persistLandingCache = (cfg: AppConfig | null) => {
  if (!cfg) return
  const theme = cfg.LANDING_PAGE?.THEME || 'malio'
  const siteName = getLogoConfig(cfg).text
  saveLandingThemeCache(theme, siteName)
}

const loadConfig = async () => {
  try {
    const configData = await getGlobalConfig()
    config.value = configData
    persistLandingCache(configData)

    if (configData?.LANDING_PAGE && configData.LANDING_PAGE.ENABLED === false) {
      router.replace('/login')
    }
  } catch (error) {
    console.error('落地页配置加载失败:', error)
    config.value = {
      LOGO: {
        CONTENT: 'V2Board',
        SIZE: 32
      },
      LANDING_PAGE: {
        ENABLED: true,
        THEME: 'malio'
      }
    }
  }
}

const currentThemeComponent = computed(() => {
  if (!config.value) return null
  const normalized = normalizeLandingTheme(config.value.LANDING_PAGE?.THEME) || 'malio'

  switch (normalized) {
    case 'zujike':
      return ZujikeTheme
    case 'cool':
      return CoolTheme
    case 'wukong':
      return WukongTheme
    case 'malio':
    default:
      return MalioTheme
  }
})

onMounted(() => {
  loadConfig()
})
</script>

<style scoped>
.config-error {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f5f7fa;
}

.error-content {
  text-align: center;
  color: #1d1d1f;
  max-width: 400px;
  padding: 2rem;
}

.error-content h3 {
  margin: 0 0 0.75rem 0;
  color: #ef4444;
  font-size: 1.25rem;
  font-weight: 600;
}

.error-content p {
  margin: 0 0 1.5rem 0;
  color: #64748b;
  font-size: 0.9375rem;
}

.btn-primary,
.btn-secondary {
  display: inline-block;
  padding: 0.6rem 1.25rem;
  margin: 0 0.4rem 0.5rem;
  border-radius: 10px;
  font-size: 0.875rem;
  font-weight: 500;
  text-decoration: none;
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn-primary {
  background: linear-gradient(135deg, #43b39c 0%, #66c9b3 100%);
  color: #ffffff;
  border: none;
}

.btn-primary:hover {
  filter: brightness(0.95);
}

.btn-secondary {
  background: #ffffff;
  color: #475569;
  border: 1px solid #cbd5e1;
}

.btn-secondary:hover {
  background: #f8fafc;
}
</style>
