import { Dialog } from '@base-ui/react/dialog'
import { cn } from '@/lib/utils'

// Bottom sheet di HP, dialog di tengah layar mulai sm. Tema & lebar dari className.
function SheetDialog({ labelledBy, ariaLabel, onClose, className = '', children }) {
  return (
    <Dialog.Root
      open
      onOpenChange={(open) => {
        if (!open) onClose?.()
      }}
    >
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-[60] bg-[#1f1a17]/50 backdrop-blur-[1px] transition-opacity data-[ending-style]:opacity-0 data-[starting-style]:opacity-0" />
        <Dialog.Viewport className="fixed inset-0 z-[60] flex items-end justify-center sm:items-center sm:p-4">
          <Dialog.Popup
            aria-labelledby={labelledBy}
            aria-label={ariaLabel}
            data-scroll-lock="modal"
            className={cn(
              'flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-3xl bg-card shadow-[0_-8px_32px_rgba(31,26,23,0.25)] outline-none transition-[transform,opacity] duration-200 data-[ending-style]:translate-y-3 data-[ending-style]:opacity-0 data-[starting-style]:translate-y-3 data-[starting-style]:opacity-0 motion-reduce:transition-none sm:max-h-[90dvh] sm:rounded-[20px] sm:shadow-[0_24px_64px_rgba(31,26,23,0.35)]',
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
