import type { EventEntry, EventFlag } from '../events'
import { emmyLabel } from '../eventInsights'
import { eventFlagSrc } from '../paths'
import { StarIcon } from './Icons'

export function GameTag({ game }: { game: EventEntry['game'] }) {
  const cs = game === 'CS'
  return (
    <span className={`gtag gtag--${cs ? 'cs' : 'val'}`}>
      <span aria-hidden="true">{cs ? 'CS' : 'VAL'}</span>
      <span className="sr-only">{cs ? 'Counter-Strike' : 'VALORANT'}</span>
    </span>
  )
}

export function FlagMark({ flag }: { flag: EventFlag | null }) {
  if (!flag) return null
  const src = eventFlagSrc(flag.code)
  if (!src) return null
  return (
    <img
      className="flag"
      src={src}
      alt={flag.country}
      title={flag.country}
      width={18}
      height={13}
      decoding="async"
    />
  )
}

export function EmmyBadge({
  event,
  className,
}: {
  event: Pick<EventEntry, 'emmy' | 'emmyAwardYear'>
  className?: string
}) {
  const label = emmyLabel(event)
  if (!label || !event.emmy) return null
  return (
    <span className={['ebadge', `ebadge--${event.emmy}`, className].filter(Boolean).join(' ')}>
      <StarIcon size={11} />
      {label}
    </span>
  )
}
