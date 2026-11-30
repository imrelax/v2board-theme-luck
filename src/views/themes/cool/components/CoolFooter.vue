<!-- Cool主题页脚组件 -->
<template>
  <footer class="cool-footer" id="support">
    <!-- 主要页脚内容 -->
    <div class="cool-footer-main">
      <div class="cool-container">
        <div class="cool-footer-content cool-row">
          <!-- 公司信息 -->
          <div class="cool-col cool-col-lg-4">
            <div class="cool-footer-section">
              <div class="cool-footer-logo">
                <router-link to="/" class="cool-logo-link">
                  <img
                    v-if="logoInfo.isImage"
                    :src="logoInfo.imageUrl"
                    :alt="logoInfo.text"
                    :style="{ height: `${logoInfo.size}px`, width: 'auto', maxWidth: '180px' }"
                  />
                  <template v-else>{{ logoInfo.text }}</template>
                </router-link>
              </div>
              <p class="cool-footer-description">
                {{ tString('cool.footer.description') }}
                {{ tString('cool.footer.commitment') }}
              </p>
              <div class="cool-social-links">
                <a href="#" class="cool-social-link" title="Facebook" @click.prevent>
                  <svg viewBox="0 0 24 24" fill="currentColor">
                    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                  </svg>
                </a>
                <a href="#" class="cool-social-link" title="Twitter" @click.prevent>
                  <svg viewBox="0 0 24 24" fill="currentColor">
                    <path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z"/>
                  </svg>
                </a>
                <a
                  v-if="contactInfo.telegramUrl"
                  :href="contactInfo.telegramUrl"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="cool-social-link"
                  :title="contactInfo.telegramDisplay || 'Telegram'"
                >
                  <svg viewBox="0 0 24 24" fill="currentColor">
                    <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/>
                  </svg>
                </a>
                <a
                  v-if="contactInfo.emailHref"
                  :href="contactInfo.emailHref"
                  class="cool-social-link"
                  :title="contactInfo.email"
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <rect x="2" y="4" width="20" height="16" rx="2"/>
                    <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>
                  </svg>
                </a>
                <a href="#" class="cool-social-link" title="GitHub" @click.prevent>
                  <svg viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
                  </svg>
                </a>
              </div>
            </div>
          </div>

          <!-- 服务链接 -->
          <div class="cool-col cool-col-lg-2 cool-col-md-6">
            <div class="cool-footer-section">
              <h4 class="cool-footer-title">{{ tString('cool.footer.services.title') }}</h4>
              <ul class="cool-footer-links">
                <li><a href="#features" @click.prevent="scrollToSection('features')">{{ tString('cool.footer.services.networkAcceleration') }}</a></li>
                <li><a href="#features" @click.prevent="scrollToSection('features')">{{ tString('cool.footer.services.privacyProtection') }}</a></li>
                <li><a href="#pricing" @click.prevent="scrollToSection('pricing')">{{ tString('cool.footer.services.enterpriseSolution') }}</a></li>
                <li><a href="#support" @click.prevent="scrollToSection('support')">{{ tString('cool.footer.services.technicalSupport') }}</a></li>
              </ul>
            </div>
          </div>

          <!-- 支持链接 -->
          <div class="cool-col cool-col-lg-2 cool-col-md-6">
            <div class="cool-footer-section">
              <h4 class="cool-footer-title">{{ tString('cool.footer.support.title') }}</h4>
              <ul class="cool-footer-links">
                <li><a href="#" @click.prevent>{{ tString('cool.footer.support.helpCenter') }}</a></li>
                <li><a href="#" @click.prevent>{{ tString('cool.footer.support.tutorials') }}</a></li>
                <li><a href="#" @click.prevent>{{ tString('cool.footer.support.faq') }}</a></li>

              </ul>
            </div>
          </div>

          <!-- 法律信息 -->
          <div class="cool-col cool-col-lg-2 cool-col-md-6">
            <div class="cool-footer-section">
              <h4 class="cool-footer-title">{{ tString('cool.footer.legal.title') }}</h4>
              <ul class="cool-footer-links">
                <li><a href="#" @click.prevent>{{ tString('cool.footer.legal.userAgreement') }}</a></li>
                <li><a href="#" @click.prevent>{{ tString('cool.footer.legal.privacyPolicy') }}</a></li>
                <li><a href="#" @click.prevent>{{ tString('cool.footer.legal.refundPolicy') }}</a></li>
                <li><a href="#" @click.prevent>{{ tString('cool.footer.legal.disclaimer') }}</a></li>
              </ul>
            </div>
          </div>

          <!-- 联系我们（共用 config.json -> CONTACT 配置） -->
          <div v-if="contactInfo.hasAny" class="cool-col cool-col-lg-2 cool-col-md-6">
            <div class="cool-footer-section">
              <h4 class="cool-footer-title">{{ tString('malio.footer.contact.title') }}</h4>
              <div class="cool-contact-info">
                <div v-if="contactInfo.email" class="cool-contact-item">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <rect x="2" y="4" width="20" height="16" rx="2"/>
                    <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>
                  </svg>
                  <a :href="contactInfo.emailHref">{{ contactInfo.email }}</a>
                </div>
                <div v-if="contactInfo.telegramUrl" class="cool-contact-item">
                  <svg viewBox="0 0 24 24" fill="currentColor">
                    <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/>
                  </svg>
                  <a :href="contactInfo.telegramUrl" target="_blank" rel="noopener noreferrer">{{ contactInfo.telegramDisplay }}</a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 版权信息 -->
    <div class="cool-footer-bottom">
      <div class="cool-container">
        <div class="cool-footer-bottom-content cool-flex cool-items-center cool-justify-between">
          <div class="cool-copyright">
            <p>&copy; {{ currentYear }} {{ logoInfo.text }}. All rights reserved.</p>
          </div>
          <div class="cool-footer-extra">
            <span class="cool-powered-by">
              Powered by
              <span class="cool-brand-text">{{ logoInfo.text }}</span>
            </span>
          </div>
        </div>
      </div>
    </div>

    <!-- 回到顶部按钮 -->
    <button 
      class="cool-go-top"
      :class="{ 'cool-visible': showGoTop }"
      @click="scrollToTop"
      title="回到顶部"
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
        <polyline points="18,15 12,9 6,15"/>
      </svg>
    </button>
  </footer>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { getGlobalConfig, getContactConfig, getLogoConfig, type AppConfig } from '@/utils/configLoader'
// {{ AURA-X: Add - Cool主题多语言支持. Confirmed via zhi___(ID:1737032900). }}
import { useGlobalI18n } from '@/locales'

const { tString } = useGlobalI18n()

// 响应式数据
const showGoTop = ref(false)

// 当前年份
const currentYear = new Date().getFullYear()

// 配置数据
const config = ref<AppConfig | null>(null)
const contactInfo = computed(() => getContactConfig(config.value))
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
        CONTENT: 'V2Board',
        SIZE: 32
      }
    } as AppConfig
  }
}

// 滚动到顶部
const scrollToTop = () => {
  window.scrollTo({
    top: 0,
    behavior: 'smooth'
  })
}

// 滚动到指定区域（避免 Hash 路由被锚点修改为空白路由）
const scrollToSection = (sectionId: string) => {
  const element = document.getElementById(sectionId)
  if (element) {
    const headerHeight = 80
    const offsetTop = element.getBoundingClientRect().top + window.scrollY - headerHeight
    window.scrollTo({
      top: offsetTop,
      behavior: 'smooth'
    })
  }
}

// 监听滚动显示回到顶部按钮
const handleScroll = () => {
  showGoTop.value = window.scrollY > 300
}

// 组件挂载
onMounted(async () => {
  // 加载配置
  await loadConfig()
  // 监听滚动
  window.addEventListener('scroll', handleScroll, { passive: true })
})

// 组件卸载
onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
})
</script>

<style scoped>
.cool-footer {
  background: var(--cool-accent);
  color: white;
  position: relative;
}

/* 主要页脚内容 */
.cool-footer-main {
  padding: 3rem 0 2rem;
}

.cool-footer-content {
  gap: 2rem;
}

/* 页脚区块 */
.cool-footer-section {
  margin-bottom: 2rem;
}

/* Logo */
.cool-footer-logo {
  margin-bottom: 1.5rem;
}

.cool-logo-link {
  font-size: 1.75rem;
  font-weight: 700;
  color: white;
  text-decoration: none;
  transition: color var(--cool-transition-base);
}

.cool-logo-link:hover {
  color: var(--cool-secondary);
}

/* 描述文字 */
.cool-footer-description {
  color: rgba(255, 255, 255, 0.8);
  line-height: 1.6;
  margin-bottom: 1.5rem;
}

/* 社交链接 */
.cool-social-links {
  display: flex;
  gap: 1rem;
}

.cool-social-link {
  width: 40px;
  height: 40px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  text-decoration: none;
  transition: all var(--cool-transition-base);
  backdrop-filter: blur(10px);
}

.cool-social-link:hover {
  background: var(--cool-secondary);
  transform: translateY(-2px);
}

.cool-social-link svg {
  width: 20px;
  height: 20px;
}

/* 页脚标题 */
.cool-footer-title {
  font-size: 1.125rem;
  font-weight: 600;
  margin-bottom: 1rem;
  color: white;
}

/* 页脚链接 */
.cool-footer-links {
  list-style: none;
  padding: 0;
  margin: 0;
}

.cool-footer-links li {
  margin-bottom: 0.75rem;
}

.cool-footer-links a {
  color: rgba(255, 255, 255, 0.8);
  text-decoration: none;
  transition: color var(--cool-transition-base);
}

.cool-footer-links a:hover {
  color: var(--cool-secondary);
}

/* 联系信息 */
.cool-contact-info {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.cool-contact-item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  color: rgba(255, 255, 255, 0.8);
}

.cool-contact-item svg {
  width: 16px;
  height: 16px;
  color: var(--cool-secondary);
  flex-shrink: 0;
}

.cool-contact-item a {
  color: rgba(255, 255, 255, 0.8);
  text-decoration: none;
  transition: color var(--cool-transition-base);
}

.cool-contact-item a:hover {
  color: var(--cool-secondary);
}

/* 页脚底部 */
.cool-footer-bottom {
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  padding: 1.5rem 0;
  background: rgba(0, 0, 0, 0.2);
}

.cool-footer-bottom-content {
  gap: 1rem;
}

.cool-copyright p {
  color: rgba(255, 255, 255, 0.6);
  margin: 0;
}

.cool-powered-by {
  color: rgba(255, 255, 255, 0.6);
  font-size: 0.875rem;
}

.cool-brand-text {
  color: var(--cool-secondary);
  font-weight: 500;
}

/* 回到顶部按钮 */
.cool-go-top {
  position: fixed;
  bottom: 2rem;
  right: 2rem;
  width: 50px;
  height: 50px;
  background: var(--cool-gradient-primary);
  border: none;
  border-radius: 50%;
  color: white;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: var(--cool-shadow-lg);
  transition: all var(--cool-transition-base);
  opacity: 0;
  visibility: hidden;
  transform: translateY(20px);
  z-index: 1000;
}

.cool-go-top.cool-visible {
  opacity: 1;
  visibility: visible;
  transform: translateY(0);
}

.cool-go-top:hover {
  transform: translateY(-4px);
  box-shadow: var(--cool-shadow-xl);
}

.cool-go-top svg {
  width: 24px;
  height: 24px;
}

/* 响应式设计 */
@media (max-width: 991px) {
  .cool-footer-content {
    gap: 1.5rem;
  }
  
  .cool-footer-bottom-content {
    flex-direction: column;
    text-align: center;
  }
}

@media (max-width: 767px) {
  .cool-footer-main {
    padding: 2rem 0 1.5rem;
  }
  
  .cool-footer-section {
    margin-bottom: 1.5rem;
  }
  
  .cool-social-links {
    justify-content: center;
  }
  
  .cool-go-top {
    bottom: 1rem;
    right: 1rem;
    width: 45px;
    height: 45px;
  }
  
  .cool-go-top svg {
    width: 20px;
    height: 20px;
  }
}
</style>
