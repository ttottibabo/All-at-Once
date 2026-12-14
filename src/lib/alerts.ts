import type { Item, Platform } from '../types'

export const HOUR = 60 * 60 * 1000
export const ALERT_AT = [3 * HOUR, 24 * HOUR]

/** 판매 완료 물건에서 아직 정리하지 않은 앱 (팔린 앱 제외 · P-04①) */
export function remainingPlatforms(item: Item): Platform[] {
  return item.platforms.filter((p) => p !== item.soldPlatform)
}

export function uncleanedPlatforms(item: Item): Platform[] {
  return remainingPlatforms(item).filter((p) => !item.cleaned[p])
}

export type CleanupAlert = { item: Item; unclean: Platform[]; count: 1 | 2 }

/**
 * 미정리 알림 (P-04③): 판매 후 3시간·24시간에 각 1회, 물건당 최대 2회.
 * v1은 앱을 연 시점에 계산해서 홈 경고 줄로 보여 준다. 횟수는 저장하지 않고 경과 시간으로 계산 (spec 5-1).
 */
export function getAlerts(items: Item[], now: number): CleanupAlert[] {
  const result: CleanupAlert[] = []
  for (const item of items) {
    if (item.status !== 'sold' || item.soldAt === null) continue
    const unclean = uncleanedPlatforms(item)
    if (unclean.length === 0) continue
    const elapsed = now - item.soldAt
    if (elapsed < ALERT_AT[0]) continue
    result.push({ item, unclean, count: elapsed >= ALERT_AT[1] ? 2 : 1 })
  }
  return result.sort((a, b) => (a.item.soldAt ?? 0) - (b.item.soldAt ?? 0))
}
