import { LoaderCircle } from 'lucide-react'

function LoadingLine({ children }) {
  return (
    <p
      role="status"
      className="flex items-center justify-center gap-2 px-4 pt-2.5 pb-1 text-sm text-muted-foreground"
    >
      <LoaderCircle
        aria-hidden="true"
        className="size-4 animate-spin text-primary motion-reduce:animate-none"
      />
      {children}
    </p>
  )
}

function ChatHistoryStatus({ status, hasMore, canRetry, onLoadOlder, onRetry }) {
  if (status === 'loading') {
    return <LoadingLine>Memuat riwayat chat…</LoadingLine>
  }

  if (status === 'loading-older') {
    return <LoadingLine>Memuat pesan sebelumnya…</LoadingLine>
  }

  if (status === 'error') {
    return (
      <p className="px-4 pt-2.5 pb-1 text-center text-sm text-muted-foreground">
        Riwayat chat belum bisa dimuat.{' '}
        {canRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="cursor-pointer font-semibold text-primary underline underline-offset-2"
          >
            Coba lagi
          </button>
        )}
      </p>
    )
  }

  if (hasMore) {
    return (
      <button
        type="button"
        onClick={onLoadOlder}
        className="mx-auto mt-2.5 inline-flex h-9 cursor-pointer items-center rounded-full border border-input bg-card px-3.5 text-sm font-semibold text-foreground transition-colors hover:bg-secondary/60 pointer-coarse:h-10"
      >
        Lihat pesan sebelumnya
      </button>
    )
  }

  return null
}

export default ChatHistoryStatus
