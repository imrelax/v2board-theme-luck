const ALL_PLANS_LABELS: Record<string, string> = {
  'zh-CN': '全部套餐',
  'zh-TW': '全部方案',
  'en-US': 'All Plans',
  'ja-JP': 'すべて',
  'ko-KR': '전체 요금제'
}

export const getAllPlansTabLabel = (locale?: string): string => {
  return ALL_PLANS_LABELS[locale || 'zh-CN'] || ALL_PLANS_LABELS['zh-CN']
}

export interface SortablePlanFields {
  month_price?: number | null
  quarter_price?: number | null
  half_year_price?: number | null
  year_price?: number | null
  two_year_price?: number | null
  three_year_price?: number | null
  onetime_price?: number | null
  sort?: number | null
}

/**
 * 判断套餐是否为常规（周期性）套餐
 * treatZeroAsUnset 为 true 时把 0 视为未配置价格（兼容已把 null 规范化为 0 的组件）
 */
export const isRegularPlan = (plan: SortablePlanFields, treatZeroAsUnset = false): boolean => {
  const prices = [
    plan.month_price,
    plan.quarter_price,
    plan.half_year_price,
    plan.year_price,
    plan.two_year_price,
    plan.three_year_price
  ]
  return prices.some(price =>
    treatZeroAsUnset ? Boolean(price && price > 0) : price !== null && price !== undefined
  )
}

/**
 * 「全部套餐」排序：常规/周期性套餐优先排在前面（左侧），不限时/一次性套餐排在后面（右侧）
 * 同类内部保持原有顺序，或按 sort 升序排列
 */
export const sortPlansRegularFirst = <T extends SortablePlanFields>(
  plans: T[],
  options: { treatZeroAsUnset?: boolean; sortBySortField?: boolean } = {}
): T[] => {
  const { treatZeroAsUnset = false, sortBySortField = false } = options
  return plans.slice().sort((a, b) => {
    const groupDiff =
      (isRegularPlan(a, treatZeroAsUnset) ? 0 : 1) - (isRegularPlan(b, treatZeroAsUnset) ? 0 : 1)
    if (groupDiff !== 0) return groupDiff
    if (sortBySortField) {
      return (a.sort ?? 0) - (b.sort ?? 0)
    }
    return 0
  })
}
