import type { RouteRecordRaw, RouteMeta } from 'vue-router'

// 扩展路由元信息类型
declare module 'vue-router' {
  interface RouteMeta {
    // 是否需要认证
    requiresAuth?: boolean
    // 页面标题
    title?: string
    // 图标名称
    icon?: string
    // 是否在菜单中隐藏
    hidden?: boolean
    // 权限要求
    permissions?: string[]
    // 面包屑
    breadcrumb?: boolean
  }
}

// 菜单项类型
export interface MenuItem {
  key: string
  label: string
  icon?: string
  path: string
  children?: MenuItem[]
  hidden?: boolean
}

// 路由配置类型
export interface AppRouteRecordRaw extends Omit<RouteRecordRaw, 'children'> {
  children?: AppRouteRecordRaw[]
  meta?: RouteMeta
}
