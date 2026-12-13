import { useEffect, useId, useState, type FormEvent } from 'react'
import { SITE, SOCIAL } from '../data'
import { BOOKING } from '../siteMeta'
import { buildBookingMailto } from '../booking'
import { SocialLinks } from '../components/SocialLinks'
import { ArrowRight, CheckIcon, CopyIcon } from '../components/Icons'
import './contact.css'

export function ContactPage() {
  const [copied, setCopied] = useState(false)
  const id = useId()

  useEffect(() => {
    if (!copied) return
    const t = window.setTimeout(() => setCopied(false), 2200)
    return () => window.clearTimeout(t)
  }, [copied])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(SOCIAL.email)
      setCopied(true)
    } catch {
      /* clipboard blocked — the address is right there to select */
    }
  }

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    const field = (name: string) => String(data.get(name) ?? '')
    window.location.href = buildBookingMailto({
      event: field('event'),
      dates: field('dates'),
      game: field('game'),
      location: field('location'),
      notes: field('notes'),
    })
  }

  return (
    <article className="book wrap">
      <header className="page-head">
        <p className="kicker">
          <span className="tally-dot" aria-hidden="true" />
          Booking
        </p>
        <h1 className="page-title">Book observing</h1>
        <p className="page-lead">{SITE.positioning}</p>
      </header>

      <div className="book__grid">
        <section className="book__direct" aria-labelledby={`${id}-direct`}>
          <h2 id={`${id}-direct`} className="kicker">
            Email
          </h2>
          <p className="book__email">
            <a href={SOCIAL.mailto} aria-label={BOOKING.aria}>
              {SOCIAL.email}
            </a>
          </p>
          <p className="book__copy">
            <button type="button" className="btn btn--sm" onClick={copy}>
              {copied ? <CheckIcon size={15} /> : <CopyIcon size={15} />}
              {copied ? 'Copied' : 'Copy address'}
            </button>
            <span className="sr-only" role="status">
              {copied ? 'Email address copied' : ''}
            </span>
          </p>
          <dl className="facts">
            <div>
              <dt>Availability</dt>
              <dd>{SITE.availability}</dd>
            </div>
            <div>
              <dt>Based</dt>
              <dd>{SOCIAL.location}</dd>
            </div>
            <div>
              <dt>Games</dt>
              <dd>VALORANT &middot; Counter-Strike</dd>
            </div>
            <div>
              <dt>DMs</dt>
              <dd>
                <a href={SOCIAL.twitter} target="_blank" rel="noopener noreferrer">
                  @priusOBS
                </a>{' '}
                on X
              </dd>
            </div>
          </dl>
          <SocialLinks className="book__social" />
        </section>

        <form className="book__form" onSubmit={onSubmit} aria-labelledby={`${id}-form`}>
          <h2 id={`${id}-form`} className="kicker">
            Or fill in the basics
          </h2>
          <div className="field">
            <label htmlFor={`${id}-event`}>Event</label>
            <input
              id={`${id}-event`}
              name="event"
              autoComplete="off"
              placeholder="League, tournament, or series"
            />
          </div>
          <div className="field-row">
            <div className="field">
              <label htmlFor={`${id}-dates`}>Dates</label>
              <input
                id={`${id}-dates`}
                name="dates"
                autoComplete="off"
                placeholder="e.g. 12–16 March"
              />
            </div>
            <div className="field">
              <label htmlFor={`${id}-game`}>Game</label>
              <select id={`${id}-game`} name="game" defaultValue="">
                <option value="">Select…</option>
                <option>VALORANT</option>
                <option>Counter-Strike</option>
                <option>Both / other</option>
              </select>
            </div>
          </div>
          <div className="field">
            <label htmlFor={`${id}-location`}>Location</label>
            <input
              id={`${id}-location`}
              name="location"
              autoComplete="off"
              placeholder="On-site city, or remote"
            />
          </div>
          <div className="field">
            <label htmlFor={`${id}-notes`}>Notes</label>
            <textarea
              id={`${id}-notes`}
              name="notes"
              rows={4}
              placeholder="Stage, role, crew — anything useful"
            />
          </div>
          <button type="submit" className="btn btn--light btn--lg">
            Open in your mail app
            <ArrowRight className="arrow" />
          </button>
          <p className="book__hint">
            Opens your mail app with Event / Dates filled in. Same address if you just
            write. Nothing is sent from this page.
          </p>
        </form>
      </div>
    </article>
  )
}
