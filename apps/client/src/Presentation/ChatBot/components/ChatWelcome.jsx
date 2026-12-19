import { NotebookPen } from 'lucide-react'
import ChatSuggestions from './ChatSuggestions'

function ChatWelcome({ suggestions = [], onSelectSuggestion }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-5 overflow-y-auto px-4 py-6 sm:px-6">
      <div className="flex flex-col items-center gap-2.5 text-center">
        <span className="grid size-[52px] shrink-0 place-items-center rounded-full bg-accent text-primary short:hidden">
          <NotebookPen aria-hidden="true" className="size-6" />
        </span>
        <p className="font-brand text-xl font-extrabold text-foreground sm:text-[22px]">
          Mau catat apa hari ini?
        </p>
      </div>

      {suggestions.length > 0 && (
        <ChatSuggestions
          items={suggestions}
          onSelect={onSelectSuggestion}
          variant="list"
          className="max-w-md"
        />
      )}
    </div>
  )
}

export default ChatWelcome
