import { useEffect } from 'react'
import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
  useMessageScroller,
} from '@/components/ui/message-scroller'
import {
  formatChatDateFilterLabel,
  formatChatDateHeading,
} from '../utils/chatDate'
import BubbleChat from './BubbleChat'
import ChatConfirmation from './ChatConfirmation'
import ChatHistoryStatus from './ChatHistoryStatus'
import ChatManualLink from './ChatManualLink'
import ChatThinkingIndicator from './ChatThinkingIndicator'

function ScrollToMessage({ request }) {
  const { scrollToMessage } = useMessageScroller()

  useEffect(() => {
    if (!request) return undefined
    const frame = window.requestAnimationFrame(() => {
      scrollToMessage(request.messageId, { align: 'end' })
    })
    return () => window.cancelAnimationFrame(frame)
  }, [request, scrollToMessage])

  return null
}

function DateSeparator({ label }) {
  if (!label) return null
  return (
    <div className="my-1 flex items-center gap-3">
      <span aria-hidden="true" className="h-px flex-1 bg-[var(--chat-divider)]" />
      <span className="rounded-full border border-border bg-[var(--chat-soft)] px-3 py-0.5 text-xs font-semibold text-muted-foreground">
        {label}
      </span>
      <span aria-hidden="true" className="h-px flex-1 bg-[var(--chat-divider)]" />
    </div>
  )
}

function ChatMessageList({
  messages = [],
  dateFilter = 'semua',
  isSending = false,
  history,
  scrollRequest,
  onConfirmDecision,
  onConfirmExpire,
  onRetryMessage,
  onLoadOlder,
  onRetryHistory,
  onResetDateFilter,
  onOpenManual,
}) {
  const isDateFilteredEmpty = dateFilter !== 'semua' && messages.length === 0 && !isSending

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {history && (
        <ChatHistoryStatus
          status={history.status}
          hasMore={history.hasMore}
          canRetry={history.canRetry}
          onLoadOlder={onLoadOlder}
          onRetry={onRetryHistory}
        />
      )}

      {isDateFilteredEmpty ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 py-8 text-center">
          <p className="text-[15px] font-semibold text-foreground">
            Tidak ada riwayat chat pada {formatChatDateFilterLabel(dateFilter)}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={onResetDateFilter}
              className="inline-flex h-10 cursor-pointer items-center rounded-xl border border-input bg-card px-4 text-sm font-semibold text-foreground transition-colors hover:bg-secondary/60"
            >
              Tampilkan semua
            </button>
            {history?.hasMore && (
              <button
                type="button"
                onClick={onLoadOlder}
                className="inline-flex h-10 cursor-pointer items-center rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
              >
                Muat riwayat lebih lama
              </button>
            )}
          </div>
        </div>
      ) : (
        <MessageScrollerProvider autoScroll>
          <ScrollToMessage request={scrollRequest} />
          <MessageScroller>
            <MessageScrollerViewport>
              <MessageScrollerContent className="gap-4 p-4 sm:p-5">
                {messages.map((msg, index) => {
                  const prevDateKey = index > 0 ? messages[index - 1].dateKey : null
                  const showDateHeading = Boolean(msg.dateKey) && msg.dateKey !== prevDateKey

                  return (
                    <MessageScrollerItem
                      key={msg.id}
                      messageId={msg.id}
                      scrollAnchor={msg.role === 'user' && !msg.fromHistory}
                      className="flex flex-col gap-3"
                    >
                      {showDateHeading && (
                        <DateSeparator label={formatChatDateHeading(msg.dateKey)} />
                      )}

                      <BubbleChat
                        content={msg.content}
                        role={msg.role}
                        isError={msg.isError}
                        retryText={msg.retryText}
                        steps={msg.steps}
                        isSending={isSending}
                        onRetry={
                          msg.retryText
                            ? () => onRetryMessage?.(msg.id, msg.retryText)
                            : undefined
                        }
                      >
                        {msg.confirmation && (
                          <ChatConfirmation
                            tool={msg.confirmation.tool}
                            payload={msg.confirmation.payload}
                            title={msg.confirmation.title}
                            description={msg.confirmation.description}
                            summary={msg.confirmation.summary}
                            expiresAt={msg.confirmation.expiresAt}
                            status={msg.confirmation.status}
                            onApprove={(payload) =>
                              onConfirmDecision?.(msg.id, true, payload)
                            }
                            onReject={() => onConfirmDecision?.(msg.id, false)}
                            onExpire={() => onConfirmExpire?.(msg.id)}
                            onNavigate={onOpenManual}
                          />
                        )}
                        {msg.offerManual && (
                          <ChatManualLink onNavigate={onOpenManual} />
                        )}
                      </BubbleChat>
                    </MessageScrollerItem>
                  )
                })}

                {isSending && (
                  <MessageScrollerItem messageId="asisten-memproses">
                    <BubbleChat role="assistant">
                      <ChatThinkingIndicator />
                    </BubbleChat>
                  </MessageScrollerItem>
                )}
              </MessageScrollerContent>
            </MessageScrollerViewport>
            <MessageScrollerButton />
          </MessageScroller>
        </MessageScrollerProvider>
      )}
    </div>
  )
}

export default ChatMessageList
