/**
 * Cool主题滚动优化组合式函数
 * 替代原版的headroom.js，提供轻量级的滚动优化
 */

// {{ AURA-X: Fix - 移除未使用的onMounted和onUnmounted导入. Confirmed via zhi___(). }}
import { ref } from 'vue'

export function useCoolScrolling() {
  // 滚动状态
  const scrollY = ref(0)
  const isScrollingDown = ref(false)
  const isScrollingUp = ref(false)
  const isAtTop = ref(true)
  
  // 滚动监听器
  let scrollListener: (() => void) | null = null
  let ticking = false
  let lastScrollY = 0
  
  // 节流函数
  const throttle = (func: Function, limit: number) => {
    let inThrottle: boolean
    return function(this: any, ...args: any[]) {
      if (!inThrottle) {
        func.apply(this, args)
        inThrottle = true
        setTimeout(() => inThrottle = false, limit)
      }
    }
  }
  
  // 滚动处理函数
  const handleScroll = () => {
    if (!ticking) {
      requestAnimationFrame(() => {
        const currentScrollY = window.scrollY
        
        // 更新滚动位置
        scrollY.value = currentScrollY
        
        // 判断滚动方向
        if (currentScrollY > lastScrollY && currentScrollY > 100) {
          isScrollingDown.value = true
          isScrollingUp.value = false
        } else if (currentScrollY < lastScrollY) {
          isScrollingDown.value = false
          isScrollingUp.value = true
        }
        
        // 判断是否在顶部
        isAtTop.value = currentScrollY < 50
        
        // 更新头部样式
        updateHeaderStyle(currentScrollY)
        
        // 触发滚动动画
        triggerScrollAnimations()
        
        lastScrollY = currentScrollY
        ticking = false
      })
      ticking = true
    }
  }
  
  // 更新头部样式
  const updateHeaderStyle = (scrollY: number) => {
    const header = document.querySelector('#header') as HTMLElement
    if (!header) return
    
    if (scrollY > 100) {
      header.classList.add('cool-header-scrolled')
    } else {
      header.classList.remove('cool-header-scrolled')
    }

    header.classList.remove('cool-header-hidden')
  }
  
  // 触发滚动动画
  const triggerScrollAnimations = () => {
    const animateElements = document.querySelectorAll('.cool-scroll-animate')
    
    animateElements.forEach((element) => {
      const rect = element.getBoundingClientRect()
      const isVisible = rect.top < window.innerHeight * 0.8 && rect.bottom > 0
      
      if (isVisible) {
        element.classList.add('cool-in-view')
      }
    })
  }
  
  // 平滑滚动到指定元素
  const scrollToElement = (selector: string, offset: number = 0) => {
    const element = document.querySelector(selector)
    if (!element) return
    
    const elementTop = element.getBoundingClientRect().top + window.scrollY
    const offsetTop = elementTop - offset
    
    window.scrollTo({
      top: offsetTop,
      behavior: 'smooth'
    })
  }
  
  // 滚动到顶部
  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    })
  }
  
  // 初始化滚动优化
  const initScrollOptimization = () => {
    // 创建节流的滚动监听器
    scrollListener = throttle(handleScroll, 16) // 约60fps
    
    // 添加滚动监听
    window.addEventListener('scroll', scrollListener, { passive: true })
    
    // 初始化头部样式
    const header = document.querySelector('#header') as HTMLElement
    if (header) {
      // 添加CSS样式
      const style = document.createElement('style')
      style.textContent = `
        #header {
          transition: transform 0.3s ease, background-color 0.3s ease, box-shadow 0.3s ease;
        }
        
        #header.cool-header-scrolled {
          background-color: rgba(255, 255, 255, 0.95);
          backdrop-filter: blur(10px);
          box-shadow: 0 2px 20px rgba(0, 0, 0, 0.1);
        }
        
        #header.cool-header-hidden {
          transform: translateY(-100%);
        }
        
        .cool-scroll-animate {
          opacity: 0;
          transform: translateY(30px);
          transition: all 0.8s ease-out;
        }
        
        .cool-scroll-animate.cool-in-view {
          opacity: 1;
          transform: translateY(0);
        }
      `
      document.head.appendChild(style)
      style.setAttribute('data-cool-scroll-style', 'true')
    }
    
    // 初始触发一次动画检查
    setTimeout(triggerScrollAnimations, 100)
    
    // console.log('✅ Cool主题滚动优化已初始化')
  }
  
  // 清理滚动优化
  const cleanupScrollOptimization = () => {
    if (scrollListener) {
      window.removeEventListener('scroll', scrollListener)
      scrollListener = null
    }
    
    // 移除添加的样式
    const style = document.querySelector('style[data-cool-scroll-style="true"]')
    if (style) {
      style.remove()
    }
    
    // 重置状态
    scrollY.value = 0
    isScrollingDown.value = false
    isScrollingUp.value = false
    isAtTop.value = true
    
    // console.log('✅ Cool主题滚动优化已清理')
  }
  
  // 返回API
  return {
    // 状态
    scrollY,
    isScrollingDown,
    isScrollingUp,
    isAtTop,
    
    // 方法
    initScrollOptimization,
    cleanupScrollOptimization,
    scrollToElement,
    scrollToTop,
    triggerScrollAnimations
  }
}

