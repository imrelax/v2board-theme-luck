<!-- Malio主题 - CTA行动区域组件 -->
<template>
  <section class="download-section bg-white">
    <div class="container">
      <div class="row align-items-center">
        <div class="col-md-7">
          <h2>{{ tString('malio.cta.title') }}</h2>
          <p class="lead">
            {{ tString('malio.cta.subtitle') }}
          </p>
        </div>
        <div class="col-md-5 text-right">
          <a @click.prevent="goToRegister" class="btn btn-primary btn-lg cursor-pointer">{{ tString('malio.cta.button') }}</a>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'
import { useGlobalI18n } from '@/i18n'

// {{ AURA-X: Add - 导入多语言支持. Confirmed via zhi___(ID:1737035700). }}
const { tString } = useGlobalI18n()
const router = useRouter()

// {{ AURA-X: Fix - 使用router.push实现路由跳转，避免页面刷新. Confirmed via zhi___(). }}
const goToRegister = () => {
  router.push('/login?tab=register')
}

// CTA组件不需要特殊的逻辑，主要是展示内容
</script>

<style scoped>
.download-section {
  padding: 100px 0;
  background-color: #fff;
}

.download-section h2 {
  font-size: 2.5rem;
  font-weight: 700;
  color: #2c3e50;
  margin-bottom: 1rem;
}

.download-section .lead {
  font-size: 1.125rem;
  color: #6c757d;
  line-height: 1.6;
  margin-bottom: 0;
}

.download-section .btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: auto;
  line-height: 1.4;
  padding: 0.55rem 1.5rem;
  font-size: 12px;
}

.download-section .btn-primary {
  background-color: #6777ef !important;
  border-color: #6777ef !important;
  color: #fff !important;
}

.download-section .btn-primary:hover {
  background-color: #394eea !important;
  border-color: #394eea !important;
  color: #fff !important;
}

.bg-white {
  background-color: #fff !important;
}

/* 响应式设计 */
@media (max-width: 767.98px) {
  .cta-section {
    padding: 60px 0;
  }
  
  .cta-title {
    font-size: 2rem;
  }
  
  .cta-description {
    font-size: 1rem;
  }
  
  .cta-actions {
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

/* 工具类 */
.text-center {
  text-align: center !important;
}

.ml-3 {
  margin-left: 1rem !important;
}
</style>
