/**
 * 체험 도구 영역 (CLAUDE.md 6절)
 * 실제 기능과 헷갈리지 않게 회색 점선 박스로 구분한다. 화면마다 필요한 도구만 보여 준다.
 */
type Props = {
  onFillSample?: () => void
  forceFail?: boolean
  onToggleFail?: (next: boolean) => void
  onAgeSold?: () => void
  ageDisabled?: boolean
}

export function DemoTools({ onFillSample, forceFail, onToggleFail, onAgeSold, ageDisabled }: Props) {
  return (
    <section aria-label="체험 도구" className="mt-8 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 p-4">
      <p className="text-[13px] font-semibold text-sub">🧪 체험 도구 <span className="font-normal">· 시연용, 실제 기능 아님</span></p>
      <div className="mt-3 flex flex-col gap-2">
        {onFillSample && (
          <button
            type="button"
            onClick={onFillSample}
            className="min-h-11 rounded-lg border border-slate-300 bg-white px-3 text-left text-[14px] font-medium text-sub hover:bg-slate-100"
          >
            예시 데이터 채우기
          </button>
        )}
        {onToggleFail && (
          <label className="flex min-h-11 cursor-pointer items-center justify-between gap-3 rounded-lg border border-slate-300 bg-white px-3 text-[14px] font-medium text-sub">
            <span>오류 Fallback 체험 <span className="text-[12px] font-normal">({forceFail ? '켜짐: 초안 생성이 실패해요' : '꺼짐'})</span></span>
            <input
              type="checkbox"
              role="switch"
              checked={!!forceFail}
              onChange={(e) => onToggleFail(e.target.checked)}
              className="h-5 w-5 accent-slate-600"
            />
          </label>
        )}
        {onAgeSold && (
          <button
            type="button"
            onClick={onAgeSold}
            disabled={ageDisabled}
            className="min-h-11 rounded-lg border border-slate-300 bg-white px-3 text-left text-[14px] font-medium text-sub hover:bg-slate-100 disabled:opacity-50"
          >
            3시간 지난 것으로 보기
            {ageDisabled && <span className="block text-[12px] font-normal">정리 중인 물건이 있을 때 쓸 수 있어요</span>}
          </button>
        )}
      </div>
    </section>
  )
}
