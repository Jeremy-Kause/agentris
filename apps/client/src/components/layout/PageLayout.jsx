import ChatBot from '@/Presentation/ChatBot/components/ChatBot'
import Onboarding from '@/components/panduan/Onboarding'
import { cn } from '@/lib/utils'
import Navigation from './Navigation'

function PageLayout({
  children,
  fullHeight = false,
  mainClassName = '',
  overlay = null,
  chatButtonClassName = '',
}) {
  return (
    <div
      className={
        fullHeight
          ? 'flex min-h-dvh flex-col lg:h-dvh lg:overflow-hidden'
          : 'flex min-h-dvh flex-col'
      }
    >
      <Navigation />

      <main
        className={cn(
          'mx-auto flex w-full max-w-7xl flex-col gap-4 px-4 pt-2 sm:gap-6 sm:px-6 lg:px-8',
          'pb-[calc(6rem+env(safe-area-inset-bottom))] md:pb-8',
          fullHeight && 'min-h-0 flex-1 lg:pb-6',
          mainClassName,
        )}
      >
        {children}
      </main>

      {overlay}
      <ChatBot buttonClassName={chatButtonClassName} />
      <Onboarding />
    </div>
  )
}

export default PageLayout
