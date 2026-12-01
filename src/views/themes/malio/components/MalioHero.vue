<!-- Malio主题 - Hero主区域组件 -->
<template>
  <div class="hero-wrapper" id="top">
    <div class="hero">
      <div class="container">
        <div class="text text-center text-lg-left">
          <!-- New标签链接（已登录进用户首页，未登录进登录页） -->
          <a @click.prevent="handleLoginButton" class="headline cursor-pointer">
            <div class="badge badge-danger">{{ tString('malio.hero.newBadge') }}</div>
            {{ tString('malio.hero.newText') }} &nbsp; <i class="fas fa-chevron-right"></i>
          </a>

          <!-- 主标题 -->
          <h1>{{ tString('malio.hero.title') }}</h1>

          <!-- 描述文字 -->
          <p class="lead">
            {{ tString('malio.hero.description') }}
          </p>

          <!-- 行动按钮 -->
          <div class="cta">
            <a @click.prevent="goToRegister" class="btn btn-lg btn-warning btn-icon icon-right cursor-pointer">
              {{ tString('malio.hero.startButton') }} <i class="fas fa-chevron-right"></i>
            </a>
          </div>

          <!-- 移动端文字链接 -->
          <div class="mt-3 text-job d-lg-none">
            <a @click.prevent="handleLoginButton" class="cursor-pointer" style="color:rgba(255,255,255,.6);">
              {{ isUserLoggedIn ? tString('malio.hero.userCenterLink') : tString('malio.hero.loginLink') }}
            </a>
          </div>
        </div>

        <!-- 右侧插图 -->
        <div class="image d-none d-lg-block">
          <img src="../assets/images/ill.svg" alt="网络加速服务">
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useGlobalI18n } from '@/i18n'

// {{ AURA-X: Add - 导入多语言支持. Confirmed via zhi___(ID:1737034900). }}
const { tString } = useGlobalI18n()
const router = useRouter()

// 状态管理
const authStore = useAuthStore()

// 计算属性
const isUserLoggedIn = computed(() => authStore.isAuthenticated)

// {{ AURA-X: Fix - 使用router.push实现路由跳转，避免页面刷新. Confirmed via zhi___(). }}
// 路由跳转函数
const handleLoginButton = () => {
  if (authStore.isAuthenticated) {
    router.push('/dashboard')
  } else {
    router.push('/login')
  }
}

const goToRegister = () => {
  router.push('/login?tab=register')
}
</script>

<style>
.hero-wrapper {
  display: inline-block;
  width: 100%;
  height: 580px;
  position: relative;
  background-image: linear-gradient(to bottom, #697ded, #5e30c1);
}

.hero {
  width: 100%;
  position: relative;
  color: #fff;
  padding: 120px 0;
  height: 100%;
  display: flex;
  align-items: center;
}

/* 倾斜效果的伪元素 */
.hero::after {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: inherit;
  transform: skewY(-5deg);
  z-index: -1;
}

.hero .container {
  display: flex;
  align-items: center;
  min-height: 650px;
}

.hero .image,
.hero .text {
  color: #fff;
  flex-grow: 0;
  width: calc(100% / 2);
}

.hero .image {
  padding-left: 40px;
}

.hero .image img {
  width: 100%;
}

.hero .text {
  padding: 160px 80px 100px 0;
}

.hero .headline {
  display: inline-block;
  background-color: rgba(255,255,255, .1);
  color: #FFF;
  border-radius: 30px;
  padding: 5px 25px 5px 5px;
  font-size: 12px;
  margin-bottom: 40px;
  font-weight: 600;
  letter-spacing: .2px;
  text-decoration: none;
  transition: background-color 0.3s ease;
}

.hero .headline:hover {
  text-decoration: none;
  background-color: rgba(255,255,255, .2);
}

.hero .headline i {
  font-size: 9px !important;
}

.hero .headline .badge {
  padding: 4px 7px;
  margin-right: 5px;
  font-size: 10px;
}

.hero .text h1 {
  font-weight: 700;
  line-height: 54px;
}

.hero .text h1 span {
  font-weight: 500;
}

.hero .text p.lead {
  color: rgba(255,255,255,.8);
  font-weight: 500;
  line-height: 32px;
  margin-top: 15px;
  font-size: 18px;
}

.hero .cta {
  margin-top: 40px;
}

.malio-theme .hero .btn,
.hero .btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  height: auto;
  font-size: 16px;
  line-height: 1.25;
  border-radius: 30px;
  padding: 12px 30px;
  box-shadow: 0 0 30px rgba(252,189,37, .4);
  text-decoration: none;
}

.malio-theme .hero .btn i,
.hero .btn i {
  display: inline-flex;
  align-items: center;
  line-height: 1;
  margin-left: 0 !important;
}

.hero .btn-warning {
  background-color: #ffa426;
  border-color: #ffa426;
  color: #fff;
}

.hero .btn-warning:hover {
  background-color: #ff8f00;
  border-color: #ff8f00;
  color: #fff;
}

.hero .text-job {
  color: rgba(255,255,255,.6);
}

.text-job a {
  color: rgba(255,255,255,.6);
  text-decoration: none;
}

.text-job a:hover {
  color: #fff;
}

.hero .image img {
  max-width: 100%;
  height: auto;
  filter: drop-shadow(0 20px 40px rgba(0,0,0,0.1));
}

/* 响应式设计 */
@media (max-width: 991.98px) {
  .hero-title {
    font-size: 2.5rem;
  }
  
  .hero-description {
    font-size: 1rem;
  }
  
  .hero-actions {
    justify-content: center;
  }
  
  .btn-lg {
    padding: 0.75rem 2rem;
  }
}

@media (max-width: 767.98px) {
  .hero-wrapper {
    height: auto;
    min-height: 100vh;
  }

  .hero {
    padding: 100px 0 60px;
  }

  .hero .container {
    flex-direction: column;
    text-align: center;
    min-height: auto;
  }

  .hero .text {
    width: 100%;
    padding: 0 15px;
  }

  .hero .image {
    width: 100%;
    padding: 0;
    margin-top: 2rem;
  }
  
  .hero-title {
    font-size: 2rem;
    text-align: center;
  }
  
  .hero-description {
    text-align: center;
  }
  
  .hero-badge {
    justify-content: center;
  }
  
  .hero-actions {
    flex-direction: column;
    align-items: stretch;
  }
  
  .btn {
    width: 100%;
    margin: 0.5rem 0;
  }
  
  .ml-3 {
    margin-left: 0 !important;
  }
}

@media (max-width: 575.98px) {
  .hero-title {
    font-size: 1.75rem;
  }
  
  .hero-skew::after {
    height: 50px;
  }
}

/* 工具类 */
.row {
  display: flex;
  flex-wrap: wrap;
  margin-right: -15px;
  margin-left: -15px;
}

.col-lg-6 {
  position: relative;
  width: 100%;
  padding-right: 15px;
  padding-left: 15px;
}

@media (min-width: 992px) {
  .col-lg-6 {
    flex: 0 0 50%;
    max-width: 50%;
  }
}

.align-items-center {
  align-items: center !important;
}

.text-primary {
  color: #6777ef !important;
}

.img-fluid {
  max-width: 100%;
  height: auto;
}

.d-lg-none {
  display: none !important;
}

@media (max-width: 991.98px) {
  .d-lg-none {
    display: block !important;
  }
}

.ml-3 {
  margin-left: 1rem !important;
}
</style>
