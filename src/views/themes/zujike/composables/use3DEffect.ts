/**
 * Zujike主题 - 3D鼠标跟随效果组合函数
 * 基于原始JavaScript代码的Vue 3 Composition API重构
 */
import { ref, computed, type Ref } from 'vue'

export function use3DEffect(targetElement: Ref<HTMLElement | undefined>) {
  // 3D旋转角度状态
  const rotateX = ref(0)
  const rotateY = ref(0)
  
  // 鼠标跟踪状态
  const isMouseTracking = ref(false)
  
  // 计算3D变换样式
  const transform3D = computed(() => {
    return {
      transform: `rotateX(${rotateX.value}deg) rotateY(${rotateY.value}deg)`,
      transition: isMouseTracking.value ? 'none' : 'transform 0.3s ease'
    }
  })
  
  // 更新3D旋转角度
  const updateRotation = (x: number, y: number) => {
    // 限制旋转角度范围
    const maxRotation = 20
    rotateX.value = Math.min(Math.max(x, -maxRotation), maxRotation)
    rotateY.value = Math.min(Math.max(y, -maxRotation), maxRotation)
  }
  
  // 鼠标移动处理函数
  const handleMouseMove = (event: MouseEvent) => {
    if (!targetElement.value || !isMouseTracking.value) return

    // 使用document.body的尺寸而不是元素的getBoundingClientRect
    const centerX = document.body.offsetWidth / 2
    const centerY = document.documentElement.clientHeight / 2

    // 计算鼠标相对于中心的偏移 (基于原始算法)
    let offsetX = (event.clientX - centerX) / 100
    let offsetY = (event.clientY - centerY) / 100

    // Y轴需要反转
    offsetY = -offsetY

    updateRotation(offsetY, offsetX)
  }
  
  // 开始鼠标跟踪
  const startMouseTracking = () => {
    if (typeof window === 'undefined') return
    
    isMouseTracking.value = true
    document.addEventListener('mousemove', handleMouseMove)
  }
  
  // 停止鼠标跟踪
  const stopMouseTracking = () => {
    if (typeof window === 'undefined') return
    
    isMouseTracking.value = false
    document.removeEventListener('mousemove', handleMouseMove)
    
    // 重置到初始状态
    rotateX.value = -1.445
    rotateY.value = -1.815
  }
  
  // 重置到默认角度
  const resetToDefault = () => {
    rotateX.value = -1.445
    rotateY.value = -1.815
  }
  
  // 设置特定角度
  const setRotation = (x: number, y: number) => {
    updateRotation(x, y)
  }
  
  // 禁用鼠标跟踪 (当设备方向激活时)
  const disableMouseTracking = () => {
    isMouseTracking.value = false
  }

  // 启用鼠标跟踪
  const enableMouseTracking = () => {
    isMouseTracking.value = true
  }

  return {
    rotateX,
    rotateY,
    transform3D,
    isMouseTracking,
    updateRotation,
    startMouseTracking,
    stopMouseTracking,
    resetToDefault,
    setRotation,
    disableMouseTracking,
    enableMouseTracking
  }
}
