import { useMemo, useState } from 'react'
import {
  AMERICAS_FLICKR_CREDIT,
  AMERICAS_FLICKR_OWNER_URL,
  EVENT_YEARS,
  FLICKR_CREDIT,
  FLICKR_NOTE,
  FLICKR_OWNER_URL,
  eventTravelFlag,
  filterEventYears,
  type EventEntry,
  type EventGameFilter,
} from '../events'
import {
  csMajors,
  emmyLabel,
  eventStats,
  isHighlightEvent,
  vctInternationals,
  type PlacedEvent,
} from '../eventInsights'
import { eventPhotoSrc, eventThumbSrc } from '../paths'
import { EmmyBadge, FlagMark, GameTag } from '../components/EventBits'
import { PhotoLightbox } from '../components/PhotoLightbox'
import './events.css'

const GAME_OPTIONS: [EventGameFilter, string][] = [
  ['all', 'All'],
  ['VALORANT', 'VALORANT'],
  ['CS', 'Counter-Strike'],
]

function EventTile({ placed, onOpen }: { placed: PlacedEvent; onOpen: () => void }) {
  const { event, year } = placed
  const photo = event.photo
  const full = photo ? eventPhotoSrc(photo.imageUrl) : null
  if (!photo || !full) return null
  const thumb = eventThumbSrc(photo.imageUrl)
  const emmy = emmyLabel(event)
  return (
    <button
      type="button"
      className="tile tile--event"
      onClick={onOpen}
      aria-haspopup="dialog"
      aria-label={`${event.name}, ${year}${emmy ? `, ${emmy}` : ''}. View photo`}
    >
      <img
        className="tile__img"
        src={thumb ?? full}
        srcSet={thumb ? `${thumb} 720w, ${full} 1024w` : undefined}
        sizes={thumb ? '(min-width: 1200px) 24vw, (min-width: 700px) 36vw, 92vw' : undefined}
        alt=""
        width={720}
        height={480}
        loading="lazy"
        decoding="async"
      />
      {event.emmy ? <EmmyBadge event={event} className="tile__badge" /> : null}
      <span className="tile__pgm" aria-hidden="true">
        PGM
      </span>
      <span className="tile__label" aria-hidden="true">
        <span className="tile__kind">
          <GameTag game={event.game} />
          <FlagMark flag={eventTravelFlag(event.name, year)} />
        </span>
        <span className="tile__name">{event.name}</span>
      </span>
    </button>
  )
}

function EventRow({ event, year }: { event: EventEntry; year: number }) {
  return (
    <li className="erow">
      <GameTag game={event.game} />
      <span className="erow__name">
        {event.name}
        {event.role ? <span className="erow__role">{event.role}</span> : null}
      </span>
      <span className="erow__end">
        <EmmyBadge event={event} />
        <FlagMark flag={eventTravelFlag(event.name, year)} />
      </span>
    </li>
  )
}

export function EventsPage() {
  const [game, setGame] = useState<EventGameFilter>('all')
  const [bigOnly, setBigOnly] = useState(false)
  const [emmyOnly, setEmmyOnly] = useState(false)
  const [open, setOpen] = useState<number | null>(null)

  const stats = useMemo(() => eventStats(), [])
  const intl = useMemo(() => vctInternationals().length, [])
  const majors = useMemo(() => csMajors().length, [])

  const filtered = useMemo(
    () =>
      filterEventYears(EVENT_YEARS, { game, range: 'all', emmyOnly })
        .map((y) => ({ ...y, events: bigOnly ? y.events.filter(isHighlightEvent) : y.events }))
        .filter((y) => y.events.length > 0),
    [game, emmyOnly, bigOnly],
  )
  const shown = filtered.reduce((n, y) => n + y.events.length, 0)

  // Lightbox walks every still in the current cut, in page order.
  const photoItems = useMemo<PlacedEvent[]>(
    () =>
      filtered.flatMap((y) =>
        y.events.filter((e) => e.photo).map((event) => ({ year: y.year, event })),
      ),
    [filtered],
  )
  const photoIndex = new Map<string, number>(
    photoItems.map((p, i) => [`${p.year}-${p.event.name}`, i]),
  )

  const change = (fn: () => void) => {
    setOpen(null)
    fn()
  }

  const reset = () =>
    change(() => {
      setGame('all')
      setBigOnly(false)
      setEmmyOnly(false)
    })

  return (
    <article className="events">
      <header className="wrap page-head events__head">
        <p className="k">
          <span className="tally" aria-hidden="true" />
          <span className="k__seg">Events</span>
          <span className="k__rule" aria-hidden="true" />
          {stats.firstYear}&ndash;{stats.lastYear}
        </p>
        <h1 className="page-title display">
          {stats.total} events <span className="accent">and counting.</span>
        </h1>
        <p className="lead">
          VALORANT and <span className="nowrap">Counter-Strike</span>, LAN and online, from ESEA finals to Champions. Organiser
          stills where one exists: open any photo for the full shot and its credit.
        </p>
        <dl className="events__stats">
          <div>
            <dt>VALORANT</dt>
            <dd>{stats.valorant}</dd>
          </div>
          <div>
            <dt><span className="nowrap">Counter-Strike</span></dt>
            <dd>{stats.cs}</dd>
          </div>
          <div>
            <dt>VCT internationals</dt>
            <dd>
              {intl}
              <small>/{intl}</small>
            </dd>
          </div>
          <div>
            <dt>CS Majors</dt>
            <dd>{majors}</dd>
          </div>
          <div className="events__stats-emmy">
            <dt>Sports Emmy</dt>
            <dd>
              {stats.emmyWins}
              <small>
                {' '}
                win &middot; {stats.emmyNominations} noms
              </small>
            </dd>
          </div>
        </dl>
      </header>

      <div className="toolbar">
        <div className="wrap toolbar__in">
          <div className="seg" role="group" aria-label="Game">
            {GAME_OPTIONS.map(([value, label]) => (
              <button
                key={value}
                type="button"
                aria-pressed={game === value}
                onClick={() => change(() => setGame(value))}
              >
                {label}
              </button>
            ))}
          </div>
          <button
            type="button"
            className="chip"
            aria-pressed={bigOnly}
            onClick={() => change(() => setBigOnly((v) => !v))}
          >
            <i aria-hidden="true" />
            Internationals &amp; Majors
          </button>
          <button
            type="button"
            className="chip chip--gold"
            aria-pressed={emmyOnly}
            onClick={() => change(() => setEmmyOnly((v) => !v))}
          >
            <i aria-hidden="true" />
            Sports Emmy
          </button>
          <p className="toolbar__count" aria-live="polite">
            {shown} {shown === 1 ? 'event' : 'events'}
          </p>
        </div>
        {filtered.length > 1 ? (
          <nav className="wrap years-nav" aria-label="Jump to year">
            {filtered.map((g) => (
              <a key={g.year} href={`#events-year-${g.year}`}>
                {g.year}
              </a>
            ))}
          </nav>
        ) : null}
      </div>

      <div className="wrap events__body">
        {filtered.length === 0 ? (
          <p className="events__empty">
            Nothing in this cut.{' '}
            <button type="button" className="more" onClick={reset}>
              Clear filters
            </button>
          </p>
        ) : null}

        {filtered.map((group) => {
          const withPhoto = group.events.filter((e) => e.photo)
          const plain = group.events.filter((e) => !e.photo)
          return (
            <section
              key={group.year}
              id={`events-year-${group.year}`}
              className="year"
              aria-labelledby={`events-year-${group.year}-h`}
            >
              <h2 id={`events-year-${group.year}-h`} className="year__label">
                <span className="display">{group.year}</span>
                <small>
                  {group.events.length} {group.events.length === 1 ? 'event' : 'events'}
                </small>
              </h2>
              <div className="year__body">
                {withPhoto.length ? (
                  <ul className="etiles">
                    {withPhoto.map((event) => {
                      const key = `${group.year}-${event.name}`
                      return (
                        <li key={key}>
                          <EventTile
                            placed={{ year: group.year, event }}
                            onOpen={() => setOpen(photoIndex.get(key) ?? null)}
                          />
                        </li>
                      )
                    })}
                  </ul>
                ) : null}
                {plain.length ? (
                  <ul className="elist">
                    {plain.map((event) => (
                      <EventRow key={event.name} event={event} year={group.year} />
                    ))}
                  </ul>
                ) : null}
              </div>
            </section>
          )
        })}

        <footer className="events__credit">
          <p>
            VALORANT stills credited to{' '}
            <a href={FLICKR_OWNER_URL} target="_blank" rel="noopener noreferrer">
              {FLICKR_CREDIT}
            </a>
            ; Americas league to{' '}
            <a href={AMERICAS_FLICKR_OWNER_URL} target="_blank" rel="noopener noreferrer">
              {AMERICAS_FLICKR_CREDIT}
            </a>
            . <span className="nowrap">Counter-Strike</span> and other events use organiser albums where there is one; each
            photo carries its own credit. Files are hosted here; links go to the originals.
          </p>
          <p>{FLICKR_NOTE}</p>
        </footer>
      </div>

      <PhotoLightbox
        items={photoItems}
        index={open}
        onIndex={setOpen}
        onClose={() => setOpen(null)}
      />
    </article>
  )
}
