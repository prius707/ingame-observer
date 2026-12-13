import { useMemo, useState } from 'react'
import { CV_SECTIONS } from '../data'
import { CV_QUOTES } from '../quotes'
import { CLIPS, clipForQuote, clipPoster } from '../clips'
import { clipPath } from '../paths'
import {
  emmyEvents,
  eventStats,
  featuredEvents,
  shortEventName,
} from '../eventInsights'
import { EventCard } from '../components/EventBits'
import { PhotoLightbox } from '../components/PhotoLightbox'
import { RouteLink } from '../components/RouteLink'
import { ArrowRight, PlayIcon, StarIcon } from '../components/Icons'
import { QuoteText } from '../components/QuoteText'

/** Below-the-fold home sections — lazy so the hero doesn't wait on the event list. */
function Credentials() {
  const stats = eventStats()
  const wins = emmyEvents('winner')
  const noms = emmyEvents('nominated')
  return (
    <section className="creds wrap" aria-label="Credentials">
      <ul className="creds__grid">
        <li className="cred cred--emmy">
          <p className="cred__label">
            <StarIcon size={12} />
            Sports Emmy
          </p>
          <p className="cred__big">Winner</p>
          <p className="cred__note">
            Outstanding Esports Championship Coverage &mdash;{' '}
            {wins
              .map(
                (w) =>
                  `${w.event.name} ${w.year}${
                    w.event.emmyAwardYear ? ` (awarded ${w.event.emmyAwardYear})` : ''
                  }`,
              )
              .join(', ')}
          </p>
        </li>
        <li className="cred">
          <p className="cred__label">Sports Emmy</p>
          <p className="cred__big">
            {noms.length}
            <span> nominations</span>
          </p>
          <p className="cred__note">
            {noms.map((n) => `${shortEventName(n.event.name)} ${n.year}`).join(' · ')}
          </p>
        </li>
        <li className="cred">
          <p className="cred__label">In the chair</p>
          <p className="cred__big">
            15+<span> years</span>
          </p>
          <p className="cred__note">Freelance since 2010. VALORANT &amp; Counter-Strike.</p>
        </li>
        <li className="cred">
          <p className="cred__label">Call sheet</p>
          <p className="cred__big">
            {stats.total}
            <span> events</span>
          </p>
          <p className="cred__note">
            {stats.firstYear}&ndash;{stats.lastYear} &middot; {stats.valorant} VALORANT
            &middot; {stats.cs} Counter-Strike
          </p>
        </li>
      </ul>
    </section>
  )
}

function Stages() {
  const featured = useMemo(() => featuredEvents(), [])
  const [open, setOpen] = useState<number | null>(null)
  const stats = eventStats()
  const stageLines = CV_SECTIONS.find((s) => s.title === 'Stages')?.lines ?? []
  return (
    <section className="home-sec wrap" aria-labelledby="stages-title">
      <header className="section-head">
        <p className="kicker">Stages</p>
        <h2 id="stages-title" className="section-title">
          Majors. Masters. <span>Champions.</span>
        </h2>
        <ul className="section-lead stage-lines">
          {stageLines.map((line) => (
            <li key={line}>
              {line.split(' · ').map((part) => (
                <span key={part}>{part}</span>
              ))}
            </li>
          ))}
        </ul>
      </header>
      <ul className="stages">
        {featured.map((placed, i) => (
          <li key={`${placed.year}-${placed.event.name}`} className={i === 0 ? 'is-lead' : undefined}>
            <EventCard placed={placed} lead={i === 0} onOpen={() => setOpen(i)} />
          </li>
        ))}
      </ul>
      <p className="section-more">
        <RouteLink to="events" className="more-link">
          All {stats.total} events
          <ArrowRight className="arrow" />
        </RouteLink>
      </p>
      <PhotoLightbox
        items={featured}
        index={open}
        onIndex={setOpen}
        onClose={() => setOpen(null)}
      />
    </section>
  )
}

function Roasts() {
  return (
    <section className="home-sec roasts" aria-labelledby="roasts-title">
      <div className="wrap">
        <header className="section-head">
          <p className="kicker">Clips</p>
          <h2 id="roasts-title" className="section-title">
            Comes with <span>the chair.</span>
          </h2>
          <p className="section-lead">Casters and co-streams roasting the camera work.</p>
        </header>
        <ul className="roasts__grid">
          {CV_QUOTES.map((q) => {
            const clip = clipForQuote(q.text)
            return (
              <li key={q.text.slice(0, 32)} className="roast">
                {clip ? (
                  <RouteLink
                    to="clips"
                    path={clipPath(clip.slug)}
                    className="roast__media"
                  >
                    <img
                      src={clipPoster(clip.file)}
                      alt=""
                      width={960}
                      height={540}
                      loading="lazy"
                      decoding="async"
                    />
                    <span className="roast__play" aria-hidden="true">
                      <PlayIcon size={20} />
                    </span>
                    <span className="sr-only">Play clip: {clip.title}</span>
                  </RouteLink>
                ) : null}
                <blockquote className="roast__quote">
                  <p>
                    &ldquo;
                    <QuoteText text={q.text} />
                    &rdquo;
                  </p>
                  <footer>{q.attribution}</footer>
                </blockquote>
              </li>
            )
          })}
        </ul>
        <p className="section-more">
          <RouteLink to="clips" className="more-link">
            All {CLIPS.length} clips
            <ArrowRight className="arrow" />
          </RouteLink>
        </p>
      </div>
    </section>
  )
}

function Partners() {
  const partners = CV_SECTIONS.find((s) => s.title === 'Partners')?.lines ?? []
  const shoutout = CV_SECTIONS.find((s) => s.title === 'Recognition')?.lines.find((l) =>
    /patch/i.test(l),
  )
  return (
    <section className="home-sec partners wrap" aria-labelledby="partners-title">
      <h2 id="partners-title" className="kicker">
        Partners
      </h2>
      <ul className="partners__list">
        {partners.map((line) => {
          const m = line.match(/^(.*?)\s*\((.*)\)$/)
          return (
            <li key={line}>
              {m ? m[1] : line}
              {m ? <small>{m[2]}</small> : null}
            </li>
          )
        })}
      </ul>
      {shoutout ? <p className="partners__note">{shoutout}</p> : null}
    </section>
  )
}

export function HomeSections() {
  return (
    <>
      <Credentials />
      <Stages />
      <Roasts />
      <Partners />
    </>
  )
}
