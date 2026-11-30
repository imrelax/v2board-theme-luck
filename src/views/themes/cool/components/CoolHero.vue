<!-- Cool主题主横幅组件 -->
<template>
  <div class="main-banner" id="hero">
    <div class="d-table">
      <div class="d-table-cell">
        <div class="container">
          <div class="row h-100 justify-content-center align-items-center">
            <div class="col-lg-5">
              <div class="hero-content">
                <h1>{{ appName }}</h1>
                <p>{{ tString('cool.hero.subtitle') }}</p>
                <router-link to="/login?tab=register" class="btn btn-primary">{{ tString('cool.hero.getStarted') }}</router-link>
              </div>
            </div>
            <div class="col-lg-6 offset-lg-1">
              <div class="banner-image single-banner-image">
                <img src="/theme/cool/main-pic.png" alt="main-pic">
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    
    <!-- 滚动指示器已删除 -->

    <!-- 背景装饰形状 -->
    <div class="shape1"><img src="/theme/cool/shape1.png" alt="shape"></div>
    <div class="shape2 rotateme"><img src="/theme/cool/shape2.svg" alt="shape"></div>
    <div class="shape3"><img src="/theme/cool/shape3.svg" alt="shape"></div>
    <div class="shape4"><img src="/theme/cool/shape4.svg" alt="shape"></div>
    <div class="shape5"><img src="/theme/cool/shape5.png" alt="shape"></div>
    <div class="shape6 rotateme"><img src="/theme/cool/shape4.svg" alt="shape"></div>
    <div class="shape7"><img src="/theme/cool/shape4.svg" alt="shape"></div>
    <div class="shape8 rotateme"><img src="/theme/cool/shape2.svg" alt="shape"></div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, nextTick } from 'vue'
import { useCoolAnimations } from '../composables/useCoolAnimations'
import { getGlobalConfig, getLogoConfig, type AppConfig } from '@/utils/configLoader'
import { useGlobalI18n } from '@/locales'

// {{ AURA-X: Add - Cool主题多语言支持. Confirmed via zhi___(ID:1737032900). }}
const { tString } = useGlobalI18n()

// 组合式函数
const { animateCounter, createParticleBackground } = useCoolAnimations()

// 引用
const particleContainer = ref<HTMLElement>()
const userCountRef = ref<HTMLElement>()
const nodeCountRef = ref<HTMLElement>()
const uptimeRef = ref<HTMLElement>()

// 配置数据
const config = ref<AppConfig | null>(null)
const appName = computed(() => getLogoConfig(config.value).text)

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

// 统计数据
const stats = {
  userCount: 15000,
  nodeCount: 50,
  uptime: 99.9
}

// {{ AURA-X: Fix - 添加下划线前缀标记未使用的函数. Confirmed via zhi___(). }}
// 滚动到特性区域
// {{ AURA-X: Fix - 删除未使用的函数. Confirmed via zhi___(). }}
// 初始化动画
const initAnimations = async () => {
  await nextTick()
  
  // 创建粒子背景
  if (particleContainer.value) {
    createParticleBackground(particleContainer.value, 30)
  }
  
  // 延迟启动计数器动画
  setTimeout(() => {
    if (userCountRef.value) {
      animateCounter(userCountRef.value, 0, stats.userCount, 2000)
    }
    if (nodeCountRef.value) {
      animateCounter(nodeCountRef.value, 0, stats.nodeCount, 1500)
    }
    if (uptimeRef.value) {
      animateCounter(uptimeRef.value, 0, stats.uptime, 1800)
    }
  }, 1000)
}

// 组件挂载
onMounted(async () => {
  // 加载配置
  await loadConfig()
  // 初始化动画
  initAnimations()
})
</script>

<style scoped>
/* 修复缺失的背景图片 - 使用渐变背景 */
.main-banner {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%) !important;
  background-size: cover !important;
  background-position: center center !important;
  background-attachment: fixed !important;
}

/* 修复文字颜色 - 在深色背景上使用白色文字 */
.main-banner .hero-content h1 {
  color: #ffffff !important;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
}

.main-banner .hero-content p {
  color: #f8f9fa !important;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.3);
}
.cool-hero {
  position: relative;
  min-height: 100vh;
  display: flex;
  align-items: center;
  background: var(--cool-gradient-primary);
  overflow: hidden;
  padding-top: 80px; /* 头部高度 */
}

.cool-hero-background {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 1;
}

.cool-particle-container {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
}

/* 背景装饰图形 - 按照原版样式 */
.cool-hero-shapes {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}

.cool-shape1 {
  position: absolute;
  top: 20%;
  z-index: -1;
  left: 30px;
  animation: cool-rotate3d 4s linear infinite;
}

.cool-shape2 {
  position: absolute;
  z-index: -1;
  top: 60%;
  left: 15%;
}

.cool-shape3 {
  position: absolute;
  left: 25%;
  bottom: 15%;
  z-index: -1;
  animation: cool-animationFramesOne 15s infinite linear;
}

.cool-shape4 {
  position: absolute;
  right: 25%;
  bottom: 15%;
  z-index: -1;
  animation: cool-animationFramesOne 20s infinite linear;
}

.cool-shape5 {
  position: absolute;
  right: 5%;
  top: 10%;
  z-index: -1;
  animation: cool-movebounce 5s linear infinite;
}

.cool-shape6 {
  position: absolute;
  z-index: -1;
  top: 40%;
  right: 10%;
}

.cool-shape7 {
  position: absolute;
  left: 25%;
  top: 15%;
  z-index: -1;
  animation: cool-animationFramesOne 20s infinite linear;
}

.cool-shape8 {
  position: absolute;
  z-index: -1;
  top: 15%;
  right: 10%;
}

.cool-rotateme {
  animation: cool-rotateme 20s infinite linear;
}

/* 动画定义 */
@keyframes cool-rotateme {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

@keyframes cool-rotate3d {
  0% { transform: rotateY(0deg); }
  100% { transform: rotateY(360deg); }
}

@keyframes cool-animationFramesOne {
  0% { transform: translate(0px, 0px) rotate(0deg); }
  20% { transform: translate(73px, -1px) rotate(36deg); }
  40% { transform: translate(141px, 72px) rotate(72deg); }
  60% { transform: translate(83px, 122px) rotate(108deg); }
  80% { transform: translate(-40px, 72px) rotate(144deg); }
  100% { transform: translate(0px, 0px) rotate(180deg); }
}

@keyframes cool-movebounce {
  0% { transform: translateY(0px); }
  50% { transform: translateY(20px); }
  100% { transform: translateY(0px); }
}

/* 内容区域 */
.cool-hero-content {
  position: relative;
  z-index: 2;
  min-height: calc(100vh - 160px);
}

.cool-hero-text {
  color: white;
}

.cool-hero-title {
  font-size: 3.5rem;
  font-weight: 700;
  line-height: 1.2;
  margin-bottom: 1.5rem;
  color: white;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.4);
}

.cool-highlight {
  background: linear-gradient(45deg, #fff, #f0f8ff);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.cool-hero-description {
  font-size: 1.25rem;
  line-height: 1.6;
  margin-bottom: 2rem;
  color: white;
  opacity: 0.9;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.3);
}

/* 统计数据 */
.cool-hero-stats {
  display: flex;
  gap: 2rem;
  margin-bottom: 2.5rem;
}

.cool-stat-item {
  text-align: center;
}

.cool-stat-number {
  font-size: 2.5rem;
  font-weight: 700;
  color: white;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
}

.cool-stat-label {
  font-size: 0.875rem;
  opacity: 0.8;
  margin-top: 0.5rem;
}

/* 操作按钮 */
.cool-hero-actions {
  display: flex;
  gap: 1rem;
  align-items: center;
}

.cool-btn-lg {
  padding: 1rem 2rem;
  font-size: 1.125rem;
}

.cool-btn-icon {
  width: 20px;
  height: 20px;
  margin-right: 0.5rem;
}

.cool-mr-4 {
  margin-right: 1.5rem;
}

/* 图片区域 - 按照原版结构 */
.cool-hero-image {
  position: relative;
  text-align: center;
}

.cool-banner-image {
  position: relative;
  text-align: center;
}

.cool-banner-image img {
  max-width: 100%;
  height: auto;
  filter: drop-shadow(0 10px 30px rgba(0, 0, 0, 0.3));
}

/* 滚动指示器样式已删除 */

/* 确保背景形状正确显示 */
.shape1, .shape2, .shape3, .shape4, .shape5, .shape6, .shape7, .shape8 {
  position: absolute;
  z-index: -1;
  pointer-events: none;
}

.shape1 img, .shape2 img, .shape3 img, .shape4 img,
.shape5 img, .shape6 img, .shape7 img, .shape8 img {
  max-width: 100%;
  height: auto;
}

/* SVG样式已删除 */

/* 响应式设计 */
@media (max-width: 991px) {
  .cool-hero {
    text-align: center;
    padding-top: 100px;
  }
  
  .cool-hero-title {
    font-size: 2.5rem;
  }
  
  .cool-hero-description {
    font-size: 1.125rem;
  }
  
  .cool-hero-stats {
    justify-content: center;
    gap: 1.5rem;
  }
  
  .cool-stat-number {
    font-size: 2rem;
  }
  
  .cool-hero-actions {
    justify-content: center;
    flex-wrap: wrap;
  }
  
  .cool-mr-4 {
    margin-right: 0;
    margin-bottom: 1rem;
  }
}

@media (max-width: 767px) {
  .cool-hero-title {
    font-size: 2rem;
  }
  
  .cool-hero-stats {
    gap: 1rem;
  }
  
  .cool-stat-number {
    font-size: 1.5rem;
  }
  
  .cool-btn-lg {
    padding: 0.875rem 1.5rem;
    font-size: 1rem;
  }
  
  .cool-shape1,
  .cool-shape2,
  .cool-shape3,
  .cool-shape4,
  .cool-shape5,
  .cool-shape6,
  .cool-shape7,
  .cool-shape8 {
    display: none;
  }

  /* 移动端图片优化 */
  .cool-banner-image img {
    max-width: 90%;
  }
}
</style>
