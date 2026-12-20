import { useEffect, useRef } from 'react'
import { AlertTriangle, CheckCircle2, Info, X } from 'lucide-react'
import { cn } from '@/lib/utils'

const TYPES = {
  success: {
    icon: CheckCircle2,
    styles:
      'border-border bg-[var(--menu-success-soft)] text-[var(--menu-success)]',
  },
  error: {
    icon: AlertTriangle,
    styles: 'border-border bg-[var(--menu-danger-soft)] text-[var(--menu-danger)]',
  },
  info: {
    icon: Info,
    styles: 'border-border bg-card text-foreground',
  },
}

function MenuNotice({ notice, onClose }) {
  const onCloseRef = useRef(onClose)
  useEffect(() => {
    onCloseRef.current = onClose
  })

  const noticeId = notice?.id
  const persistent = !notice || notice.type === 'error'
  useEffect(() => {
    if (persistent) return undefined

    const timeout = window.setTimeout(() => onCloseRef.current?.(), 6000)
    return () => window.clearTimeout(timeout)
  }, [noticeId, persistent])

  if (!notice) return null

  const config = TYPES[notice.type] ?? TYPES.info
  const Icon = config.icon

  return (
    <div className="menu-notice fixed inset-x-4 bottom-22 z-[70] sm:inset-x-auto sm:bottom-6 sm:left-1/2 sm:w-max sm:max-w-[min(38rem,calc(100vw-2rem))] sm:-translate-x-1/2">
      <div
        role={notice.type === 'error' ? 'alert' : 'status'}
        aria-live={notice.type === 'error' ? 'assertive' : 'polite'}
        className={cn(
          'flex items-center gap-3 rounded-2xl border px-4 py-3 shadow-lg',
          config.styles,
        )}
      >
        <Icon aria-hidden="true" className="h-5 w-5 shrink-0" />
        <p className="min-w-0 flex-1 text-sm font-medium leading-snug">
          {notice.message}
        </p>

        {notice.action && (
          <button
            type="button"
            onClick={notice.action.onClick}
            className="min-h-9 shrink-0 rounded-lg px-2.5 text-sm font-bold underline decoration-current/40 underline-offset-4 hover:bg-black/5"
          >
            {notice.action.label}
          </button>
        )}

        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup pemberitahuan"
          className="grid h-9 w-9 shrink-0 place-items-center rounded-lg hover:bg-black/5"
        >
          <X aria-hidden="true" className="h-4 w-4" />
        </button>
      </div>
    </div>
  )
}

export default MenuNotice
