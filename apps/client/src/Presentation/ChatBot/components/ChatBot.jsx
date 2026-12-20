import { useCallback, useEffect, useId, useRef } from 'react'
import { X } from 'lucide-react'
import Toast from '@/components/common/Toast'
import { useChat } from '@/hooks/useChat'
import { cn } from '@/lib/utils'
import '../chatbot.css'
import { CHAT_SUGGESTION_ITEMS } from '../utils/chatSuggestions'
import ChatDateFilter from './ChatDateFilter'
import ChatInput from './ChatInput'
import ChatMessageList from './ChatMessageList'
import ChatSuggestions from './ChatSuggestions'
import ChatToggleButton from './ChatToggleButton'
import ChatWelcome from './ChatWelcome'
import ChatWindow from './ChatWindow'

function ChatBot({ buttonClassName = '' }) {
  const windowId = useId()
  const toggleButtonRef = useRef(null)
  const {
    isOpen,
    toggleOpen,
    close,
    input,
    setInput,
    messages,
    filteredMessages,
    dateFilter,
    setDateFilter,
    availableDates,
    isSending,
    handleSend,
    handleRetryMessage,
    handleSuggestionSelect,
    handleConfirmDecision,
    handleConfirmExpire,
    focusRequest,
    history,
    loadOlderHistory,
    retryHistory,
    scrollRequest,
    alert,
    clearAlert,
  } = useChat()

  const handleClose = useCallback(() => {
    close()
    window.requestAnimationFrame(() => {
      toggleButtonRef.current?.focus()
    })
  }, [close])

  const handleManualNavigate = useCallback(() => {
    close({ restoreHistory: false })
  }, [close])

  useEffect(() => {
    if (!isOpen) return undefined
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        handleClose()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [handleClose, isOpen])

  const showWelcome =
    messages.length === 0 && !['loading', 'error'].includes(history.status)
  const showFooterSuggestions =
    !showWelcome && !isSending && input.trim().length === 0
  const showDateFilter = messages.length > 0

  return (
    <div
      data-scroll-lock={isOpen ? 'chat' : undefined}
      className="chatbot-audit-theme fixed right-4 bottom-4 z-40 flex flex-col items-end gap-3 sm:right-8 sm:bottom-8"
    >
      {isOpen && (
        <ChatWindow
          id={windowId}
          className="fixed inset-0 h-dvh rounded-none border-0 shadow-2xl animate-in fade-in slide-in-from-bottom-3 duration-200 sm:not-short:static sm:not-short:h-[720px] sm:not-short:max-h-[calc(100dvh-4rem)] sm:not-short:w-[500px] sm:not-short:rounded-[20px] sm:not-short:border lg:not-short:w-[560px]"
          headerAction={
            <div className="flex items-center gap-1.5">
              {showDateFilter && (
                <ChatDateFilter
                  value={dateFilter}
                  dates={availableDates}
                  onChange={setDateFilter}
                />
              )}
              <button
                type="button"
                onClick={handleClose}
                aria-label="Tutup chat"
                className="grid size-11 cursor-pointer place-items-center rounded-full text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
              >
                <X aria-hidden="true" className="size-5" />
              </button>
            </div>
          }
          footer={
            <div className="flex w-full min-w-0 flex-col gap-2.5">
              {showFooterSuggestions && (
                <ChatSuggestions
                  items={CHAT_SUGGESTION_ITEMS}
                  onSelect={handleSuggestionSelect}
                />
              )}
              <ChatInput
                value={input}
                onChange={setInput}
                onSend={handleSend}
                disabled={isSending}
                focusRequest={focusRequest}
              />
            </div>
          }
        >
          {showWelcome ? (
            <ChatWelcome
              suggestions={CHAT_SUGGESTION_ITEMS}
              onSelectSuggestion={handleSuggestionSelect}
            />
          ) : (
            <ChatMessageList
              messages={filteredMessages}
              dateFilter={dateFilter}
              isSending={isSending}
              history={history}
              scrollRequest={scrollRequest}
              onConfirmDecision={handleConfirmDecision}
              onConfirmExpire={handleConfirmExpire}
              onRetryMessage={handleRetryMessage}
              onLoadOlder={loadOlderHistory}
              onRetryHistory={retryHistory}
              onResetDateFilter={() => setDateFilter('semua')}
              onOpenManual={handleManualNavigate}
            />
          )}
        </ChatWindow>
      )}

      <Toast alert={alert} onClose={clearAlert} />

      {!isOpen && (
        <ChatToggleButton
          ref={toggleButtonRef}
          isOpen={isOpen}
          onClick={toggleOpen}
          controlsId={windowId}
          className={cn('hidden md:inline-flex', buttonClassName)}
        />
      )}
    </div>
  )
}

export default ChatBot
