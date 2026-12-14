import { useState } from 'react'
import type { Item, Platform } from '../types'
import { remainingPlatforms } from '../lib/alerts'
import { formatTimeKST } from '../lib/format'
import { PLATFORM_DOT, PLATFORM_NAME, PLATFORM_URL } from '../lib/platforms'
import { Screen } from '../components/Screen'
import { Button } from '../components/Button'

type Props = {
  item: Item
  onToggle: (platform: Platform, checked: boolean) => void
  onFinish: () => void
  onBack: () => void
}

/** 2-03 정리 체크리스트 — 팔린 앱을 뺀 나머지 앱만 (P-04①) */
export function Cleanup({ item, onToggle, onFinish, onBack }: Props) {
  const remaining = remainingPlatforms(item)
  const checkedCount = remaining.filter((p) => item.cleaned[p]).length
  const left = remaining.length - checkedCount
  const allChecked = left === 0
  const [finishing, setFinishing] = useState(false)
  const [blocked, setBlocked] = useState<Partial<Record<Platform, boolean>>>({})

  // 서비스는 글을 올리거나 지우지 않는다. 웹사이트를 새 탭으로 여는 것만 한다 (P-02④)
  const openApp = (p: Platform) => {
    const w = window.open(PLATFORM_URL[p], '_blank')
    if (w) {
      w.opener = null
    } else {
      setBlocked((b) => ({ ...b, [p]: true })) // 팝업 차단 → 링크 문구 노출 (AC-01-3)
    }
  }

  const finish = () => {
    if (!allChecked || finishing) return
    setFinishing(true)
    onFinish()
  }

  return (
    <Screen
      title="남은 글 정리"
      onBack={onBack}
      bottom={
        <Button block disabled={!allChecked || finishing} onClick={finish}>
          정리 끝내기 ({checkedCount}/{remaining.length})
        </Button>
      }
    >
      <section className="rounded-2xl border border-success/30 bg-success-soft p-4">
        <p className="flex items-center gap-1.5 text-[15px] font-bold text-success">
          <span aria-hidden="true">✓</span>
          {item.title} · {item.soldPlatform ? PLATFORM_NAME[item.soldPlatform] : ''}에서 판매 완료
        </p>
        {item.soldAt !== null && <p className="mt-1 text-[13px] text-sub">{formatTimeKST(item.soldAt)} 기록됨</p>}
      </section>

      <h2 className="mt-6 text-[17px] font-bold">아직 남아 있는 글 {left}개</h2>

      <ul className="mt-3 flex flex-col gap-3">
        {remaining.map((p) => {
          const checked = !!item.cleaned[p]
          return (
            <li key={p} className={`rounded-2xl border bg-surface p-4 ${checked ? 'border-success/40' : 'border-line'}`}>
              <div className="flex items-center gap-2">
                <span className={`h-2.5 w-2.5 rounded-full ${PLATFORM_DOT[p]}`} aria-hidden="true" />
                <span className="flex-1 text-[16px] font-semibold">{PLATFORM_NAME[p]}</span>
                <Button variant="secondary" onClick={() => openApp(p)}>
                  앱 열기 ↗
                </Button>
              </div>
              {blocked[p] && (
                <p className="mt-2 text-[13px] text-sub">
                  새 탭이 열리지 않았어요.{' '}
                  <a href={PLATFORM_URL[p]} target="_blank" rel="noopener noreferrer" className="font-semibold text-primary underline">
                    {PLATFORM_NAME[p]} 웹사이트 열기
                  </a>
                </p>
              )}
              <label className="mt-3 flex min-h-11 cursor-pointer items-center gap-3 rounded-xl bg-bg px-3">
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={(e) => onToggle(p, e.target.checked)}
                  className="h-5 w-5 accent-success"
                />
                <span className={`text-[15px] font-semibold ${checked ? 'text-success' : ''}`}>
                  {PLATFORM_NAME[p]} 정리했어요{checked ? ' ✓' : ''}
                </span>
              </label>
            </li>
          )
        })}
      </ul>

      <div className="mt-6 space-y-1.5 rounded-xl bg-bg text-[13px] text-sub">
        <p>🔔 3시간 안에 체크하지 않으면 알림을 보내 드려요.</p>
        <p>ⓘ 한번에판매는 앱의 글을 대신 지우지 않아요.</p>
      </div>
    </Screen>
  )
}
