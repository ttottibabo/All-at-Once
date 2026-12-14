import type { Item } from '../types'

/**
 * localStorage 저장소 (P-02①)
 * - 서버 전송 없음
 * - 읽기·쓰기는 모두 try/catch. 실패하면 호출한 쪽이 메모리 상태로 계속 동작한다.
 */
const KEY = 'hanbeonpanmae.items.v1'

export type LoadResult = { items: Item[]; ok: boolean }

export function loadItems(): LoadResult {
  try {
    const raw = window.localStorage.getItem(KEY)
    if (!raw) return { items: [], ok: true }
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return { items: [], ok: false }
    return { items: parsed.filter(isItem), ok: true }
  } catch {
    return { items: [], ok: false }
  }
}

export function saveItems(items: Item[]): boolean {
  try {
    // 사진은 저장하지 않는다 (P-02②)
    const toSave = items.map((it) => ({ ...it, photos: [] }))
    window.localStorage.setItem(KEY, JSON.stringify(toSave))
    return true
  } catch {
    return false
  }
}

function isItem(v: unknown): v is Item {
  if (!v || typeof v !== 'object') return false
  const o = v as Record<string, unknown>
  return (
    typeof o.id === 'string' &&
    typeof o.title === 'string' &&
    typeof o.price === 'number' &&
    Array.isArray(o.platforms) &&
    (o.status === 'selling' || o.status === 'sold' || o.status === 'done')
  )
}
