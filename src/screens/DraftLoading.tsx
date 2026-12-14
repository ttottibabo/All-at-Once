import { useEffect, useState } from 'react'
import { Screen } from '../components/Screen'
import { Button } from '../components/Button'
import { MOCK_DELAY_MS } from '../mocks/drafts'

const STEPS = ['① 사진을 보고 있어요', '② 앱별로 글을 쓰고 있어요', '③ 거의 다 됐어요']
/** 실제 규칙은 3·8·15초. Mock 모드에서는 2.5초 안에 3단계를 순서대로 보여 준다 */
const STEP_AT = [0, MOCK_DELAY_MS / 3, (MOCK_DELAY_MS * 2) / 3]
const CANCEL_AFTER_MS = 2000

/** 2-01-L 앱별 초안 · 대기 */
export function DraftLoading({ onCancel }: { onCancel: () => void }) {
  const [step, setStep] = useState(0)
  const [showCancel, setShowCancel] = useState(false)
  const [cancelling, setCancelling] = useState(false)

  useEffect(() => {
    const timers = STEP_AT.slice(1).map((ms, i) => window.setTimeout(() => setStep(i + 1), ms))
    timers.push(window.setTimeout(() => setShowCancel(true), CANCEL_AFTER_MS))
    return () => timers.forEach((t) => window.clearTimeout(t))
  }, [])

  const cancel = () => {
    if (cancelling) return
    setCancelling(true)
    onCancel()
  }

  return (
    <Screen
      title="앱별 초안 · 2/2"
      onBack={cancel}
      bottom={
        <Button block disabled>
          저장하고 판매 시작
        </Button>
      }
    >
      <div className="flex flex-col items-center pt-14 text-center" aria-busy="true">
        <div className="h-14 w-14 animate-spin rounded-full border-4 border-primary-soft border-t-primary" aria-hidden="true" />
        <p className="mt-6 text-[18px] font-bold" aria-live="polite">
          {STEPS[step]}
        </p>
        <div
          className="mt-5 h-2 w-full max-w-[280px] overflow-hidden rounded-full bg-line"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={3}
          aria-valuenow={step + 1}
          aria-label={`${step + 1}/3 단계`}
        >
          <div className="h-full rounded-full bg-primary transition-[width] duration-500" style={{ width: `${((step + 1) / 3) * 100}%` }} />
        </div>
        <ol className="mt-6 space-y-1.5 text-left text-[14px]">
          {STEPS.map((s, i) => (
            <li key={s} className={i <= step ? 'font-semibold text-ink' : 'text-slate-400'}>
              {i < step ? '✓ ' : ''}
              {s}
            </li>
          ))}
        </ol>
        <div className="mt-8 h-11">
          {showCancel && (
            <Button variant="secondary" onClick={cancel} disabled={cancelling}>
              취소
            </Button>
          )}
        </div>
      </div>
    </Screen>
  )
}
