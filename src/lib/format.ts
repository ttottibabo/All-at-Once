/** 120000 → "120,000원" (CLAUDE.md 1절) */
export function formatPrice(price: number): string {
  return `${price.toLocaleString('ko-KR')}원`
}

/** epoch ms → KST "HH:MM" */
export function formatTimeKST(ms: number): string {
  return new Intl.DateTimeFormat('ko-KR', {
    timeZone: 'Asia/Seoul',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(new Date(ms))
}

export function newId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`
}
