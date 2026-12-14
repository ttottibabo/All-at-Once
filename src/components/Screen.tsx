import type { ReactNode } from 'react'

type ScreenProps = {
  /** 헤더 제목. 없으면 헤더를 그리지 않는다 */
  title?: string
  /** ← 버튼 동작. 없으면 ← 를 그리지 않는다 */
  onBack?: () => void
  /** 하단 고정 영역(주요 CTA) */
  bottom?: ReactNode
  children: ReactNode
}

/** 440px 중앙 정렬 모바일 카드형 레이아웃 (CLAUDE.md 1절) */
export function Screen({ title, onBack, bottom, children }: ScreenProps) {
  return (
    <div className="mx-auto flex min-h-dvh max-w-[440px] flex-col bg-bg">
      {title !== undefined && (
        <header className="sticky top-0 z-20 flex h-14 items-center gap-1 border-b border-line bg-bg/95 px-2 backdrop-blur">
          {onBack ? (
            <button
              type="button"
              onClick={onBack}
              aria-label="뒤로"
              className="flex h-11 w-11 items-center justify-center rounded-full text-ink hover:bg-line/60"
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M15 5l-7 7 7 7" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          ) : (
            <span className="w-3" />
          )}
          <h1 className="text-[17px] font-bold">{title}</h1>
        </header>
      )}
      <main className={`flex-1 px-5 pt-5 ${bottom ? 'pb-32' : 'pb-10'}`}>{children}</main>
      {bottom && <BottomBar>{bottom}</BottomBar>}
    </div>
  )
}

/** 화면 하단 고정 CTA 영역 */
export function BottomBar({ children }: { children: ReactNode }) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-30">
      <div className="mx-auto max-w-[440px] border-t border-line bg-surface/95 px-5 pt-3 pb-[max(12px,env(safe-area-inset-bottom))] backdrop-blur">
        {children}
      </div>
    </div>
  )
}
