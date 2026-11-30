// 简洁的首字母头像生成工具

/**
 * 生成用户头像颜色
 * 基于用户邮箱生成稳定的颜色
 */
export const generateAvatarColor = (email: string): string => {
  const colors = [
    '#3b82f6', // 蓝色
    '#ef4444', // 红色
    '#10b981', // 绿色
    '#f59e0b', // 黄色
    '#8b5cf6', // 紫色
    '#06b6d4', // 青色
    '#84cc16', // 柠檬绿
    '#f97316', // 橙色
    '#ec4899', // 粉色
    '#6366f1', // 靛蓝
    '#14b8a6', // 蓝绿色
    '#f43f5e', // 玫瑰红
    '#a855f7', // 紫罗兰
    '#22c55e', // 翠绿色
    '#eab308'  // 金黄色
  ]
  
  if (!email) return colors[0]
  
  // 使用简单哈希算法生成稳定的颜色索引
  let hash = 0
  for (let i = 0; i < email.length; i++) {
    hash = email.charCodeAt(i) + ((hash << 5) - hash)
  }
  
  return colors[Math.abs(hash) % colors.length]
}

/**
 * 获取用户显示名称的首字母
 */
export const getUserInitials = (email: string): string => {
  if (!email) return 'U'
  
  // 如果邮箱包含中文名，提取中文
  const chineseMatch = email.match(/[\u4e00-\u9fa5]+/)
  if (chineseMatch) {
    return chineseMatch[0].charAt(0)
  }
  
  // 否则使用邮箱的第一个字符
  return email.charAt(0).toUpperCase()
}

/**
 * 简洁的首字母头像生成器
 */
export const generateAvatar = (email: string, size: number = 32): string => {
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')
  
  if (!ctx) return ''
  
  canvas.width = size
  canvas.height = size
  
  // 获取首字母和颜色
  const initials = getUserInitials(email)
  const color = generateAvatarColor(email)
  
  // 绘制圆形背景
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2)
  ctx.fill()
  
  // 绘制首字母
  ctx.fillStyle = '#ffffff'
  ctx.font = `bold ${size * 0.4}px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(initials, size / 2, size / 2)
  
  return canvas.toDataURL()
}
