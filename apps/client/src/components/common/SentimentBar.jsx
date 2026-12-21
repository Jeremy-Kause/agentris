import { cn } from '@/lib/utils'

function SentimentBar({
  positif = 0,
  negatif = 0,
  belumDianalisis = 0,
  positifWidth = 0,
  negatifWidth = 0,
  noneWidth = 0,
  posClassName,
  negClassName,
  noneClassName,
  barClassName = '',
  noteClassName = '',
}) {
  const barLabel = `Positif ${positif}, negatif ${negatif}${
    belumDianalisis > 0 ? `, belum dianalisis ${belumDianalisis}` : ''
  }`

  return (
    <>
      <div
        role="img"
        aria-label={barLabel}
        className={cn(
          'flex h-2 w-full gap-0.5 overflow-hidden rounded-full bg-secondary',
          barClassName,
        )}
      >
        {positifWidth > 0 && (
          <div
            className={cn('h-full transition-[width] duration-300', posClassName)}
            style={{ width: `${positifWidth}%` }}
          />
        )}
        {negatifWidth > 0 && (
          <div
            className={cn('h-full transition-[width] duration-300', negClassName)}
            style={{ width: `${negatifWidth}%` }}
          />
        )}
        {noneWidth > 0 && (
          <div
            className={cn('h-full transition-[width] duration-300', noneClassName)}
            style={{ width: `${noneWidth}%` }}
          />
        )}
      </div>

      {belumDianalisis > 0 && (
        <div
          className={cn(
            'flex items-center gap-2 text-muted-foreground tabular-nums',
            noteClassName,
          )}
        >
          <span
            aria-hidden="true"
            className={cn('size-2.5 shrink-0 rounded-full', noneClassName)}
          />
          <span>{belumDianalisis} ulasan belum dianalisis AI</span>
        </div>
      )}
    </>
  )
}

export default SentimentBar
