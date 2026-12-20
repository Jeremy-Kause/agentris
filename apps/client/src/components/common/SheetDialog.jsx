import { Dialog } from '@base-ui/react/dialog'
import { cn } from '@/lib/utils'

// Bottom sheet di HP, dialog di tengah layar mulai sm (atau selalu di tengah dengan variant="dialog"). Tema & lebar dari className.
function SheetDialog({
  labelledBy,
  ariaLabel,
  onClose,
  variant = 'sheet',
  className = '',
  children,
}) {
  const isSheet = variant === 'sheet'

  return (
    <Dialog.Root
      open
      onOpenChange={(open) => {
        if (!open) onClose?.()
      }}
    >
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-[60] bg-[#1f1a17]/50 backdrop-blur-[1px] transition-opacity data-[ending-style]:opacity-0 data-[starting-style]:opacity-0" />
        <Dialog.Viewport
          className={cn(
            'fixed inset-0 z-[60] flex justify-center',
            isSheet ? 'items-end sm:items-center sm:p-4' : 'items-center overflow-y-auto p-4',
          )}
        >
          <Dialog.Popup
            aria-labelledby={labelledBy}
            aria-label={ariaLabel}
            data-scroll-lock="modal"
            className={cn(
              'w-full bg-card outline-none transition-[transform,opacity] duration-200 data-[ending-style]:translate-y-3 data-[ending-style]:opacity-0 data-[starting-style]:translate-y-3 data-[starting-style]:opacity-0 motion-reduce:transition-none',
              isSheet
                ? 'flex max-h-[92dvh] flex-col overflow-hidden rounded-t-3xl shadow-[0_-8px_32px_rgba(31,26,23,0.25)] sm:max-h-[90dvh] sm:rounded-[20px] sm:shadow-[0_24px_64px_rgba(31,26,23,0.35)]'
                : 'my-auto max-w-md rounded-2xl border border-border p-5 shadow-2xl sm:p-6',
              className,
            )}
          >
            {children}
          </Dialog.Popup>
        </Dialog.Viewport>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

export default SheetDialog
