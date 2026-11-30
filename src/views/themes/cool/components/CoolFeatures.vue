<!-- Cool主题Boxes区域组件 - 完全使用原项目结构 -->
<template>
  <section class="boxes-area">
    <div class="container">
        <div class="row">
          <div class="col-lg-3 col-md-6 col-sm-6">
            <div class="single-box">
              <div class="icon">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="feather feather-server">
                  <rect x="2" y="2" width="20" height="8" rx="2" ry="2"></rect>
                  <rect x="2" y="14" width="20" height="8" rx="2" ry="2"></rect>
                  <line x1="6" y1="6" x2="6" y2="6"></line>
                  <line x1="6" y1="18" x2="6" y2="18"></line>
                </svg>
              </div>
              <h3>{{ tString('cool.features.service.title') }}</h3>
              <p>{{ tString('cool.features.service.description') }}</p>
            </div>
          </div>
          <div class="col-lg-3 col-md-6 col-sm-6">
            <div class="single-box bg-f78acb">
              <div class="icon">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="feather feather-code">
                  <polyline points="16 18 22 12 16 6"></polyline>
                  <polyline points="8 6 2 12 8 18"></polyline>
                </svg>
              </div>
              <h3>{{ tString('cool.features.portable.title') }}</h3>
              <p>{{ tString('cool.features.portable.description') }}</p>
            </div>
          </div>
          <div class="col-lg-3 col-md-6 col-sm-6">
            <div class="single-box bg-eb6b3d">
              <div class="icon">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="feather feather-git-branch">
                  <line x1="6" y1="3" x2="6" y2="15"></line>
                  <circle cx="18" cy="6" r="3"></circle>
                  <circle cx="6" cy="18" r="3"></circle>
                  <path d="M18 9a9 9 0 0 1-9 9"></path>
                </svg>
              </div>
              <h3>{{ tString('cool.features.tutorial.title') }}</h3>
              <p>{{ tString('cool.features.tutorial.description') }}</p>
            </div>
          </div>
          <div class="col-lg-3 col-md-6 col-sm-6">
            <div class="single-box bg-c679e3">
              <div class="icon">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="feather feather-users">
                  <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                  <circle cx="9" cy="7" r="4"></circle>
                  <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
                  <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
                </svg>
              </div>
              <h3>{{ tString('cool.features.stable.title') }}</h3>
              <p>{{ tString('cool.features.stable.description') }}</p>
            </div>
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

<style>
/*
  强制应用原项目图标样式，确保图标在正确颜色的圆球内
*/
.single-box .icon {
  display: inline-block !important;
  text-align: center !important;
  width: 55px !important;
  height: 55px !important;
  line-height: 55px !important;
  background: #cdf1d8 !important;      /* 默认绿色 */
  border-radius: 50% !important;
  color: #44ce6f !important;
  transition: 0.5s !important;
}

/* 不同卡片的不同颜色 */
.single-box.bg-f78acb .icon {
  color: #f78acb !important;
  background: rgba(247, 138, 203, 0.3) !important;  /* 粉色 */
}

.single-box.bg-c679e3 .icon {
  color: rgb(127, 116, 241) !important;
  background: #edc3fc !important;                   /* 紫色 */
}

.single-box.bg-eb6b3d .icon {
  color: #eb6b3d !important;
  background: rgba(235, 107, 61, 0.3) !important;  /* 橙色 */
}

.single-box .icon svg {
  width: 24px !important;
  height: 24px !important;
  vertical-align: middle !important;
  display: inline-block !important;
  position: relative !important;
  top: 0 !important;
  left: 0 !important;
  margin: 0 !important;
  padding: 0 !important;
}
</style>