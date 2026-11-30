<!-- Malio主题 - 产品展示区域组件 -->
<template>
  <section class="sections-area">
    <!-- 数据中心展示 -->
    <section id="design" class="section-design">
      <div class="container">
        <div class="row">
          <div class="col-lg-5 col-md-6 text-center">
            <img src="../assets/images/data_center.svg" alt="数据中心" class="img-fluid mobile-img">
          </div>
          <div class="col-lg-7 pl-lg-5 col-md-12">
            <div class="badge badge-primary mb-3">{{ tString('malio.sections.dataCenter.badge') }}</div>
            <h2>{{ tString('malio.sections.dataCenter.title') }}</h2>
            <p class="lead">{{ tString('malio.sections.dataCenter.description') }}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- 流媒体解锁 -->
    <section id="components" class="section-design section-design-right">
      <div class="container">
        <div class="row">
          <div class="col-lg-7 pr-lg-5 pr-0 col-md-12">
            <div class="badge badge-primary mb-3">{{ tString('malio.sections.streaming.badge') }}</div>
            <h2>{{ tString('malio.sections.streaming.title') }}</h2>
            <p class="lead">{{ tString('malio.sections.streaming.description') }}</p>
            <!-- 移动端流媒体卡片式显示 -->
            <div class="streaming-cards-mobile d-lg-none mt-4">
              <div class="streaming-card">
                <img src="../assets/images/netflix.png" alt="Netflix" class="streaming-card-logo">
                <div class="streaming-card-info">
                  <h6>Netflix</h6>
                  <p>全球最大的流媒体平台</p>
                </div>
              </div>
              <div class="streaming-card">
                <img src="../assets/images/spotify.png" alt="Spotify" class="streaming-card-logo">
                <div class="streaming-card-info">
                  <h6>Spotify</h6>
                  <p>全球领先的音乐流媒体</p>
                </div>
              </div>
              <div class="streaming-card">
                <img src="../assets/images/hbo.png" alt="HBO" class="streaming-card-logo">
                <div class="streaming-card-info">
                  <h6>HBO Max</h6>
                  <p>高品质影视内容平台</p>
                </div>
              </div>
            </div>
          </div>
          <div class="col-lg-5 d-none d-lg-block">
            <div class="abs-images">
              <img src="../assets/images/netflix.png" alt="Netflix" class="img-fluid rounded dark-shadow">
              <img src="../assets/images/spotify.png" alt="Spotify" class="img-fluid rounded dark-shadow">
              <img src="../assets/images/hbo.png" alt="HBO" class="img-fluid rounded dark-shadow">
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 智能路由 -->
    <section id="support-us" class="support-us section-design">
      <div class="container">
        <div class="row">
          <div class="col-lg-8 col-md-6 text-center">
            <img src="../assets/images/network_2.svg" alt="智能路由" class="img-fluid mobile-img" style="max-width:20rem">
          </div>
          <div class="col-lg-4 col-md-12">
            <h2>{{ tString('malio.sections.smartRouting.title') }}</h2>
            <p class="lead">{{ tString('malio.sections.smartRouting.description') }}</p>
            <ul class="list-icons">
              <li>
                <span class="card-icon bg-primary text-white">
                  <i class="fas fa-route"></i>
                </span>
                <span>{{ tString('malio.sections.smartRouting.features.monitoring') }}</span>
              </li>
              <li>
                <span class="card-icon bg-primary text-white">
                  <i class="fas fa-network-wired"></i>
                </span>
                <span>{{ tString('malio.sections.smartRouting.features.pathSelection') }}</span>
              </li>
              <li>
                <span class="card-icon bg-primary text-white">
                  <i class="fas fa-sync-alt"></i>
                </span>
                <span>{{ tString('malio.sections.smartRouting.features.failover') }}</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  </section>
</template>

<script setup lang="ts">
import { useGlobalI18n } from '@/locales'

// {{ AURA-X: Add - 导入多语言支持. Confirmed via zhi___(ID:1737036000). }}
const { tString } = useGlobalI18n()

// 产品展示组件不需要特殊的逻辑，主要是展示内容
</script>

<style scoped>
.sections-area {
  padding: 0;
}

.section-item {
  padding: 100px 0;
}

.section-content {
  padding: 2rem 0;
}

.section-title {
  font-size: 2.25rem;
  font-weight: 700;
  color: #2c3e50;
  margin-bottom: 1.5rem;
}

.section-description {
  font-size: 1.125rem;
  color: #6c757d;
  line-height: 1.6;
  margin-bottom: 2rem;
}

.feature-list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.feature-list li {
  display: flex;
  align-items: center;
  margin-bottom: 1rem;
  font-weight: 500;
  color: #2c3e50;
}

.feature-list i {
  margin-right: 0.75rem;
  width: 20px;
}

.section-image {
  text-align: center;
  padding: 2rem 0;
}

.section-image img {
  max-width: 100%;
  height: auto;
  filter: drop-shadow(0 10px 30px rgba(0,0,0,0.1));
}

.streaming-logos {
  display: flex;
  align-items: center;
  gap: 2rem;
  margin-top: 2rem;
}

.streaming-logo {
  height: 40px;
  width: auto;
  opacity: 0.8;
  transition: opacity 0.3s ease;
}

.streaming-logo:hover {
  opacity: 1;
}

.bg-grey {
  background-color: #f8f9fa;
}

/* 响应式设计 */
@media (max-width: 991.98px) {
  .section-item {
    padding: 80px 0;
  }
  
  .section-title {
    font-size: 2rem;
  }
  
  .section-description {
    font-size: 1rem;
  }
}

@media (max-width: 767.98px) {
  .section-item {
    padding: 60px 0;
  }
  
  .section-title {
    font-size: 1.75rem;
    text-align: center;
  }
  
  .section-description {
    text-align: center;
  }
  
  .streaming-logos {
    justify-content: center;
    flex-wrap: wrap;
    gap: 1rem;
  }
  
  .streaming-logo {
    height: 30px;
  }
}

/* 工具类 */
.text-primary {
  color: #6777ef !important;
}

.order-lg-1 {
  order: 1;
}

.order-lg-2 {
  order: 2;
}

@media (min-width: 992px) {
  .order-lg-1 {
    order: 1 !important;
  }
  
  .order-lg-2 {
    order: 2 !important;
  }
}

/* 流媒体解锁区域样式 */
.section-design-right {
  padding: 80px 0;
  overflow: hidden;
  margin-top: 20px;
  margin-bottom: 20px;
  position: relative;
}

.section-design-right:after {
  content: ' ';
  background-image: linear-gradient(to bottom, #697ded, #5e30c1);
  position: absolute;
  right: 0;
  left: initial;
  top: 100px;
  bottom: 50px;
  border-radius: 50% 20% 30% 50%;
  width: 36%;
  z-index: -1;
}

.abs-images {
  position: relative;
  height: 400px; /* 增加高度以容纳放大的图片 */
  padding-top: 160px; /* 增加顶部空间以容纳放大的图片 */
}

.abs-images img {
  position: absolute;
  transform: scale(1.3); /* 增大30% */
}

.abs-images img:first-child {
  top: 140px;
  right: 40px;
  z-index: 2;
}

.abs-images img:nth-child(3) {
  z-index: 1;
  top: 40px;
  right: -80px;
}

.abs-images img:nth-child(2) {
  z-index: 1;
  top: -120px;
}

.dark-shadow {
  box-shadow: 0 4px 8px rgba(0,0,0,0.1);
}

/* 智能路由区域样式 */
.support-us {
  margin-bottom: 40px;
  padding: 80px 0 40px;
  position: relative;
}

.support-us .container {
  position: relative;
}

.support-us .container:after {
  content: ' ';
  background-image: linear-gradient(to bottom, #697ded, #5e30c1);
  position: absolute;
  left: 50px;
  right: initial;
  top: 50px;
  bottom: 50px;
  border-radius: 50% 50% 30% 30%;
  width: 50%;
  z-index: -1;
}

.list-icons {
  padding: 0;
  margin: 0;
  margin-top: 30px;
}

.list-icons li {
  display: flex;
  margin-bottom: 25px;
  align-items: center;
}

.list-icons li .card-icon {
  height: 50px;
  width: 50px;
  line-height: 52px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 15px;
}

.list-icons li span:last-child {
  line-height: 24px;
  font-weight: 500;
}

.list-icons li .card-icon.bg-primary {
  background-color: #6777ef;
}

.list-icons li .card-icon.text-white {
  color: #fff;
}

/* 数据中心区域样式 */
.section-design {
  position: relative;
  padding: 80px 0;
}

.section-design:after {
  content: ' ';
  background-image: linear-gradient(to bottom, #697ded, #5e30c1);
  position: absolute;
  right: 20px;
  top: 0;
  bottom: 0;
  left: 40px;
  border-radius: 20% 50% 50% 30%;
  transform: skewY(20deg) skewX(-22deg);
  width: 36%;
  z-index: -1;
}

/* 移动端图片样式 */
.mobile-img {
  max-width: 250px;
  margin: 2rem auto;
}

/* 移动端流媒体卡片式布局 */
.streaming-cards-mobile {
  margin: 2rem 0;
}

.streaming-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  background: #fff;
  border-radius: 16px;
  padding: 1.5rem;
  margin-bottom: 1.5rem;
  box-shadow: 0 4px 12px rgba(0,0,0,0.1);
  transition: all 0.3s ease;
}

.streaming-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 16px rgba(0,0,0,0.15);
}

.streaming-card-logo {
  width: 150px;
  height: 100px;
  object-fit: contain;
  border-radius: 12px;
  margin-bottom: 1rem;
  flex-shrink: 0;
}

.streaming-card-info {
  flex: 1;
}

.streaming-card-info h6 {
  margin: 0 0 0.5rem 0;
  font-size: 1.25rem;
  font-weight: 700;
  color: #2c3e50;
}

.streaming-card-info p {
  margin: 0;
  font-size: 1rem;
  color: #6c757d;
  line-height: 1.5;
}

/* 响应式 */
@media (max-width: 768px) {
  .support-us .container:after,
  .section-design:after {
    display: none;
  }

  .section-design {
    padding: 60px 0;
  }

  .section-design-right {
    padding: 60px 0;
    margin-top: 10px;
    margin-bottom: 10px;
  }

  .support-us {
    padding: 60px 0 30px;
    margin-bottom: 20px;
  }

  .mobile-img {
    max-width: 200px;
  }

  .streaming-card {
    padding: 1.5rem 1rem;
  }

  .streaming-card-logo {
    width: 200px;
    height: 120px;
    margin-bottom: 1rem;
  }

  .streaming-card-info h6 {
    font-size: 1.125rem;
    margin-bottom: 0.5rem;
  }

  .streaming-card-info p {
    font-size: 0.9rem;
  }
}
</style>
