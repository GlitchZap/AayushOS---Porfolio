/** The AK monogram: the A's right leg lands on the K's stem, so the letters share a point. */
export function AKLogo({ size = 16, className = '', title }: { size?: number; className?: string; title?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.7}
      strokeLinecap="square"
      strokeLinejoin="miter"
      className={className}
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      <path d="M5 26 12 6l7 20M8.4 18.6h7.2M19 6v20M27 6l-8 10 8 10" />
    </svg>
  )
}
