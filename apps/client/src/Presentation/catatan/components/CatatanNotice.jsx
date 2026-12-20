import { Check, CircleAlert, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { cn } from '@/lib/utils'

function CatatanNotice({ notice, onClose }) {
  if (!notice) return null

  const isError = notice.type === 'error'
  const Icon = isError ? CircleAlert : Check

  return (
    <div className="fixed inset-x-4 bottom-22 z-50 sm:inset-x-auto sm:bottom-8 sm:left-1/2 sm:w-max sm:max-w-[calc(100vw-2rem)] sm:-translate-x-1/2">
      <div
        role={isError ? 'alert' : 'status'}
        aria-live={isError ? 'assertive' : 'polite'}
        className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-[14px] bg-[var(--catatan-toast)] py-2.5 pr-2.5 pl-[18px] text-[15px] text-white shadow-[0_8px_24px_rgba(31,26,23,0.28)]"
      >
        <Icon
          aria-hidden="true"
          className={cn(
            'size-5 shrink-0',
            isError ? 'text-[var(--catatan-toast-error)]' : 'text-[var(--catatan-toast-ok)]',
          )}
        />
        <span className="min-w-0 flex-1 font-medium">{notice.message}</span>

        {/* Di HP tombol aksi turun ke baris kedua supaya tidak menimpa pesan. */}
        {notice.actions?.length > 0 && (
          <div className="order-last flex basis-full justify-end gap-2 sm:order-none sm:basis-auto sm:gap-3">
            {notice.actions.map((action) =>
              action.to ? (
                <Link
                  key={action.label}
                  to={action.to}
                  className="inline-flex h-9 items-center justify-center rounded-[10px] px-2.5 text-sm font-semibold text-white underline underline-offset-4 transition-colors hover:bg-white/10"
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
                  className="inline-flex h-9 cursor-pointer items-center justify-center rounded-[10px] border border-white/50 bg-transparent px-3.5 text-sm font-bold text-white transition-colors hover:bg-white/10"
                >
                  {action.label}
                </button>
              ),
            )}
          </div>
        )}

        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup pemberitahuan"
          className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-[10px] text-white transition-colors hover:bg-white/10 pointer-coarse:size-11"
        >
          <X aria-hidden="true" className="size-[18px]" />
        </button>
      </div>
    </div>
  )
}

export default CatatanNotice
