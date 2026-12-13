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
  type EventRangeFilter,
} from '../events'
import { eventStats, type PlacedEvent } from '../eventInsights'
import { PAGE_DESCRIPTIONS } from '../siteMeta'
import { EmmyBadge, EventCard, FlagMark, GameTag } from '../components/EventBits'
import { PhotoLightbox } from '../components/PhotoLightbox'
import './events.css'

const GAME_OPTIONS: [EventGameFilter, string][] = [
  ['all', 'All games'],
  ['VALORANT', 'VALORANT'],
  ['CS', 'Counter-Strike'],
]

const RANGE_OPTIONS: [EventRangeFilter, string][] = [
  ['recent', 'Last 3 years'],
  ['all', 'All years'],
]

function EventRow({ event, year }: { event: EventEntry; year: number }) {
  return (
    <li className="erow">
      <GameTag game={event.game} />
      <span className="erow__name">{event.name}</span>
      <FlagMark flag={eventTravelFlag(event.name, year)} />
      <EmmyBadge event={event} className="ebadge--inline" />
      {event.role ? <span className="erow__role">{event.role}</span> : null}
    </li>
  )
}

export function EventsPage() {
  const [game, setGame] = useState<EventGameFilter>('all')
  const [range, setRange] = useState<EventRangeFilter>('recent')
  const [emmyOnly, setEmmyOnly] = useState(false)
  const [open, setOpen] = useState<number | null>(null)

  const stats = useMemo(() => eventStats(), [])
  const filtered = useMemo(
    () => filterEventYears(EVENT_YEARS, { game, range, emmyOnly }),
    [game, range, emmyOnly],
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

  return (
    <article className="events wrap">
      <header className="page-head">
        <p className="kicker">
          Call sheet &middot; {stats.firstYear}&ndash;{stats.lastYear}
        </p>
        <h1 className="page-title">Events</h1>
        <p className="page-lead">{PAGE_DESCRIPTIONS.events}</p>
        <dl className="stat-row">
          <div>
            <dt>Events</dt>
            <dd>{stats.total}</dd>
          </div>
          <div>
            <dt>VALORANT</dt>
            <dd>{stats.valorant}</dd>
          </div>
          <div>
            <dt>Counter-Strike</dt>
            <dd>{stats.cs}</dd>
          </div>
          <div className="stat-row__emmy">
            <dt>Sports Emmy</dt>
            <dd>
              {stats.emmyWins} win &middot; {stats.emmyNominations} noms
            </dd>
          </div>
        </dl>
      </header>

      <div className="toolbar">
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
        <div className="seg" role="group" aria-label="Years">
          {RANGE_OPTIONS.map(([value, label]) => (
            <button
              key={value}
              type="button"
              aria-pressed={range === value}
              onClick={() => change(() => setRange(value))}
            >
              {label}
            </button>
          ))}
        </div>
        <label className="check">
          <input
            type="checkbox"
            checked={emmyOnly}
            onChange={(e) => {
              const on = e.target.checked
              change(() => setEmmyOnly(on))
            }}
          />
          <span>Sports Emmy only</span>
        </label>
        <p className="toolbar__count" aria-live="polite">
          {shown} {shown === 1 ? 'event' : 'events'}
        </p>
      </div>

      {filtered.length === 0 ? (
        <p className="events__empty">
          Nothing in this cut.{' '}
          {range === 'recent' ? (
            <button type="button" className="text-btn" onClick={() => change(() => setRange('all'))}>
              Show all years
            </button>
          ) : game !== 'all' ? (
            <button type="button" className="text-btn" onClick={() => change(() => setGame('all'))}>
              Show all games
            </button>
          ) : (
            <button
              type="button"
              className="text-btn"
              onClick={() => change(() => setEmmyOnly(false))}
            >
              Clear Emmy filter
            </button>
          )}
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
              <span>{group.year}</span>
              <small>
                {group.events.length} {group.events.length === 1 ? 'event' : 'events'}
              </small>
            </h2>
            <div className="year__body">
              {withPhoto.length ? (
                <ul className="ecards">
                  {withPhoto.map((event) => {
                    const key = `${group.year}-${event.name}`
                    return (
                      <li key={key}>
                        <EventCard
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

      {range === 'recent' && filtered.length > 0 ? (
        <p className="events__more">
          <button type="button" className="btn" onClick={() => change(() => setRange('all'))}>
            Show all years &middot; back to {stats.firstYear}
          </button>
        </p>
      ) : null}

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
          . CS / other events use organizer albums where we have them — check each
          credit. Files are hosted here; links go to the originals.
        </p>
        <p>{FLICKR_NOTE}</p>
      </footer>

      <PhotoLightbox
        items={photoItems}
        index={open}
        onIndex={setOpen}
        onClose={() => setOpen(null)}
      />
    </article>
  )
}
