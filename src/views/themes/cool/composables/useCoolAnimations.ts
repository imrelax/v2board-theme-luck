/**
 * Cool主题动画控制组合式函数
 * 提供轻量级的动画控制，替代复杂的JavaScript动画库
 */

// {{ AURA-X: Fix - 移除未使用的nextTick导入. Confirmed via zhi___(). }}
import { ref } from 'vue'

export function useCoolAnimations() {
  // 动画状态
  const isAnimationEnabled = ref(true)
  const animatedElements = ref<Set<Element>>(new Set())
  
  // 检查是否支持动画
  const checkAnimationSupport = () => {
    // 检查用户是否偏好减少动画
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReducedMotion) {
      isAnimationEnabled.value = false
      return false
    }
    
    // 检查设备性能（简单的启发式检查）
    const isMobile = /Android|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)
    const isLowEndDevice = navigator.hardwareConcurrency && navigator.hardwareConcurrency < 4
    
    if (isMobile && isLowEndDevice) {
      isAnimationEnabled.value = false
      return false
    }
    
    return true
  }
  
  // 添加入场动画
  const addEntranceAnimation = (element: Element, animationType: string = 'fade-in', delay: number = 0) => {
    if (!isAnimationEnabled.value) return
    
    // 添加动画类
    element.classList.add('cool-animate-' + animationType)
    
    if (delay > 0) {
      element.classList.add(`cool-animate-delay-${delay}`)
    }
    
    // 记录已动画的元素
    animatedElements.value.add(element)
  }
  
  // 批量添加入场动画
  const addBatchEntranceAnimations = (selector: string, animationType: string = 'fade-in-up', staggerDelay: number = 100) => {
    const elements = document.querySelectorAll(selector)
    
    elements.forEach((element, index) => {
      const delay = index * staggerDelay
      setTimeout(() => {
        addEntranceAnimation(element, animationType)
      }, delay)
    })
  }
  
  // 添加悬停动画
  const addHoverAnimation = (element: Element, animationType: string = 'lift') => {
    if (!isAnimationEnabled.value) return
    
    element.classList.add('cool-hover-' + animationType)
  }
  
  // 创建数字计数动画
  const animateCounter = (element: Element, start: number, end: number, duration: number = 2000) => {
    if (!isAnimationEnabled.value) {
      element.textContent = end.toString()
      return
    }
    
    const startTime = performance.now()
    const range = end - start
    
    const updateCounter = (currentTime: number) => {
      const elapsed = currentTime - startTime
      const progress = Math.min(elapsed / duration, 1)
      
      // 使用缓动函数
      const easeOutQuart = 1 - Math.pow(1 - progress, 4)
      const current = Math.floor(start + range * easeOutQuart)
      
      element.textContent = current.toString()
      
      if (progress < 1) {
        requestAnimationFrame(updateCounter)
      }
    }
    
    requestAnimationFrame(updateCounter)
  }
  
  // 创建打字机效果
  const typewriterEffect = (element: Element, text: string, speed: number = 50) => {
    if (!isAnimationEnabled.value) {
      element.textContent = text
      return
    }
    
    element.textContent = ''
    let index = 0
    
    const typeChar = () => {
      if (index < text.length) {
        element.textContent += text.charAt(index)
        index++
        setTimeout(typeChar, speed)
      }
    }
    
    typeChar()
  }
  
  // 创建粒子动画背景
  const createParticleBackground = (container: Element, particleCount: number = 50) => {
    if (!isAnimationEnabled.value) return
    
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    
    canvas.style.position = 'absolute'
    canvas.style.top = '0'
    canvas.style.left = '0'
    canvas.style.width = '100%'
    canvas.style.height = '100%'
    canvas.style.pointerEvents = 'none'
    canvas.style.zIndex = '1'
    
    container.appendChild(canvas)
    
    const particles: Array<{
      x: number
      y: number
      vx: number
      vy: number
      size: number
      opacity: number
    }> = []
    
    // 初始化粒子
    for (let i = 0; i < particleCount; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.5,
        vy: (Math.random() - 0.5) * 0.5,
        size: Math.random() * 2 + 1,
        opacity: Math.random() * 0.5 + 0.2
      })
    }
    
    // 动画循环
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      
      particles.forEach(particle => {
        // 更新位置
        particle.x += particle.vx
        particle.y += particle.vy
        
        // 边界检查
        if (particle.x < 0 || particle.x > canvas.width) particle.vx *= -1
        if (particle.y < 0 || particle.y > canvas.height) particle.vy *= -1
        
        // 绘制粒子
        ctx.beginPath()
        ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(102, 126, 234, ${particle.opacity})`
        ctx.fill()
      })
      
      if (isAnimationEnabled.value) {
        requestAnimationFrame(animate)
      }
    }
    
    // 调整画布尺寸
    const resizeCanvas = () => {
      const rect = container.getBoundingClientRect()
      canvas.width = rect.width
      canvas.height = rect.height
    }
    
    resizeCanvas()
    window.addEventListener('resize', resizeCanvas)
    animate()
    
    // 返回清理函数
    return () => {
      window.removeEventListener('resize', resizeCanvas)
      canvas.remove()
    }
  }
  
  // 创建波浪动画
  const createWaveAnimation = (element: Element) => {
    if (!isAnimationEnabled.value) return
    
    const wave = document.createElement('div')
    wave.style.cssText = `
      position: absolute;
      top: 0;
      left: -100%;
      width: 100%;
      height: 100%;
      background: linear-gradient(90deg, transparent, rgba(255,255,255,0.2), transparent);
      animation: cool-wave 2s infinite;
      pointer-events: none;
    `
    
    // 添加波浪动画CSS
    if (!document.querySelector('style[data-cool-wave]')) {
      const style = document.createElement('style')
      style.setAttribute('data-cool-wave', 'true')
      style.textContent = `
        @keyframes cool-wave {
          0% { left: -100%; }
          100% { left: 100%; }
        }
      `
      document.head.appendChild(style)
    }
    
    element.appendChild(wave)
    
    return () => {
      wave.remove()
    }
  }
  
  // 初始化动画系统
  const initAnimations = () => {
    checkAnimationSupport()
    
    // 添加全局动画样式
    const style = document.createElement('style')
    style.setAttribute('data-cool-animations', 'true')
    style.textContent = `
      /* 确保动画元素初始状态正确 */
      .cool-animate-fade-in,
      .cool-animate-fade-in-up,
      .cool-animate-fade-in-down,
      .cool-animate-fade-in-left,
      .cool-animate-fade-in-right,
      .cool-animate-scale-in,
      .cool-animate-bounce-in {
        opacity: 0;
      }
      
      /* 性能优化 */
      .cool-animate-fade-in,
      .cool-animate-fade-in-up,
      .cool-animate-fade-in-down,
      .cool-animate-fade-in-left,
      .cool-animate-fade-in-right,
      .cool-animate-scale-in,
      .cool-animate-bounce-in {
        will-change: transform, opacity;
        backface-visibility: hidden;
      }
    `
    document.head.appendChild(style)
    
    // console.log('✅ Cool主题动画系统已初始化', { animationEnabled: isAnimationEnabled.value })
  }
  
  // 清理动画系统
  const cleanupAnimations = () => {
    // 移除动画样式
    const style = document.querySelector('style[data-cool-animations="true"]')
    if (style) {
      style.remove()
    }
    
    const waveStyle = document.querySelector('style[data-cool-wave="true"]')
    if (waveStyle) {
      waveStyle.remove()
    }
    
    // 清理动画元素记录
    animatedElements.value.clear()
    
    // console.log('✅ Cool主题动画系统已清理')
  }
  
  // 返回API
  return {
    // 状态
    isAnimationEnabled,
    animatedElements,
    
    // 方法
    initAnimations,
    cleanupAnimations,
    addEntranceAnimation,
    addBatchEntranceAnimations,
    addHoverAnimation,
    animateCounter,
    typewriterEffect,
    createParticleBackground,
    createWaveAnimation,
    checkAnimationSupport
  }
}
