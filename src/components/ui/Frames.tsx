import type { Screenshot } from '../../data/types'
import { ImagePlaceholder } from './Placeholder'

/** A neutral iPhone-style frame. Shows the real screenshot when supplied, a labelled placeholder otherwise. */
export function PhoneFrame({ shot, width = 200 }: { shot: Screenshot; width?: number }) {
  const h = Math.round(width * 2.07)
  return (
    <figure className="m-0 flex shrink-0 snap-start flex-col items-center gap-2.5" style={{ width }}>
      <div
        className="relative w-full rounded-[34px] bg-[#0d0f13] p-[7px] shadow-[0_0_0_1px_rgb(255_255_255/0.09),0_0_0_2px_#2a2e36,0_18px_40px_-12px_rgb(0_0_0/0.55)]"
        style={{ height: h }}
      >
        <div className="relative h-full w-full overflow-hidden rounded-[28px] bg-surface-solid">
          {shot.src ? (
            <img src={shot.src} alt={shot.caption} loading="lazy" decoding="async" className="h-full w-full object-cover" />
          ) : (
            <ImagePlaceholder label={`${shot.caption} screenshot`} path={shot.replaceWith} className="h-full w-full rounded-[28px] border-0" />
          )}
          <span className="absolute top-2 left-1/2 h-[18px] w-[30%] -translate-x-1/2 rounded-full bg-black" aria-hidden />
        </div>
      </div>
      <figcaption className="text-center text-xs text-ink-2">{shot.caption}</figcaption>
    </figure>
  )
}

/** A browser-window frame for web project previews. */
export function BrowserFrame({ shot, url }: { shot: Screenshot; url?: string }) {
  return (
    <figure className="m-0 flex flex-col gap-2">
      <div className="overflow-hidden rounded-panel border border-line-strong bg-surface-solid shadow-[0_14px_36px_-16px_rgb(0_0_0/0.5)]">
        <div className="flex h-7 items-center gap-1.5 border-b border-line px-2.5">
          <span className="size-2.5 rounded-full bg-[#ff5f57]" />
          <span className="size-2.5 rounded-full bg-[#febc2e]" />
          <span className="size-2.5 rounded-full bg-[#28c840]" />
          {url && <span className="ml-2 truncate rounded-tag bg-fill px-2 py-0.5 text-2xs text-ink-3">{url.replace(/^https?:\/\//, '')}</span>}
        </div>
        <div className="aspect-[16/10]">
          {shot.src ? (
            <img src={shot.src} alt={shot.caption} loading="lazy" decoding="async" className="h-full w-full object-cover object-top" />
          ) : (
            <ImagePlaceholder label={shot.caption} path={shot.replaceWith} className="h-full w-full border-0" />
          )}
        </div>
      </div>
      <figcaption className="text-xs text-ink-2">{shot.caption}</figcaption>
    </figure>
  )
}
