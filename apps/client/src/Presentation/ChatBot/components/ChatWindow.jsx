import { Bot } from 'lucide-react'
import {
  Card,
  CardAction,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { cn } from '@/lib/utils'

function ChatWindow({
  id,
  title = 'Asisten Agentris',
  headerAction,
  subHeader,
  children,
  footer,
  className = '',
}) {
  return (
    <Card
      id={id}
      role="dialog"
      aria-label={title}
      className={cn(
        'flex h-full min-h-0 w-full flex-col gap-0 rounded-[20px] border border-border bg-card py-0 shadow-[0_24px_64px_rgba(31,26,23,0.22)] ring-0',
        className,
      )}
    >
      <CardHeader className="shrink-0 items-center border-b border-[var(--chat-divider)] py-2.5 pr-2 pl-4 sm:py-3 sm:pr-3 sm:pl-5">
        <div className="flex min-w-0 items-center gap-3">
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-accent text-primary sm:size-10">
            <Bot aria-hidden="true" className="size-5 sm:size-[22px]" />
          </span>
          <CardTitle className="truncate font-brand text-[17px] leading-6 font-extrabold text-foreground">
            {title}
          </CardTitle>
        </div>
        {headerAction && (
          <CardAction className="self-center">{headerAction}</CardAction>
        )}
      </CardHeader>

      {subHeader}

      <CardContent className="flex min-h-0 flex-1 flex-col overflow-hidden p-0">
        {children}
      </CardContent>

      {footer && (
        <CardFooter className="shrink-0 border-t-0 bg-transparent px-4 pt-2 pb-5 sm:pb-4">
          {footer}
        </CardFooter>
      )}
    </Card>
  )
}

export default ChatWindow
