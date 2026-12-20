import { useEffect } from 'react'
import {
  Check,
  CircleAlert,
  Clock,
  LoaderCircle,
  NotebookPen,
  Trash2,
  X,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { cn } from '@/lib/utils'
import { isEditableDraft } from '@/Presentation/ChatBot/utils/chatDraft'
import { formatExpiryTime } from '../utils/chatDate'
import ChatDraftForm from './ChatDraftForm'

function getActionMeta(tool = '') {
  if (tool.startsWith('delete_')) {
    return { label: 'Hapus', destructive: true, icon: Trash2 }
  }
  if (tool.startsWith('update_')) {
    return { label: 'Ubah', destructive: false, icon: NotebookPen }
  }
  if (tool === 'create_pengeluaran') {
    return { label: 'Simpan pengeluaran', destructive: false, icon: NotebookPen }
  }
  if (tool === 'create_penjualan') {
    return { label: 'Simpan pemasukan', destructive: false, icon: NotebookPen }
  }
  return { label: 'Simpan', destructive: false, icon: NotebookPen }
}

function ChatConfirmation({
  tool,
  payload,
  title,
  description,
  summary,
  expiresAt,
  status = 'pending',
  onApprove,
  onReject,
  onExpire,
  onNavigate,
}) {
  useEffect(() => {
    if (status !== 'pending' || !expiresAt) return undefined
    const expiryMs = new Date(expiresAt).getTime()
    if (Number.isNaN(expiryMs)) return undefined

    const remaining = expiryMs - Date.now()
    if (remaining <= 0) {
      onExpire?.()
      return undefined
    }

    const timer = window.setTimeout(() => {
      onExpire?.()
    }, remaining)
    return () => window.clearTimeout(timer)
  }, [expiresAt, onExpire, status])

  if (status === 'pending' || status === 'processing') {
    if (isEditableDraft({ tool, payload })) {
      return (
        <ChatDraftForm
          tool={tool}
          title={title}
          payload={payload}
          expiresAt={expiresAt}
          status={status}
          onSave={onApprove}
          onReject={onReject}
        />
      )
    }

    const isProcessing = status === 'processing'
    const action = getActionMeta(tool)
    const Icon = action.icon
    const expiryText = formatExpiryTime(expiresAt)

    return (
      <section
        aria-busy={isProcessing}
        className={cn(
          'flex flex-col gap-3 rounded-[14px] border bg-card p-4',
          action.destructive
            ? 'border-[var(--chat-danger-border)]'
            : 'border-[var(--chat-card-border)]',
        )}
      >
        <div className="flex items-center gap-2.5 text-base font-bold text-foreground">
          <Icon
            aria-hidden="true"
            className={cn(
              'size-5 shrink-0',
              action.destructive ? 'text-[var(--chat-danger)]' : 'text-primary',
            )}
          />
          <span>{title}</span>
        </div>

        {description && (
          <p className="text-sm leading-relaxed text-muted-foreground">
            {description}
          </p>
        )}

        {expiryText && (
          <span className="inline-flex items-center gap-1.5 text-[13px] text-muted-foreground tabular-nums">
            <Clock aria-hidden="true" className="size-3.5 shrink-0" />
            <span>Berlaku sampai {expiryText}</span>
          </span>
        )}

        <div className="flex gap-2.5 sm:justify-end">
          <button
            type="button"
            disabled={isProcessing}
            onClick={onReject}
            className="inline-flex h-[52px] flex-1 cursor-pointer items-center justify-center rounded-[14px] border border-input bg-card px-5 text-[15px] font-semibold text-foreground transition-colors hover:bg-secondary/60 disabled:cursor-not-allowed disabled:opacity-50 sm:h-11 sm:flex-none sm:rounded-xl"
          >
            Batal
          </button>
          <button
            type="button"
            disabled={isProcessing}
            onClick={() => onApprove?.()}
            className={cn(
              'inline-flex h-[52px] flex-[2] cursor-pointer items-center justify-center gap-2 rounded-[14px] px-5 text-[15px] font-semibold text-white transition-colors disabled:cursor-not-allowed disabled:opacity-50 sm:h-11 sm:flex-none sm:rounded-xl',
              action.destructive
                ? 'bg-[var(--chat-danger)] hover:opacity-90'
                : 'bg-primary text-primary-foreground hover:bg-primary/90',
            )}
          >
            {isProcessing && (
              <LoaderCircle
                aria-hidden="true"
                className="size-4 animate-spin motion-reduce:animate-none"
              />
            )}
            <span>{isProcessing ? 'Menyimpan…' : action.label}</span>
          </button>
        </div>
      </section>
    )
  }

  if (status === 'approved') {
    return (
      <div
        role="status"
        className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[14.5px]"
      >
        <Check
          aria-hidden="true"
          className="size-[18px] shrink-0 stroke-[2.4] text-[var(--chat-ok)]"
        />
        <span className="font-semibold text-[var(--chat-ok)]">
          Tercatat: {summary || title}
        </span>
        <Link
          to="/riwayat"
          replace
          onClick={onNavigate}
          className="font-bold text-primary hover:underline"
        >
          Lihat di Riwayat
        </Link>
      </div>
    )
  }

  if (status === 'expired') {
    return (
      <div
        role="status"
        className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[14.5px]"
      >
        <Clock
          aria-hidden="true"
          className="size-[18px] shrink-0 stroke-[2.2] text-[var(--chat-warn)]"
        />
        <span className="font-semibold text-[var(--chat-warn)]">Kedaluwarsa</span>
        <span className="text-muted-foreground">
          Kirim ulang pesannya untuk membuat draft baru.
        </span>
      </div>
    )
  }

  if (status === 'already_processed') {
    return (
      <div role="status" className="flex items-center gap-2 text-[14.5px]">
        <Check
          aria-hidden="true"
          className="size-[18px] shrink-0 stroke-[2.4] text-muted-foreground"
        />
        <span className="font-semibold text-muted-foreground">Sudah diproses</span>
      </div>
    )
  }

  if (status === 'failed') {
    return (
      <div role="alert" className="flex items-center gap-2 text-[14.5px]">
        <CircleAlert
          aria-hidden="true"
          className="size-[18px] shrink-0 text-[var(--chat-danger)]"
        />
        <span className="font-semibold text-[var(--chat-danger)]">
          Gagal dicatat: {summary || title}
        </span>
      </div>
    )
  }

  return (
    <div role="status" className="flex items-center gap-2 text-[14.5px]">
      <X
        aria-hidden="true"
        className="size-[18px] shrink-0 stroke-[2.4] text-muted-foreground"
      />
      <span className="font-semibold text-muted-foreground">Dibatalkan</span>
    </div>
  )
}

export default ChatConfirmation
