import { useRef, useState, type ReactNode } from 'react'
import type { Platform } from '../types'
import { PLATFORMS, PLATFORM_DOT, PLATFORM_NAME } from '../lib/platforms'
import { Screen } from '../components/Screen'
import { Button } from '../components/Button'
import { DemoTools } from '../components/DemoTools'

export type Photo = { id: string; url: string }

export type FormState = {
  photos: Photo[]
  title: string
  /** 숫자만 (예: "120000") */
  price: string
  defects: string
  platforms: Platform[]
}

export const EMPTY_FORM: FormState = { photos: [], title: '', price: '', defects: '', platforms: [] }

export const MAX_PHOTO_BYTES = 10 * 1024 * 1024

export function isFormValid(f: FormState): boolean {
  return f.photos.length > 0 && f.title.trim() !== '' && Number(f.price) > 0 && f.defects.trim() !== '' && f.platforms.length > 0
}

type Field = 'photos' | 'title' | 'price' | 'defects' | 'platforms'

type Props = {
  form: FormState
  onChange: (next: FormState) => void
  onBack: () => void
  onSubmit: () => void
  onFillSample: () => void
  forceFail: boolean
  onToggleFail: (v: boolean) => void
}

/** 1-01 물건 올리기 */
export function Register({ form, onChange, onBack, onSubmit, onFillSample, forceFail, onToggleFail }: Props) {
  const [touched, setTouched] = useState<Partial<Record<Field, boolean>>>({})
  const [photoError, setPhotoError] = useState(false)
  const [loadingPhotos, setLoadingPhotos] = useState<string[]>([])
  const [submitting, setSubmitting] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  const touch = (f: Field) => setTouched((t) => ({ ...t, [f]: true }))
  const set = <K extends keyof FormState>(key: K, value: FormState[K]) => onChange({ ...form, [key]: value })

  const missing: Record<Field, boolean> = {
    photos: form.photos.length === 0,
    title: form.title.trim() === '',
    price: !(Number(form.price) > 0),
    defects: form.defects.trim() === '',
    platforms: form.platforms.length === 0,
  }
  const showReq = (f: Field) => touched[f] && missing[f]
  const valid = isFormValid(form)
  // 버튼이 꺼져 있을 때 남은 필수 칸 안내 (UT-07) — 화면 순서대로
  const FIELD_LABEL: Record<Field, string> = { photos: '사진', title: '제목', price: '가격', defects: '하자·구성품', platforms: '올릴 앱' }
  const missingLabels = (['photos', 'title', 'price', 'defects', 'platforms'] as Field[]).filter((f) => missing[f]).map((f) => FIELD_LABEL[f])

  const addPhotos = (files: FileList | null) => {
    if (!files || files.length === 0) return
    touch('photos')
    const accepted: Photo[] = []
    let tooBig = false
    for (const file of Array.from(files)) {
      if (file.size > MAX_PHOTO_BYTES) {
        tooBig = true
        continue
      }
      // 미리보기만 하고 저장하지 않는다 (P-02②)
      accepted.push({ id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, url: URL.createObjectURL(file) })
    }
    setPhotoError(tooBig)
    if (accepted.length) {
      setLoadingPhotos((l) => [...l, ...accepted.map((p) => p.id)])
      set('photos', [...form.photos, ...accepted])
    }
    if (fileRef.current) fileRef.current.value = ''
  }

  const togglePlatform = (p: Platform) => {
    touch('platforms')
    const has = form.platforms.includes(p)
    set('platforms', has ? form.platforms.filter((x) => x !== p) : PLATFORMS.filter((x) => x === p || form.platforms.includes(x)))
  }

  const submit = () => {
    if (!valid || submitting) return
    setSubmitting(true) // 누르는 즉시 비활성 (AC-M1-1)
    onSubmit()
  }

  return (
    <Screen
      title="물건 올리기 · 1/2"
      onBack={onBack}
      bottom={
        <>
          {!valid && missingLabels.length > 0 && (
            <p aria-live="polite" className="mb-2 flex items-center justify-center gap-1 text-center text-[13px] font-medium text-sub">
              <span aria-hidden="true">✎</span>
              {missingLabels.join('·')} {missingLabels.length}칸을 채워 주세요
            </p>
          )}
          <Button block disabled={!valid || submitting} onClick={submit}>
            앱별 초안 만들기
          </Button>
        </>
      }
    >
      {/* 사진 */}
      <FieldBlock label="사진" hint="최소 1장 · 10MB 이하" error={showReq('photos') ? '필수 항목이에요' : photoError ? '사진이 너무 커요 (10MB 이하)' : undefined}>
        <div className="flex gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="flex h-20 w-20 shrink-0 flex-col items-center justify-center rounded-xl border-2 border-dashed border-line bg-surface text-sub hover:border-primary hover:text-primary"
          >
            <span className="text-2xl leading-none" aria-hidden="true">+</span>
            <span className="mt-1 text-[12px]">사진 {form.photos.length}</span>
          </button>
          <input ref={fileRef} type="file" accept="image/*" multiple className="sr-only" aria-label="사진 추가" onChange={(e) => addPhotos(e.target.files)} />
          {form.photos.map((p, i) => (
            <div key={p.id} className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-slate-200">
              {loadingPhotos.includes(p.id) && <div className="absolute inset-0 animate-pulse bg-slate-200" aria-label="미리보기 만드는 중" />}
              <img
                src={p.url}
                alt={`사진 ${i + 1}`}
                className="h-full w-full object-cover"
                onLoad={() => setLoadingPhotos((l) => l.filter((x) => x !== p.id))}
                onError={() => setLoadingPhotos((l) => l.filter((x) => x !== p.id))}
              />
              <button
                type="button"
                aria-label={`사진 ${i + 1} 빼기`}
                onClick={() => {
                  touch('photos')
                  set('photos', form.photos.filter((x) => x.id !== p.id))
                }}
                className="absolute top-0 right-0 flex h-8 w-8 items-center justify-center rounded-bl-lg bg-ink/70 text-white"
              >
                ×
              </button>
            </div>
          ))}
        </div>
      </FieldBlock>

      {/* 제목 */}
      <FieldBlock label="제목" htmlFor="f-title" error={showReq('title') ? '필수 항목이에요' : undefined}>
        <input
          id="f-title"
          value={form.title}
          onChange={(e) => set('title', e.target.value)}
          onBlur={() => touch('title')}
          placeholder="예: 유모차 (절반 접이식)"
          className={inputCls(showReq('title'))}
        />
      </FieldBlock>

      {/* 가격 */}
      <FieldBlock label="가격" hint="직접 입력, AI가 정하지 않음" htmlFor="f-price" error={showReq('price') ? '필수 항목이에요' : undefined}>
        <div className="relative">
          <input
            id="f-price"
            inputMode="numeric"
            value={form.price ? Number(form.price).toLocaleString('ko-KR') : ''}
            onChange={(e) => set('price', e.target.value.replace(/[^0-9]/g, '').replace(/^0+/, '').slice(0, 10))}
            onBlur={() => touch('price')}
            placeholder="0"
            className={`${inputCls(showReq('price'))} pr-10 text-right`}
          />
          <span className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-[15px] text-sub">원</span>
        </div>
      </FieldBlock>

      {/* 하자·구성품 */}
      <FieldBlock label="하자·구성품" hint="꼭 적어 주세요" htmlFor="f-defects" error={showReq('defects') ? '필수 항목이에요' : undefined}>
        <textarea
          id="f-defects"
          rows={3}
          value={form.defects}
          onChange={(e) => set('defects', e.target.value)}
          onBlur={() => touch('defects')}
          placeholder="예: 바퀴 작은 흠집 · 레인커버 포함"
          className={`${inputCls(showReq('defects'))} py-3`}
        />
      </FieldBlock>

      {/* 올릴 앱 */}
      <FieldBlock label="올릴 앱" hint="1개 이상" error={showReq('platforms') ? '필수 항목이에요' : undefined}>
        <div className="grid grid-cols-3 gap-2" role="group" aria-label="올릴 앱">
          {PLATFORMS.map((p) => {
            const on = form.platforms.includes(p)
            return (
              <label
                key={p}
                className={`flex min-h-12 cursor-pointer items-center justify-center gap-1.5 rounded-xl border text-[15px] font-semibold ${on ? 'border-primary bg-primary-soft text-primary' : 'border-line bg-surface text-ink'}`}
              >
                <input type="checkbox" className="sr-only" checked={on} onChange={() => togglePlatform(p)} />
                <span aria-hidden="true">{on ? '✓' : <span className={`inline-block h-2 w-2 rounded-full ${PLATFORM_DOT[p]}`} />}</span>
                {PLATFORM_NAME[p]}
              </label>
            )
          })}
        </div>
      </FieldBlock>

      <DemoTools onFillSample={onFillSample} forceFail={forceFail} onToggleFail={onToggleFail} />
    </Screen>
  )
}

function inputCls(err?: boolean) {
  return `min-h-12 w-full rounded-xl border bg-surface px-4 text-[16px] outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 ${err ? 'border-error' : 'border-line'}`
}

function FieldBlock({ label, hint, htmlFor, error, children }: { label: string; hint?: string; htmlFor?: string; error?: string; children: ReactNode }) {
  return (
    <div className="mb-6">
      <div className="mb-2 flex items-baseline gap-2">
        <label htmlFor={htmlFor} className="text-[15px] font-semibold">
          {label} <span className="text-error" aria-hidden="true">*</span>
        </label>
        {hint && <span className="text-[13px] text-sub">{hint}</span>}
      </div>
      {children}
      {error && (
        <p role="alert" className="mt-1.5 flex items-center gap-1 text-[13px] font-medium text-error">
          <span aria-hidden="true">⚠</span>
          {error}
        </p>
      )}
    </div>
  )
}
