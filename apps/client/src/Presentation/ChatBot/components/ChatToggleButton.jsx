import { MessageCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

function ChatToggleButton({
  ref,
  isOpen = false,
  onClick,
  label = 'Catat lewat chat',
  controlsId,
  className = '',
}) {
  return (
    <Button
      ref={ref}
      type="button"
      onClick={onClick}
      aria-expanded={isOpen}
      aria-controls={controlsId}
      aria-label={label}
      className={cn(
        'short:w-14 short:px-0 in-[html:has([data-basket-bar])]:max-lg:w-14 in-[html:has([data-basket-bar])]:max-lg:px-0',
        'relative h-14 cursor-pointer gap-2.5 rounded-full bg-primary pr-5 pl-4 text-base font-semibold text-primary-foreground shadow-[0_8px_20px_rgba(74,42,26,0.35)] transition-transform duration-200 hover:bg-primary/90 active:scale-95',
        className,
      )}
    >
      <MessageCircle aria-hidden="true" className="size-6 shrink-0" />
      <span className="short:hidden in-[html:has([data-basket-bar])]:max-lg:hidden">
        {label}
      </span>
    </Button>
  )
}

export default ChatToggleButton
