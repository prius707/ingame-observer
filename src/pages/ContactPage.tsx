import { useEffect, useId, useState, type FormEvent } from 'react'
import { SITE, SOCIAL } from '../data'
import { BOOKING } from '../siteMeta'
import { buildBookingMailto } from '../booking'
import { SocialLinks } from '../components/SocialLinks'
import { ArrowRight, CheckIcon, CopyIcon } from '../components/Icons'
import './contact.css'

type Copyable = 'email' | 'discord'

const COPIED_MESSAGE: Record<Copyable, string> = {
  email: 'Email address copied',
  discord: 'Discord username copied',
}

function CopyButton({
  label,
  done,
  onCopy,
}: {
  label: string
  done: boolean
  onCopy: () => void
}) {
  return (
    <button
      type="button"
      className={`copy-btn${done ? ' is-copied' : ''}`}
      onClick={onCopy}
      aria-label={label}
      title={label}
    >
      {done ? <CheckIcon size={15} /> : <CopyIcon size={15} />}
    </button>
  )
}

export function ContactPage() {
  const [copied, setCopied] = useState<Copyable | null>(null)
  const id = useId()

  useEffect(() => {
    if (!copied) return
    const t = window.setTimeout(() => setCopied(null), 2200)
    return () => window.clearTimeout(t)
  }, [copied])

  const copy = async (what: Copyable, value: string) => {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(what)
    } catch {
      /* clipboard blocked — the text is right there to select */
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
    <article className="book">
      <header className="wrap page-head book__head">
        <p className="k">
          <span className="tally tally--pulse" aria-hidden="true" />
          <span className="k__seg">Availability</span>
          <span className="k__rule k__more" aria-hidden="true" />
          <span className="k__more">{SITE.availability}</span>
        </p>
        <h1 className="page-title display book__title">
          Put me on <span className="accent">your broadcast.</span>
        </h1>
        <ul className="contact-line" aria-label="Contact">
          <li>
            <span className="contact-line__k">Email</span>
            <a className="contact-line__v" href={SOCIAL.mailto} aria-label={BOOKING.aria}>
              {SOCIAL.email}
            </a>
            <CopyButton
              label="Copy email address"
              done={copied === 'email'}
              onCopy={() => void copy('email', SOCIAL.email)}
            />
          </li>
          <li>
            <span className="contact-line__k">Discord</span>
            <span className="contact-line__v">{SOCIAL.discordName}</span>
            <CopyButton
              label="Copy Discord username"
              done={copied === 'discord'}
              onCopy={() => void copy('discord', SOCIAL.discordName)}
            />
          </li>
          <li>
            <span className="contact-line__k">X</span>
            <a
              className="contact-line__v"
              href={SOCIAL.twitter}
              target="_blank"
              rel="noopener noreferrer"
            >
              @priusOBS
            </a>
          </li>
        </ul>
        <p className="sr-only" role="status">
          {copied ? COPIED_MESSAGE[copied] : ''}
        </p>
      </header>

      <div className="wrap book__grid">
        <section className="book__direct" aria-labelledby={`${id}-direct`}>
          <h2 id={`${id}-direct`} className="k">
            <span className="k__seg">The basics</span>
          </h2>
          <p className="book__note">
            {SITE.positioning} Send the event, the dates and the game, and we&rsquo;ll take it
            from there.
          </p>
          <dl className="book__facts">
            <div>
              <dt>Availability</dt>
              <dd>{SITE.availability}</dd>
            </div>
            <div>
              <dt>Based</dt>
              <dd>{SOCIAL.location}. Will travel.</dd>
            </div>
            <div>
              <dt>Games</dt>
              <dd>
                VALORANT &middot; <span className="nowrap">Counter-Strike</span>
              </dd>
            </div>
          </dl>
          <SocialLinks className="book__social" />
        </section>

        <form className="callsheet" onSubmit={onSubmit} aria-labelledby={`${id}-form`}>
          <div className="callsheet__head">
            <h2 id={`${id}-form`}>Call sheet</h2>
            <span aria-hidden="true">Draft &middot; opens in your mail app</span>
          </div>
          <div className="field">
            <label htmlFor={`${id}-event`}>Event</label>
            <input
              id={`${id}-event`}
              name="event"
              autoComplete="off"
              placeholder="League, tournament or series"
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
              placeholder="Stage, role, crew size, anything useful"
            />
          </div>
          <div className="callsheet__foot">
            <button type="submit" className="btn btn--live btn--lg">
              Open in your mail app
              <ArrowRight className="arrow" />
            </button>
            <p className="book__hint">
              Fills a new email to {SOCIAL.email} with these details. Nothing is sent from
              this page.
            </p>
          </div>
        </form>
      </div>
    </article>
  )
}
