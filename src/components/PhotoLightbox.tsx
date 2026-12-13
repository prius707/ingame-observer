import { useEffect, useId, useRef } from 'react'
import { eventTravelFlag } from '../events'
import { photoCreditFor, type PlacedEvent } from '../eventInsights'
import { eventPhotoSrc, httpsUrl } from '../paths'
import { EmmyBadge, FlagMark, GameTag } from './EventBits'
import { ArrowLeft, ArrowRight, ArrowUpRight, CloseIcon } from './Icons'

/**
 * Full still + credit in a native modal <dialog> (focus trap, Esc, inert page).
 * ← / → step through `items`; focus returns to whatever opened it.
 */
export function PhotoLightbox({
  items,
  index,
  onIndex,
  onClose,
}: {
  items: PlacedEvent[]
  index: number | null
  onIndex: (next: number) => void
  onClose: () => void
}) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const restoreRef = useRef<HTMLElement | null>(null)
  const titleId = useId()
  const current = index != null ? items[index] : undefined
  const isOpen = Boolean(current)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (isOpen && !dialog.open) {
      restoreRef.current =
        document.activeElement instanceof HTMLElement ? document.activeElement : null
      dialog.showModal()
      closeRef.current?.focus()
    } else if (!isOpen && dialog.open) {
      dialog.close()
    }
  }, [isOpen])

  const step = (delta: number) => {
    if (index == null || items.length < 2) return
    onIndex((index + delta + items.length) % items.length)
  }

  const photo = current?.event.photo
  const src = photo ? eventPhotoSrc(photo.imageUrl) : null
  const creditHref = photo ? httpsUrl(photo.pageUrl) : null
  const flag = current ? eventTravelFlag(current.event.name, current.year) : null

  return (
    <dialog
      ref={dialogRef}
      className="lightbox"
      aria-labelledby={titleId}
      onClose={() => {
        onClose()
        restoreRef.current?.focus()
        restoreRef.current = null
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) dialogRef.current?.close()
      }}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') {
          e.preventDefault()
          step(1)
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault()
          step(-1)
        }
      }}
    >
      <button
        ref={closeRef}
        type="button"
        className="lightbox__close"
        onClick={() => dialogRef.current?.close()}
        aria-label="Close photo"
      >
        <CloseIcon size={20} />
      </button>
      {current && photo && src ? (
        <div className="lightbox__inner">
          <div className="lightbox__media">
            <img
              key={src}
              src={src}
              alt={photo.title || `${current.event.name} still`}
              decoding="async"
            />
          </div>
          <div className="lightbox__info">
            <p className="lightbox__meta">
              <GameTag game={current.event.game} />
              <span>{current.year}</span>
              <FlagMark flag={flag} />
              {flag ? <span>{flag.country}</span> : null}
            </p>
            <h2 id={titleId} className="lightbox__title">
              {current.event.name}
            </h2>
            <EmmyBadge event={current.event} className="ebadge--inline" />
            {current.event.role ? (
              <p className="lightbox__role">{current.event.role}</p>
            ) : null}
            <p className="lightbox__credit">
              {creditHref ? (
                <a href={creditHref} target="_blank" rel="noopener noreferrer">
                  {photo.title || 'Photo'}
                  <ArrowUpRight size={13} />
                </a>
              ) : (
                <span>{photo.title || 'Photo'}</span>
              )}
              <span>
                {photo.license} &middot; {photoCreditFor(photo)}
              </span>
            </p>
            {items.length > 1 ? (
              <div className="lightbox__nav">
                <button
                  type="button"
                  className="icon-btn"
                  onClick={() => step(-1)}
                  aria-label="Previous photo"
                >
                  <ArrowLeft />
                </button>
                <span className="lightbox__count">
                  {(index ?? 0) + 1} / {items.length}
                </span>
                <button
                  type="button"
                  className="icon-btn"
                  onClick={() => step(1)}
                  aria-label="Next photo"
                >
                  <ArrowRight />
                </button>
              </div>
            ) : null}
          </div>
        </div>
      ) : null}
    </dialog>
  )
}
