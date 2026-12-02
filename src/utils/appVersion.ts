declare const __APP_VERSION__: string
declare const __APP_COMMIT__: string
declare const __BUILD_TIME__: string

export interface AppVersionInfo {
  name: string
  version: string
  tag: string
  commit: string
  buildTime: string
}

const rawVersion = typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : '0.0.0'
const rawCommit = typeof __APP_COMMIT__ !== 'undefined' ? __APP_COMMIT__ : 'dev'
const rawBuildTime = typeof __BUILD_TIME__ !== 'undefined' ? __BUILD_TIME__ : ''

export const APP_VERSION = rawVersion
export const APP_TAG = rawVersion.startsWith('v') ? rawVersion : `v${rawVersion}`
export const APP_VERSION_INFO: AppVersionInfo = {
  name: 'v2board-theme-clover',
  version: rawVersion,
  tag: APP_TAG,
  commit: rawCommit,
  buildTime: rawBuildTime
}

/** 挂载版本信息到全局对象并输出一条简洁控制台标识 */
export const exposeAppVersion = () => {
  if (typeof window === 'undefined') return
  ;(window as any).__CLOVER_VERSION__ = APP_VERSION_INFO
  console.info(
    `%c Clover ${APP_TAG} %c ${rawCommit} `,
    'background:#10b981;color:#fff;font-weight:600;padding:2px 6px;border-radius:4px 0 0 4px;',
    'background:#1e293b;color:#e2e8f0;padding:2px 6px;border-radius:0 4px 4px 0;'
  )
}
