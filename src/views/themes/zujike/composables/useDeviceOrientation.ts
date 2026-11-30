/**
 * Zujike主题 - 设备方向感应组合函数
 * 基于原始JavaScript代码的Vue 3 Composition API重构
 */
import { ref, type Ref } from 'vue'

export function useDeviceOrientation(
  targetElement: Ref<HTMLElement | undefined>,
  onOrientationActive?: () => void
) {
  // 设备方向跟踪状态
  const isOrientationTracking = ref(false)
  const isSupported = ref(false)
  
  // 设备方向数据
  const orientation = ref({
    beta: 0,  // X轴旋转 (前后倾斜)
    gamma: 0  // Y轴旋转 (左右倾斜)
  })
  
  // 更新目标元素的3D变换
  const updateElementTransform = (beta: number, gamma: number) => {
    if (!targetElement.value) return
    
    // 计算旋转角度 (基于原始算法)
    let rotateX = (beta - 20) / 3
    let rotateY = -gamma / 3
    
    // 限制角度范围
    rotateX = Math.min(Math.max(rotateX, -20), 20)
    rotateY = Math.min(Math.max(rotateY, -20), 20)
    
    // 应用3D变换
    const transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg)`
    targetElement.value.style.transform = transform
  }
  
  // 设备方向变化处理函数
  const handleDeviceOrientation = (event: DeviceOrientationEvent) => {
    const { beta, gamma } = event

    // 检查是否有有效的方向数据
    if (beta === null || gamma === null) return

    // 首次检测到有效方向数据时，通知禁用鼠标跟踪
    if (!isOrientationTracking.value && onOrientationActive) {
      onOrientationActive()
    }

    // 更新方向数据
    orientation.value.beta = beta
    orientation.value.gamma = gamma

    // 更新元素变换
    updateElementTransform(beta, gamma)
  }
  
  // 请求设备方向权限 (iOS 13+需要)
  const requestPermission = async (): Promise<boolean> => {
    if (typeof window === 'undefined') return false
    
    // 检查是否需要权限请求 (iOS 13+)
    if (typeof (DeviceOrientationEvent as any).requestPermission === 'function') {
      try {
        const permission = await (DeviceOrientationEvent as any).requestPermission()
        return permission === 'granted'
      } catch (error) {
        // console.warn('设备方向权限请求失败:', error)
        return false
      }
    }
    
    // 其他设备默认支持
    return true
  }
  
  // 开始设备方向跟踪
  const startOrientationTracking = async () => {
    if (typeof window === 'undefined') return
    
    // 检查设备方向事件支持
    if (!window.DeviceOrientationEvent) {
      // console.warn('设备不支持DeviceOrientationEvent')
      return
    }
    
    // 请求权限
    const hasPermission = await requestPermission()
    if (!hasPermission) {
      // console.warn('设备方向权限被拒绝')
      return
    }
    
    isSupported.value = true
    isOrientationTracking.value = true
    
    // 添加事件监听器
    window.addEventListener('deviceorientation', handleDeviceOrientation, false)
    
    // 当设备方向激活时，禁用鼠标跟踪
    // 这里可以通过事件或回调通知父组件
  }
  
  // 停止设备方向跟踪
  const stopOrientationTracking = () => {
    if (typeof window === 'undefined') return
    
    isOrientationTracking.value = false
    window.removeEventListener('deviceorientation', handleDeviceOrientation, false)
  }
  
  // 检查设备方向支持
  const checkSupport = () => {
    if (typeof window === 'undefined') return false
    return !!window.DeviceOrientationEvent
  }
  
  return {
    isOrientationTracking,
    isSupported,
    orientation,
    startOrientationTracking,
    stopOrientationTracking,
    requestPermission,
    checkSupport
  }
}
