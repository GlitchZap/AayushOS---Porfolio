import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react'

type Variant = 'primary' | 'secondary' | 'ghost'
type Size = 'sm' | 'md' | 'lg'

const base =
  'inline-flex select-none items-center justify-center gap-1.5 rounded-control font-medium whitespace-nowrap transition-[background-color,transform,box-shadow] duration-100 active:scale-[0.97] disabled:pointer-events-none disabled:opacity-45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent'
const variants: Record<Variant, string> = {
  primary: 'bg-accent-fill text-white shadow-[inset_0_0.5px_0_rgb(255_255_255/0.25),0_1px_2px_rgb(0_0_0/0.25)] hover:brightness-110',
  secondary: 'bg-fill-2 text-ink shadow-[inset_0_0.5px_0_rgb(255_255_255/0.06)] hover:bg-line-strong',
  ghost: 'text-ink-2 hover:bg-fill hover:text-ink',
}
const sizes: Record<Size, string> = {
  sm: 'h-7 px-2.5 text-xs',
  md: 'h-8 px-3 text-sm',
  lg: 'h-10 px-4 text-base',
}

export function buttonClass(variant: Variant = 'secondary', size: Size = 'md', extra = '') {
  return `${base} ${variants[variant]} ${sizes[size]} ${extra}`
}

export function Button({
  variant,
  size,
  className = '',
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: Size }) {
  return <button type="button" className={buttonClass(variant, size, className)} {...rest} />
}

export function LinkButton({
  variant,
  size,
  className = '',
  external,
  children,
  ...rest
}: AnchorHTMLAttributes<HTMLAnchorElement> & { variant?: Variant; size?: Size; external?: boolean; children: ReactNode }) {
  return (
    <a
      className={buttonClass(variant, size, className)}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      {...rest}
    >
      {children}
    </a>
  )
}

export function Tag({ children, tone = 'neutral' }: { children: ReactNode; tone?: 'neutral' | 'accent' | 'amber' }) {
  const t = {
    neutral: 'bg-fill-2 text-ink-2',
    accent: 'bg-accent-soft text-accent',
    amber: 'bg-amber-soft text-amber',
  }[tone]
  return <span className={`inline-flex items-center gap-1 rounded-tag px-1.5 py-0.5 text-xs font-medium ${t}`}>{children}</span>
}
