import type { ButtonHTMLAttributes } from 'react'

type Variant = 'primary' | 'secondary' | 'ghost'

const styles: Record<Variant, string> = {
  primary: 'bg-primary text-white hover:bg-primary-dark disabled:opacity-40 disabled:hover:bg-primary',
  secondary: 'border border-line bg-surface text-ink hover:bg-bg disabled:opacity-40',
  ghost: 'text-primary hover:bg-primary-soft disabled:opacity-40',
}

type Props = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; block?: boolean }

/** 터치 영역 최소 44px (CLAUDE.md 3절) */
export function Button({ variant = 'primary', block, className = '', ...rest }: Props) {
  return (
    <button
      type="button"
      {...rest}
      className={`inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl px-4 text-[15px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${block ? 'w-full min-h-[52px] text-base' : ''} ${styles[variant]} ${className}`}
    />
  )
}
