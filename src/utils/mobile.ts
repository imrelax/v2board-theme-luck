// 移动端工具函数

/**
 * 检测是否为移动设备
 */
export function isMobile(): boolean {
  if (typeof window === 'undefined') return false
  
  const userAgent = navigator.userAgent.toLowerCase()
  const mobileKeywords = [
    'android', 'webos', 'iphone', 'ipad', 'ipod', 
    'blackberry', 'windows phone', 'mobile'
  ]
  
  return mobileKeywords.some(keyword => userAgent.includes(keyword))
}

/**
 * 检测是否为平板设备
 */
export function isTablet(): boolean {
  if (typeof window === 'undefined') return false
  
  const userAgent = navigator.userAgent.toLowerCase()
  return /ipad|android(?!.*mobile)|tablet/.test(userAgent)
}

/**
 * 检测是否为触摸设备
 */
export function isTouchDevice(): boolean {
  if (typeof window === 'undefined') return false
  
  return 'ontouchstart' in window || navigator.maxTouchPoints > 0
}

/**
 * 获取屏幕尺寸分类
 */
export function getScreenSize(): 'mobile' | 'tablet' | 'desktop' {
  if (typeof window === 'undefined') return 'desktop'
  
  const width = window.innerWidth
  
  if (width < 768) return 'mobile'
  if (width < 1024) return 'tablet'
  return 'desktop'
}

/**
 * 获取设备像素比
 */
export function getDevicePixelRatio(): number {
  if (typeof window === 'undefined') return 1
  return window.devicePixelRatio || 1
}

/**
 * 检测是否为高DPI屏幕
 */
export function isHighDPI(): boolean {
  return getDevicePixelRatio() >= 2
}

/**
 * 获取安全区域信息
 */
export function getSafeAreaInsets() {
  if (typeof window === 'undefined') return { top: 0, right: 0, bottom: 0, left: 0 }
  
  const style = getComputedStyle(document.documentElement)
  
  return {
    top: parseInt(style.getPropertyValue('env(safe-area-inset-top)') || '0'),
    right: parseInt(style.getPropertyValue('env(safe-area-inset-right)') || '0'),
    bottom: parseInt(style.getPropertyValue('env(safe-area-inset-bottom)') || '0'),
    left: parseInt(style.getPropertyValue('env(safe-area-inset-left)') || '0')
  }
}

/**
 * 防止iOS Safari的橡皮筋效果
 */
export function preventBounce() {
  if (typeof document === 'undefined') return
  
  document.addEventListener('touchmove', (e) => {
    const target = e.target as HTMLElement
    const scrollable = target.closest('[data-scrollable]') || 
                      target.closest('.n-scrollbar') ||
                      target.closest('[style*="overflow"]')
    
    if (!scrollable) {
      e.preventDefault()
    }
  }, { passive: false })
}

/**
 * 添加触摸反馈
 */
export function addTouchFeedback(element: HTMLElement) {
  if (!isTouchDevice()) return
  
  element.addEventListener('touchstart', () => {
    element.style.transform = 'scale(0.98)'
    element.style.transition = 'transform 0.1s ease'
  })
  
  element.addEventListener('touchend', () => {
    element.style.transform = 'scale(1)'
  })
  
  element.addEventListener('touchcancel', () => {
    element.style.transform = 'scale(1)'
  })
}

/**
 * 优化移动端滚动
 */
export function optimizeScroll(element: HTMLElement) {
  // @ts-ignore - webkitOverflowScrolling是iOS特有属性
  element.style.webkitOverflowScrolling = 'touch'
  element.style.overscrollBehavior = 'contain'
}

/**
 * 设置移动端视口
 */
export function setMobileViewport() {
  if (typeof document === 'undefined') return
  
  let viewport = document.querySelector('meta[name="viewport"]') as HTMLMetaElement
  
  if (!viewport) {
    viewport = document.createElement('meta')
    viewport.name = 'viewport'
    document.head.appendChild(viewport)
  }
  
  viewport.content = 'width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover'
}

/**
 * 检测网络连接状态
 */
export function getNetworkStatus() {
  if (typeof navigator === 'undefined' || !('connection' in navigator)) {
    return { effectiveType: 'unknown', downlink: 0, rtt: 0 }
  }
  
  const connection = (navigator as any).connection
  
  return {
    effectiveType: connection.effectiveType || 'unknown',
    downlink: connection.downlink || 0,
    rtt: connection.rtt || 0
  }
}

/**
 * 检测是否为慢速网络
 */
export function isSlowNetwork(): boolean {
  const { effectiveType } = getNetworkStatus()
  return ['slow-2g', '2g'].includes(effectiveType)
}

/**
 * 移动端适配的防抖函数
 */
export function mobileDebounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number = 300
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout

  return function(...args: Parameters<T>) {
    clearTimeout(timeout)
    timeout = setTimeout(() => func(...args), wait)
  }
}

/**
 * 移动端适配的节流函数
 */
export function mobileThrottle<T extends (...args: any[]) => any>(
  func: T,
  limit: number = 100
): (...args: Parameters<T>) => void {
  let inThrottle: boolean

  return function(...args: Parameters<T>) {
    if (!inThrottle) {
      func(...args)
      inThrottle = true
      setTimeout(() => inThrottle = false, limit)
    }
  }
}

/**
 * 获取移动端友好的字体大小
 */
export function getMobileFontSize(baseFontSize: number): number {
  const screenSize = getScreenSize()
  const dpr = getDevicePixelRatio()
  
  let scale = 1
  
  if (screenSize === 'mobile') {
    scale = dpr >= 2 ? 0.9 : 0.85
  } else if (screenSize === 'tablet') {
    scale = 0.95
  }
  
  return Math.round(baseFontSize * scale)
}

/**
 * 移动端手势检测
 */
export class MobileGestureDetector {
  private startX = 0
  private startY = 0
  private endX = 0
  private endY = 0
  private minSwipeDistance = 50
  
  constructor(
    private element: HTMLElement,
    private callbacks: {
      onSwipeLeft?: () => void
      onSwipeRight?: () => void
      onSwipeUp?: () => void
      onSwipeDown?: () => void
      onTap?: () => void
    }
  ) {
    this.init()
  }
  
  private init() {
    this.element.addEventListener('touchstart', this.handleTouchStart.bind(this))
    this.element.addEventListener('touchend', this.handleTouchEnd.bind(this))
  }
  
  private handleTouchStart(e: TouchEvent) {
    this.startX = e.touches[0].clientX
    this.startY = e.touches[0].clientY
  }
  
  private handleTouchEnd(e: TouchEvent) {
    this.endX = e.changedTouches[0].clientX
    this.endY = e.changedTouches[0].clientY
    
    this.detectGesture()
  }
  
  private detectGesture() {
    const deltaX = this.endX - this.startX
    const deltaY = this.endY - this.startY
    const absDeltaX = Math.abs(deltaX)
    const absDeltaY = Math.abs(deltaY)
    
    // 检测点击
    if (absDeltaX < 10 && absDeltaY < 10) {
      this.callbacks.onTap?.()
      return
    }
    
    // 检测滑动
    if (Math.max(absDeltaX, absDeltaY) < this.minSwipeDistance) return
    
    if (absDeltaX > absDeltaY) {
      // 水平滑动
      if (deltaX > 0) {
        this.callbacks.onSwipeRight?.()
      } else {
        this.callbacks.onSwipeLeft?.()
      }
    } else {
      // 垂直滑动
      if (deltaY > 0) {
        this.callbacks.onSwipeDown?.()
      } else {
        this.callbacks.onSwipeUp?.()
      }
    }
  }
  
  destroy() {
    this.element.removeEventListener('touchstart', this.handleTouchStart.bind(this))
    this.element.removeEventListener('touchend', this.handleTouchEnd.bind(this))
  }
}
