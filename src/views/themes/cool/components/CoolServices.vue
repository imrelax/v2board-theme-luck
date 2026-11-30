<!-- Cool主题服务区域组件 -->
<template>
  <section class="services-area ptb-80 bg-f7fafd" id="features">
    <div class="container">
      <div class="row h-100 justify-content-center align-items-center">
        <div class="col-lg-6 col-md-12 services-content">
          <div class="section-title">
            <h2>{{ tString('cool.services.title') }}</h2>
            <div class="bar"></div>
            <p>{{ tString('cool.services.subtitle') }}</p>
          </div>

          <div class="row">
            <div class="col-lg-6 col-md-6 col-sm-6">
              <div class="box">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="feather feather-database">
                  <ellipse cx="12" cy="5" rx="9" ry="3"></ellipse>
                  <path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"></path>
                  <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"></path>
                </svg>
                {{ tString('cool.services.highSpeed') }}
              </div>
            </div>
            <div class="col-lg-6 col-md-6 col-sm-6">
              <div class="box">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="feather feather-globe">
                  <circle cx="12" cy="12" r="10"></circle>
                  <line x1="2" y1="12" x2="22" y2="12"></line>
                  <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path>
                </svg>
                {{ tString('cool.services.portableSetup') }}
              </div>
            </div>
            <div class="col-lg-6 col-md-6 col-sm-6">
              <div class="box">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="feather feather-file">
                  <path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"></path>
                  <polyline points="13 2 13 9 20 9"></polyline>
                </svg>
                {{ tString('cool.services.costSaving') }}
              </div>
            </div>

            <div class="col-lg-6 col-md-6 col-sm-6">
              <div class="box">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="feather feather-trending-up">
                  <polyline points="23 6 13.5 15.5 8.5 10.5 1 18"></polyline>
                  <polyline points="17 6 23 6 23 12"></polyline>
                </svg>
                {{ tString('cool.services.globalConnect') }}
              </div>
            </div>
            <div class="col-lg-6 col-md-6 col-sm-6">
              <div class="box">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="feather feather-server">
                  <rect x="2" y="2" width="20" height="8" rx="2" ry="2"></rect>
                  <rect x="2" y="14" width="20" height="8" rx="2" ry="2"></rect>
                  <line x1="6" y1="6" x2="6" y2="6"></line>
                  <line x1="6" y1="18" x2="6" y2="18"></line>
                </svg>
                {{ tString('cool.services.carrierFriendly') }}
              </div>
            </div>
            <div class="col-lg-6 col-md-6 col-sm-6">
              <div class="box">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="feather feather-monitor">
                  <rect x="2" y="3" width="20" height="14" rx="2" ry="2"></rect>
                  <line x1="8" y1="21" x2="16" y2="21"></line>
                  <line x1="12" y1="17" x2="12" y2="21"></line>
                </svg>
                {{ tString('cool.services.multiAppCompatible') }}
              </div>
            </div>
          </div>
        </div>
        <div class="col-lg-6 col-md-12 services-right-image">
          <img src="/theme/cool/book-self.png" class="wow fadeInDown" data-wow-delay="0.6s" alt="book-self">
          <img src="/theme/cool/box.png" class="wow fadeInUp" data-wow-delay="0.6s" alt="box">
          <img src="/theme/cool/chair.png" class="wow fadeInLeft" data-wow-delay="0.6s" alt="chair">
          <img src="/theme/cool/cloud.png" class="wow zoomIn" data-wow-delay="0.6s" alt="cloud">
          <img src="/theme/cool/cup.png" class="wow bounceIn" data-wow-delay="0.6s" alt="cup">
          <img src="/theme/cool/flower-top.png" class="wow fadeInDown" data-wow-delay="0.6s" alt="flower">
          <img src="/theme/cool/head-phone.png" class="wow zoomIn" data-wow-delay="0.6s" alt="head-phone">
          <img src="/theme/cool/monitor.png" class="wow fadeInUp" data-wow-delay="0.6s" alt="monitor">
          <img src="/theme/cool/mug.png" class="wow rotateIn" data-wow-delay="0.6s" alt="mug">
          <img src="/theme/cool/tissue.png" class="wow zoomIn" data-wow-delay="0.6s" alt="tissue">
          <img src="/theme/cool/water-bottle.png" class="wow zoomIn" data-wow-delay="0.6s" alt="water-bottle">
          <img src="/theme/cool/wifi.png" class="wow fadeInLeft" data-wow-delay="0.6s" alt="wifi">
          <img src="/theme/cool/cercle-shape.png" class="bg-image rotateme" alt="shape">
          <img src="/theme/cool/main-pic.png" class="wow fadeInUp animated" data-wow-delay="0.6s" alt="main-pic">
        </div>
      </div>
    </div>

  </section>
</template>

<script setup lang="ts">
// {{ AURA-X: Add - Cool主题多语言支持. Confirmed via zhi___(ID:1737032900). }}
import { useGlobalI18n } from '@/locales'

const { tString } = useGlobalI18n()
</script>

<style scoped>
/* 服务区域样式完全由原项目CSS提供 */
/* 确保旋转动画正确 */
.rotateme {
  animation: rotateme 20s infinite linear;
}

@keyframes rotateme {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}
</style>
