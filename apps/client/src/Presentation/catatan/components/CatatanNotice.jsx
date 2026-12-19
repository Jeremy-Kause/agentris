import { CircleAlert, CircleCheck, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { cn } from '@/lib/utils'

function CatatanNotice({ notice, onClose }) {
  if (!notice) return null

  const isError = notice.type === 'error'
  const Icon = isError ? CircleAlert : CircleCheck

  return (
    <div className="fixed inset-x-4 bottom-22 z-50 sm:inset-x-auto sm:bottom-6 sm:left-1/2 sm:w-max sm:max-w-[calc(100vw-2rem)] sm:-translate-x-1/2">
      <div
        role={isError ? 'alert' : 'status'}
        aria-live={isError ? 'assertive' : 'polite'}
        className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-2xl border border-border bg-card p-3.5 shadow-lg sm:px-4"
      >
        <Icon
          aria-hidden="true"
          className={cn('size-5 shrink-0', isError ? 'text-destructive' : 'text-emerald-700')}
        />
        <span className="min-w-0 flex-1 text-sm font-medium text-foreground sm:text-base">
          {notice.message}
        </span>

        {notice.actions?.map((action) =>
          action.to ? (
            <Link
              key={action.label}
              to={action.to}
              className="inline-flex min-h-10 items-center justify-center rounded-lg px-3 text-sm font-semibold text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {action.label}
            </Link>
          ) : (
            <button
              key={action.label}
              type="button"
              onClick={() => {
                onClose?.()
                void action.onClick?.()
              }}
              className="inline-flex min-h-10 items-center justify-center rounded-lg border border-border bg-background px-3 text-sm font-semibold text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {action.label}
            </button>
          ),
        )}

        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup pemberitahuan"
          className="grid size-10 shrink-0 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <X aria-hidden="true" className="size-4" />
        </button>
      </div>
    </div>
  )
}

export default CatatanNotice
