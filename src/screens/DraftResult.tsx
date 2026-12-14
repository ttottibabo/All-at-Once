import { useEffect, useRef, useState } from 'react'
import type { Draft, Platform } from '../types'
import { PLATFORM_DOT, PLATFORM_NAME } from '../lib/platforms'
import { Screen } from '../components/Screen'
import { Button } from '../components/Button'
import { DemoTools } from '../components/DemoTools'

export const MAX_REGEN = 3

type Props = {
  drafts: Draft[]
  onChangeDraft: (platform: Platform, next: Draft) => void
  filledByFallback: boolean
  /** 앱(탭)별 "확인했어요" (UT-04) */
  confirmed: Partial<Record<Platform, boolean>>
  onConfirm: (platform: Platform, v: boolean) => void
  regenUsed: number
  onRegen: () => void
  onCopy: (draft: Draft) => void
  onSave: () => void
  onBack: () => void
  forceFail: boolean
  onToggleFail: (v: boolean) => void
}

/** 2-01 앱별 초안 결과 (Day 10 스토리보드) */
export function DraftResult(props: Props) {
  const { drafts, onChangeDraft, filledByFallback, confirmed, onConfirm, regenUsed, onRegen, onCopy, onSave, onBack, forceFail, onToggleFail } = props
  const [tab, setTab] = useState<Platform>(drafts[0].platform)
  const [saving, setSaving] = useState(false)
  const [regenerating, setRegenerating] = useState(false)
  const copyLock = useRef(false)

  const current = drafts.find((d) => d.platform === tab) ?? drafts[0]
  const regenLeft = MAX_REGEN - regenUsed
  const confirmedCount = drafts.filter((d) => confirmed[d.platform]).length
  const allConfirmed = confirmedCount === drafts.length // 모든 앱을 확인해야 저장 가능 (P-01⑤)
  const currentConfirmed = !!confirmed[current.platform]

  const save = () => {
    if (!allConfirmed || saving) return
    setSaving(true) // 누르는 즉시 비활성
    onSave()
  }
  const regen = () => {
    if (regenLeft <= 0 || regenerating) return
    setRegenerating(true)
    onRegen()
  }
  const copy = () => {
    if (copyLock.current) return
    copyLock.current = true
    onCopy(current)
    window.setTimeout(() => (copyLock.current = false), 600)
  }

  const editSentence = (i: number, text: string) =>
    onChangeDraft(current.platform, { ...current, sentences: current.sentences.map((s, j) => (j === i ? { ...s, text } : s)) })

  return (
    <Screen
      title="앱별 초안 · 2/2"
      onBack={onBack}
      bottom={
        <Button block disabled={!allConfirmed || saving} onClick={save}>
          저장하고 판매 시작
        </Button>
      }
    >
      {filledByFallback && (
        <div role="status" className="mb-4 flex items-center gap-2 rounded-xl border-2 border-dashed border-warning/50 bg-warning-soft px-3 py-2.5 text-[14px] font-semibold text-warning">
          <span aria-hidden="true">ℹ️</span>
          AI 초안 대신 기본 문구로 채웠어요
        </div>
      )}

      {/* 앱 탭: 1-01에서 고른 앱만, 탭 전환 시 재생성 없음 */}
      <div role="tablist" aria-label="앱별 초안" className="flex gap-1 rounded-xl bg-line/60 p-1">
        {drafts.map((d) => {
          const on = d.platform === tab
          const ok = !!confirmed[d.platform]
          return (
            <button
              key={d.platform}
              role="tab"
              type="button"
              aria-selected={on}
              aria-label={`${PLATFORM_NAME[d.platform]}${ok ? ' · 확인했어요' : ''}`}
              onClick={() => setTab(d.platform)}
              className={`flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-lg text-[15px] font-semibold ${on ? 'bg-surface text-ink shadow-sm' : 'text-sub'}`}
            >
              {ok ? (
                <span className="font-bold text-success" aria-hidden="true">✓</span>
              ) : (
                <span className={`h-2 w-2 rounded-full ${PLATFORM_DOT[d.platform]}`} aria-hidden="true" />
              )}
              {PLATFORM_NAME[d.platform]}
            </button>
          )
        })}
      </div>

      {/* 초안 카드 */}
      <section role="tabpanel" aria-label={`${PLATFORM_NAME[current.platform]} 초안`} className="mt-4 rounded-2xl border border-line bg-surface p-4 shadow-sm">
        {current.isFallback && !filledByFallback && (
          <p className="mb-2 text-[12px] font-semibold text-warning">ℹ️ 기본 문구</p>
        )}
        <p className="text-[12px] font-semibold text-sub">제목</p>
        <Editable
          key={`${current.platform}-title-${current.title}`}
          value={current.title}
          onCommit={(title) => onChangeDraft(current.platform, { ...current, title })}
          className="text-[17px] font-bold"
          label="제목 고치기"
        />
        <p className="mt-4 text-[12px] font-semibold text-sub">본문</p>
        <div className="mt-1 space-y-1">
          {current.sentences.map((s, i) => (
            <Editable
              key={`${current.platform}-${i}-${s.text}`}
              value={s.text}
              onCommit={(t) => editSentence(i, t)}
              className={`text-[15px] leading-relaxed ${s.kind === 'defect' ? 'underline decoration-warning decoration-2 underline-offset-4' : ''}`}
              label={s.kind === 'defect' ? '하자 문장 고치기' : '문장 고치기'}
            />
          ))}
        </div>
        <p className="mt-3 flex items-center gap-1 text-[13px] text-sub">
          <span aria-hidden="true">✏️</span>문장을 누르면 바로 고칠 수 있어요
        </p>
      </section>

      {/* 확인 필요 */}
      <div className="mt-4 rounded-2xl border border-warning/40 bg-warning-soft p-4">
        <p className="flex gap-1.5 text-[14px] font-semibold text-warning">
          <span aria-hidden="true">⚠️</span>확인 필요: 하자·가격이 입력값과 같은지 체크해 주세요
        </p>
        <label className="mt-3 flex min-h-11 cursor-pointer items-center gap-3 rounded-xl bg-surface px-3">
          <input
            type="checkbox"
            checked={currentConfirmed}
            onChange={(e) => onConfirm(current.platform, e.target.checked)}
            className="h-5 w-5 accent-primary"
          />
          <span className="flex-1 text-[15px] font-semibold">확인했어요</span>
          <span className="text-[13px] text-sub">{PLATFORM_NAME[current.platform]}</span>
        </label>
        {drafts.length > 1 && (
          <p className="mt-2 text-[13px] text-sub">
            확인한 앱 {confirmedCount}/{drafts.length}
          </p>
        )}
      </div>

      {/* 다시 만들기 · 복사 */}
      <div className="mt-4 grid grid-cols-2 gap-2">
        <Button variant="secondary" className="whitespace-nowrap px-2 text-[14px]" onClick={regen} disabled={regenLeft <= 0 || regenerating}>
          ↻ 다시 만들기 · {regenLeft}번 남음
        </Button>
        <Button variant="secondary" className="whitespace-nowrap px-2 text-[14px]" onClick={copy}>
          ⧉ 이 글 복사
        </Button>
      </div>
      {regenLeft <= 0 && <p className="mt-2 text-[13px] text-sub">이 물건은 다시 만들기를 다 썼어요</p>}

      <p className="mt-4 rounded-xl bg-bg text-[13px] text-sub">ⓘ AI가 만든 초안이에요. 올리기 전에 꼭 확인해 주세요.</p>

      <DemoTools forceFail={forceFail} onToggleFail={onToggleFail} />
    </Screen>
  )
}

/** 문장 탭 → 그 자리에서 수정 */
function Editable({ value, onCommit, className, label }: { value: string; onCommit: (v: string) => void; className: string; label: string }) {
  const [editing, setEditing] = useState(false)
  const [text, setText] = useState(value)
  const ref = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    if (editing && ref.current) {
      ref.current.focus()
      ref.current.style.height = `${ref.current.scrollHeight}px`
    }
  }, [editing])

  const commit = () => {
    setEditing(false)
    const t = text.trim()
    if (t && t !== value) onCommit(t)
    else setText(value)
  }

  if (editing) {
    return (
      <textarea
        ref={ref}
        aria-label={label}
        value={text}
        rows={1}
        onChange={(e) => {
          setText(e.target.value.replace(/\n/g, ''))
          e.target.style.height = 'auto'
          e.target.style.height = `${e.target.scrollHeight}px`
        }}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault()
            commit()
          }
          if (e.key === 'Escape') {
            setText(value)
            setEditing(false)
          }
        }}
        className={`block w-full resize-none rounded-md border border-primary bg-primary-soft/40 px-1.5 py-0.5 outline-none ${className}`}
      />
    )
  }
  return (
    <button
      type="button"
      aria-label={`${label}: ${value}`}
      onClick={() => setEditing(true)}
      className={`block w-full rounded-md px-1.5 py-0.5 text-left hover:bg-primary-soft/60 ${className}`}
    >
      {value}
    </button>
  )
}
