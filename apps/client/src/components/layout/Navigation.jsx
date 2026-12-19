import { MessageCircle } from 'lucide-react'
import { Link } from 'react-router-dom'
import AccountActions from '@/components/auth/AccountActions'
import PillBar from '@/components/common/PillBar'
import { useAuth } from '@/hooks/useAuth'
import { useChat } from '@/hooks/useChat'

const BASE_NAV_ITEMS = [
  { label: 'Dasbor', to: '/', end: true },
  { label: 'Catat', to: '/catat' },
  { label: 'Riwayat', to: '/riwayat' },
  { label: 'Ulasan', to: '/ulasan' },
]

const OWNER_NAV_ITEMS = [
  { label: 'Dasbor', to: '/', end: true },
  { label: 'Catat', to: '/catat' },
  { label: 'Riwayat', to: '/riwayat' },
  { label: 'Menu', to: '/menu' },
  { label: 'Ulasan', to: '/ulasan' },
]

function MobileChatButton() {
  const { isOpen, toggleOpen } = useChat()

  return (
    <button
      type="button"
      onClick={toggleOpen}
      aria-label="Catat lewat chat"
      aria-expanded={isOpen}
      className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full border border-[#8f8780] bg-card text-[#4a2a1a] transition-colors hover:bg-secondary dark:border-[#8a827c] dark:text-[#a97556]"
    >
      <MessageCircle aria-hidden="true" className="size-[22px]" />
    </button>
  )
}

function Navigation() {
  const { user } = useAuth()
  const isOwner = user?.role === 'owner'
  const navItems = isOwner ? OWNER_NAV_ITEMS : BASE_NAV_ITEMS

  return (
    <header className="w-full bg-background px-4 pt-3 pb-1 sm:px-6 md:pt-4 md:pb-4 lg:px-8">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 md:grid md:grid-cols-[1fr_auto_1fr] md:items-center">
        <div className="flex items-center justify-between md:justify-start">
          <Link
            to="/"
            className="font-brand text-2xl font-extrabold tracking-tight text-foreground select-none"
          >
            AGENTRIS
          </Link>

          <div className="flex items-center gap-2 md:hidden">
            <MobileChatButton />
            <AccountActions />
          </div>
        </div>

        {/* Di mobile bar navigasi melayang di bawah layar agar mudah dijangkau ibu jari. */}
        <div className="fixed inset-x-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-40 flex justify-center sm:inset-x-6 md:static md:inset-auto md:z-auto">
          <PillBar
            items={navItems}
            ariaLabel="Navigasi utama"
            className="max-md:border max-md:border-border max-md:bg-card max-md:shadow-[0_8px_24px_rgba(31,26,23,0.18)]"
          />
        </div>

        <div className="hidden justify-end md:flex">
          <AccountActions />
        </div>
      </div>
    </header>
  )
}

export default Navigation
