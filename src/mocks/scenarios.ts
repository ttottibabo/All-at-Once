import type { Item, Platform } from '../types'
import { newId } from '../lib/format'

/** Day 07 와이어프레임 시나리오 3종 (CLAUDE.md 6절) */
export type Scenario = { title: string; price: number; defects: string; platforms: Platform[] }

export const SCENARIOS: Scenario[] = [
  { title: '유모차 (절반 접이식)', price: 120000, defects: '바퀴 작은 흠집 · 레인커버 포함', platforms: ['daangn', 'bunjang', 'joongna'] },
  // 시나리오 2·3은 하자 문구가 정해지지 않아 비워 둔다 (홈 카드에는 하자를 보여 주지 않음)
  { title: '아기 의자', price: 30000, defects: '', platforms: ['daangn', 'bunjang'] },
  { title: '겨울 점퍼', price: 15000, defects: '', platforms: ['daangn'] },
]

/** 홈 Empty 상태의 [예시 데이터 채우기] → 시나리오 1~3을 판매 중 목록에 넣는다 */
export function scenarioItems(): Item[] {
  return SCENARIOS.map((s) => ({
    id: newId(),
    title: s.title,
    price: s.price,
    defects: s.defects,
    photos: [],
    platforms: s.platforms,
    status: 'selling',
    soldPlatform: null,
    soldAt: null,
    completedAt: null,
    cleaned: {},
  }))
}

/** 1-01 [예시 데이터 채우기]용 예시 사진 (실제 사진 대신 쓰는 자리표시 이미지) */
export const SAMPLE_PHOTO_URL =
  'data:image/svg+xml;charset=utf-8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><rect width="200" height="200" fill="#EEF2FF"/><g fill="none" stroke="#4F46E5" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"><path d="M50 70h70l15 45H60z"/><circle cx="70" cy="140" r="14"/><circle cx="125" cy="140" r="14"/><path d="M120 70l20-25h15"/></g><text x="100" y="185" font-family="sans-serif" font-size="18" text-anchor="middle" fill="#4F46E5">예시 사진</text></svg>`,
  )
