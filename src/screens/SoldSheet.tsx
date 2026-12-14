import { useRef } from 'react'
import type { Item, Platform } from '../types'
import { PLATFORM_DOT, PLATFORM_NAME } from '../lib/platforms'
import { BottomSheet } from '../components/BottomSheet'

type Props = {
  item: Item | null
  onClose: () => void
  onPick: (item: Item, platform: Platform) => void
}

/** 2-02 판매 앱 선택 (바텀시트) — 그 물건을 올린 앱만 노출 */
export function SoldSheet({ item, onClose, onPick }: Props) {
  const picked = useRef(false)
  if (!item) return null
  const pick = (p: Platform) => {
    if (picked.current) return // 중복 탭 무시
    picked.current = true
    onPick(item, p)
  }
  return (
    <BottomSheet open title="어느 앱에서 팔렸나요?" onClose={onClose}>
      <p className="mt-1 text-[14px] text-sub">팔린 앱을 고르면 남은 앱만 정리 목록으로 보여 드려요.</p>
      <p className="mt-3 truncate text-[14px] font-semibold">{item.title}</p>
      <ul className="mt-3 flex flex-col gap-2">
        {item.platforms.map((p) => (
          <li key={p}>
            <button
              type="button"
              onClick={() => pick(p)}
              className="flex min-h-[52px] w-full items-center gap-3 rounded-xl border border-line bg-surface px-4 text-left text-[16px] font-semibold hover:border-primary hover:bg-primary-soft"
            >
              <span className={`h-2.5 w-2.5 rounded-full ${PLATFORM_DOT[p]}`} aria-hidden="true" />
              <span className="flex-1">{PLATFORM_NAME[p]}</span>
              <span className="text-sub" aria-hidden="true">›</span>
            </button>
          </li>
        ))}
      </ul>
    </BottomSheet>
  )
}
