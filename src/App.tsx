import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { Draft, DraftInput, Item, Platform } from './types'
import { loadItems, saveItems } from './lib/storage'
import { getAlerts, HOUR } from './lib/alerts'
import { newId } from './lib/format'
import { scenarioItems, SCENARIOS, SAMPLE_PHOTO_URL } from './mocks/scenarios'
import { buildFallbackDrafts, draftToText, generateDrafts, GenerateError, type GenerateFailReason } from './mocks/drafts'
import { ToastProvider, useToast } from './components/Toast'
import { Home } from './screens/Home'
import { Register, EMPTY_FORM, type FormState } from './screens/Register'
import { DraftLoading } from './screens/DraftLoading'
import { DraftResult, MAX_REGEN } from './screens/DraftResult'
import { DraftError } from './screens/DraftError'
import { SoldSheet } from './screens/SoldSheet'
import { Cleanup } from './screens/Cleanup'
import { DraftsSheet } from './screens/DraftsSheet'

type Route =
  | { name: 'home' }
  | { name: 'register' }
  | { name: 'draftLoading' }
  | { name: 'draftResult' }
  | { name: 'draftError'; reason: GenerateFailReason }
  | { name: 'cleanup'; id: string }

type GenKind = 'initial' | 'regen'

function toInput(f: FormState): DraftInput {
  return { title: f.title.trim(), price: Number(f.price), defects: f.defects.trim(), platforms: f.platforms }
}

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    try {
      const ta = document.createElement('textarea')
      ta.value = text
      ta.style.position = 'fixed'
      ta.style.opacity = '0'
      document.body.appendChild(ta)
      ta.select()
      const ok = document.execCommand('copy')
      ta.remove()
      return ok
    } catch {
      return false
    }
  }
}

function AppInner() {
  const toast = useToast()
  const [route, setRoute] = useState<Route>({ name: 'home' })
  const [items, setItems] = useState<Item[]>([])
  const [loading, setLoading] = useState(true)
  const [loadFailed, setLoadFailed] = useState(false)
  // 사진은 저장하지 않고 이번 방문 동안 메모리에만 둔다 (P-02②)
  const [photos, setPhotos] = useState<Record<string, string>>({})
  const [form, setForm] = useState<FormState>(EMPTY_FORM)
  const [forceFail, setForceFail] = useState(false)
  const [now, setNow] = useState(() => Date.now())

  // 등록 흐름 상태 — 메모리에만 둔다 (spec 5-1)
  const [drafts, setDrafts] = useState<Draft[] | null>(null)
  const [filledByFallback, setFilledByFallback] = useState(false)
  // 앱(탭)별 "확인했어요" (UT-04)
  const [confirmed, setConfirmed] = useState<Partial<Record<Platform, boolean>>>({})
  const [regenUsed, setRegenUsed] = useState(0)
  const failStreak = useRef(0)
  const pendingKind = useRef<GenKind>('initial')
  const abortRef = useRef<AbortController | null>(null)

  // 0-01 Loading: localStorage 읽기
  useEffect(() => {
    const res = loadItems()
    setItems(res.items)
    setLoadFailed(!res.ok)
    setLoading(false)
  }, [])

  // 저장 (실패해도 메모리 상태로 계속 동작)
  useEffect(() => {
    if (!loading) saveItems(items)
  }, [items, loading])

  // 홈으로 올 때마다 알림 조건을 다시 계산 (앱을 연 시점에 계산 · P-04③)
  useEffect(() => {
    if (route.name === 'home') setNow(Date.now())
  }, [route])

  const alerts = useMemo(() => getAlerts(items, now), [items, now])

  /* ───────── 체험 도구 ───────── */
  const fillSample = useCallback(() => setItems(scenarioItems()), [])

  const fillSampleForm = useCallback(() => {
    const s = SCENARIOS[0]
    setForm({
      photos: [{ id: 'sample', url: SAMPLE_PHOTO_URL }],
      title: s.title,
      price: String(s.price),
      defects: s.defects,
      platforms: s.platforms,
    })
  }, [])

  const ageSold = useCallback(() => {
    const t = Date.now()
    setItems((prev) => prev.map((it) => (it.status === 'sold' ? { ...it, soldAt: t - 3 * HOUR } : it)))
    setNow(t)
  }, [])

  /* ───────── 1-01 → 2-01 등록 흐름 ───────── */
  const startRegister = () => {
    setForm(EMPTY_FORM)
    setDrafts(null)
    setFilledByFallback(false)
    setConfirmed({})
    setRegenUsed(0)
    failStreak.current = 0
    setRoute({ name: 'register' })
  }

  const fillWithFallback = (input: DraftInput) => {
    setDrafts(buildFallbackDrafts(input))
    setFilledByFallback(true)
    setConfirmed({})
    setRoute({ name: 'draftResult' })
  }

  const runGenerate = (kind: GenKind) => {
    const input = toInput(form)
    pendingKind.current = kind
    abortRef.current?.abort()
    const controller = new AbortController()
    abortRef.current = controller
    setRoute({ name: 'draftLoading' })

    generateDrafts(input, { forceFail, variant: kind === 'regen' ? regenUsed + 1 : 0, signal: controller.signal })
      .then((result) => {
        if (controller.signal.aborted) return
        failStreak.current = 0
        setDrafts(result)
        setFilledByFallback(false)
        setConfirmed({}) // 새 초안이 나오면 모든 앱의 확인 체크가 풀린다
        if (kind === 'regen') setRegenUsed((n) => Math.min(MAX_REGEN, n + 1)) // 실패·취소는 횟수에서 제외
        setRoute({ name: 'draftResult' })
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return
        failStreak.current += 1
        // P-01②: 같은 물건 2회 연속 실패 → 기본 문구로 2-01 채움
        if (failStreak.current >= 2) {
          failStreak.current = 0
          fillWithFallback(input)
          return
        }
        const reason: GenerateFailReason = err instanceof GenerateError ? err.reason : 'fail'
        setRoute({ name: 'draftError', reason })
      })
  }

  const cancelGenerate = () => {
    abortRef.current?.abort()
    setRoute({ name: 'register' })
  }

  const saveItem = () => {
    if (!drafts || !drafts.every((d) => confirmed[d.platform])) return
    const input = toInput(form)
    const id = newId()
    const item: Item = {
      id,
      title: input.title,
      price: input.price,
      defects: input.defects,
      photos: [],
      platforms: input.platforms,
      status: 'selling',
      soldPlatform: null,
      soldAt: null,
      completedAt: null,
      cleaned: {},
      drafts, // 사용자가 고친 그대로 저장 (UT-05)
    }
    setItems((prev) => [item, ...prev])
    if (form.photos[0]) setPhotos((p) => ({ ...p, [id]: form.photos[0].url }))
    setDrafts(null)
    setRoute({ name: 'home' })
    toast('판매를 시작했어요. 각 앱에 글을 붙여 넣어 주세요.')
  }

  /* ───────── 0-01 → 2-02 → 2-03 판매 완료·정리 ───────── */
  const [sheetItemId, setSheetItemId] = useState<string | null>(null)
  const sheetItem = items.find((it) => it.id === sheetItemId) ?? null

  // 홈 [초안 보기·복사] 바텀시트 (UT-05)
  const [draftsItemId, setDraftsItemId] = useState<string | null>(null)
  const draftsItem = items.find((it) => it.id === draftsItemId) ?? null
  const copyDraft = async (d: Draft) => {
    if (await copyText(draftToText(d))) toast('복사했어요')
  }

  const updateItem = (id: string, fn: (it: Item) => Item) => setItems((prev) => prev.map((it) => (it.id === id ? fn(it) : it)))

  const markSold = (item: Item) => {
    // P-04②: 올린 앱이 1개면 시트·체크리스트 없이 바로 정리 완료
    if (item.platforms.length === 1) {
      const t = Date.now()
      updateItem(item.id, (it) => ({ ...it, status: 'done', soldPlatform: it.platforms[0], soldAt: t, completedAt: t }))
      toast('정리를 끝냈어요. 완료 시각을 기록했어요.')
      return
    }
    setSheetItemId(item.id)
  }

  const pickSoldPlatform = (item: Item, platform: Platform) => {
    const remaining = item.platforms.filter((p) => p !== platform)
    const cleaned = Object.fromEntries(remaining.map((p) => [p, false])) as Item['cleaned']
    updateItem(item.id, (it) => ({ ...it, status: 'sold', soldPlatform: platform, soldAt: Date.now(), completedAt: null, cleaned }))
    setSheetItemId(null)
    setRoute({ name: 'cleanup', id: item.id })
  }

  const finishCleanup = (id: string) => {
    updateItem(id, (it) => ({ ...it, status: 'done', completedAt: Date.now() }))
    setRoute({ name: 'home' })
    toast('정리를 끝냈어요. 완료 시각을 기록했어요.')
  }

  const cleanupItem = route.name === 'cleanup' ? items.find((it) => it.id === route.id) : undefined

  return (
    <>
      {route.name === 'home' && (
        <Home
          loading={loading}
          loadFailed={loadFailed}
          items={items}
          alerts={alerts}
          photoOf={(id) => photos[id]}
          onAdd={startRegister}
          onSold={markSold}
          onOpenCleanup={(id) => setRoute({ name: 'cleanup', id })}
          onViewDrafts={setDraftsItemId}
          onFillSample={fillSample}
          onAgeSold={ageSold}
        />
      )}
      {route.name === 'register' && (
        <Register
          form={form}
          onChange={setForm}
          onBack={() => setRoute({ name: 'home' })}
          onSubmit={() => runGenerate('initial')}
          onFillSample={fillSampleForm}
          forceFail={forceFail}
          onToggleFail={setForceFail}
        />
      )}
      {route.name === 'draftLoading' && <DraftLoading onCancel={cancelGenerate} />}
      {route.name === 'draftResult' && drafts && (
        <DraftResult
          drafts={drafts}
          onChangeDraft={(platform, next) => setDrafts((ds) => ds && ds.map((d) => (d.platform === platform ? next : d)))}
          filledByFallback={filledByFallback}
          confirmed={confirmed}
          onConfirm={(platform, v) => setConfirmed((c) => ({ ...c, [platform]: v }))}
          regenUsed={regenUsed}
          onRegen={() => runGenerate('regen')}
          onCopy={async (d) => {
            if (await copyText(draftToText(d))) toast('복사했어요')
          }}
          onSave={saveItem}
          onBack={() => setRoute({ name: 'register' })}
          forceFail={forceFail}
          onToggleFail={setForceFail}
        />
      )}
      {route.name === 'draftError' && (
        <DraftError
          reason={route.reason}
          onRetry={() => runGenerate(pendingKind.current)}
          onManual={() => {
            failStreak.current = 0
            fillWithFallback(toInput(form))
          }}
          onBack={() => setRoute({ name: 'register' })}
          forceFail={forceFail}
          onToggleFail={setForceFail}
        />
      )}
      {route.name === 'home' && (
        <SoldSheet key={`sold-${sheetItemId ?? 'none'}`} item={sheetItem} onClose={() => setSheetItemId(null)} onPick={pickSoldPlatform} />
      )}
      {route.name === 'home' && (
        <DraftsSheet key={`drafts-${draftsItemId ?? 'none'}`} item={draftsItem} onClose={() => setDraftsItemId(null)} onCopy={copyDraft} />
      )}
      {route.name === 'cleanup' && cleanupItem && cleanupItem.status === 'sold' && (
        <Cleanup
          item={cleanupItem}
          onToggle={(p, checked) => updateItem(cleanupItem.id, (it) => ({ ...it, cleaned: { ...it.cleaned, [p]: checked } }))}
          onFinish={() => finishCleanup(cleanupItem.id)}
          onBack={() => setRoute({ name: 'home' })}
        />
      )}
    </>
  )
}

export default function App() {
  return (
    <ToastProvider>
      <AppInner />
    </ToastProvider>
  )
}
