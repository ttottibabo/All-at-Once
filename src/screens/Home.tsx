import { useRef } from 'react'
import type { Item } from '../types'
import type { CleanupAlert } from '../lib/alerts'
import { uncleanedPlatforms, remainingPlatforms } from '../lib/alerts'
import { formatPrice } from '../lib/format'
import { PLATFORM_DOT, PLATFORM_NAME, platformNames } from '../lib/platforms'
import { Screen } from '../components/Screen'
import { Button } from '../components/Button'
import { Thumb } from '../components/Thumb'
import { DemoTools } from '../components/DemoTools'

type Props = {
  loading: boolean
  loadFailed: boolean
  items: Item[]
  alerts: CleanupAlert[]
  photoOf: (id: string) => string | undefined
  onAdd: () => void
  onSold: (item: Item) => void
  onOpenCleanup: (id: string) => void
  onViewDrafts: (id: string) => void
  onFillSample: () => void
  onAgeSold: () => void
}

/** 0-01 홈 · 판매 중 */
export function Home({ loading, loadFailed, items, alerts, photoOf, onAdd, onSold, onOpenCleanup, onViewDrafts, onFillSample, onAgeSold }: Props) {
  const visible = items.filter((it) => it.status !== 'done')
  const sellingCount = visible.filter((it) => it.status === 'selling').length
  const hasSold = visible.some((it) => it.status === 'sold')
  // Active: 중복 탭 무시
  const tapLock = useRef(false)
  const once = (fn: () => void) => () => {
    if (tapLock.current) return
    tapLock.current = true
    fn()
    window.setTimeout(() => (tapLock.current = false), 400)
  }

  const isEmpty = !loading && visible.length === 0

  return (
    <Screen bottom={isEmpty ? undefined : <Button block onClick={onAdd}>+ 물건 올리기</Button>}>
      <h1 className="text-[22px] font-bold">판매 중 {sellingCount}</h1>
      <p className="mt-1 text-[14px] text-sub">한번에판매 · 팔리면 남은 글까지 한 번에 정리</p>

      {loadFailed && (
        <div role="alert" className="mt-4 flex gap-2 rounded-xl border border-error/30 bg-error-soft p-3 text-[14px] text-error">
          <span aria-hidden="true">⚠️</span>
          <span>저장된 목록을 불러오지 못했어요. 이번 방문 동안만 저장돼요.</span>
        </div>
      )}

      {alerts.length > 0 && (
        <ul className="mt-4 flex flex-col gap-2" aria-label="미정리 알림">
          {alerts.map((a) => (
            <li key={a.item.id}>
              <button
                type="button"
                onClick={once(() => onOpenCleanup(a.item.id))}
                data-alert-count={a.count}
                className="flex min-h-11 w-full items-center gap-2 rounded-xl border border-warning/40 bg-warning-soft px-3 py-2.5 text-left text-[14px] font-semibold text-warning"
              >
                <span aria-hidden="true">🔔</span>
                <span className="flex-1">
                  정리 안 한 글 {a.unclean.length}개 · {a.item.title} ({platformNames(a.unclean)})
                </span>
                <span aria-hidden="true">›</span>
              </button>
            </li>
          ))}
        </ul>
      )}

      {loading ? (
        <ul className="mt-5 flex flex-col gap-3" aria-busy="true" aria-label="불러오는 중">
          {[0, 1, 2].map((i) => (
            <li key={i} className="flex animate-pulse gap-3 rounded-2xl bg-surface p-4">
              <div className="h-16 w-16 rounded-lg bg-slate-200" />
              <div className="flex-1 space-y-2 py-1">
                <div className="h-4 w-2/3 rounded bg-slate-200" />
                <div className="h-4 w-1/3 rounded bg-slate-200" />
              </div>
            </li>
          ))}
        </ul>
      ) : isEmpty ? (
        <div className="mt-16 flex flex-col items-center text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary-soft text-3xl" aria-hidden="true">📦</div>
          <p className="mt-4 text-[17px] font-semibold">아직 올린 물건이 없어요</p>
          <Button className="mt-6 w-full max-w-[280px]" onClick={onAdd}>+ 물건 올리기</Button>
        </div>
      ) : (
        <ul className="mt-5 flex flex-col gap-3">
          {visible.map((item) => {
            const sold = item.status === 'sold'
            const total = remainingPlatforms(item).length
            const done = total - uncleanedPlatforms(item).length
            return (
              <li key={item.id} className="rounded-2xl border border-line bg-surface p-4 shadow-sm">
                <div className="flex gap-3">
                  <Thumb src={photoOf(item.id)} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[16px] font-semibold">{item.title}</p>
                    <p className="mt-0.5 text-[16px] font-bold">{formatPrice(item.price)}</p>
                    <ul className="mt-1.5 flex flex-wrap gap-1.5" aria-label="올린 앱">
                      {item.platforms.map((p) => (
                        <li key={p} className="inline-flex items-center gap-1 rounded-full bg-bg px-2 py-0.5 text-[12px] text-sub">
                          <span className={`h-1.5 w-1.5 rounded-full ${PLATFORM_DOT[p]}`} aria-hidden="true" />
                          {PLATFORM_NAME[p]}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
                {sold ? (
                  <div className="mt-3 flex items-center justify-between gap-2 border-t border-line pt-3">
                    <span className="text-[14px] font-semibold text-warning">🧹 정리 중 {done}/{total}</span>
                    <Button variant="secondary" onClick={once(() => onOpenCleanup(item.id))}>정리 계속하기</Button>
                  </div>
                ) : (
                  <div className={`mt-3 grid gap-2 ${item.drafts?.length ? 'grid-cols-2' : 'grid-cols-1'}`}>
                    {/* 저장된 초안이 있을 때만 (UT-05) */}
                    {!!item.drafts?.length && (
                      <Button variant="secondary" className="whitespace-nowrap px-2" onClick={once(() => onViewDrafts(item.id))}>
                        초안 보기·복사
                      </Button>
                    )}
                    <Button variant="secondary" onClick={once(() => onSold(item))}>
                      판매 완료
                    </Button>
                  </div>
                )}
              </li>
            )
          })}
        </ul>
      )}

      <DemoTools
        onFillSample={isEmpty ? onFillSample : undefined}
        onAgeSold={onAgeSold}
        ageDisabled={!hasSold}
      />
    </Screen>
  )
}
