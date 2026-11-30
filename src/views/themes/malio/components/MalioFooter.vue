<!-- Malio主题 - 页脚组件 -->
<template>
  <footer class="footer-section">
    <div class="footer-skew">
      <div class="container">
        <div class="row">
          <!-- 品牌信息 -->
          <div class="col-lg-4 col-md-6">
            <div class="footer-widget">
              <div class="footer-brand">
                <div class="footer-logo-icon">{{ appNameFirstLetter }}</div>
                <h5 class="brand-name">{{ appName }}</h5>
              </div>
              <p class="footer-description">
                {{ tString('malio.footer.description') }}
              </p>
            </div>
          </div>
          
          <!-- 快速链接 -->
          <div class="col-lg-2 col-md-6">
            <div class="footer-widget">
              <h6 class="widget-title">{{ tString('malio.footer.quickLinks.title') }}</h6>
              <ul class="footer-links">
                <li><a href="#hero" @click.prevent="scrollToSection('hero')">{{ tString('malio.footer.quickLinks.home') }}</a></li>
                <li><a href="#features" @click.prevent="scrollToSection('features')">{{ tString('malio.footer.quickLinks.features') }}</a></li>
                <li><a href="#pricing" @click.prevent="scrollToSection('pricing')">{{ tString('malio.footer.quickLinks.pricing') }}</a></li>
                <li><a href="#support" @click.prevent="scrollToSection('support')">{{ tString('malio.footer.quickLinks.support') }}</a></li>
              </ul>
            </div>
          </div>
          
          <!-- 服务 -->
          <div class="col-lg-3 col-md-6">
            <div class="footer-widget">
              <h6 class="widget-title">{{ tString('malio.footer.services.title') }}</h6>
              <ul class="footer-links">
                <li><a href="#/plans" @click.prevent="navigateToService('/plans')">{{ tString('malio.footer.services.plans') }}</a></li>
                <li><a href="#/dashboard" @click.prevent="navigateToService('/dashboard')">{{ tString('malio.footer.services.dashboard') }}</a></li>
                <li><a href="#/servers" @click.prevent="navigateToService('/servers')">{{ tString('malio.footer.services.servers') }}</a></li>
                <li><a href="#/orders" @click.prevent="navigateToService('/orders')">{{ tString('malio.footer.services.orders') }}</a></li>
              </ul>
            </div>
          </div>
          
          <!-- 联系方式 -->
          <div v-if="contactInfo.hasAny" class="col-lg-3 col-md-6">
            <div class="footer-widget">
              <h6 class="widget-title">{{ tString('malio.footer.contact.title') }}</h6>
              <ul class="footer-contacts">
                <li v-if="contactInfo.email">
                  <i class="fas fa-envelope"></i>
                  <a :href="contactInfo.emailHref" class="footer-contact-link">{{ contactInfo.email }}</a>
                </li>
                <li v-if="contactInfo.telegramUrl">
                  <i class="fab fa-telegram"></i>
                  <a
                    :href="contactInfo.telegramUrl"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="footer-contact-link"
                  >{{ contactInfo.telegramDisplay }}</a>
                </li>
              </ul>
            </div>
          </div>
        </div>
        
        <!-- 版权信息 -->
        <div class="row">
          <div class="col-12">
            <div class="footer-bottom">
              <div class="copyright">
                <p>&copy; {{ currentYear }} {{ appName }}. {{ tString('malio.footer.copyright') }}</p>
              </div>
              <div v-if="contactInfo.hasAny" class="footer-social">
                <a
                  v-if="contactInfo.emailHref"
                  :href="contactInfo.emailHref"
                  class="social-link"
                  :title="contactInfo.email"
                >
                  <i class="fas fa-envelope"></i>
                </a>
                <a
                  v-if="contactInfo.telegramUrl"
                  :href="contactInfo.telegramUrl"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="social-link"
                  :title="contactInfo.telegramDisplay"
                >
                  <i class="fab fa-telegram"></i>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </footer>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { getGlobalConfig, getContactConfig, getLogoConfig, type AppConfig } from '@/utils/configLoader'
import { useAuthStore } from '@/stores/auth'
import { useGlobalI18n } from '@/locales'

// {{ AURA-X: Add - 导入多语言支持. Confirmed via zhi___(ID:1737035900). }}
const { tString } = useGlobalI18n()
const router = useRouter()
const authStore = useAuthStore()

// 配置信息
const config = ref<AppConfig | null>(null)
const contactInfo = computed(() => getContactConfig(config.value))

// 计算属性
const appName = computed(() => getLogoConfig(config.value).text)
const appNameFirstLetter = computed(() => {
  const name = appName.value
  return name ? name.charAt(0).toUpperCase() : 'V'
})
const currentYear = computed(() => new Date().getFullYear())

// 服务入口跳转：已登录直达对应页面，未登录跳转登录页并携带重定向
const navigateToService = (path: string) => {
  if (authStore.isAuthenticated) {
    router.push(path)
  } else {
    router.push({ path: '/login', query: { redirect: path } })
  }
}

// 页内平滑滚动（兼容 Hash 路由）
const scrollToSection = (sectionId: 'hero' | 'features' | 'pricing' | 'support') => {
  if (sectionId === 'hero') {
    window.scrollTo({ top: 0, behavior: 'smooth' })
    return
  }
  const target = document.getElementById(sectionId)
  if (target) {
    const top = target.getBoundingClientRect().top + window.scrollY - 76
    window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' })
  }
}

// {{ AURA-X: Modify - 使用全局配置管理器，避免重复请求. Confirmed via zhi___(ID:1737569600). }}
// 加载配置
const loadConfig = async () => {
  try {
    config.value = await getGlobalConfig()
  } catch (error) {
    // console.error('Failed to load config:', error)
  }
}

onMounted(async () => {
  await loadConfig()
})
</script>

<style scoped>
.footer-section {
  position: relative;
  background-image: linear-gradient(to right, #697ded, #5e30c1);
  color: #fff;
  overflow: hidden;
}

.footer-skew {
  position: relative;
  padding: 120px 0 80px;
  transform: skewY(-4deg);
  transform-origin: top left;
}

.footer-skew > .container {
  transform: skewY(4deg);
}

.footer-widget {
  margin-bottom: 2rem;
}

.footer-brand {
  display: flex;
  align-items: center;
  margin-bottom: 1.5rem;
}

.footer-logo-icon {
  width: 40px;
  height: 40px;
  background-color: #fff;
  color: #6777ef;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.25rem;
  font-weight: 700;
  margin-right: 1rem;
}

.brand-name {
  font-size: 1.25rem;
  font-weight: 700;
  margin: 0;
}

.footer-description {
  color: rgba(255,255,255,0.8);
  line-height: 1.6;
  margin: 0;
}

.widget-title {
  font-size: 1.125rem;
  font-weight: 600;
  margin-bottom: 1.5rem;
  color: #fff;
}

.footer-links {
  list-style: none;
  padding: 0;
  margin: 0;
}

.footer-links li {
  margin-bottom: 0.75rem;
}

.footer-links a {
  color: rgba(255,255,255,0.8);
  text-decoration: none;
  transition: color 0.3s ease;
}

.footer-links a:hover {
  color: #fff;
}

.footer-contacts {
  list-style: none;
  padding: 0;
  margin: 0;
}

.footer-contacts li {
  display: flex;
  align-items: center;
  margin-bottom: 1rem;
  color: rgba(255,255,255,0.8);
}

.footer-contacts i {
  width: 20px;
  margin-right: 0.75rem;
  color: #fff;
}

.footer-contact-link {
  color: rgba(255,255,255,0.85);
  text-decoration: none;
  transition: color 0.25s ease;
}

.footer-contact-link:hover {
  color: #fff;
  text-decoration: underline;
}

.footer-bottom {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 2rem;
  border-top: 1px solid rgba(255,255,255,0.1);
  margin-top: 2rem;
}

.copyright p {
  color: rgba(255,255,255,0.8);
  margin: 0;
}

.footer-social {
  display: flex;
  gap: 1rem;
}

.social-link {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  background: rgba(255,255,255,0.1);
  border-radius: 50%;
  color: #fff;
  text-decoration: none;
  transition: background-color 0.3s ease;
}

.social-link:hover {
  background: rgba(255,255,255,0.2);
  color: #fff;
}

/* 响应式设计 */
@media (max-width: 991.98px) {
  .footer-skew {
    padding: 60px 0 30px;
  }
}

@media (max-width: 767.98px) {
  .footer-skew {
    padding: 40px 0 20px;
    transform: none;
  }
  
  .footer-skew > .container {
    transform: none;
  }
  
  .footer-brand {
    justify-content: center;
    text-align: center;
  }
  
  .footer-description {
    text-align: center;
  }
  
  .widget-title {
    text-align: center;
  }
  
  .footer-links,
  .footer-contacts {
    text-align: center;
  }
  
  .footer-bottom {
    flex-direction: column;
    gap: 1rem;
    text-align: center;
  }
}

/* 工具类 */
.row {
  display: flex;
  flex-wrap: wrap;
  margin-right: -15px;
  margin-left: -15px;
}

.col-12,
.col-lg-2,
.col-lg-3,
.col-lg-4,
.col-md-6 {
  position: relative;
  width: 100%;
  padding-right: 15px;
  padding-left: 15px;
}

.col-12 {
  flex: 0 0 100%;
  max-width: 100%;
}

@media (min-width: 768px) {
  .col-md-6 {
    flex: 0 0 50%;
    max-width: 50%;
  }
}

@media (min-width: 992px) {
  .col-lg-2 {
    flex: 0 0 16.666667%;
    max-width: 16.666667%;
  }
  
  .col-lg-3 {
    flex: 0 0 25%;
    max-width: 25%;
  }
  
  .col-lg-4 {
    flex: 0 0 33.333333%;
    max-width: 33.333333%;
  }
}
</style>
