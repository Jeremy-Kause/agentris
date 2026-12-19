import { useEffect, useRef } from 'react'
import { AlertCircle, Check, Clock, X } from 'lucide-react'
import { cn } from '@/lib/utils'

const TONE_ICONS = {
  success: { Icon: Check, className: 'text-[var(--ulasan-toast-ok)]' },
  warning: { Icon: Clock, className: 'text-[var(--ulasan-toast-warn)]' },
  error: { Icon: AlertCircle, className: 'text-rose-300' },
}

function UlasanToast({ notice, onClose }) {
  const onCloseRef = useRef(onClose)
  useEffect(() => {
    onCloseRef.current = onClose
  })

  useEffect(() => {
    if (!notice || notice.persistent) return undefined
    const timer = window.setTimeout(() => onCloseRef.current?.(), notice.duration ?? 5000)
    return () => window.clearTimeout(timer)
  }, [notice])

  if (!notice) return null

  const tone = notice.tone ? TONE_ICONS[notice.tone] : null
  const Icon = tone?.Icon
  const isError = notice.tone === 'error'

  return (
    <div className="ulasan-toast pointer-events-none fixed inset-x-4 bottom-22 z-[70] flex justify-center sm:bottom-8">
      <div
        role={isError ? 'alert' : 'status'}
        aria-live={isError ? 'assertive' : 'polite'}
        aria-atomic="true"
        className="pointer-events-auto flex max-w-md items-center gap-3 rounded-[14px] bg-[var(--ulasan-toast)] py-2.5 pr-2.5 pl-4 text-[15px] text-white shadow-[0_8px_24px_rgba(31,26,23,0.28)]"
      >
        {Icon && (
          <Icon aria-hidden="true" className={cn('size-5 shrink-0 stroke-[2.4]', tone.className)} />
        )}
        <span className="min-w-0 flex-1 font-medium leading-snug">{notice.message}</span>

        {notice.action && (
          <button
            type="button"
            onClick={notice.action.onClick}
            className="h-9 shrink-0 cursor-pointer rounded-[10px] border border-white/50 bg-transparent px-3.5 text-sm font-bold text-white transition-colors hover:bg-white/10"
          >
            {notice.action.label}
          </button>
        )}

        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup pemberitahuan"
          className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-[10px] text-white transition-colors hover:bg-white/10"
        >
          <X aria-hidden="true" className="size-[18px] stroke-[2.2]" />
        </button>
      </div>
    </div>
  )
}

export default UlasanToast
