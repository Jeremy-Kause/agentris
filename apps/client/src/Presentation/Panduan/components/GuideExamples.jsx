import { MessageCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useChat } from '@/hooks/useChat'
import { GUIDE_CHAT_EXAMPLES } from '@/utils/constants'

// Mengetuk contoh membuka jendela chat dengan kalimat sudah terisi, tinggal dikirim.
function GuideExamples() {
  const { openChat } = useChat()

  return (
    <div className="mt-5 space-y-3">
      <p className="text-base font-semibold text-foreground">
        Coba langsung: ketuk salah satu contoh, lalu tekan tombol kirim.
      </p>

      {GUIDE_CHAT_EXAMPLES.map((group) => (
        <div key={group.label}>
          <p className="mb-2 text-sm font-medium text-muted-foreground">{group.label}</p>
          <div className="flex flex-wrap gap-2">
            {group.items.map((example) => (
              <Button
                key={example}
                type="button"
                variant="outline"
                onClick={() => openChat(example)}
                aria-label={`Coba di chat: ${example}`}
                className="h-auto gap-2 rounded-full px-3.5 py-2 text-left whitespace-normal cursor-pointer pointer-coarse:min-h-11"
              >
                <MessageCircle className="size-4 shrink-0 text-primary" />
                {example}
              </Button>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}

export default GuideExamples
