/**
 * 仪表盘公告自动弹窗工具
 * 负责解析公告弹出指令、管理本地已读/不再提示记录以及筛选待自动弹出的公告
 */

import type { Notice } from '@/api/client'

export interface NoticeWithPopup extends Notice {
  shouldPopup?: boolean
}

export interface NoticePopupRecord {
  id: number
  viewedAt: number
  dismissed?: boolean
}

export interface ParsedNoticePopupContent {
  content: string
  shouldPopup?: boolean
}

const STORAGE_KEY_PREFIX = 'clover_notice_popup_records'
const MAX_STORED_RECORDS = 50
const POPUP_TAG_REGEX = /<popup>\s*(true|false)\s*<\/popup>/gi

function getStorageKey(userScope?: string | number | null): string {
  const normalized = userScope !== undefined && userScope !== null ? String(userScope).trim() : ''
  return normalized ? `${STORAGE_KEY_PREFIX}_${normalized}` : STORAGE_KEY_PREFIX
}

/**
 * 解析并剥离公告正文中的 <popup>true|false</popup> 控制标签
 */
export function parseNoticePopupDirective(content: string): ParsedNoticePopupContent {
  if (!content || typeof content !== 'string') {
    return { content: '' }
  }

  let shouldPopup: boolean | undefined
  let match: RegExpExecArray | null
  POPUP_TAG_REGEX.lastIndex = 0
  while ((match = POPUP_TAG_REGEX.exec(content)) !== null) {
    shouldPopup = match[1].toLowerCase() === 'true'
  }

  const cleanedContent =
    shouldPopup !== undefined
      ? content.replace(POPUP_TAG_REGEX, '').trim()
      : content

  return {
    content: cleanedContent,
    shouldPopup
  }
}

/**
 * 读取已查看公告记录
 */
export function getViewedNoticeRecords(userScope?: string | number | null): NoticePopupRecord[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = window.localStorage.getItem(getStorageKey(userScope))
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter(
      (item): item is NoticePopupRecord =>
        item &&
        typeof item === 'object' &&
        typeof item.id === 'number' &&
        typeof item.viewedAt === 'number'
    )
  } catch {
    return []
  }
}

/**
 * 记录公告已查看时间及可选的“不再自动弹出”状态
 */
export function markNoticeViewed(
  noticeId: number,
  options?: { userScope?: string | number | null; dismissed?: boolean }
): void {
  if (typeof window === 'undefined' || !Number.isFinite(noticeId)) return
  try {
    const key = getStorageKey(options?.userScope)
    const records = getViewedNoticeRecords(options?.userScope)
    const existingIndex = records.findIndex((record) => record.id === noticeId)
    const existing = existingIndex >= 0 ? records[existingIndex] : null

    const nextRecord: NoticePopupRecord = {
      id: noticeId,
      viewedAt: Date.now(),
      dismissed:
        options?.dismissed !== undefined
          ? options.dismissed
          : existing?.dismissed
    }

    if (existingIndex >= 0) {
      records[existingIndex] = nextRecord
    } else {
      records.push(nextRecord)
    }

    // 按最新查看时间截断，避免长期累积占用存储
    records.sort((a, b) => b.viewedAt - a.viewedAt)
    const trimmed = records.slice(0, MAX_STORED_RECORDS)
    window.localStorage.setItem(key, JSON.stringify(trimmed))
  } catch {
    // 隐私模式或存储不可用时静默忽略
  }
}

/**
 * 判断指定公告当前是否满足自动弹出条件
 * - intervalMinutes === 0：每次进入仪表盘都弹出
 * - intervalMinutes < 0：每条公告仅自动弹出一次
 * - intervalMinutes > 0：超过指定分钟数后可再次弹出（除非用户已勾选不再自动弹出此公告）
 */
export function shouldAutoPopupNotice(
  noticeId: number,
  intervalMinutes: number,
  userScope?: string | number | null
): boolean {
  if (!Number.isFinite(noticeId)) return false
  if (intervalMinutes === 0) return true

  const records = getViewedNoticeRecords(userScope)
  const record = records.find((item) => item.id === noticeId)

  if (!record) return true
  if (record.dismissed) return false
  if (intervalMinutes < 0) return false

  const intervalMs = intervalMinutes * 60 * 1000
  return Date.now() - record.viewedAt >= intervalMs
}

/**
 * 从公告列表中筛选应当自动弹出的公告
 * 优先级：显式标记 shouldPopup === true 的最新公告 > 第一条未显式禁用的最新公告
 */
export function pickAutoPopupNotice<T extends NoticeWithPopup>(
  notices: T[],
  intervalMinutes: number,
  userScope?: string | number | null
): T | null {
  if (!Array.isArray(notices) || notices.length === 0) return null

  const explicitTarget = notices.find(
    (item) => item.shouldPopup === true && shouldAutoPopupNotice(item.id, intervalMinutes, userScope)
  )
  if (explicitTarget) return explicitTarget

  const defaultCandidate = notices.find((item) => item.shouldPopup !== false)
  if (defaultCandidate && shouldAutoPopupNotice(defaultCandidate.id, intervalMinutes, userScope)) {
    return defaultCandidate
  }

  return null
}
