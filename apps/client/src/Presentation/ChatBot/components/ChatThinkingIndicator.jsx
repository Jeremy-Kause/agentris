import { useEffect, useState } from 'react'
import { Sparkles } from 'lucide-react'

const LONG_WAIT_SECONDS = 8

function ChatThinkingIndicator() {
  const [elapsed, setElapsed] = useState(0)

  useEffect(() => {
    const timer = window.setInterval(() => {
      setElapsed((seconds) => seconds + 1)
    }, 1000)
    return () => window.clearInterval(timer)
  }, [])

  const label =
    elapsed >= LONG_WAIT_SECONDS
      ? `Masih bekerja… ${elapsed} dtk`
      : 'Berpikir…'

  return (
    <div
      role="status"
      aria-live="polite"
      className="flex items-center gap-2 px-0.5 text-[14.5px]"
    >
      <Sparkles aria-hidden="true" className="size-4 shrink-0 text-primary" />
      <span className="chatbot-shimmer font-semibold tabular-nums">
        {label}
      </span>
    </div>
  )
}

export default ChatThinkingIndicator
