import type { Platform } from '../types'

export const PLATFORMS: Platform[] = ['daangn', 'bunjang', 'joongna']

export const PLATFORM_NAME: Record<Platform, string> = {
  daangn: '당근',
  bunjang: '번개장터',
  joongna: '중고나라',
}

/** [앱 열기] 링크 (spec 7절) — 웹사이트를 새 탭으로 여는 것만 한다 */
export const PLATFORM_URL: Record<Platform, string> = {
  daangn: 'https://www.daangn.com',
  bunjang: 'https://m.bunjang.co.kr',
  joongna: 'https://web.joongna.com',
}

/** 앱 구분용 작은 색 점 (색만으로 구분하지 않도록 항상 이름과 함께 쓴다) */
export const PLATFORM_DOT: Record<Platform, string> = {
  daangn: 'bg-[#FF6F0F]',
  bunjang: 'bg-[#D80C18]',
  joongna: 'bg-[#0DCC5A]',
}

export function platformNames(list: Platform[]): string {
  return list.map((p) => PLATFORM_NAME[p]).join('·')
}
