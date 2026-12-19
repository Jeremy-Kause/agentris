import { Dialog } from '@base-ui/react/dialog'
import { cn } from '@/lib/utils'

function MenuDialog({
  labelledBy,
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
        <Dialog.Backdrop className="fixed inset-0 z-[60] bg-foreground/50 backdrop-blur-[2px] transition-opacity data-[ending-style]:opacity-0 data-[starting-style]:opacity-0" />
        <Dialog.Viewport
          className={cn(
            'fixed inset-0 z-[60] flex justify-center',
            isSheet
              ? 'items-end sm:items-center sm:p-4'
              : 'items-center overflow-y-auto p-4',
          )}
        >
          <Dialog.Popup
            aria-labelledby={labelledBy}
            data-scroll-lock="modal"
            className={cn(
              'menu-dialog w-full border border-border bg-card shadow-2xl outline-none transition-[transform,opacity] duration-200 data-[ending-style]:translate-y-3 data-[ending-style]:opacity-0 data-[starting-style]:translate-y-3 data-[starting-style]:opacity-0 motion-reduce:transition-none',
              isSheet
                ? 'flex max-h-[92dvh] max-w-xl flex-col overflow-hidden rounded-t-3xl sm:max-h-[90dvh] sm:rounded-2xl'
                : 'my-auto max-w-md rounded-2xl p-5 sm:p-6',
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

export default MenuDialog
