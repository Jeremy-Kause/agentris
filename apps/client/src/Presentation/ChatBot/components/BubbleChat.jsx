import { Check, CircleAlert } from 'lucide-react'
import { Bubble, BubbleContent } from '@/components/ui/bubble'
import { Message, MessageContent } from '@/components/ui/message'
import {
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from '@/components/ui/trace'
import AssistantText from './AssistantText'

function AssistantSteps({ steps = [] }) {
  if (!Array.isArray(steps) || steps.length === 0) return null

  return (
    <Trace>
      <TraceCollapsible>
        <TraceCollapsibleTrigger className="h-8 text-[13.5px] font-semibold text-muted-foreground hover:text-foreground pointer-coarse:h-11">
          <span>
            {steps.length === 1
              ? 'Memeriksa 1 hal'
              : `Memeriksa ${steps.length} hal`}
          </span>
        </TraceCollapsibleTrigger>
        <TraceCollapsibleContent className="border-none pl-5">
          <div className="flex flex-col gap-1.5 text-[13.5px] text-muted-foreground">
            {steps.map((step, index) => (
              <TraceLine key={`${step}-${index}`} className="gap-2 text-[13.5px]">
                <TraceIcon className="text-[var(--chat-ok)]">
                  <Check className="size-3.5 stroke-[2.6]" />
                </TraceIcon>
                <TraceTitle>{typeof step === 'string' ? step : step.label}</TraceTitle>
              </TraceLine>
            ))}
          </div>
        </TraceCollapsibleContent>
      </TraceCollapsible>
    </Trace>
  )
}

function BubbleChat({
  content,
  role = 'user',
  isError = false,
  retryText = null,
  steps = null,
  isSending = false,
  onRetry,
  children,
}) {
  const isUser = role === 'user'

  if (!isUser) {
    return (
      <Message align="start">
        <MessageContent className="gap-3">
          <AssistantSteps steps={steps} />

          {isError ? (
            <div role="alert" className="flex flex-col gap-2.5 text-[14.5px]">
              <div className="flex items-start gap-2.5 text-[var(--chat-danger)]">
                <CircleAlert
                  aria-hidden="true"
                  className="mt-0.5 size-4 shrink-0"
                />
                <span className="font-semibold">{content}</span>
              </div>

              {(retryText || children) && (
                <div className="flex flex-wrap items-center gap-2.5">
                  {retryText && onRetry && (
                    <button
                      type="button"
                      disabled={isSending}
                      onClick={onRetry}
                      className="inline-flex h-11 cursor-pointer items-center justify-center rounded-xl border border-input bg-card px-3.5 text-[14.5px] font-semibold text-foreground transition-colors hover:bg-secondary/70 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      Kirim ulang
                    </button>
                  )}
                  {children}
                </div>
              )}
            </div>
          ) : (
            <>
              {content && <AssistantText content={content} />}
              {children}
            </>
          )}
        </MessageContent>
      </Message>
    )
  }

  return (
    <Message align="end">
      <MessageContent>
        <Bubble
          align="end"
          variant="tinted"
          className="max-w-[82%] *:data-[slot=bubble-content]:rounded-2xl *:data-[slot=bubble-content]:bg-[var(--chat-user-bubble)] *:data-[slot=bubble-content]:px-3.5 *:data-[slot=bubble-content]:py-2.5 *:data-[slot=bubble-content]:text-[15.5px] *:data-[slot=bubble-content]:leading-6 *:data-[slot=bubble-content]:text-foreground"
        >
          <BubbleContent className="whitespace-pre-wrap">{content}</BubbleContent>
        </Bubble>
      </MessageContent>
    </Message>
  )
}

export default BubbleChat
