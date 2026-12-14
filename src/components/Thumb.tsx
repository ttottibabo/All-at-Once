/** 물건 사진 썸네일. 사진은 저장하지 않으므로 없으면 회색 자리표시 (P-02②) */
export function Thumb({ src, size = 64 }: { src?: string; size?: number }) {
  return (
    <div
      className="flex shrink-0 items-center justify-center overflow-hidden rounded-lg bg-slate-200"
      style={{ width: size, height: size }}
    >
      {src ? (
        <img src={src} alt="" className="h-full w-full object-cover" />
      ) : (
        <svg width={size * 0.4} height={size * 0.4} viewBox="0 0 24 24" fill="none" aria-label="사진 없음">
          <rect x="3" y="5" width="18" height="14" rx="2" stroke="#94A3B8" strokeWidth="1.8" />
          <circle cx="9" cy="10" r="1.8" fill="#94A3B8" />
          <path d="M4 17l5-5 4 4 3-3 4 4" stroke="#94A3B8" strokeWidth="1.8" strokeLinejoin="round" />
        </svg>
      )}
    </div>
  )
}
