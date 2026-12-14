import { useRef, useState } from 'react'
import type { Draft, Item, Platform } from '../types'
import { PLATFORM_DOT, PLATFORM_NAME } from '../lib/platforms'
import { BottomSheet } from '../components/BottomSheet'
import { Button } from '../components/Button'

type Props = {
  item: Item | null
  onClose: () => void
  onCopy: (draft: Draft) => void
}

/** 0-01 위 바텀시트: 저장된 앱별 초안 다시 보기·복사 (UT-05 · 새 화면 번호 없음) */
export function DraftsSheet({ item, onClose, onCopy }: Props) {
  const drafts = item?.drafts ?? []
  const [tab, setTab] = useState<Platform | undefined>(drafts[0]?.platform)
  const copyLock = useRef(false)
  if (!item || drafts.length === 0) return null

  const current = drafts.find((d) => d.platform === tab) ?? drafts[0]
  const copy = () => {
    if (copyLock.current) return
    copyLock.current = true
    onCopy(current)
    window.setTimeout(() => (copyLock.current = false), 600)
  }

  return (
    <BottomSheet open title={`${item.title} 앱별 초안`} onClose={onClose}>
      <div role="tablist" aria-label="앱별 초안" className="mt-4 flex gap-1 rounded-xl bg-line/60 p-1">
        {drafts.map((d) => {
          const on = d.platform === current.platform
          return (
            <button
              key={d.platform}
              role="tab"
              type="button"
              aria-selected={on}
              onClick={() => setTab(d.platform)}
              className={`flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-lg text-[15px] font-semibold ${on ? 'bg-surface text-ink shadow-sm' : 'text-sub'}`}
            >
              <span className={`h-2 w-2 rounded-full ${PLATFORM_DOT[d.platform]}`} aria-hidden="true" />
              {PLATFORM_NAME[d.platform]}
            </button>
          )
        })}
      </div>

      <section role="tabpanel" aria-label={`${PLATFORM_NAME[current.platform]} 초안`} className="mt-3 rounded-2xl border border-line bg-bg p-4">
        <p className="text-[12px] font-semibold text-sub">제목</p>
        <p className="mt-0.5 text-[17px] font-bold">{current.title}</p>
        <p className="mt-3 text-[12px] font-semibold text-sub">본문</p>
        <div className="mt-1 space-y-1 text-[15px] leading-relaxed">
          {current.sentences.map((s, i) => (
            <p key={i} className={s.kind === 'defect' ? 'underline decoration-warning decoration-2 underline-offset-4' : ''}>
              {s.text}
            </p>
          ))}
        </div>
      </section>

      <Button block className="mt-4" onClick={copy}>
        ⧉ 이 글 복사
      </Button>
      <p className="mt-3 text-[13px] text-sub">ⓘ AI가 만든 초안이에요. 올리기 전에 꼭 확인해 주세요.</p>
    </BottomSheet>
  )
}
