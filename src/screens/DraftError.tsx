import { useState } from 'react'
import type { GenerateFailReason } from '../mocks/drafts'
import { Screen } from '../components/Screen'
import { Button } from '../components/Button'
import { DemoTools } from '../components/DemoTools'

type Props = {
  reason: GenerateFailReason
  onRetry: () => void
  onManual: () => void
  onBack: () => void
  forceFail: boolean
  onToggleFail: (v: boolean) => void
}

/** 2-01-ERR 앱별 초안 · 실패 (P-01①: 자동 재시도 없음) */
export function DraftError({ reason, onRetry, onManual, onBack, forceFail, onToggleFail }: Props) {
  const [busy, setBusy] = useState(false)
  const once = (fn: () => void) => () => {
    if (busy) return
    setBusy(true)
    fn()
  }
  const offline = reason === 'offline'

  return (
    <Screen
      title="앱별 초안 · 2/2"
      onBack={onBack}
      bottom={
        <Button block disabled>
          저장하고 판매 시작
        </Button>
      }
    >
      <div role="alert" className="flex flex-col items-center pt-12 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-error-soft text-3xl" aria-hidden="true">
          {offline ? '📶' : '⚠️'}
        </div>
        <p className="mt-5 text-[18px] font-bold text-error">{offline ? '인터넷 연결이 불안정해요' : '초안을 못 만들었어요'}</p>
      </div>
      <div className="mx-auto mt-8 flex max-w-[300px] flex-col gap-2">
        <Button onClick={once(onRetry)} disabled={busy}>
          ↻ 다시 시도
        </Button>
        <Button variant="secondary" onClick={once(onManual)} disabled={busy}>
          ✏️ 직접 쓰기
        </Button>
      </div>
      <DemoTools forceFail={forceFail} onToggleFail={onToggleFail} />
    </Screen>
  )
}
