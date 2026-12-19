import { cn } from '@/lib/utils'

function PageHeader({
  title,
  actions,
  children,
  titleClassName = '',
  className = '',
  hideTitleRowOnMobile = false,
}) {
  const hideRowOnMobile = hideTitleRowOnMobile || !actions

  return (
    <section className={cn('flex shrink-0 flex-col gap-3', className)}>
      <div
        className={cn(
          'flex-wrap items-center justify-end gap-3 sm:flex sm:justify-between',
          hideRowOnMobile ? 'hidden' : 'flex',
        )}
      >
        <h1
          className={cn(
            'hidden min-w-0 text-2xl font-bold tracking-tight text-foreground sm:block sm:text-3xl',
            titleClassName,
          )}
        >
          {title}
        </h1>
        {actions}
      </div>
      {children}
    </section>
  )
}

export default PageHeader
