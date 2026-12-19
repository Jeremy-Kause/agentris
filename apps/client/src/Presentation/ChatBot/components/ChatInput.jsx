import { useEffect, useRef } from 'react'
import { ArrowUp } from 'lucide-react'
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupTextarea,
} from '@/components/ui/input-group'
import { cn } from '@/lib/utils'

const MAX_LENGTH = 500
const COUNTER_THRESHOLD = 400

function ChatInput({
  value = '',
  onChange,
  onSend,
  placeholder = 'Tulis pesan…',
  disabled = false,
  focusRequest = null,
}) {
  const fieldRef = useRef(null)
  const charCount = value.length
  const showCounter = charCount >= COUNTER_THRESHOLD
  const isAtLimit = charCount >= MAX_LENGTH
  const canSend = !disabled && value.trim().length > 0 && charCount <= MAX_LENGTH

  useEffect(() => {
    const field = fieldRef.current
    if (!focusRequest || !field) return
    field.focus()
    const end = field.value.length
    field.setSelectionRange(focusRequest.selectFrom ?? end, end)
  }, [focusRequest])

  const handleSubmit = (event) => {
    event.preventDefault()
    if (!canSend) return
    onSend?.(value.trim())
  }

  const handleKeyDown = (event) => {
    if (event.key !== 'Enter' || event.shiftKey) return
    // Di layar sentuh, Enter membuat baris baru dan tombol kirim yang mengirim pesan.
    if (window.matchMedia?.('(pointer: coarse)').matches) return
    event.preventDefault()
    if (!canSend) return
    onSend?.(value.trim())
  }

  return (
    <form onSubmit={handleSubmit} className="flex w-full flex-col gap-1.5">
      <InputGroup
        className={cn(
          'rounded-2xl bg-card p-1.5 pl-3.5 transition-colors has-[[data-slot=input-group-control]:focus-visible]:ring-0',
          disabled
            ? 'border-[var(--chat-card-border)] bg-[var(--chat-soft)]'
            : isAtLimit
              ? 'border-2 border-[var(--chat-danger)]'
              : 'border-input',
        )}
      >
        <InputGroupTextarea
          ref={fieldRef}
          value={value}
          maxLength={MAX_LENGTH}
          onChange={(event) => onChange?.(event.target.value.slice(0, MAX_LENGTH))}
          onKeyDown={handleKeyDown}
          aria-label="Tulis pesan"
          placeholder={disabled ? 'Menunggu jawaban…' : placeholder}
          disabled={disabled}
          rows={1}
          className="min-h-10 max-h-28 px-0 py-2 text-[15.5px] leading-[22px] text-foreground pointer-coarse:text-base max-sm:min-h-11 max-sm:py-2.5 focus-visible:border-0 focus-visible:ring-0 focus-visible:outline-none"
        />
        <InputGroupAddon align="inline-end" className="self-end p-0">
          <InputGroupButton
            type="submit"
            size="icon"
            disabled={!canSend}
            aria-label="Kirim pesan"
            className={cn(
              'size-11 shrink-0 cursor-pointer rounded-full transition-colors',
              canSend
                ? 'bg-primary text-primary-foreground hover:bg-primary/90'
                : 'bg-secondary text-muted-foreground opacity-100',
            )}
          >
            <ArrowUp aria-hidden="true" className="size-5 stroke-[2.4]" />
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>

      {showCounter && (
        <div
          aria-live="polite"
          className={cn(
            'text-right text-[13px] font-semibold tabular-nums',
            isAtLimit ? 'text-[var(--chat-danger)]' : 'text-[var(--chat-warn)]',
          )}
        >
          {charCount}/{MAX_LENGTH}
        </div>
      )}
    </form>
  )
}

export default ChatInput
