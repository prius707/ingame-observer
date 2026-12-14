import { useMemo, useState, type CSSProperties } from 'react'
import { PARTNERS, TOOLKIT_CREDIT } from '../data'
import { CLIPS, clipPoster, type Clip } from '../clips'
import { eventTravelFlag, type EventEntry } from '../events'
import {
  CS_STAGES,
  csMajors,
  emmyEvents,
  emmyLabel,
  eventStats,
  photoCreditFor,
  placedWithPhotos,
  vctInternationalParts,
  vctInternationals,
  vctSeasons,
  type PlacedEvent,
} from '../eventInsights'
import { clipPath, eventPhotoSrc, eventThumbSrc } from '../paths'
import { PhotoLightbox } from '../components/PhotoLightbox'
import { FlagMark, GameTag } from '../components/EventBits'
import { RouteLink } from '../components/RouteLink'
import { ArrowRight, PlayIcon, StarIcon } from '../components/Icons'
import { useReveal } from '../useReveal'
import { keepTerms } from '../components/NoWrap'

type Box = { items: PlacedEvent[]; index: number } | null
type OpenFn = (items: PlacedEvent[], index: number) => void

const WORDS = ['Zero', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten']
const spell = (n: number) => WORDS[n] ?? String(n)

const delay = (i: number, step = 0.07) => ({ '--d': `${(i * step).toFixed(2)}s` }) as CSSProperties

/** "ELEAGUE Major Atlanta" -> "Atlanta"; "IEM Katowice Major" -> "Katowice". */
function majorCity(name: string) {
  return name.replace(/\b(?:ELEAGUE|PGL|IEM|Major)\b/g, '').trim()
}

/** "ELEAGUE Major Atlanta" -> "ELEAGUE"; "IEM Katowice Major" -> "IEM". */
function majorOrganiser(name: string) {
  return name.split(' ')[0]
}

function EmmyStar({ kind }: { kind: NonNullable<EventEntry['emmy']> }) {
  return (
    <span className={`tile__emmy tile__emmy--${kind}`}>
      <StarIcon size={12} />
      <span>{kind === 'winner' ? 'Emmy' : 'Nom'}</span>
    </span>
  )
}

function Thumb({ placed, sizes }: { placed: PlacedEvent; sizes: string }) {
  const photo = placed.event.photo
  const full = photo ? eventPhotoSrc(photo.imageUrl) : null
  if (!photo || !full) return null
  const thumb = eventThumbSrc(photo.imageUrl)
  return (
    <img
      className="tile__img"
      src={thumb ?? full}
      srcSet={thumb ? `${thumb} 720w, ${full} 1024w` : undefined}
      sizes={thumb ? sizes : undefined}
      alt=""
      width={720}
      height={480}
      loading="lazy"
      decoding="async"
    />
  )
}

function tileLabel(placed: PlacedEvent) {
  const emmy = emmyLabel(placed.event)
  return `${placed.event.name}, ${placed.year}${emmy ? `, ${emmy}` : ''}. View photo`
}

function IntlTile({
  placed,
  onOpen,
  champs = false,
}: {
  placed: PlacedEvent
  onOpen: () => void
  champs?: boolean
}) {
  const parts = vctInternationalParts(placed.event.name)
  const flag = eventTravelFlag(placed.event.name, placed.year)
  return (
    <button
      type="button"
      className={`tile tile--intl${champs ? ' tile--champs' : ''}`}
      onClick={onOpen}
      aria-haspopup="dialog"
      aria-label={tileLabel(placed)}
    >
      <Thumb placed={placed} sizes="(min-width: 1100px) 16vw, (min-width: 700px) 30vw, 46vw" />
      {placed.event.emmy ? <EmmyStar kind={placed.event.emmy} /> : null}
      <span className="tile__pgm" aria-hidden="true">
        PGM
      </span>
      <span className="tile__label" aria-hidden="true">
        <span className="tile__kind">
          {parts?.kind}
          <FlagMark flag={flag} />
        </span>
        <span className="tile__name">{parts?.city ?? placed.event.name}</span>
      </span>
    </button>
  )
}

function Stats() {
  const stats = eventStats()
  const intl = vctInternationals().length
  const majors = csMajors()
  const cities = majors
    .map((p) => majorCity(p.event.name))
    .reverse()
    .join(', ')
  const items = [
    {
      n: String(intl),
      of: `/${intl}`,
      k: 'VCT internationals',
      d: 'Every Masters, LOCK//IN and Champions since 2021.',
    },
    { n: String(majors.length), k: 'Counter-Strike Majors', d: `${cities}.` },
    {
      n: String(stats.total),
      k: 'Events on the list',
      d: `${stats.firstYear}–${stats.lastYear}. LANs, leagues, online cups.`,
    },
    { n: '15+', k: 'Years observing', d: 'Freelance since 2010. Los Angeles based.' },
  ]
  return (
    <section className="stats" aria-label="At a glance">
      <ul className="wrap stats__list">
        {items.map((item, i) => (
          <li key={item.k} className="stat" data-reveal style={delay(i)}>
            <p className="stat__n display">
              {item.n}
              {item.of ? <span className="stat__of">{item.of}</span> : null}
            </p>
            <p className="stat__k">{keepTerms(item.k)}</p>
            <p className="stat__d">{item.d}</p>
          </li>
        ))}
      </ul>
    </section>
  )
}

function Internationals({ onOpen }: { onOpen: OpenFn }) {
  const seasons = useMemo(() => vctSeasons(), [])
  // Same objects as the tiles, in wall order, so the lightbox index lines up.
  const all = useMemo(
    () => seasons.flatMap((s) => [...s.stops, ...(s.champions ? [s.champions] : [])]),
    [seasons],
  )
  const total = eventStats().total
  const indexOf = (p: PlacedEvent) => all.indexOf(p)
  return (
    <section className="section intl" aria-labelledby="intl-title">
      <div className="wrap">
        <header className="shead shead--split" data-reveal>
          <p className="k">
            <span className="k__seg">01</span>
            <span className="k__rule" aria-hidden="true" />
            VALORANT Champions Tour
          </p>
          <h2 id="intl-title" className="shead__t display">
            Every VCT international.{' '}
            <span className="accent">
              {all.length} for {all.length}.
            </span>
          </h2>
          <p className="lead">
            Since the first international Masters, Reykjavík 2021, I&rsquo;ve observed every
            Masters, LOCK//IN and Champions. Hover a stage to put it on air.
          </p>
        </header>

        <div className="wall">
          {seasons.map((season, si) => (
            <div key={season.year} className="season" data-reveal style={delay(si, 0.06)}>
              <p className="season__y">
                <span>{season.year}</span>
                <i aria-hidden="true" />
              </p>
              {season.stops.map((p) => (
                <IntlTile key={p.event.name} placed={p} onOpen={() => onOpen(all, indexOf(p))} />
              ))}
              {season.champions ? (
                <IntlTile
                  placed={season.champions}
                  champs
                  onOpen={() => onOpen(all, indexOf(season.champions as PlacedEvent))}
                />
              ) : null}
            </div>
          ))}
        </div>

        <div className="wall__foot">
          <p className="legend">
            <span className="tile__emmy tile__emmy--winner">
              <StarIcon size={12} />
              <span>Emmy</span>
            </span>
            Sports Emmy winner
            <span className="tile__emmy tile__emmy--nominated">
              <StarIcon size={12} />
              <span>Nom</span>
            </span>
            Nominated
          </p>
          <RouteLink to="events" className="more">
            All {total} events
            <ArrowRight className="arrow" size={16} />
          </RouteLink>
        </div>
      </div>
    </section>
  )
}

function Emmy({ onOpen }: { onOpen: OpenFn }) {
  const winners = emmyEvents('winner')
  const nominated = emmyEvents('nominated')
  const all = [...winners, ...nominated]
  const lead = winners[0]
  const photo = lead?.event.photo
  const src = photo ? eventPhotoSrc(photo.imageUrl) : null
  return (
    <section className="section emmy" aria-labelledby="emmy-title">
      <div className="wrap emmy__grid">
        <div className="emmy__text" data-reveal>
          <p className="k">
            <span className="k__seg">02</span>
            <span className="k__rule" aria-hidden="true" />
            Recognition
          </p>
          <h2 id="emmy-title" className="emmy__t display">
            Sports <span className="accent">Emmy</span> winner.
          </h2>
          <p className="lead">
            Outstanding Esports Championship Coverage for VALORANT Champions Seoul 2024,
            awarded in {lead?.event.emmyAwardYear ?? 2025}. {spell(nominated.length)} more
            nominations across VALORANT and <span className="nowrap">Counter-Strike</span>.
          </p>
          <ol className="emmy__list">
            {all.map((p, i) => (
              <li key={`${p.year}-${p.event.name}`} className={`emmy__row emmy__row--${p.event.emmy}`}>
                <span className="emmy__yr">{p.year}</span>
                <span className="emmy__ev">{p.event.name}</span>
                <GameTag game={p.event.game} />
                <span className="emmy__st">
                  {p.event.emmy === 'winner' ? (
                    <>
                      <StarIcon size={11} /> Winner
                    </>
                  ) : (
                    'Nominated'
                  )}
                </span>
                {p.event.photo ? (
                  <button
                    type="button"
                    className="emmy__view"
                    onClick={() => onOpen(all, i)}
                    aria-haspopup="dialog"
                    aria-label={`View photo: ${p.event.name} ${p.year}`}
                  >
                    <ArrowRight size={15} />
                  </button>
                ) : null}
              </li>
            ))}
          </ol>
        </div>

        {lead && photo && src ? (
          <figure className="emmy__photo" data-reveal style={delay(1)}>
            <button
              type="button"
              className="emmy__frame vf"
              onClick={() => onOpen(all, 0)}
              aria-haspopup="dialog"
              aria-label={tileLabel(lead)}
            >
              <img src={src} alt="" width={1024} height={683} loading="lazy" decoding="async" />
              <span className="emmy__tag" aria-hidden="true">
                <StarIcon size={12} /> Winner &middot; {lead.event.emmyAwardYear}
              </span>
            </button>
            <figcaption>
              <span>{lead.event.name}, grand final</span>
              <span>Photo: {photoCreditFor(photo)}</span>
            </figcaption>
          </figure>
        ) : null}
      </div>
    </section>
  )
}

const JOB = [
  {
    t: 'Read it early',
    d: 'Rotations, utility, timings. I’m on the fight before it starts, so the first kill lands live, not in the replay.',
  },
  {
    t: 'Frame it clean',
    d: 'Steady angles, the right POV, X-ray when it tells the story. Casters can cook because the shot holds still.',
  },
  {
    t: 'Fit your truck',
    d: 'Producer calls, replay handoffs, observer teams. Online cups to Masters weeks, I slot into the workflow you already run.',
  },
]

function Job() {
  return (
    <section className="section paper job" aria-labelledby="job-title">
      <div className="wrap">
        <header className="shead shead--split" data-reveal>
          <p className="k">
            <span className="k__seg">03</span>
            <span className="k__rule" aria-hidden="true" />
            The job
          </p>
          <h2 id="job-title" className="shead__t display">
            Casters call <span className="accent">what I show.</span>
          </h2>
          <p className="lead">
            The observer is the camera inside the game: who you&rsquo;re watching, when the
            fight starts, which angle sells it. Get it right and nobody notices. Get it wrong
            and Tarik clips it.
          </p>
        </header>
        <ol className="job__list">
          {JOB.map((item, i) => (
            <li key={item.t} className="job__item" data-reveal style={delay(i)}>
              <span className="job__n">{String(i + 1).padStart(2, '0')}</span>
              <h3 className="job__t">{item.t}</h3>
              <p className="job__d">{item.d}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

function CounterStrike({ onOpen }: { onOpen: OpenFn }) {
  const majors = useMemo(() => csMajors().reverse(), [])
  const strip = useMemo(() => placedWithPhotos(CS_STAGES), [])
  const all = useMemo(() => [...majors, ...strip], [majors, strip])
  return (
    <section className="section cs" aria-labelledby="cs-title">
      <div className="wrap">
        <header className="shead shead--split" data-reveal>
          <p className="k">
            <span className="k__seg">04</span>
            <span className="k__rule" aria-hidden="true" />
            Counter-Strike
          </p>
          <h2 id="cs-title" className="shead__t display">
            {spell(majors.length)} Majors <span className="accent">deep.</span>
          </h2>
          <p className="lead">
            Before VALORANT, years of <span className="nowrap">Counter-Strike</span>: ELEAGUE, ESL One, IEM, BLAST, and the
            Majors in {majors.map((p) => majorCity(p.event.name)).join(', ').replace(/, ([^,]*)$/, ' and $1')}.
          </p>
        </header>

        <div className="majors">
          {majors.map((p, i) => (
            <button
              key={`${p.year}-${p.event.name}`}
              type="button"
              className="tile tile--major"
              onClick={() => onOpen(all, i)}
              aria-haspopup="dialog"
              aria-label={tileLabel(p)}
              data-reveal
              style={delay(i)}
            >
              <Thumb placed={p} sizes="(min-width: 900px) 24vw, 48vw" />
              <span className="tile__pgm" aria-hidden="true">
                PGM
              </span>
              <span className="tile__label" aria-hidden="true">
                <span className="tile__kind">
                  {p.year} &middot; {majorOrganiser(p.event.name)}
                  <FlagMark flag={eventTravelFlag(p.event.name, p.year)} />
                </span>
                <span className="tile__name">{majorCity(p.event.name)}</span>
              </span>
            </button>
          ))}
        </div>

        <ul className="cs-strip" aria-label="More Counter-Strike stages">
          {strip.map((p, i) => (
            <li key={`${p.year}-${p.event.name}`} data-reveal style={delay(i % 4, 0.05)}>
              <button
                type="button"
                className="tile tile--strip"
                onClick={() => onOpen(all, majors.length + i)}
                aria-haspopup="dialog"
                aria-label={tileLabel(p)}
              >
                <Thumb placed={p} sizes="(min-width: 900px) 24vw, 48vw" />
                {p.event.emmy ? <EmmyStar kind={p.event.emmy} /> : null}
                <span className="tile__pgm" aria-hidden="true">
                  PGM
                </span>
                <span className="tile__label" aria-hidden="true">
                  <span className="tile__kind">
                    {p.year}
                    <FlagMark flag={eventTravelFlag(p.event.name, p.year)} />
                  </span>
                  <span className="tile__name">{p.event.name}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

/** Home page review wall: clip file, card size. Profanity stays on the Clips page. */
const REVIEWS: { file: string; size: 'xl' | 'lg' | 'md' }[] = [
  { file: 'prius-goat', size: 'xl' },
  { file: 'miss-anything', size: 'lg' },
  { file: 's1mple-1v2', size: 'md' },
  { file: 'xray-toggle', size: 'md' },
  { file: 'lmaooo', size: 'md' },
  { file: 'observing-kinda-good', size: 'lg' },
  { file: 'prius', size: 'xl' },
]

function ReviewCard({ clip, size, i }: { clip: Clip; size: string; i: number }) {
  const letters = clip.quote.replace(/[^\p{L}]/gu, '').length
  const shout = letters <= 6
  const short = !shout && clip.quote.length <= 32
  return (
    <li
      className={`review review--${size}${shout ? ' review--shout' : ''}${short ? ' review--short' : ''}`}
      data-reveal
      style={delay(i % 3)}
    >
      <RouteLink to="clips" path={clipPath(clip.slug)} className="review__link">
        <span className="review__top">
          <span className="review__poster">
            <img
              src={clipPoster(clip.file)}
              alt=""
              width={160}
              height={90}
              loading="lazy"
              decoding="async"
            />
            <PlayIcon size={12} />
          </span>
          <span className="review__title">{clip.title}</span>
        </span>
        <blockquote className="review__q">
          <p>
            &ldquo;
            {clip.quote}
            &rdquo;
          </p>
        </blockquote>
        <span className="review__by">
          {clip.note}
          <ArrowRight className="arrow" size={15} />
        </span>
      </RouteLink>
    </li>
  )
}

function Reviews() {
  const cards = REVIEWS.map((r) => ({ ...r, clip: CLIPS.find((c) => c.file === r.file) })).filter(
    (r): r is { file: string; size: 'xl' | 'lg' | 'md'; clip: Clip } => Boolean(r.clip),
  )
  return (
    <section className="section reviews" aria-labelledby="reviews-title">
      <div className="wrap">
        <header className="shead shead--split" data-reveal>
          <p className="k">
            <span className="k__seg">05</span>
            <span className="k__rule" aria-hidden="true" />
            On stream
          </p>
          <h2 id="reviews-title" className="shead__t display">
            Reviews are <span className="accent">mixed.</span>
          </h2>
          <p className="lead">
            VALORANT&rsquo;s biggest co-streamers have opinions about the camera, and they
            share them live. Every quote here is a real clip.
          </p>
        </header>
        <ul className="reviews__grid">
          {cards.map((card, i) => (
            <ReviewCard key={card.file} clip={card.clip} size={card.size} i={i} />
          ))}
        </ul>
        <p className="reviews__more" data-reveal>
          <RouteLink to="clips" className="more">
            All {CLIPS.length} clips
            <ArrowRight className="arrow" size={16} />
          </RouteLink>
        </p>
      </div>
    </section>
  )
}

function Partners() {
  return (
    <section className="section section--tight partners" aria-labelledby="partners-title">
      <div className="wrap">
        <p className="k" data-reveal>
          <span className="k__seg">06</span>
          <span className="k__rule" aria-hidden="true" />
          <span id="partners-title">Observed for</span>
        </p>
        <ul className="partners__list" data-reveal>
          {PARTNERS.map((p) => (
            <li key={p.name}>
              <span className="partners__name">{p.name}</span>
              {p.note ? <span className="partners__note">{p.note}</span> : null}
            </li>
          ))}
        </ul>
        <div className="partners__credits">
          <p data-reveal>
            <b>Riot Games.</b> Consulted on observing, and still working with them.
          </p>
          <p data-reveal style={delay(1)}>
            <b>Patch {TOOLKIT_CREDIT.patch}.</b> A shout-out in the VALORANT patch notes for the
            observer toolkit, with {TOOLKIT_CREDIT.with}.
          </p>
        </div>
      </div>
    </section>
  )
}

export default function HomeSections() {
  const [box, setBox] = useState<Box>(null)
  const rootRef = useReveal<HTMLDivElement>()
  const open: OpenFn = (items, index) => setBox({ items, index })
  return (
    <div ref={rootRef}>
      <Stats />
      <Internationals onOpen={open} />
      <Emmy onOpen={open} />
      <Job />
      <CounterStrike onOpen={open} />
      <Reviews />
      <Partners />
      <PhotoLightbox
        items={box?.items ?? []}
        index={box ? box.index : null}
        onIndex={(index) => setBox((b) => (b ? { ...b, index } : b))}
        onClose={() => setBox(null)}
      />
    </div>
  )
}
