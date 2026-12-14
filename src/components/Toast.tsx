import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'

const ToastContext = createContext<(message: string) => void>(() => {})

/** 하단 토스트 2초 (CLAUDE.md 4절) */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [message, setMessage] = useState<string | null>(null)
  const [seq, setSeq] = useState(0)
  const timer = useRef<number | undefined>(undefined)

  const show = useCallback((text: string) => {
    setMessage(text)
    setSeq((n) => n + 1)
  }, [])

  useEffect(() => {
    if (message === null) return
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setMessage(null), 2000)
    return () => window.clearTimeout(timer.current)
  }, [message, seq])

  return (
    <ToastContext.Provider value={show}>
      {children}
      <div aria-live="polite" role="status" className="pointer-events-none fixed inset-x-0 bottom-28 z-50 flex justify-center px-5">
        {message && (
          <div key={seq} className="max-w-[400px] rounded-xl bg-ink/90 px-4 py-3 text-center text-[14px] font-medium text-white shadow-lg">
            {message}
          </div>
        )}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast() {
  return useContext(ToastContext)
}
