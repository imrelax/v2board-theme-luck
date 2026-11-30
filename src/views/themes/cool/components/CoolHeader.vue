<!-- Cool主题导航头部组件 - 按照原项目结构 -->
<template>
  <header id="header" class="headroom headroom--not-bottom headroom--top">
    <!-- 移动端响应式导航 -->
    <div class="startp-responsive-nav">
      <div class="container">
        <div class="startp-responsive-menu">
          <div class="logo">
            <router-link to="/">
              <img
                v-if="logoInfo.isImage"
                :src="logoInfo.imageUrl"
                :alt="logoInfo.text"
                :style="{ height: `${logoInfo.size}px`, width: 'auto', maxWidth: '180px' }"
              />
              <template v-else>{{ logoInfo.text }}</template>
            </router-link>
          </div>
        </div>
      </div>
    </div>

    <!-- 桌面端导航 -->
    <div class="startp-nav">
      <div class="container">
        <nav class="navbar navbar-expand-md navbar-light">
          <!-- Logo -->
          <router-link class="navbar-brand" to="/">
            <img
              v-if="logoInfo.isImage"
              :src="logoInfo.imageUrl"
              :alt="logoInfo.text"
              :style="{ height: `${logoInfo.size}px`, width: 'auto', maxWidth: '180px' }"
            />
            <template v-else>{{ logoInfo.text }}</template>
          </router-link>

          <!-- 导航菜单 -->
          <div class="navbar-collapse mean-menu" id="navbarSupportedContent">
            <ul class="navbar-nav nav ml-auto">
              <li class="nav-item">
                <a href="#features" class="nav-link" @click.prevent="scrollToSection('features')">
                  {{ tString('cool.navigation.features') }}
                </a>
              </li>
              <li class="nav-item">
                <a href="#pricing" class="nav-link" @click.prevent="scrollToSection('pricing')">
                  {{ tString('cool.navigation.pricing') }}
                </a>
              </li>
              <li class="nav-item">
                <a href="/" class="nav-link">
                  {{ tString('cool.navigation.support') }}
                </a>
              </li>
            </ul>
          </div>

          <!-- 语言切换和认证按钮 -->
          <div class="others-option">
            <!-- 语言切换器 -->
            <div class="language-switcher-wrapper">
              <LanguageToggle
                variant="outline"
                size="icon"
                type="dropdown"
                theme="cool"
              />
            </div>

            <template v-if="!authStore.isAuthenticated">
              <router-link
                to="/login?tab=register"
                class="btn btn-light"
              >
                {{ tString('cool.navigation.register') }}
              </router-link>
              <router-link
                to="/login"
                class="btn btn-primary"
              >
                {{ tString('cool.navigation.login') }}
              </router-link>
            </template>
            <template v-else>
              <router-link
                to="/dashboard"
                class="btn btn-primary"
              >
                {{ tString('cool.navigation.userCenter') }}
              </router-link>
            </template>
          </div>
        </nav>
      </div>
    </div>


  </header>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { getGlobalConfig, getLogoConfig, type AppConfig } from '@/utils/configLoader'
// {{ AURA-X: Add - Cool主题多语言支持. Confirmed via zhi___(ID:1737032900). }}
import { useGlobalI18n } from '@/locales'
import LanguageToggle from '@/components/ui/LanguageToggle.vue'

const { tString } = useGlobalI18n()

// Store
const authStore = useAuthStore()

// 配置数据
const config = ref<AppConfig | null>(null)
const logoInfo = computed(() => getLogoConfig(config.value))

// {{ AURA-X: Modify - 使用全局配置管理器，避免重复请求. Confirmed via zhi___(ID:1737569600). }}
// 加载配置
const loadConfig = async () => {
  try {
    config.value = await getGlobalConfig()
  } catch (error) {
    // 使用默认配置
    config.value = {
      LOGO: {
        CONTENT: (import.meta as any).env.VITE_APP_NAME || 'V2Board',
        SIZE: 32
      }
    } as AppConfig
  }
}

// 组件挂载时加载配置
onMounted(async () => {
  await loadConfig()
})

// 滚动到指定区域
const scrollToSection = (sectionId: string) => {
  const element = document.getElementById(sectionId)
  if (element) {
    const headerHeight = 80 // 头部高度
    const elementTop = element.getBoundingClientRect().top + window.scrollY
    const offsetTop = elementTop - headerHeight
    
    window.scrollTo({
      top: offsetTop,
      behavior: 'smooth'
    })
  }
  
}
</script>

<style scoped>
/* 基本的导航栏样式 */
#header {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  z-index: 1000;
  background: rgba(255, 255, 255, 0.98);
  backdrop-filter: blur(15px);
  box-shadow: 0 2px 20px rgba(0, 0, 0, 0.15);
  border-bottom: 1px solid rgba(255, 255, 255, 0.2);
}

.startp-responsive-nav {
  display: block;
  padding: 0;
  margin: 0;
}

.startp-nav {
  display: block;
  padding: 0;
  margin: 0;
}

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 15px;
}

.navbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0;
  margin: 0;
  height: auto;
}

.navbar-brand {
  font-size: 1.5rem;
  font-weight: 700;
  color: white !important;
  text-decoration: none;
  text-shadow: 0 1px 3px rgba(0, 0, 0, 0.4);
}

.navbar-brand:hover {
  color: #74b9ff !important;
  text-decoration: none;
  text-shadow: 0 1px 4px rgba(116, 185, 255, 0.4);
}

.navbar-nav {
  display: flex;
  list-style: none;
  margin: 0;
  padding: 0;
  gap: 2rem;
}

.nav-item {
  margin: 0;
}

.nav-link {
  color: white !important;
  text-decoration: none;
  font-weight: 600;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.3);
  transition: all 0.3s ease;
}

.nav-link:hover {
  color: #44ce6f !important;
  text-decoration: none;
  text-shadow: 0 1px 3px rgba(68, 206, 111, 0.4);
}

/* 更具体的选择器覆盖原项目样式 */
.startp-nav nav .navbar-nav .nav-item a {
  color: white !important;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.3) !important;
  -webkit-transition: all 0.5s ease !important;
  transition: all 0.5s ease !important;
}

.startp-nav nav .navbar-nav .nav-item a:hover,
.startp-nav nav .navbar-nav .nav-item a:focus,
.startp-nav nav .navbar-nav .nav-item a.active {
  color: #44ce6f !important;
  text-shadow: 0 1px 3px rgba(68, 206, 111, 0.4) !important;
  -webkit-transform: translateY(-2px) !important;
  transform: translateY(-2px) !important;
}

.others-option {
  display: flex;
  gap: 0.5rem;
}

/* 调整按钮尺寸 */
.startp-nav nav .others-option .btn.btn-light {
  padding: 8px 20px !important;
  font-size: 14px !important;
}

.startp-nav nav .others-option .btn.btn-primary {
  padding: 8px 20px !important;
  font-size: 14px !important;
}

/* 确保导航菜单显示 */
.navbar-collapse {
  display: flex !important;
  flex: 1;
  justify-content: center;
}

.navbar-nav {
  display: flex !important;
  margin: 0 auto;
}

/* 移动端响应式 */
@media (max-width: 991px) {
  .startp-responsive-nav {
    padding: 1rem 0;
  }

  .startp-nav {
    display: none;
  }

  .navbar-nav {
    display: none !important;
  }

  .navbar-collapse {
    display: none !important;
  }
}

@media (min-width: 992px) {
  .startp-responsive-nav {
    display: none;
  }
}

/* 语言切换器样式 - Cool主题风格 */
.language-switcher-wrapper {
  margin-right: 1rem;
  display: inline-flex;
  align-items: center;
}

/* 覆盖LanguageToggle的默认样式，使其符合Cool主题 */
.language-switcher-wrapper :deep(.language-trigger) {
  /* 使用Cool主题的按钮样式 */
  background: rgba(255, 255, 255, 0.9) !important;
  color: #0e314c !important;
  border: 2px solid rgba(255, 255, 255, 0.3) !important;
  border-radius: 0.375rem !important;
  backdrop-filter: blur(10px) !important;
  padding: 0.5rem !important;
  transition: all 0.3s ease-out !important;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1) !important;
  outline: none !important;
}

/* 移除所有可能的默认outline */
.language-switcher-wrapper :deep(*) {
  outline: none !important;
}

.language-switcher-wrapper :deep(button) {
  outline: none !important;
  border: none !important;
}

.language-switcher-wrapper :deep(button:focus) {
  outline: none !important;
  box-shadow: 0 0 0 2px rgba(116, 126, 234, 0.3) !important;
}

.language-switcher-wrapper :deep(.language-trigger:hover) {
  background: white !important;
  transform: translateY(-2px) !important;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.15) !important;
}

.language-switcher-wrapper :deep(.language-trigger:active) {
  transform: translateY(0) !important;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1) !important;
}

.language-switcher-wrapper :deep(.language-trigger:focus) {
  outline: none !important;
  box-shadow: 0 0 0 2px rgba(116, 126, 234, 0.3) !important;
}

.language-switcher-wrapper :deep(.language-trigger:focus-visible) {
  outline: none !important;
  box-shadow: 0 0 0 2px rgba(116, 126, 234, 0.5) !important;
}

/* 语言下拉菜单样式 */
.language-switcher-wrapper :deep(.language-dropdown) {
  background: white !important;
  border: 2px solid rgba(116, 126, 234, 0.2) !important;
  border-radius: 0.5rem !important;
  box-shadow: 0 8px 16px rgba(0, 0, 0, 0.2) !important;
  backdrop-filter: blur(10px) !important;
}

.language-switcher-wrapper :deep(.language-dropdown > div:hover) {
  background: linear-gradient(135deg, #74b9ff 0%, #0984e3 100%) !important;
  color: white !important;
  border-radius: 0.25rem !important;
}

.others-option {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}
</style>
