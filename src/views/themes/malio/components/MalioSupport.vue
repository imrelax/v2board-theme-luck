<!-- Malio主题 - 联系支持组件 -->
<template>
  <section id="support" class="support-section">
    <div class="container">
      <!-- 标题区域 -->
      <div class="row">
        <div class="col-12">
          <div class="section-header text-center">
            <h2 class="section-title">{{ tString('malio.support.title') }}</h2>
            <p class="section-subtitle">
              {{ tString('malio.support.subtitle') }}
            </p>
          </div>
        </div>
      </div>
      
      <!-- 支持卡片 -->
      <div class="row">
        <div class="col-lg-6">
          <div class="support-card">
            <div class="support-icon bg-primary">
              <i class="fas fa-comments"></i>
            </div>
            <div class="support-content">
              <h4 class="support-title">{{ tString('malio.support.onlineChat.title') }}</h4>
              <p class="support-description">
                {{ tString('malio.support.onlineChat.description') }}
              </p>
              <div class="mt-4 text-right">
                <a
                  v-if="contactInfo.telegramUrl"
                  :href="contactInfo.telegramUrl"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="link-icon"
                >{{ tString('malio.support.onlineChat.link') }} <i class="fas fa-chevron-right"></i></a>
                <router-link v-else to="/login" class="link-icon">
                  {{ tString('malio.support.onlineChat.link') }} <i class="fas fa-chevron-right"></i>
                </router-link>
              </div>
            </div>
          </div>
        </div>
        
        <div class="col-lg-6">
          <div class="support-card">
            <div class="support-icon bg-success">
              <i class="fas fa-envelope"></i>
            </div>
            <div class="support-content">
              <h4 class="support-title">{{ tString('malio.support.emailSupport.title') }}</h4>
              <p class="support-description">
                {{ tString('malio.support.emailSupport.description') }}
              </p>
              <div class="mt-4 text-right">
                <a
                  v-if="contactInfo.emailHref"
                  :href="contactInfo.emailHref"
                  class="link-icon"
                >{{ tString('malio.support.emailSupport.link') }} <i class="fas fa-chevron-right"></i></a>
                <router-link v-else to="/login" class="link-icon">
                  {{ tString('malio.support.emailSupport.link') }} <i class="fas fa-chevron-right"></i>
                </router-link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { getGlobalConfig, getContactConfig, type AppConfig } from '@/utils/configLoader'
import { useGlobalI18n } from '@/locales'

const { tString } = useGlobalI18n()
const config = ref<AppConfig | null>(null)
const contactInfo = computed(() => getContactConfig(config.value))

onMounted(async () => {
  try {
    config.value = await getGlobalConfig()
  } catch (_error) {
    // 静默回退全局配置
  }
})
</script>

<style scoped>
.support-section {
  padding: 100px 0;
  background-color: #fff;
}

.section-header {
  margin-bottom: 4rem;
}

.section-title {
  font-size: 2.5rem;
  font-weight: 700;
  color: #2c3e50;
  margin-bottom: 1rem;
}

.section-subtitle {
  font-size: 1.125rem;
  color: #6c757d;
  max-width: 600px;
  margin: 0 auto;
  line-height: 1.6;
}

.support-card {
  display: flex;
  align-items: center;
  padding: 2rem;
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 4px 8px rgba(63,82,227,.05);
  margin-bottom: 2rem;
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}

.support-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 8px 25px rgba(63,82,227,.15);
}

.support-icon {
  width: 80px;
  height: 80px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 2rem;
  flex-shrink: 0;
}

.support-icon i {
  font-size: 32px;
  color: #fff;
}

.support-content {
  flex: 1;
}

.support-title {
  font-size: 1.5rem;
  font-weight: 600;
  color: #2c3e50;
  margin-bottom: 1rem;
}

.support-description {
  font-size: 1rem;
  color: #6c757d;
  line-height: 1.6;
  margin-bottom: 1.5rem;
}

.btn-success {
  background-color: #63ed7a;
  border-color: #63ed7a;
  color: #fff;
}

.btn-success:hover {
  background-color: #4caf50;
  border-color: #4caf50;
  color: #fff;
}

/* 响应式设计 */
@media (max-width: 991.98px) {
  .support-section {
    padding: 80px 0;
  }
  
  .section-title {
    font-size: 2rem;
  }
}

@media (max-width: 767.98px) {
  .support-section {
    padding: 60px 0;
  }
  
  .section-title {
    font-size: 1.75rem;
  }
  
  .support-card {
    flex-direction: column;
    text-align: center;
    padding: 2rem 1rem;
  }
  
  .support-icon {
    margin-right: 0;
    margin-bottom: 1.5rem;
  }
}

/* 工具类 */
.text-center {
  text-align: center !important;
}

.bg-primary {
  background-color: #6777ef !important;
}

.bg-success {
  background-color: #63ed7a !important;
}
</style>
