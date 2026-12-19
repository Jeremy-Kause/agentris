import { useState } from 'react'
import { Clock, ShoppingBag, ThumbsDown, ThumbsUp, Trash2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { formatShortDate } from '@/utils/date'
import {
  LONG_REVIEW_CHAR_THRESHOLD,
  PLATFORM_ICONS,
} from '../utils/ulasanConfig'

const SENTIMENT_META = {
  positif: {
    label: 'Positif',
    colorClass: 'text-[var(--ulasan-pos)]',
    Icon: ThumbsUp,
  },
  negatif: {
    label: 'Negatif',
    colorClass: 'text-[var(--ulasan-neg)]',
    Icon: ThumbsDown,
  },
  none: {
    label: 'Belum dianalisis',
    colorClass: 'text-[var(--ulasan-none)]',
    Icon: Clock,
  },
}

function ReviewCard({ review, canDelete = false, onRequestDelete }) {
  const [expanded, setExpanded] = useState(false)
  const { sumber, sumberLabel, isiUlasan = '', sentimen, tanggal } = review

  const sentimentKey =
    sentimen === 'positif' || sentimen === 'negatif' ? sentimen : 'none'
  const meta = SENTIMENT_META[sentimentKey]
  const SentimentIcon = meta.Icon
  const PlatformIcon = PLATFORM_ICONS[sumber] ?? ShoppingBag

  const dateLabel = formatShortDate(tanggal)
  const isLong = isiUlasan.length > LONG_REVIEW_CHAR_THRESHOLD
  const ariaLabel = `Ulasan ${meta.label.toLowerCase()}, ${sumberLabel}, ${dateLabel}`

  return (
    <article
      aria-label={ariaLabel}
      className="flex flex-col gap-2 rounded-[14px] border border-border bg-card py-2.5 pr-1 pl-4 sm:gap-3 sm:rounded-2xl sm:py-4 sm:pr-2 sm:pb-[18px] sm:pl-5"
    >
      <div className="flex items-center justify-between gap-2 sm:gap-3">
        <span
          className={cn(
            'inline-flex h-8 shrink-0 items-center gap-1.5 text-[15px] font-bold whitespace-nowrap sm:gap-2',
            meta.colorClass,
          )}
        >
          <SentimentIcon aria-hidden="true" className="size-[18px] shrink-0 stroke-[2.4]" />
          <span>{meta.label}</span>
        </span>

        <div className="flex min-w-0 items-center gap-0.5">
          <span className="inline-flex min-w-0 items-center gap-1.5 text-[13px] text-muted-foreground sm:text-[13.5px]">
            <PlatformIcon
              aria-hidden="true"
              className="hidden size-[15px] shrink-0 stroke-[2] sm:block"
            />
            <span className="truncate whitespace-nowrap">
              {sumberLabel} · {dateLabel}
            </span>
          </span>

          {canDelete && (
            <button
              type="button"
              onClick={() => onRequestDelete?.(review)}
              aria-label="Hapus ulasan"
              className="-my-1.5 grid size-11 shrink-0 cursor-pointer place-items-center rounded-xl text-muted-foreground transition-colors hover:bg-[var(--ulasan-neg-soft)] hover:text-[var(--ulasan-neg)] sm:my-0"
            >
              <Trash2 aria-hidden="true" className="size-[18px] stroke-[2.2]" />
            </button>
          )}
        </div>
      </div>

      <p
        className={cn(
          'max-w-[820px] pr-3 text-[15px] leading-[23px] text-foreground sm:pr-4 sm:text-base sm:leading-[26px]',
          isLong && !expanded && 'line-clamp-4',
        )}
      >
        {isiUlasan}
      </p>

      {isLong && (
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          aria-expanded={expanded}
          className="-mt-1 h-9 cursor-pointer self-start px-1 text-[14.5px] font-bold text-primary underline underline-offset-2"
        >
          {expanded ? 'Lebih sedikit' : 'Selengkapnya'}
        </button>
      )}
    </article>
  )
}

export default ReviewCard
