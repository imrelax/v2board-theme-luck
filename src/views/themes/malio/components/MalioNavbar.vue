<!-- Malio主题 - 现代三段式顶栏组件 -->
<template>
  <header class="malio-header" :class="{ 'is-scrolled': isScrolled }">
    <div class="malio-header-inner">
      <!-- 左侧品牌标识（统一支持图片 Logo 与文字 Logo） -->
      <a href="#hero" class="malio-brand" @click.prevent="scrollToSection('hero')">
        <img
          v-if="logoInfo.isImage"
          :src="logoInfo.imageUrl"
          :alt="appName"
          :style="{ height: `${logoInfo.size}px`, width: 'auto', maxWidth: '180px' }"
          class="object-contain"
        />
        <template v-else>
          <span class="malio-brand-badge">{{ brandInitial }}</span>
          <span class="malio-brand-name">{{ appName }}</span>
        </template>
      </a>

      <!-- 中部胶囊导航轨（桌面端） -->
      <nav class="malio-nav-desktop" aria-label="主导航">
        <a
          v-for="item in navItems"
          :key="item.id"
          :href="`#${item.id}`"
          class="malio-nav-link"
          :class="{ 'is-active': activeSection === item.id }"
          @click.prevent="scrollToSection(item.id)"
        >
          {{ tString(item.labelKey) }}
        </a>
      </nav>

      <!-- 右侧操作区（桌面端：统一 36px 高度与 10px 圆角） -->
      <div class="malio-actions-desktop">
        <LanguageToggle variant="outline" size="icon" type="dropdown" theme="malio" />
        <span class="malio-action-divider" aria-hidden="true"></span>
        <button type="button" class="malio-primary-btn" @click="handleLoginButton">
          <svg
            v-if="isUserLoggedIn"
            class="malio-btn-icon"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <rect x="3" y="3" width="7" height="7" rx="1.5" />
            <rect x="14" y="3" width="7" height="7" rx="1.5" />
            <rect x="14" y="14" width="7" height="7" rx="1.5" />
            <rect x="3" y="14" width="7" height="7" rx="1.5" />
          </svg>
          <svg
            v-else
            class="malio-btn-icon"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
            <polyline points="10 17 15 12 10 7" />
            <line x1="15" y1="12" x2="3" y2="12" />
          </svg>
          <span>{{ isUserLoggedIn ? tString('malio.navigation.userCenter') : tString('malio.navigation.login') }}</span>
        </button>
      </div>

      <!-- 移动端右侧：语言切换 + 菜单按钮 -->
      <div class="malio-actions-mobile">
        <LanguageToggle variant="outline" size="icon" type="dropdown" theme="malio" />
        <button
          type="button"
          class="malio-mobile-toggle"
          :aria-expanded="isMobileMenuOpen"
          aria-label="切换导航菜单"
          @click="toggleMobileMenu"
        >
          <svg v-if="!isMobileMenuOpen" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round">
            <line x1="4" y1="7" x2="20" y2="7" />
            <line x1="4" y1="12" x2="20" y2="12" />
            <line x1="4" y1="17" x2="20" y2="17" />
          </svg>
          <svg v-else width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round">
            <line x1="6" y1="6" x2="18" y2="18" />
            <line x1="18" y1="6" x2="6" y2="18" />
          </svg>
        </button>
      </div>
    </div>

    <!-- 移动端下拉抽屉 -->
    <div v-if="isMobileMenuOpen" class="malio-mobile-drawer">
      <div class="malio-mobile-nav">
        <a
          v-for="item in navItems"
          :key="item.id"
          :href="`#${item.id}`"
          class="malio-mobile-link"
          :class="{ 'is-active': activeSection === item.id }"
          @click.prevent="handleMobileNav(item.id)"
        >
          {{ tString(item.labelKey) }}
        </a>
      </div>
      <div class="malio-mobile-cta">
        <button type="button" class="malio-primary-btn malio-primary-btn-block" @click="handleMobileAuth">
          <span>{{ isUserLoggedIn ? tString('malio.navigation.userCenter') : tString('malio.navigation.login') }}</span>
        </button>
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { getGlobalConfig, getLogoConfig, type AppConfig } from '@/utils/configLoader'
import { useGlobalI18n } from '@/locales'
import LanguageToggle from '@/components/ui/LanguageToggle.vue'
import { useAuthStore } from '@/stores/auth'

const { tString } = useGlobalI18n()
const router = useRouter()
const authStore = useAuthStore()

const isScrolled = ref(false)
const isMobileMenuOpen = ref(false)
const activeSection = ref<'hero' | 'features' | 'pricing' | 'support'>('hero')
const config = ref<AppConfig | null>(null)

const navItems = [
  { id: 'hero' as const, labelKey: 'malio.navigation.home' },
  { id: 'features' as const, labelKey: 'malio.navigation.features' },
  { id: 'pricing' as const, labelKey: 'malio.navigation.pricing' },
  { id: 'support' as const, labelKey: 'malio.navigation.support' }
]

const logoInfo = computed(() => getLogoConfig(config.value))
const appName = computed(() => logoInfo.value.text)
const brandInitial = computed(() => (appName.value.trim().charAt(0) || 'V').toUpperCase())
const isUserLoggedIn = computed(() => authStore.isAuthenticated)

// 滚动吸顶与当前分区高亮检测
const handleScroll = () => {
  const scrollY = window.scrollY || document.documentElement.scrollTop
  isScrolled.value = scrollY > 36

  const offset = scrollY + 140
  const sections: Array<'features' | 'pricing' | 'support'> = ['features', 'pricing', 'support']
  let current: 'hero' | 'features' | 'pricing' | 'support' = 'hero'

  for (const id of sections) {
    const el = document.getElementById(id)
    if (el) {
      const top = el.getBoundingClientRect().top + scrollY
      if (offset >= top) {
        current = id
      }
    }
  }
  activeSection.value = current
}

// 页内平滑滚动（兼容 Hash 路由，不污染 location.hash）
const scrollToSection = (sectionId: 'hero' | 'features' | 'pricing' | 'support') => {
  activeSection.value = sectionId
  if (sectionId === 'hero') {
    window.scrollTo({ top: 0, behavior: 'smooth' })
    return
  }
  const target = document.getElementById(sectionId)
  if (target) {
    const headerHeight = 76
    const top = target.getBoundingClientRect().top + window.scrollY - headerHeight
    window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' })
  }
}

const toggleMobileMenu = () => {
  isMobileMenuOpen.value = !isMobileMenuOpen.value
}

const handleMobileNav = (sectionId: 'hero' | 'features' | 'pricing' | 'support') => {
  isMobileMenuOpen.value = false
  scrollToSection(sectionId)
}

const handleLoginButton = () => {
  if (authStore.isAuthenticated) {
    router.push('/dashboard')
  } else {
    router.push('/login')
  }
}

const handleMobileAuth = () => {
  isMobileMenuOpen.value = false
  handleLoginButton()
}

const loadConfig = async () => {
  try {
    config.value = await getGlobalConfig()
  } catch {
    // 静默回退默认名称
  }
}

onMounted(async () => {
  await loadConfig()
  handleScroll()
  window.addEventListener('scroll', handleScroll, { passive: true })
})

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
})
</script>

<style scoped>
.malio-header {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 1030;
  background: rgba(103, 119, 239, 0.08);
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  transition: background-color 0.25s ease, box-shadow 0.25s ease, border-color 0.25s ease;
}

.malio-header.is-scrolled {
  background: rgba(91, 107, 232, 0.94);
  border-bottom-color: rgba(255, 255, 255, 0.16);
  box-shadow: 0 10px 28px -12px rgba(45, 58, 168, 0.45);
  backdrop-filter: blur(12px);
}

.malio-header-inner {
  max-width: 1180px;
  height: 70px;
  margin: 0 auto;
  padding: 0 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
}

/* 左侧品牌标识 */
.malio-brand {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  color: #ffffff;
  text-decoration: none;
  flex-shrink: 0;
  transition: opacity 0.2s ease;
}

.malio-brand:hover {
  color: #ffffff;
  text-decoration: none;
  opacity: 0.92;
}

.malio-brand-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.96);
  color: #5b6be8;
  font-size: 16px;
  font-weight: 800;
  box-shadow: 0 6px 16px -6px rgba(30, 41, 128, 0.38);
}

.malio-brand-name {
  font-size: 18px;
  font-weight: 700;
  letter-spacing: 0.01em;
  color: #ffffff;
  white-space: nowrap;
}

/* 中部胶囊导航轨 */
.malio-nav-desktop {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.12);
  border: 1px solid rgba(255, 255, 255, 0.18);
}

.malio-nav-link {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 32px;
  padding: 0 15px;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  color: rgba(255, 255, 255, 0.9);
  text-decoration: none;
  white-space: nowrap;
  transition: background-color 0.2s ease, color 0.2s ease, box-shadow 0.2s ease;
}

.malio-nav-link:hover {
  color: #ffffff;
  background: rgba(255, 255, 255, 0.2);
  text-decoration: none;
}

.malio-nav-link.is-active {
  color: #5565e6;
  background: #ffffff;
  font-weight: 600;
  box-shadow: 0 4px 12px -4px rgba(34, 46, 138, 0.32);
}

/* 右侧操作区 */
.malio-actions-desktop {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  flex-shrink: 0;
}

.malio-action-divider {
  width: 1px;
  height: 18px;
  background: rgba(255, 255, 255, 0.26);
}

.malio-primary-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  height: 36px;
  padding: 0 16px;
  border-radius: 10px;
  border: 1px solid rgba(255, 255, 255, 0.9);
  background: #ffffff;
  color: #5565e6;
  font-size: 14px;
  font-weight: 600;
  line-height: 1;
  cursor: pointer;
  white-space: nowrap;
  box-shadow: 0 6px 18px -6px rgba(32, 44, 136, 0.35);
  transition: transform 0.2s ease, box-shadow 0.2s ease, background-color 0.2s ease;
}

.malio-primary-btn:hover {
  background: #f8f9ff;
  transform: translateY(-1px);
  box-shadow: 0 10px 22px -6px rgba(32, 44, 136, 0.44);
}

.malio-primary-btn:active {
  transform: translateY(0);
}

.malio-btn-icon {
  width: 15px;
  height: 15px;
  flex-shrink: 0;
}

/* 移动端控制 */
.malio-actions-mobile {
  display: none;
  align-items: center;
  gap: 10px;
}

.malio-mobile-toggle {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border-radius: 10px;
  border: 1px solid rgba(255, 255, 255, 0.32);
  background: rgba(255, 255, 255, 0.14);
  color: #ffffff;
  cursor: pointer;
  transition: background-color 0.2s ease, border-color 0.2s ease;
}

.malio-mobile-toggle:hover {
  background: rgba(255, 255, 255, 0.24);
  border-color: rgba(255, 255, 255, 0.55);
}

.malio-mobile-drawer {
  background: rgba(255, 255, 255, 0.98);
  border-top: 1px solid rgba(103, 119, 239, 0.14);
  box-shadow: 0 16px 36px -12px rgba(32, 44, 136, 0.24);
  padding: 14px 20px 20px;
}

.malio-mobile-nav {
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin-bottom: 14px;
}

.malio-mobile-link {
  display: flex;
  align-items: center;
  height: 42px;
  padding: 0 14px;
  border-radius: 10px;
  color: #334155;
  font-size: 15px;
  font-weight: 500;
  text-decoration: none;
  transition: background-color 0.2s ease, color 0.2s ease;
}

.malio-mobile-link:hover,
.malio-mobile-link.is-active {
  background: rgba(103, 119, 239, 0.1);
  color: #5565e6;
  font-weight: 600;
  text-decoration: none;
}

.malio-primary-btn-block {
  width: 100%;
  height: 42px;
  background: linear-gradient(135deg, #6777ef 0%, #5565e6 100%);
  border-color: transparent;
  color: #ffffff;
}

.malio-primary-btn-block:hover {
  background: linear-gradient(135deg, #5d6ee9 0%, #4b5bdc 100%);
  color: #ffffff;
}

@media (max-width: 991.98px) {
  .malio-header-inner {
    height: 64px;
    padding: 0 16px;
  }

  .malio-nav-desktop,
  .malio-actions-desktop {
    display: none;
  }

  .malio-actions-mobile {
    display: inline-flex;
  }
}
</style>
