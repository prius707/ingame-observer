import { eventTravelFlag, type EventEntry, type EventFlag } from '../events'
import { emmyLabel, photoCreditFor, type PlacedEvent } from '../eventInsights'
import { eventFlagSrc, eventPhotoSrc, eventThumbSrc } from '../paths'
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

/** Photo card with a broadcast lower-third; opens the lightbox. */
export function EventCard({
  placed,
  onOpen,
  lead = false,
}: {
  placed: PlacedEvent
  onOpen: () => void
  lead?: boolean
}) {
  const { event, year } = placed
  const photo = event.photo
  const full = photo ? eventPhotoSrc(photo.imageUrl) : null
  if (!photo || !full) return null
  const thumb = eventThumbSrc(photo.imageUrl)
  const flag = eventTravelFlag(event.name, year)
  const emmy = emmyLabel(event)
  const sizes = lead
    ? '(min-width: 900px) 62vw, 100vw'
    : '(min-width: 1100px) 30vw, (min-width: 640px) 46vw, 100vw'
  return (
    <figure className={`ecard${lead ? ' ecard--lead' : ''}${event.emmy ? ` ecard--${event.emmy}` : ''}`}>
      <button
        type="button"
        className="ecard__btn"
        onClick={onOpen}
        aria-haspopup="dialog"
        aria-label={`${event.name}, ${year}${emmy ? `, ${emmy}` : ''}. View photo`}
      >
        <span className="ecard__media">
          <img
            src={thumb ?? full}
            srcSet={thumb ? `${thumb} 720w, ${full} 1024w` : undefined}
            sizes={thumb ? sizes : undefined}
            alt=""
            width={720}
            height={480}
            loading="lazy"
            decoding="async"
          />
        </span>
        <EmmyBadge event={event} />
        <span className="ecard__lower">
          <span className="ecard__meta">
            <GameTag game={event.game} />
            <span>{year}</span>
            <FlagMark flag={flag} />
          </span>
          <span className="ecard__name">{event.name}</span>
        </span>
      </button>
      <figcaption className="ecard__credit" title={`Photo: ${photoCreditFor(photo)}`}>
        Photo: {photoCreditFor(photo)}
      </figcaption>
    </figure>
  )
}
