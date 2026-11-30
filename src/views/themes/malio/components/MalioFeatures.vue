<!-- Malio主题 - 功能特色组件（原生 Stisla 柔影彩标白卡风格） -->
<template>
  <section id="features" class="malio-features">
    <div class="malio-features-inner">
      <!-- 标题区：呼应 MalioSections 的蓝紫胶囊徽章与深靛蓝排版 -->
      <div class="malio-features-head">
        <span class="malio-section-badge">FEATURES</span>
        <h2>{{ tString('malio.features.title') }}</h2>
        <p class="lead">{{ tString('malio.features.subtitle') }}</p>
        <div class="malio-head-accent" aria-hidden="true"></div>
      </div>

      <!-- 3x2 舒展柔影卡片矩阵（一卡一 Stisla 主题彩标） -->
      <div class="malio-feature-grid">
        <article
          v-for="item in featureList"
          :key="item.key"
          class="malio-feature-card"
          :class="`tone-${item.tone}`"
        >
          <div class="malio-icon-box" aria-hidden="true">
            <!-- 全球节点 -->
            <svg v-if="item.key === 'globalNodes'" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="12" cy="12" r="10" />
              <line x1="2" y1="12" x2="22" y2="12" />
              <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
            </svg>
            <!-- 高速稳定 -->
            <svg v-else-if="item.key === 'highSpeed'" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
              <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
            </svg>
            <!-- 安全加密 -->
            <svg v-else-if="item.key === 'security'" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
              <path d="M9 12l2 2 4-4" />
            </svg>
            <!-- 多设备支持 -->
            <svg v-else-if="item.key === 'multiDevice'" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
              <rect x="2" y="4" width="14" height="10" rx="2" />
              <path d="M8 18h4" />
              <path d="M10 14v4" />
              <rect x="16" y="9" width="6" height="11" rx="1.5" />
            </svg>
            <!-- 智能路由 -->
            <svg v-else-if="item.key === 'smartRouting'" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="6" cy="19" r="3" />
              <path d="M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15" />
              <circle cx="18" cy="5" r="3" />
            </svg>
            <!-- 7x24 支持 -->
            <svg v-else width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
              <path d="M3 18v-6a9 9 0 0 1 18 0v6" />
              <path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z" />
            </svg>
          </div>

          <h3 class="malio-card-title">{{ item.title }}</h3>
          <p class="malio-card-desc">{{ item.description }}</p>
        </article>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useGlobalI18n } from '@/locales'

const { tString } = useGlobalI18n()

const FEATURE_META = [
  { key: 'globalNodes', tone: 'indigo' },
  { key: 'highSpeed', tone: 'sky' },
  { key: 'security', tone: 'emerald' },
  { key: 'multiDevice', tone: 'amber' },
  { key: 'smartRouting', tone: 'violet' },
  { key: 'support247', tone: 'coral' }
] as const

const featureList = computed(() =>
  FEATURE_META.map(item => ({
    ...item,
    title: tString(`malio.features.items.${item.key}.title`),
    description: tString(`malio.features.items.${item.key}.description`)
  }))
)
</script>

<style scoped>
.malio-features {
  position: relative;
  padding: 96px 24px 104px;
  background-color: #f8f9fd;
}

.malio-features-inner {
  max-width: 1140px;
  margin: 0 auto;
}

/* 顶部标题区 */
.malio-features-head {
  text-align: center;
  max-width: 620px;
  margin: 0 auto 56px;
}

.malio-section-badge {
  display: inline-block;
  padding: 5px 14px;
  border-radius: 999px;
  background: rgba(103, 119, 239, 0.12);
  color: #6777ef;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.12em;
  margin-bottom: 16px;
}

.malio-features-head h2 {
  font-size: 36px;
  line-height: 1.3;
  font-weight: 700;
  color: #34395e;
  margin: 0 0 12px;
}

.malio-features-head .lead {
  font-size: 16px;
  line-height: 1.7;
  color: #6c757d;
  margin: 0;
}

.malio-head-accent {
  width: 48px;
  height: 4px;
  border-radius: 999px;
  margin: 22px auto 0;
  background: linear-gradient(90deg, #6777ef 0%, #5e30c1 100%);
}

/* 3x2 柔影白卡网格 */
.malio-feature-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 26px;
}

.malio-feature-card {
  position: relative;
  overflow: hidden;
  background: #ffffff;
  border-radius: 16px;
  padding: 34px 28px 32px;
  box-shadow: 0 6px 26px rgba(63, 82, 227, 0.06);
  border: 1px solid rgba(103, 119, 239, 0.08);
  transition: transform 0.28s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.28s ease, border-color 0.28s ease;
}

/* 底部对应主题色展开线 */
.malio-feature-card::after {
  content: '';
  position: absolute;
  left: 50%;
  right: 50%;
  bottom: 0;
  height: 3px;
  background: var(--tone-gradient);
  transition: left 0.28s ease, right 0.28s ease;
}

.malio-feature-card:hover {
  transform: translateY(-6px);
  box-shadow: 0 18px 38px rgba(63, 82, 227, 0.13);
  border-color: rgba(103, 119, 239, 0.18);
}

.malio-feature-card:hover::after {
  left: 0;
  right: 0;
}

/* Stisla 标志性彩色实心圆角图标块 + 同色漫反射阴影 */
.malio-icon-box {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 56px;
  height: 56px;
  border-radius: 16px;
  background: var(--tone-gradient);
  color: #ffffff;
  box-shadow: var(--tone-shadow);
  margin-bottom: 24px;
  transition: transform 0.28s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.28s ease;
}

.malio-feature-card:hover .malio-icon-box {
  transform: translateY(-2px) scale(1.04);
  box-shadow: var(--tone-shadow-hover);
}

.malio-card-title {
  font-size: 19px;
  line-height: 1.4;
  font-weight: 700;
  color: #34395e;
  margin: 0 0 12px;
}

.malio-card-desc {
  font-size: 14.5px;
  line-height: 1.78;
  color: #6c757d;
  margin: 0;
}

/* Stisla 6 种和谐功能色调 */
.tone-indigo {
  --tone-gradient: linear-gradient(135deg, #6777ef 0%, #5262e4 100%);
  --tone-shadow: 0 10px 22px -6px rgba(103, 119, 239, 0.5);
  --tone-shadow-hover: 0 14px 26px -5px rgba(103, 119, 239, 0.62);
}

.tone-sky {
  --tone-gradient: linear-gradient(135deg, #3abaf4 0%, #2196f3 100%);
  --tone-shadow: 0 10px 22px -6px rgba(58, 186, 244, 0.5);
  --tone-shadow-hover: 0 14px 26px -5px rgba(58, 186, 244, 0.62);
}

.tone-emerald {
  --tone-gradient: linear-gradient(135deg, #47c363 0%, #28a745 100%);
  --tone-shadow: 0 10px 22px -6px rgba(71, 195, 99, 0.48);
  --tone-shadow-hover: 0 14px 26px -5px rgba(71, 195, 99, 0.6);
}

.tone-amber {
  --tone-gradient: linear-gradient(135deg, #ffa426 0%, #f5821f 100%);
  --tone-shadow: 0 10px 22px -6px rgba(255, 164, 38, 0.48);
  --tone-shadow-hover: 0 14px 26px -5px rgba(255, 164, 38, 0.6);
}

.tone-violet {
  --tone-gradient: linear-gradient(135deg, #8b5cf6 0%, #6d3ee6 100%);
  --tone-shadow: 0 10px 22px -6px rgba(139, 92, 246, 0.48);
  --tone-shadow-hover: 0 14px 26px -5px rgba(139, 92, 246, 0.6);
}

.tone-coral {
  --tone-gradient: linear-gradient(135deg, #fc544b 0%, #e83e52 100%);
  --tone-shadow: 0 10px 22px -6px rgba(252, 84, 75, 0.48);
  --tone-shadow-hover: 0 14px 26px -5px rgba(252, 84, 75, 0.6);
}

/* 响应式 */
@media (max-width: 991.98px) {
  .malio-features {
    padding: 76px 20px 84px;
  }

  .malio-features-head h2 {
    font-size: 30px;
  }

  .malio-feature-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 20px;
  }
}

@media (max-width: 639.98px) {
  .malio-features {
    padding: 64px 16px 72px;
  }

  .malio-features-head h2 {
    font-size: 26px;
  }

  .malio-feature-grid {
    grid-template-columns: 1fr;
    gap: 16px;
  }

  .malio-feature-card {
    padding: 26px 22px;
  }
}
</style>
