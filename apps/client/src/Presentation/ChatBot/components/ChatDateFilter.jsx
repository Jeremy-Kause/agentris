import { useId } from 'react'
import { CalendarDays, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { formatChatChipDate } from '../utils/chatDate'

function ChatDateFilter({ value = 'semua', dates = [], onChange }) {
  const inputId = useId()
  const isCustomDate = value !== 'semua' && !dates.includes(value)

  return (
    <div className="flex shrink-0 items-center gap-2 border-b border-[var(--chat-divider)] bg-[var(--chat-soft)] px-4 py-2">
      <div className="relative min-w-0 flex-1">
        <div
          role="tablist"
          aria-label="Filter tanggal riwayat chat"
          className="no-scrollbar flex items-center gap-1.5 overflow-x-auto overscroll-x-contain pr-4"
        >
          <button
            type="button"
            role="tab"
            aria-selected={value === 'semua'}
            onClick={() => onChange?.('semua')}
            className={cn(
              'h-8 shrink-0 cursor-pointer rounded-full border px-3 text-[13px] font-semibold whitespace-nowrap transition-colors pointer-coarse:h-9',
              value === 'semua'
                ? 'border-primary bg-primary text-primary-foreground'
                : 'border-input bg-card text-foreground hover:bg-secondary/70',
            )}
          >
            Semua
          </button>

          {isCustomDate && (
            <button
              type="button"
              role="tab"
              aria-selected="true"
              onClick={() => onChange?.('semua')}
              title="Hapus filter tanggal"
              className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1 rounded-full border border-primary bg-primary px-3 text-[13px] font-semibold whitespace-nowrap text-primary-foreground pointer-coarse:h-9"
            >
              <span>{formatChatChipDate(value)}</span>
              <X aria-hidden="true" className="size-3.5" />
            </button>
          )}

          {dates.map((dateKey) => {
            const active = value === dateKey
            return (
              <button
                key={dateKey}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onChange?.(dateKey)}
                className={cn(
                  'h-8 shrink-0 cursor-pointer rounded-full border px-3 text-[13px] font-semibold whitespace-nowrap transition-colors pointer-coarse:h-9',
                  active
                    ? 'border-primary bg-primary text-primary-foreground'
                    : 'border-input bg-card text-foreground hover:bg-secondary/70',
                )}
              >
                {formatChatChipDate(dateKey)}
              </button>
            )
          })}
        </div>
      </div>

      <label
        htmlFor={inputId}
        title="Pilih tanggal riwayat"
        className={cn(
          'relative grid size-9 shrink-0 cursor-pointer place-items-center rounded-xl border transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ring pointer-coarse:size-10',
          isCustomDate
            ? 'border-primary bg-primary text-primary-foreground'
            : 'border-input bg-card text-secondary-foreground hover:bg-secondary/70 hover:text-foreground',
        )}
      >
        <CalendarDays aria-hidden="true" className="size-4" />
        <input
          id={inputId}
          type="date"
          value={value === 'semua' ? '' : value}
          onChange={(event) => onChange?.(event.currentTarget.value || 'semua')}
          aria-label="Pilih tanggal riwayat chat"
          className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
        />
      </label>
    </div>
  )
}

export default ChatDateFilter
