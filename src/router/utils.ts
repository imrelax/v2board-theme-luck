import type { RouteRecordRaw } from 'vue-router'
import type { MenuItem } from './types'

/**
 * 从路由配置生成菜单数据
 */
export function generateMenuFromRoutes(routes: RouteRecordRaw[]): MenuItem[] {
  const menus: MenuItem[] = []
  
  routes.forEach(route => {
    // 跳过登录页和重定向路由
    if (route.path === '/login' || route.redirect) {
      return
    }
    
    // 处理有子路由的情况
    if (route.children && route.children.length > 0) {
      route.children.forEach(child => {
        if (!child.meta?.hidden && child.name) {
          menus.push({
            key: child.name as string,
            label: child.meta?.title || child.name as string,
            icon: child.meta?.icon,
            path: `${route.path === '/' ? '' : route.path}/${child.path}`.replace('//', '/'),
            hidden: child.meta?.hidden
          })
        }
      })
    } else if (!route.meta?.hidden && route.name) {
      menus.push({
        key: route.name as string,
        label: route.meta?.title || route.name as string,
        icon: route.meta?.icon,
        path: route.path,
        hidden: route.meta?.hidden
      })
    }
  })
  
  return menus
}

/**
 * 根据路径查找路由
 */
export function findRouteByPath(routes: RouteRecordRaw[], path: string): RouteRecordRaw | null {
  for (const route of routes) {
    if (route.path === path) {
      return route
    }
    
    if (route.children) {
      const found = findRouteByPath(route.children, path)
      if (found) {
        return found
      }
    }
  }
  
  return null
}

/**
 * 生成面包屑导航
 */
export function generateBreadcrumb(path: string, routes: RouteRecordRaw[]): MenuItem[] {
  const breadcrumb: MenuItem[] = []
  const pathSegments = path.split('/').filter(Boolean)
  
  let currentPath = ''
  
  pathSegments.forEach(segment => {
    currentPath += `/${segment}`
    const route = findRouteByPath(routes, currentPath)
    
    if (route && route.meta?.title) {
      breadcrumb.push({
        key: route.name as string,
        label: route.meta.title,
        path: currentPath
      })
    }
  })
  
  return breadcrumb
}

/**
 * 检查用户是否有访问路由的权限
 */
export function hasPermission(route: RouteRecordRaw, userPermissions: string[]): boolean {
  if (!route.meta?.permissions) {
    return true
  }
  
  return route.meta.permissions.some(permission => 
    userPermissions.includes(permission)
  )
}
