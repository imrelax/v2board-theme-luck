<!-- Malio主题 - 用户评价组件 -->
<template>
  <section id="try" class="section-dark">
    <div class="container">
      <div class="swiper-container" ref="swiperContainer">
        <div class="swiper-wrapper">
          <div class="swiper-slide" v-for="review in reviews" :key="review.id">
            <div class="col-lg-8 offset-lg-2 text-center">
              <blockquote>{{ review.review }}</blockquote>
              <div class="text-name mt-4">{{ review.user }}</div>
              <div class="text-job mt-2">{{ review.position }}</div>
            </div>
          </div>
        </div>
        <div class="swiper-button-prev" style="color: rgba(255,255,255,.6);background-image: none;">
          <i class="fas fa-chevron-left" style="font-size:20px;"></i>
        </div>
        <div class="swiper-button-next" style="color: rgba(255,255,255,.6);background-image: none;">
          <i class="fas fa-chevron-right" style="font-size:20px;"></i>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useGlobalI18n } from '@/locales'

// {{ AURA-X: Add - 导入多语言支持. Confirmed via zhi___(ID:1737035500). }}
const { tString } = useGlobalI18n()

// 评价数据结构
interface Review {
  id: number
  user: string
  position: string
  review: string
}

// {{ AURA-X: Modify - 使用翻译数据替代硬编码评价. Confirmed via zhi___(ID:1737035600). }}
// 评价数据
const reviews = computed<Review[]>(() => [
  {
    id: 1,
    user: tString('malio.reviews.items.review1.user'),
    position: tString('malio.reviews.items.review1.position'),
    review: tString('malio.reviews.items.review1.review')
  },
  {
    id: 2,
    user: tString('malio.reviews.items.review2.user'),
    position: tString('malio.reviews.items.review2.position'),
    review: tString('malio.reviews.items.review2.review')
  },
  {
    id: 3,
    user: tString('malio.reviews.items.review3.user'),
    position: tString('malio.reviews.items.review3.position'),
    review: tString('malio.reviews.items.review3.review')
  },
  {
    id: 4,
    user: tString('malio.reviews.items.review4.user'),
    position: tString('malio.reviews.items.review4.position'),
    review: tString('malio.reviews.items.review4.review')
  },
  {
    id: 5,
    user: tString('malio.reviews.items.review5.user'),
    position: tString('malio.reviews.items.review5.position'),
    review: tString('malio.reviews.items.review5.review')
  },
  {
    id: 6,
    user: tString('malio.reviews.items.review6.user'),
    position: tString('malio.reviews.items.review6.position'),
    review: tString('malio.reviews.items.review6.review')
  }
])

const swiperContainer = ref<HTMLElement>()
let swiper: any = null

// {{ AURA-X: Fix - 添加类型断言修复window.Swiper访问. Confirmed via zhi___(). }}
// 初始化Swiper
const initSwiper = () => {
  // 动态加载Swiper JS
  if (typeof window !== 'undefined' && !(window as any).Swiper) {
    const script = document.createElement('script')
    script.src = 'https://cdn.jsdelivr.net/npm/swiper@4.5.0/dist/js/swiper.min.js'
    script.onload = () => {
      createSwiper()
    }
    document.head.appendChild(script)
  } else if ((window as any).Swiper) {
    createSwiper()
  }
}

// 创建Swiper实例
const createSwiper = () => {
  if (swiperContainer.value && (window as any).Swiper) {
    swiper = new (window as any).Swiper(swiperContainer.value, {
      direction: 'horizontal',
      loop: true,
      navigation: {
        nextEl: '.swiper-button-next',
        prevEl: '.swiper-button-prev',
      },
      autoplay: {
        delay: 5000,
        disableOnInteraction: true,
      },
    })
  }
}

onMounted(() => {
  initSwiper()
})

onUnmounted(() => {
  if (swiper) {
    swiper.destroy()
  }
})
</script>

<style scoped>
.section-dark {
  background-color: #0b032d;
  color: #fff;
  padding: 100px 0;
}

.section-dark blockquote {
  color: #fff;
  font-size: 30px;
  background-color: transparent;
  border: none;
  margin: 0;
  padding: 0;
  font-style: italic;
}

.text-name {
  font-size: 18px;
  font-weight: 600;
  color: #fff;
}

.section-dark .text-job {
  color: rgba(255,255,255,.6);
}

.swiper-container {
  width: 100%;
  height: auto;
}

.swiper-slide {
  padding: 0 1rem;
}

.review-card {
  background: #fff;
  border-radius: 12px;
  padding: 2rem;
  box-shadow: 0 8px 25px rgba(0,0,0,0.1);
  text-align: center;
}

.review-content {
  margin-bottom: 2rem;
}

.review-stars {
  margin-bottom: 1rem;
}

.review-stars i {
  color: #ffa426;
  margin: 0 0.125rem;
}

.review-text {
  font-size: 1.125rem;
  color: #6c757d;
  line-height: 1.6;
  font-style: italic;
  margin: 0;
}

.review-author {
  display: flex;
  align-items: center;
  justify-content: center;
}

.author-avatar {
  margin-right: 1rem;
}

.avatar-img {
  width: 50px;
  height: 50px;
  border-radius: 50%;
}

.author-info {
  text-align: left;
}

.author-name {
  font-size: 1.125rem;
  font-weight: 600;
  color: #2c3e50;
  margin: 0;
}

.author-title {
  font-size: 0.875rem;
  color: #6c757d;
  margin: 0;
}

.swiper-button-next,
.swiper-button-prev {
  color: rgba(255,255,255,0.8);
  margin-top: -22px;
}

.swiper-button-next:after,
.swiper-button-prev:after {
  font-size: 20px;
  font-weight: 900;
}

.swiper-button-next:hover,
.swiper-button-prev:hover {
  color: #fff;
}

/* 响应式设计 */
@media (max-width: 767.98px) {
  .section-dark {
    padding: 60px 0;
  }

  .section-dark blockquote {
    font-size: 24px;
  }
}

/* 工具类 */
.text-white {
  color: #fff !important;
}

.text-white-50 {
  color: rgba(255,255,255,0.5) !important;
}

.text-center {
  text-align: center !important;
}
</style>
