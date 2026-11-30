/// <reference types="vite/client" />

declare module '*.vue' {
  import type { DefineComponent } from 'vue'
  const component: DefineComponent<{}, {}, any>
  export default component
}

// 全局 Window 接口扩展
interface Window {
  V2BOARD_CONFIG?: {
    FEATURES?: {
      INVITE_ENABLED?: boolean
      TICKET_ENABLED?: boolean
      TRAFFIC_DETAILS_ENABLED?: boolean
    }
  }
}
